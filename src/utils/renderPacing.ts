/**
 * Bildraten-Regelung für schwache Rechner (reine Logik, unit-getestet).
 *
 * Gezeichnet wird nur, wenn sich etwas geändert hat. Reicht die Leistung während einer
 * Bewegung nicht, sinkt vorübergehend die Auflösung; im Stillstand folgt immer ein
 * Bild in voller Auflösung – Details gehen nicht verloren.
 */

/** Über dieser mittleren Bilddauer wird die Auflösung in Bewegung gesenkt (< 30 Bilder/s). */
const SLOW_FRAME_MS = 34;
/** Unter dieser Dauer darf sie wieder steigen (> 50 Bilder/s). */
const FAST_FRAME_MS = 20;
/** Darunter wirkt das Modell in Bewegung sichtbar unscharf. */
const MIN_SCALE = 0.75;
const STEP = 0.8;
/** Ab dieser Bilddauer wird sofort reagiert statt erst zu mitteln. */
const STALL_MS = 100;
/** Bilder, über die gemittelt wird, bevor die Auflösung angepasst wird. */
const WINDOW = 4;
/** So lange muss die Ansicht ruhen, bis das Bild in voller Auflösung folgt. */
export const SETTLE_MS = 140;
/** Längere Pausen zwischen Bildern sind keine Renderzeit (Tab im Hintergrund, Ladevorgang). */
const MAX_SAMPLE_MS = 2000;

export interface FramePlan {
  render: boolean;
  /** Faktor auf die volle Auflösung (1 = volle Details). */
  scale: number;
}

export class RenderPacer {
  private dirty = true;
  private movingScale = 1;
  private lastMoveAt = -Infinity;
  private lastFrameAt: number | null = null;
  private drawnScale = 1;
  private samples: number[] = [];

  /** Inhalt hat sich geändert – beim nächsten Bild neu zeichnen. */
  invalidate(): void {
    this.dirty = true;
  }

  /** In jedem Animationsbild aufrufen. `moving` = die Kamera hat sich seit dem letzten Bild bewegt. */
  next(now: number, moving: boolean): FramePlan {
    if (moving) {
      if (this.lastFrameAt !== null) this.addSample(now - this.lastFrameAt);
      this.lastFrameAt = now;
      this.lastMoveAt = now;
      return this.draw(this.movingScale);
    }
    this.lastFrameAt = null;
    this.samples = [];
    const settled = now - this.lastMoveAt >= SETTLE_MS;
    if (settled && this.drawnScale < 1) return this.draw(1);
    if (this.dirty) return this.draw(settled ? 1 : this.drawnScale);
    return { render: false, scale: this.drawnScale };
  }

  private draw(scale: number): FramePlan {
    this.dirty = false;
    this.drawnScale = scale;
    return { render: true, scale };
  }

  private addSample(duration: number): void {
    if (duration > MAX_SAMPLE_MS) return;
    this.samples.push(duration);
    if (this.samples.length < WINDOW && duration < STALL_MS) return;
    const average = this.samples.reduce((sum, value) => sum + value, 0) / this.samples.length;
    this.samples = [];
    if (average > SLOW_FRAME_MS) this.movingScale = Math.max(MIN_SCALE, this.movingScale * Math.min(STEP, Math.sqrt(SLOW_FRAME_MS / average)));
    else if (average < FAST_FRAME_MS) this.movingScale = Math.min(1, this.movingScale / STEP);
  }
}
