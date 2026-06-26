const EMOJIS = ["🌙", "⭐", "🪐", "☀️", "🌌", "☄️", "🚀", "🌠"];

let cards = [], flipped = [], matched = 0, moves = 0, locked = false;
let timerID = null, seconds = 0;

// Buat bintang di canvas background
function drawStars(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  for (let i = 0; i < 150; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const r = Math.random() * 1.5;
    const opacity = Math.random() * 0.7 + 0.1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${opacity})`;
    ctx.fill();
  }
}

drawStars("stars");
drawStars("stars2");

// Navigasi halaman
const pageLanding = document.getElementById("page-landing");
const pageGame = document.getElementById("page-game");

document.getElementById("btn-main-play").addEventListener("click", () => {
  pageLanding.style.display = "none";
  pageGame.style.display = "block";
  initGame();
});

document.getElementById("btn-lobby").addEventListener("click", (e) => {
  e.preventDefault();
  pageLanding.style.display = "none";
  pageGame.style.display = "block";
  initGame();
});

document.getElementById("btn-back").addEventListener("click", () => {
  pageGame.style.display = "none";
  pageLanding.style.display = "block";
  stopTimer();
});

// Preview kartu di landing
const PREVIEW_EMOJIS = ["🌙", "⭐", "🚀", "🪐"];
document.querySelectorAll(".preview-card").forEach((card, i) => {
  card.addEventListener("click", () => {
    if (card.classList.contains("show")) {
      card.classList.remove("show");
      card.textContent = "";
    } else {
      card.classList.add("show");
      card.textContent = PREVIEW_EMOJIS[i];
    }
  });
});

// Utilitas
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtTime(s) {
  return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
}

// Timer
function startTimer() {
  clearInterval(timerID);
  seconds = 0;
  document.getElementById("time-val").textContent = "0:00";
  timerID = setInterval(() => {
    seconds++;
    document.getElementById("time-val").textContent = fmtTime(seconds);
  }, 1000);
}

function stopTimer() { clearInterval(timerID); }

function updateScore() {
  document.getElementById("moves-val").textContent = moves;
  document.getElementById("pairs-val").textContent = matched + " / " + EMOJIS.length;
}

function setMsg(text) {
  document.getElementById("msg").textContent = text;
}

// Init game
function initGame() {
  const board = document.getElementById("board");
  const banner = document.getElementById("win-banner");
  board.style.display = "grid";
  banner.style.display = "none";
  board.innerHTML = "";
  cards = []; flipped = []; matched = 0; moves = 0; locked = false;
  updateScore();
  setMsg("Flip two cards to find a match!");

  shuffle([...EMOJIS, ...EMOJIS]).forEach((emoji) => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.emoji = emoji;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back"></div>
        <div class="card-face card-front">${emoji}</div>
      </div>`;
    card.addEventListener("click", () => onCardClick(card));
    board.appendChild(card);
    cards.push(card);
  });

  stopTimer();
  startTimer();
}

function onCardClick(card) {
  if (locked || card.classList.contains("flipped") || card.classList.contains("matched")) return;
  card.classList.add("flipped");
  flipped.push(card);
  if (flipped.length === 2) checkMatch();
}

function checkMatch() {
  locked = true;
  moves++;
  const [a, b] = flipped;
  if (a.dataset.emoji === b.dataset.emoji) {
    a.classList.add("matched");
    b.classList.add("matched");
    matched++;
    updateScore();
    setMsg("Cocok! Terus semangat 🙌");
    flipped = []; locked = false;
    if (matched === EMOJIS.length) setTimeout(showWin, 400);
  } else {
    setMsg("Belum cocok, coba lagi.");
    setTimeout(() => {
      a.classList.remove("flipped");
      b.classList.remove("flipped");
      flipped = []; locked = false;
      updateScore();
      setMsg("Flip two cards to find a match!");
    }, 900);
  }
  updateScore();
}

function showWin() {
  stopTimer();
  document.getElementById("board").style.display = "none";
  document.getElementById("win-banner").style.display = "block";
  document.getElementById("win-sub").textContent = moves + " moves · " + fmtTime(seconds);
}

document.getElementById("restart").addEventListener("click", initGame);
document.getElementById("play-again").addEventListener("click", initGame);