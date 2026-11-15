(function () {
  const el = document.getElementById("collage");
  if (!el || typeof FOTO === "undefined" || !FOTO.length) return;
  const list = FOTO.slice(0, 6);
  el.className = "collage" + (list.length < 6 ? " few" : "");
  el.innerHTML = list.map((f, i) =>
    `<figure class="ph ph-${i + 1}" style="--i:${i}"><img src="${f.src}" alt="${esc(f.alt || "Kegiatan Pramuka")}" style="object-position:${f.pos || "50% 50%"}" loading="${i < 3 ? "eager" : "lazy"}" decoding="async"></figure>`
  ).join("");
  el.hidden = false;
})();