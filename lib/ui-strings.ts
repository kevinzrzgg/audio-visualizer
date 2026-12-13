/** Every word the site's own code writes for a visitor, by key — never literals
 * in components. The page passes uiStringsFor(language) to client tools; a
 * client component never imports lib/site-config. */

export type UiStrings = typeof EN;

const EN = {
  dropHint: "Drop a song in",
  canvasAria: "Beat-reactive visualizer canvas",
  visualizerAria: "Music visualizer",
  styleLabel: "Visual style",
  colorsLabel: "Colors",
  aspectLabel: "Frame shape",
  songLabel: "Song file",
  dropzoneText: "Drop an MP3, WAV, M4A or FLAC file here",
  chooseFile: "Choose file",
  chooseSongFirst: "Choose a song first",
  playTheSong: "Play the song",
  pause: "Pause",
  seekLabel: "Seek within the song",
  privacyNote: "Files stay on your device — nothing uploads.",
  formatLabel: "File format",
  resolutionLabel: "Resolution",
  estimateLine: (mb: number, res: string) => `Estimated file size ≈ ${mb} MB · ${res} · 30 fps`,
  safariNote: "Chrome and Edge record in real time, in about the song's length. Safari renders frame by frame and takes several times longer.",
  exportingStage: "Exporting",
  cancelExport: "Cancel export",
  waitNoteText: "The free export ends with a 3-second outro card.",
  waitNoteLink: "Remove it — Creator $1 first month",
  dismiss: "Dismiss",
  exportNow: (fmt: string) => `Export ${fmt}`,
  addSongToExport: "Add a song to export",
  download: "Download",
  outroNote: "Free plan: the video ends with a 3-second outro card.",
  outroFileName: (ext: string) => `audio-visualizer.${ext}`,
  removeOutroTitle: "Liked the video? Take the outro card off it",
  removeOutroB1: "No outro card on any export",
  removeOutroB2: "10-minute videos — three times the free cap",
  removeOutroB3: "30 exports a month instead of 3",
  plansNote: "Paid plans remove the outro card and raise the caps — compare them on the pricing page.",
  limit4kTitle: "4K is a Studio feature",
  limit4kWorkaround: "Free exports at 1080p — switch the resolution back to keep going.",
  limitLengthTitle: "Your song is longer than the free 3-minute cap",
  limitLengthWorkaround: "Trim the song to 3 minutes to fit the free cap.",
  limitQuotaTitle: "All 3 free exports for this month are used",
  limitQuotaWorkaround: "The count resets at the start of next month.",
  decodeError: "That file could not be played. Try an MP3, WAV or M4A.",
  exportUnsupported: "Exporting is not supported in this browser — try Chrome, Edge or Safari 16+.",
  exportEmpty: "The recording came out empty. Play the song once, then export again.",
  // chrome
  navHome: "Audio Visualizer",
  navVariant: "Music visualizer",
  navPricing: "Pricing",
  navContact: "Contact",
  navAria: "Site navigation",
  headerCta: "Open the visualizer",
  supportEmail: "support@audio-visualizer.app",
  menuOpen: "Menu",
  menuClose: "Close",
  footerSite: "Site",
  footerLegal: "Legal",
  footerBlurb: "Turn music into video in your browser — free, no upload, no watermark on the picture.",
  skipToTool: "Skip to the visualizer",
  skipToContent: "Skip to content",
} as const;

const STRINGS: Record<string, UiStrings> = { en: EN };

export function uiStringsFor(language: string): UiStrings {
  return STRINGS[language] ?? EN;
}
