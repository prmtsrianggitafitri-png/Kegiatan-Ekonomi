// ============================================================
// The Economic Baamboozle — script.js
// Ekonomi Kelas 7 | 20 kotak | 6 tim | LocalStorage
// ============================================================

// ── Data Soal ────────────────────────────────────────────────
const ALL_QUESTIONS = [
  {
    q: "Apa tujuan utama kegiatan ekonomi?",
    correct: "Memenuhi kebutuhan hidup",
    wrong: "Mencari hiburan semata",
  },
  {
    q: "Guru dan dokter termasuk kegiatan produksi apa?",
    correct: "Produksi Jasa",
    wrong: "Produksi Barang",
  },
  {
    q: "Mesin pabrik dan uang termasuk faktor produksi apa?",
    correct: "Faktor Modal",
    wrong: "Faktor Alam",
  },
  {
    q: "Siapa yang berperan sebagai penyedia tenaga kerja dalam kegiatan ekonomi?",
    correct: "Rumah Tangga Konsumen (RTK)",
    wrong: "Rumah Tangga Produsen (RTP)",
  },
  {
    q: "Pemerintah memungut pajak. Apa peran pemerintah tersebut?",
    correct: "Regulator",
    wrong: "Distributor",
  },
  {
    q: "Kegiatan ekspor dan impor melibatkan pelaku ekonomi mana?",
    correct: "Masyarakat Luar Negeri",
    wrong: "Rumah Tangga Konsumen",
  },
  {
    q: "Apa yang dimaksud dengan siklus ekonomi (circular flow)?",
    correct: "Hubungan timbal balik antar pelaku ekonomi",
    wrong: "Rantai makanan dalam ekosistem",
  },
  {
    q: "Kebutuhan primer manusia meliputi apa saja?",
    correct: "Sandang, pangan, dan papan",
    wrong: "Hiburan, wisata, dan olahraga",
  },
  {
    q: "Apa yang dimaksud dengan kelangkaan dalam ekonomi?",
    correct: "Keterbatasan sumber daya untuk memenuhi kebutuhan",
    wrong: "Banyaknya barang yang tersedia di pasar",
  },
  {
    q: "Pasar adalah tempat bertemunya penjual dan pembeli. Ini termasuk jenis pasar apa?",
    correct: "Pasar Konkret (Nyata)",
    wrong: "Pasar Abstrak",
  },
  {
    q: "Harga yang disepakati antara penjual dan pembeli disebut?",
    correct: "Harga Keseimbangan (Ekuilibrium)",
    wrong: "Harga Pokok Produksi",
  },
  {
    q: "Jika harga barang naik, apa yang terjadi pada permintaan (ceteris paribus)?",
    correct: "Permintaan turun",
    wrong: "Permintaan naik",
  },
  {
    q: "Kegiatan menyalurkan barang dari produsen ke konsumen disebut?",
    correct: "Distribusi",
    wrong: "Konsumsi",
  },
  {
    q: "Tanah, air, dan udara termasuk faktor produksi apa?",
    correct: "Faktor Alam (Sumber Daya Alam)",
    wrong: "Faktor Modal",
  },
  {
    q: "Seseorang yang menggunakan barang/jasa untuk memenuhi kebutuhan disebut?",
    correct: "Konsumen",
    wrong: "Produsen",
  },
  {
    q: "Kebutuhan yang pemenuhannya dapat ditunda disebut kebutuhan?",
    correct: "Kebutuhan Tersier",
    wrong: "Kebutuhan Primer",
  },
  {
    q: "Uang yang digunakan untuk membeli barang modal disebut?",
    correct: "Modal Investasi",
    wrong: "Modal Kerja Harian",
  },
  {
    q: "Apa fungsi utama uang dalam kegiatan ekonomi?",
    correct: "Alat tukar dan pembayaran",
    wrong: "Alat untuk menabung saja",
  },
];

// ── Konfigurasi ───────────────────────────────────────────────
const TOTAL_BOXES = 20;
const TEAM_NAMES = ["Tim 1", "Tim 2", "Tim 3", "Tim 4", "Tim 5", "Tim 6"];
const POINT_STEP = 10;
const LS_SCORES_KEY = "baamboozle_scores";
const LS_BOXES_KEY = "baamboozle_boxes";

// ── State ─────────────────────────────────────────────────────
let scores = [];
let boxData = []; // array of { type: 'question'|'swap'|'zonk', questionIndex?, opened }
let activeBoxIndex = null;

// ── Init ──────────────────────────────────────────────────────
function init() {
  scores = loadScores();
  boxData = loadBoxData();
  renderScoreBoard();
  renderGameBoard();
  bindEvents();
}

// ── LocalStorage ──────────────────────────────────────────────
function loadScores() {
  try {
    const saved = localStorage.getItem(LS_SCORES_KEY);
    if (saved) return JSON.parse(saved);
  } catch (_) {}
  return TEAM_NAMES.map(() => 0);
}

function saveScores() {
  try { localStorage.setItem(LS_SCORES_KEY, JSON.stringify(scores)); } catch (_) {}
}

function loadBoxData() {
  try {
    const saved = localStorage.getItem(LS_BOXES_KEY);
    if (saved) return JSON.parse(saved);
  } catch (_) {}
  return generateBoxData();
}

function saveBoxData() {
  try { localStorage.setItem(LS_BOXES_KEY, JSON.stringify(boxData)); } catch (_) {}
}

function generateBoxData() {
  // Pilih 18 soal acak (unik) dari ALL_QUESTIONS; Math.min mencegah index out-of-bounds
  const shuffledQ = shuffle([...Array(ALL_QUESTIONS.length).keys()]);
  const questionSlots = shuffledQ.slice(0, Math.min(18, ALL_QUESTIONS.length));

  // Buat 20 slot: 18 soal + 2 power-up
  const slots = [
    ...questionSlots.map(qi => ({ type: 'question', questionIndex: qi, opened: false })),
    { type: 'swap', opened: false },
    { type: 'zonk', opened: false },
  ];
  return shuffle(slots);
}

// ── Render Score Board ────────────────────────────────────────
function renderScoreBoard() {
  const board = document.getElementById('score-board');
  board.innerHTML = '';
  const colors = [
    'bg-blue-500', 'bg-yellow-400', 'bg-green-500',
    'bg-purple-500', 'bg-pink-500', 'bg-orange-400',
  ];
  TEAM_NAMES.forEach((name, i) => {
    const card = document.createElement('div');
    card.className = `${colors[i]} rounded-2xl p-3 flex items-center justify-between shadow-md`;
    card.innerHTML = `
      <span class="text-white font-bold text-sm">${name}</span>
      <div class="flex items-center gap-2">
        <button data-team="${i}" data-action="minus"
          class="bg-white/30 hover:bg-white/50 text-white font-extrabold w-7 h-7 rounded-full text-lg leading-none transition-all active:scale-90">−</button>
        <span id="score-${i}" class="text-white font-extrabold text-2xl w-12 text-center">${scores[i]}</span>
        <button data-team="${i}" data-action="plus"
          class="bg-white/30 hover:bg-white/50 text-white font-extrabold w-7 h-7 rounded-full text-lg leading-none transition-all active:scale-90">+</button>
      </div>`;
    board.appendChild(card);
  });
}

function updateScoreDisplay(teamIndex) {
  const el = document.getElementById(`score-${teamIndex}`);
  if (el) el.textContent = scores[teamIndex];
}

// ── Render Game Board ─────────────────────────────────────────
function renderGameBoard() {
  const board = document.getElementById('game-board');
  board.innerHTML = '';
  boxData.forEach((box, i) => {
    const btn = document.createElement('button');
    btn.id = `box-${i}`;
    btn.dataset.index = i;
    const baseClass = `aspect-square rounded-2xl font-extrabold text-3xl shadow-md transition-all active:scale-95 flex items-center justify-center`;
    if (box.opened) {
      btn.className = `${baseClass} bg-gray-200 text-gray-400 box-opened`;
      btn.textContent = '✓';
    } else {
      btn.className = `${baseClass} bg-blue-500 hover:bg-blue-600 text-white cursor-pointer`;
      btn.textContent = '?';
    }
    btn.addEventListener('click', () => onBoxClick(i));
    board.appendChild(btn);
  });
}

function markBoxOpened(index) {
  const btn = document.getElementById(`box-${index}`);
  if (btn) {
    btn.className = btn.className
      .replace('bg-blue-500', 'bg-gray-200')
      .replace('hover:bg-blue-600', '')
      .replace('text-white', 'text-gray-400')
      .replace('cursor-pointer', '');
    btn.classList.add('box-opened');
    btn.textContent = '✓';
  }
}

// ── Box Click ─────────────────────────────────────────────────
function onBoxClick(index) {
  const box = boxData[index];
  if (box.opened) return;
  activeBoxIndex = index;

  if (box.type === 'question') {
    openQuestionModal(box.questionIndex, index);
  } else if (box.type === 'swap') {
    openSwapModal(index);
  } else if (box.type === 'zonk') {
    openZonkModal(index);
  }
}

// ── Modal: Soal ───────────────────────────────────────────────
function openQuestionModal(questionIndex, boxIndex) {
  const q = ALL_QUESTIONS[questionIndex];
  resetModalContent();

  document.getElementById('modal-question-content').classList.remove('hidden');
  document.getElementById('modal-box-label').textContent = `Kotak #${boxIndex + 1}`;
  document.getElementById('modal-question').textContent = q.q;

  const choices = shuffle([
    { text: q.correct, isCorrect: true },
    { text: q.wrong, isCorrect: false },
  ]);

  const container = document.getElementById('modal-choices');
  choices.forEach(choice => {
    const btn = document.createElement('button');
    btn.textContent = choice.text;
    btn.className = `w-full text-left px-4 py-3 rounded-xl border-2 border-blue-200 bg-blue-50 hover:bg-blue-100 font-semibold text-gray-800 transition-all active:scale-95`;
    btn.addEventListener('click', () => onAnswerClick(choice.isCorrect, btn, container));
    container.appendChild(btn);
  });

  showModal();
}

function onAnswerClick(isCorrect, clickedBtn, container) {
  // Disable semua tombol jawaban
  container.querySelectorAll('button').forEach(b => {
    b.disabled = true;
    b.classList.add('opacity-60');
  });

  const feedback = document.getElementById('modal-feedback');
  const hint = document.getElementById('modal-hint');
  feedback.classList.remove('hidden', 'feedback-correct', 'feedback-wrong');
  hint.classList.remove('hidden');

  if (isCorrect) {
    clickedBtn.classList.add('bg-green-100', 'border-green-500');
    feedback.textContent = '🎉 Berhasil!';
    feedback.classList.add('feedback-correct');
    hint.textContent = 'Tambahkan +10 poin untuk tim yang menjawab!';
  } else {
    clickedBtn.classList.add('bg-red-100', 'border-red-500');
    feedback.textContent = '❌ Salah!';
    feedback.classList.add('feedback-wrong');
    hint.textContent = 'Kurangi 10 poin untuk tim yang menjawab.';
    // Auto kurangi skor tim yang sedang aktif (opsional: bisa dipilih guru)
    // Karena guru yang memilih tim, kita tampilkan saja instruksinya
  }

  closeBoxAndSave(activeBoxIndex);
}

// ── Modal: Tukar Poin ─────────────────────────────────────────
function openSwapModal(boxIndex) {
  resetModalContent();
  document.getElementById('modal-swap-content').classList.remove('hidden');

  const selA = document.getElementById('swap-team-a');
  const selB = document.getElementById('swap-team-b');
  selA.innerHTML = '';
  selB.innerHTML = '';
  TEAM_NAMES.forEach((name, i) => {
    selA.innerHTML += `<option value="${i}">${name} (${scores[i]})</option>`;
    selB.innerHTML += `<option value="${i}">${name} (${scores[i]})</option>`;
  });
  selB.selectedIndex = 1;

  document.getElementById('swap-feedback').classList.add('hidden');
  showModal();
  closeBoxAndSave(boxIndex);
}



// ── Modal: Zonk ───────────────────────────────────────────────
function openZonkModal(boxIndex) {
  resetModalContent();
  document.getElementById('modal-zonk-content').classList.remove('hidden');

  // Zonk mengurangi skor semua tim sebesar 10 (atau bisa dipilih guru)
  // Implementasi: kurangi skor tim pertama sebagai default, guru bisa adjust manual
  document.getElementById('zonk-desc').textContent =
    'Semua tim kehilangan 10 poin! Kurangi skor setiap tim menggunakan tombol "−" di papan skor.';

  showModal();
  closeBoxAndSave(boxIndex);
}

// ── Modal Helpers ─────────────────────────────────────────────
function resetModalContent() {
  document.getElementById('modal-question-content').classList.add('hidden');
  document.getElementById('modal-swap-content').classList.add('hidden');
  document.getElementById('modal-zonk-content').classList.add('hidden');
  document.getElementById('modal-feedback').classList.add('hidden');
  document.getElementById('modal-hint').classList.add('hidden');
  document.getElementById('modal-choices').innerHTML = '';
}

function showModal() {
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function hideModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

function closeBoxAndSave(index) {
  if (index === null) return;
  boxData[index].opened = true;
  saveBoxData();
  markBoxOpened(index);
}

// ── Score Board Events ────────────────────────────────────────
function bindEvents() {
  // Tombol +/- skor
  document.getElementById('score-board').addEventListener('click', e => {
    const btn = e.target.closest('button[data-team]');
    if (!btn) return;
    const i = parseInt(btn.dataset.team);
    if (btn.dataset.action === 'plus') scores[i] += POINT_STEP;
    else scores[i] = Math.max(0, scores[i] - POINT_STEP);
    saveScores();
    updateScoreDisplay(i);
  });

  // Tutup modal
  document.getElementById('modal-close').addEventListener('click', hideModal);
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modal-overlay')) hideModal();
  });

  // Reset game
  document.getElementById('btn-reset').addEventListener('click', () => {
    if (!confirm('Reset semua skor dan kotak? Permainan akan dimulai ulang.')) return;
    scores = TEAM_NAMES.map(() => 0);
    boxData = generateBoxData();
    saveScores();
    saveBoxData();
    renderScoreBoard();
    renderGameBoard();
    hideModal();
  });

  // Tukar poin (swap)
  document.getElementById('btn-do-swap').addEventListener('click', () => {
    const a = parseInt(document.getElementById('swap-team-a').value);
    const b = parseInt(document.getElementById('swap-team-b').value);
    if (a === b) {
      alert('Pilih dua tim yang berbeda!');
      return;
    }
    const tmp = scores[a];
    scores[a] = scores[b];
    scores[b] = tmp;
    saveScores();
    updateScoreDisplay(a);
    updateScoreDisplay(b);

    // Perbarui dropdown
    const selA = document.getElementById('swap-team-a');
    const selB = document.getElementById('swap-team-b');
    Array.from(selA.options).forEach(o => {
      const i = parseInt(o.value);
      o.text = `${TEAM_NAMES[i]} (${scores[i]})`;
    });
    Array.from(selB.options).forEach(o => {
      const i = parseInt(o.value);
      o.text = `${TEAM_NAMES[i]} (${scores[i]})`;
    });

    const fb = document.getElementById('swap-feedback');
    fb.textContent = `✅ Skor ${TEAM_NAMES[a]} dan ${TEAM_NAMES[b]} berhasil ditukar!`;
    fb.classList.remove('hidden');
  });
}

// ── Utility ───────────────────────────────────────────────────
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ── Start ─────────────────────────────────────────────────────
if (typeof process === 'undefined' || process.env.NODE_ENV !== 'test') {
  document.addEventListener('DOMContentLoaded', init);
}

// ── Exports (untuk pengujian) ─────────────────────────────────
// export { shuffle, generateBoxData, ALL_QUESTIONS };
