/* ============================================
   Matrix Notebook — game logic
   ============================================ */

/* ---------- Math helpers ---------- */

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randMatrix(rows, cols, min, max) {
  const m = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) row.push(randInt(min, max));
    m.push(row);
  }
  return m;
}

function flatten(m) {
  return m.reduce((acc, row) => acc.concat(row), []);
}

function transpose(m) {
  const rows = m.length, cols = m[0].length;
  const t = [];
  for (let c = 0; c < cols; c++) {
    const row = [];
    for (let r = 0; r < rows; r++) row.push(m[r][c]);
    t.push(row);
  }
  return t;
}

function matMul(A, B) {
  const m = A.length, n = A[0].length, p = B[0].length;
  const result = [];
  for (let i = 0; i < m; i++) {
    const row = [];
    for (let j = 0; j < p; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) sum += A[i][k] * B[k][j];
      row.push(sum);
    }
    result.push(row);
  }
  return result;
}

function det2(m) {
  return m[0][0] * m[1][1] - m[0][1] * m[1][0];
}

function det3(m) {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

function fmtCoef(n) {
  if (n === 1) return '';
  if (n === -1) return '-';
  return String(n);
}

function fmtSignTerm(n) {
  const sign = n < 0 ? '-' : '+';
  const abs = Math.abs(n);
  const coefStr = abs === 1 ? '' : String(abs);
  return `${sign} ${coefStr}`;
}

/* ---------- Problem generators ---------- */
/* Each returns: { segments, extraText, answer, correct, hint } */

function genDimsEntry() {
  const rows = randInt(2, 4), cols = randInt(2, 4);
  const data = randMatrix(rows, cols, -9, 9);
  if (Math.random() < 0.5) {
    return {
      segments: [{ kind: 'matrix', name: 'A', data }],
      extraText: 'How many rows and columns does matrix A have?',
      answer: { fields: [{ label: 'Rows' }, { label: 'Columns' }] },
      correct: [rows, cols],
      hint: 'Rows are the horizontal lines, columns are the vertical ones. A matrix with r rows and c columns is called "r × c" — rows first, then columns.'
    };
  }
  const i = randInt(1, rows), j = randInt(1, cols);
  return {
    segments: [{ kind: 'matrix', name: 'A', data }],
    extraText: `What is a<sub>${i},${j}</sub> — the entry in row ${i}, column ${j}?`,
    answer: { fields: [{ label: 'Value' }] },
    correct: [data[i - 1][j - 1]],
    hint: 'aᵢⱼ means: count down to row i, then across to column j, and read the number sitting there.'
  };
}

function genAddSub() {
  const rows = randInt(2, 3), cols = randInt(2, 3);
  const A = randMatrix(rows, cols, -9, 9);
  const B = randMatrix(rows, cols, -9, 9);
  const isAdd = Math.random() < 0.5;
  const result = A.map((row, r) => row.map((v, c) => (isAdd ? v + B[r][c] : v - B[r][c])));
  return {
    segments: [
      { kind: 'matrix', name: 'A', data: A },
      { kind: 'symbol', text: isAdd ? '+' : '−' },
      { kind: 'matrix', name: 'B', data: B },
      { kind: 'symbol', text: '=' }
    ],
    answer: { shape: [rows, cols] },
    correct: flatten(result),
    hint: `Work position by position: the top-left of the answer is A's top-left ${isAdd ? 'plus' : 'minus'} B's top-left, and so on for every spot.`
  };
}

function genScalar() {
  const rows = randInt(2, 3), cols = randInt(2, 3);
  const A = randMatrix(rows, cols, -9, 9);
  let k = randInt(-5, 5);
  while (k === 0) k = randInt(-5, 5);
  const result = A.map((row) => row.map((v) => v * k));
  return {
    segments: [
      { kind: 'symbol', text: `${k} ·` },
      { kind: 'matrix', name: 'A', data: A },
      { kind: 'symbol', text: '=' }
    ],
    answer: { shape: [rows, cols] },
    correct: flatten(result),
    hint: `Multiply every single entry of A by ${k}. Nothing gets added between entries — each one is scaled on its own.`
  };
}

function genMultiply() {
  const m = randInt(2, 3), n = randInt(2, 3), p = randInt(2, 3);
  const A = randMatrix(m, n, -5, 5);
  const B = randMatrix(n, p, -5, 5);
  const result = matMul(A, B);
  return {
    segments: [
      { kind: 'matrix', name: 'A', data: A },
      { kind: 'symbol', text: '×' },
      { kind: 'matrix', name: 'B', data: B },
      { kind: 'symbol', text: '=' }
    ],
    answer: { shape: [m, p] },
    correct: flatten(result),
    hint: 'Entry (i,j) of the answer = row i of A · column j of B: multiply matching entries together, then add up the products.'
  };
}

function genTranspose() {
  const rows = randInt(2, 3), cols = randInt(2, 4);
  const A = randMatrix(rows, cols, -9, 9);
  const result = transpose(A);
  return {
    segments: [
      { kind: 'matrix', name: 'A', data: A },
      { kind: 'symbol', text: 'ᵀ =' }
    ],
    answer: { shape: [cols, rows] },
    correct: flatten(result),
    hint: 'Row i of A becomes column i of Aᵀ. An m × n matrix turns into an n × m matrix — the shape flips too.'
  };
}

function genDeterminant() {
  if (Math.random() < 0.6) {
    const A = randMatrix(2, 2, -6, 6);
    const d = det2(A);
    return {
      segments: [
        { kind: 'matrix', name: 'A', data: A },
        { kind: 'symbol', text: '=' }
      ],
      answer: { fields: [{ label: 'det(A)' }] },
      correct: [d],
      hint: 'For [[a, b], [c, d]]: det(A) = ad − bc. Multiply the main diagonal, subtract the product of the other diagonal.'
    };
  }
  const A = randMatrix(3, 3, -3, 3);
  const d = det3(A);
  return {
    segments: [
      { kind: 'matrix', name: 'A', data: A },
      { kind: 'symbol', text: '=' }
    ],
    answer: { fields: [{ label: 'det(A)' }] },
    correct: [d],
    hint: 'Expand along the top row: a₁₁M₁₁ − a₁₂M₁₂ + a₁₃M₁₃, where each Mᵢⱼ is the 2×2 determinant left after crossing out row i and column j.'
  };
}

function genInverse() {
  let A, d;
  do {
    A = randMatrix(2, 2, -4, 4);
    d = det2(A);
  } while (Math.abs(d) !== 1);
  const inv = [
    [A[1][1] / d, -A[0][1] / d],
    [-A[1][0] / d, A[0][0] / d]
  ];
  return {
    segments: [
      { kind: 'matrix', name: 'A', data: A },
      { kind: 'symbol', text: '⁻¹ =' }
    ],
    answer: { shape: [2, 2] },
    correct: flatten(inv),
    hint: 'For [[a,b],[c,d]] with det = ad − bc: A⁻¹ = (1/det) · [[d, −b], [−c, a]]. Since det = ±1 here, every entry works out to a whole number.'
  };
}

function genSystem() {
  let A, d;
  do {
    A = randMatrix(2, 2, -4, 4);
    d = det2(A);
  } while (d === 0);
  const x = randInt(-5, 5), y = randInt(-5, 5);
  const b1 = A[0][0] * x + A[0][1] * y;
  const b2 = A[1][0] * x + A[1][1] * y;
  const eq1 = `${fmtCoef(A[0][0])}x ${fmtSignTerm(A[0][1])}y = ${b1}`;
  const eq2 = `${fmtCoef(A[1][0])}x ${fmtSignTerm(A[1][1])}y = ${b2}`;
  return {
    segments: [],
    extraText: `Solve for x and y:<br><span class="eq">${eq1}</span><br><span class="eq">${eq2}</span>`,
    answer: { fields: [{ label: 'x' }, { label: 'y' }] },
    correct: [x, y],
    hint: 'Write it as Av = b with v = [x, y]ᵀ, then v = A⁻¹b. Or just eliminate one variable by combining the two equations directly.'
  };
}

const CHAPTERS = {
  dims: { title: 'Reading Matrices', blurb: "Warm up by finding a matrix's size and picking out entries.", generate: genDimsEntry },
  addsub: { title: 'Add & Subtract', blurb: 'Combine two matrices of the same size, position by position.', generate: genAddSub },
  scalar: { title: 'Scalar Multiplication', blurb: 'Scale every entry of a matrix by a single number.', generate: genScalar },
  multiply: { title: 'Matrix Multiplication', blurb: 'Row times column, multiply and add.', generate: genMultiply },
  transpose: { title: 'Transpose', blurb: 'Flip a matrix across its diagonal.', generate: genTranspose },
  determinant: { title: 'Determinants', blurb: 'Find the determinant of a 2×2 or 3×3 matrix.', generate: genDeterminant },
  inverse: { title: 'Inverse (2×2)', blurb: 'Undo a matrix — find A⁻¹.', generate: genInverse },
  system: { title: 'Boss: Solve a System', blurb: 'Put it all together to solve two equations at once.', generate: genSystem }
};

/* ---------- DOM helpers ---------- */

function el(tag, className, html) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

function matrixNode(data, name, opts = {}) {
  const wrap = el('div', 'matrix-labeled');
  if (name) wrap.append(el('div', 'matrix-name', name));
  const m = el('div', 'matrix');
  const bracketL = el('div', 'matrix__bracket matrix__bracket--left');
  const bracketR = el('div', 'matrix__bracket matrix__bracket--right');
  const grid = el('div', 'matrix__grid');

  let rows, cols;
  if (opts.editable) { [rows, cols] = opts.shape; } else { rows = data.length; cols = data[0].length; }
  grid.style.gridTemplateColumns = `repeat(${cols}, auto)`;

  const inputs = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = el('div', 'matrix__cell');
      if (opts.editable) {
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.inputMode = 'numeric';
        inp.autocomplete = 'off';
        inp.setAttribute('aria-label', `row ${r + 1} column ${c + 1}`);
        cell.append(inp);
        inputs.push(inp);
      } else {
        cell.textContent = data[r][c];
      }
      grid.append(cell);
    }
  }
  m.append(bracketL, grid, bracketR);
  wrap.append(m);
  return { node: wrap, inputs };
}

function symbolNode(text) {
  return el('div', 'stage__symbol', text);
}

/* ---------- Game state ---------- */

const stageEl = document.getElementById('stage');
const chapterTitleEl = document.getElementById('chapter-title');
const chapterBlurbEl = document.getElementById('chapter-blurb');
const feedbackEl = document.getElementById('feedback');
const hintBubble = document.getElementById('hint-bubble');
const hintTextEl = document.getElementById('hint-text');
const progressDotsEl = document.getElementById('progress-dots');
const totalScoreEl = document.getElementById('total-score');
const tabs = Array.from(document.querySelectorAll('.tab'));

const STORAGE_KEY = 'matrixNotebookProgress_v1';
const STREAK_TARGET = 5;

let progress = loadProgress();
let currentKey = 'dims';
let currentProblem = null;
let currentInputs = [];

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  const initial = {};
  Object.keys(CHAPTERS).forEach((k) => { initial[k] = { solved: 0, streak: 0, mastered: false }; });
  return initial;
}

function saveProgress() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) { /* ignore */ }
}

function totalSolved() {
  return Object.values(progress).reduce((sum, p) => sum + p.solved, 0);
}

function updateHeaderScore() {
  totalScoreEl.textContent = totalSolved();
}

function updateTabUI() {
  tabs.forEach((tab) => {
    const key = tab.dataset.key;
    tab.classList.toggle('is-active', key === currentKey);
    tab.classList.toggle('is-mastered', !!(progress[key] && progress[key].mastered));
  });
}

function updateProgressDots() {
  const streak = (progress[currentKey] && progress[currentKey].streak) || 0;
  progressDotsEl.innerHTML = '';
  for (let i = 0; i < STREAK_TARGET; i++) {
    const dot = el('div', 'progress-dots__dot');
    if (i < streak) dot.classList.add('is-filled');
    progressDotsEl.append(dot);
  }
}

function renderProblem(problem) {
  stageEl.innerHTML = '';
  currentInputs = [];

  if (problem.segments && problem.segments.length) {
    const row = el('div', 'stage__row');
    problem.segments.forEach((seg) => {
      if (seg.kind === 'matrix') {
        const { node } = matrixNode(seg.data, seg.name);
        row.append(node);
      } else if (seg.kind === 'symbol') {
        row.append(symbolNode(seg.text));
      }
    });
    if (problem.answer.shape) {
      const { node, inputs } = matrixNode(null, null, { editable: true, shape: problem.answer.shape });
      row.append(node);
      currentInputs = currentInputs.concat(inputs);
    }
    stageEl.append(row);
  }

  if (problem.extraText) {
    stageEl.append(el('div', 'stage__text', problem.extraText));
  }

  if (problem.answer.fields) {
    const fieldsRow = el('div', 'stage__fields');
    problem.answer.fields.forEach((f) => {
      const group = el('div', 'field-group');
      group.append(el('label', 'field-label', f.label + ' ='));
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.inputMode = 'numeric';
      inp.autocomplete = 'off';
      group.append(inp);
      fieldsRow.append(group);
      currentInputs.push(inp);
    });
    stageEl.append(fieldsRow);
  }

  currentProblem = problem;
  hintTextEl.textContent = problem.hint;
  hintBubble.classList.remove('is-visible');
  feedbackEl.className = 'feedback';
  feedbackEl.textContent = '';

  if (currentInputs.length) currentInputs[0].focus();
}

function loadChapter(key) {
  currentKey = key;
  const chapter = CHAPTERS[key];
  chapterTitleEl.textContent = chapter.title;
  chapterBlurbEl.textContent = chapter.blurb;
  updateTabUI();
  updateProgressDots();
  nextProblem();
}

function nextProblem() {
  const chapter = CHAPTERS[currentKey];
  renderProblem(chapter.generate());
}

function formatCorrect(problem) {
  return problem.correct.join(', ');
}

function checkAnswer() {
  if (!currentProblem) return;
  currentInputs.forEach((i) => i.classList.remove('is-correct', 'is-wrong'));

  const values = currentInputs.map((inp) => parseFloat(inp.value));
  const allFilled = values.every((v) => !Number.isNaN(v));
  if (!allFilled) {
    feedbackEl.className = 'feedback is-wrong';
    feedbackEl.textContent = 'Fill in every box first.';
    return;
  }

  const correct = currentProblem.correct;
  const isCorrect = values.every((v, i) => Math.abs(v - correct[i]) < 1e-6);

  if (isCorrect) {
    feedbackEl.className = 'feedback is-correct';
    feedbackEl.textContent = 'Correct!';
    currentInputs.forEach((i) => i.classList.add('is-correct'));
    registerResult(true);
    setTimeout(() => nextProblem(), 850);
  } else {
    feedbackEl.className = 'feedback is-wrong';
    feedbackEl.textContent = `Not quite. Correct answer: ${formatCorrect(currentProblem)}`;
    currentInputs.forEach((inp, i) => {
      if (Math.abs(parseFloat(inp.value) - correct[i]) > 1e-6) inp.classList.add('is-wrong');
    });
    registerResult(false);
  }
}

function registerResult(isCorrect) {
  const p = progress[currentKey] || { solved: 0, streak: 0, mastered: false };
  if (isCorrect) {
    p.solved += 1;
    p.streak += 1;
    if (p.streak >= STREAK_TARGET) p.mastered = true;
  } else {
    p.streak = 0;
  }
  progress[currentKey] = p;
  saveProgress();
  updateHeaderScore();
  updateTabUI();
  updateProgressDots();
}

/* ---------- Wiring ---------- */

tabs.forEach((tab) => {
  tab.addEventListener('click', () => loadChapter(tab.dataset.key));
});

document.getElementById('check-btn').addEventListener('click', checkAnswer);
document.getElementById('skip-btn').addEventListener('click', nextProblem);
document.getElementById('hint-btn').addEventListener('click', () => {
  hintBubble.classList.toggle('is-visible');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && document.activeElement && document.activeElement.tagName === 'INPUT') {
    checkAnswer();
  }
});

const formulasBtn = document.getElementById('formulas-btn');
const drawer = document.getElementById('formulas-drawer');
const scrim = document.getElementById('scrim');
const drawerClose = document.getElementById('drawer-close');

function openDrawer() {
  drawer.classList.add('is-open');
  scrim.classList.add('is-visible');
  drawer.setAttribute('aria-hidden', 'false');
  formulasBtn.setAttribute('aria-expanded', 'true');
}
function closeDrawer() {
  drawer.classList.remove('is-open');
  scrim.classList.remove('is-visible');
  drawer.setAttribute('aria-hidden', 'true');
  formulasBtn.setAttribute('aria-expanded', 'false');
}
formulasBtn.addEventListener('click', openDrawer);
drawerClose.addEventListener('click', closeDrawer);
scrim.addEventListener('click', closeDrawer);

/* ---------- Init ---------- */

updateHeaderScore();
loadChapter('dims');
