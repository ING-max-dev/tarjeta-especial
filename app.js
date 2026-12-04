// ==========================================
// CONFIGURACIÓN PRINCIPAL (Editable para cualquier evento)
// ==========================================
const ADMIN_PIN = "CREADORDEEVENTOSESPECIALES";

// Cloudinary configurado (fotos, videos, audios y guardado de tarjetas con link corto)
const CLOUDINARY_CLOUD_NAME = "byjysfkp";
const CLOUDINARY_UPLOAD_PRESET = "tarjetas_gratis";

const DEFAULT_CONFIG = {
  badge: "🎂 Edición Especial · 27 Años",
  title: "¡Feliz Vuelta al Sol, Tía!",
  subtitle: "Cartagena de Indias · 03.12.1999 · 6:30 a.m.",
  chapters: [
    {
      title: "03 de Diciembre de 1999",
      text: "A las 6:30 de la mañana, en la Clínica del Seguro Social de Cartagena de Indias, comenzó tu historia y nuestra vida cambió para siempre."
    },
    {
      title: "27 Años de Pura Luz",
      text: "El tiempo no te pesa: te hace más sabia, más fuerte y más increíble. Gracias por esa energía bonita que siempre contagias a toda la familia."
    },
    {
      title: "Momentos Inolvidables",
      text: "Quise reunir aquí algunos recuerdos y un pedacito de todo el cariño que te tenemos, porque te mereces celebrar en grande."
    },
    {
      title: "Antes de abrir tu carta...",
      text: "Sube el volumen, respira hondo y lee lo mucho que significas para mí. ¡Feliz cumpleaños, tía!"
    }
  ],
  message:
    "Tía, hoy no es un día cualquiera. Hoy se cumplen 27 años desde aquel 3 de diciembre de 1999, cuando a las 6:30 de la mañana, en la Clínica del Seguro Social aquí en Cartagena de Indias, llegaste a este mundo. En ese momento nadie se imaginaba todavía la mujer tan increíble en la que te ibas a convertir, ni lo mucho que ibas a significar para cada uno de nosotros.\n\nQuise hacerte este detalle diferente porque a veces el día a día pasa tan rápido que uno se olvida de detenerse a decir lo importante que es alguien. Y la verdad, tía, es que tú ocupas un lugar gigante en mi vida y en mi corazón. Gracias por ser esa tía presente, por cada consejo, por cada risa compartida, por tu forma tan única de ver la vida y por ese cariño sincero que siempre nos regalas sin pedir nada a cambio.\n\nVer cómo has crecido, cómo luchas por tus cosas y la fuerza con la que enfrentas cada etapa me llena de orgullo. Tienes una luz muy bonita, de esas que se notan apenas llegas a un lugar, y qué privilegio tan grande el mío poder llamarte \"tía\" y poder celebrar otro año más a tu lado.\n\nHoy que llegas a tus 27 años, le pido a Dios que te bendiga en grande, que te cuide cada paso, que te regale salud, paz en tu corazón y que te cumpla hasta esos sueños que todavía guardas en silencio. Nunca dudes de lo valiosa que eres ni de todo lo que mereces, porque mereces cosas bonitas, gente que te cuide y momentos que te hagan sonreír con el alma.\n\nDisfruta tu día al máximo, ríete fuerte, déjate consentir y guarda este pequeño regalo para que cada vez que lo abras recuerdes lo mucho que te quiere tu sobrino.\n\n¡Feliz cumpleaños, tía! Que sean muchos años más celebrando tu vida. 💛",
  signature: "— Con todo mi cariño, tu sobrino Andrés 💛✨",
  primaryColor: "#e11d48",
  bgColor: "#fff1f2",
  effect: "festive",
  musicMode: "builtin",
  musicUrl: "",
  photos: [
    "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600",
    "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600",
    "https://images.unsplash.com/photo-1464349153735-7db50ed83c84?w=600"
  ],
  video: ""
};

let currentConfig = { ...DEFAULT_CONFIG };
let draftPhotos = [];
let lastSavedSignature = "";
let lastSavedUrl = "";

// Agregar opción combinada (Corazones, Rosas y Brillitos) al selector del panel admin
const effectSelectEl = document.getElementById("inp-effect");
if (effectSelectEl && !effectSelectEl.querySelector('option[value="festive"]')) {
  const opt = document.createElement("option");
  opt.value = "festive";
  opt.textContent = "❤️🌹✨ Corazones, Rosas y Brillitos";
  effectSelectEl.prepend(opt);
}

// ==========================================
// UTILIDADES MATEMÁTICAS PARA SCROLL REVERSIBLE
// ==========================================
const clamp = (val, min = 0, max = 1) => Math.min(Math.max(val, min), max);
const lerp = (a, b, t) => a + (b - a) * t;
const rangeProgress = (val, start, end) => clamp((val - start) / (end - start), 0, 1);

function getStageProgress(el) {
  const rect = el.getBoundingClientRect();
  const total = el.offsetHeight - window.innerHeight;
  if (total <= 0) return 0;
  return clamp(-rect.top / total, 0, 1);
}

// ==========================================
// SUBIDA A CLOUDINARY (Media + Guardado de Tarjeta JSON)
// ==========================================
async function uploadToCloud(file) {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    return { url: URL.createObjectURL(file), isLocalOnly: true };
  }
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`,
    { method: "POST", body: formData }
  );
  if (!response.ok) throw new Error("Error subiendo archivo");
  const data = await response.json();
  return { url: data.secure_url, isLocalOnly: false };
}

async function saveConfigToCloud(cfg) {
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const sig = JSON.stringify(cfg);

  // Si ya guardamos exactamente esta misma configuración, reutilizar el link
  if (sig === lastSavedSignature && lastSavedUrl) {
    return lastSavedUrl;
  }

  // Intentar guardar como archivo JSON en Cloudinary para generar un link súper corto
  if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET) {
    try {
      const jsonFile = new File([sig], "tarjeta.json", { type: "application/json" });
      const formData = new FormData();
      formData.append("file", jsonFile);
      formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/raw/upload`,
        { method: "POST", body: formData }
      );

      if (response.ok) {
        const data = await response.json();
        const prefix = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/raw/upload/`;
        const shortPath = data.secure_url.startsWith(prefix)
          ? data.secure_url.slice(prefix.length)
          : data.secure_url;

        const shortUrl = `${baseUrl}?c=${encodeURIComponent(shortPath)}`;
        lastSavedSignature = sig;
        lastSavedUrl = shortUrl;
        return shortUrl;
      }
    } catch (err) {
      console.warn("No se pudo guardar en Cloudinary raw, usando respaldo en URL:", err);
    }
  }

  // Respaldo automático si Cloudinary raw no responde
  const encoded = encodeConfig(cfg);
  const fallbackUrl = `${baseUrl}?d=${encoded}`;
  lastSavedSignature = sig;
  lastSavedUrl = fallbackUrl;
  return fallbackUrl;
}

// ==========================================
// CODIFICACIÓN SEGURA Y CARGA INICIAL
// ==========================================
function encodeConfig(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeConfig(str) {
  try {
    let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

async function loadInitialConfig() {
  const params = new URLSearchParams(window.location.search);
  const cloudParam = params.get("c");
  const dataParam = params.get("d");

  if (cloudParam) {
    try {
      const jsonUrl = cloudParam.startsWith("http")
        ? cloudParam
        : `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/raw/upload/${cloudParam}`;
      const res = await fetch(jsonUrl);
      if (res.ok) {
        const parsed = await res.json();
        if (parsed) {
          currentConfig = { ...DEFAULT_CONFIG, ...parsed };
          lastSavedSignature = JSON.stringify(currentConfig);
          lastSavedUrl = window.location.href;
          return;
        }
      }
    } catch (err) {
      console.warn("Error cargando tarjeta guardada:", err);
    }
  }

  if (dataParam) {
    const parsed = decodeConfig(dataParam);
    if (parsed) {
      currentConfig = { ...DEFAULT_CONFIG, ...parsed };
      lastSavedSignature = JSON.stringify(currentConfig);
      lastSavedUrl = window.location.href;
    }
  }
}

// ==========================================
// MOTOR DE MÚSICA
// ==========================================
const bgAudio = document.getElementById("bg-audio");
const musicBtn = document.getElementById("music-toggle");
let isPlayingMusic = false;
let audioCtx = null;
let melodyTimer = null;

const BIRTHDAY_NOTES = [
  [261.6, 0.35], [261.6, 0.25], [293.7, 0.55], [261.6, 0.55], [349.2, 0.55], [329.6, 1.0],
  [261.6, 0.35], [261.6, 0.25], [293.7, 0.55], [261.6, 0.55], [392.0, 0.55], [349.2, 1.0],
  [261.6, 0.35], [261.6, 0.25], [523.3, 0.55], [440.0, 0.55], [349.2, 0.55], [329.6, 0.55], [293.7, 0.9],
  [466.2, 0.35], [466.2, 0.25], [440.0, 0.55], [349.2, 0.55], [392.0, 0.55], [349.2, 1.1]
];

function playBuiltinMelody() {
  stopBuiltinMelody();
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();

  let index = 0;
  function nextNote() {
    if (!isPlayingMusic || currentConfig.musicMode !== "builtin") return;
    const [freq, dur] = BIRTHDAY_NOTES[index];
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.11, audioCtx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);

    index = (index + 1) % BIRTHDAY_NOTES.length;
    melodyTimer = setTimeout(nextNote, dur * 1000);
  }
  nextNote();
}

function stopBuiltinMelody() {
  if (melodyTimer) clearTimeout(melodyTimer);
  melodyTimer = null;
}

function startMusic() {
  if (currentConfig.musicMode === "none") {
    musicBtn.classList.add("hidden");
    return;
  }
  musicBtn.classList.remove("hidden");
  isPlayingMusic = true;
  musicBtn.textContent = "🎵";
  musicBtn.classList.add("playing");

  if (currentConfig.musicMode === "custom" && currentConfig.musicUrl) {
    stopBuiltinMelody();
    if (bgAudio.src !== currentConfig.musicUrl) bgAudio.src = currentConfig.musicUrl;
    bgAudio.play().catch(() => {});
  } else {
    bgAudio.pause();
    playBuiltinMelody();
  }
}

function stopMusic() {
  isPlayingMusic = false;
  musicBtn.textContent = "🔇";
  musicBtn.classList.remove("playing");
  bgAudio.pause();
  stopBuiltinMelody();
}

musicBtn.addEventListener("click", () => {
  if (isPlayingMusic) stopMusic();
  else startMusic();
});

// ==========================================
// RENDERIZADO DE LA HISTORIA, CARRUSEL Y CARTA
// ==========================================
const carousel = document.getElementById("collage-grid");
const dotsContainer = document.getElementById("carousel-dots");
const chaptersContainer = document.getElementById("story-chapters");
let carouselTicking = false;

function updateActiveCarouselCard() {
  carouselTicking = false;
  const cards = Array.from(carousel.querySelectorAll(".photo-card"));
  const dots = Array.from(dotsContainer.querySelectorAll(".dot"));
  if (!cards.length) return;

  const center = carousel.scrollLeft + carousel.clientWidth / 2;
  let closestIdx = 0;
  let minDist = Infinity;

  cards.forEach((card, i) => {
    const dist = Math.abs(center - (card.offsetLeft + card.offsetWidth / 2));
    if (dist < minDist) {
      minDist = dist;
      closestIdx = i;
    }
  });

  cards.forEach((c, i) => c.classList.toggle("is-active", i === closestIdx));
  dots.forEach((d, i) => d.classList.toggle("active", i === closestIdx));
}

carousel.addEventListener("scroll", () => {
  if (!carouselTicking) {
    requestAnimationFrame(updateActiveCarouselCard);
    carouselTicking = true;
  }
}, { passive: true });

document.getElementById("prev-photo").addEventListener("click", () => {
  carousel.scrollBy({ left: -280, behavior: "smooth" });
});
document.getElementById("next-photo").addEventListener("click", () => {
  carousel.scrollBy({ left: 280, behavior: "smooth" });
});

function renderCard(cfg) {
  document.documentElement.style.setProperty("--primary", cfg.primaryColor);
  document.documentElement.style.setProperty("--bg", cfg.bgColor);
  document.title = cfg.title || "¡Una historia especial!";

  document.getElementById("badge-occasion").textContent = cfg.badge;
  document.getElementById("card-title").textContent = cfg.title;
  document.getElementById("card-subtitle").textContent = cfg.subtitle;
  document.getElementById("card-message").textContent = cfg.message;
  document.getElementById("card-signature").textContent = cfg.signature;

  // Renderizar capítulos de la historia
  chaptersContainer.innerHTML = "";
  const chapters = cfg.chapters && cfg.chapters.length ? cfg.chapters : DEFAULT_CONFIG.chapters;
  chapters.forEach((ch, idx) => {
    const section = document.createElement("section");
    section.className = "story-stage chapter-stage";
    section.innerHTML = `
      <div class="sticky-viewport">
        <div class="chapter-card">
          <span class="chapter-kicker">Capítulo ${idx + 1}</span>
          <h2></h2>
          <p></p>
        </div>
      </div>
    `;
    section.querySelector("h2").textContent = ch.title;
    section.querySelector("p").textContent = ch.text;
    chaptersContainer.appendChild(section);
  });

  // Renderizar carrusel de fotos
  const collageSection = document.getElementById("collage-section");
  carousel.innerHTML = "";
  dotsContainer.innerHTML = "";

  const validPhotos = (cfg.photos || []).filter((p) => p && p.trim() !== "");
  if (validPhotos.length > 0) {
    collageSection.classList.remove("hidden");
    validPhotos.forEach((url, idx) => {
      const card = document.createElement("div");
      card.className = "photo-card";
      if (idx === 0) card.classList.add("is-active");

      const img = document.createElement("img");
      img.src = url.trim();
      img.alt = `Recuerdo ${idx + 1}`;
      img.loading = "lazy";
      img.decoding = "async";
      card.appendChild(img);

      card.addEventListener("click", () => {
        document.getElementById("lightbox-img").src = img.src;
        document.getElementById("lightbox").classList.remove("hidden");
      });
      carousel.appendChild(card);

      const dot = document.createElement("span");
      dot.className = idx === 0 ? "dot active" : "dot";
      dot.addEventListener("click", () => {
        card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
      dotsContainer.appendChild(dot);
    });
    setTimeout(updateActiveCarouselCard, 120);
  } else {
    collageSection.classList.add("hidden");
  }

  // Renderizar video
  const videoSection = document.getElementById("video-section");
  const videoContainer = document.getElementById("video-container");
  videoContainer.innerHTML = "";

  if (cfg.video && cfg.video.trim() !== "") {
    videoSection.classList.remove("hidden");
    const vidUrl = cfg.video.trim();
    const ytMatch = vidUrl.match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (ytMatch) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${ytMatch[1]}`;
      iframe.allowFullscreen = true;
      videoContainer.appendChild(iframe);
    } else {
      const video = document.createElement("video");
      video.src = vidUrl;
      video.controls = true;
      video.playsInline = true;
      videoContainer.appendChild(video);
    }
  } else {
    videoSection.classList.add("hidden");
  }

  startParticles(cfg.effect);
  updateScrollStory();
}

// ==========================================
// MOTOR SCROLLYTELLING (BAJAR AVANZA / SUBIR INVIERTE)
// ==========================================
const progressBar = document.getElementById("scroll-progress");
const heroStage = document.getElementById("hero-stage");
const heroBox = document.getElementById("hero-box");
const envelopeStage = document.getElementById("envelope-stage");
const envelopeWrapper = document.getElementById("envelope-wrapper");
const envelopeFlap = document.getElementById("envelope-flap");
const waxSeal = document.getElementById("wax-seal");
const letterSheet = document.getElementById("letter-sheet");
const letterActions = document.getElementById("letter-actions");
const envelopeHint = document.getElementById("envelope-hint");

let scrollTicking = false;
let letterOpenedBurstDone = false;

function updateScrollStory() {
  scrollTicking = false;

  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const globalProgress = docHeight > 0 ? clamp(scrollTop / docHeight) : 0;
  progressBar.style.transform = `scaleX(${globalProgress})`;

  // 1. PORTADA
  const heroP = getStageProgress(heroStage);
  const heroScale = lerp(1, 0.86, heroP);
  const heroY = lerp(0, -55, heroP);
  const heroOp = lerp(1, 0, rangeProgress(heroP, 0.25, 0.95));
  heroBox.style.transform = `translate3d(0, ${heroY}px, 0) scale(${heroScale})`;
  heroBox.style.opacity = heroOp;

  // 2. CAPÍTULOS
  document.querySelectorAll(".chapter-stage").forEach((stage) => {
    const p = getStageProgress(stage);
    const card = stage.querySelector(".chapter-card");
    const enter = rangeProgress(p, 0.0, 0.35);
    const exit = rangeProgress(p, 0.68, 1.0);

    const opacity = enter * (1 - exit);
    const translateY = lerp(55, 0, enter) + lerp(0, -55, exit);
    const scale = lerp(0.92, 1, enter) - lerp(0, 0.06, exit);

    card.style.opacity = opacity;
    card.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
  });

  // 3. SECCIONES DE MEDIOS
  document.querySelectorAll(".reveal-reversible:not(.hidden)").forEach((sec) => {
    const rect = sec.getBoundingClientRect();
    const inner = sec.querySelector(".media-inner");
    const enter = clamp((window.innerHeight - rect.top) / (window.innerHeight * 0.65), 0, 1);
    inner.style.opacity = enter;
    inner.style.transform = `translate3d(0, ${lerp(45, 0, enter)}px, 0) scale(${lerp(0.95, 1, enter)})`;
  });

  // 4. SOBRE 3D Y CARTA FINAL
  const envP = getStageProgress(envelopeStage);

  const lift = rangeProgress(envP, 0.0, 0.22);
  const flapOpen = rangeProgress(envP, 0.2, 0.48);
  const letterOut = rangeProgress(envP, 0.46, 0.82);
  const actionsIn = rangeProgress(envP, 0.8, 0.96);

  const envY = lerp(60, 0, lift) + lerp(0, 160, letterOut);
  const envScale = lerp(0.85, 1, lift) - lerp(0, 0.14, letterOut);
  const envOp = lerp(0.4, 1, lift) * lerp(1, 0.22, letterOut);
  envelopeWrapper.style.transform = `translate3d(0, ${envY}px, 0) scale(${envScale})`;
  envelopeWrapper.style.opacity = envOp;

  const flapAngle = lerp(0, 180, flapOpen);
  envelopeFlap.style.transform = `rotateX(${flapAngle}deg)`;
  envelopeFlap.style.zIndex = flapOpen > 0.5 ? 10 : 20;

  const sealFade = 1 - rangeProgress(envP, 0.18, 0.34);
  waxSeal.style.opacity = sealFade;
  waxSeal.style.transform = `translate(-50%, -50%) scale(${lerp(0.4, 1, sealFade)})`;

  const letterY = lerp(70, 0, letterOut);
  const letterScale = lerp(0.42, 1, letterOut);
  const letterOp = rangeProgress(envP, 0.44, 0.62);
  letterSheet.style.transform = `translate3d(0, ${letterY}px, 0) scale(${letterScale})`;
  letterSheet.style.opacity = letterOp;
  letterSheet.classList.toggle("is-readable", letterOut > 0.72);

  letterActions.style.opacity = actionsIn;

  if (envP < 0.22) {
    envelopeHint.textContent = "Sigue bajando para abrir tu carta 💌";
    envelopeHint.style.opacity = 1;
  } else if (envP < 0.55) {
    envelopeHint.textContent = "Abriendo el sobre... ✨";
    envelopeHint.style.opacity = 1;
  } else {
    envelopeHint.style.opacity = 1 - rangeProgress(envP, 0.55, 0.72);
  }

  if (envP > 0.8 && !letterOpenedBurstDone) {
    letterOpenedBurstDone = true;
    spawnBurst(viewW / 2, viewH * 0.28, viewW < 600 ? 20 : 32);
    if (navigator.vibrate) navigator.vibrate([30, 20, 40]);
  } else if (envP < 0.4) {
    letterOpenedBurstDone = false;
  }
}

window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    requestAnimationFrame(updateScrollStory);
    scrollTicking = true;
  }
}, { passive: true });

window.addEventListener("resize", () => {
  resizeCanvas();
  updateScrollStory();
});

// ==========================================
// MOTOR DE PARTÍCULAS (60 FPS CON SPRITES)
// ==========================================
const canvas = document.getElementById("particles-canvas");
const ctx = canvas.getContext("2d", { alpha: true });
let particles = [];
let burstParticles = [];
let animationId = null;
let currentEffect = "festive";
let viewW = window.innerWidth;
let viewH = window.innerHeight;

const emojiSprites = {};
function getEmojiSprite(emoji) {
  if (emojiSprites[emoji]) return emojiSprites[emoji];
  const off = document.createElement("canvas");
  off.width = 48;
  off.height = 48;
  const octx = off.getContext("2d");
  octx.font = "34px serif";
  octx.textAlign = "center";
  octx.textBaseline = "middle";
  octx.fillText(emoji, 24, 26);
  emojiSprites[emoji] = off;
  return off;
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  canvas.width = Math.floor(viewW * dpr);
  canvas.height = Math.floor(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();

const COLORS = ["#e11d48", "#f59e0b", "#10b981", "#3b82f6", "#ec4899", "#8b5cf6"];
const FESTIVE_EMOJIS = ["❤️", "🌹", "✨"];

function spawnBurst(x, y, amount = 10) {
  const maxAllowed = viewW < 600 ? 40 : 75;
  if (burstParticles.length > maxAllowed) return;
  for (let i = 0; i < amount; i++) {
    const angle = (Math.PI * 2 * i) / amount + Math.random() * 0.4;
    const speed = Math.random() * 4.5 + 2.2;
    burstParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.4,
      size: Math.random() * 12 + 16,
      life: 1,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      symbol: FESTIVE_EMOJIS[Math.floor(Math.random() * FESTIVE_EMOJIS.length)]
    });
  }
}

document.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".modal-content")) return;
  spawnBurst(e.clientX, e.clientY, viewW < 600 ? 6 : 9);
});

document.getElementById("btn-party-boom").addEventListener("click", (e) => {
  const rect = e.target.getBoundingClientRect();
  spawnBurst(rect.left + rect.width / 2, rect.top, viewW < 600 ? 22 : 34);
  if (navigator.vibrate) navigator.vibrate([35, 25, 50]);
});

function drawShape(type, size, color, symbol) {
  if (type === "festive") ctx.drawImage(getEmojiSprite(symbol || "✨"), -size / 2, -size / 2, size, size);
  else if (type === "hearts") ctx.drawImage(getEmojiSprite("❤️"), -size / 2, -size / 2, size, size);
  else if (type === "roses") ctx.drawImage(getEmojiSprite("🌹"), -size / 2, -size / 2, size, size);
  else if (type === "stars") ctx.drawImage(getEmojiSprite("✨"), -size / 2, -size / 2, size, size);
  else if (type === "circles") {
    ctx.beginPath();
    ctx.arc(0, 0, size / 2.6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.fillStyle = color;
    ctx.fillRect(-size / 3, -size / 6, size / 1.5, size / 3);
  }
}

function startParticles(type) {
  currentEffect = type;
  if (animationId) cancelAnimationFrame(animationId);

  const isMobile = viewW < 600;
  const count = type === "none" ? 0 : type === "confetti" ? (isMobile ? 28 : 50) : (isMobile ? 16 : 28);

  particles = Array.from({ length: count }, () => ({
    x: Math.random() * viewW,
    y: Math.random() * viewH - viewH,
    size: Math.random() * 12 + 16,
    speedY: Math.random() * 1.3 + 0.65,
    speedX: (Math.random() - 0.5) * 0.85,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.04,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    symbol: FESTIVE_EMOJIS[Math.floor(Math.random() * FESTIVE_EMOJIS.length)],
    opacity: Math.random() * 0.45 + 0.42
  }));

  function animate() {
    ctx.clearRect(0, 0, viewW, viewH);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotSpeed;
      if (p.y > viewH + 30) {
        p.y = -30;
        p.x = Math.random() * viewW;
      }
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      drawShape(currentEffect, p.size, p.color, p.symbol);
      ctx.restore();
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.12;
      b.life -= 0.024;
      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = b.life;
      ctx.translate(b.x, b.y);
      drawShape(currentEffect === "none" ? "festive" : currentEffect, b.size, b.color, b.symbol);
      ctx.restore();
    }

    animationId = requestAnimationFrame(animate);
  }
  animate();
}

// ==========================================
// FLUJO INICIAL Y COMPARTIR EN WHATSAPP
// ==========================================
const introScreen = document.getElementById("intro-screen");
const mainContent = document.getElementById("main-content");

document.getElementById("open-btn").addEventListener("click", () => {
  introScreen.classList.add("fade-out");
  setTimeout(() => {
    introScreen.classList.add("hidden");
    mainContent.classList.remove("hidden");
    window.scrollTo(0, 0);
    updateScrollStory();
    spawnBurst(viewW / 2, viewH / 3, 20);
    startMusic();
  }, 420);
});

document.getElementById("close-lightbox").addEventListener("click", () => {
  document.getElementById("lightbox").classList.add("hidden");
});
document.getElementById("lightbox").addEventListener("click", (e) => {
  if (e.target.id === "lightbox") e.target.classList.add("hidden");
});

document.getElementById("btn-wa-share").addEventListener("click", async () => {
  const shareUrl = await saveConfigToCloud(currentConfig);
  window.history.replaceState({}, "", shareUrl);

  const text = `Mira esta historia interactiva tan bonita que me hicieron 🥰💌: `;
  if (navigator.share) {
    try {
      await navigator.share({ title: currentConfig.title, text, url: shareUrl });
      return;
    } catch {}
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(text + shareUrl)}`, "_blank");
});

document.getElementById("btn-copy-public").addEventListener("click", async () => {
  const toast = document.getElementById("public-copy-msg");
  const shareUrl = await saveConfigToCloud(currentConfig);
  window.history.replaceState({}, "", shareUrl);

  try {
    await navigator.clipboard.writeText(shareUrl);
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 3500);
  } catch {
    alert("Copia el enlace desde la barra de arriba de tu navegador.");
  }
});

// ==========================================
// PANEL ADMINISTRADOR
// ==========================================
const adminModal = document.getElementById("admin-modal");
const feedbackBox = document.getElementById("share-feedback");
const uploadStatus = document.getElementById("upload-status");
const photosPreview = document.getElementById("admin-photos-preview");
const musicModeSelect = document.getElementById("inp-music-mode");
const customMusicRow = document.getElementById("custom-music-row");

musicModeSelect.addEventListener("change", () => {
  customMusicRow.classList.toggle("hidden", musicModeSelect.value !== "custom");
});

function renderAdminThumbnails() {
  photosPreview.innerHTML = "";
  draftPhotos.forEach((url, index) => {
    const item = document.createElement("div");
    item.className = "thumb-item";
    const img = document.createElement("img");
    img.src = url;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "thumb-remove";
    btn.textContent = "×";
    btn.addEventListener("click", () => {
      draftPhotos.splice(index, 1);
      renderAdminThumbnails();
    });
    item.appendChild(img);
    item.appendChild(btn);
    photosPreview.appendChild(item);
  });
}

document.getElementById("btn-pick-photos").addEventListener("click", () => {
  document.getElementById("inp-photo-file").click();
});
document.getElementById("inp-photo-file").addEventListener("change", async (e) => {
  const files = Array.from(e.target.files);
  if (!files.length) return;
  uploadStatus.textContent = `Subiendo ${files.length} foto(s)...`;
  let localWarn = false;
  for (const file of files) {
    try {
      const res = await uploadToCloud(file);
      draftPhotos.push(res.url);
      if (res.isLocalOnly) localWarn = true;
    } catch {
      alert(`Error subiendo ${file.name}.`);
    }
  }
  renderAdminThumbnails();
  uploadStatus.textContent = localWarn
    ? "⚠️ Vista previa local. Configura Cloudinary en app.js para compartirlas por link."
    : "✅ ¡Fotos listas para compartir!";
  e.target.value = "";
});

document.getElementById("btn-pick-video").addEventListener("click", () => {
  document.getElementById("inp-video-file").click();
});
document.getElementById("inp-video-file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  uploadStatus.textContent = "Subiendo video...";
  try {
    const res = await uploadToCloud(file);
    document.getElementById("inp-video").value = res.url;
    uploadStatus.textContent = res.isLocalOnly
      ? "⚠️ Video local. Configura Cloudinary para compartirlo."
      : "✅ ¡Video listo!";
  } catch {
    uploadStatus.textContent = "❌ Error subiendo video.";
  }
  e.target.value = "";
});

document.getElementById("btn-pick-music").addEventListener("click", () => {
  document.getElementById("inp-music-file").click();
});
document.getElementById("inp-music-file").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  uploadStatus.textContent = "Subiendo audio...";
  try {
    const res = await uploadToCloud(file);
    document.getElementById("inp-music-url").value = res.url;
    uploadStatus.textContent = res.isLocalOnly
      ? "⚠️ Audio local. Configura Cloudinary para que suene en otro celular."
      : "✅ ¡Canción lista!";
  } catch {
    uploadStatus.textContent = "❌ Error subiendo audio.";
  }
  e.target.value = "";
});

document.getElementById("admin-trigger").addEventListener("click", () => {
  const pin = prompt("Ingresa el PIN de administrador:");
  if (pin === ADMIN_PIN) {
    fillAdminForm(currentConfig);
    feedbackBox.classList.add("hidden");
    uploadStatus.textContent = "";
    adminModal.classList.remove("hidden");
  } else if (pin !== null) {
    alert("PIN incorrecto.");
  }
});

document.getElementById("close-admin").addEventListener("click", () => {
  adminModal.classList.add("hidden");
});

function chaptersToText(list) {
  return (list || []).map((c) => `${c.title} | ${c.text}`).join("\n");
}

function textToChapters(str) {
  return str
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return {
        title: (title || "").trim(),
        text: rest.join("|").trim()
      };
    });
}

function fillAdminForm(cfg) {
  document.getElementById("inp-badge").value = cfg.badge;
  document.getElementById("inp-title").value = cfg.title;
  document.getElementById("inp-subtitle").value = cfg.subtitle;
  document.getElementById("inp-chapters").value = chaptersToText(cfg.chapters);
  document.getElementById("inp-message").value = cfg.message;
  document.getElementById("inp-signature").value = cfg.signature;
  document.getElementById("inp-primary").value = cfg.primaryColor;
  document.getElementById("inp-bg").value = cfg.bgColor;
  document.getElementById("inp-effect").value = cfg.effect;
  document.getElementById("inp-music-mode").value = cfg.musicMode || "builtin";
  document.getElementById("inp-music-url").value = cfg.musicUrl || "";
  customMusicRow.classList.toggle("hidden", (cfg.musicMode || "builtin") !== "custom");
  document.getElementById("inp-video").value = cfg.video || "";
  draftPhotos = [...(cfg.photos || [])];
  renderAdminThumbnails();
}

function readAdminForm() {
  const parsedChapters = textToChapters(document.getElementById("inp-chapters").value);
  return {
    badge: document.getElementById("inp-badge").value.trim(),
    title: document.getElementById("inp-title").value.trim(),
    subtitle: document.getElementById("inp-subtitle").value.trim(),
    chapters: parsedChapters.length ? parsedChapters : DEFAULT_CONFIG.chapters,
    message: document.getElementById("inp-message").value.trim(),
    signature: document.getElementById("inp-signature").value.trim(),
    primaryColor: document.getElementById("inp-primary").value,
    bgColor: document.getElementById("inp-bg").value,
    effect: document.getElementById("inp-effect").value,
    musicMode: document.getElementById("inp-music-mode").value,
    musicUrl: document.getElementById("inp-music-url").value.trim(),
    photos: [...draftPhotos],
    video: document.getElementById("inp-video").value.trim()
  };
}

document.getElementById("admin-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  currentConfig = readAdminForm();
  renderCard(currentConfig);

  // Guardar y actualizar la URL de inmediato para que el botón de WhatsApp comparta esta versión
  const shareUrl = await saveConfigToCloud(currentConfig);
  window.history.replaceState({}, "", shareUrl);

  introScreen.classList.add("hidden");
  mainContent.classList.remove("hidden");
  adminModal.classList.add("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  stopMusic();
  startMusic();
});

document.getElementById("btn-share-link").addEventListener("click", async () => {
  currentConfig = readAdminForm();
  const hasBlob =
    currentConfig.photos.some((p) => p.startsWith("blob:")) ||
    currentConfig.video.startsWith("blob:") ||
    currentConfig.musicUrl.startsWith("blob:");

  if (hasBlob) {
    feedbackBox.textContent =
      "⚠️ Hay archivos en modo local. Configura Cloudinary en app.js para que se vean y suenen en el celular de tu tía.";
    feedbackBox.classList.remove("hidden");
    return;
  }

  feedbackBox.textContent = "⏳ Generando enlace corto...";
  feedbackBox.classList.remove("hidden");

  renderCard(currentConfig);
  const shareUrl = await saveConfigToCloud(currentConfig);
  window.history.replaceState({}, "", shareUrl);

  try {
    await navigator.clipboard.writeText(shareUrl);
    feedbackBox.textContent = "✅ ¡Enlace corto copiado! Mándalo por WhatsApp y abrirá exactamente con tus fotos, video y carta.";
  } catch {
    feedbackBox.textContent = `Copia este enlace: ${shareUrl}`;
  }
});

document.getElementById("btn-reset").addEventListener("click", () => {
  currentConfig = { ...DEFAULT_CONFIG };
  lastSavedSignature = "";
  lastSavedUrl = "";
  fillAdminForm(currentConfig);
  renderCard(currentConfig);
  window.history.replaceState({}, "", window.location.pathname);
  feedbackBox.textContent = "🔄 Restaurado a la versión original.";
  feedbackBox.classList.remove("hidden");
});

// Inicializar (espera a leer la tarjeta guardada si viene por ?c=... o ?d=...)
(async function initApp() {
  await loadInitialConfig();
  renderCard(currentConfig);
})();
