// Rendert aus den SVGs die PNGs für GitHub, das Programmsymbol, die Store-Kacheln und das
// Seitenbild des Installers. Zeichenfläche ist das Electron des Projekts; weitere Programme sind nicht nötig.
// Aufruf: npm run icon (nur diese Dateien) oder npm run brand (vorher die SVGs)
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { _electron as electron } from "@playwright/test";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = file => readFileSync(join(root, file), "utf8");
const write = (file, data) => writeFileSync(join(root, file), data);

const profile = mkdtempSync(join(tmpdir(), "anatomie-brand-"));
const blank = join(profile, "main.cjs");
writeFileSync(blank, `const { app, BrowserWindow } = require("electron");
app.whenReady().then(() => new BrowserWindow({ show: false }).loadURL("about:blank"));`);
const app = await electron.launch({ args: [blank, `--user-data-dir=${profile}`] });
const page = await app.firstWindow();

/** Zeichnet ein SVG mittig auf eine Fläche und liefert PNG- und Rohdaten (RGBA). */
async function draw(svg, width, height, size = [width, height], background = null) {
  const sized = svg.replace(/<svg ([^>]*?)>/, (_, attributes) =>
    `<svg ${attributes.replace(/ (width|height)="[^"]*"/g, "")} width="${size[0]}" height="${size[1]}">`);
  const result = await page.evaluate(async ([svg, width, height, size, background]) => {
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (background) { context.fillStyle = background; context.fillRect(0, 0, width, height); }
    context.drawImage(image, (width - size[0]) / 2, (height - size[1]) / 2, size[0], size[1]);
    return { png: canvas.toDataURL("image/png").split(",")[1], raw: background ? [...context.getImageData(0, 0, width, height).data] : null };
  }, [sized, width, height, size, background]);
  return { png: Buffer.from(result.png, "base64"), raw: result.raw };
}

/** ICO mit eingebetteten PNGs (ab Windows Vista). */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, index) => {
    const entry = 6 + 16 * index;
    header[entry] = header[entry + 1] = size % 256;
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(image => image.png)]);
}

/** BMP mit 24 Bit: NSIS liest keine PNGs. */
function bmp(raw, width, height) {
  const stride = Math.ceil(width * 3 / 4) * 4;
  const data = Buffer.alloc(54 + stride * height);
  data.write("BM");
  data.writeUInt32LE(data.length, 2);
  data.writeUInt32LE(54, 10);
  data.writeUInt32LE(40, 14);
  data.writeInt32LE(width, 18);
  data.writeInt32LE(height, 22);
  data.writeUInt16LE(1, 26);
  data.writeUInt16LE(24, 28);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const from = (y * width + x) * 4;
    const to = 54 + (height - 1 - y) * stride + x * 3;
    data[to] = raw[from + 2]; data[to + 1] = raw[from + 1]; data[to + 2] = raw[from];
  }
  return data;
}

try {
  const logo = read("public/logo.svg");
  const images = [];
  for (const size of [16, 24, 32, 48, 64, 128, 256]) images.push({ size, png: (await draw(logo, size, size)).png });
  write("build/icon.ico", ico(images));
  for (const [name, width, height, size] of [
    ["Square150x150Logo", 150, 150, 100], ["Square44x44Logo", 44, 44, 44], ["StoreLogo", 50, 50, 50], ["Wide310x150Logo", 310, 150, 100],
  ]) write(`build/appx/${name}.png`, (await draw(logo, width, height, [size, size])).png);

  const white = read("docs/assets/mark-white.svg");
  const sidebar = await draw(white, 164, 314, [132, 132], "#0E7569");
  write("build/installerSidebar.bmp", bmp(sidebar.raw, 164, 314));

  for (const [name, width, height] of [["avatar", 512, 512], ["banner", 1280, 640], ["mark-black", 512, 512], ["mark-white", 512, 512]]) {
    write(`docs/assets/${name}.png`, (await draw(read(`docs/assets/${name}.svg`), width, height)).png);
  }
  console.log("Symbole und PNGs aktualisiert");
} finally {
  await app.close();
  rmSync(profile, { recursive: true, force: true });
}
