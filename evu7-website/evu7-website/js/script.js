/* =========================================================
   CONFIG — Modifie simplement tes liens & infos ici
   ========================================================= */
const CONFIG = {
  name: "evu7",
  jpName: "アイコン",
  discordTag: ".evu7",
  customStatus: "!evu",
  guildTag: "XIII",
  bio: "Even when facing a thousand enemies, a samurai never bows his head. He would rather die standing than live on his knees.",
  socials: {
    github: {
      label: "@evu7",
      url: "https://github.com/evu7" // <-- Remplace par ton lien GitHub
    },
    discord: {
      tag: ".evu7",
      // Optionnel : mets ton lien de profil ou serveur (ex: "https://discord.com/users/TON_ID")
      // Laisse vide "" pour uniquement copier le pseudo au clic.
      url: ""
    }
  },
  music: {
    fileUrl: "emp1re.mp3",
    volume: 0.6
  },
  skipBootPopup: false // Mets true si tu veux arriver directement sur le profil
};

/* =========================================================
   8-BIT RETRO SFX (Web Audio API — aucun fichier externe)
   ========================================================= */
let sfxEnabled = true;
let audioCtx = null;

function playTone(freq, duration = 0.05, type = "square", volume = 0.03) {
  if (!sfxEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Ignore autoplay errors
  }
}

const sfx = {
  click: () => playTone(660, 0.04, "square", 0.028),
  hover: () => playTone(420, 0.02, "square", 0.012),
  ok: () => {
    playTone(520, 0.05, "square", 0.03);
    setTimeout(() => playTone(780, 0.08, "square", 0.03), 55);
  },
  err: () => {
    playTone(220, 0.08, "sawtooth", 0.03);
    setTimeout(() => playTone(165, 0.1, "sawtooth", 0.03), 70);
  }
};

/* =========================================================
   DOM ELEMENTS
   ========================================================= */
const bootOverlay = document.getElementById("boot-overlay");
const retroDialog = document.getElementById("retro-dialog");
const bootLog = document.getElementById("boot-log");
const bootOkBtn = document.getElementById("boot-ok-btn");
const bootCloseBtn = document.getElementById("boot-close-btn");

const stage = document.getElementById("stage");
const cmdWindow = document.getElementById("cmd-window");
const btnMinimize = document.getElementById("btn-minimize");
const btnMaximize = document.getElementById("btn-maximize");
const btnClose = document.getElementById("btn-close");

const avatarToggle = document.getElementById("avatar-toggle");
const avatarImg = document.getElementById("avatar-img");
const copyHandleBtn = document.getElementById("copy-handle-btn");
const bioBox = document.getElementById("bio-box");
const bioText = document.getElementById("bio-text");
const bioEnd = document.getElementById("bio-end");

const linkGithub = document.getElementById("link-github");
const subGithub = document.getElementById("sub-github");
const linkDiscord = document.getElementById("link-discord");
const subDiscord = document.getElementById("sub-discord");
const discordArrow = document.getElementById("discord-arrow");
const siteMusic = document.getElementById("site-music");
const musicToggle = document.getElementById("music-toggle");

const terminalOutput = document.getElementById("terminal-output");
const terminalForm = document.getElementById("terminal-form");
const terminalInput = document.getElementById("terminal-input");
const quickCmds = document.querySelectorAll(".chip");

const toggleSfxBtn = document.getElementById("toggle-sfx");
const toggleCrtBtn = document.getElementById("toggle-crt");
const liveClock = document.getElementById("live-clock");
const toast = document.getElementById("toast");

/* =========================================================
   INIT CONFIG VALUES
   ========================================================= */
function applyConfig() {
  linkGithub.href = CONFIG.socials.github.url;
  subGithub.textContent = CONFIG.socials.github.label;

  subDiscord.textContent = CONFIG.socials.discord.tag;
  document.getElementById("handle-text").textContent = CONFIG.discordTag;
  siteMusic.src = CONFIG.music.fileUrl;
  siteMusic.volume = CONFIG.music.volume;
}

async function playSiteMusic() {
  try {
    await siteMusic.play();
    musicToggle.textContent = "[−] COUPER LA MUSIQUE";
  } catch {
    musicToggle.textContent = "[+] LANCER LA MUSIQUE";
  }
}

musicToggle.addEventListener("click", () => {
  sfx.click();
  if (siteMusic.paused) {
    playSiteMusic();
  } else {
    siteMusic.pause();
    musicToggle.textContent = "[+] LANCER LA MUSIQUE";
  }
});

/* =========================================================
   TOAST & CLIPBOARD
   ========================================================= */
let toastTimer = null;
function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2000);
}

async function copyDiscord(alsoOpen = false) {
  const tag = CONFIG.socials.discord.tag;
  try {
    await navigator.clipboard.writeText(tag);
  } catch {
    const tmp = document.createElement("textarea");
    tmp.value = tag;
    tmp.style.position = "fixed";
    tmp.style.opacity = "0";
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand("copy");
    document.body.removeChild(tmp);
  }
  sfx.ok();
  showToast(`[OK] ${tag} copié`);
  discordArrow.textContent = "[OK]";
  setTimeout(() => { discordArrow.textContent = "[CP]"; }, 1400);
  printLine(`[OK] Pseudo Discord copié : ${tag}`, "t-bright");

  if (alsoOpen && CONFIG.socials.discord.url) {
    window.open(CONFIG.socials.discord.url, "_blank", "noopener,noreferrer");
  }
}

/* =========================================================
   BIO TYPEWRITER
   ========================================================= */
let bioTimer = null;
let bioDone = false;

function startBioTypewriter() {
  if (bioDone) return;
  const full = CONFIG.bio;
  let i = 0;
  bioText.textContent = "";
  bioEnd.classList.add("hidden");

  bioTimer = setInterval(() => {
    bioText.textContent += full.charAt(i);
    i++;
    if (i >= full.length) {
      finishBioTypewriter();
    }
  }, 18);
}

function finishBioTypewriter() {
  clearInterval(bioTimer);
  bioText.textContent = CONFIG.bio;
  bioEnd.classList.remove("hidden");
  bioDone = true;
}

bioBox.addEventListener("click", () => {
  if (!bioDone) {
    sfx.click();
    finishBioTypewriter();
  }
});

/* =========================================================
   BOOT SEQUENCE
   ========================================================= */
let hasBooted = false;

function enterSite() {
  sfx.ok();
  playSiteMusic();
  if (hasBooted) {
    bootOverlay.classList.add("hidden");
    stage.classList.remove("hidden");
    return;
  }

  retroDialog.classList.add("hidden");
  bootLog.classList.remove("hidden");
  bootLog.textContent = "";

  const lines = [
    "EVU7_BIOS (C) 2026 XIII CORP.",
    "CHECKING MEMORY... 65536K OK",
    "MOUNTING C:\\USERS\\EVU7 ... OK",
    "LOADING アイコン [banner.gif] ... OK",
    "EXEC PROFILE.EXE"
  ];

  lines.forEach((line, idx) => {
    setTimeout(() => {
      bootLog.textContent += line + "\n";
      playTone(300 + idx * 80, 0.03, "square", 0.015);
    }, idx * 95);
  });

  setTimeout(() => {
    hasBooted = true;
    bootOverlay.classList.add("hidden");
    bootLog.classList.add("hidden");
    retroDialog.classList.remove("hidden");
    stage.classList.remove("hidden");
    startBioTypewriter();
  }, lines.length * 95 + 160);
}

bootOkBtn.addEventListener("click", enterSite);
bootCloseBtn.addEventListener("click", enterSite);

document.addEventListener("keydown", (e) => {
  if (!bootOverlay.classList.contains("hidden") && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    enterSite();
  }
});

/* =========================================================
   WINDOW & AVATAR CONTROLS
   ========================================================= */
btnMinimize.addEventListener("click", () => {
  sfx.click();
  cmdWindow.classList.toggle("is-minimized");
});

btnMaximize.addEventListener("click", () => {
  sfx.click();
  cmdWindow.classList.remove("is-minimized");
  cmdWindow.classList.toggle("is-maximized");
});

btnClose.addEventListener("click", () => {
  sfx.err();
  stage.classList.add("hidden");
  retroDialog.classList.remove("hidden");
  bootLog.classList.add("hidden");
  bootOverlay.classList.remove("hidden");
  bootOkBtn.focus();
});

let isPixelAvatar = true;
function toggleAvatarMode() {
  isPixelAvatar = !isPixelAvatar;
  avatarImg.src = isPixelAvatar ? "assets/avatar.png" : "assets/avatar-hd.png";
  avatarImg.classList.toggle("is-pixel", isPixelAvatar);
  sfx.click();
  showToast(isPixelAvatar ? "AVATAR: PIXEL" : "AVATAR: HD");
}
avatarToggle.addEventListener("click", toggleAvatarMode);

copyHandleBtn.addEventListener("click", () => copyDiscord(false));
linkDiscord.addEventListener("click", () => copyDiscord(true));

document.querySelectorAll(".social-card, .chip").forEach((el) => {
  el.addEventListener("mouseenter", () => sfx.hover());
});

toggleSfxBtn.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  toggleSfxBtn.textContent = sfxEnabled ? "SFX: ON" : "SFX: OFF";
  if (sfxEnabled) sfx.click();
});

toggleCrtBtn.addEventListener("click", () => {
  const on = document.body.classList.toggle("crt-enabled");
  toggleCrtBtn.textContent = on ? "CRT: ON" : "CRT: OFF";
  sfx.click();
});

/* =========================================================
   INTERACTIVE MINI CMD TERMINAL
   ========================================================= */
const cmdHistory = [];
let historyIdx = -1;

const AVAILABLE_CMDS = [
  "help", "whoami", "bio", "socials", "discord",
  "neofetch", "pixel", "crt", "popup", "clear", "cls"
];

function printLine(text, className = "") {
  const div = document.createElement("div");
  div.className = `t-line ${className}`.trim();
  div.textContent = text;
  terminalOutput.appendChild(div);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function printLink(label, url) {
  const div = document.createElement("div");
  div.className = "t-line";
  div.append(document.createTextNode(`  ${label} -> `));
  const link = document.createElement("a");
  link.className = "t-link";
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = url;
  div.appendChild(link);
  terminalOutput.appendChild(div);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function runCommand(raw) {
  const cmd = raw.trim();
  if (!cmd) return;

  cmdHistory.unshift(cmd);
  historyIdx = -1;
  printLine(`C:\\evu7> ${cmd}`, "t-muted");

  const key = cmd.toLowerCase().split(/\s+/)[0];

  switch (key) {
    case "help":
      printLine("Commandes disponibles :", "t-bright");
      printLine("  whoami    - Identité du profil");
      printLine("  bio       - Afficher la citation");
      printLine("  socials   - Liens GitHub et Discord");
      printLine("  discord   - Copier le pseudo Discord (.evu7)");
      printLine("  neofetch  - Infos système evu7_OS");
      printLine("  pixel     - Basculer l'avatar pixel / HD");
      printLine("  crt       - Activer / couper l'effet scanline");
      printLine("  popup     - Réafficher le message système");
      printLine("  clear     - Nettoyer le terminal");
      sfx.click();
      break;

    case "whoami":
      printLine(`${CONFIG.name} (${CONFIG.jpName}) — ${CONFIG.discordTag} • 友 [${CONFIG.guildTag}]`, "t-bright");
      printLine(`STATUS: Do Not Disturb (${CONFIG.customStatus})`, "t-muted");
      sfx.click();
      break;

    case "bio":
      printLine(`"${CONFIG.bio}" — 愛`);
      sfx.click();
      break;

    case "socials":
      printLink("GITHUB", CONFIG.socials.github.url);
      printLine(`  DISCORD -> ${CONFIG.socials.discord.tag} (tape 'discord' pour copier)`);
      sfx.click();
      break;

    case "discord":
      copyDiscord(false);
      break;

    case "neofetch": {
      const pre = document.createElement("pre");
      pre.className = "t-pre";
      pre.textContent = [
        "   /\\      USER   : evu7 (アイコン)",
        "  /  \\     TAG    : .evu7 • 友",
        " / /\\ \\    GUILD  : XIII",
        "/ ____ \\   OS     : evu7_OS v0.7",
        "/_/  \\_\\   SHELL  : cmd.exe (pixel)",
        " [ XIII ]  STATUS : DND (!evu)"
      ].join("\n");
      terminalOutput.appendChild(pre);
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
      sfx.ok();
      break;
    }

    case "pixel":
      toggleAvatarMode();
      printLine(`Mode avatar -> ${isPixelAvatar ? "PIXEL ART" : "HD"}`);
      break;

    case "crt": {
      const on = document.body.classList.toggle("crt-enabled");
      toggleCrtBtn.textContent = on ? "CRT: ON" : "CRT: OFF";
      printLine(`Effet CRT -> ${on ? "ON" : "OFF"}`);
      sfx.click();
      break;
    }

    case "popup":
      btnClose.click();
      break;

    case "clear":
    case "cls":
      terminalOutput.replaceChildren();
      sfx.click();
      break;

    default:
      printLine(`'${key}' n'est pas reconnu. Tape 'help' pour la liste.`, "t-err");
      sfx.err();
  }
}

terminalForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = terminalInput.value;
  terminalInput.value = "";
  runCommand(val);
});

terminalInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") {
    e.preventDefault();
    if (historyIdx + 1 < cmdHistory.length) {
      historyIdx++;
      terminalInput.value = cmdHistory[historyIdx];
    }
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    if (historyIdx > 0) {
      historyIdx--;
      terminalInput.value = cmdHistory[historyIdx];
    } else {
      historyIdx = -1;
      terminalInput.value = "";
    }
  } else if (e.key === "Tab") {
    e.preventDefault();
    const val = terminalInput.value.trim().toLowerCase();
    if (!val) return;
    const match = AVAILABLE_CMDS.find((c) => c.startsWith(val));
    if (match) terminalInput.value = match;
  }
});

quickCmds.forEach((btn) => {
  btn.addEventListener("click", () => {
    runCommand(btn.dataset.cmd);
    terminalInput.focus();
  });
});

/* =========================================================
   LIVE CLOCK
   ========================================================= */
function updateClock() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  liveClock.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}
updateClock();
setInterval(updateClock, 1000);

/* =========================================================
   SUBTLE MONOCHROME PIXEL / KATAKANA RAIN
   ========================================================= */
function initBackgroundCanvas() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  const chars = "01アイウエオカキクケコevu7XIII友愛";
  const fontSize = 14;
  let columns = 0;
  let drops = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Math.floor(canvas.width / fontSize);
    drops = Array.from({ length: columns }, () => Math.random() * -50);
  }

  resize();
  window.addEventListener("resize", resize);

  setInterval(() => {
    ctx.fillStyle = "rgba(5, 5, 5, 0.14)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#d8d8d8";
    ctx.font = `${fontSize}px monospace`;

    for (let i = 0; i < drops.length; i++) {
      if (Math.random() > 0.65) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
      }
      if (drops[i] * fontSize > canvas.height && Math.random() > 0.985) {
        drops[i] = 0;
      }
      drops[i] += 0.55;
    }
  }, 80);
}

/* =========================================================
   BOOT
   ========================================================= */
applyConfig();
initBackgroundCanvas();

if (CONFIG.skipBootPopup) {
  hasBooted = true;
  bootOverlay.classList.add("hidden");
  stage.classList.remove("hidden");
  startBioTypewriter();
}
