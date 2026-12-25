import * as THREE from "three";

type Vec3 = [number, number, number];

export function std(color: string, opts: { opacity?: number; side?: THREE.Side; emissive?: string } = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.76,
    metalness: 0.02,
    flatShading: true,
    transparent: opts.opacity !== undefined,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
    emissive: opts.emissive ?? "#000000",
    emissiveIntensity: opts.emissive ? 0.5 : 0,
  });
}

export function glow(color: string, opacity = 1): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false });
}

function add<T extends THREE.Mesh>(parent: THREE.Object3D, mesh: T, pos: Vec3, rot?: Vec3): T {
  mesh.position.set(...pos);
  if (rot) mesh.rotation.set(...rot);
  parent.add(mesh);
  return mesh;
}

export function box(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: string,
  options: { rot?: Vec3; emissive?: boolean; opacity?: number } = {},
): THREE.Mesh {
  const material = options.emissive ? glow(color, options.opacity ?? 1) : std(color, { opacity: options.opacity });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  return add(parent, mesh, [x, y, z], options.rot);
}

export function cyl(
  parent: THREE.Object3D,
  radiusTop: number,
  radiusBottom: number,
  h: number,
  segments: number,
  x: number,
  y: number,
  z: number,
  color: string,
  options: { rot?: Vec3; emissive?: boolean } = {},
): THREE.Mesh {
  const material = options.emissive ? glow(color) : std(color);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, h, segments), material);
  return add(parent, mesh, [x, y, z], options.rot);
}

export function sphere(
  parent: THREE.Object3D,
  radius: number,
  x: number,
  y: number,
  z: number,
  color: string,
  options: { scale?: Vec3; rot?: Vec3; emissive?: boolean; segments?: number; opacity?: number } = {},
): THREE.Mesh {
  const segments = options.segments ?? 12;
  const material = options.emissive ? glow(color, options.opacity ?? 1) : std(color, { opacity: options.opacity });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, segments, Math.max(6, Math.floor(segments * 0.66))), material);
  if (options.scale) mesh.scale.set(...options.scale);
  return add(parent, mesh, [x, y, z], options.rot);
}

export function cone(
  parent: THREE.Object3D,
  radius: number,
  h: number,
  segments: number,
  x: number,
  y: number,
  z: number,
  color: string,
  options: { rot?: Vec3; emissive?: boolean } = {},
): THREE.Mesh {
  const material = options.emissive ? glow(color) : std(color);
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, h, segments), material);
  return add(parent, mesh, [x, y, z], options.rot);
}

export function plane(
  parent: THREE.Object3D,
  w: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: string,
  opacity = 1,
  rotationY = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: THREE.DoubleSide, depthWrite: opacity >= 1 }),
  );
  return add(parent, mesh, [x, y, z], [-Math.PI / 2, rotationY, 0]);
}

/** Треугольная призма (крыша/фронтон), основание на y, вытянута по z. */
export function prism(
  parent: THREE.Object3D,
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  color: string,
  rotationY = 0,
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geometry.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geometry, std(color));
  return add(parent, mesh, [x, y, z], [0, rotationY, 0]);
}

/** Круглая подложка-«тень» под зданием. */
export function pad(parent: THREE.Object3D, w: number, d: number, x = 0, z = 0, color = "#06131C", opacity = 0.2): void {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(1, 28),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.scale.set(w, d, 1);
  mesh.position.set(x, 0.012, z);
  parent.add(mesh);
}

export type LabelOptions = {
  bg?: string;
  color?: string;
  border?: string;
  fontSize?: number;
  padX?: number;
  padY?: number;
  worldHeight?: number;
  worldWidth?: number;
  depthTest?: boolean;
  radius?: number;
  weight?: number;
  font?: "body" | "display";
};

/** Подпись-спрайт на canvas: всегда развёрнута к камере. */
export function makeLabel(text: string, options: LabelOptions = {}): THREE.Sprite {
  const lines = text.split("\n");
  const fontSize = options.fontSize ?? 64;
  const padX = options.padX ?? 30;
  const padY = options.padY ?? 20;
  const family =
    options.font === "display"
      ? '"Rubik Mono One", "Arial Black", sans-serif'
      : '"Onest Variable", "Arial", sans-serif';
  const weight = options.weight ?? (options.font === "display" ? 400 : 800);
  const font = `${weight} ${fontSize}px ${family}`;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.Sprite();
  ctx.font = font;
  const widths = lines.map((line) => ctx.measureText(line).width);
  const textWidth = Math.max(1, ...widths);
  const lineHeight = fontSize * 1.16;
  canvas.width = Math.ceil(textWidth + padX * 2);
  canvas.height = Math.ceil(lineHeight * lines.length + padY * 2);
  const c = canvas.getContext("2d");
  if (!c) return new THREE.Sprite();
  const radius = options.radius ?? Math.min(34, canvas.height * 0.28);
  if (options.bg) {
    c.fillStyle = options.bg;
    c.beginPath();
    const w = canvas.width;
    const h = canvas.height;
    c.moveTo(radius, 0);
    c.arcTo(w, 0, w, h, radius);
    c.arcTo(w, h, 0, h, radius);
    c.arcTo(0, h, 0, 0, radius);
    c.arcTo(0, 0, w, 0, radius);
    c.closePath();
    c.fill();
    if (options.border) {
      c.strokeStyle = options.border;
      c.lineWidth = Math.max(6, fontSize * 0.11);
      c.stroke();
    }
  }
  c.font = font;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = options.color ?? "#F7FCF5";
  lines.forEach((line, index) => {
    c.fillText(line, canvas.width / 2, padY + lineHeight * (index + 0.5) + fontSize * 0.035);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: options.depthTest ?? true,
    depthWrite: false,
    toneMapped: false,
  });
  const sprite = new THREE.Sprite(material);
  const aspect = canvas.width / canvas.height;
  if (options.worldHeight !== undefined) {
    sprite.scale.set(options.worldHeight * aspect, options.worldHeight, 1);
  } else {
    const width = options.worldWidth ?? Math.max(1.1, aspect * 0.42);
    sprite.scale.set(width, width / aspect, 1);
  }
  sprite.renderOrder = options.depthTest === false ? 30 : 5;
  return sprite;
}

export function addLabel(
  parent: THREE.Object3D,
  text: string,
  x: number,
  y: number,
  z: number,
  options: LabelOptions = {},
): THREE.Sprite {
  const sprite = makeLabel(text, options);
  sprite.position.set(x, y, z);
  parent.add(sprite);
  return sprite;
}

let facadeSeed = 0;

/** Сетка окон на прозрачной плоскости: один меш вместо десятков окон. */
export function facade(
  parent: THREE.Object3D,
  width: number,
  height: number,
  cols: number,
  rows: number,
  x: number,
  y: number,
  z: number,
  options: { palette?: string[]; dark?: string; margin?: number; rotationY?: number } = {},
): THREE.Mesh {
  const cell = 64;
  const margin = options.margin ?? 0.16;
  const canvas = document.createElement("canvas");
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const c = canvas.getContext("2d");
  if (c) {
    const palette = options.palette ?? ["#FFE88A", "#FFE88A", "#45E0D0", "#F7FCF5"];
    const dark = options.dark ?? "#0A2A3A";
    let seed = (facadeSeed += 7);
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const isLit = rnd() > 0.34;
        c.fillStyle = isLit ? palette[Math.floor(rnd() * palette.length)] : dark;
        const gx = cell * margin;
        const gy = cell * (margin + 0.04);
        c.fillRect(col * cell + gx, row * cell + gy, cell - gx * 2, cell - gy * 2.05);
        if (isLit) {
          c.fillStyle = "rgba(255,255,255,0.22)";
          c.fillRect(col * cell + gx, row * cell + gy, (cell - gx * 2) * 0.42, (cell - gy * 2.05) * 0.35);
        }
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  mesh.position.set(x, y, z);
  mesh.rotation.y = options.rotationY ?? 0;
  mesh.renderOrder = 2;
  parent.add(mesh);
  return mesh;
}

export function blobShadow(parent: THREE.Object3D, x: number, z: number, radius: number, opacity = 0.18): void {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 20),
    new THREE.MeshBasicMaterial({ color: "#020B12", transparent: true, opacity, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.013, z);
  mesh.scale.set(1, 0.72, 1);
  parent.add(mesh);
}
