import * as THREE from "three";
import { CameraControls } from "../../utils/CameraControls";
import { SettingsManager } from "../../utils/SettingsManager";
import { addStudioLights, createRenderer, DemandRenderer, readCssColor, updateClipping } from "../../utils/three";

/** Liefert true, wenn sich der Inhalt geändert hat und neu gezeichnet werden muss. */
type FrameHandler = (now: number) => boolean | void;

/** Renderer, Kamera, Steuerung und Renderschleife des Atlas. */
export class AtlasScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: CameraControls;
  private readonly demand: DemandRenderer;
  private readonly frameHandlers: FrameHandler[] = [];
  private readonly resizeObserver: ResizeObserver;
  private readonly unsubscribeSettings: () => void;
  private animationId: number | null = null;
  private cameraDistance: number;

  constructor(private readonly container: HTMLElement, settingsManager: SettingsManager) {
    this.renderer = createRenderer();
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Lichter und Modelle stehen fest: Schatten nur nach Inhaltsänderungen neu berechnen (invalidate()).
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.domElement.classList.add("atlas-canvas");
    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    this.camera.position.set(0, 0, 2);
    this.demand = new DemandRenderer(this.renderer, this.scene, this.camera);

    this.renderer.domElement.setAttribute("aria-label", "3D-Ansicht: ziehen zum Drehen, Rad oder Pinch zum Zoomen, Pfeiltasten drehen");
    this.controls = new CameraControls(this.camera, this.renderer.domElement);
    this.controls.autoRotate = settingsManager.get("autoRotate");
    this.cameraDistance = settingsManager.get("cameraDistance");

    addStudioLights(this.scene, true);
    this.updateBackground();

    this.unsubscribeSettings = settingsManager.subscribe(settings => {
      this.controls.autoRotate = settings.autoRotate;
      if (settings.cameraDistance !== this.cameraDistance) {
        const scale = settings.cameraDistance / this.cameraDistance;
        const offset = this.camera.position.clone().sub(this.controls.target).multiplyScalar(scale);
        this.camera.position.copy(this.controls.target).add(offset);
        this.cameraDistance = settings.cameraDistance;
      }
    });

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
  }

  /** Faktor für das Einpassen der Kamera (Einstellung „Kameraabstand“). */
  get framingPadding(): number {
    return 1.2 * (this.cameraDistance / 2);
  }

  /** Nach jeder Änderung an Sichtbarkeit, Material oder Schnitt aufrufen: neu zeichnen, Schatten neu berechnen. */
  invalidate(): void {
    this.renderer.shadowMap.needsUpdate = true;
    this.demand.invalidate();
  }

  updateBackground(): void {
    this.scene.background = readCssColor("--bg-primary", "#f3f6f6");
    this.invalidate();
  }

  onFrame(handler: FrameHandler): void {
    this.frameHandlers.push(handler);
  }

  start(): void {
    const loop = (now: number) => {
      this.animationId = requestAnimationFrame(loop);
      this.controls.update(now);
      updateClipping(this.camera, this.controls.distance);
      for (const handler of this.frameHandlers) if (handler(now)) this.demand.invalidate();
      this.demand.frame(now);
    };
    this.animationId = requestAnimationFrame(loop);
  }

  /** Normalisierte Gerätekoordinaten eines Mausereignisses. */
  toPointer(event: MouseEvent, target = new THREE.Vector2()): THREE.Vector2 {
    const rect = this.renderer.domElement.getBoundingClientRect();
    return target.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
  }

  dispose(): void {
    if (this.animationId !== null) cancelAnimationFrame(this.animationId);
    this.animationId = null;
    this.resizeObserver.disconnect();
    this.unsubscribeSettings();
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.scene.clear();
  }

  private resize(): void {
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.demand.resize(width, height);
  }
}
