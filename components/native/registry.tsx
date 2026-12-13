import type { ComponentType } from "react";
import type { PageProps } from "./site";
import { HomePage, PricingPage, ContactPage, MusicVisualizerPage, makeLegal } from "./pages";

// Every route the site serves.
export const nativeRoutes: Record<string, ComponentType<PageProps>> = {
  "/": HomePage,
  "/pricing": PricingPage,
  "/music-visualizer": MusicVisualizerPage,
  "/contact": ContactPage,
  "/privacy": makeLegal("/privacy/"),
  "/terms": makeLegal("/terms/"),
  "/cookies": makeLegal("/cookies/"),
  "/refund": makeLegal("/refund/"),
};
