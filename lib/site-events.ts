// The site's one measurement helper. A call site reports the event that happens
// there, and only that — never a step the page has not actually taken. The
// measurement kit (lib/shipsite-events.ts, the builder rewrites it every build)
// also reports page_view, task_start / task_complete / task_error, export and
// cta_click from its own watchers; when this helper and the kit report the same
// step at the same moment, the kit drops its copy, so nothing counts twice.
import { track } from "./shipsite-events";

type Props = Record<string, string | number | boolean>;

export function reportTaskStart(props: Props = {}): void {
  track("task_start", props);
}

export function reportTaskComplete(props: Props = {}): void {
  track("task_complete", props);
}

export function reportExport(props: Props = {}): void {
  track("export", props);
}

// An export attempt that failed (encode error, unsupported format). Wired beside
// reportExport where the site produces a downloadable file.
export function reportExportFailed(props: Props = {}): void {
  track("export_failed", props);
}

export function reportCtaClick(props: Props = {}): void {
  track("cta_click", props);
}

// Free-first launch: no checkout exists yet, so nothing calls this today. The
// moment checkout turns on, the site's first step into the hosted payment page
// calls it. purchase itself is granted only by the payment platform's webhook
// and is refused at the events route when it comes from a visitor's browser.
export function reportCheckoutStarted(props: Props = {}): void {
  track("checkout_started", props);
}

export function reportPurchase(props: Props = {}): void {
  track("purchase", props);
}

// A preset the visitor applied (the visualizer's Style and Colors pickers).
export function reportPresetApplied(props: Props = {}): void {
  track("preset_applied", props);
}

export function reportPageView(props: Props = {}): void {
  track("page_view", props);
}
