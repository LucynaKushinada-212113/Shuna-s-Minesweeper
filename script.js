const COLS = 20;
const ROWS = 10;
const MINES = 35; // Updated to 35

const gridElement = document.getElementById('Grid');
const resetBtn = document.getElementById('ResetBtn');
const bombCounter = document.getElementById('BombCounter');
const timerElement = document.getElementById('Timer');
const assistBtn = document.getElementById('AssistBtn');
const logicLog = document.getElementById('LogicLog');

let grid = [];
let isGameOver = false;
let isFirstClick = true;
let mineLocations = [];
let flags = 0;
let revealedCount = 0;
let timerInterval;
let startTime;

// Init
function initGame() {
    isGameOver = false;
    isFirstClick = true;
    grid = [];
    mineLocations = [];
    flags = 0;
    revealedCount = 0;
    clearInterval(timerInterval);
    timerElement.textContent = '⏱️ 000';
    bombCounter.textContent = `💣 ${MINES}`;
    resetBtn.textContent = '🙂';
    gridElement.innerHTML = '';

    // Clear logic log if exists
    if (logicLog) {
        logicLog.innerHTML = '<p class="placeholder">ここにアシストの理由が表示されます。</p>';
    }

    // Create Grid
    for (let y = 0; y < ROWS; y++) {
        let row = [];
        for (let x = 0; x < COLS; x++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.x = x;
            cell.dataset.y = y;

            // Events
            cell.addEventListener('click', () => handleClick(x, y));
            cell.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                handleRightClick(x, y);
            });

            gridElement.appendChild(cell);
            row.push({
                x, y,
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborMines: 0,
                element: cell
            });
        }
        grid.push(row);
    }

    // Requested: Open row 6(y=5), cols 1-3(x=0,1,2)
    // We treat these as the "first click" safe zone.

    // To guarantee one of them is "0", we need to ensure ALL neighbors of that cell are also mine-free.
    // Let's maximize chance for the middle one (1, 5) to be 0.
    // Neighbors of (1,5) -> x: 0-2, y: 4-6.
    const safeZone = [];
    for (let sy = 4; sy <= 6; sy++) {
        for (let sx = 0; sx <= 2; sx++) {
            safeZone.push({ x: sx, y: sy });
        }
    }

    startGame(safeZone);
    isFirstClick = false;

    // Reveal the 3 visible ones (others are just buffer to ensure 0)
    revealCell(grid[5][0]);
    revealCell(grid[5][1]); // This one is guaranteed 0 now
    revealCell(grid[5][2]);
}

// Start Game (Place Mines)
// safeCells: Array of {x, y} to avoid
function startGame(safeCells = []) {
    let minesPlaced = 0;
    while (minesPlaced < MINES) {
        const x = Math.floor(Math.random() * COLS);
        const y = Math.floor(Math.random() * ROWS);

        // Check if x,y is in safeCells
        const isSafe = safeCells.some(cell => cell.x === x && cell.y === y);

        if (!isSafe && !grid[y][x].isMine) {
            grid[y][x].isMine = true;
            mineLocations.push({ x, y });
            minesPlaced++;
        }
    }

    // Calculate Numbers
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (!grid[y][x].isMine) {
                grid[y][x].neighborMines = countNeighborMines(x, y);
            }
        }
    }

    startTimer();
}

function countNeighborMines(x, y) {
    let count = 0;
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) {
                if (grid[ny][nx].isMine) count++;
            }
        }
    }
    return count;
}

function handleClick(x, y) {
    if (isGameOver) return;
    const cell = grid[y][x];
    if (cell.isFlagged || cell.isRevealed) return;

    if (isFirstClick) {
        startGame([{ x, y }]); // If clicked somewhere else first (unlikely with pre-reveal)
        isFirstClick = false;
    }

    revealCell(cell);
}

function handleRightClick(x, y) {
    if (isGameOver) return;
    const cell = grid[y][x];
    if (cell.isRevealed) return;

    if (cell.isFlagged) {
        cell.isFlagged = false;
        cell.element.classList.remove('flagged');
        cell.element.textContent = '';
        flags--;
    } else {
        cell.isFlagged = true;
        cell.element.classList.add('flagged');
        cell.element.textContent = '🚩';
        flags++;
    }
    bombCounter.textContent = `💣 ${MINES - flags}`;
}

function revealCell(cell) {
    cell.isRevealed = true;
    cell.element.classList.add('revealed');
    cell.element.classList.remove('safe-highlight'); // Remove highlight if present
    revealedCount++;

    if (cell.isMine) {
        gameOver(false);
        return;
    }

    if (cell.neighborMines > 0) {
        cell.element.textContent = cell.neighborMines;
        cell.element.classList.add(`num-${cell.neighborMines}`);
    } else {
        // Empty cell (0) - Display 0 as requested
        cell.element.textContent = '0';
        cell.element.classList.add('num-0');
    }

    checkWin();
}

function checkWin() {
    if (revealedCount === (COLS * ROWS) - MINES) {
        gameOver(true);
    }
}

function gameOver(win) {
    isGameOver = true;
    clearInterval(timerInterval);
    resetBtn.textContent = win ? '😎' : '😵';

    // Reveal all mines
    mineLocations.forEach(loc => {
        const cell = grid[loc.y][loc.x];
        if (!cell.isRevealed) {
            cell.element.style.backgroundColor = win ? '#90ee90' : '#ff6b6b';
            cell.element.textContent = '💣';
        }
    });

    if (win) {
        assistBtn.textContent = "🎉 CLEAR! 🎉";
    }
}

function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(() => {
        const delta = Math.floor((Date.now() - startTime) / 1000);
        timerElement.textContent = `⏱️ ${String(delta).padStart(3, '0')}`;
    }, 1000);
}

function getNeighbors(x, y) {
    let neighbors = [];
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) {
                neighbors.push(grid[ny][nx]);
            }
        }
    }
    return neighbors;
}

// Assist Logic
assistBtn.addEventListener('click', () => {
    if (isGameOver) return;

    let safeCells = [];
    let mineCells = [];
    let explanations = [];
    let sourceCells = []; // Track source cells for highlighting

    // Clear previous log
    logicLog.innerHTML = '';

    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            const cell = grid[y][x];
            if (cell.isRevealed) {
                const neighbors = getNeighbors(x, y);
                const unknownNeighbors = neighbors.filter(n => !n.isRevealed && !n.isFlagged);
                const flaggedNeighbors = neighbors.filter(n => n.isFlagged);
                const totalUnknown = unknownNeighbors.length;
                const totalFlagged = flaggedNeighbors.length;
                const remainingMines = cell.neighborMines - totalFlagged;

                // Logic 1: All safe
                if (remainingMines === 0 && totalUnknown > 0) {
                    safeCells.push(...unknownNeighbors);
                    sourceCells.push(cell);
                    explanations.push({
                        type: 'safe',
                        msg: `青色に光っている数字「${cell.neighborMines}」に注目！<br>周りの地雷は特定済みなので、残りは全部安全です！`
                    });
                }

                // Logic 2: All mines
                if (remainingMines === totalUnknown && totalUnknown > 0) {
                    mineCells.push(...unknownNeighbors);
                    sourceCells.push(cell);
                    explanations.push({
                        type: 'mine',
                        msg: `青色に光っている数字「${cell.neighborMines}」に注目！<br>残りのマス数と地雷数が同じなので、残りは全部地雷です！`
                    });
                }
            }
        }
    }

    // Display Logic (Top 3 reasons max)
    if (explanations.length > 0) {
        const uniqueExplanations = explanations.slice(0, 3);

        uniqueExplanations.forEach(expl => {
            const div = document.createElement('div');
            div.classList.add('logic-entry');
            if (expl.type === 'mine') div.classList.add('mine-logic');
            div.innerHTML = expl.msg;
            logicLog.appendChild(div);
        });
    } else {
        logicLog.innerHTML = '<p class="placeholder">確実な手が見つかりません...<br>運に頼るか、別の場所を探しましょう。</p>';
    }

    let foundSomething = false;

    // Highlight Source Cells (Blue)
    if (sourceCells.length > 0) {
        sourceCells.forEach(source => {
            source.element.classList.add('source-highlight');
            setTimeout(() => {
                source.element.classList.remove('source-highlight');
            }, 4000);
        });
    }

    // Highlight safe cells (Green)
    if (safeCells.length > 0) {
        foundSomething = true;
        safeCells.forEach(safeCell => {
            safeCell.element.classList.add('safe-highlight');
            setTimeout(() => {
                safeCell.element.classList.remove('safe-highlight');
            }, 4000);
        });
    }

    // Highlight mines (Red)
    if (mineCells.length > 0) {
        foundSomething = true;
        mineCells.forEach(mineCell => {
            if (!mineCell.isFlagged) {
                mineCell.element.classList.add('mine-highlight');
                setTimeout(() => {
                    mineCell.element.classList.remove('mine-highlight');
                }, 4000);
            }
        });
    }

    if (!foundSomething) {
        assistBtn.textContent = "🤔 ...";
        setTimeout(() => assistBtn.textContent = "✨ アシスト機能を使う ✨", 2000);
    }
});

resetBtn.addEventListener('click', initGame);

// Run init
initGame();
