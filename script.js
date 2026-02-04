const titleAEl        = document.getElementById('title-a');
const titleBEl        = document.getElementById('title-b');
const stopwatchEl     = document.getElementById('stopwatch');
const btnStartStop    = document.getElementById('btn-start-stop');

let wordBank = [];

// ─── Stopwatch state ─────────────────────────────────────────
let isRunning    = false;
let startTime    = 0;        // performance.now() reference (adjusted for pauses)
let elapsedTime  = 0;        // accumulated ms across pause/resume cycles
let intervalId   = null;

// ─── Word Bank ───────────────────────────────────────────────
async function loadWordBank() {
  try {
    const res  = await fetch('./wordbank.json');
    wordBank   = await res.json();
    pickTitles();             // show first pair immediately
  } catch (err) {
    titleAEl.textContent = '로드 실패';
    titleBEl.textContent = '─';
    console.error('wordbank.json 로드 오류:', err);
  }
}

/**
 * Pick two distinct titles and animate them in.
 */
function pickTitles() {
  if (wordBank.length < 2) return;

  const a = Math.floor(Math.random() * wordBank.length);
  let   b;
  do { b = Math.floor(Math.random() * wordBank.length); } while (b === a);

  // restart pop animation (force reflow between remove → add)
  titleAEl.classList.remove('pop');
  titleBEl.classList.remove('pop');
  void titleAEl.offsetWidth;          // trigger reflow
  titleAEl.classList.add('pop');
  titleBEl.classList.add('pop');

  titleAEl.textContent = wordBank[a];
  titleBEl.textContent = wordBank[b];
}

// ─── Stopwatch ───────────────────────────────────────────────
function pad(n) { return String(n).padStart(2, '0'); }

function formatTime(ms) {
  const min = Math.floor(ms / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const cs  = Math.floor((ms % 1000)  / 10);
  return `${pad(min)}:${pad(sec)}.${pad(cs)}`;
}

function tick() {
  stopwatchEl.textContent = formatTime(performance.now() - startTime);
}

function startStopwatch() {
  if (isRunning) return;
  isRunning  = true;
  startTime  = performance.now() - elapsedTime;
  intervalId = setInterval(tick, 10);
  btnStartStop.textContent = '정지';
  btnStartStop.classList.add('running');
}

function stopStopwatch() {
  if (!isRunning) return;
  isRunning   = false;
  clearInterval(intervalId);
  elapsedTime = performance.now() - startTime;
  btnStartStop.textContent = '시작';
  btnStartStop.classList.remove('running');
}

function resetStopwatch() {
  stopStopwatch();
  elapsedTime = 0;
  stopwatchEl.textContent = '00:00.00';
}

// ─── Event Listeners ─────────────────────────────────────────
btnStartStop.addEventListener('click', () =>
  isRunning ? stopStopwatch() : startStopwatch()
);

document.getElementById('btn-reset-stopwatch')
  .addEventListener('click', resetStopwatch);

// Reroll  →  new pair + stopwatch reset
document.getElementById('btn-reroll')
  .addEventListener('click', () => {
    pickTitles();
    resetStopwatch();
  });

// Reset  →  clear titles back to placeholder + stopwatch reset
document.getElementById('btn-reset')
  .addEventListener('click', () => {
    titleAEl.textContent = '—';
    titleBEl.textContent = '—';
    resetStopwatch();
  });

// ─── Init ────────────────────────────────────────────────────
loadWordBank();
