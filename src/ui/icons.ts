/** Einheitliche Linien-Icons (24er-Raster, Strichstärke 1,75) für Listen, Rückmeldungen und Leerzustände. */
const icon = (paths: string, size = 18): string =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const PATHS = {
  note: `<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>`,
  bookmark: `<path d="M18 21l-6-4.5L6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/>`,
  edit: `<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>`,
  trash: `<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>`,
  done: `<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>`,
  chart: `<path d="M4 20h16M7 16v-4M12 16V6M17 16v-7"/>`,
} as const;

export type IconName = keyof typeof PATHS;

export function renderIcon(name: IconName, size?: number): string {
  return icon(PATHS[name], size);
}

/** Leerzustand mit Icon, Aussage und optionalem Hinweis. Texte kommen aus src/i18n/de.ts. */
export function renderEmptyState(name: IconName, title: string, hint = ""): string {
  return `
    <div class="empty-state">
      ${renderIcon(name, 32)}
      <p class="empty-state-title">${title}</p>
      ${hint ? `<p class="empty-state-hint">${hint}</p>` : ""}
    </div>`;
}
