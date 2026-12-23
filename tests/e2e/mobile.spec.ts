import { expect, Page, test } from "@playwright/test";
import { collectErrors, findHiddenControls } from "./helpers";

/** Handy-Layout: Kopfzeile, eingeklappte Seitenleiste, Detailbogen und Tippflächen. */

const MODES = ["atlas", "labelQuiz", "quiz", "flashcards", "progress", "notes"];
let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = collectErrors(page);
  await page.goto("./");
  await expect(page.locator("canvas.atlas-canvas")).toBeVisible();
  await expect(page.locator(".atlas-loading")).toBeHidden();
});

test.afterEach(() => {
  expect(errors, "keine Konsolenfehler").toEqual([]);
});

async function openMode(page: Page, mode: string): Promise<void> {
  await page.click(`.mode-tab[data-mode='${mode}']`);
  await expect(page.locator(`.mode-tab[data-mode='${mode}']`)).toHaveAttribute("aria-current", "page");
}

test("alle Modi sind erreichbar, ohne seitlich zu scrollen", async ({ page }) => {
  for (const mode of MODES) {
    await openMode(page, mode);
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, mode).toBeLessThanOrEqual(0);
    expect(await findHiddenControls(page, "#canvas-container button, .app-header button"), mode).toEqual([]);
  }
});

test("Seitenleiste startet eingeklappt und lässt sich umschalten", async ({ page }) => {
  const toggle = page.locator("#sidebar-toggle");
  await expect(page.locator("#sidebar")).toBeHidden();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(page.locator(".tree-group[data-system='skeletal']")).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await toggle.click();
  await expect(page.locator("#sidebar")).toBeHidden();
});

test("Suche öffnet die Treffer, Auswahl zeigt die Details", async ({ page }) => {
  await page.fill("#search-input", "femur");
  await page.locator(".search-result-item").first().click();
  await expect(page.locator("#sidebar")).toBeHidden();
  await expect(page.locator("#info-panel")).toHaveClass(/open/);
  await expect(page.locator(".structure-title")).toContainText("Femur");
});

test("Tippflächen in der Kopfzeile sind mindestens 44 px hoch", async ({ page }) => {
  const heights = await page.locator(".app-header button").evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().height));
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
});
