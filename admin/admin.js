// Fungsi bersama untuk semua halaman admin

// Wajib login DAN terdaftar di tabel admins. Kalau tidak, balik ke login.
async function requireAdmin() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { location.replace("login.html"); return null; }
  const { data: adm, error } = await sb.from("admins").select("name")
    .eq("user_id", session.user.id).maybeSingle();
  if (error || !adm) {
    await sb.auth.signOut();
    location.replace("login.html?err=notadmin");
    return null;
  }
  return { id: session.user.id, name: adm.name };
}

async function logout() {
  await sb.auth.signOut();
  location.replace("login.html");
}

function toast(msg, bad) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.className = "show" + (bad ? " bad" : "");
  clearTimeout(t._h);
  t._h = setTimeout(() => { t.className = ""; }, 3800);
}

// Ubah pesan error database jadi bahasa manusia
function friendlyError(e) {
  const m = (e && e.message) || String(e);
  if (m.includes("task_speed_unique") || m.includes("sudah dipakai"))
    return "Juara speed itu sudah dipakai regu lain di tugas ini.";
  if (m.includes("row-level security"))
    return "Ditolak: kunci edit regu hilang atau pertemuan sudah locked. Buka ulang regunya.";
  if (m.includes("meeting_date_key"))
    return "Pertemuan di tanggal itu sudah ada.";
  return m;
}