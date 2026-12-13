import type { PageSection } from "../../lib/content";
import { uiStringsFor } from "../../lib/ui-strings";
import { Stage } from "./Stage";
import { ContactForm } from "./ContactForm";
import {
  Page,
  Section,
  Steps,
  Cards,
  Points,
  DataTable,
  Faq,
  Closing,
  Markdown,
  type PageProps,
} from "./site";

type SplitSection = PageSection & { steps?: { title: string; body: string }[] };

function SplitSectionLayout({ section, withSide }: { section: SplitSection; withSide: boolean }) {
  return (
    <section className="av-section" id={section.id}>
      <div className="av-shell av-split">
        <div className="av-split-main">
          <h2>{section.title}</h2>
          <p className="av-prose"><Markdown text={section.body} /></p>
          {section.steps ? <Steps steps={section.steps} /> : null}
        </div>
        {withSide && section.image ? (
          <figure className="av-figure av-split-side">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={section.image.src} alt={section.image.alt} loading="lazy" />
            <figcaption className="credit">{section.image.credit ?? section.image.caption}</figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  );
}

function GenericSection({ section, tone, cardCols }: { section: PageSection; tone?: "band" | "base"; cardCols?: 2 | 3 | 4 }) {
  return (
    <Section id={section.id} title={section.title} body={section.body} tone={tone}>
      {section.items ? <Cards items={section.items} cols={cardCols ?? 3} /> : null}
      {section.table ? <DataTable table={section.table} /> : null}
    </Section>
  );
}

function LedeBand({ text }: { text: string }) {
  return (
    <section className="av-band av-ledeband">
      <div className="av-shell"><p className="av-lede"><Markdown text={text} /></p></div>
    </section>
  );
}

export function HomePage(props: PageProps) {
  const { content, config } = props;
  const closing = content.sections.find((s) => s.id === "closing");
  const start = content.ctas[0];
  const before = content.sections.filter((s) => s.id !== "closing" && s.id !== "intro");
  return (
    <Page route={props.route} config={config}>
      <section className="av-toolzone" id="tool">
        <div className="av-shell">
          <h1 className="av-h1">{content.h1}</h1>
          <Stage aspect="16:9" language="en" />
        </div>
      </section>
      <LedeBand text={content.heroText} />
      {before.map((s, i) => {
        if (s.id === "how-it-works") return <SplitSectionLayout key={s.id} section={s} withSide={Boolean(s.image)} />;
        return (
          <GenericSection
            key={s.id}
            section={s}
            tone={i % 2 === 1 ? "band" : "base"}
            cardCols={s.id === "limitations" ? 2 : 3}
          />
        );
      })}
      {content.faq?.length ? (
        <Section id="faq">
          <Faq items={content.faq} />
        </Section>
      ) : null}
      {closing && start ? (
        <Closing
          id="closing"
          title={closing.title}
          body={closing.body}
          actionLabel={start.label}
          href="#tool"
        />
      ) : null}
    </Page>
  );
}

export function MusicVisualizerPage(props: PageProps) {
  const { content, config } = props;
  const closing = content.sections.find((s) => s.id === "actions");
  const start = content.ctas[0];
  return (
    <Page route={props.route} config={config}>
      <section className="av-toolzone" id="tool">
        <div className="av-shell">
          <h1 className="av-h1">{content.h1}</h1>
          <Stage aspect="9:16" language="en" />
        </div>
      </section>
      <LedeBand text={content.heroText} />
      {content.sections.map((s, i) => {
        if (s.id === "how-it-works") return <SplitSectionLayout key={s.id} section={s} withSide={Boolean(s.image)} />;
        if (s.id === "actions" && closing && start) {
          return (
            <Closing
              id={closing.id}
              key={s.id}
              title={closing.title}
              body={closing.body}
              actionLabel={start.label}
              href="#tool"
            />
          );
        }
        return (
          <GenericSection
            key={s.id}
            section={s}
            tone={i % 2 === 1 ? "band" : "base"}
            cardCols={s.id === "styles" ? 4 : 3}
          />
        );
      })}
      {content.faq?.length ? (
        <Section id="faq">
          <Faq items={content.faq} />
        </Section>
      ) : null}
    </Page>
  );
}

// Launch state (shared/free-first-launch): the site shows no sign-in and no
// checkout controls until the owner connects Google sign-in and Waffo. The
// plans and their exact contract prices stay listed; nothing is for sale yet.
const TIER_PRICE: Record<string, { big: string; unit?: string; strike?: string }> = {
  Free: { big: "$0", unit: "forever" },
  Creator: { big: "$1", unit: "first month", strike: "$7/mo" },
  Studio: { big: "$15", unit: "/mo" },
  "Release Pass": { big: "$9.99", unit: "once" },
};

const YEARLY_ALT: Record<string, string> = {
  Creator: "Same limits, billed once: $5.83/mo, save 17%, billed $70 yearly.",
  Studio: "Same limits, billed once: $12.50/mo, save 17%, billed $150 yearly.",
};

const TIER_ORDER = ["Free", "Creator", "Studio", "Release Pass"];

function TierCard({ item, recommended }: { item: { title: string; body: string }; recommended?: boolean }) {
  const price = TIER_PRICE[item.title];
  const alt = YEARLY_ALT[item.title];
  if (!price) return null;
  return (
    <div className={`av-tier${recommended ? " av-tier-rec" : ""}`}>
      <h3>{item.title}</h3>
      <p className="av-price">
        <span className="av-price-big">{price.big}</span>
        {price.unit ? <span className="av-price-unit">{price.unit}</span> : null}
        {price.strike ? <s>{price.strike}</s> : null}
      </p>
      {alt ? <p className="av-tier-alt">{alt}</p> : null}
      <p className="av-tier-body"><Markdown text={item.body} /></p>
      {item.title !== "Free" ? <p className="av-tier-soon">Coming soon</p> : null}
    </div>
  );
}

export function PricingPage(props: PageProps) {
  const { content, config } = props;
  const plans = content.sections.find((s) => s.id === "plans");
  const comparison = content.sections.find((s) => s.id === "comparison");
  const faqSec = content.sections.find((s) => s.id === "faq");
  const byTitle = new Map((plans?.items ?? []).map((item) => [item.title, item]));
  const start = content.ctas.find((c) => c.action !== "checkout") ?? content.ctas[0];
  return (
    <Page route={props.route} config={config}>
      <section className="av-section" id="plans" style={{ paddingTop: 44 }}>
        <div className="av-shell">
          <h1 className="av-h1 av-h1page">{content.h1}</h1>
          <p className="av-lede"><Markdown text={content.heroText} /></p>
          {start ? (
            <p style={{ marginTop: 20 }}>
              <a className="av-closing-btn" href="/" style={{ minWidth: 220 }}>{start.label}</a>
            </p>
          ) : null}
          <p className="av-launch">
            <strong>Paid plans go on sale at launch.</strong> Until then the tool is free, with no sign-up.
          </p>
          <div className="av-tiers">
            {TIER_ORDER.map((title) => {
              const item = byTitle.get(title);
              return item ? <TierCard key={title} item={item} recommended={title === "Creator"} /> : null;
            })}
          </div>
        </div>
      </section>
      {comparison ? (
        <Section id="comparison" title={comparison.title} body={comparison.body} tone="band">
          {comparison.table ? <DataTable table={comparison.table} /> : null}
        </Section>
      ) : null}
      {faqSec ? (
        <Section id="faq" title={faqSec.title} body={faqSec.body}>
          {content.faq?.length ? <Faq items={content.faq} /> : null}
        </Section>
      ) : null}
    </Page>
  );
}

export function ContactPage(props: PageProps) {
  const { content, config } = props;
  const t = uiStringsFor("en");
  const write = content.ctas[0];
  return (
    <Page route={props.route} config={config}>
      <section className="av-section" id="contact">
        <div className="av-shell">
          <h1 className="av-h1 av-h1page">{content.h1}</h1>
          <p className="av-lede"><Markdown text={content.heroText} /></p>
          <div className="av-contact-grid">
            <div className="av-contact-main">
              <ContactForm />
            </div>
            <aside className="av-contact-side">
              <div className="av-contact-block">
                <h2>Reach us directly</h2>
                <a className="av-mail-big" href={`mailto:${t.supportEmail}`}>{t.supportEmail}</a>
                {write ? (
                  <p className="av-prose">
                    <a className="av-quietlink" href={write.href}>{write.label}</a>
                  </p>
                ) : null}
              </div>
              {content.sections.map((s) => (
                <div key={s.id} className="av-contact-block">
                  <h2>{s.title}</h2>
                  <p className="av-prose"><Markdown text={s.body} /></p>
                  {s.items ? <Points items={s.items} /> : null}
                </div>
              ))}
            </aside>
          </div>
        </div>
      </section>
    </Page>
  );
}

export function makeLegal(_route: string) {
  function LegalPage(props: PageProps) {
    const { content, config } = props;
    return (
      <Page route={props.route} config={config}>
        <section className="av-section av-legalhead">
          <div className="av-shell">
            <h1 className="av-h1 av-h1page">{content.h1}</h1>
            <p className="av-lede"><Markdown text={content.heroText} /></p>
          </div>
        </section>
        {content.sections.map((s) => (
          <GenericSection key={s.id} section={s} tone={s.id === content.sections[0]?.id ? "band" : "base"} />
        ))}
        {content.faq?.length ? (
          <Section id="faq">
            <Faq items={content.faq} />
          </Section>
        ) : null}
      </Page>
    );
  }
  return LegalPage;
}
