import { useParams, Link, Navigate } from "react-router-dom";

const COMPANY = {
  name: "CutCritic",
  legal_name: "[TUA RAGIONE SOCIALE]",
  vat: "[TUA P.IVA]",
  address: "[TUA SEDE LEGALE, ITALIA]",
  email: "support@cutcritic.com",
};

const DOCS = {
  privacy: {
    title: "Privacy Policy",
    updated: "1 Febbraio 2026",
    sections: [
      { h: "1. Titolare del trattamento", p: `${COMPANY.legal_name}, ${COMPANY.address}, P.IVA ${COMPANY.vat}. Contatto: ${COMPANY.email}.` },
      { h: "2. Dati raccolti", p: "Email, nome, password cifrata (bcrypt), foto profilo Google se usi l'accesso Google. Video caricati per l'analisi. Metadata di utilizzo (data upload, stile scelto, piano attivo)." },
      { h: "3. Finalità", p: "Fornire il servizio di analisi AI, gestire abbonamento e fatturazione tramite Stripe, migliorare il prodotto. Base giuridica: esecuzione del contratto (art. 6.1.b GDPR)." },
      { h: "4. AI e dati dei video", p: "I video caricati sono analizzati da Claude (Anthropic) tramite il servizio Emergent. I contenuti non vengono usati per addestrare modelli di terze parti. I video sono conservati in storage cifrato per 30 giorni (Pro/Studio) o 14 giorni (trial), poi eliminati automaticamente." },
      { h: "5. Terze parti", p: "Stripe (pagamenti), Emergent (hosting, storage, AI), Anthropic (modello LLM), Google (login opzionale). Tutti conformi GDPR." },
      { h: "6. Diritti dell'utente", p: `Puoi richiedere accesso, rettifica, cancellazione o portabilità dei tuoi dati scrivendo a ${COMPANY.email}. Reclami: Garante Privacy Italia (www.garanteprivacy.it).` },
      { h: "7. Cookie", p: "Vedi la nostra Cookie Policy per dettagli." },
      { h: "8. Modifiche", p: "Aggiornamenti saranno notificati via email. La versione più recente è sempre disponibile qui." },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "1 Febbraio 2026",
    sections: [
      { h: "1. Accettazione", p: `Utilizzando ${COMPANY.name} accetti questi termini. Se non sei d'accordo, non usare il servizio.` },
      { h: "2. Servizio", p: `${COMPANY.name} fornisce feedback automatizzato via AI su video caricati dall'utente. Il feedback è indicativo e non sostituisce il giudizio professionale.` },
      { h: "3. Account", p: "Devi avere almeno 18 anni. Sei responsabile della sicurezza delle tue credenziali e di tutte le attività sul tuo account." },
      { h: "4. Contenuti caricati", p: "Mantieni la proprietà dei video caricati. Concedi a CutCritic una licenza limitata per elaborarli al solo scopo di generare il feedback. Non caricare contenuti illegali, protetti da copyright non tuo, o offensivi." },
      { h: "5. Piani e pagamenti", p: "Trial gratuito 14 giorni, 3 upload, una volta per account. Piani Pro (€25/mese, €240/anno) e Studio (€50/mese, €480/anno) rinnovo automatico. Pagamenti gestiti da Stripe. IVA applicata secondo la normativa del paese del cliente." },
      { h: "6. Cancellazione", p: "Puoi cancellare l'abbonamento in qualsiasi momento dalle impostazioni. Nessun rimborso pro-rata sui periodi già fatturati." },
      { h: "7. Limitazione di responsabilità", p: `${COMPANY.name} è fornito "as-is". Non garantiamo che il feedback sia esente da errori. La responsabilità massima è limitata all'importo pagato negli ultimi 12 mesi.` },
      { h: "8. Legge applicabile", p: "Legge italiana. Foro competente: Foro dell'utente consumatore ai sensi del Codice del Consumo." },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    updated: "1 Febbraio 2026",
    sections: [
      { h: "Cookie tecnici (necessari)", p: "access_token, session_token — mantengono la sessione utente. Durata: 7 giorni. Non richiedono consenso." },
      { h: "Cookie di terze parti", p: "Stripe utilizza cookie per la sicurezza dei pagamenti (m, __stripe_mid, __stripe_sid). Google utilizza cookie durante il login se scegli di autenticarti con Google." },
      { h: "Cookie analitici", p: "Attualmente non utilizziamo cookie analitici o di profilazione. Se in futuro attiveremo analytics, richiederemo il tuo consenso." },
      { h: "Gestione", p: `Puoi disabilitare i cookie dalle impostazioni del browser. Disabilitare i cookie tecnici impedirà l'accesso al servizio. Per domande: ${COMPANY.email}.` },
    ],
  },
};

export default function Legal() {
  const { doc } = useParams();
  const d = DOCS[doc];
  if (!d) return <Navigate to="/" replace />;
  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-16">
      <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-4">Legal</div>
      <h1 className="font-serif text-5xl md:text-6xl">{d.title}</h1>
      <p className="mt-3 text-cc-muted text-sm">Ultimo aggiornamento: {d.updated}</p>
      <div className="mt-10 space-y-8">
        {d.sections.map((s, i) => (
          <div key={i}>
            <h2 className="font-serif text-2xl mb-2">{s.h}</h2>
            <p className="text-cc-muted leading-relaxed">{s.p}</p>
          </div>
        ))}
      </div>
      <div className="mt-16 pt-8 border-t border-white/[0.06] flex gap-6 text-sm text-cc-muted">
        <Link to="/legal/privacy" className="hover:text-cc-accent">Privacy</Link>
        <Link to="/legal/terms" className="hover:text-cc-accent">Terms</Link>
        <Link to="/legal/cookies" className="hover:text-cc-accent">Cookies</Link>
      </div>
    </div>
  );
}
