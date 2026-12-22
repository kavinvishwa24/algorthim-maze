const menuScreen = document.getElementById("menu-screen");
const instructionsModal = document.getElementById("instructions-modal");
const exitScreen = document.getElementById("exit-screen");
const gameScreen = document.getElementById("game-screen");

const startBtn = document.getElementById("start-btn");
const instructionsBtn = document.getElementById("instructions-btn");
const exitBtn = document.getElementById("exit-btn");
const closeInstructionsBtn = document.getElementById("close-instructions-btn");
const returnMenuBtn = document.getElementById("return-menu-btn");
const backBtn = document.getElementById("back-btn");

const mazeGrid = document.getElementById("maze-grid");
const programQueueEl = document.getElementById("program-queue");
const statusMsg = document.getElementById("status-msg");
const runBtn = document.getElementById("run-btn");
const resetBtn = document.getElementById("reset-btn");
const clearBtn = document.getElementById("clear-btn");

function showScreen(target) {
  [menuScreen, instructionsModal, exitScreen, gameScreen].forEach((el) => {
    el.classList.toggle("hidden", el !== target);
  });
}

// 0 = path, 1 = wall, 2 = goal, 3 = obstacle
const MAZE = [
  [0, 0, 1, 0, 0],
  [1, 0, 3, 0, 1],
  [0, 0, 0, 0, 0],
  [0, 1, 3, 1, 0],
  [0, 0, 0, 1, 2],
];

// Directions: 0 = N, 1 = E, 2 = S, 3 = W
const DIRS = [
  { dr: -1, dc: 0, angle: 0 },
  { dr: 0, dc: 1, angle: 90 },
  { dr: 1, dc: 0, angle: 180 },
  { dr: 0, dc: -1, angle: 270 },
];

const CMD_LABELS = {
  FORWARD: "Move Forward",
  LEFT: "Turn Left",
  RIGHT: "Turn Right",
};

let player = { r: 0, c: 0, dir: 1 };
let queue = [];
let running = false;

function renderMaze() {
  mazeGrid.innerHTML = "";
  for (let r = 0; r < MAZE.length; r++) {
    for (let c = 0; c < MAZE[r].length; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      if (MAZE[r][c] === 1) cell.classList.add("wall");
      if (MAZE[r][c] === 3) {
        cell.classList.add("obstacle");
        cell.textContent = "▲";
        cell.setAttribute("aria-label", "Obstacle");
      }
      if (MAZE[r][c] === 2) {
        cell.classList.add("goal");
        cell.textContent = "★";
      }
      if (player.r === r && player.c === c) {
        cell.classList.add("player");
        const sprite = document.createElement("div");
        sprite.className = running ? "player-sprite walking" : "player-sprite";
        sprite.style.transform = `rotate(${DIRS[player.dir].angle}deg)`;
        sprite.setAttribute("aria-label", "Player character");
        cell.appendChild(sprite);
      }
      mazeGrid.appendChild(cell);
    }
  }
}

function renderQueue() {
  programQueueEl.innerHTML = "";
  queue.forEach((cmd) => {
    const li = document.createElement("li");
    li.textContent = CMD_LABELS[cmd];
    programQueueEl.appendChild(li);
  });
}

function setStatus(text, type = "") {
  statusMsg.textContent = text;
  statusMsg.className = `status-msg ${type}`.trim();
}

function resetPlayer() {
  player = { r: 0, c: 0, dir: 1 };
  renderMaze();
  setStatus("Add algorithmic steps, then press Run.");
}

async function runAlgorithm() {
  if (running || queue.length === 0) return;
  running = true;
  runBtn.disabled = true;
  player = { r: 0, c: 0, dir: 1 };
  renderMaze();
  setStatus("Running algorithm...");

  for (const cmd of queue) {
    await new Promise((res) => setTimeout(res, 320));
    if (cmd === "LEFT") {
      player.dir = (player.dir + 3) % 4;
    } else if (cmd === "RIGHT") {
      player.dir = (player.dir + 1) % 4;
    } else if (cmd === "FORWARD") {
      const nr = player.r + DIRS[player.dir].dr;
      const nc = player.c + DIRS[player.dir].dc;
      if (
        nr < 0 ||
        nr >= MAZE.length ||
        nc < 0 ||
        nc >= MAZE[0].length ||
        MAZE[nr][nc] === 1 ||
        MAZE[nr][nc] === 3
      ) {
        const hitObstacle =
          nr >= 0 &&
          nr < MAZE.length &&
          nc >= 0 &&
          nc < MAZE[0].length &&
          MAZE[nr][nc] === 3;
        renderMaze();
        setStatus(
          hitObstacle
            ? "Blocked by an obstacle! Adjust your steps and try again."
            : "Blocked by a wall! Adjust your steps and try again.",
          "error"
        );
        running = false;
        runBtn.disabled = false;
        return;
      }
      player.r = nr;
      player.c = nc;
    }
    renderMaze();

    if (MAZE[player.r][player.c] === 2) {
      setStatus("Goal reached! Algorithm succeeded.", "win");
      running = false;
      runBtn.disabled = false;
      return;
    }
  }

  setStatus("Program finished before reaching the goal. Add more steps!", "error");
  running = false;
  runBtn.disabled = false;
}

startBtn.addEventListener("click", () => {
  showScreen(gameScreen);
  resetPlayer();
});

instructionsBtn.addEventListener("click", () => showScreen(instructionsModal));
closeInstructionsBtn.addEventListener("click", () => showScreen(menuScreen));
exitBtn.addEventListener("click", () => showScreen(exitScreen));
returnMenuBtn.addEventListener("click", () => showScreen(menuScreen));
backBtn.addEventListener("click", () => showScreen(menuScreen));

document.querySelectorAll(".btn-cmd").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (running) return;
    queue.push(btn.dataset.cmd);
    renderQueue();
  });
});

clearBtn.addEventListener("click", () => {
  if (running) return;
  queue = [];
  renderQueue();
});

resetBtn.addEventListener("click", () => {
  if (running) return;
  resetPlayer();
});

runBtn.addEventListener("click", runAlgorithm);

renderMaze();
renderQueue();
