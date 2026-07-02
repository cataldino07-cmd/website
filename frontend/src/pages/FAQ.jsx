import { useState } from "react";

const FAQS = [
  { q: "In quanto tempo ricevo il feedback?", a: "Tra 20 e 45 secondi. L'AI analizza in tempo reale mentre vedi la barra di progresso avanzare." },
  { q: "Quali formati video accettate?", a: "MP4, MOV, WebM, M4V, AVI, MKV. Massimo 500 MB per file. Se il tuo file è più grande, comprimilo con HandBrake (gratuito) prima di caricarlo." },
  { q: "I miei video sono privati?", a: "Sì. Ogni video è cifrato in transito e a riposo, accessibile solo dal tuo account. Elimimiamo automaticamente i file dopo 30 giorni (Pro/Studio) o 14 giorni (trial). Non vengono mai usati per addestrare modelli AI." },
  { q: "Come funziona il free trial?", a: "14 giorni, 3 analisi totali, una volta sola per account (rilevato via email). Nessuna carta richiesta. Alla scadenza puoi passare a Pro senza perdere lo storico." },
  { q: "Posso cancellare in qualsiasi momento?", a: "Sì, dalla dashboard. Il piano resta attivo fino a fine periodo pagato. Nessuna penale, nessun rimborso pro-rata." },
  { q: "L'AI capisce davvero il mio stile?", a: "Analizza in base allo stile che selezioni (Automotive, Cinematic Short, Short-form Social, ecc.) e alle focus area che scegli. Più contesto scrivi nel campo opzionale, più il feedback è tarato sul tuo obiettivo specifico." },
  { q: "Che differenza c'è tra Pro e Studio?", a: "Pro (€25/mese) è per freelance singoli: analisi illimitate, PDF export, storico 30 giorni. Studio (€50/mese) aggiunge analisi batch, confronto tra versioni, workspace team, accesso API e supporto prioritario." },
  { q: "Posso avere una fattura elettronica italiana?", a: "Sì. Stripe emette automaticamente fatture con IVA italiana. Inserisci P.IVA e codice destinatario in fase di checkout." },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);
  return (
    <section className="max-w-3xl mx-auto px-6 md:px-10 py-20">
      <div className="text-xs uppercase tracking-[0.28em] text-cc-accent mb-4 text-center">FAQ</div>
      <h2 className="font-serif text-4xl md:text-5xl text-center mb-12">Domande frequenti.</h2>
      <div className="space-y-2">
        {FAQS.map((f, i) => (
          <div key={i} className="cc-card overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between p-5 text-left"
              data-testid={`faq-${i}`}
            >
              <span className="font-serif text-lg pr-4">{f.q}</span>
              <span className={`text-cc-accent text-2xl transition-transform ${open === i ? "rotate-45" : ""}`}>+</span>
            </button>
            {open === i && (
              <div className="px-5 pb-5 text-cc-muted leading-relaxed text-sm">{f.a}</div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
