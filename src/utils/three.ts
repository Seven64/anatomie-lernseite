import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from "three-mesh-bvh";
import { RenderPacer } from "./renderPacing";

export const DRACO_DECODER_PATH = "./vendor/draco/";
/** Akzentviolett: kontrastiert mit Knochen (beige), Muskeln (rot) und Gefäßen. */
export const HIGHLIGHT_COLOR = 0x7c5cff;

// BVH-beschleunigtes Raycasting für alle Meshes aktivieren (three-mesh-bvh, MIT).
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
const boundingSphere = new THREE.Sphere();
/**
 * Die BVH entsteht erst, wenn ein Strahl ein Mesh wirklich treffen kann. Das spart beim
 * Laden Rechenzeit und Speicher für tausende Meshes, die nie angetippt werden.
 */
THREE.Mesh.prototype.raycast = function (this: THREE.Mesh, raycaster: THREE.Raycaster, intersects: THREE.Intersection[]): void {
  const { geometry } = this;
  if (!geometry.boundsTree && geometry.getAttribute("position")) {
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    boundingSphere.copy(geometry.boundingSphere!).applyMatrix4(this.matrixWorld);
    if (!raycaster.ray.intersectsSphere(boundingSphere)) return;
    geometry.computeBoundsTree();
  }
  acceleratedRaycast.call(this, raycaster, intersects);
};

/** GLTF-Loader mit lokalem Draco-Decoder. `dispose()` gibt den Decoder-Worker frei. */
export function createGltfLoader(): { loader: GLTFLoader; dispose: () => void } {
  const draco = new DRACOLoader();
  draco.setDecoderPath(DRACO_DECODER_PATH);
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  return { loader, dispose: () => draco.dispose() };
}

/**
 * Ursprünglicher Blender-Objektname eines Knotens. GLTFLoader „säubert“ `name`
 * (Punkte/Leerzeichen werden entfernt), der Originalname steht in userData.
 */
export function getNodeName(object: THREE.Object3D): string | undefined {
  const name = object.userData.atlasObjectName ?? object.userData.name;
  return typeof name === "string" ? name : undefined;
}

/** Alle Knoten unterhalb von `root`, deren Originalname `name` ist. */
export function findNodesByName(root: THREE.Object3D, name: string): THREE.Object3D[] {
  const result: THREE.Object3D[] = [];
  root.traverse(child => {
    if (getNodeName(child) === name || child.name === name) result.push(child);
  });
  return result;
}

/** Alle Meshes unterhalb der übergebenen Knoten (ohne Duplikate). */
export function collectMeshes(objects: THREE.Object3D[]): THREE.Mesh[] {
  const meshes = new Set<THREE.Mesh>();
  objects.forEach(object => object.traverse(child => {
    if (child instanceof THREE.Mesh) meshes.add(child);
  }));
  return [...meshes];
}

/**
 * Liest eine CSS-Variable als Three-Farbe. Der Umweg über ein Element ist nötig, weil
 * getPropertyValue() bei light-dark() nur den Ausdruck liefert, nicht die gültige Farbe.
 */
export function readCssColor(variable: string, fallback: string): THREE.Color {
  const probe = document.createElement("span");
  probe.style.display = "none";
  probe.style.color = `var(${variable}, ${fallback})`;
  document.body.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return new THREE.Color(value || fallback);
}

/** Standard-Lichtsetup (Ambient, Key, Fill, Rim) für alle 3D-Ansichten. */
export function addStudioLights(scene: THREE.Scene, castShadows = false): void {
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));

  const key = new THREE.DirectionalLight(0xffffff, 1);
  key.position.set(5, 10, 7);
  if (castShadows) {
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { near: 0.5, far: 20, left: -5, right: 5, top: 5, bottom: -5 });
  }
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xffffff, 0.3);
  fill.position.set(-5, 0, -5);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xffffff, 0.2);
  rim.position.set(0, -5, 0);
  scene.add(rim);
}

export function createHighlightMaterial(clippingPlanes?: THREE.Plane[]): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: HIGHLIGHT_COLOR,
    emissive: HIGHLIGHT_COLOR,
    emissiveIntensity: 0.45,
    clippingPlanes,
    clipShadows: Boolean(clippingPlanes),
  });
}

/** Renderer für alle 3D-Ansichten; nutzt auf Laptops mit zwei Grafikchips den schnelleren. */
export function createRenderer(): THREE.WebGLRenderer {
  return new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
}

/**
 * Zeichnet eine Szene nur bei Bedarf: nach {@link invalidate} oder wenn sich die Kamera
 * bewegt hat. Die Auflösung in Bewegung regelt {@link RenderPacer}.
 */
export class DemandRenderer {
  private readonly pacer = new RenderPacer();
  private readonly lastView = new THREE.Matrix4();
  private readonly lastProjection = new THREE.Matrix4();
  private scale = 1;

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    private readonly camera: THREE.PerspectiveCamera
  ) {
    renderer.setPixelRatio(this.fullPixelRatio);
    // Nach einem Grafik-Reset (Standby, Treiber, Speichermangel) ist auch die Schattenkarte leer.
    renderer.domElement.addEventListener("webglcontextrestored", () => {
      renderer.shadowMap.needsUpdate = true;
      this.invalidate();
    });
  }

  private get fullPixelRatio(): number {
    return Math.min(window.devicePixelRatio, 2);
  }

  invalidate(): void {
    this.pacer.invalidate();
  }

  resize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(this.fullPixelRatio * this.scale);
    this.renderer.setSize(width, height);
    this.invalidate();
  }

  /** In jedem Animationsbild aufrufen. Liefert true, wenn gezeichnet wurde. */
  frame(now: number): boolean {
    this.camera.updateMatrixWorld();
    const moving = !this.lastView.equals(this.camera.matrixWorld) || !this.lastProjection.equals(this.camera.projectionMatrix);
    const plan = this.pacer.next(now, moving);
    if (!plan.render) return false;
    this.lastView.copy(this.camera.matrixWorld);
    this.lastProjection.copy(this.camera.projectionMatrix);
    if (plan.scale !== this.scale) {
      this.scale = plan.scale;
      this.renderer.setPixelRatio(this.fullPixelRatio * plan.scale);
    }
    this.renderer.render(this.scene, this.camera);
    return true;
  }
}

/** Gibt Geometrien, BVHs und Materialien eines Teilbaums frei. */
export function disposeObject(root: THREE.Object3D): void {
  root.traverse(child => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.disposeBoundsTree?.();
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach(material => material.dispose());
  });
}

/** Minimale Schnittstelle einer Kamerasteuerung mit Zielpunkt (siehe CameraControls). */
export interface ControlsLike {
  readonly target: THREE.Vector3;
  stop?(): void;
}

export function frameCameraToObject(
  camera: THREE.PerspectiveCamera,
  controls: ControlsLike,
  object: THREE.Object3D,
  padding: number = 1.2
): void {
  frameCameraToBounds(camera, controls, new THREE.Box3().setFromObject(object), padding);
}

/** Box über alle sichtbaren Meshes (inkl. Sichtbarkeit der Eltern). */
export function computeVisibleBounds(object: THREE.Object3D, target = new THREE.Box3()): THREE.Box3 {
  target.makeEmpty();
  object.updateMatrixWorld(true);
  object.traverseVisible(child => {
    if (child instanceof THREE.Mesh && !child.userData.isBatch) target.expandByObject(child);
  });
  return target;
}

export function frameCameraToVisibleMeshes(
  camera: THREE.PerspectiveCamera,
  controls: ControlsLike,
  object: THREE.Object3D,
  padding: number = 1.2
): void {
  frameCameraToBounds(camera, controls, computeVisibleBounds(object), padding);
}

/**
 * Richtet die Kamera so aus, dass `bounds` vollständig sichtbar ist. Standard ist die
 * Vorderansicht; mit `keepDirection` bleibt die aktuelle Blickrichtung erhalten.
 */
export function frameCameraToBounds(
  camera: THREE.PerspectiveCamera,
  controls: ControlsLike,
  bounds: THREE.Box3,
  padding: number,
  keepDirection = false
): void {
  if (bounds.isEmpty()) return;
  controls.stop?.();

  const center = bounds.getCenter(new THREE.Vector3());
  const distance = fitDistance(camera, bounds, padding);

  const direction = keepDirection
    ? camera.position.clone().sub(controls.target).normalize()
    : new THREE.Vector3(0, 0, 1);
  if (!keepDirection) camera.up.set(0, 1, 0);
  controls.target.copy(center);
  camera.position.copy(center).addScaledVector(direction, distance);
  camera.lookAt(center);
  updateClipping(camera, distance);
}

/** Kameraabstand, bei dem `bounds` (mit Rand `padding`) vollständig ins Bild passt. */
export function fitDistance(camera: THREE.PerspectiveCamera, bounds: THREE.Box3, padding: number): number {
  const size = bounds.getSize(new THREE.Vector3());
  const maxDimension = Math.max(size.x, size.y, size.z, 1e-3);
  const fitHeightDistance = maxDimension / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  const fitWidthDistance = fitHeightDistance / Math.max(camera.aspect, 0.1);
  return padding * Math.max(fitHeightDistance, fitWidthDistance);
}

/** Near/Far an den Betrachtungsabstand anpassen (scharfe Tiefenauflösung beim Zoomen). */
export function updateClipping(camera: THREE.PerspectiveCamera, distance: number): void {
  const near = Math.max(distance / 200, 0.001);
  const far = Math.max(distance * 60, 10);
  if (Math.abs(camera.near - near) / near > 0.1 || camera.far !== far) {
    camera.near = near;
    camera.far = far;
    camera.updateProjectionMatrix();
  }
}
