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
  UP: "Move Up",
  DOWN: "Move Down",
  LEFT: "Move Left",
  RIGHT: "Move Right",
};

const CMD_TO_DIR = {
  UP: 0,
  RIGHT: 1,
  DOWN: 2,
  LEFT: 3,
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
  queue.forEach((cmd, idx) => {
    const li = document.createElement("li");

    const label = document.createElement("span");
    label.textContent = CMD_LABELS[cmd];

    const actions = document.createElement("span");
    actions.className = "queue-item-actions";

    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "btn-mini";
    upBtn.textContent = "↑";
    upBtn.title = "Move step up";
    upBtn.disabled = idx === 0;
    upBtn.addEventListener("click", () => {
      if (running || idx === 0) return;
      [queue[idx - 1], queue[idx]] = [queue[idx], queue[idx - 1]];
      renderQueue();
    });

    const downBtn = document.createElement("button");
    downBtn.type = "button";
    downBtn.className = "btn-mini";
    downBtn.textContent = "↓";
    downBtn.title = "Move step down";
    downBtn.disabled = idx === queue.length - 1;
    downBtn.addEventListener("click", () => {
      if (running || idx === queue.length - 1) return;
      [queue[idx], queue[idx + 1]] = [queue[idx + 1], queue[idx]];
      renderQueue();
    });

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-mini";
    removeBtn.textContent = "×";
    removeBtn.title = "Remove step";
    removeBtn.addEventListener("click", () => {
      if (running) return;
      queue.splice(idx, 1);
      renderQueue();
    });

    actions.append(upBtn, downBtn, removeBtn);
    li.append(label, actions);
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
    const dirIndex = CMD_TO_DIR[cmd];
    if (dirIndex !== undefined) {
      player.dir = dirIndex;
      const nr = player.r + DIRS[dirIndex].dr;
      const nc = player.c + DIRS[dirIndex].dc;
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
