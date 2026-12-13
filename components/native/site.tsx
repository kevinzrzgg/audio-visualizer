import Link from "next/link";
import type { ReactNode } from "react";
import type { PageContent, PageSection, PageTable } from "../../lib/content";
import type { SiteConfig } from "../../lib/site-config";
import { SiteEvents } from "../SiteEvents";
import { uiStringsFor } from "../../lib/ui-strings";

// Shared page chrome + building blocks. Look: Stage Dark — every rule (the
// design tokens, the tool's own classes and this chrome's classes) lives in
// components/native/recipe-styles.ts, the stylesheet linked on every page.
export type PageProps = {
  route: SiteConfig["routes"][number];
  content: PageContent;
  config: SiteConfig;
};

type Cfg = SiteConfig & { language?: string; brandName?: string };

function chromeT(config?: Cfg) {
  return uiStringsFor(config?.language ?? "en");
}

export function Page({ route, config, children }: Omit<PageProps, "content"> & { children: ReactNode }) {
  const cfg = config as Cfg;
  return (
    <div className="av-page" data-chrome="av">
      <a className="av-skip" href="#main">{chromeT(cfg).skipToContent}</a>
      <SiteHeader config={config} current={route} />
      <main id="main" className="av-main">{children}</main>
      <SiteFooter config={config} />
      <SiteEvents />
    </div>
  );
}

export function Header({ current, config }: { current: SiteConfig["routes"][number] | string; config: SiteConfig }) {
  const t = chromeT(config as Cfg);
  const nav = config.nav ?? [];
  const norm = (h: string) => (h.length > 1 && !h.endsWith("/") ? `${h}/` : h);
  const cur = norm(typeof current === "string" ? current : (current?.path ?? "/"));
  return (
    <header className="av-header">
      <div className="av-shell av-header-row">
        <Link href="/" className="av-brand">
          <span className="av-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="av-brandname">{t.navHome}</span>
        </Link>
        <nav className="av-nav" aria-label={t.navAria}>
          {nav.map((item: { label: string; href: string }) => (
            <Link
              key={item.href}
              href={item.href}
              className="av-navlink"
              aria-current={norm(item.href) === cur ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/#tool" className="av-cta">{t.headerCta}</Link>
      </div>
    </header>
  );
}
export const SiteHeader = Header;

export function Footer({ config }: { config: SiteConfig }) {
  const t = chromeT(config as Cfg);
  const groups = config.footerGroups ?? [];
  return (
    <footer className="av-footer">
      <div className="av-shell av-footer-top">
        <div className="av-footer-brand">
          <span className="av-brandname">{t.navHome}</span>
          <p>{t.footerBlurb}</p>
          <a className="av-mail" href={`mailto:${t.supportEmail}`}>{t.supportEmail}</a>
        </div>
        {groups.map((group: { title: string; links: { label: string; href: string }[] }) => (
          <nav key={group.title} className="av-fgroup" aria-label={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="av-shell av-footnote"><p>{config.footerNote}</p></div>
    </footer>
  );
}
export const SiteFooter = Footer;

/** Inline markdown for approved copy: [label](href) links and **bold**. */
export function Markdown({ text }: { text: string }) {
  const src = String(text ?? "");
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > last) parts.push(src.slice(last, m.index));
    if (m[1]) {
      const href = m[2];
      const external = /^https?:/i.test(href);
      parts.push(
        <a key={`l${key++}`} href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
          {m[1]}
        </a>,
      );
    } else {
      parts.push(<strong key={`b${key++}`}>{m[3]}</strong>);
    }
    last = m.index + m[0].length;
  }
  if (last < src.length) parts.push(src.slice(last));
  return <>{parts}</>;
}

export function Section({ id, title, body, tone, children }: {
  id?: string;
  title?: string;
  body?: string;
  tone?: "band" | "base";
  children?: ReactNode;
}) {
  return (
    <section id={id} className={`av-section${tone === "band" ? " av-band" : ""}`}>
      <div className="av-shell">
        {title ? <h2>{title}</h2> : null}
        {body ? <p className="av-prose"><Markdown text={body} /></p> : null}
        {children}
      </div>
    </section>
  );
}

export function Steps({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="av-steps">
      {steps.map((step) => (
        <li key={step.title}>
          <span className="av-stepnum" aria-hidden="true" />
          <div>
            <h3>{step.title}</h3>
            <p><Markdown text={step.body} /></p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Cards({ items, cols = 3 }: { items: { title: string; body: string }[]; cols?: 2 | 3 | 4 }) {
  return (
    <div className={`av-cards av-cards-${cols}`}>
      {items.map((item) => (
        <div key={item.title} className="av-card">
          <h3>{item.title}</h3>
          <p><Markdown text={item.body} /></p>
        </div>
      ))}
    </div>
  );
}

export function Points({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ul className="av-points">
      {items.map((item) => (
        <li key={item.title}>
          <strong>{item.title}</strong>
          <span><Markdown text={item.body} /></span>
        </li>
      ))}
    </ul>
  );
}

export function DataTable({ table }: { table: PageTable }) {
  const checked = table.lastCheckedAt
    ? new Date(`${table.lastCheckedAt}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "";
  return (
    <figure className="av-tablewrap">
      <div className="ss-scroll av-table-scroll">
        <table className="av-table">
          {table.caption ? <caption>{table.caption}</caption> : null}
          <thead>
            <tr>{table.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i}>
                {row.cells.map((cell, j) => <td key={j}><Markdown text={cell} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.lastCheckedAt ? (
        <figcaption className="av-checked">
          Limits checked <time dateTime={table.lastCheckedAt}>{checked}</time>.
        </figcaption>
      ) : null}
    </figure>
  );
}

export function Faq({ items }: { items: { question: string; answer: string }[] }) {
  if (!items?.length) return null;
  return (
    <dl className="av-faq">
      {items.map((item) => (
        <div key={item.question} className="av-faqrow">
          <dt>{item.question}</dt>
          <dd><Markdown text={item.answer} /></dd>
        </div>
      ))}
    </dl>
  );
}

/** The page's last section: back to the tool, with the tool's own verb. */
export function Closing({ id, title, body, actionLabel, href }: {
  id?: string;
  title: string;
  body: string;
  actionLabel: string;
  href: string;
}) {
  return (
    <section id={id} className="av-closing">
      <div className="av-shell av-closing-in">
        <h2>{title}</h2>
        <p><Markdown text={body} /></p>
        <Link href={href} className="av-closing-btn">{actionLabel}</Link>
      </div>
    </section>
  );
}

// (The chrome CSS lives in components/native/recipe-styles.ts.)

