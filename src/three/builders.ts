import * as THREE from "three";
import type { CityBuilding } from "../worldData";
import { addLabel, blobShadow, box, cone, cyl, facade, pad, plane, prism, sphere, std } from "./helpers";

const CREAM = "#F7FCF5";
const INK = "#071A26";
const GOLD = "#F6C453";
const RED = "#FF4F5E";

type Builder = (g: THREE.Group, b: CityBuilding) => void;

function sign(g: THREE.Group, text: string, x: number, y: number, z: number, width: number, color = "#D4FF3F", bg = INK): void {
  addLabel(g, text, x, y, z, {
    bg,
    color,
    fontSize: 62,
    padX: 26,
    padY: 16,
    worldWidth: width,
    font: "display",
    depthTest: true,
  });
}

const palace: Builder = (g, b) => {
  box(g, 5.2, 0.45, 2.8, 0, 0.225, 0, CREAM);
  box(g, 3.4, 0.16, 0.48, 0, 0.08, 1.56, CREAM);
  box(g, 2.7, 0.16, 0.36, 0, 0.24, 1.5, CREAM);
  box(g, 3.3, 1.75, 1.9, 0, 1.35, -0.1, CREAM);
  facade(g, 2.55, 1.25, 4, 2, 0, 1.5, 0.866, { palette: ["#FFE88A", "#FFE88A", "#45E0D0"], dark: "#16536B" });
  for (let i = 0; i < 6; i++) {
    cyl(g, 0.1, 0.12, 1.72, 10, -1.35 + i * 0.54, 1.36, 0.96, b.color);
  }
  box(g, 3.72, 0.2, 0.26, 0, 2.29, 0.93, b.color);
  box(g, 3.9, 0.2, 2.25, 0, 2.46, -0.08, b.color);
  box(g, 0.62, 0.96, 0.08, 0, 1.03, 0.87, INK);
  // Кит на крыше
  sphere(g, 1, 0, 3.22, -0.1, b.color, { scale: [1.55, 0.82, 0.86], segments: 16 });
  sphere(g, 0.8, 0, 2.98, 0.35, CREAM, { scale: [1.0, 0.48, 0.44], segments: 14 });
  box(g, 0.42, 0.72, 0.12, -1.42, 3.55, -0.13, b.color, { rot: [0, 0, 0.62] });
  box(g, 0.42, 0.62, 0.12, -1.72, 3.42, -0.13, b.color, { rot: [0, 0, 0.1] });
  box(g, 0.6, 0.2, 0.2, -1.3, 2.98, 0.22, b.color, { rot: [0, 0, 0.55] });
  sphere(g, 0.13, -0.52, 3.3, 0.64, "#FFFFFF");
  sphere(g, 0.13, 0.52, 3.3, 0.64, "#FFFFFF");
  sphere(g, 0.07, -0.52, 3.3, 0.745, INK);
  sphere(g, 0.07, 0.52, 3.3, 0.745, INK);
  sphere(g, 0.11, -0.8, 3.08, 0.61, "#FF8FB8");
  sphere(g, 0.11, 0.8, 3.08, 0.61, "#FF8FB8");
  cyl(g, 0.26, 0.33, 0.24, 8, 0, 4.08, -0.05, GOLD);
  sphere(g, 0.075, -0.24, 4.3, -0.05, GOLD, { emissive: true });
  sphere(g, 0.085, 0, 4.36, -0.05, GOLD, { emissive: true });
  sphere(g, 0.075, 0.24, 4.3, -0.05, GOLD, { emissive: true });
  for (let i = 0; i < 3; i++) sphere(g, 0.095 - i * 0.02, -0.68 - i * 0.14, 4.28 + i * 0.2, -0.1, "#45E0D0", { emissive: true });
  cyl(g, 0.03, 0.03, 1.15, 6, 1.92, 2.98, -0.65, "#DDE8E6");
  box(g, 0.55, 0.34, 0.04, 2.2, 3.35, -0.65, "#FF4FA3");
  box(g, 0.28, 0.17, 0.045, 2.07, 3.35, -0.64, "#D4FF3F");
  sign(g, b.sign, 0, 2.36, 1.07, 1.75, "#D4FF3F");
};

const parliament: Builder = (g, b) => {
  box(g, 4.2, 0.3, 2.45, 0, 0.15, 0, CREAM);
  box(g, 3.72, 1.35, 2.15, 0, 0.975, 0, CREAM);
  facade(g, 3.15, 0.86, 5, 2, 0, 1.0, 1.084, { palette: ["#FFE88A", "#FF8FB8", "#45E0D0"], dark: "#45213A" });
  for (let i = 0; i < 6; i++) cyl(g, 0.095, 0.12, 1.35, 10, -1.55 + i * 0.62, 0.975, 1.17, b.color);
  prism(g, 3.95, 0.7, 2.3, 0, 1.64, 0, b.color);
  sphere(g, 0.47, 0, 2.2, 0, GOLD, { scale: [1, 0.8, 1] });
  cyl(g, 0.03, 0.03, 0.65, 6, 0, 2.88, 0, CREAM);
  box(g, 0.42, 0.26, 0.04, 0.23, 3.08, 0, "#FF4FA3");
  box(g, 0.22, 0.13, 0.045, 0.13, 3.08, 0.01, "#D4FF3F");
  sign(g, b.sign, 0, 1.85, 1.23, 1.15, "#FFF7D6", "#3A1230");
};

const ministry: Builder = (g, b) => {
  box(g, 2.6, 0.72, 2.05, 0, 0.36, 0, b.color2);
  box(g, 2.48, 0.96, 1.95, 0, 1.2, 0, b.color);
  facade(g, 2.05, 0.7, 4, 2, 0, 1.24, 0.987, { palette: ["#FFE88A", "#F7FCF5", "#D4FF3F"], dark: "#1A1740" });
  box(g, 2.08, 0.82, 1.65, 0.17, 2.08, 0, b.color2);
  box(g, 1.66, 0.78, 1.4, -0.15, 2.87, 0, b.color);
  sphere(g, 0.25, -0.15, 3.42, 0, "#D4FF3F", { emissive: true });
  box(g, 0.72, 0.7, 0.58, 0.72, 2.2, 0.25, CREAM);
  sign(g, b.sign, -0.1, 3.85, 0.65, 1.85, "#D4FF3F");
};

const police: Builder = (g, b) => {
  box(g, 2.9, 1.5, 1.9, 0, 0.75, 0, b.color);
  box(g, 3.12, 0.16, 2.12, 0, 1.58, 0, CREAM);
  facade(g, 2.4, 0.82, 4, 2, 0, 1.01, 0.962, { palette: ["#D4FF3F", "#45E0D0", "#FFF7D6"], dark: "#071A26" });
  box(g, 0.56, 0.84, 0.08, 0, 0.44, 0.965, b.color2);
  cyl(g, 0.34, 0.34, 0.09, 24, 0, 1.22, 1.02, GOLD, { rot: [Math.PI / 2, 0, 0] });
  cyl(g, 0.23, 0.23, 0.1, 20, 0, 1.22, 1.05, "#D4FF3F", { rot: [Math.PI / 2, 0, 0], emissive: true });
  box(g, 0.66, 0.1, 0.32, 0, 1.71, 0, INK);
  sphere(g, 0.13, -0.24, 1.85, 0, "#4D8CFF", { emissive: true });
  sphere(g, 0.13, 0.24, 1.85, 0, "#FF4FA3", { emissive: true });
  cyl(g, 0.022, 0.022, 0.62, 6, 1.0, 1.95, -0.3, CREAM);
  sign(g, b.sign, 0, 2.2, 0.35, 1.12, "#D4FF3F");
};

const prison: Builder = (g, b) => {
  box(g, 3.0, 1.55, 2.0, 0, 0.775, 0, b.color);
  box(g, 3.16, 0.14, 2.16, 0, 1.63, 0, "#26343C");
  facade(g, 2.45, 0.68, 5, 2, 0, 1.08, 1.012, { palette: ["#FFE88A", "#FFE88A"], dark: "#0A151C", margin: 0.2 });
  for (let i = 0; i < 6; i++) box(g, 0.045, 0.92, 0.05, -0.72 + i * 0.29, 0.93, 1.055, "#BECBD1");
  box(g, 1.7, 0.055, 0.06, 0, 1.42, 1.06, "#BECBD1");
  box(g, 1.7, 0.055, 0.06, 0, 0.45, 1.06, "#BECBD1");
  box(g, 0.2, 0.8, 1.05, -1.45, 0.4, 1.1, "#2A3942");
  box(g, 0.2, 0.8, 1.05, 1.45, 0.4, 1.1, "#2A3942");
  cyl(g, 0.42, 0.5, 1.5, 8, 1.25, 2.3, -0.65, "#2F4654");
  cone(g, 0.64, 0.5, 8, 1.25, 3.3, -0.65, b.color);
  box(g, 0.28, 0.25, 0.06, 1.25, 2.62, -0.2, "#FFE88A", { emissive: true });
  sign(g, b.sign, -0.35, 2.16, 0.55, 1.6, "#D4FF3F");
};

const shop247: Builder = (g, b) => {
  box(g, 2.4, 1.35, 1.7, 0, 0.675, 0, CREAM);
  box(g, 1.65, 0.65, 0.08, -0.15, 0.7, 0.875, "#45E0D0", { emissive: true, opacity: 0.95 });
  box(g, 0.5, 0.95, 0.08, 0.86, 0.49, 0.875, INK);
  sphere(g, 0.045, 0.72, 0.52, 0.93, GOLD);
  for (let i = 0; i < 5; i++) {
    box(g, 0.48, 0.065, 0.55, -0.96 + i * 0.48, 1.42, 1.02, i % 2 === 0 ? b.color : CREAM, { rot: [0.24, 0, 0] });
  }
  box(g, 0.5, 0.22, 0.4, -0.62, 1.46, -0.35, "#DDE8E6");
  box(g, 0.36, 0.25, 0.34, -1.12, 0.125, 0.95, b.color2);
  sign(g, b.sign, 0, 1.97, 0.15, b.sign.length > 5 ? 1.95 : 1.55, "#D4FF3F");
};

const cafe: Builder = (g, b) => {
  box(g, 2.6, 0.95, 1.8, 0, 0.475, 0, CREAM);
  box(g, 2.82, 0.18, 2.0, 0, 1.02, 0, b.color);
  box(g, 2.15, 0.5, 0.08, 0.1, 0.55, 0.915, "#FFE88A", { emissive: true });
  box(g, 0.48, 0.78, 0.08, -0.97, 0.41, 0.915, INK);
  for (let i = 0; i < 4; i++) box(g, 0.32, 0.06, 0.62, -0.78 + i * 0.42, 1.16, 1.13, i % 2 === 0 ? b.color2 : CREAM, { rot: [0.24, 0, 0] });
  cyl(g, 0.55, 0.35, 0.36, 16, 0.2, 1.3, 0, CREAM);
  cyl(g, 0.51, 0.51, 0.045, 18, 0.2, 1.5, 0, b.color2, { emissive: true });
  cyl(g, 0.026, 0.026, 0.95, 6, 0.04, 1.72, 0, GOLD, { rot: [0, 0, -0.35] });
  cyl(g, 0.026, 0.026, 0.95, 6, 0.38, 1.72, 0, INK, { rot: [0, 0, 0.35] });
  sphere(g, 0.12, 0.12, 1.95, 0.1, "#FFFFFF", { opacity: 0.65 });
  sign(g, b.sign, 0, 2.18, 0.5, 1.35, "#D4FF3F");
};

const office: Builder = (g, b) => {
  box(g, 2.85, 2.6, 1.9, 0, 1.3, 0, b.color);
  facade(g, 2.35, 1.9, 5, 6, 0, 1.44, 0.962, { palette: ["#FFE88A", "#FFE88A", "#D4FF3F", "#F7FCF5"], dark: "#1B211A" });
  box(g, 1.45, 0.14, 0.5, 0, 1.1, 1.14, b.color2);
  box(g, 0.68, 1.03, 0.08, 0, 0.515, 0.963, INK);
  box(g, 0.8, 0.28, 0.72, -0.62, 2.74, -0.2, b.color2);
  cyl(g, 0.03, 0.03, 0.62, 6, 0.95, 2.93, -0.35, CREAM);
  sign(g, b.sign, 0, 3.14, 0.4, b.sign.length > 8 ? 2.35 : 2.05, "#D4FF3F");
};

const apartment: Builder = (g, b) => {
  box(g, 2.9, 0.12, 1.9, 0, 0.06, 0, "#DDE8E6");
  box(g, 1.18, 2.25, 1.45, -0.65, 1.185, 0, b.color);
  facade(g, 0.88, 1.65, 2, 5, -0.65, 1.3, 0.739, { palette: ["#FFE88A", "#FFE88A", "#45E0D0"], dark: "#162C3A" });
  box(g, 1.2, 2.72, 1.55, 0.65, 1.42, 0, b.color2);
  facade(g, 0.88, 2.02, 2, 6, 0.65, 1.55, 0.789, { palette: ["#FFE88A", "#D4FF3F", "#FF8FB8"], dark: "#162C3A" });
  box(g, 0.44, 0.28, 0.44, 0.65, 2.93, -0.15, "#DDE8E6");
  box(g, 0.42, 0.95, 0.08, -0.65, 0.52, 0.74, INK);
  box(g, 0.46, 0.22, 0.06, 0.65, 0.12, 0.79, INK);
  sign(g, b.sign, 0, 3.26, 0.35, 1.35, "#D4FF3F");
};

const datacenter: Builder = (g, b) => {
  box(g, 2.9, 1.75, 2.0, 0, 0.875, 0, "#0B2D3B");
  box(g, 3.04, 0.12, 2.14, 0, 1.81, 0, "#D4FF3F");
  for (let i = 0; i < 4; i++) box(g, 0.12, 1.2, 0.06, -0.9 + i * 0.6, 0.96, 1.025, b.color, { emissive: true });
  for (let i = 0; i < 3; i++) box(g, 0.26, 0.06, 0.06, -0.55 + i * 0.55, 0.42, 1.025, b.color2, { emissive: true });
  box(g, 0.95, 0.5, 0.82, 0, 2.12, -0.2, "#1B6378");
  cyl(g, 0.35, 0.35, 0.12, 18, 0, 2.43, -0.2, b.color2, { emissive: true });
  sphere(g, 0.14, -1.1, 1.98, 0.5, b.color, { emissive: true });
  sign(g, b.sign, 0, 2.85, 0.3, 1.28, "#D4FF3F");
};

const stadium: Builder = (g, b) => {
  const base = cyl(g, 2.02, 2.12, 0.35, 28, 0, 0.175, 0, "#102B40");
  base.scale.set(1.28, 1, 0.92);
  const bowl = cyl(g, 1.68, 1.92, 0.56, 28, 0, 0.63, 0, b.color);
  bowl.scale.set(1.25, 1, 0.92);
  const seats = cyl(g, 1.5, 1.5, 0.1, 28, 0, 0.94, 0, "#F7FCF5");
  seats.scale.set(1.2, 1, 0.86);
  const field = cyl(g, 1.22, 1.22, 0.075, 28, 0, 0.995, 0, "#69D96B");
  field.scale.set(1.2, 1, 0.82);
  box(g, 1.5, 0.34, 0.78, 0, 1.17, -0.32, b.color2);
  box(g, 1.7, 0.66, 0.16, 0, 1.68, -0.72, INK);
  for (const [x, z] of [
    [-2.15, -0.8],
    [2.15, -0.8],
    [-2.15, 0.8],
    [2.15, 0.8],
  ]) {
    cyl(g, 0.05, 0.06, 1.85, 8, x, 1.27, z, "#C9D6DD");
    box(g, 0.36, 0.16, 0.22, x, 2.23, z, "#FFF7D6", { emissive: true });
  }
  for (let i = 0; i < 3; i++) box(g, 0.08, 0.04, 1.8, -0.55 + i * 0.55, 1.04, 0, "#F7FCF5");
  sign(g, b.sign, 0, 2.67, -0.55, 2.05, "#D4FF3F");
};

const farm: Builder = (g, b) => {
  box(g, 2.1, 1.35, 1.9, -0.45, 0.675, 0, b.color);
  facade(g, 1.45, 0.46, 3, 1, -0.45, 0.98, 0.962, { palette: ["#FFE88A"], dark: "#341B16" });
  box(g, 0.82, 1.03, 0.08, -0.45, 0.56, 0.968, CREAM);
  box(g, 0.08, 1.03, 0.09, -0.45, 0.56, 0.977, b.color);
  box(g, 0.82, 0.08, 0.09, -0.45, 0.56, 0.977, b.color);
  prism(g, 2.55, 0.98, 2.08, -0.45, 1.35, 0, b.color2);
  cyl(g, 0.34, 0.4, 2.35, 14, 1.22, 1.18, -0.28, "#D9E2DC");
  cone(g, 0.46, 0.52, 14, 1.22, 2.62, -0.28, b.color2);
  cyl(g, 0.385, 0.385, 0.08, 14, 1.22, 1.3, -0.28, b.color);
  for (const x of [0.58, 1.12]) {
    const bale = cyl(g, 0.26, 0.26, 0.46, 12, x, 0.26, 0.95, GOLD, { rot: [0, 0.2, Math.PI / 2] });
    bale.scale.set(1, 1, 1);
  }
  for (let i = 0; i < 3; i++) box(g, 0.07, 0.42, 0.07, 1.55 + i * 0.24, 0.21, 0.95, CREAM);
  sign(g, b.sign, -0.45, 2.68, 0.32, 1.72, "#D4FF3F");
};

const cheremsha: Builder = (g, b) => {
  cyl(g, 1.03, 1.1, 0.22, 20, 0, 0.11, 0, CREAM);
  cyl(g, 0.86, 0.92, 0.17, 20, 0, 0.295, 0, b.color2);
  // Тело зайца, голова льва
  sphere(g, 0.58, 0, 1.08, -0.05, "#E7C18A", { scale: [0.84, 0.92, 1.25] });
  sphere(g, 0.24, 0, 1.02, -0.77, CREAM, { scale: [1, 1, 0.8] });
  for (const [x, z] of [
    [-0.32, 0.3],
    [0.32, 0.3],
    [-0.32, -0.35],
    [0.32, -0.35],
  ]) cyl(g, 0.12, 0.13, 0.48, 8, x, 0.52, z, "#E7C18A");
  sphere(g, 0.67, 0, 1.82, 0.24, b.color, { scale: [1.05, 1, 0.95] });
  sphere(g, 0.47, 0, 1.82, 0.5, "#F0C46B");
  for (const dir of [-1, 1]) {
    box(g, 0.18, 0.82, 0.13, dir * 0.24, 2.55, 0.36, "#F0C46B", { rot: [0, 0, dir * -0.14] });
    box(g, 0.075, 0.55, 0.14, dir * 0.24, 2.55, 0.43, "#FF9BBE", { rot: [0, 0, dir * -0.14] });
    sphere(g, 0.16, dir * 0.48, 2.08, 0.34, b.color);
    sphere(g, 0.07, dir * 0.17, 1.92, 0.905, INK);
  }
  sphere(g, 0.22, 0, 1.68, 0.86, "#F7E0B0", { scale: [1.2, 0.7, 0.6] });
  sphere(g, 0.06, 0, 1.73, 0.98, "#FF7FA8");
  cone(g, 0.11, 0.5, 7, 0.95, 0.25, 0.85, "#FF8A3D", { rot: [0.3, 0, -0.8] });
  sphere(g, 0.07, 0.72, 0.42, 0.88, "#69D96B", { scale: [1, 1.5, 1] });
  sign(g, b.sign, 0, 3.24, 0.15, 1.68, "#D4FF3F");
};

const bank: Builder = (g, b) => {
  box(g, 3.0, 0.3, 2.2, 0, 0.15, 0, CREAM);
  box(g, 2.8, 1.55, 2.0, 0, 0.925, 0, b.color);
  facade(g, 2.2, 0.82, 4, 2, 0, 1.02, 1.014, { palette: ["#FFE88A", "#F7FCF5", "#45E0D0"], dark: "#123323" });
  for (let i = 0; i < 4; i++) cyl(g, 0.105, 0.13, 1.45, 10, -1.2 + i * 0.8, 0.96, 1.16, CREAM);
  box(g, 3.12, 0.2, 2.24, 0, 1.8, 0, CREAM);
  for (const dir of [-1, 1]) box(g, 0.04, 0.04, 2.3, dir * 1.45, 1.9, 0, GOLD);
  box(g, 1.32, 0.16, 0.08, 0, 1.92, 1.06, INK);
  cyl(g, 0.54, 0.54, 0.16, 28, 0, 2.62, 0, GOLD, { rot: [Math.PI / 2, 0, 0] });
  cyl(g, 0.4, 0.4, 0.18, 24, 0, 2.62, 0.03, "#FFD86B", { rot: [Math.PI / 2, 0, 0] });
  addLabel(g, "₭", 0, 2.62, 0.14, { color: "#5A3200", fontSize: 110, weight: 900, worldHeight: 0.38, depthTest: true });
  sign(g, b.sign, 0, 2.02, 1.06, 1.4, "#D4FF3F");
};

const casino: Builder = (g, b) => {
  box(g, 2.9, 1.65, 1.95, 0, 0.825, 0, b.color);
  facade(g, 2.2, 0.62, 4, 1, 0, 1.1, 0.987, { palette: ["#FFE88A", "#FF4FA3", "#45E0D0"], dark: "#170B36" });
  for (const dir of [-1, 1]) {
    box(g, 0.065, 1.5, 0.065, dir * 1.38, 0.86, 1.015, b.color2, { emissive: true });
    box(g, 0.48, 0.48, 0.48, dir * 0.62, 1.98, -0.12, CREAM, { rot: [0.22, dir * 0.45, 0.1] });
    for (let d = 0; d < 3; d++) sphere(g, 0.055, dir * 0.62 - 0.11 + d * 0.11, 1.98 + (d === 1 ? 0.08 : -0.05), 0.035, b.color2);
  }
  box(g, 2.78, 0.065, 0.065, 0, 1.63, 1.015, b.color2, { emissive: true });
  box(g, 0.68, 1.05, 0.08, 0, 0.54, 1.015, "#FF4FA3", { emissive: true, opacity: 0.9 });
  sign(g, b.sign, 0, 2.18, 0.45, 1.25, "#D4FF3F");
};

const factory: Builder = (g, b) => {
  box(g, 2.8, 1.45, 2.0, 0, 0.725, 0, b.color);
  facade(g, 2.2, 0.68, 4, 1, 0, 0.8, 1.012, { palette: ["#FFE88A", "#F7FCF5"], dark: "#4A1D0B" });
  for (let i = 0; i < 3; i++) prism(g, 0.94, 0.5, 1.85, -0.9 + i * 0.9, 1.45, 0, i === 1 ? "#F7FCF5" : b.color2);
  cyl(g, 0.16, 0.21, 2.25, 10, -1.24, 1.15, -0.58, "#DDE8E6");
  cyl(g, 0.175, 0.175, 0.12, 10, -1.24, 2.05, -0.58, b.color);
  for (let i = 0; i < 3; i++) sphere(g, 0.17 - i * 0.025, -1.24 + i * 0.06, 2.45 + i * 0.24, -0.58, "#FFFFFF", { opacity: 0.5 });
  cyl(g, 0.46, 0.35, 0.72, 16, 0.86, 2.05, 0.05, CREAM);
  cyl(g, 0.48, 0.48, 0.13, 16, 0.86, 2.28, 0.05, b.color);
  sphere(g, 0.18, 0.86, 1.86, 0.2, "#FFE88A", { opacity: 0.7 });
  sign(g, b.sign, -0.25, 2.28, 0.7, 1.62, "#D4FF3F");
};

const kiosk: Builder = (g, b) => {
  box(g, 1.95, 1.3, 1.5, 0, 0.65, 0, b.color);
  box(g, 1.22, 0.56, 0.07, -0.16, 0.72, 0.785, "#FFE88A", { emissive: true });
  box(g, 0.42, 0.96, 0.07, 0.68, 0.48, 0.785, INK);
  box(g, 1.2, 0.66, 0.04, -0.16, 0.72, 0.795, b.color2, { emissive: true, opacity: 0.22 });
  for (let i = 0; i < 4; i++) box(g, 0.5, 0.06, 0.5, -0.75 + i * 0.5, 1.36, 0.95, i % 2 === 0 ? b.color2 : CREAM, { rot: [0.24, 0, 0] });
  box(g, 0.34, 0.28, 0.32, -1.1, 0.14, 0.9, b.color2);
  sign(g, b.sign, 0, 1.91, 0.15, b.sign.length > 7 ? 1.8 : 1.55, "#D4FF3F");
};

const club: Builder = (g, b) => {
  box(g, 2.85, 1.65, 1.9, 0, 0.825, 0, "#10172E");
  box(g, 2.95, 0.14, 1.98, 0, 1.7, 0, b.color);
  for (let i = 0; i < 3; i++) box(g, 0.08, 1.35, 0.07, -1.15 + i * 1.15, 0.86, 0.99, i === 1 ? "#FF4FA3" : b.color2, { emissive: true });
  box(g, 0.68, 1.05, 0.08, 0, 0.54, 1.0, "#FF4FA3", { emissive: true, opacity: 0.9 });
  box(g, 2.3, 0.07, 0.07, 0, 1.55, 1.0, b.color2, { emissive: true });
  sphere(g, 0.3, 0, 2.24, -0.15, "#DDE8E6", { emissive: true });
  sphere(g, 0.09, -0.85, 1.9, 0.3, "#D4FF3F", { emissive: true });
  sphere(g, 0.09, 0.85, 1.9, 0.3, "#FF4FA3", { emissive: true });
  sign(g, b.sign, 0, 2.08, 0.55, b.sign.length > 6 ? 1.95 : 1.5, "#D4FF3F");
};

const monument67: Builder = (g, b) => {
  box(g, 2.75, 0.32, 1.35, 0, 0.16, 0, CREAM);
  box(g, 2.05, 0.22, 1.05, 0, 0.43, 0, b.color2);
  const six = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.17, 10, 28), std(b.color, { emissive: b.color }));
  six.position.set(-0.58, 1.43, 0);
  six.rotation.z = 0.12;
  g.add(six);
  box(g, 0.95, 0.25, 0.28, 0.58, 2.02, 0, b.color2, { emissive: true });
  box(g, 0.25, 1.32, 0.28, 0.58, 1.3, 0, b.color2, { rot: [0, 0, -0.27], emissive: true });
  sphere(g, 0.1, -1.0, 2.0, 0, b.color, { emissive: true });
  sphere(g, 0.08, 1.02, 2.3, 0, b.color2, { emissive: true });
  sign(g, b.sign, 0, 2.78, 0.05, 1.9, "#F7FCF5");
};

const gasStation: Builder = (g, b) => {
  box(g, 3.5, 0.16, 2.3, 0, 0.08, 0, "#4B5560");
  for (const x of [-1.45, 1.45]) cyl(g, 0.09, 0.1, 1.7, 10, x, 0.95, 0.25, CREAM);
  box(g, 3.55, 0.18, 2.3, 0, 1.9, 0.15, b.color);
  box(g, 3.0, 0.055, 0.18, 0, 1.785, 0.15, b.color2, { emissive: true });
  box(g, 1.0, 0.45, 0.08, 0, 1.95, 1.31, INK);
  for (const x of [-0.55, 0.55]) {
    box(g, 0.46, 0.86, 0.46, x, 0.59, 0.5, CREAM);
    box(g, 0.28, 0.2, 0.05, x, 0.77, 0.745, b.color2, { emissive: true });
    box(g, 0.34, 0.07, 0.34, x, 1.04, 0.5, b.color);
  }
  box(g, 1.18, 0.9, 0.65, -0.9, 0.69, -0.8, CREAM);
  box(g, 0.86, 0.42, 0.05, -0.9, 0.76, -0.45, "#FFE88A", { emissive: true });
  box(g, 0.44, 1.45, 0.22, 1.55, 0.9, -0.62, INK);
  box(g, 0.29, 0.5, 0.22, 1.55, 1.16, -0.5, b.color2, { emissive: true });
  sign(g, b.sign, 0, 2.3, 0.35, 1.24, "#FF4FA3");
};

const brine: Builder = (g, b) => {
  box(g, 2.8, 1.4, 1.9, 0, 0.7, 0, "#F7FCF5");
  facade(g, 2.2, 0.58, 4, 1, 0, 0.8, 0.962, { palette: ["#FFE88A", "#FFE88A", "#D4FF3F"], dark: "#17414A" });
  box(g, 2.96, 0.16, 2.06, 0, 1.48, 0, b.color);
  box(g, 0.56, 0.95, 0.075, 0, 0.5, 0.965, INK);
  box(g, 2.66, 0.14, 0.08, 0, 0.56, 0.966, b.color, { emissive: true, opacity: 0.85 });
  const pickle = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.45, 5, 10), std("#7FBF6A"));
  pickle.position.set(-0.1, 2.05, -0.08);
  pickle.rotation.z = Math.PI / 2;
  g.add(pickle);
  for (let i = 0; i < 6; i++) sphere(g, 0.085, -0.62 + i * 0.22, 2.28 + (i % 2) * 0.12, 0.24, "#9BD17D");
  for (let i = 0; i < 3; i++) sphere(g, 0.15 - i * 0.02, -1.1 + i * 0.1, 2.15 + i * 0.23, -0.35, "#FFFFFF", { opacity: 0.45 });
  sign(g, b.sign, 0, 2.0, 0.65, 1.24, "#D4FF3F");
};

const hospital: Builder = (g, b) => {
  box(g, 2.8, 1.8, 1.9, 0, 0.9, 0, "#F7FCF5");
  box(g, 2.94, 0.16, 2.04, 0, 1.88, 0, b.color);
  facade(g, 2.25, 0.8, 4, 2, 0, 1.0, 0.962, { palette: ["#FFE88A", "#45E0D0", "#FFF7D6"], dark: "#134554" });
  box(g, 0.58, 0.16, 0.08, 0, 1.57, 0.973, RED, { emissive: true });
  box(g, 0.16, 0.58, 0.08, 0, 1.57, 0.973, RED, { emissive: true });
  box(g, 0.62, 1.04, 0.08, 0, 0.53, 0.963, INK);
  box(g, 0.6, 0.24, 0.08, 0, 1.44, 0.973, CREAM);
  sign(g, b.sign, 0, 2.25, 0.35, 1.45, "#D4FF3F");
};

const BUILDERS: Record<CityBuilding["type"], Builder> = {
  palace,
  parliament,
  ministry,
  police,
  prison,
  shop247,
  office,
  apartment,
  datacenter,
  stadium,
  farm,
  cheremsha,
  bank,
  casino,
  factory,
  kiosk,
  club,
  monument67,
  gasStation,
  brine,
  hospital,
  cafe,
};

const SHADOW_RADIUS: Record<CityBuilding["type"], number> = {
  palace: 2.9,
  parliament: 2.2,
  ministry: 1.7,
  police: 1.7,
  prison: 1.8,
  shop247: 1.5,
  office: 1.7,
  apartment: 1.7,
  datacenter: 1.7,
  stadium: 2.7,
  farm: 2.0,
  cheremsha: 1.2,
  bank: 1.8,
  casino: 1.7,
  factory: 1.9,
  kiosk: 1.2,
  club: 1.7,
  monument67: 1.5,
  gasStation: 2.1,
  brine: 1.8,
  hospital: 1.8,
  cafe: 1.6,
};

const HIT_DIMS: Record<CityBuilding["type"], [number, number, number]> = {
  palace: [5.3, 4.7, 3.0],
  parliament: [4.1, 3.2, 2.5],
  ministry: [2.8, 4.0, 2.3],
  police: [3.1, 2.6, 2.2],
  prison: [3.3, 3.3, 2.6],
  shop247: [2.6, 2.6, 2.0],
  office: [3.0, 3.5, 2.2],
  apartment: [3.0, 3.5, 2.1],
  datacenter: [3.1, 3.1, 2.3],
  stadium: [4.8, 3.1, 3.4],
  farm: [3.6, 3.1, 2.5],
  cheremsha: [2.5, 3.4, 2.2],
  bank: [3.2, 3.2, 2.5],
  casino: [3.1, 2.8, 2.3],
  factory: [3.2, 3.2, 2.4],
  kiosk: [2.4, 2.4, 2.0],
  club: [3.1, 2.8, 2.3],
  monument67: [2.9, 3.2, 1.8],
  gasStation: [3.6, 2.5, 2.5],
  brine: [3.0, 2.6, 2.3],
  hospital: [3.1, 2.7, 2.2],
  cafe: [2.9, 2.6, 2.2],
};

export function createBuilding(b: CityBuilding): THREE.Group {
  const group = new THREE.Group();
  group.name = `building-${b.id}`;
  blobShadow(group, 0.1, 0.14, SHADOW_RADIUS[b.type], 0.24);
  BUILDERS[b.type](group, b);
  // Невидимая коробка для удобного нажатия пальцем: raycast ловит её раньше мелких деталей.
  const [hw, hh, hd] = HIT_DIMS[b.type];
  const hitbox = new THREE.Mesh(
    new THREE.BoxGeometry(hw, hh, hd),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
  );
  hitbox.position.y = hh / 2;
  hitbox.userData.buildingId = b.id;
  group.add(hitbox);
  group.position.set(b.x, 0.012, b.z);
  group.rotation.y = b.rot ?? 0;
  group.scale.setScalar(b.scale ?? 1);
  group.traverse((child) => {
    child.userData.buildingId = b.id;
  });
  return group;
}
