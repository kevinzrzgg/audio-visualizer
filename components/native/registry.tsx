import type { ComponentType } from "react";
import type { PageProps } from "./site";
import { HomePage, PricingPage, ContactPage, makeLegal } from "./pages";

// Every route the site serves. Free-first launch: no /sign-in/, /account/ or
// checkout route exists (lib/site-config.json routes list none).
export const nativeRoutes: Record<string, ComponentType<PageProps>> = {
  "/": HomePage,
  "/pricing": PricingPage,
  "/contact": ContactPage,
  "/privacy": makeLegal("/privacy/"),
  "/terms": makeLegal("/terms/"),
  "/cookies": makeLegal("/cookies/"),
  "/refund": makeLegal("/refund/"),
};
