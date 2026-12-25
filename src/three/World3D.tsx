import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CITIES, type City, type CityBuilding } from "../worldData";
import { createBuilding } from "./builders";
import { box, cone, cyl, glow, makeLabel, sphere, std } from "./helpers";
import { cls } from "../utils";

export interface FocusRequest {
  id: string;
  nonce: number;
}

interface World3DProps {
  mode: "country" | "city";
  city?: City | null;
  compact?: boolean;
  visitedCities?: string[];
  selectedBuildingId?: string | null;
  focusRequest?: FocusRequest | null;
  onPickCity?: (cityId: string) => void;
  onPickBuilding?: (buildingId: string) => void;
}

interface EngineOptions {
  canvas: HTMLCanvasElement;
  container: HTMLDivElement;
  mode: "country" | "city";
  city: City | null;
  autoRotate: boolean;
  onPickCity?: (id: string) => void;
  onPickBuilding?: (id: string) => void;
  onAutoRotateOff?: () => void;
}

interface Engine {
  resetView: () => void;
  setAutoRotate: (value: boolean) => void;
  setSelectedBuilding: (id: string | null, focus?: boolean) => void;
  focusBuilding: (id: string) => void;
  resize: () => void;
  dispose: () => void;
}

const FONT = '"Onest Variable", "Onest", Arial, sans-serif';

function darken(hex: string, factor: number): string {
  return `#${new THREE.Color(hex).multiplyScalar(factor).getHexString()}`;
}

function roundedRectShape(width: number, depth: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -depth / 2;
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + depth - radius);
  s.quadraticCurveTo(x + width, y + depth, x + width - radius, y + depth);
  s.lineTo(x + radius, y + depth);
  s.quadraticCurveTo(x, y + depth, x, y + depth - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

function islandShape(): THREE.Shape {
  const points: [number, number][] = [
    [-9.6, 0.1],
    [-8.9, 1.9],
    [-8.1, 2.3],
    [-7.7, 0.9],
    [-6.8, 1.8],
    [-6.0, 3.4],
    [-4.2, 4.5],
    [-2.0, 5.0],
    [0.8, 5.0],
    [3.6, 4.5],
    [6.1, 3.5],
    [8.2, 2.3],
    [9.3, 0.7],
    [9.2, -0.8],
    [8.1, -2.2],
    [6.2, -3.2],
    [4.0, -3.8],
    [2.2, -3.8],
    [1.5, -5.2],
    [0.1, -5.4],
    [-0.2, -4.0],
    [-2.5, -4.6],
    [-4.7, -4.2],
    [-6.4, -3.2],
    [-7.5, -2.4],
    [-8.6, -2.7],
    [-9.4, -2.0],
    [-8.9, -0.7],
  ];
  const shape = new THREE.Shape();
  const vec = points.map(([x, z]) => new THREE.Vector2(x, -z));
  shape.moveTo(vec[0].x, vec[0].y);
  shape.splineThru(vec.slice(1));
  shape.closePath();
  return shape;
}

function addTree(scene: THREE.Object3D, x: number, y: number, z: number, scale = 1, leaf = "#2E8B78"): void {
  cyl(scene, 0.1 * scale, 0.14 * scale, 0.55 * scale, 7, x, y + 0.275 * scale, z, "#6B4A2B");
  cone(scene, 0.52 * scale, 0.95 * scale, 7, x, y + 0.86 * scale, z, leaf);
  cone(scene, 0.4 * scale, 0.8 * scale, 7, x, y + 1.3 * scale, z, darken(leaf, 1.14));
}

function addLamp(scene: THREE.Object3D, x: number, y: number, z: number, color: string, height = 1.1): void {
  cyl(scene, 0.045, 0.065, height, 6, x, y + height / 2, z, "#0B2532");
  sphere(scene, 0.13, x, y + height + 0.06, z, color, { emissive: true });
  sphere(scene, 0.2, x, y + height + 0.06, z, color, { emissive: true, opacity: 0.18, segments: 8 });
}

function addCityDecor(scene: THREE.Object3D, city: City): void {
  // Центральная площадь с маяком
  cyl(scene, 1.15, 1.22, 0.08, 28, 0, 0.05, 0.42, "#F7FCF5");
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.04, 6, 40), std(city.accent, { emissive: city.accent }));
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 0.095, 0.42);
  scene.add(ring);
  cyl(scene, 0.17, 0.24, 0.6, 8, 0, 0.39, 0.42, "#071A26");
  sphere(scene, 0.28, 0, 0.92, 0.42, city.accent, { emissive: true });
  sphere(scene, 0.42, 0, 0.92, 0.42, city.accent, { emissive: true, opacity: 0.14, segments: 8 });
  const lamps: [number, number, string][] = [
    [-0.85, 0.05, "#D4FF3F"],
    [0.85, 0.05, "#FF4FA3"],
    [-0.85, 0.82, "#45E0D0"],
    [0.85, 0.82, "#FFE88A"],
  ];
  for (const [dx, dz, col] of lamps) {
    addLamp(scene, dx, 0.02, dz, col, 0.8);
  }
  const corners: [number, number][] = [
    [-6.7, 4.85],
    [6.7, 4.85],
    [-6.7, -4.85],
    [6.7, -4.85],
  ];
  switch (city.id) {
    case "backrooms":
      for (const [i, [x, z]] of corners.entries()) {
        const col = i % 2 === 0 ? "#BDA73E" : "#CFB84A";
        box(scene, 2.1, 0.7, 0.22, x + (x < 0 ? 0.5 : -0.5), 0.35, z, col);
        box(scene, 0.22, 0.7, 1.5, x, 0.35, z + (z < 0 ? 0.42 : -0.42), col);
        box(scene, 0.06, 1.2, 0.06, x + (x < 0 ? -0.44 : 0.44), 0.6, z, "#8E7C2A");
      }
      break;
    case "sixseven":
      corners.forEach(([x, z], i) => addLamp(scene, x, 0.02, z, i % 2 === 0 ? "#D4FF3F" : "#FF4FA3", 1.4));
      break;
    case "kipekatok":
    case "kipyatok":
      for (const [x, z] of corners) {
        cyl(scene, 0.23, 0.26, 0.62, 12, x, 0.31, z, "#C96D2F");
        cyl(scene, 0.25, 0.25, 0.08, 12, x, 0.63, z, "#F6C453");
        sphere(scene, 0.17, x + 0.1, 0.9, z, "#FFFFFF", { opacity: 0.4, segments: 8 });
      }
      break;
    case "kitcoin":
      corners.forEach(([x, z], i) => addLamp(scene, x, 0.02, z, i % 2 === 0 ? "#45E0D0" : "#D4FF3F", 1.25));
      break;
    case "ozhidayevsk":
      corners.forEach(([x, z], i) => addLamp(scene, x, 0.02, z, i % 2 === 0 ? "#FF4FA3" : "#FFE88A", 1.3));
      break;
    case "rassolsk":
      corners.forEach(([x, z], i) => {
        const pickle = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.75, 4, 8), std("#7FBF6A"));
        pickle.position.set(x, 0.55, z);
        pickle.rotation.z = i % 2 === 0 ? 0.9 : -0.9;
        scene.add(pickle);
        addTree(scene, x * 0.85, 0.02, z * 0.95, 0.72, "#2D8F7B");
      });
      break;
    case "larek":
      for (const [x, z] of corners) {
        cyl(scene, 0.05, 0.07, 1.1, 6, x, 0.57, z, "#132F40");
        box(scene, 0.34, 0.42, 0.18, x, 1.2, z, "#132F40");
        box(scene, 0.23, 0.25, 0.04, x, 1.21, z + (z > 0 ? -0.1 : 0.1), "#D4FF3F", { emissive: true });
      }
      break;
    case "cheremsha":
      corners.forEach(([x, z], i) => addTree(scene, x, 0.02, z, i % 2 === 0 ? 1.05 : 0.85, "#2B8C5B"));
      cyl(scene, 0.26, 0.26, 0.46, 12, 5.75, 0.26, 4.0, "#F6C453", { rot: [0, 0.4, Math.PI / 2] });
      break;
    default:
      corners.forEach(([x, z], i) => addTree(scene, x, 0.02, z, i < 2 ? 0.95 : 0.78, "#2E8B78"));
      addLamp(scene, -6.6, 0.02, 0.25, "#D4FF3F", 1.35);
      addLamp(scene, 6.6, 0.02, 0.25, "#FF4FA3", 1.35);
  }
}

interface BuiltScene {
  groups: Map<string, THREE.Group>;
  hitMeshes: THREE.Object3D[];
  bobbing: THREE.Object3D[];
}

function buildCityScene(scene: THREE.Scene, city: City): BuiltScene {
  // Тень и основание диорамы
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 40),
    new THREE.MeshBasicMaterial({ color: "#020B13", transparent: true, opacity: 0.42, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(10.3, 8.1, 1);
  shadow.position.set(0.25, -1.105, 0.35);
  scene.add(shadow);

  const thickness = 0.48;
  const bevel = 0.12;
  const tileGeo = new THREE.ExtrudeGeometry(roundedRectShape(15.7, 11.9, 2.2), {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: 0.14,
    bevelSegments: 2,
    curveSegments: 10,
  });
  tileGeo.rotateX(-Math.PI / 2);
  tileGeo.translate(0, -(thickness + bevel), 0);
  const tile = new THREE.Mesh(tileGeo, [std(city.ground), std(darken(city.ground, 0.58))]);
  scene.add(tile);

  const baseShape = roundedRectShape(16.15, 12.35, 2.35);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.14,
    bevelSegments: 2,
    curveSegments: 10,
  });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.translate(0, -0.44, 0);
  const base = new THREE.Mesh(baseGeo, std(darken(city.ground, 0.32)));
  base.position.y = -(thickness + bevel) - 0.035;
  scene.add(base);

  addCityDecor(scene, city);

  const groups = new Map<string, THREE.Group>();
  const hitMeshes: THREE.Object3D[] = [];
  for (const building of city.buildings) {
    const group = createBuilding(building);
    scene.add(group);
    groups.set(building.id, group);
    hitMeshes.push(group);
  }
  return { groups, hitMeshes, bobbing: [] };
}

function addCountryCity(scene: THREE.Scene, city: City, index: number, baseY: number, hitboxes: THREE.Object3D[], groups: Map<string, THREE.Group>): void {
  const group = new THREE.Group();
  group.position.set(city.countryX, baseY, city.countryZ);
  const accent = city.accent;
  // Подставка и кольцо
  cyl(group, 0.72, 0.82, 0.12, 18, 0, 0.06, 0, "#06283B");
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.045, 6, 28), std(accent, { emissive: accent }));
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.12;
  group.add(halo);
  // Мини-город
  const offsets: [number, number][] = [
    [-0.32, 0.2],
    [0.32, 0.16],
    [-0.2, -0.3],
    [0.28, -0.26],
    [0.02, 0.42],
    [-0.45, -0.08],
  ];
  offsets.forEach(([dx, dz], k) => {
    const h = 0.42 + ((index * 5 + k * 3) % 5) * 0.18 + (k === 0 ? 0.25 : 0);
    const w = 0.28 + (k % 2) * 0.1;
    const color = k === 0 ? accent : k === 1 ? "#F7FCF5" : k === 2 ? "#45E0D0" : k === 3 ? "#FFE88A" : accent;
    box(group, w, h, w, dx, 0.12 + h / 2, dz, color, { rot: [0, (k - 2) * 0.25, 0] });
  });
  if (city.id === "kitegrad") {
    cyl(group, 0.12, 0.16, 0.5, 8, 0, 1.35, 0.06, "#F6C453");
    sphere(group, 0.12, 0, 1.68, 0.06, "#D4FF3F", { emissive: true });
  }
  // Невидимая зона нажатия
  const hit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.98, 1.04, 2.9, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
  );
  hit.position.y = 1.45;
  hit.userData.cityId = city.id;
  group.add(hit);
  hitboxes.push(hit);
  // Подпись города
  const label = makeLabel(city.countryLabel, {
    bg: "#041826",
    color: city.id === "kitegrad" ? "#D4FF3F" : "#F7FCF5",
    border: accent,
    fontSize: 50,
    padX: 24,
    padY: 14,
    worldHeight: 0.43,
    depthTest: false,
    radius: 22,
  });
  label.position.set(0, 2.32, 0);
  group.add(label);
  group.traverse((child) => {
    child.userData.cityId = city.id;
  });
  scene.add(group);
  groups.set(city.id, group);
}

function buildCountryScene(scene: THREE.Scene): BuiltScene {
  // Океан-подставка
  const ocean = new THREE.Mesh(new THREE.CylinderGeometry(12.25, 12.55, 0.74, 72), std("#0A5576"));
  ocean.position.y = -0.39;
  scene.add(ocean);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(12.25, 0.1, 8, 96), std("#45E0D0", { emissive: "#45E0D0" }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.02;
  scene.add(rim);
  for (const [radius, opacity] of [
    [12.85, 0.42],
    [13.55, 0.25],
    [14.35, 0.14],
    [15.3, 0.07],
  ] as [number, number][]) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius, radius + 0.065, 96),
      new THREE.MeshBasicMaterial({ color: "#45E0D0", transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.08;
    scene.add(ring);
  }
  // Волны-дуги на воде
  for (const [x, z, r, sx, sz] of [
    [-7.2, 5.4, 0.55, 1.8, 0.55],
    [6.4, 6.5, 0.5, 1.5, 0.5],
    [8.7, -5.2, 0.5, 1.4, 0.55],
    [-8.7, -5.3, 0.45, 1.6, 0.55],
  ]) {
    const wave = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.035, 6, 20, Math.PI),
      new THREE.MeshBasicMaterial({ color: "#D4FF3F", transparent: true, opacity: 0.55, depthWrite: false }),
    );
    wave.rotation.x = -Math.PI / 2;
    wave.position.set(x, -0.015, z);
    wave.scale.set(sx, sz, 1);
    scene.add(wave);
  }

  // Остров-кит
  const islandGeo = new THREE.ExtrudeGeometry(islandShape(), {
    depth: 0.8,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.25,
    bevelSegments: 3,
    curveSegments: 14,
  });
  islandGeo.rotateX(-Math.PI / 2);
  const island = new THREE.Mesh(islandGeo, [std("#C6F08A"), std("#2E9480")]);
  island.position.y = 0.06;
  scene.add(island);
  const topY = 0.06 + 0.8 + 0.22 + 0.015;

  // Лицо кита на суше
  const eyeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 20), std("#F7FCF5"));
  eyeBase.position.set(8.05, topY + 0.01, 0.4);
  scene.add(eyeBase);
  const pupil = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.045, 18), std("#041826"));
  pupil.position.set(8.12, topY + 0.025, 0.34);
  scene.add(pupil);
  const cheek = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 18), std("#FF7FA8"));
  cheek.position.set(7.75, topY + 0.01, -0.25);
  scene.add(cheek);

  // Горы на спине
  for (const [x, z, r, h, color] of [
    [-1.5, 3.9, 0.72, 1.25, "#2B7D73"],
    [-0.05, 4.0, 0.9, 1.55, "#339784"],
    [1.45, 3.85, 0.68, 1.15, "#2B7D73"],
    [2.5, 3.55, 0.46, 0.8, "#3FA994"],
  ] as [number, number, number, number, string][]) {
    cone(scene, r, h, 7, x, topY + h / 2, z, color);
    cone(scene, r * 0.45, h * 0.35, 7, x, topY + h * 0.83, z, "#F7FCF5");
  }
  // Деревья
  for (const [x, z, s] of [
    [-6.5, 2.1, 0.95],
    [-4.9, 3.3, 0.8],
    [4.9, 3.1, 0.82],
    [5.6, -2.9, 0.72],
    [-6.8, -1.8, 0.72],
  ] as [number, number, number][]) {
    addTree(scene, x, topY, z, s, "#2B8C6D");
  }
  // Маяк-площадка столицы и дороги-связки
  const routePoints = CITIES.map((c) => new THREE.Vector3(c.countryX, topY + 0.09, c.countryZ));
  const routeCurve = new THREE.CatmullRomCurve3(routePoints, true, "catmullrom", 0.18);
  const route = new THREE.Mesh(
    new THREE.TubeGeometry(routeCurve, 130, 0.036, 5, true),
    new THREE.MeshBasicMaterial({ color: "#FFF4B8", transparent: true, opacity: 0.62, toneMapped: false }),
  );
  scene.add(route);

  // Фонтан-гейзер
  const floaters: THREE.Mesh[] = [];
  for (const [x, y, z, r, op] of [
    [2.85, 0.35, 3.55, 0.11, 0.95],
    [2.72, 0.62, 3.5, 0.15, 0.85],
    [2.92, 0.9, 3.62, 0.19, 0.75],
    [2.72, 1.22, 3.55, 0.13, 0.68],
    [2.95, 1.48, 3.48, 0.09, 0.58],
  ] as [number, number, number, number, number][]) {
    const drop = sphere(scene, r, x, topY + y, z, "#45E0D0", { emissive: true, opacity: op });
    floaters.push(drop);
  }
  cyl(scene, 0.045, 0.07, 0.55, 6, 2.85, topY + 0.15, 3.55, "#45E0D0", { emissive: true });

  // Города
  const groups = new Map<string, THREE.Group>();
  const hitboxes: THREE.Object3D[] = [];
  CITIES.forEach((city, index) => addCountryCity(scene, city, index, topY, hitboxes, groups));

  // Покачивание гейзера
  floaters.forEach((drop, i) => {
    drop.userData.baseY = drop.position.y;
    drop.userData.phase = i * 0.9;
  });
  return { groups, hitMeshes: hitboxes, bobbing: floaters };
}

function createEngine(opts: EngineOptions): Engine {
  const { canvas, container, mode, city } = opts;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.6 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 160);
  const hemi = new THREE.HemisphereLight(0xd8f7ff, 0x12334b, 2.1);
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xfff3d6, 2.3);
  dir.position.set(7, 13, 9);
  scene.add(dir);
  const fill = new THREE.DirectionalLight(0x45e0d0, 0.75);
  fill.position.set(-8, 4, -6);
  scene.add(fill);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.rotateSpeed = 0.58;
  controls.zoomSpeed = 0.8;
  controls.enableZoom = true;
  controls.minPolarAngle = 0.28;
  controls.maxPolarAngle = 1.24;
  controls.autoRotateSpeed = mode === "country" ? 0.6 : 0.45;
  controls.autoRotate = opts.autoRotate;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };

  let built: BuiltScene;
  if (mode === "city" && city) {
    built = buildCityScene(scene, city);
  } else {
    built = buildCountryScene(scene);
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const aspect = () => Math.max(0.45, container.clientWidth / Math.max(1, container.clientHeight));
  const fitDistance = () => {
    const a = aspect();
    const halfW = mode === "country" ? 10.9 : 8.6;
    const halfH = mode === "country" ? 6.6 : 6.25;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    return Math.max(halfW / (a * tanHalf), halfH / tanHalf) * 1.02;
  };
  const dirVec = (mode === "country" ? new THREE.Vector3(0, 0.62, 0.8) : new THREE.Vector3(0, 0.58, 0.84)).normalize();
  const homeTarget = mode === "country" ? new THREE.Vector3(0, 0.55, 0) : new THREE.Vector3(0, 1.0, 0.08);
  const homePosition = () => homeTarget.clone().add(dirVec.clone().multiplyScalar(fitDistance()));

  let userInteracted = false;
  let hoveredCity: string | null = null;
  let hoveredBuilding: string | null = null;
  let selectedBuilding: string | null = null;
  let disposed = false;
  let transition: { start: number; duration: number; fromPos: THREE.Vector3; fromTarget: THREE.Vector3; toPos: THREE.Vector3; toTarget: THREE.Vector3 } | null = null;

  // Кольца выбора/наведения в городе
  const ringGeo = new THREE.RingGeometry(0.92, 1.1, 40);
  const selectedRing = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: "#D4FF3F", transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  const hoverRing = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: "#F7FCF5", transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  for (const ring of [selectedRing, hoverRing]) {
    ring.rotation.x = -Math.PI / 2;
    ring.visible = false;
    ring.renderOrder = 7;
    scene.add(ring);
  }

  const RING_RADIUS: Partial<Record<CityBuilding["type"], number>> = {
    palace: 2.75,
    parliament: 2.0,
    stadium: 2.1,
    farm: 1.9,
    apartment: 1.55,
    gasStation: 1.9,
    cheremsha: 1.2,
    kiosk: 1.15,
    shop247: 1.3,
    office: 1.5,
    ministry: 1.45,
    police: 1.45,
    prison: 1.6,
    club: 1.45,
    cafe: 1.45,
    factory: 1.7,
    datacenter: 1.65,
    bank: 1.65,
    casino: 1.55,
    hospital: 1.55,
    brine: 1.6,
    monument67: 1.45,
  };
  const buildingInfo = new Map<string, { scale: number; radius: number }>();
  if (mode === "city" && city) {
    for (const b of city.buildings) {
      buildingInfo.set(b.id, { scale: b.scale ?? 1, radius: (RING_RADIUS[b.type] ?? 1.5) * (b.scale ?? 1) });
    }
  }

  const updateRings = () => {
    if (mode !== "city" || !city) return;
    const setRing = (ring: THREE.Mesh, id: string | null) => {
      if (!id || !buildingInfo.has(id)) {
        ring.visible = false;
        return;
      }
      const group = built.groups.get(id);
      const info = buildingInfo.get(id);
      if (!group || !info) return;
      ring.position.set(group.position.x, 0.055, group.position.z);
      ring.scale.setScalar(info.radius);
      ring.visible = true;
    };
    setRing(selectedRing, selectedBuilding);
    setRing(hoverRing, hoveredBuilding !== selectedBuilding ? hoveredBuilding : null);
  };

  const resetView = () => {
    transition = null;
    controls.target.copy(homeTarget);
    camera.position.copy(homePosition());
    camera.lookAt(homeTarget);
    controls.update();
    userInteracted = false;
  };

  const flyTo = (toTarget: THREE.Vector3, distance: number, duration = 620) => {
    const dirFromTarget = camera.position.clone().sub(controls.target).normalize();
    const toPos = toTarget.clone().add(dirFromTarget.multiplyScalar(distance));
    transition = {
      start: performance.now(),
      duration,
      fromPos: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPos,
      toTarget: toTarget.clone(),
    };
    userInteracted = true;
  };

  const focusBuilding = (id: string) => {
    if (mode !== "city") return;
    const group = built.groups.get(id);
    if (!group) return;
    selectedBuilding = id;
    updateRings();
    flyTo(new THREE.Vector3(group.position.x, 1.0, group.position.z), fitDistance() * 0.86);
  };

  const getHit = (event: PointerEvent): string | null => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(built.hitMeshes, true);
    if (hits.length === 0) return null;
    // В тесном 3D-городе или на острове луч может пересечь несколько невидимых зон.
    // Берём не просто ближайшую по глубине, а ту, чей центр на экране ближе к точке нажатия.
    const candidates: string[] = [];
    for (const hit of hits) {
      let obj: THREE.Object3D | null = hit.object;
      while (obj) {
        const id =
          mode === "country"
            ? obj.userData.cityId
            : obj.userData.buildingId;
        if (typeof id === "string") {
          if (!candidates.includes(id)) candidates.push(id);
          break;
        }
        obj = obj.parent;
      }
    }
    if (candidates.length === 0) return null;
    if (candidates.length === 1) return candidates[0];
    let best = candidates[0];
    let bestDistance = Infinity;
    const anchor = new THREE.Vector3();
    for (const id of candidates) {
      const group = built.groups.get(id);
      if (!group) continue;
      anchor.copy(group.getWorldPosition(new THREE.Vector3()));
      anchor.y += mode === "country" ? 1.1 : 0.95;
      anchor.project(camera);
      const dx = anchor.x - pointer.x;
      const dy = anchor.y - pointer.y;
      const distance = dx * dx + dy * dy;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = id;
      }
    }
    return best;
  };

  const applyHover = (event: PointerEvent | null) => {
    if (mode === "country") {
      hoveredCity = event ? getHit(event) : null;
      canvas.style.cursor = hoveredCity ? "pointer" : "grab";
    } else {
      hoveredBuilding = event ? getHit(event) : null;
      updateRings();
      canvas.style.cursor = hoveredBuilding ? "pointer" : "grab";
    }
  };

  let down: { x: number; y: number; id: number; time: number } | null = null;
  let moved = false;
  let multi = false;
  const active = new Set<number>();

  const onPointerDown = (event: PointerEvent) => {
    active.add(event.pointerId);
    if (active.size > 1) multi = true;
    down = { x: event.clientX, y: event.clientY, id: event.pointerId, time: performance.now() };
    moved = false;
    transition = null;
    opts.onAutoRotateOff?.();
  };
  const onPointerMove = (event: PointerEvent) => {
    if (down && down.id === event.pointerId) {
      if (Math.hypot(event.clientX - down.x, event.clientY - down.y) > 7) moved = true;
      return;
    }
    if (event.pointerType === "mouse" && active.size === 0) applyHover(event);
  };
  const finishPointer = (event: PointerEvent) => {
    active.delete(event.pointerId);
    const isClick =
      down !== null &&
      down.id === event.pointerId &&
      !moved &&
      !multi &&
      active.size === 0 &&
      performance.now() - down.time < 700;
    down = null;
    if (active.size === 0) multi = false;
    if (!isClick) return;
    const hit = getHit(event);
    if (!hit) return;
    if (mode === "country") opts.onPickCity?.(hit);
    else opts.onPickBuilding?.(hit);
  };
  const onPointerUp = (event: PointerEvent) => finishPointer(event);
  const onPointerCancel = (event: PointerEvent) => {
    active.delete(event.pointerId);
    down = null;
    multi = false;
    if (event.pointerType === "mouse") applyHover(null);
  };
  const onPointerLeave = () => {
    if (active.size === 0) applyHover(null);
  };
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerCancel);
  canvas.addEventListener("pointerleave", onPointerLeave);

  const onControlStart = () => {
    userInteracted = true;
    transition = null;
    opts.onAutoRotateOff?.();
  };
  controls.addEventListener("start", onControlStart);

  const resize = () => {
    const w = Math.max(1, Math.floor(container.clientWidth));
    const h = Math.max(1, Math.floor(container.clientHeight));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 1.6 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!userInteracted) resetView();
  };
  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(container);
  resize();
  resetView();

  // Публичная отладочная проекция (используется автотестами и не мешает пользователю)
  const debugApi = {
    project(kind: "city" | "building", id: string) {
      const group = built.groups.get(id);
      if (!group) return null;
      const p = group.getWorldPosition(new THREE.Vector3());
      p.y += kind === "city" ? 1.1 : 0.95;
      p.project(camera);
      const rect = canvas.getBoundingClientRect();
      return {
        x: rect.left + (p.x * 0.5 + 0.5) * rect.width,
        y: rect.top + (-p.y * 0.5 + 0.5) * rect.height,
        inView: Math.abs(p.x) < 0.96 && Math.abs(p.y) < 0.96 && p.z < 1,
      };
    },
  };
  (window as unknown as { __dipsi3d?: typeof debugApi }).__dipsi3d = debugApi;

  const clockStart = performance.now();
  let raf = 0;
  const tick = () => {
    if (disposed) return;
    raf = requestAnimationFrame(tick);
    const now = performance.now();
    if (transition) {
      const k = Math.min(1, (now - transition.start) / transition.duration);
      const e = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(transition.fromPos, transition.toPos, e);
      controls.target.lerpVectors(transition.fromTarget, transition.toTarget, e);
      if (k >= 1) transition = null;
    }
    if (mode === "country") {
      for (const [id, group] of built.groups) {
        const targetScale = id === hoveredCity ? 1.2 : 1;
        const next = THREE.MathUtils.lerp(group.scale.x, targetScale, 0.16);
        group.scale.setScalar(next);
      }
    }
    // Пульсация колец и маяка
    const elapsed = (now - clockStart) / 1000;
    if (selectedRing.visible) {
      selectedRing.material.opacity = 0.72 + Math.sin(elapsed * 5) * 0.24;
    }
    if (hoverRing.visible) {
      hoverRing.material.opacity = 0.56 + Math.sin(elapsed * 5) * 0.2;
    }
    // Гейзер
    for (const obj of built.bobbing) {
      obj.position.y = obj.userData.baseY + Math.sin(elapsed * 1.7 + obj.userData.phase) * 0.045;
    }
    controls.update();
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(tick);

  return {
    resetView,
    setAutoRotate: (value) => {
      controls.autoRotate = value;
    },
    setSelectedBuilding: (id, focus = false) => {
      selectedBuilding = id;
      updateRings();
      if (focus && id) focusBuilding(id);
    },
    focusBuilding,
    resize,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      controls.removeEventListener("start", onControlStart);
      controls.dispose();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      scene.traverse((obj) => {
        const anyObj = obj as unknown as {
          geometry?: { dispose?: () => void };
          material?: THREE.Material | THREE.Material[];
        };
        anyObj.geometry?.dispose?.();
        const mats = Array.isArray(anyObj.material) ? anyObj.material : anyObj.material ? [anyObj.material] : [];
        for (const mat of mats) {
          const withMap = mat as THREE.Material & { map?: THREE.Texture | null };
          withMap.map?.dispose?.();
          mat.dispose();
        }
      });
      renderer.dispose();
      const w = window as unknown as { __dipsi3d?: typeof debugApi };
      if (w.__dipsi3d === debugApi) delete w.__dipsi3d;
    },
  };
}

export default function World3D({
  mode,
  city = null,
  compact = false,
  visitedCities = [],
  selectedBuildingId = null,
  focusRequest = null,
  onPickCity,
  onPickBuilding,
}: World3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [failed, setFailed] = useState(false);
  const [rotate, setRotate] = useState(mode === "country");
  const [ready, setReady] = useState(false);
  const callbacks = useRef({ onPickCity, onPickBuilding });
  callbacks.current = { onPickCity, onPickBuilding };
  const selectedRef = useRef<string | null>(selectedBuildingId);
  selectedRef.current = selectedBuildingId;
  const lastFocusNonce = useRef<number | null>(null);

  useEffect(() => {
    setRotate(mode === "country");
  }, [mode, city?.id]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    let engine: Engine | null = null;
    setReady(false);
    setFailed(false);
    try {
      engine = createEngine({
        canvas,
        container,
        mode,
        city: mode === "city" ? city : null,
        autoRotate: mode === "country",
        onPickCity: (id) => callbacks.current.onPickCity?.(id),
        onPickBuilding: (id) => callbacks.current.onPickBuilding?.(id),
        onAutoRotateOff: () => setRotate(false),
      });
      engineRef.current = engine;
      engine.setSelectedBuilding(selectedRef.current, false);
      setReady(true);
    } catch (error) {
      console.warn("Dipsikostan 3D is unavailable:", error);
      setFailed(true);
    }
    return () => {
      engineRef.current = null;
      engine?.dispose();
      lastFocusNonce.current = null;
    };
  }, [mode, city?.id]);

  useEffect(() => {
    engineRef.current?.setAutoRotate(rotate);
  }, [rotate, mode, city?.id]);

  useEffect(() => {
    engineRef.current?.setSelectedBuilding(selectedBuildingId ?? null, false);
  }, [selectedBuildingId, mode, city?.id]);

  useEffect(() => {
    if (!focusRequest) return;
    if (lastFocusNonce.current === focusRequest.nonce) return;
    lastFocusNonce.current = focusRequest.nonce;
    engineRef.current?.focusBuilding(focusRequest.id);
  }, [focusRequest]);

  const hint =
    mode === "country"
      ? compact
        ? "Крути пальцем или мышкой. Нажми на город — откроется его 3D-версия."
        : "Крути страну, приближай щипком или колёсиком. Нажми на любой город — попадёшь внутрь."
      : "Крути город и нажимай на здания. На телефоне — свайп и щипок. Подписи и список справа тоже работают.";

  return (
    <div ref={containerRef} className={cls("world3d", `world3d--${mode}`, compact && "world3d--compact")}>
      <canvas
        ref={canvasRef}
        className="world3d__canvas"
        aria-label={
          mode === "country"
            ? "Интерактивная 3D-модель Дипсикостана: остров-кит с девятью городами. Нажимайте на города, чтобы войти в них."
            : `Интерактивная 3D-модель города ${city?.name ?? ""}: нажимайте на здания, чтобы открыть их описание.`
        }
      />
      {failed ? (
        <div className="world3d__fallback" role="status">
          <span aria-hidden="true">🐋</span>
          <strong>3D приуныл</strong>
          <p>WebGL не запустился, но страна не рухнула: города и здания можно открыть кнопками в панели.</p>
        </div>
      ) : null}
      <div className="world3d__hud" aria-hidden="true">
        <span className="world3d__chip">
          <span className="world3d__dot" />
          {mode === "country" ? "Вся страна · 3D" : `${city?.name ?? "Город"} · 3D`}
        </span>
        {mode === "country" && !compact ? (
          <span className="world3d__chip world3d__chip--count">
            {visitedCities.length}/{CITIES.length} городов открыто
          </span>
        ) : null}
      </div>
      {!failed ? (
        <div className="world3d__controls">
          <button type="button" className="world3d__btn" onClick={() => engineRef.current?.resetView()} aria-label="Сбросить камеру">
            ⟲ Сброс
          </button>
          <button
            type="button"
            className={cls("world3d__btn", rotate && "is-on")}
            onClick={() => setRotate((v) => !v)}
            aria-pressed={rotate}
          >
            {rotate ? "⏸ Пауза" : "▶ Вращать"}
          </button>
        </div>
      ) : null}
      <div className="world3d__hint" aria-hidden="true">
        {hint}
      </div>
      {!ready && !failed ? (
        <div className="world3d__loading" role="status">
          <span aria-hidden="true">🐋</span> Кит разворачивает страну…
        </div>
      ) : null}
    </div>
  );
}
