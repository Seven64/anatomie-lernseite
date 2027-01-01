// Nimmt die Bilder der README aus der gebauten App auf (docs/images).
// Aufruf: npm run build && npm run brand:images
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { _electron as electron } from "@playwright/test";

const root = fileURLToPath(new URL("../../", import.meta.url));
const out = join(root, "docs", "images");
const [width, height] = [1366, 768];
mkdirSync(out, { recursive: true });

async function record(theme) {
  const profile = mkdtempSync(join(tmpdir(), "anatomie-images-"));
  const app = await electron.launch({
    cwd: root,
    args: [".", `--user-data-dir=${profile}`, "--force-device-scale-factor=1"],
    env: { ...process.env, ANATOMIE_DISABLE_UPDATES: "1" },
  });
  try {
    const page = await app.firstWindow();
    await app.evaluate(({ BrowserWindow }, size) => BrowserWindow.getAllWindows()[0].setContentSize(...size), [width, height]);
    await page.waitForSelector("canvas.atlas-canvas");
    // Fester Zufall: gleiche Fragen und Karten bei jedem Lauf
    await page.addInitScript(() => {
      let seed = 7;
      Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    });
    await page.evaluate(value => localStorage.setItem("anatomy-settings", JSON.stringify({ theme: value })), theme);

    const shot = name => page.screenshot({ path: join(out, `${name}-${theme}.png`) });
    const settled = async () => {
      await page.waitForSelector(".atlas-loading", { state: "hidden" });
      await page.waitForTimeout(1500);
    };
    const show = async system => {
      // Kein check(): Bei der Muskulatur bleiben Faszien verborgen, das Kästchen zeigt dann „teilweise“.
      await page.click(`.tree-group-visibility[data-system='${system}']`);
      await settled();
    };
    const range = (selector, value) => page.locator(selector).evaluate((input, next) => {
      input.value = String(next);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }, value);
    const zoom = async (x, y, steps) => {
      await page.mouse.move(x, y);
      for (let step = 0; step < steps; step++) { await page.mouse.wheel(0, -120); await page.waitForTimeout(60); }
      await page.mouse.move(700, 20);
      await page.waitForTimeout(900);
    };
    const restart = async () => {
      await page.reload();
      await page.waitForSelector("canvas.atlas-canvas");
      await settled();
      await page.click(".cut-controls summary").catch(() => {});
    };

    await restart();
    await show("muscular");
    await page.waitForSelector(".layer-peel-range:not([disabled])", { timeout: 60_000 });
    await settled();
    await range(".layer-peel-range", 1);
    await zoom(830, 260, 5);
    await shot("atlas");

    if (theme === "light") {
      await restart();
      await page.fill("#search-input", "femur");
      await page.locator(".search-result-item", { hasText: "Oberschenkelknochen (Femur) (links)" }).click();
      await settled();
      await shot("details");

      await restart();
      await range(".tree-group-opacity[data-system='skeletal']", 25);
      await show("cardiovascular");
      await zoom(830, 230, 5);
      await shot("gefaesse");

      await page.click(".mode-tab[data-mode='quiz']");
      await page.locator("#filter-system").selectOption("skeletal");
      await page.waitForSelector("#quiz-loading", { state: "hidden" });
      await page.waitForTimeout(1500);
      await shot("quiz");

      await page.click(".mode-tab[data-mode='flashcards']");
      await page.click("#flashcard");
      await page.waitForTimeout(700);
      await shot("karteikarten");
    }
  } finally {
    await app.close();
    rmSync(profile, { recursive: true, force: true });
  }
}

await Promise.all(["light", "dark"].map(record));
console.log(`Bilder in ${out} aktualisiert`);
