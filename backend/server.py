from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import uuid
import json
import bcrypt
import jwt as pyjwt
import logging
import stripe
import requests as http_requests
from datetime import datetime, timezone, timedelta
from typing import List, Optional
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, UploadFile, File, Form, Depends
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field
from emergentintegrations.llm.chat import LlmChat, UserMessage

stripe.api_key = os.environ.get("STRIPE_SECRET_KEY") or "sk_test_emergent"
STRIPE_WEBHOOK_SECRET = os.environ.get("STRIPE_WEBHOOK_SECRET", "")
LOOKUP_TO_PLAN = {
    "pro_monthly": ("pro", "monthly"),
    "pro_yearly": ("pro", "yearly"),
    "studio_monthly": ("studio", "monthly"),
    "studio_yearly": ("studio", "yearly"),
}

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("cutcritic")

# ---------- DB ----------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALG = "HS256"
EMERGENT_LLM_KEY = os.environ["EMERGENT_LLM_KEY"]
FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:3000")
APP_NAME = "cutcritic"
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"

app = FastAPI(title="CutCritic API")
api = APIRouter(prefix="/api")

# ---------- CORS ----------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# ---------- Storage ----------
_storage_key = None
def init_storage():
    global _storage_key
    if _storage_key:
        return _storage_key
    try:
        r = http_requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_LLM_KEY}, timeout=30)
        r.raise_for_status()
        _storage_key = r.json()["storage_key"]
        logger.info("Storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
    return _storage_key

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    r = http_requests.put(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key, "Content-Type": content_type}, data=data, timeout=600)
    r.raise_for_status()
    return r.json()

def get_object(path: str):
    key = init_storage()
    r = http_requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": key}, timeout=120)
    r.raise_for_status()
    return r.content, r.headers.get("Content-Type", "application/octet-stream")

# ---------- Auth helpers ----------
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False

def create_access_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "access"}
    return pyjwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)

def set_auth_cookies(response: Response, token: str):
    response.set_cookie("access_token", token, httponly=True, secure=True, samesite="none", max_age=7*24*3600, path="/")

def clear_auth_cookies(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("session_token", path="/")

async def _user_from_jwt(token: str) -> Optional[dict]:
    try:
        payload = pyjwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        if payload.get("type") != "access":
            return None
        return await db.users.find_one({"user_id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    except Exception:
        return None

async def _user_from_session(token: str) -> Optional[dict]:
    sess = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not sess:
        return None
    exp = sess.get("expires_at")
    if isinstance(exp, str):
        exp = datetime.fromisoformat(exp)
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp < datetime.now(timezone.utc):
        return None
    return await db.users.find_one({"user_id": sess["user_id"]}, {"_id": 0, "password_hash": 0})

async def get_current_user(request: Request) -> dict:
    tok = request.cookies.get("access_token")
    if tok:
        u = await _user_from_jwt(tok)
        if u:
            return u
    stok = request.cookies.get("session_token")
    if not stok:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            stok = auth[7:]
    if stok:
        u = await _user_from_session(stok)
        if u:
            return u
    raise HTTPException(status_code=401, detail="Not authenticated")

# ---------- Models ----------
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: Optional[str] = None

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class GoogleSessionIn(BaseModel):
    session_id: str

class AnalyzeIn(BaseModel):
    video_id: str
    style: str
    focus_areas: List[str]
    tone: str  # gentle | balanced | brutal
    context: Optional[str] = ""

class UpgradeIn(BaseModel):
    plan: str  # pro | studio
    billing: str = "monthly"

class CheckoutIn(BaseModel):
    lookup_key: str
    origin_url: str

def public_user(u: dict) -> dict:
    return {
        "user_id": u["user_id"],
        "email": u["email"],
        "name": u.get("name") or u["email"].split("@")[0],
        "picture": u.get("picture"),
        "plan": u.get("plan", "none"),
        "trial_started_at": u.get("trial_started_at"),
        "uploads_used": u.get("uploads_used", 0),
        "created_at": u.get("created_at"),
    }

def plan_limits(user: dict):
    plan = user.get("plan", "none")
    if plan in ("pro", "studio"):
        return {"can_analyze": True, "remaining": None, "reason": None}
    if plan == "free":
        started = user.get("trial_started_at")
        if isinstance(started, str):
            started = datetime.fromisoformat(started)
        if started and started.tzinfo is None:
            started = started.replace(tzinfo=timezone.utc)
        expired = started and (datetime.now(timezone.utc) - started).days > 14
        used = user.get("uploads_used", 0)
        remaining = max(0, 3 - used)
        if expired:
            return {"can_analyze": False, "remaining": 0, "reason": "Trial expired. Upgrade to continue."}
        if remaining <= 0:
            return {"can_analyze": False, "remaining": 0, "reason": "Free trial limit reached (3/3). Upgrade to continue."}
        return {"can_analyze": True, "remaining": remaining, "reason": None}
    return {"can_analyze": False, "remaining": 0, "reason": "Choose a plan to start analyzing."}

# ---------- Auth Endpoints ----------
@api.post("/auth/register")
async def register(payload: RegisterIn, request: Request, response: Response):
    email = payload.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    doc = {
        "user_id": user_id,
        "email": email,
        "name": payload.name or email.split("@")[0],
        "password_hash": hash_password(payload.password),
        "plan": "none",
        "uploads_used": 0,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(doc)
    token = create_access_token(user_id)
    set_auth_cookies(response, token)
    return public_user(doc)

@api.post("/auth/login")
async def login(payload: LoginIn, request: Request, response: Response):
    email = payload.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not user.get("password_hash") or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["user_id"])
    set_auth_cookies(response, token)
    return public_user(user)

@api.post("/auth/logout")
async def logout(response: Response):
    clear_auth_cookies(response)
    return {"ok": True}

@api.get("/auth/me")
async def me(request: Request):
    user = await get_current_user(request)
    return public_user(user)

@api.post("/auth/google/session")
async def google_session(payload: GoogleSessionIn, response: Response):
    r = http_requests.get(
        "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
        headers={"X-Session-ID": payload.session_id},
        timeout=15,
    )
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session")
    data = r.json()
    email = data["email"].lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one({"user_id": user_id}, {"$set": {"name": data.get("name"), "picture": data.get("picture")}})
        user = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password_hash": 0})
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user = {
            "user_id": user_id,
            "email": email,
            "name": data.get("name") or email.split("@")[0],
            "picture": data.get("picture"),
            "plan": "none",
            "uploads_used": 0,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.users.insert_one(user)
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": data["session_token"],
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    response.set_cookie("session_token", data["session_token"], httponly=True, secure=True, samesite="none", max_age=7*24*3600, path="/")
    return public_user(user)

# ---------- Plan / Upgrade ----------
@api.post("/plan/start-trial")
async def start_trial(request: Request):
    user = await get_current_user(request)
    if user.get("plan") != "none":
        raise HTTPException(status_code=400, detail="You already have a plan")
    if user.get("trial_used"):
        raise HTTPException(status_code=400, detail="Free trial already used on this account")
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"plan": "free", "trial_started_at": datetime.now(timezone.utc).isoformat(), "trial_used": True, "uploads_used": 0}},
    )
    updated = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password_hash": 0})
    return public_user(updated)

@api.post("/plan/upgrade")
async def upgrade(payload: UpgradeIn, request: Request):
    # Kept for legacy/admin — regular users should go through /payments/checkout
    user = await get_current_user(request)
    if payload.plan not in ("pro", "studio"):
        raise HTTPException(status_code=400, detail="Invalid plan")
    if user.get("email") != os.environ.get("ADMIN_EMAIL"):
        raise HTTPException(status_code=403, detail="Use Stripe checkout to upgrade")
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"plan": payload.plan, "billing": payload.billing, "upgraded_at": datetime.now(timezone.utc).isoformat()}},
    )
    updated = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password_hash": 0})
    return public_user(updated)

@api.get("/plan/status")
async def plan_status(request: Request):
    user = await get_current_user(request)
    return plan_limits(user)

# ---------- Upload ----------
@api.post("/videos/upload")
async def upload_video(request: Request, file: UploadFile = File(...)):
    user = await get_current_user(request)
    limits = plan_limits(user)
    if not limits["can_analyze"]:
        raise HTTPException(status_code=403, detail=limits["reason"])
    ext = (file.filename.rsplit(".", 1)[-1] if "." in file.filename else "mp4").lower()
    if ext not in ("mp4", "mov", "webm", "m4v", "avi", "mkv"):
        raise HTTPException(status_code=400, detail="Unsupported file type")
    data = await file.read()
    size = len(data)
    if size > 500 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large (max 500MB)")
    video_id = uuid.uuid4().hex
    path = f"{APP_NAME}/videos/{user['user_id']}/{video_id}.{ext}"
    try:
        put_object(path, data, file.content_type or "video/mp4")
    except Exception as e:
        logger.error(f"Storage upload failed: {e}")
        raise HTTPException(status_code=500, detail="Upload failed")
    doc = {
        "video_id": video_id,
        "user_id": user["user_id"],
        "storage_path": path,
        "filename": file.filename,
        "content_type": file.content_type,
        "size": size,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.videos.insert_one(doc)
    return {"video_id": video_id, "filename": file.filename, "size": size}

@api.get("/videos/{video_id}/stream")
async def stream_video(video_id: str, request: Request):
    user = await get_current_user(request)
    v = await db.videos.find_one({"video_id": video_id, "user_id": user["user_id"]}, {"_id": 0})
    if not v:
        raise HTTPException(status_code=404, detail="Not found")
    data, ct = get_object(v["storage_path"])
    return Response(content=data, media_type=v.get("content_type") or ct)

# ---------- Analyze ----------
FEEDBACK_SYSTEM = """You are CutCritic, a senior video editor with 20 years of experience cutting commercial, cinematic, automotive, and social media content. You give feedback like a real professional editor: specific, technical, direct, and useful. You reference actual techniques (J-cuts, L-cuts, match-on-action, whip pans, speed ramps, sound design, color grading, negative space, breath cuts). You never sugar-coat, but you always give the editor actionable next steps.

You MUST respond with a single valid JSON object matching this schema exactly:
{
  "score": <float 1.0-10.0>,
  "summary": "<one sentence overall assessment>",
  "whats_working": ["<bullet>", "<bullet>", ...],
  "improvements": ["<bullet>", "<bullet>", ...],
  "quick_fixes": ["<numbered actionable fix>", ...],
  "detailed_breakdown": [
    {"area": "<focus area name>", "notes": "<2-3 sentences of technical feedback>"}
  ],
  "style_tips": ["<style-specific tip>", ...]
}

Return ONLY the JSON, no code fences, no commentary."""

def _build_prompt(style, focus_areas, tone, context, filename):
    tone_guide = {
        "gentle": "Frame criticism constructively. Lead with strengths. Be encouraging but still specific.",
        "balanced": "Give a fair, direct professional review. Honest but respectful.",
        "brutal": "Be uncompromising. Call out weaknesses bluntly like a demanding creative director. Do not soften language.",
    }.get(tone, "balanced")
    ctx = f"\nAdditional context from the editor: {context}" if context else ""
    return f"""Review this video edit and produce a detailed feedback report.

EDIT STYLE: {style}
FOCUS AREAS the editor wants feedback on: {', '.join(focus_areas)}
FEEDBACK TONE: {tone} — {tone_guide}
FILE: {filename}{ctx}

Judge the edit against the highest standard of the {style} category. For each focus area listed above, include a dedicated entry in detailed_breakdown. Style tips must be tailored to {style} specifically (not generic). Score should reflect the tone requested — brutal reviews tend to score lower, gentle slightly higher, but always honest. Return the JSON only."""

@api.post("/analyses")
async def create_analysis(payload: AnalyzeIn, request: Request):
    user = await get_current_user(request)
    limits = plan_limits(user)
    if not limits["can_analyze"]:
        raise HTTPException(status_code=403, detail=limits["reason"])
    v = await db.videos.find_one({"video_id": payload.video_id, "user_id": user["user_id"]}, {"_id": 0})
    if not v:
        raise HTTPException(status_code=404, detail="Video not found")

    prompt = _build_prompt(payload.style, payload.focus_areas, payload.tone, payload.context or "", v["filename"])
    session_id = f"analysis-{uuid.uuid4().hex}"
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=FEEDBACK_SYSTEM,
    ).with_model("anthropic", "claude-sonnet-4-5-20250929")

    try:
        resp = await chat.send_message(UserMessage(text=prompt))
        text = resp if isinstance(resp, str) else str(resp)
    except Exception as e:
        logger.error(f"LLM failed: {e}")
        raise HTTPException(status_code=500, detail="Analysis failed. Please try again.")

    # Extract JSON
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("```", 2)[1]
        if cleaned.startswith("json"):
            cleaned = cleaned[4:]
        cleaned = cleaned.strip("` \n")
    try:
        report = json.loads(cleaned)
    except Exception:
        # Try to locate first { .. last }
        start, end = cleaned.find("{"), cleaned.rfind("}")
        if start != -1 and end != -1:
            try:
                report = json.loads(cleaned[start:end+1])
            except Exception as e:
                logger.error(f"JSON parse fail: {e} raw={cleaned[:300]}")
                raise HTTPException(status_code=500, detail="Failed to parse AI response")
        else:
            raise HTTPException(status_code=500, detail="Failed to parse AI response")

    analysis_id = uuid.uuid4().hex
    doc = {
        "analysis_id": analysis_id,
        "user_id": user["user_id"],
        "video_id": payload.video_id,
        "video_filename": v["filename"],
        "style": payload.style,
        "focus_areas": payload.focus_areas,
        "tone": payload.tone,
        "context": payload.context or "",
        "report": report,
        "score": float(report.get("score", 0)),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.analyses.insert_one(doc)
    if user.get("plan") == "free":
        await db.users.update_one({"user_id": user["user_id"]}, {"$inc": {"uploads_used": 1}})
    doc.pop("_id", None)
    return doc

@api.get("/analyses")
async def list_analyses(request: Request):
    user = await get_current_user(request)
    rows = await db.analyses.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return rows

@api.get("/analyses/{analysis_id}")
async def get_analysis(analysis_id: str, request: Request):
    user = await get_current_user(request)
    a = await db.analyses.find_one({"analysis_id": analysis_id, "user_id": user["user_id"]}, {"_id": 0})
    if not a:
        raise HTTPException(status_code=404, detail="Not found")
    return a

@api.get("/share/{analysis_id}")
async def public_share(analysis_id: str):
    """Public read-only report. analysis_id is an unguessable UUID = the share token."""
    a = await db.analyses.find_one({"analysis_id": analysis_id}, {"_id": 0, "user_id": 0, "video_id": 0, "context": 0})
    if not a:
        raise HTTPException(status_code=404, detail="Report not found")
    return a

# ---------- Payments (Stripe SMP) ----------
@api.post("/payments/checkout")
async def create_checkout(payload: CheckoutIn, request: Request):
    user = await get_current_user(request)
    if payload.lookup_key not in LOOKUP_TO_PLAN:
        raise HTTPException(status_code=400, detail="Unknown plan")
    prices = stripe.Price.list(lookup_keys=[payload.lookup_key], active=True, limit=1).data
    if not prices:
        raise HTTPException(status_code=500, detail=f"Price not found: {payload.lookup_key}")
    price = prices[0]
    plan, billing = LOOKUP_TO_PLAN[payload.lookup_key]
    kwargs = dict(
        line_items=[{"price": price.id, "quantity": 1}],
        mode="subscription",
        success_url=f"{payload.origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}",
        cancel_url=f"{payload.origin_url}/pricing",
        customer_email=user["email"],
        metadata={"user_id": user["user_id"], "plan": plan, "billing": billing, "lookup_key": payload.lookup_key},
        subscription_data={"metadata": {"user_id": user["user_id"], "plan": plan, "billing": billing}},
    )
    try:
        session = stripe.checkout.Session.create(**kwargs, managed_payments={"enabled": True})
    except stripe.error.InvalidRequestError as e:
        msg = (e.user_message or "").lower()
        if "managed payments" in msg or "ineligible" in msg:
            session = stripe.checkout.Session.create(**kwargs, automatic_tax={"enabled": True}, billing_address_collection="required")
        else:
            raise HTTPException(status_code=500, detail=str(e.user_message or e))
    await db.payment_transactions.insert_one({
        "session_id": session.id,
        "user_id": user["user_id"],
        "lookup_key": payload.lookup_key,
        "plan": plan,
        "billing": billing,
        "amount": (price.unit_amount or 0),
        "currency": price.currency,
        "status": "initiated",
        "payment_status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"checkout_url": session.url, "session_id": session.id}

@api.get("/payments/status/{session_id}")
async def payments_status(session_id: str):
    record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not record:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if record.get("payment_status") != "paid":
        try:
            s = stripe.checkout.Session.retrieve(session_id)
            if s.payment_status == "paid" or s.status == "complete":
                await db.payment_transactions.update_one(
                    {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                    {"$set": {"status": "completed", "payment_status": "paid",
                              "stripe_subscription_id": s.subscription,
                              "stripe_payment_intent_id": s.payment_intent,
                              "updated_at": datetime.now(timezone.utc).isoformat()}},
                )
                # Promote user's plan
                await db.users.update_one(
                    {"user_id": record["user_id"]},
                    {"$set": {"plan": record["plan"], "billing": record["billing"],
                              "stripe_subscription_id": s.subscription,
                              "upgraded_at": datetime.now(timezone.utc).isoformat()}},
                )
                record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
        except stripe.error.StripeError:
            pass
    return {"session_id": record["session_id"], "status": record["status"], "payment_status": record["payment_status"], "plan": record.get("plan"), "billing": record.get("billing")}

@app.post("/api/stripe/webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig = request.headers.get("stripe-signature", "")
    try:
        event = stripe.Webhook.construct_event(payload, sig, STRIPE_WEBHOOK_SECRET)
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")
    obj, t = event["data"]["object"], event["type"]
    if t == "checkout.session.completed":
        result = await db.payment_transactions.find_one_and_update(
            {"session_id": obj["id"], "payment_status": {"$ne": "paid"}},
            {"$set": {"status": "completed", "payment_status": obj.get("payment_status","paid"),
                      "stripe_subscription_id": obj.get("subscription"),
                      "stripe_payment_intent_id": obj.get("payment_intent"),
                      "updated_at": datetime.now(timezone.utc).isoformat()}},
        )
        if result:
            await db.users.update_one(
                {"user_id": result["user_id"]},
                {"$set": {"plan": result["plan"], "billing": result["billing"],
                          "stripe_subscription_id": obj.get("subscription"),
                          "upgraded_at": datetime.now(timezone.utc).isoformat()}},
            )
    elif t == "checkout.session.async_payment_succeeded":
        await db.payment_transactions.update_one({"session_id": obj["id"]},
            {"$set": {"payment_status": "paid", "updated_at": datetime.now(timezone.utc).isoformat()}})
    elif t == "checkout.session.async_payment_failed":
        await db.payment_transactions.update_one({"session_id": obj["id"]},
            {"$set": {"status":"failed","payment_status":"failed","updated_at":datetime.now(timezone.utc).isoformat()}})
    elif t == "checkout.session.expired":
        await db.payment_transactions.update_one({"session_id": obj["id"]},
            {"$set": {"status":"expired","payment_status":"expired","updated_at":datetime.now(timezone.utc).isoformat()}})
    elif t == "customer.subscription.deleted":
        sub_id = obj.get("id")
        await db.users.update_one({"stripe_subscription_id": sub_id}, {"$set": {"plan": "none"}})
    return {"status": "ok"}

# ---------- Startup ----------
@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("user_id", unique=True)
    await db.analyses.create_index([("user_id", 1), ("created_at", -1)])
    await db.videos.create_index("video_id", unique=True)
    await db.user_sessions.create_index("session_token")
    init_storage()
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@cutcritic.com")
    admin_pw = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "user_id": f"user_{uuid.uuid4().hex[:12]}",
            "email": admin_email,
            "name": "Admin",
            "password_hash": hash_password(admin_pw),
            "plan": "studio",
            "uploads_used": 0,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })

@api.get("/")
async def root():
    return {"service": "CutCritic API", "status": "ok"}

app.include_router(api)

@app.on_event("shutdown")
async def on_shutdown():
    client.close()
