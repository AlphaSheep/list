const paths = {
  basket: '<path d="m4 10 2 9h12l2-9M2.5 10h19M8 10l4-6 4 6M10 14v2m4-2v2"/>',
  store: '<path d="M4 10v9h16v-9M3 10l2-5h14l2 5M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0m-11 9v-4h4v4"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
  grip: '<path stroke-width="2.8" d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>',
  repeat: '<path d="M3 11a8 8 0 1 1 2.5 6M3 5v6h6m3-3v4l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  edit: '<path d="m14.5 5.5 4 4M4.5 19.5l4.2-.8L20 7.4a1.4 1.4 0 0 0 0-2l-1.4-1.4a1.4 1.4 0 0 0-2 0L5.3 15.3l-.8 4.2Z"/>',
  undo: '<path d="M9 9H4V4m0 5 3-3a7 7 0 1 1 2.5 11.7"/>',
  back: '<path d="M19 12H5m6 6-6-6 6-6"/>',
} as const;

export type Icon = keyof typeof paths;

export function icon(name: Icon): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`;
}
