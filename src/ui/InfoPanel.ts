import { Structure } from "../types";
import { SettingsManager } from "../utils/SettingsManager";
import { escapeHtml, formatStructureName, formatTranslatedName } from "../utils/text";
import { regionLabel, systemLabel } from "./constants";
import { INFO_PANEL_EMPTY_HTML } from "./layout";
import { renderIcon } from "./icons";
import { UI } from "../i18n/de";

/** Rechte Seitenleiste mit Namen, Metadaten und Aktionen zur gewählten Struktur. */
export class InfoPanel {
  constructor(private readonly settingsManager: SettingsManager) {}

  private get element(): HTMLElement | null {
    return document.getElementById("info-panel");
  }

  open(): void {
    this.element?.classList.add("open");
  }

  close(): void {
    this.element?.classList.remove("open");
  }

  toggle(): void {
    this.element?.classList.toggle("open");
  }

  clear(): void {
    const content = document.getElementById("info-content");
    if (!content) return;
    // Nach „Ausblenden“ der gewählten Struktur muss die Ansicht weiterhin zurücksetzbar sein.
    content.innerHTML = `${INFO_PANEL_EMPTY_HTML}
      <div class="structure-links">
        <button class="btn btn-quiet" data-action="reset-view">${renderIcon("reset")}${UI.resetViewButton}</button>
      </div>`;
    content.querySelector("[data-action='reset-view']")!
      .addEventListener("click", () => window.dispatchEvent(new CustomEvent("reset-view")));
  }

  show(structure: Structure): void {
    const content = document.getElementById("info-content");
    if (!content) return;
    const color = this.settingsManager.getSystemColor(structure.system);
    const latin = formatStructureName(structure.nameLatin);
    const title = structure.nameDe ? formatTranslatedName(structure.nameDe, structure.nameLatin) : latin;

    content.innerHTML = `
      <div class="structure-info">
        <h3 class="structure-title">${escapeHtml(title)}</h3>
        <dl class="facts">
          <dt>${UI.langEn}</dt><dd class="structure-latin">${escapeHtml(latin)}</dd>
          <dt>${UI.systemWord}</dt><dd><span class="system-dot" style="background: ${color};"></span>${escapeHtml(systemLabel(structure.system))}</dd>
          ${structure.region ? `<dt>${UI.regionWord}</dt><dd>${escapeHtml(regionLabel(structure.region))}</dd>` : ""}
        </dl>
        <div class="structure-actions">
          <button class="btn btn-primary" data-action="isolate-structure">${renderIcon("isolate")}${UI.isolateButton}</button>
          <button class="btn" data-action="hide-structure">${renderIcon("hide")}${UI.hideStructureButton}</button>
        </div>
        <div class="structure-links">
          <button class="btn btn-quiet" data-action="reset-view">${renderIcon("reset")}${UI.resetViewButton}</button>
          <button class="btn btn-quiet" data-action="add-note">${renderIcon("note")}${UI.addNoteButton}</button>
          <button class="btn btn-quiet" data-action="toggle-bookmark">${renderIcon("bookmark")}${UI.toggleBookmarkButton}</button>
        </div>
      </div>
    `;

    const details: Record<string, unknown> = {
      "isolate-structure": structure,
      "hide-structure": structure,
      "reset-view": undefined,
      "add-note": structure.id,
      "toggle-bookmark": structure.id,
    };
    content.querySelectorAll<HTMLButtonElement>("[data-action]").forEach(button => {
      const action = button.dataset.action!;
      button.addEventListener("click", () => window.dispatchEvent(new CustomEvent(action, { detail: details[action] })));
    });
  }
}
