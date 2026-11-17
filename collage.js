(function () {
  const el = document.getElementById("collage");
  if (!el || typeof FOTO === "undefined" || !FOTO.length) return;
  // urutan tampil di hero (angka = urutan di FOTO). Kolom kiri tertutup gradasi gelap.
  const ORDER = [3, 1, 0, 2, 4, 5];
  const list = ORDER.map(i => FOTO[i]).filter(Boolean);
  el.innerHTML = list.map((f, i) =>
    `<div class="hbg-cell"><img class="hbg-img" src="${f.src}" alt="" style="--i:${i};object-position:${f.pos || "50% 50%"}" loading="${i < 3 ? "eager" : "lazy"}" decoding="async"></div>`
  ).join("");
  el.hidden = false;
})();