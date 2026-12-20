// ===== PERSONALIZA AQUÍ: completa solo los datos confirmados =====
const CONFIG = {
  nameA: "Marvin", nameB: "Sulman",
  // Fecha y hora con zona horaria. Ejemplo: 2027-08-14T16:00:00-06:00
  weddingDate: "2027-01-23T19:00:00-06:00",
  dateLong: "[FECHA DE LA BODA]",            // si hay weddingDate y dejas el corchete, se calcula sola
  events: [
    { kind: "Ceremonia", venue: "[LUGAR DE LA CEREMONIA]", address: "[DIRECCIÓN]", time: "[HORA]" },
    { kind: "Recepción", venue: "Hotel Quinta Real de La Ceiba · Salón Palestino", address: "C. 1, La Ceiba", time: "[HORA]" }
  ],
  mapQuery: "Hotel Quinta Real La Ceiba Honduras",                              // solo para el enlace "Cómo llegar"
  venuePhoto: "assets/recepcion.jpg",       // foto del lugar (se puede ampliar al tocarla)                              // texto para Google Maps, p. ej. "Nombre del lugar, Ciudad"
  dressCode: "Gala", dressNote: "Colores a respetar.",
  dressColors: [{ name: "Plateado", hex: "#c4c4c6" }, { name: "Blanco", hex: "#ffffff" }, { name: "Bronce", hex: "#ae9986" }, { name: "Beige", hex: "#d8c3a5" }],
  rsvpDeadline: "14 de enero",
  seats: 2,                                  // asientos reservados
  photos: ["assets/foto-1.jpg","assets/foto-2.jpg","assets/foto-3.jpg","assets/foto-4.jpg","assets/foto-5.jpg","assets/foto-6.jpg"],                                // fotos de la galería, p. ej. ["assets/foto-1.jpg", "assets/foto-2.jpg"]
  giftNote: "Su presencia será el mejor regalo que podríamos recibir.",
  musicFile: "assets/cancion.mp3"
};

// ===== Utilidades =====
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const date = CONFIG.weddingDate ? new Date(CONFIG.weddingDate) : null;
const hasDate = !!date && !Number.isNaN(date.getTime());
if (hasDate && CONFIG.dateLong.startsWith("[")) CONFIG.dateLong = date.toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
document.querySelectorAll("[data-edit]").forEach(el => { const v = CONFIG[el.dataset.edit]; if (v) el.textContent = v; });
$("gift-note").textContent = CONFIG.giftNote;
$("swatches").innerHTML = CONFIG.dressColors.map(c => `<figure><i style="background:${esc(c.hex)}"></i><figcaption>${esc(c.name)}</figcaption></figure>`).join("");

// ===== Cuenta regresiva y calendario =====
const ids = ["days", "hours", "minutes", "seconds"];
function countdown() {
  if (!hasDate) { ids.forEach(i => $(i).textContent = "—"); $("timer").setAttribute("aria-label", "La fecha de la boda está pendiente de confirmar"); return; }
  const d = Math.max(0, date - Date.now());
  [Math.floor(d / 864e5), Math.floor(d % 864e5 / 36e5), Math.floor(d % 36e5 / 6e4), Math.floor(d % 6e4 / 1e3)].forEach((v, i) => $(ids[i]).textContent = String(v).padStart(2, "0"));
}
countdown(); setInterval(countdown, 1000);
(function calendar() {
  const el = $("calendar"), link = $("cal-link");
  if (!hasDate) { el.innerHTML = '<p class="hint">El calendario aparecerá cuando confirmes la fecha.</p>'; link.hidden = true; return; }
  const y = date.getFullYear(), m = date.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, total = new Date(y, m + 1, 0).getDate();
  let h = `<h3>${cap(date.toLocaleDateString("es", { month: "long", year: "numeric" }))}</h3><div class="cal-grid">` + ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map(d => `<b>${d}</b>`).join("") + "<i></i>".repeat(lead);
  for (let d = 1; d <= total; d++) h += `<span${d === date.getDate() ? ' class="on"' : ""}>${d}</span>`;
  el.innerHTML = h + "</div>";
  const f = t => t.toISOString().replace(/[-:]|\.\d{3}/g, "");
  link.href = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("Boda de " + CONFIG.nameA + " y " + CONFIG.nameB)}&dates=${f(date)}/${f(new Date(+date + 3 * 36e5))}&location=${encodeURIComponent(CONFIG.mapQuery)}`;
})();

// ===== Lugar y mapa =====
$("venue-name").textContent = CONFIG.events[1].venue;
$("venue-addr").textContent = CONFIG.events[1].address;
if (CONFIG.mapQuery) $("map-link").href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(CONFIG.mapQuery)}`;
else $("map-link").hidden = true;
if (CONFIG.venuePhoto) {
  const f = $("map-frame"); f.classList.add("has-photo");
  f.innerHTML = `<button class="venue-photo" type="button" aria-label="Ampliar foto del lugar"><img src="${esc(CONFIG.venuePhoto)}" alt="Entrada de ${esc(CONFIG.events[1].venue)}"></button>`;
}

// ===== Galería: carrusel 3D (la foto del centro grande, las de los lados inclinadas) + visor =====
const photos = CONFIG.photos, stage = $("gal-stage"), dotsEl = $("gal-dots");
const count = photos.length || 8;                       // sin fotos: 8 espacios de ejemplo
stage.innerHTML = Array.from({ length: count }, (_, i) => photos.length
  ? `<button class="fl" type="button" data-i="${i}" aria-label="Foto ${i + 1} de ${count}"><img src="${esc(photos[i])}" alt="Foto ${i + 1} de ${esc(CONFIG.nameA)} y ${esc(CONFIG.nameB)}" draggable="false" decoding="async"></button>`
  : '<div class="fl ph" data-i="' + i + '" aria-hidden="true"><span>♡</span></div>').join("");
dotsEl.innerHTML = Array.from({ length: count }, (_, i) => `<i data-i="${i}"></i>`).join("");
if (photos.length) $("gal-hint").hidden = false;
const slides = [...stage.children], dots = [...dotsEl.children];
let fcur = 0, hold = 0, inView = false;
const half = Math.floor(count / 2);
const POSE = [  // |distancia| → [desplazamiento %, profundidad px, giro °, escala, opacidad]
  [0, 0, 0, 1, 1], [60, -150, 45, .85, .78], [112, -280, 68, .72, .45]];
function layout() {
  slides.forEach((el, i) => {
    let d = ((i - fcur + count + half) % count) - half;   // posición relativa a la foto central, circular
    const a = Math.abs(d), p = POSE[Math.min(a, 2)], sg = Math.sign(d);
    const hidden = a > 2;
    el.style.transform = `translateX(${sg * p[0]}%) translateZ(${p[1]}px) rotateY(${sg * -p[2]}deg) scale(${p[3]})`;
    el.style.opacity = hidden ? 0 : p[4];
    el.style.zIndex = 100 - a;
    el.style.pointerEvents = hidden ? "none" : "auto";
    el.classList.toggle("on", d === 0);
    el.tabIndex = d === 0 ? 0 : -1;
  });
  dots.forEach((x, i) => x.classList.toggle("on", i === fcur));
}
const go = i => { fcur = (i + count) % count; layout(); };

const lb = $("lightbox"), lbImg = $("lb-img"), lbCount = $("lb-count");
let cur = 0, lbGallery = true;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const openLB = () => { lb.hidden = false; document.body.style.overflow = "hidden"; $("lb-close").focus(); };
const closeLB = () => { lb.hidden = true; document.body.style.overflow = ""; hold = performance.now() + 900; };
const show = (i, dir = 0) => {
  cur = (i + photos.length) % photos.length;
  lbImg.src = photos[cur]; lbImg.alt = `Foto ${cur + 1} de ${photos.length}`; lbCount.textContent = `${cur + 1} / ${photos.length}`;
  [cur + 1, cur - 1].forEach(n => { new Image().src = photos[(n + photos.length) % photos.length]; });   // precarga vecinas
  if (dir && !reduceMotion && lbImg.animate) lbImg.animate([{ opacity: 0, transform: `translateX(${dir * 36}px)` }, { opacity: 1, transform: "none" }], { duration: 240, easing: "ease-out" });
};
const step = d => { if (lbGallery && photos.length > 1) show(cur + d, d); };
stage.addEventListener("click", e => {
  const b = e.target.closest(".fl"); if (!b || moved) return;
  const i = +b.dataset.i;
  if (i !== fcur) { go(i); hold = performance.now() + 4000; return; }       // tocar una foto lateral la trae al centro
  if (!photos.length) return;
  lbGallery = true; $("lb-prev").hidden = $("lb-next").hidden = photos.length < 2; lbCount.hidden = false;
  show(i); openLB();                                                            // tocar la central la abre en grande
});
$("lb-close").onclick = closeLB;
$("lb-prev").onclick = () => step(-1);
$("lb-next").onclick = () => step(1);
lb.addEventListener("click", e => { if (e.target === lb) closeLB(); });
document.addEventListener("keydown", e => { if (lb.hidden) return; if (e.key === "Escape") closeLB(); if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
// deslizar con el dedo dentro del visor
let tx = 0, ty = 0;
lb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
lb.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
  else if (dy > 110 && Math.abs(dy) > Math.abs(dx) * 1.5) closeLB();          // deslizar hacia abajo cierra
}, { passive: true });
// foto del lugar de la recepción (misma ventana, sin flechas)
$("map-frame").addEventListener("click", e => {
  if (!e.target.closest(".venue-photo")) return;
  lbGallery = false; lbImg.src = CONFIG.venuePhoto; lbImg.alt = "Foto del lugar de la recepción";
  $("lb-prev").hidden = $("lb-next").hidden = true; lbCount.hidden = true; openLB();
});

// deslizar sobre el carrusel + avance automático
let sx = 0, sy = 0, moved = false;
stage.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; moved = false; hold = Infinity; });
stage.addEventListener("pointerup", e => {
  const dx = e.clientX - sx, dy = e.clientY - sy;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { moved = true; go(fcur + (dx < 0 ? 1 : -1)); setTimeout(() => { moved = false; }, 60); }
  hold = performance.now() + 4500;
});
stage.addEventListener("pointercancel", () => { hold = performance.now() + 4500; });
dotsEl.addEventListener("click", e => { const d = e.target.closest("i"); if (d) { go(+d.dataset.i); hold = performance.now() + 4500; } });
stage.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(fcur - 1); if (e.key === "ArrowRight") go(fcur + 1); });
const EVERY = 3200;                                      // ms entre fotos
let timer = 0;
setInterval(() => {
  if (inView && !reduceMotion && lb.hidden && performance.now() > hold) go(fcur + 1);
}, EVERY);
if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => { inView = e.isIntersecting; }), { threshold: .25 }).observe(stage); else inView = true;
layout();

// ===== Portada a pantalla completa =====
// El diseño es A4; en un teléfono más alto, las flores se anclan arriba y abajo y el panel mantiene su tamaño original, centrado.
(function fitCover() {
  const card = document.querySelector(".intro-card"), svg = $("intro-art"), btn = $("open-invite");
  const el = id => svg.getElementById(id);
  const W = 595.28, H0 = 841.89;
  function layout() {
    const w = card.clientWidth, h = card.clientHeight; if (!w || !h) return;
    const H = Math.max(H0, W * h / w), E = H - H0;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    el("art-bg").setAttribute("height", String(876.91 + E));
    // las flores se pegan arriba y abajo; el panel conserva su tamaño original y queda centrado
    el("art-bot").setAttribute("transform", `translate(0 ${E})`);
    ["art-panel", "art-marble", "art-frame", "art-frame2", "art-content", "art-content2"].forEach(id => el(id).setAttribute("transform", `translate(0 ${E / 2})`));
    // zona táctil del botón "Abrir carta" (centro del botón en el diseño: x 312.75, y 552.7)
    const cy = 552.7 + 120.3 + E / 2;   // 120.3 = desplazamiento del botón en el SVG
    btn.style.left = ((312.75 - 85) / W * 100) + "%"; btn.style.width = (170 / W * 100) + "%";
    btn.style.top = ((cy - 30) / H * 100) + "%"; btn.style.height = (60 / H * 100) + "%";
  }
  layout();
  if ("ResizeObserver" in window) new ResizeObserver(layout).observe(card); else addEventListener("resize", layout);
})();

// ===== Abrir invitación =====
const opener = $("open-invite"), shell = $("invitation"), fab = $("rsvp-fab");
opener.addEventListener("click", () => {
  const first = !shell.classList.contains("open");
  shell.classList.add("open"); shell.setAttribute("aria-hidden", "false"); fab.hidden = false;
  if (first) playMusic();   // al abrir la carta (un toque del invitado) arranca la canción; puede pausarse con el botón de música
  setTimeout(() => shell.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }), first ? 80 : 0);
  if (first) startAutoScroll();
});

// ===== Desplazamiento automático lento =====
// Empieza solo al abrir la carta. Si el invitado toca, arrastra o usa la rueda, se pausa y
// él manda; si deja de interactuar unos segundos, continúa suave desde donde esté.
const AUTO = { speed: 38, resumeAfter: 3500 };   // px por segundo · ms de calma antes de reanudar
function startAutoScroll() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let pos = null, last = 0, pausedUntil = performance.now() + 1400, expected = -1, userStopped = false;
  const pause = (ms = AUTO.resumeAfter) => { pausedUntil = performance.now() + ms; pos = null; };
  ["touchstart", "touchmove", "wheel", "mousedown", "keydown", "pointerdown"].forEach(ev =>
    addEventListener(ev, () => pause(), { passive: true }));
  addEventListener("scroll", () => {            // el desplazamiento que no es nuestro (inercia del dedo, barra) también pausa
    if (expected >= 0 && Math.abs(scrollY - expected) > 3) pause();
  }, { passive: true });
  const tick = t => {
    const dt = Math.min(64, t - (last || t)); last = t;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (t >= pausedUntil && !userStopped && document.body.style.overflow !== "hidden") {
      if (pos === null) pos = scrollY;
      pos = Math.min(max, pos + AUTO.speed * dt / 1000);
      expected = Math.round(pos);
      scrollTo({ top: pos, behavior: "instant" });
      if (pos >= max - 1) { userStopped = true; return; }   // llegó al final: termina
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ===== Música =====
const audio = $("background-music"), btn = $("music-toggle"), label = $("music-label");
if (CONFIG.musicFile) { audio.src = CONFIG.musicFile; audio.load(); }
function musicUI() {
  btn.setAttribute("aria-pressed", String(!audio.paused)); btn.setAttribute("aria-label", audio.paused ? "Reproducir música" : "Pausar música");
  label.textContent = audio.paused ? "Música · apagada" : "Música · sonando";
}
async function playMusic() {
  if (!CONFIG.musicFile) return;
  try { await audio.play(); } catch { /* el navegador pidió un toque extra: el botón de música la inicia */ }
  musicUI();
}
btn.addEventListener("click", async () => {
  if (audio.paused && !CONFIG.musicFile) { label.textContent = "Añade tu pista en script.js"; return; }
  try { if (audio.paused) await audio.play(); else audio.pause(); } catch { label.textContent = "No se pudo reproducir"; return; }
  musicUI();
});
audio.addEventListener("pause", musicUI); audio.addEventListener("play", musicUI);

// ===== Animaciones suaves y botón flotante =====
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll(".invitation-shell .section-pad").forEach(s => { s.classList.add("reveal"); io.observe(s); });
  const hide = new IntersectionObserver(es => es.forEach(e => fab.classList.toggle("away", e.isIntersecting)), { threshold: .25 });
  hide.observe($("rsvp")); hide.observe(document.querySelector(".footer"));
}
