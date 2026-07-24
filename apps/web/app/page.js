import Link from "next/link";
import { Brand, BrandMark } from "../components/Brand";

const CHECK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-[18px] w-[18px] flex-none">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

const STEPS = [
  ["01 · Capture", "Snap or upload", "A phone photo of a receipt, a PDF, or a UBL e-invoice — from web or mobile."],
  ["02 · Read", "Routed & extracted", "UBL is parsed directly, PDFs use their text layer, photos go through OCR — then the model."],
  ["03 · Review", "Check & correct", "Original on the left, fields on the right, confidence per invoice. Fix anything in one click."],
  ["04 · Book", "Booked & exported", "Monthly totals, BTW 21/9/0% breakdown, and a ready payload for Moneybird or Exact."],
];

const FEATURES = [
  ["Snap or forward", "Photograph a receipt on your phone, or drop a PDF / UBL e-invoice in the web inbox."],
  ["Reads the hard stuff", "OCR + AI for scans, direct parsing for UBL and born-digital PDFs — it shows which path it took."],
  ["Dutch BTW, done right", "21 / 9 / 0% handled, amounts excl. and incl. reconciled automatically."],
  ["Review before you book", "Split-pane review with confidence indicators. Nothing is booked until you say so."],
  ["Full audit trail", "The original file, the raw extraction, and every human correction — kept per invoice."],
  ["Books & exports", "A monthly dashboard with BTW and category breakdowns, plus export to Moneybird / Exact."],
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ink text-fg">
      {/* nav */}
      <header className="sticky top-0 z-50 border-b border-hair bg-ink/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Brand />
          <nav className="flex items-center gap-7 text-sm">
            <a href="#how" className="hidden text-fg-muted transition hover:text-fg sm:block">How it works</a>
            <a href="#editions" className="hidden text-fg-muted transition hover:text-fg sm:block">Editions</a>
            <a href="#privacy" className="hidden text-fg-muted transition hover:text-fg sm:block">Privacy</a>
            <Link href="/login" className="rounded-lg bg-gradient-to-br from-brand to-[#5b49d6] px-4 py-2 font-semibold text-white shadow-glow transition hover:-translate-y-0.5">
              Try the demo
            </Link>
          </nav>
        </div>
      </header>

      {/* hero */}
      <section className="relative overflow-hidden bg-grid">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[560px] w-[560px] -translate-x-1/2 glow-violet" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-hair2 bg-ink-1 px-3.5 py-1.5 text-[13px] text-fg-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-good" /> Private &amp; Cloud editions · Dutch BTW ready
            </span>
            <h1 className="font-display mt-6 text-[clamp(2.4rem,5vw,3.8rem)] leading-[1.05] text-fg">
              Bookkeeping that reads your invoices — <span className="text-brand-2">and never leaks them.</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-fg-muted">
              Snap, forward or upload an invoice. Facturis extracts the vendor, amounts and BTW, you review, and it&apos;s booked.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="rounded-xl bg-gradient-to-br from-brand to-[#5b49d6] px-5 py-3 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5">
                Try the live demo →
              </Link>
              <a href="#editions" className="rounded-xl border border-hair2 bg-ink-1 px-5 py-3 text-sm font-semibold text-fg transition hover:border-brand/50">
                Compare editions
              </a>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-fg-faint">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-brand-2"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
              Run it on our cloud — or entirely inside your own infrastructure.
            </p>
          </div>

          {/* invoice mock */}
          <div className="rounded-3xl border border-hair bg-ink-1 p-5 shadow-card">
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-fg-faint">cloudhost-jul.xml</span>
              <span className="rounded-md bg-brand/10 px-2.5 py-1 font-mono text-[11px] text-brand-2 ring-1 ring-brand/20">⚡ UBL detected — no AI</span>
            </div>
            <div className="font-display text-2xl text-fg">CloudHost Nederland B.V.</div>
            <div className="mb-4 mt-0.5 text-[13px] text-fg-faint">Invoice INV-2026-0042 · 3 Jul 2026</div>
            <div className="border-t border-hair">
              {[["Amount excl. BTW", "€ 200,00"], ["BTW 21%", "€ 42,00"]].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-hair py-2.5 text-sm">
                  <span className="text-fg-muted">{k}</span><span className="tabular-nums text-fg">{v}</span>
                </div>
              ))}
              <div className="flex justify-between border-b border-hair py-2.5 text-sm">
                <span className="text-fg-muted">Total incl. BTW</span><span className="font-bold tabular-nums text-fg">€ 242,00</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[13px] text-fg-muted">Confidence <b className="text-good">100%</b> · Software</span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-good/12 px-2.5 py-1 text-[11px] font-medium text-good ring-1 ring-good/25">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="h-3 w-3"><path d="M20 6L9 17l-5-5" /></svg> Booked
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* how */}
      <section id="how" className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl">
          <span className="eyebrow">The loop</span>
          <h2 className="font-display mt-3 text-[clamp(1.7rem,3.4vw,2.5rem)] leading-tight text-fg">From a photo of a receipt to a booked entry.</h2>
          <p className="mt-3 text-fg-muted">Facturis routes every document the smart way — and tells you exactly how it was read. Structured e-invoices skip the AI entirely.</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([n, title, body]) => (
            <div key={n} className="rounded-2xl border border-hair bg-ink-1 p-6">
              <div className="font-mono text-xs text-brand-2">{n}</div>
              <h3 className="mt-3 text-lg font-semibold text-fg">{title}</h3>
              <p className="mt-2 text-sm text-fg-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* features */}
      <section className="border-y border-hair bg-ink-1/60">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
            <span className="eyebrow">What it does</span>
            <h2 className="font-display mt-3 text-[clamp(1.7rem,3.4vw,2.5rem)] leading-tight text-fg">Everything a freelancer needs to stop dreading the shoebox.</h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-hair bg-ink p-6">
                <h3 className="text-base font-semibold text-fg">{title}</h3>
                <p className="mt-2 text-sm text-fg-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* editions */}
      <section id="editions" className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl">
          <span className="eyebrow">Two ways to run it</span>
          <h2 className="font-display mt-3 text-[clamp(1.7rem,3.4vw,2.5rem)] leading-tight text-fg">Your invoices. Your choice of where they live.</h2>
          <p className="mt-3 text-fg-muted">Start on our cloud in minutes, or keep every document inside your own walls. Same product, same workflow.</p>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {/* cloud */}
          <div className="flex flex-col rounded-3xl border border-hair bg-ink-1 p-8">
            <div className="font-mono text-[11px] uppercase tracking-widest text-brand-2">Cloud Edition</div>
            <h3 className="font-display mt-1.5 text-2xl text-fg">Public cloud</h3>
            <p className="mt-1 text-sm text-fg-muted">Lower cost · hosted &amp; managed by us · billed monthly</p>
            <ul className="mt-6 flex flex-col gap-3.5 text-[15px]">
              {[
                <>Live in minutes — nothing to install</>,
                <>Powered by <b className="font-semibold">OpenAI or Claude</b> APIs</>,
                <>Automatic updates &amp; backups</>,
                <>Best for freelancers &amp; small teams</>,
              ].map((t, i) => (
                <li key={i} className="flex gap-3 text-fg"><span className="text-brand-2">{CHECK}</span><span>{t}</span></li>
              ))}
            </ul>
            <a href="mailto:henkwim@blockstatsolutions.com?subject=Facturis%20Cloud%20Edition" className="mt-8 rounded-xl border border-hair2 bg-ink-1 py-3 text-center text-sm font-semibold text-fg transition hover:border-brand/50">
              Request the Cloud Edition
            </a>
          </div>

          {/* private */}
          <div className="relative flex flex-col rounded-3xl border border-gold/40 bg-gold/[0.05] p-8 shadow-[0_24px_60px_-34px_rgba(183,121,31,0.4)]">
            <span className="mb-4 self-start rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">Your infrastructure</span>
            <div className="font-mono text-[11px] uppercase tracking-widest text-gold">Private Edition</div>
            <h3 className="font-display mt-1.5 text-2xl text-fg">Self-hosted</h3>
            <p className="mt-1 text-sm text-fg-muted">On your server or private cloud · an <b className="font-semibold">open-source model</b>, no third-party API</p>
            <ul className="mt-6 flex flex-col gap-3.5 text-[15px]">
              {[
                <><b className="font-semibold">Invoices never leave your infrastructure</b></>,
                <>Runs a local open-source LLM — no data sent out</>,
                <>Your compliance boundary — GDPR by design</>,
                <>Best for firms, healthcare, legal &amp; enterprise</>,
              ].map((t, i) => (
                <li key={i} className="flex gap-3 text-fg"><span className="text-gold">{CHECK}</span><span>{t}</span></li>
              ))}
            </ul>
            <a href="mailto:henkwim@blockstatsolutions.com?subject=Facturis%20Private%20Edition" className="mt-8 rounded-xl bg-gradient-to-br from-gold to-[#8a5a12] py-3 text-center text-sm font-semibold text-white transition hover:-translate-y-0.5">
              Request the Private Edition
            </a>
          </div>
        </div>
      </section>

      {/* privacy */}
      <section id="privacy" className="border-y border-hair bg-ink-1/60">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2">
          <div>
            <span className="eyebrow">The difference</span>
            <h2 className="font-display mt-3 text-[clamp(1.7rem,3.4vw,2.5rem)] leading-tight text-fg">
              Most tools quietly ship your invoices to <span className="text-gold">someone else&apos;s</span> cloud.
            </h2>
            <p className="mt-4 text-fg-muted">
              Facturis doesn&apos;t have to. The Private Edition runs the entire pipeline — OCR, extraction, storage — inside your own network, on an open-source model. Nothing is forwarded, logged elsewhere, or used to train anyone&apos;s system.
            </p>
            <ul className="mt-6 flex flex-col gap-3 text-[15px] text-fg">
              <li className="flex gap-3"><span className="text-gold">{CHECK}</span>Documents stay on hardware you control.</li>
              <li className="flex gap-3"><span className="text-gold">{CHECK}</span>No third-party API sees a single line item.</li>
              <li className="flex gap-3"><span className="text-gold">{CHECK}</span>A clean answer for your DPA and auditors.</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-hair2 bg-ink-1 p-6">
            <div className="mb-4 font-mono text-[11px] uppercase tracking-widest text-fg-faint">Private Edition topology</div>
            <div className="rounded-2xl border border-dashed border-gold/50 bg-gold/[0.04] p-5">
              <div className="mb-3 font-mono text-[13px] text-gold">╭─ your infrastructure ─╮</div>
              <div className="flex flex-col gap-2.5">
                {[
                  ["Invoices & receipts", "uploaded from your web / mobile"],
                  ["Open-source model", "OCR + extraction, on your GPU/CPU"],
                  ["Your database", "booked entries & audit trail"],
                ].map(([t, s]) => (
                  <div key={t} className="rounded-xl border border-hair bg-ink-1 px-4 py-3">
                    <div className="text-sm font-semibold text-fg">{t}</div>
                    <div className="text-xs text-fg-faint">{s}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 font-mono text-[13px] text-gold">╰───────────────────────╯</div>
            </div>
            <div className="mt-4 text-center font-mono text-xs text-fg-faint">outbound to any external AI cloud: <b className="text-gold">none</b></div>
          </div>
        </div>
      </section>

      {/* cta */}
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <BrandMark size={44} />
        <h2 className="font-display mx-auto mt-5 max-w-xl text-[clamp(1.9rem,4vw,2.8rem)] leading-tight text-fg">See it book an invoice in under a minute.</h2>
        <p className="mx-auto mt-4 max-w-md text-fg-muted">Open the live demo, upload a sample, correct a field, and watch the dashboard update.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/login" className="rounded-xl bg-gradient-to-br from-brand to-[#5b49d6] px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5">
            Try the live demo →
          </Link>
          <a href="mailto:henkwim@blockstatsolutions.com?subject=Facturis%20access%20request" className="rounded-xl border border-hair2 bg-ink-1 px-6 py-3 text-sm font-semibold text-fg transition hover:border-brand/50">
            Request access
          </a>
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-hair">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-6 py-10">
          <div className="max-w-sm">
            <Brand />
            <p className="mt-3 text-sm text-fg-faint">Private AI bookkeeping for Dutch freelancers and firms. Cloud or self-hosted — your invoices, your infrastructure.</p>
          </div>
          <div className="flex gap-6 text-sm text-fg-muted">
            <a href="#how" className="transition hover:text-fg">How it works</a>
            <a href="#editions" className="transition hover:text-fg">Editions</a>
            <a href="#privacy" className="transition hover:text-fg">Privacy</a>
            <Link href="/login" className="transition hover:text-fg">Demo</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
