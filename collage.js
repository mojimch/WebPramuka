(function () {
  const el = document.getElementById("collage");
  if (!el || typeof FOTO === "undefined" || !FOTO.length) return;
  const list = FOTO.slice(0, 6);
  el.innerHTML = list.map((f, i) =>
    `<div class="hbg-cell"><img class="hbg-img" src="${f.src}" alt="" style="--i:${i};object-position:${f.pos || "50% 50%"}" loading="${i < 2 ? "eager" : "lazy"}" decoding="async"></div>`
  ).join("");
  el.hidden = false;
})();