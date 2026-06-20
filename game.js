const canvas = document.querySelector("#board");
const ctx = canvas.getContext("2d");
const scoreEl = document.querySelector("#score");
const bestEl = document.querySelector("#best");
const speedEl = document.querySelector("#speed");
const overlay = document.querySelector("#overlay");
const messageEl = document.querySelector("#message");
const startButton = document.querySelector("#startButton");
const pauseButton = document.querySelector("#pauseButton");
const restartButton = document.querySelector("#restartButton");

const cellCount = 24;
const cellSize = canvas.width / cellCount;
const startingSnake = [
  { x: 11, y: 12 },
  { x: 10, y: 12 },
  { x: 9, y: 12 }
];

let snake;
let food;
let direction;
let nextDirection;
let score;
let best = Number(localStorage.getItem("snake-best") || 0);
let speedLevel;
let tickMs;
let timerId;
let running;
let paused;

bestEl.textContent = best;
resetGame();
draw();

function resetGame() {
  snake = startingSnake.map((segment) => ({ ...segment }));
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speedLevel = 1;
  tickMs = 140;
  running = false;
  paused = false;
  placeFood();
  updateHud();
  showOverlay("Натисніть старт або пробіл", "Старт");
}

function startGame() {
  if (running && !paused) return;
  running = true;
  paused = false;
  overlay.classList.add("hidden");
  pauseButton.textContent = "Пауза";
  clearInterval(timerId);
  timerId = setInterval(step, tickMs);
}

function togglePause() {
  if (!running) {
    startGame();
    return;
  }

  paused = !paused;
  pauseButton.textContent = paused ? "Продовжити" : "Пауза";
  overlay.classList.toggle("hidden", !paused);
  if (paused) {
    messageEl.textContent = "Пауза";
    startButton.textContent = "Продовжити";
    clearInterval(timerId);
  } else {
    startGame();
  }
}

function step() {
  direction = nextDirection;

  const head = snake[0];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y
  };

  if (hitsWall(nextHead) || hitsSnake(nextHead)) {
    endGame();
    return;
  }

  snake.unshift(nextHead);

  if (nextHead.x === food.x && nextHead.y === food.y) {
    score += 10;
    if (score > best) {
      best = score;
      localStorage.setItem("snake-best", String(best));
    }

    const newSpeed = 1 + Math.floor(score / 50);
    if (newSpeed !== speedLevel) {
      speedLevel = newSpeed;
      tickMs = Math.max(62, 140 - (speedLevel - 1) * 12);
      clearInterval(timerId);
      timerId = setInterval(step, tickMs);
    }

    placeFood();
  } else {
    snake.pop();
  }

  updateHud();
  draw();
}

function endGame() {
  clearInterval(timerId);
  running = false;
  paused = false;
  pauseButton.textContent = "Пауза";
  showOverlay(`Гру завершено. Рахунок: ${score}`, "Ще раз");
  draw();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * cellCount),
      y: Math.floor(Math.random() * cellCount)
    };
  } while (snake.some((segment) => segment.x === food.x && segment.y === food.y));
}

function setDirection(name) {
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const requested = directions[name];

  if (!requested) return;
  if (requested.x + direction.x === 0 && requested.y + direction.y === 0) return;
  nextDirection = requested;
}

function hitsWall(position) {
  return (
    position.x < 0 ||
    position.y < 0 ||
    position.x >= cellCount ||
    position.y >= cellCount
  );
}

function hitsSnake(position) {
  return snake.some((segment) => segment.x === position.x && segment.y === position.y);
}

function updateHud() {
  scoreEl.textContent = score;
  bestEl.textContent = best;
  speedEl.textContent = `${speedLevel}x`;
}

function showOverlay(message, buttonText) {
  messageEl.textContent = message;
  startButton.textContent = buttonText;
  overlay.classList.remove("hidden");
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBoard();
  drawFood();
  drawSnake();
}

function drawBoard() {
  ctx.fillStyle = "#101820";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < cellCount; y += 1) {
    for (let x = 0; x < cellCount; x += 1) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#17212b" : "#141d26";
      ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
    }
  }

  ctx.strokeStyle = "rgba(245, 247, 251, 0.06)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= cellCount; i += 1) {
    const offset = i * cellSize + 0.5;
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, offset);
    ctx.lineTo(canvas.width, offset);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    const x = segment.x * cellSize;
    const y = segment.y * cellSize;
    const inset = index === 0 ? 2 : 3;

    ctx.fillStyle = index === 0 ? "#63d471" : "#35b766";
    roundedRect(x + inset, y + inset, cellSize - inset * 2, cellSize - inset * 2, 7);
    ctx.fill();

    if (index === 0) {
      drawEyes(segment);
    }
  });
}

function drawEyes(head) {
  const centerX = head.x * cellSize + cellSize / 2;
  const centerY = head.y * cellSize + cellSize / 2;
  const eyeOffsetX = direction.y === 0 ? direction.x * 4 : 5;
  const eyeOffsetY = direction.x === 0 ? direction.y * 4 : 5;

  ctx.fillStyle = "#101318";
  ctx.beginPath();
  ctx.arc(centerX + eyeOffsetX - direction.y * 5, centerY + eyeOffsetY - direction.x * 5, 2.7, 0, Math.PI * 2);
  ctx.arc(centerX + eyeOffsetX + direction.y * 5, centerY + eyeOffsetY + direction.x * 5, 2.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawFood() {
  const centerX = food.x * cellSize + cellSize / 2;
  const centerY = food.y * cellSize + cellSize / 2;

  ctx.fillStyle = "#ff5b5b";
  ctx.beginPath();
  ctx.arc(centerX, centerY + 1, cellSize * 0.34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffc857";
  ctx.beginPath();
  ctx.arc(centerX - 4, centerY - 5, cellSize * 0.1, 0, Math.PI * 2);
  ctx.fill();
}

function roundedRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

document.addEventListener("keydown", (event) => {
  const keys = {
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right"
  };

  if (keys[event.code]) {
    event.preventDefault();
    setDirection(keys[event.code]);
    if (!running) startGame();
  }

  if (event.code === "Space") {
    event.preventDefault();
    togglePause();
  }
});

document.querySelectorAll("[data-dir]").forEach((button) => {
  button.addEventListener("click", () => {
    setDirection(button.dataset.dir);
    if (!running) startGame();
  });
});

startButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", togglePause);
restartButton.addEventListener("click", () => {
  clearInterval(timerId);
  resetGame();
  draw();
  startGame();
});
