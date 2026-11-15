(async function () {
  const hofEl = document.getElementById("hof");
  const chipsEl = document.getElementById("months");
  const histEl = document.getElementById("history");

  // Ranking bulanan dihitung oleh view di database dari semua pertemuan yang sudah Confirm/Lock
  const { data, error } = await sb.from("leaderboard_monthly")
    .select("year,month,class_id,team_id,meetings,total_pts,rank");
  if (error) { hofEl.innerHTML = `<p class="muted">Gagal memuat data. Coba refresh halaman.</p>`; return; }
  if (!data.length) {
    hofEl.innerHTML = `<p class="muted">Belum ada data. Riwayat muncul setelah pertemuan pertama di-Confirm.</p>`;
    return;
  }

  const pad = n => String(n).padStart(2, "0");
  const keyOf = r => `${r.year}-${pad(r.month)}`;
  const nameOf = id => TEAMS.find(t => t.id === id)?.name ?? id;
  const labelOf = key => {
    const [y, m] = key.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  };
  const curKey = `${ACTIVE_MONTH.year}-${pad(ACTIVE_MONTH.month)}`;

  const byMonth = {};
  data.forEach(r => { (byMonth[keyOf(r)] = byMonth[keyOf(r)] || []).push(r); });
  const keys = Object.keys(byMonth).sort().reverse();

  // ----- Hall of Fame: juara tiap bulan yang sudah selesai -----
  const done = keys.filter(k => k !== curKey);
  hofEl.innerHTML = done.length
    ? done.map(k => `
        <article class="hof-card">
          <h2>${labelOf(k)}</h2>
          ${KELAS_LIST.map(c => {
            const champs = byMonth[k].filter(r => r.class_id === c && r.rank === 1);
            return `<div class="hof-row"><span>Kelas ${c}</span><strong>${
              champs.length ? champs.map(r => esc(nameOf(r.team_id))).join(" &amp; ") : "-"}</strong></div>`;
          }).join("")}
        </article>`).join("")
    : `<p class="muted">Belum ada bulan yang selesai. Juara bulan ini diumumkan setelah bulan berganti.</p>`;

  // ----- Riwayat per bulan -----
  let pick = keys[0];
  function renderMonth() {
    chipsEl.innerHTML = keys.map(k =>
      `<button type="button" class="month-chip ${k === pick ? "on" : ""}" data-k="${k}">${labelOf(k)}${k === curKey ? " · berjalan" : ""}</button>`).join("");

    histEl.innerHTML = KELAS_LIST.map(c => {
      const rows = byMonth[pick].filter(r => r.class_id === c)
        .sort((a, b) => a.rank - b.rank || nameOf(a.team_id).localeCompare(nameOf(b.team_id)));
      return `<div class="hist-class"><h3>Kelas ${c}</h3>` + (rows.length
        ? rows.map(r => `
            <div class="hist-row">
              <span class="hist-rank">${r.rank}</span>
              <strong>${esc(nameOf(r.team_id))}</strong>
              <small>${r.meetings} pertemuan</small>
              <em>${nf.format(r.total_pts)}</em>
            </div>`).join("")
        : `<p class="muted">Tidak ada data.</p>`) + `</div>`;
    }).join("");
  }
  chipsEl.addEventListener("click", e => {
    const b = e.target.closest("[data-k]");
    if (!b) return;
    pick = b.dataset.k;
    renderMonth();
  });
  renderMonth();
})();