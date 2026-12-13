import Link from "next/link";
import type { ReactNode } from "react";
import type { PageContent, PageSection } from "../../lib/content";
import type { SiteConfig } from "../../lib/site-config";

/* Shared chrome and content blocks for every page of Audio Visualizer. */

export const INK = "#160b1c";

const css = `
:root{--bg:#ff6fae;--surface:#ffe4ee;--text:#2b1436;--accent:#7a1255;--ink:#160b1c;--measure:70ch;--max:1320px}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font-family:Karla,system-ui,sans-serif;font-size:17px;line-height:1.6;-webkit-font-smoothing:antialiased}
h1,h2,h3{font-family:Syne,system-ui,sans-serif;font-weight:700;letter-spacing:-.02em;line-height:1.15;margin:0 0 .5em}
/* text-display / text-title: the kit's Utopia steps 4 and 3, copied as literals
   because the kit stylesheet is not linked on these pages. */
h1{font-size:clamp(2.0736rem,1.8236rem + 1.0255vw,2.7466rem)}h2{font-size:clamp(1.728rem,1.5537rem + .7151vw,2.1973rem)}h3{font-size:1.1rem}
p{margin:0 0 1em}a{color:var(--accent)}
.av-skip{position:absolute;left:1rem;top:-4rem;background:var(--ink);color:#fff;padding:.6rem 1rem;border-radius:10px;z-index:50}
.av-skip:focus{top:1rem}
.av-container{max-width:var(--max);margin:0 auto;padding:0 24px}
.av-header{position:sticky;top:0;z-index:20;background:rgba(255,111,174,.92);backdrop-filter:blur(8px);border-bottom:1px solid rgba(43,20,54,.12)}
.av-header-row{display:flex;align-items:center;gap:2rem;height:64px}
.av-brand{font-family:Syne,system-ui,sans-serif;font-weight:700;font-size:1.15rem;color:var(--text);text-decoration:none;display:flex;align-items:center;gap:.55rem}
.av-brand svg{flex:none}
.av-nav{display:flex;gap:1.5rem}
.av-nav a{color:var(--text);text-decoration:none;font-weight:600;padding:.4rem 0;border-bottom:2px solid transparent}
.av-nav a:hover,.av-nav a[aria-current=page]{border-color:var(--accent);color:var(--accent)}
.av-hero{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:2rem;align-items:end;padding:2.2rem 0 1.2rem}
.av-lede p{font-size:clamp(1.05rem,1.4vw,1.25rem);max-width:60ch;margin:0}
.av-band{background:var(--surface);border-radius:28px;padding:3.5rem 0;margin:2rem 0}
.av-band + .av-band{margin-top:0}
.av-sec-head{max-width:var(--measure);margin-bottom:1.6rem}
.av-grid{display:grid;gap:1.25rem}
.av-card{background:#fff8fa;border-radius:18px;padding:1.3rem 1.4rem;border:1px solid rgba(43,20,54,.08)}
.av-card h3{margin-bottom:.3rem}
.av-card p:last-child{margin-bottom:0}
.av-steps{list-style:none;counter-reset:s;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1.25rem}
.av-steps li{counter-increment:s;background:#fff8fa;border-radius:18px;padding:1.2rem 1.3rem}
.av-steps li::before{content:counter(s);display:block;font-family:Syne,system-ui,sans-serif;font-weight:700;color:var(--accent);font-size:1.4rem;margin-bottom:.3rem}
.av-steps h3,.av-items h3{margin-bottom:.3rem}
.av-steps p:last-child,.av-items p:last-child{margin-bottom:0}
.av-prose{max-width:var(--measure)}
.av-prose a,.av-md a{color:var(--accent)}
.av-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:48px;padding:0 1.4rem;border-radius:10px;border:0;font:inherit;font-weight:700;cursor:pointer;text-decoration:none;background:var(--accent);color:#fff;transition:background .22s ease,transform .22s ease}
.av-btn:hover{background:#5e0d41}.av-btn:active{transform:translateY(1px)}
.av-btn:focus-visible,.av-nav a:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
.av-btn-secondary{background:var(--text);color:#ffe4ee}
.av-btn-secondary:hover{background:#4a2459}
.av-btn-ghost{background:transparent;color:var(--text);border:2px solid var(--text)}.av-btn-ghost:hover{background:rgba(43,20,54,.08)}
.av-btn[aria-disabled=true],.av-btn-ghost[aria-disabled=true]{background:rgba(43,20,54,.08);color:var(--text);border-color:rgba(43,20,54,.25);cursor:default}
.av-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0;tab-index:-1}
.av-tiers{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1.25rem;align-items:stretch}
.av-tier{background:#fff8fa;border-radius:18px;padding:1.3rem 1.4rem;border:1px solid rgba(43,20,54,.08);display:flex;flex-direction:column}
.av-tier h3{margin-bottom:.2rem}.av-tier .av-tag{margin:0 0 .5rem}
.av-price{font-family:Syne,system-ui,sans-serif;font-weight:700;font-size:2rem;margin:0 0 .8rem}.av-price small{font-family:Karla,system-ui,sans-serif;font-weight:400;font-size:.95rem;color:var(--text)}
.av-tier ul{list-style:none;margin:0 0 1.2rem;padding:0;display:grid;gap:.4rem;flex:1}
.av-tier li::before{content:"✓";color:var(--accent);font-weight:700;margin-right:.5rem}
.av-tier .av-btn{align-self:flex-start}
.av-tool{margin:1rem 0 2rem}
.av-tag{display:inline-block;background:var(--ink);color:#fff;font-size:.78rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:.2rem .6rem;border-radius:999px;margin-bottom:.6rem}
.av-faq{display:grid;gap:.8rem;max-width:var(--measure)}
.av-faq details{background:#fff8fa;border-radius:18px;padding:1rem 1.3rem}
.av-faq summary{font-weight:700;cursor:pointer;font-family:Syne,system-ui,sans-serif}
.av-faq details[open] summary{margin-bottom:.5rem}
.av-closing{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem}
.av-table-wrap{overflow-x:auto;background:#fff8fa;border-radius:18px;padding:.5rem}
.av-table{border-collapse:collapse;width:100%;min-width:640px;font-size:.98rem}
.av-table th,.av-table td{text-align:left;padding:.75rem .9rem;border-bottom:1px solid rgba(43,20,54,.1);vertical-align:top}
.av-table tr:last-child td{border-bottom:0}
.av-table th{font-family:Syne,system-ui,sans-serif}
.av-table thead th{white-space:nowrap;min-width:112px}
.av-table td:first-child{font-weight:700}
.av-footer{margin-top:3rem;padding:2.5rem 0 2rem;color:var(--text)}
.av-footer-grid{display:grid;grid-template-columns:1.4fr repeat(3,1fr);gap:1.5rem}
.av-footer h3{font-size:.95rem;margin-bottom:.5rem}
.av-footer ul{list-style:none;margin:0;padding:0;display:grid;gap:.35rem}
.av-footer a{color:var(--text);text-decoration:none}.av-footer a:hover{color:var(--accent)}
.av-footer small{display:block;margin-top:1.6rem;font-size:.9rem}
.av-form{display:grid;gap:1rem;background:#fff8fa;border-radius:18px;padding:1.6rem;max-width:640px}
.av-form label{display:grid;gap:.35rem;font-weight:700}
.av-form input,.av-form select,.av-form textarea{font:inherit;padding:.75rem .9rem;border-radius:10px;border:1px solid rgba(43,20,54,.25);background:#fff;color:var(--text);width:100%}
.av-form input:focus-visible,.av-form select:focus-visible,.av-form textarea:focus-visible{outline:3px solid var(--ink);outline-offset:1px}
.av-status{border-radius:12px;padding:.9rem 1.1rem;font-weight:600}
.av-status-ok{background:#e2f7ea;color:#14532d}.av-status-err{background:#ffe0e6;color:#7a1233}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:900px){.av-hero{grid-template-columns:1fr}.av-hero-photo{display:none}.av-footer-grid{grid-template-columns:1fr 1fr}}
@media (max-width:640px){.av-nav{display:none}.av-band{border-radius:20px;padding:2.4rem 0}.av-container{padding:0 16px}}
`;

export function SiteStyles() {
  return <style data-shipsite-sheet="site">{css}</style>;
}

/** Text with [label](href) links, in paragraphs split on blank lines. */
export function Markdown({ text }: { text: string }) {
  const render = (chunk: string): ReactNode[] => {
    const out: ReactNode[] = [];
    const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let key = 0;
    while ((m = re.exec(chunk))) {
      if (m.index > last) out.push(chunk.slice(last, m.index));
      const href = m[2];
      const external = /^https?:\/\//.test(href);
      out.push(external
        ? <a key={key++} href={href} target="_blank" rel="noopener noreferrer">{m[1]}</a>
        : <Link key={key++} href={href}>{m[1]}</Link>);
      last = m.index + m[0].length;
    }
    if (last < chunk.length) out.push(chunk.slice(last));
    return out;
  };
  return <>{text.split(/\n{2,}/).map((p, i) => <p key={i}>{render(p)}</p>)}</>;
}

export function Brand() {
  return (
    <Link href="/" className="av-brand" aria-label="Audio Visualizer home">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="#160b1c" />
        <g fill="#ff6fae">
          <rect x="5" y="12" width="3" height="7" rx="1.5" />
          <rect x="10" y="7" width="3" height="14" rx="1.5" />
          <rect x="15" y="10" width="3" height="11" rx="1.5" fill="#ffd166" />
          <rect x="20" y="5" width="3" height="16" rx="1.5" fill="#7cf0ff" />
        </g>
      </svg>
      Audio Visualizer
    </Link>
  );
}

export function Header({ current }: { current: string }) {
  const links = [
    { href: "/", label: "Home" },
    { href: "/pricing/", label: "Pricing" },
    { href: "/contact/", label: "Contact" },
  ];
  return (
    <header className="av-header" data-chrome="site">
      <div className="av-container av-header-row">
        <Brand />
        <nav className="av-nav" aria-label="Site">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={l.href === current ? "page" : undefined}>{l.label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="av-footer" data-chrome="site">
      <div className="av-container">
        <div className="av-footer-grid">
          <div>
            <Brand />
            <p style={{ marginTop: ".6rem", maxWidth: "34ch" }}>A free music visualizer that runs in your browser. Your song never leaves your device.</p>
          </div>
          <div>
            <h3>Site</h3>
            <ul>
              <li><Link href="/">Visualizer</Link></li>
              <li><Link href="/pricing/">Pricing</Link></li>
              <li><Link href="/contact/">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h3>Legal</h3>
            <ul>
              <li><Link href="/terms/">Terms</Link></li>
              <li><Link href="/privacy/">Privacy</Link></li>
              <li><Link href="/cookies/">Cookies</Link></li>
              <li><Link href="/refund/">Refunds</Link></li>
            </ul>
          </div>
          <div>
            <h3>Write to us</h3>
            <ul>
              <li><Link href="/contact/">Contact form</Link></li>
            </ul>
          </div>
        </div>
        <small>© {new Date().getFullYear()} Audio Visualizer.</small>
      </div>
    </footer>
  );
}

export function Page({ current, children }: { current: string; children: ReactNode }) {
  return (
    <>
      <SiteStyles />
      <a className="av-skip" href="#main">Skip to content</a>
      <Header current={current} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}

export function Hero({ content, aside }: { content: PageContent; aside?: ReactNode }) {
  return (
    <div className="av-container av-hero">
      <div>
        <h1>{content.h1}</h1>
        {content.heroText ? <div className="av-lede"><Markdown text={content.heroText} /></div> : null}
      </div>
      {aside}
    </div>
  );
}

export function Section({ section }: { section: PageSection }) {
  const items = (section.items ?? []) as { title?: string; body?: string }[];
  const steps = (section.steps ?? []) as { title?: string; body?: string }[];
  return (
    <section className="av-container av-band" id={section.id} aria-labelledby={`${section.id}-h`}>
      <div className="av-sec-head">
        <h2 id={`${section.id}-h`}>{section.title}</h2>
        {section.body ? <Markdown text={section.body} /> : null}
      </div>
      {steps.length ? (
        <ol className="av-steps">
          {steps.map((s, i) => (
            <li key={i}>
              {s.title ? <h3>{s.title}</h3> : null}
              {s.body ? <div className="av-prose"><Markdown text={s.body} /></div> : null}
            </li>
          ))}
        </ol>
      ) : null}
      {items.length ? (
        <div className="av-grid av-items" style={{ gridTemplateColumns: `repeat(auto-fit,minmax(240px,1fr))` }}>
          {items.map((it, i) => (
            <div className="av-card" key={i}>
              {it.title ? <h3>{it.title}</h3> : null}
              {it.body ? <Markdown text={it.body} /> : null}
            </div>
          ))}
        </div>
      ) : null}
      {section.table ? (
        <div className="av-table-wrap">
          <table className="av-table">
            <caption className="sr-only">{section.table.caption}</caption>
            <thead>
              <tr><th scope="col">Feature</th>{section.table.columns.map((c, i) => <th scope="col" key={i}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {section.table.rows.map((r, i) => (
                <tr key={i}>{r.cells.map((c, j) => j === 0 ? <th scope="row" key={j}>{c}</th> : <td key={j}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}

export function Faq({ entries, id = "faq", title = "Questions" }: { entries: { question: string; answer: string }[]; id?: string; title?: string }) {
  if (!entries?.length) return null;
  return (
    <section className="av-container av-band" id={id} aria-labelledby={`${id}-h`}>
      <div className="av-sec-head"><h2 id={`${id}-h`}>{title}</h2></div>
      <div className="av-faq">
        {entries.map((f, i) => (
          <details key={i}>
            <summary>{f.question}</summary>
            <div className="av-prose"><Markdown text={f.answer} /></div>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Closing({ id, title, line, action, children }: { id: string; title: string; line?: string; action: ReactNode; children?: ReactNode }) {
  return (
    <section className="av-container av-band" id={id} aria-labelledby={`${id}-h`}>
      <div className="av-closing">
        <div>
          <h2 id={`${id}-h`}>{title}</h2>
          {line ? <Markdown text={line} /> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export type PageProps = { route: SiteConfig["routes"][number]; content: PageContent; config: SiteConfig };
