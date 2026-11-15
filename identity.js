// ===== IDENTITAS REGU: satu sistem, parameter beda tiap regu =====
// kind "strokes": garis digambar bertahap (regu hewan). Feel beda lewat dur / step / ease.
// kind "flower" : kelopak mekar bertahap (regu bunga). Bentuk beda lewat petals / len / wid / rings.
const IDENTITY = {
  // ----- HEWAN -----
  garuda: { kind: "strokes", dur: 0.9, step: 0.14, ease: "cubic-bezier(.2,.7,.2,1)", paths: [
    "M24 8 L24 34",
    "M22 32 C14 30 8 22 6 10", "M22 32 C14 34 8 32 4 26", "M22 32 C16 36 12 38 8 38",
    "M26 32 C34 30 40 22 42 10", "M26 32 C34 34 40 32 44 26", "M26 32 C32 36 36 38 40 38"] },
  elang: { kind: "strokes", dur: 0.5, step: 0.08, ease: "cubic-bezier(.5,0,.2,1)", paths: [
    "M4 30 C14 14 30 10 44 14", "M8 36 C18 24 30 20 40 22", "M14 40 C22 32 30 30 36 30"] },
  singa: { kind: "strokes", dur: 0.45, step: 0.12, ease: "cubic-bezier(.7,0,.3,1)", paths: [
    "M10 8 C14 20 16 30 18 42", "M22 6 C26 18 28 28 30 40", "M34 8 C38 20 40 30 42 40"] },
  serigala: { kind: "strokes", dur: 0.6, step: 0.1, ease: "cubic-bezier(.4,0,.2,1)", paths: [
    "M4 30 L26 6", "M8 40 L38 8", "M16 42 L42 14"] },
  kuda: { kind: "strokes", dur: 0.35, step: 0.06, ease: "cubic-bezier(.3,.6,.4,1)", paths: [
    "M6 14 C20 12 32 12 42 16", "M12 24 C24 22 36 22 44 26", "M4 34 C16 32 26 32 34 35", "M16 43 C24 41 32 41 38 43"] },
  banteng: { kind: "strokes", dur: 0.65, step: 0.2, ease: "cubic-bezier(.6,0,.2,1)", paths: [
    "M8 10 C6 24 14 34 24 34 C34 34 42 24 40 10", "M24 34 L24 44"] },

  // ----- BUNGA -----
  terompet: { kind: "flower", petals: 5,  len: 20, wid: 13,  rings: 1, dur: 0.9, step: 0.09 },
  aster:    { kind: "flower", petals: 16, len: 20, wid: 3.2, rings: 1, dur: 0.7, step: 0.04 },
  lavender: { kind: "flower", petals: 8,  len: 20, wid: 5,   rings: 2, dur: 0.8, step: 0.06 },
  sepatu:   { kind: "flower", petals: 5,  len: 20, wid: 15,  rings: 1, dur: 1.0, step: 0.1 },
  cempaka:  { kind: "flower", petals: 6,  len: 22, wid: 6,   rings: 2, dur: 1.0, step: 0.08 },
  teratai:  { kind: "flower", petals: 8,  len: 20, wid: 8,   rings: 3, dur: 1.1, step: 0.07 }
};

function petalPath(len, w) {
  return `M0 0 C${-w} ${-len * 0.35} ${-w * 0.8} ${-len * 0.8} 0 ${-len} C${w * 0.8} ${-len * 0.8} ${w} ${-len * 0.35} 0 0Z`;
}

function identityMark(id) {
  const c = IDENTITY[id];
  if (!c) return "";
  const vars = `--dur:${c.dur}s;--step:${c.step}s;` + (c.ease ? `--ease:${c.ease};` : "");

  if (c.kind === "strokes") {
    const p = c.paths.map((d, i) => `<path class="stroke" pathLength="1" style="--i:${i}" d="${d}"/>`).join("");
    return `<svg class="mark strokes" viewBox="0 0 48 48" style="${vars}" aria-hidden="true">${p}</svg>`;
  }

  // bunga: mekar dari lapisan dalam ke luar
  let i = 0, out = "";
  for (let r = c.rings - 1; r >= 0; r--) {
    const k = 1 - r * 0.28, off = r * (180 / c.petals);
    for (let n = 0; n < c.petals; n++) {
      const a = (360 / c.petals) * n + off;
      out += `<g transform="rotate(${a.toFixed(1)})"><path class="petal" style="--i:${i++}" d="${petalPath(c.len * k, c.wid * k)}"/></g>`;
    }
  }
  return `<svg class="mark flower" viewBox="-24 -24 48 48" style="${vars}" aria-hidden="true">${out}</svg>`;
}