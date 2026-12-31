/**
 * Einziges Icon-Set: 24er-Raster, Strichstärke 1,75, Farbe vom umgebenden Text.
 * Rein dekorativ (aria-hidden): Der Name der Aktion steht immer im Text oder aria-label.
 */
const PATHS = {
  // Lernmodi
  atlas: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  label: "M4 5h9l7 7-7 7H4zM8.5 12h.1",
  quiz: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 16.6v.1",
  cards: "M4 8h12v12H4zM8 8V4h12v12h-4",
  chart: "M4 20h16M7 16v-4M12 16V6M17 16v-7",
  note: "M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h4",
  // Rahmen
  sidebar: "M4 5h16v14H4zM9.5 5v14",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4.5 4.5",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  moon: "M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5z",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  close: "M6 6l12 12M18 6L6 18",
  // Aktionen
  bookmark: "M6 4h12v17l-6-4.5L6 21z",
  edit: "M5 19l1-4L16 5l3 3L9 18zM14 7l3 3",
  trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13",
  isolate: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 9h6v6H9z",
  hide: "M4 12s3-5.5 8-5.5 8 5.5 8 5.5-3 5.5-8 5.5S4 12 4 12zM5 19L19 5",
  reset: "M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10H9",
  home: "M4 11l8-7 8 7M6.5 9v11h11V9",
  rotateLeft: "M5 5v5h5M5 10a7.5 7.5 0 1 1-.5 4",
  rotateRight: "M19 5v5h-5M19 10a7.5 7.5 0 1 0 .5 4",
  download: "M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14",
  upload: "M12 15V4M7.5 8.5L12 4l4.5 4.5M5 20h14",
  // Rückmeldungen
  check: "M5 12.5l4.5 4.5L19 7.5",
  done: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 12.5l2.7 2.7L16 9.5",
  warning: "M12 4l9 16H3zM12 10v4.5M12 17.2v.1",
  error: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v6M12 16.4v.1",
} as const;

export type IconName = keyof typeof PATHS;

export function renderIcon(name: IconName, size = 16, extraClass = ""): string {
  return `<svg class="icon${extraClass ? ` ${extraClass}` : ""}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${PATHS[name]}"/></svg>`;
}

/** Programmzeichen, in der Oberfläche einfarbig: Der Akzent gehört der Bedienung. Geometrie wie public/logo.svg. */
export function renderLogoMark(size = 20): string {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="8 4 48 52" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="32" cy="13" r="6.5" fill="currentColor" stroke="none"/><path d="M14 51V43a18 17 0 0 1 36 0v8" stroke-linecap="butt"/><path d="M32 36v.1M32 43.5v.1M32 51v.1"/></svg>`;
}

/** Rückmeldung mit Symbol und Text auf getönter Fläche – nie nur über Farbe. */
export function renderBadge(type: "success" | "error" | "warning", text = ""): string {
  const icons = { success: "check", error: "error", warning: "warning" } as const;
  return `<span class="badge badge-${type}">${renderIcon(icons[type], 14)}${text}</span>`;
}

/** Leerzustand mit Icon, Aussage und optionalem Hinweis. Texte kommen aus src/i18n/de.ts. */
export function renderEmptyState(name: IconName, title: string, hint = ""): string {
  return `
    <div class="empty-state">
      ${renderIcon(name, 24)}
      <p class="empty-state-title">${title}</p>
      ${hint ? `<p class="empty-state-hint">${hint}</p>` : ""}
    </div>`;
}
