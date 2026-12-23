#!/usr/bin/env node
/**
 * Erstellt Screenshots aller Modi für die Vorher/Nachher-Dokumentation (Phase C/D).
 * Aufruf: node scripts/screenshots.mjs [vorher|nachher]
 * Voraussetzung: Dev-Server läuft (npm run dev, Standard http://127.0.0.1:5173/).
 * Die URL lässt sich per SCREENSHOT_URL überschreiben.
 * Standardmäßig headless (für Agentenläufe); mit SCREENSHOT_HEADED=1 sichtbar.
 * Bilder landen in screenshots/<phase>/ (per .gitignore ausgeschlossen).
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const phase = process.argv[2] ?? "vorher";
if (!["vorher", "nachher"].includes(phase)) {
  console.error(`Unbekannte Phase "${phase}". Erwartet: vorher|nachher`);
  process.exit(1);
}
const baseUrl = process.env.SCREENSHOT_URL ?? "http://127.0.0.1:5173/";
const outDir = join(process.cwd(), "screenshots", phase);
mkdirSync(outDir, { recursive: true });

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobil", width: 390, height: 844 },
];
const themes = [
  { name: "hell", value: "light", colorScheme: "light" },
  { name: "dunkel", value: "dark", colorScheme: "dark" },
];
const modes = ["atlas", "quiz", "labelQuiz", "flashcards", "progress"];

const errors = [];
const browser = await chromium.launch({ headless: process.env.SCREENSHOT_HEADED !== "1" });

for (const viewport of viewports) {
  for (const theme of themes) {
    const context = await browser.newContext({
      viewport,
      colorScheme: theme.colorScheme,
      locale: "de-DE",
    });
    // Einstellungen vor dem Laden setzen (Theme hell/dunkel, Sprache Deutsch).
    await context.addInitScript((themeValue) => {
      localStorage.setItem("anatomy-settings", JSON.stringify({ theme: themeValue, labelLanguage: "de" }));
    }, theme.value);
    const page = await context.newPage();
    page.setDefaultTimeout(120_000);
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`[${viewport.name}/${theme.name}] ${message.text()}`);
    });
    page.on("pageerror", (error) => errors.push(`[${viewport.name}/${theme.name}] ${error.message}`));

    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    // Atlas lädt das Skelettmodell; auf Baum, Canvas und Ende des Lade-Overlays warten.
    await page.locator(".tree-group[data-system='skeletal']").waitFor({ state: "visible" });
    await page.locator("canvas.atlas-canvas").waitFor({ state: "visible" });
    await page.locator(".atlas-loading").waitFor({ state: "hidden" });
    await page.waitForTimeout(2500);

    for (const mode of modes) {
      if (mode !== "atlas") {
        await page.locator(`[data-mode="${mode}"]`).click();
        await page.waitForTimeout(3500);
      } else {
        // Im Atlas eine Struktur öffnen, damit das Info-Panel sichtbar ist (optional).
        try {
          await page.locator(".tree-group[data-system='skeletal'] .tree-group-toggle").click({ timeout: 5000 });
          await page.locator(".tree-group[data-system='skeletal'] .tree-item-name").first().click({ timeout: 5000 });
          await page.waitForTimeout(2000);
        } catch {
          // Strukturbaum-Klick ist nur Zierde für das Bild – ohne Fehler weiter.
        }
      }
      const file = join(outDir, `${mode}-${viewport.name}-${theme.name}.png`);
      await page.screenshot({ path: file });
      console.log(`Gespeichert: ${file}`);
    }
    await context.close();
  }
}

await browser.close();
console.log(`\nFertig: ${modes.length * viewports.length * themes.length} Bilder in ${outDir}`);
if (errors.length > 0) {
  console.log(`\nKonsolenfehler (${errors.length}):`);
  for (const error of errors) console.log(`- ${error}`);
} else {
  console.log("Keine Konsolenfehler.");
}
