import type { PageProps } from "./site";
import { Page, Hero, Section, Faq, Closing, Markdown } from "./site";
import Visualizer from "./Visualizer";
import { ContactForm } from "./ContactForm";
import type { ReactNode } from "react";

const freeTier = { name: "Free", price: "$0", period: "forever", blurb: "Everything you need to make a music video tonight.", features: ["Plays as much as you like in the browser", "All 12 styles and 6 color sets", "16:9, 9:16 and 1:1 frames", "No sign-in and no upload"], recommended: false, href: "/" };

/* Paid plans stay on the page as "Coming soon": this launch is free first. */
const paidTiers = [
  { name: "Pro", price: "$7.99", period: "per month", features: ["Everything in Free", "$1 for your first month, new customers only", "10 video exports a month with sound", "No watermark", "Up to 10-minute songs"] },
  { name: "Pro, billed yearly", price: "$6.67", period: "per month, billed $79.99 yearly", features: ["Everything in Pro", "Save 17%"] },
  { name: "Studio", price: "$15.99", period: "per month", features: ["Everything in Pro", "30 video exports a month", "Custom logo and colors", "Videos up to 20 minutes (10 on phones)"] },
  { name: "Studio, billed yearly", price: "$13.33", period: "per month, billed $159.99 yearly", features: ["Everything in Studio", "Save 17%"] },
  { name: "One Song Pass", price: "$4.99", period: "one payment", features: ["1 video export with sound", "No watermark", "Videos up to 20 minutes (10 on phones)", "Does not renew"] },
];

export function HomePage({ content }: PageProps) {
  const tool = content.sections.find((s) => s.id === "tool") ?? { id: "tool" };
  const sections = content.sections.filter((s) => s.id !== "tool");
  const closing = sections.find((s) => s.id === "make-yours");
  const body = sections.filter((s) => s.id !== "make-yours");
  return (
    <Page current="/">
      <div className="av-container av-hero">
        <div>
          <h1>{content.h1}</h1>
          {content.heroText ? <div className="av-lede"><Markdown text={content.heroText} /></div> : null}
        </div>
      </div>
      <section id={tool.id} className="av-container av-tool" aria-label="Music visualizer">
        <Visualizer />
      </section>
      {body.map((section) => <Section key={section.id} section={section} />)}
      <Faq entries={(content.faq ?? []).map((f) => ({ question: f.question, answer: f.answer }))} title="Frequently asked questions" />
      {closing ? (
        <Closing id={closing.id} title={closing.title} line={closing.body} action={<a className="av-btn" href="#tool">Open the visualizer</a>} />
      ) : null}
    </Page>
  );
}

export function PricingPage({ content }: PageProps) {
  const comparison = content.sections.find((s) => s.table);
  const others = content.sections.filter((s) => s.id !== "plans" && s.id !== "comparison" && s.id !== "faq" && s.table === undefined);
  return (
    <Page current="/pricing/">
      <Hero content={content} />
      <section id="plans" className="av-container av-band" aria-labelledby="plans-h">
        <div className="av-sec-head"><h2 id="plans-h">{content.sections.find((s) => s.id === "plans")?.title ?? "Plans"}</h2></div>
        <div className="av-tiers">
          <TierCard tier={freeTier} />
          {paidTiers.map((t) => <TierCard key={t.name} tier={t} soon />)}
        </div>
      </section>
      {comparison ? <Section section={comparison} /> : null}
      {others.map((section) => <Section key={section.id} section={section} />)}
      <Faq entries={(content.faq ?? []).map((f) => ({ question: f.question, answer: f.answer }))} title="Pricing questions" />
    </Page>
  );
}

type Tier = { name: string; price: string; period: string; features: string[]; recommended?: boolean; href?: string };

function TierCard({ tier, soon }: { tier: Tier; soon?: boolean }) {
  return (
    <article className="av-tier" data-tier={tier.name}>
      {tier.recommended ? <span className="av-tag">Start here</span> : null}
      <h3>{tier.name}</h3>
      <p className="av-price">{tier.price}<small> {tier.period}</small></p>
      <ul>{tier.features.map((f) => <li key={f}>{f}</li>)}</ul>
      {soon ? (
        <span className="av-btn av-btn-ghost" aria-disabled="true">Coming soon</span>
      ) : (
        <a className="av-btn" href={tier.href ?? "/"}>Start free</a>
      )}
    </article>
  );
}

export function ContactPage({ content }: PageProps) {
  const sections = content.sections;
  return (
    <Page current="/contact/">
      <Hero content={content} />
      <section id="contact-form" className="av-container av-band" aria-labelledby="contact-form-h">
        <div className="av-sec-head">
          <h2 id="contact-form-h">Send us a message</h2>
          <p>We answer within two working days.</p>
        </div>
        <ContactForm />
      </section>
      {sections.map((section) => <Section key={section.id} section={section} />)}
    </Page>
  );
}

export function LegalPage({ content, current }: PageProps & { current: string }) {
  return (
    <Page current={current}>
      <Hero content={content} />
      {content.sections.map((section) => <Section key={section.id} section={section} />)}
      <section className="av-container av-band" aria-label="Contact about this policy">
        <div className="av-sec-head">
          <h2>Questions about this page</h2>
          <div><Markdown text="Write through the [contact form](/contact/)." /></div>
        </div>
      </section>
    </Page>
  );
}

export function makeLegal(current: string) {
  return function Legal(props: PageProps) { return <LegalPage {...props} current={current} />; };
}

export type { ReactNode };
