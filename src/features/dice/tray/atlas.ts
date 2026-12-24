/**
 * Paints the texture atlas of a die: one cell per face with the body colour, an outline and the
 * face's number. Separate from the WebGL code so it can be run (and looked at) without a GPU.
 */
import { diceSkin, type Pattern } from "../../../themes";
import { atlasLayout, cellPoint, faceText, type DieModel, type FaceText } from "./dieModel";

export const CELL = 128;
const INK_MASKED = "#f0c860";
const FONT = (size: number) => `600 ${size}px "Roboto", "Noto Sans Thai", sans-serif`;

export function paintAtlas(canvas: HTMLCanvasElement, model: DieModel, text: FaceText): void {
  const { columns, rows } = atlasLayout(model.faces.length);
  canvas.width = columns * CELL;
  canvas.height = rows * CELL;
  const ctx = canvas.getContext("2d")!;
  const skin = diceSkin();
  ctx.fillStyle = text === "tens" ? skin.tens : skin.body;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  paintPattern(ctx, skin.pattern, canvas.width, canvas.height, skin.edge);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  const ink = text === "masked" ? INK_MASKED : skin.ink;

  model.faces.forEach((face, i) => {
    const ox = (i % columns) * CELL;
    const oy = Math.floor(i / columns) * CELL;
    const at = (x: number, y: number): [number, number] => [ox + x * CELL, oy + (1 - y) * CELL];

    ctx.beginPath();
    face.polygon.forEach((v, k) => {
      const [px, py] = at(...cellPoint(face, v));
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.strokeStyle = skin.edge;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = ink;
    if (model.shape === 4) {
      // a d4 is read at the corner that points up: its number is printed at every corner, turned toward that corner
      face.corners!.forEach((corner) => {
        const [x, y] = cellPoint(face, corner.point);
        const [px, py] = at(0.5 + (x - 0.5) * 0.62, 0.5 + (y - 0.5) * 0.62);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(Math.atan2(x - 0.5, y - 0.5));
        ctx.font = FONT(CELL * 0.27);
        ctx.fillText(text === "masked" ? "?" : String(corner.number), 0, 0);
        ctx.restore();
      });
      return;
    }

    const label = faceText(text, face.value);
    const room = face.inner * CELL; // diameter of the biggest circle that fits in the face
    let size = room * 0.62;
    ctx.font = FONT(size);
    const width = ctx.measureText(label).width;
    if (width > room * 0.9) {
      size *= (room * 0.9) / width;
      ctx.font = FONT(size);
    }
    const [cx, cy] = at(0.5, 0.5);
    ctx.fillText(label, cx, cy);
    if (/^[69]$/.test(label)) ctx.fillRect(cx - size * 0.28, cy + size * 0.58, size * 0.56, Math.max(2, size * 0.06)); // underline so 6 and 9 are told apart
  });
}

/** Painted once into the texture, so a patterned die costs the same to draw as a plain one. */
function paintPattern(ctx: CanvasRenderingContext2D, pattern: Pattern, w: number, h: number, color: string): void {
  if (pattern === "none") return;
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  const circle = (x: number, y: number, r: number, from = 0, to = Math.PI * 2) => {
    ctx.beginPath();
    ctx.arc(x, y, r, from, to);
  };
  if (pattern === "stars") {
    for (let i = 0; i < (w * h) / 500; i++) {
      circle(rand() * w, rand() * h, rand() * 1.8 + 0.4);
      ctx.fill();
    }
  } else if (pattern === "marble") {
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.moveTo(rand() * w, rand() * h);
      ctx.bezierCurveTo(rand() * w, rand() * h, rand() * w, rand() * h, rand() * w, rand() * h);
      ctx.stroke();
    }
  } else if (pattern === "stripes") {
    for (let x = -h; x < w; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }
  } else {
    const step = pattern === "scales" ? 20 : 42;
    for (let y = 0, row = 0; y < h + step; y += step / 2, row++) {
      for (let x = (row % 2) * (step / 2); x < w + step; x += step) {
        circle(x, y, step / 2, 0, pattern === "scales" ? Math.PI : Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
