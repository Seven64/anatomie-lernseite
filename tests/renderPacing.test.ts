import { describe, expect, it } from "vitest";
import { RenderPacer, SETTLE_MS } from "../src/utils/renderPacing";

function move(pacer: RenderPacer, frames: number, frameMs: number, start = 0): { now: number; scale: number } {
  let now = start;
  let scale = 1;
  for (let i = 0; i < frames; i++) {
    now += frameMs;
    const plan = pacer.next(now, true);
    expect(plan.render).toBe(true);
    scale = plan.scale;
  }
  return { now, scale };
}

describe("RenderPacer", () => {
  it("zeichnet im Stillstand nur nach Änderungen", () => {
    const pacer = new RenderPacer();
    expect(pacer.next(0, false)).toEqual({ render: true, scale: 1 });
    expect(pacer.next(16, false).render).toBe(false);
    pacer.invalidate();
    expect(pacer.next(32, false)).toEqual({ render: true, scale: 1 });
    expect(pacer.next(48, false).render).toBe(false);
  });

  it("behält auf schnellen Rechnern immer die volle Auflösung", () => {
    expect(move(new RenderPacer(), 60, 16).scale).toBe(1);
  });

  it("senkt die Auflösung in langsamer Bewegung, aber nie unter drei Viertel", () => {
    const pacer = new RenderPacer();
    expect(move(pacer, 6, 100).scale).toBeLessThan(1);
    expect(move(pacer, 100, 100, 600).scale).toBe(0.75);
  });

  it("zeichnet nach der Bewegung genau einmal in voller Auflösung", () => {
    const pacer = new RenderPacer();
    const { now } = move(pacer, 40, 100);
    expect(pacer.next(now + SETTLE_MS / 2, false).render).toBe(false);
    expect(pacer.next(now + SETTLE_MS, false)).toEqual({ render: true, scale: 1 });
    expect(pacer.next(now + SETTLE_MS + 16, false).render).toBe(false);
  });

  it("wertet lange Pausen nicht als langsame Bilder", () => {
    expect(move(new RenderPacer(), 20, 5000).scale).toBe(1);
  });
});
