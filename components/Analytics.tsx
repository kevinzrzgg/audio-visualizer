"use client";

// The site's analytics tags, from lib/site-config.json's analyticsTags (Shipsite
// keeps it current; hardcoded ids are never right twice). Renders nothing: the
// effect below installs the vendors' bootstraps on the production build only, so
// previews, dev Workers and QA browsers never send a visit anywhere.
//
// Every URL in this file is one of the five vendors the config can name. The
// static.cloudflareinsights.com beacon is loaded from here, as config says; a
// second beacon on the live page that no file here holds is Cloudflare's own
// injection, not this code.
import { useEffect } from "react";
import siteConfigJson from "@/lib/site-config.json";

type AnalyticsTags = {
  ga4?: string;
  gtm?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

let installed = false;

function install(tags: AnalyticsTags): void {
  if (installed || typeof document === "undefined" || typeof window === "undefined") return;
  installed = true;
  const w = window as unknown as {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  };
  const head = document.head;
  const addScript = (src: string, attrs: Record<string, string> = {}) => {
    const el = document.createElement("script");
    el.src = src;
    el.async = true;
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    head.appendChild(el);
  };

  // Google Tag Manager.
  if (tags.gtm) {
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    addScript(`https://www.googletagmanager.com/gtm.js?id=${tags.gtm}`);
  }
  // Google Analytics 4.
  if (tags.ga4) {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag(...args: unknown[]) { w.dataLayer!.push(args); };
    w.gtag("js", new Date());
    w.gtag("config", tags.ga4);
    addScript(`https://www.googletagmanager.com/gtag/js?id=${tags.ga4}`);
  }
  // Microsoft Clarity.
  if (tags.clarity) {
    w.clarity = w.clarity || function clarity(...args: unknown[]) {
      (w as unknown as { clarity?: { q?: unknown[] } }).clarity!.q = (w as unknown as { clarity?: { q?: unknown[] } }).clarity!.q || [];
      (w as unknown as { clarity: { q: unknown[] } }).clarity.q.push(args);
    };
    addScript(`https://www.clarity.ms/tag/${tags.clarity}`);
  }
  // Cloudflare Web Analytics (the site's own beacon token).
  if (tags.cloudflare) {
    addScript("https://static.cloudflareinsights.com/beacon.min.js", {
      "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
    });
  }
  // Plausible: the src and domain both come from the config, never written here.
  if (tags.plausible?.src) {
    addScript(tags.plausible.src, { "data-domain": tags.plausible.domain ?? "" });
  }
}

export default function Analytics(): null {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    install((siteConfigJson as unknown as { analyticsTags?: AnalyticsTags }).analyticsTags ?? {});
  }, []);
  return null;
}
