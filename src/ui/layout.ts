/**
 * Statisches HTML-Gerüst der Anwendung (Header, Sidebar, Hauptbereich, Info-Panel).
 * Die Lizenzhinweise im „Über“-Tab müssen erhalten bleiben (CC BY-SA 4.0).
 */

import { UI } from "../i18n/de";
import { IconName, renderIcon, renderLogoMark } from "./icons";

export const INFO_PANEL_EMPTY_HTML = `<p class="info-panel-empty">${UI.infoEmptyText}</p>`;

/** `short` steht auf dem Smartphone unter dem Symbol. */
const MODES: Array<{ id: string; label: string; short: string; icon: IconName }> = [
  { id: "atlas", label: UI.modeAtlas, short: UI.modeAtlas, icon: "atlas" },
  { id: "labelQuiz", label: UI.modeLabelQuiz, short: UI.modeLabelQuizShort, icon: "label" },
  { id: "quiz", label: UI.modeQuiz, short: UI.modeQuiz, icon: "quiz" },
  { id: "flashcards", label: UI.modeFlashcards, short: UI.modeFlashcardsShort, icon: "cards" },
  { id: "progress", label: UI.modeProgress, short: UI.modeProgress, icon: "chart" },
  { id: "notes", label: UI.modeNotes, short: UI.modeNotes, icon: "note" },
];

function renderModeTab(mode: (typeof MODES)[number], active: boolean): string {
  return `<button class="mode-tab${active ? " active" : ""}" data-mode="${mode.id}"${active ? ` aria-current="page"` : ""}>${renderIcon(mode.icon)}<span class="mode-tab-full">${mode.label}</span><span class="mode-tab-short">${mode.short}</span></button>`;
}

function renderAbout(version: string): string {
  return `
    <section id="about-content" class="about-content" hidden aria-labelledby="about-title">
      <div class="about-intro">
        <img src="./logo.svg" alt="" class="about-logo">
        <h2 id="about-title">${UI.appTitle}</h2>
        <p class="about-version">${UI.versionLabel} ${version}</p>
        <p>${UI.aboutIntro}</p>
      </div>
      <section class="about-section">
        <h3>${UI.aboutCodeTitle}</h3>
        <p>${UI.aboutCodeText}</p>
        <a href="https://opensource.org/license/mit" target="_blank" rel="noopener noreferrer">${UI.aboutMitLink}</a>
      </section>
      <section class="about-section">
        <h3>${UI.aboutModelsTitle}</h3>
        <p>${UI.aboutModelsText}</p>
        <ul class="about-sources">
          <li><a href="https://github.com/Z-Anatomy/Models-of-human-anatomy" target="_blank" rel="noopener noreferrer">${UI.aboutSourceZAnatomy}</a></li>
          <li>${UI.aboutSourceBodyParts}</li>
          <li>${UI.aboutSourceWiki}</li>
        </ul>
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">${UI.aboutCcLink}</a>
      </section>
      <section class="about-section">
        <h3>${UI.aboutComponentsTitle}</h3>
        <p>${UI.aboutComponentsText1}</p>
        <p>${UI.aboutComponentsText2}</p>
        <a href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noopener noreferrer">${UI.aboutApacheLink}</a>
      </section>
      <details class="about-notices">
        <summary>${UI.aboutNoticesTitle}</summary>
        <iframe src="./licenses/third-party.html" title="${UI.aboutNoticesTitle}" loading="lazy"></iframe>
      </details>
    </section>`;
}

export function renderAppLayout(version: string): string {
  return `
    <div class="app-layout" id="app-layout">
      <header class="app-header">
        <div class="titlebar">
          <div class="header-brand">${renderLogoMark()}<span>${UI.appTitle}</span></div>
          <div class="header-tools">
            <div class="header-search" id="global-search">
              ${renderIcon("search")}
              <input type="search" class="search-input" placeholder="${UI.globalSearchPlaceholder}" aria-label="${UI.globalSearchLabel}" aria-keyshortcuts="Control+K" id="search-input">
              <kbd aria-hidden="true">${UI.searchShortcut}</kbd>
            </div>
            <button class="btn-icon" id="theme-toggle" aria-label="${UI.themeToggleLabel}" title="${UI.themeToggleLabel}">${renderIcon("sun", 16, "theme-icon-sun")}${renderIcon("moon", 16, "theme-icon-moon")}</button>
            <button class="btn-icon" id="settings-btn" aria-label="${UI.settings}" title="${UI.settings}">${renderIcon("settings")}</button>
          </div>
        </div>
        <div class="modebar">
          <button class="btn-icon sidebar-toggle" id="sidebar-toggle" aria-label="${UI.sidebarToggleLabel}" aria-controls="sidebar" aria-expanded="true" title="${UI.sidebarToggleLabel}">${renderIcon("sidebar")}<span class="sidebar-toggle-text">${UI.tabStructures}</span></button>
          <span class="modebar-sep" aria-hidden="true"></span>
          <nav class="mode-tabs" id="mode-tabs" aria-label="${UI.modeNavLabel}">
            ${MODES.map((mode, index) => renderModeTab(mode, index === 0)).join("")}
          </nav>
        </div>
      </header>

      <aside class="app-sidebar" id="sidebar">
        <div class="sidebar-tabs">
          <button class="sidebar-tab active" data-tab="tree" id="tab-tree">${UI.tabStructures}</button>
          <button class="sidebar-tab" data-tab="search" id="tab-search">${UI.tabSearch}</button>
          <button class="sidebar-tab" data-tab="about" id="tab-about">${UI.tabAbout}</button>
        </div>
        <div class="sidebar-content" id="sidebar-content">
          <div class="tree-search">
            <input type="search" class="search-input" id="tree-search" placeholder="${UI.treeFilterPlaceholder}" aria-label="${UI.treeFilterLabel}">
          </div>
          <div id="structure-tree"></div>
          <div id="search-results" style="display: none;"></div>
          ${renderAbout(version)}
        </div>
      </aside>

      <main class="main-content">
        <div class="canvas-container" id="canvas-container"></div>
      </main>

      <aside class="info-panel" id="info-panel" aria-labelledby="info-title">
        <div class="info-panel-header">
          <h2 class="info-panel-title" id="info-title">${UI.infoTitle}</h2>
          <button class="btn-icon" id="info-close" aria-label="${UI.infoCloseLabel}" aria-controls="info-panel" title="${UI.infoCloseLabel}">${renderIcon("close")}</button>
        </div>
        <div class="info-panel-content" id="info-content">${INFO_PANEL_EMPTY_HTML}</div>
      </aside>

      <footer class="statusbar">
        <span class="status-text" id="status-text">${UI.statusReady}</span>
        <span class="status-info">
          <span id="status-count"></span>
          <span id="status-language"></span>
          <span>${UI.versionLabel} ${version}</span>
        </span>
      </footer>
    </div>`;
}
