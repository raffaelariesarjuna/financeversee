/* ==========================================
   FINANCEVERSE - SUPABASE CONNECTION
========================================== */

const SUPABASE_URL = "https://iqaqbsdmwhcmtmboztot.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_8b2YLoL61LVhRW04tEm-VQ_B_Zycw6F";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("FINANCEVERSE Supabase Connected!");

/* ==========================================
   FINANCEVERSE - FINAL MAIN SYSTEM
========================================== */

const $ = id => document.getElementById(id);

const introScreen = $("introScreen");
const loginScreen = $("loginScreen");
const dashboardScreen = $("dashboardScreen");
const dynamicPage = $("dynamicPage");

let selectedRole = "student";
let currentUser = "Explorer";
let introFinished = false;
let activeTimer = null;

const STORAGE_KEY = "financeversePlayers";
const HISTORY_KEY = "financeverseHistory";
const ACHIEVEMENT_KEY = "financeverseAchievements";

/* ==========================================
   STORAGE SYSTEM
========================================== */

function readStorage(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data ?? fallback;
  } catch {
    return fallback;
  }
}

function getPlayers() {
  return readStorage(STORAGE_KEY, {});
}

function getHistory() {
  return readStorage(HISTORY_KEY, []);
}

function getAchievements() {
  return readStorage(ACHIEVEMENT_KEY, {});
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getPlayer() {
  const players = getPlayers();

  if (!players[currentUser]) {
    players[currentUser] = {
      name: currentUser,
      role: "student",
      xp: 0,
      score: 0,
      games: 0,
      level: 1
    };

    saveData(STORAGE_KEY, players);
  }

  return players[currentUser];
}

/* ==========================================
   INTRO
========================================== */

function finishIntro() {
  if (introFinished) return;

  introFinished = true;

  $("loadingBar").style.width = "100%";
  $("loadingText").textContent = "UNIVERSE READY!";
  $("enterButton").classList.remove("hidden");
}

let introProgress = 0;

const introTimer = setInterval(() => {
  introProgress = Math.min(100, introProgress + 2);

  $("loadingBar").style.width = introProgress + "%";

  if (introProgress < 30) {
    $("loadingText").textContent =
      "CONNECTING TO THE UNIVERSE...";
  } else if (introProgress < 65) {
    $("loadingText").textContent =
      "LOADING ECONOMICS WORLD...";
  } else if (introProgress < 100) {
    $("loadingText").textContent =
      "PREPARING YOUR JOURNEY...";
  } else {
    clearInterval(introTimer);
    finishIntro();
  }
}, 65);

function openLogin() {
  introScreen.classList.add("hidden");
  loginScreen.classList.remove("hidden");
}

$("enterButton").addEventListener("click", openLogin);

$("skipIntro").addEventListener("click", () => {
  clearInterval(introTimer);
  finishIntro();
  openLogin();
});

$("backToIntro").addEventListener("click", () => {
  loginScreen.classList.add("hidden");
  introScreen.classList.remove("hidden");
});

document.querySelectorAll(".role-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".role-button").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    selectedRole = button.dataset.role;
  });
});

/* ==========================================
   LOGIN
========================================== */

$("loginForm").addEventListener("submit", event => {
  event.preventDefault();

  const username = $("username").value.trim();
  const password = $("password").value.trim();

  if (!username || !password) {
    alert("Please enter your username and password.");
    return;
  }

  currentUser = username;

  if (selectedRole === "student") {
    getPlayer();
  }

  loginScreen.classList.add("hidden");
  dashboardScreen.classList.remove("hidden");

  $("userName").textContent = currentUser;
  $("userAvatar").textContent =
    currentUser.charAt(0).toUpperCase();

  $("userRole").textContent =
    selectedRole === "student" ? "Student" : "Teacher";

  $("welcomeName").textContent = currentUser;
  $("teacherWelcome").textContent = currentUser;

  const teacher = selectedRole === "teacher";

  $("studentOverview").classList.toggle("hidden", teacher);
  $("teacherOverview").classList.toggle("hidden", !teacher);

  document.querySelectorAll(".teacher-only").forEach(item => {
    item.classList.toggle("hidden", !teacher);
  });

  refreshDashboard();
  showPage("overview");
});

/* ==========================================
   STUDENT DATA
========================================== */

function getStudentPlayers() {
  return Object.values(getPlayers()).filter(player => {
    return player.role !== "teacher";
  });
}

/* ==========================================
   REWARDS AND PROGRESS
========================================== */

function refreshDashboard() {
  let player = null;

  if (selectedRole === "student") {
    player = getPlayer();

    player.level = Math.floor(player.xp / 100) + 1;

    const players = getPlayers();
    players[currentUser] = player;

    saveData(STORAGE_KEY, players);
  }

  $("xpValue").textContent = player ? player.xp : 0;

  $("levelValue").textContent = player
    ? String(player.level).padStart(2, "0")
    : "01";

  $("scoreValue").textContent = player ? player.score : 0;

  const progress = player ? player.xp % 100 : 0;

  $("levelProgressBar").style.width = progress + "%";
  $("levelProgressText").textContent = progress + " / 100 XP";

  $("levelMessage").textContent =
    (100 - progress) + " XP to your next level.";

  const allPlayers = getStudentPlayers();
  const history = getHistory();

  $("teacherPlayers").textContent = allPlayers.length;
  $("teacherGames").textContent = history.length;

  const average = history.length
    ? Math.round(
        history.reduce(
          (sum, item) => sum + Number(item.score || 0),
          0
        ) / history.length
      )
    : 0;

  $("teacherAverage").textContent = average;

  $("teacherSummary").innerHTML =
    renderStudentTable(allPlayers);
}

/* ==========================================
   STUDENT TABLE
========================================== */

function renderStudentTable(players) {
  if (!players.length) {
    return '<p class="empty-state">No student records yet.</p>';
  }

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>STUDENT</th>
            <th>LEVEL</th>
            <th>XP</th>
            <th>SCORE</th>
            <th>GAMES</th>
          </tr>
        </thead>

        <tbody>
          ${players.map(player => `
            <tr>
              <td>${escapeHTML(player.name || "Explorer")}</td>
              <td>${Number(player.level) || 1}</td>
              <td>${Number(player.xp) || 0}</td>
              <td>${Number(player.score) || 0}</td>
              <td>${Number(player.games) || 0}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>`;
}

/* ==========================================
   HTML ESCAPE
========================================== */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

/* ==========================================
   ACHIEVEMENT DATA
========================================== */

const achievementList = [
  {
    id: "first",
    icon: "🎮",
    name: "First Adventure",
    description: "Complete your first game."
  },
  {
    id: "five",
    icon: "⭐",
    name: "Rising Explorer",
    description: "Complete five games."
  },
  {
    id: "xp100",
    icon: "💎",
    name: "XP Collector",
    description: "Collect 100 XP."
  },
  {
    id: "level5",
    icon: "🚀",
    name: "Space Explorer",
    description: "Reach level 5."
  },
  {
    id: "score500",
    icon: "🏆",
    name: "High Scorer",
    description: "Earn 500 total points."
  }
];

/* ==========================================
   ACHIEVEMENT NOTIFICATION
========================================== */

function showAchievementNotification(badges) {
  const notification = document.createElement("div");

  notification.className = "achievement-notification";

  notification.innerHTML = `
    <div class="achievement-notification-icon">🏆</div>

    <div>
      <strong>ACHIEVEMENT UNLOCKED!</strong>

      ${badges.map(badge => `
        <p>${badge.icon} ${escapeHTML(badge.name)}</p>
      `).join("")}
    </div>
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.classList.add("show");
  }, 100);

  setTimeout(() => {
    notification.remove();
  }, 4500);
}

/* ==========================================
   CHECK ACHIEVEMENTS
========================================== */

function checkAchievements(player) {
  const unlocked = getAchievements();

  const checks = {
    first: player.games >= 1,
    five: player.games >= 5,
    xp100: player.xp >= 100,
    level5: player.level >= 5,
    score500: player.score >= 500
  };

  const newBadges = [];

  Object.keys(checks).forEach(id => {
    const key = currentUser + "_" + id;

    if (checks[id] && !unlocked[key]) {
      unlocked[key] = {
        unlocked: true,
        date: new Date().toLocaleDateString("id-ID")
      };

      const badge = achievementList.find(
        item => item.id === id
      );

      if (badge) newBadges.push(badge);
    }
  });

  saveData(ACHIEVEMENT_KEY, unlocked);

  if (newBadges.length) {
    showAchievementNotification(newBadges);
  }
}

/* ==========================================
   RECORD GAME
========================================== */

function recordGame(game, score, xp, difficulty) {
  const players = getPlayers();

  const player = players[currentUser] || {
    name: currentUser,
    role: "student",
    xp: 0,
    score: 0,
    games: 0,
    level: 1
  };

  player.role = "student";
  player.xp = Number(player.xp || 0) + Number(xp || 0);
  player.score = Number(player.score || 0) + Number(score || 0);
  player.games = Number(player.games || 0) + 1;

  player.level = Math.floor(player.xp / 100) + 1;

  players[currentUser] = player;

  saveData(STORAGE_KEY, players);

  const history = getHistory();

  history.unshift({
    name: currentUser,
    game,
    score: Number(score || 0),
    xp: Number(xp || 0),
    difficulty,
    date: new Date().toLocaleString("id-ID")
  });

  saveData(HISTORY_KEY, history.slice(0, 200));

  checkAchievements(player);
  refreshDashboard();
}

/* ==========================================
   NAVIGATION
========================================== */

function showPage(page) {
  clearInterval(activeTimer);
  activeTimer = null;

  const titles = {
    overview: "Dashboard",
    quiz: "Quiz Arena",
    games: "Game Center",
    leaderboard: "Leaderboard",
    achievements: "Achievements",
    history: "Game History",
    teacher: "Teacher Dashboard"
  };

  $("pageTitle").textContent = titles[page] || "Dashboard";

  document.querySelectorAll(".side-link[data-page]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  $("studentOverview").classList.toggle(
    "hidden",
    page !== "overview" || selectedRole === "teacher"
  );

  $("teacherOverview").classList.toggle(
    "hidden",
    page !== "overview" || selectedRole !== "teacher"
  );

  dynamicPage.classList.add("hidden");

  if (page === "overview") {
    refreshDashboard();
    return;
  }

  if (page === "teacher" && selectedRole !== "teacher") {
    showPage("overview");
    return;
  }

  dynamicPage.classList.remove("hidden");

  if (page === "quiz") renderQuizSetup();
  if (page === "games") renderGameCenter();
  if (page === "leaderboard") renderLeaderboard();
  if (page === "achievements") renderAchievements();
  if (page === "history") renderHistory();
  if (page === "teacher") renderTeacherDashboard();
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    if (
      button.dataset.page === "teacher" &&
      selectedRole !== "teacher"
    ) return;

    showPage(button.dataset.page);
  });
});

document.addEventListener("click", event => {
  const go = event.target.closest("[data-go]");

  if (go) {
    showPage(go.dataset.go);
  }
});

$("logoutButton").addEventListener("click", () => {
  clearInterval(activeTimer);
  activeTimer = null;

  dashboardScreen.classList.add("hidden");
  loginScreen.classList.remove("hidden");

  $("password").value = "";
});

/* ==========================================
   GAME CENTER
========================================== */

function renderGameCenter() {
  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">ENTER YOUR PLAYGROUND</p>

      <h2>
        GAME <span style="color:var(--violet)">CENTER.</span>
      </h2>

      <p class="muted">
        Learn economics. Play smart. Earn rewards.
      </p>
    </div>

    <div class="game-toolbar">
      <label for="gameDifficulty">Difficulty level</label>

      <select id="gameDifficulty">
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
      </select>
    </div>

    <div class="game-center-grid">

      <article class="game-menu-card">
        <div class="game-menu-icon">🧩</div>
        <span class="game-tag">MEMORY CHALLENGE</span>
        <h3>Memory Match</h3>
        <p>Match economic terms with their correct definitions.</p>

        <div class="game-menu-info">
          <span>Memory skills</span>
          <span>Earn XP</span>
        </div>

        <button class="game-play-button" data-game="memory">
          PLAY GAME →
        </button>
      </article>

      <article class="game-menu-card">
        <div class="game-menu-icon">⚡</div>
        <span class="game-tag">SORTING CHALLENGE</span>
        <h3>Sorting Rush</h3>
        <p>Sort economic concepts into their correct categories.</p>

        <div class="game-menu-info">
          <span>Classification</span>
          <span>Earn XP</span>
        </div>

        <button class="game-play-button" data-game="sorting">
          PLAY GAME →
        </button>
      </article>

      <article class="game-menu-card">
        <div class="game-menu-icon">🔤</div>
        <span class="game-tag">WORD CHALLENGE</span>
        <h3>Word Scramble</h3>
        <p>Unscramble economics vocabulary before time runs out.</p>

        <div class="game-menu-info">
          <span>Vocabulary</span>
          <span>Earn XP</span>
        </div>

        <button class="game-play-button" data-game="word">
          PLAY GAME →
        </button>
      </article>

      <article class="game-menu-card">
        <div class="game-menu-icon">⚡</div>
        <span class="game-tag">KNOWLEDGE CHALLENGE</span>
        <h3>Quiz Arena</h3>
        <p>Challenge yourself with economics multiple-choice questions.</p>

        <div class="game-menu-info">
          <span>Multiple choice</span>
          <span>Earn XP</span>
        </div>

        <button class="game-play-button" data-game="quiz">
          PLAY GAME →
        </button>
      </article>

    </div>`;
}

/* ==========================================
   DIFFICULTY SETTINGS
========================================== */

const difficultySettings = {
  easy: {
    time: 25,
    lives: 3,
    count: 5,
    xp: 5
  },

  medium: {
    time: 18,
    lives: 3,
    count: 7,
    xp: 8
  },

  hard: {
    time: 12,
    lives: 2,
    count: 10,
    xp: 12
  }
};

function currentDifficulty() {
  return $("gameDifficulty")?.value || "easy";
}

dynamicPage.addEventListener("click", event => {
  const button = event.target.closest("[data-game]");

  if (!button) return;

  const difficulty = currentDifficulty();
  const game = button.dataset.game;

  if (game === "memory") startMemory(difficulty);
  if (game === "sorting") startSorting(difficulty);
  if (game === "word") startWord(difficulty);
  if (game === "quiz") startQuiz(difficulty);
});

/* ==========================================
   MEMORY MATCH
========================================== */

const memoryPairs = [
  ["PRODUKSI", "Kegiatan menghasilkan barang atau jasa."],
  ["DISTRIBUSI", "Kegiatan menyalurkan barang."],
  ["KONSUMSI", "Kegiatan menggunakan barang atau jasa."],
  ["KELANGKAAN", "Kebutuhan lebih besar daripada sumber daya."],
  ["INFLASI", "Kenaikan harga secara umum dan terus-menerus."],
  ["PAJAK", "Pungutan wajib berdasarkan undang-undang."],
  ["TABUNGAN", "Bagian pendapatan yang tidak dibelanjakan."],
  ["INVESTASI", "Penanaman modal untuk memperoleh keuntungan."]
];

let memoryState = {};

function startMemory(difficulty) {
  const pairs = memoryPairs.slice(
    0,
    difficulty === "easy" ? 4 :
    difficulty === "medium" ? 6 : 8
  );

  let cards = [];

  pairs.forEach((pair, index) => {
    cards.push({
      id: index,
      type: "term",
      pair: index,
      text: pair[0]
    });

    cards.push({
      id: index + 100,
      type: "definition",
      pair: index,
      text: pair[1]
    });
  });

  cards.sort(() => Math.random() - 0.5);

  memoryState = {
    cards,
    selected: [],
    matched: [],
    moves: 0,
    score: 0,
    xp: 0,
    locked: false,
    difficulty,
    finished: false
  };

  renderMemory();
}

function renderMemory() {
  dynamicPage.innerHTML = `
    <div class="game-panel">
      <button class="secondary-button" data-back-games>
        ← Game Center
      </button>

      <h2 style="margin-top:20px">🧩 Memory Match</h2>

      <p class="muted">
        Select two cards that belong to the same pair.
      </p>

      <div class="game-stats">
        <div class="game-stat">
          <small>PAIRS</small>
          <strong id="memoryPairs">
            0/${memoryState.cards.length / 2}
          </strong>
        </div>

        <div class="game-stat">
          <small>MOVES</small>
          <strong id="memoryMoves">0</strong>
        </div>

        <div class="game-stat">
          <small>SCORE</small>
          <strong id="memoryScore">0</strong>
        </div>

        <div class="game-stat">
          <small>XP</small>
          <strong id="memoryXP">0</strong>
        </div>
      </div>

      <div class="match-grid" id="memoryBoard">
        ${memoryState.cards.map(card => `
          <button class="match-card" data-memory="${card.id}">
            ?
          </button>
        `).join("")}
      </div>

      <div id="memoryFeedback" class="muted">
        Find all matching pairs!
      </div>
    </div>`;
}

dynamicPage.addEventListener("click", event => {
  if (event.target.closest("[data-back-games]")) {
    showPage("games");
    return;
  }

  const card = event.target.closest("[data-memory]");

  if (!card || memoryState.locked || memoryState.finished) {
    return;
  }

  const id = Number(card.dataset.memory);

  const selectedCard = memoryState.cards.find(
    item => item.id === id
  );

  if (
    !selectedCard ||
    memoryState.selected.includes(id) ||
    memoryState.matched.includes(selectedCard.pair)
  ) return;

  memoryState.selected.push(id);

  card.textContent = selectedCard.text;
  card.classList.add("selected");

  if (memoryState.selected.length === 2) {
    memoryState.moves++;

    const [firstId, secondId] = memoryState.selected;

    const first = memoryState.cards.find(
      item => item.id === firstId
    );

    const second = memoryState.cards.find(
      item => item.id === secondId
    );

    if (
      first.pair === second.pair &&
      first.type !== second.type
    ) {
      memoryState.matched.push(first.pair);
      memoryState.score += 10;
      memoryState.xp += 5;
      memoryState.selected = [];

      renderMemoryBoardUpdate();
      renderMemoryStats();

      if (
        memoryState.matched.length ===
        memoryState.cards.length / 2
      ) {
        finishMemory();
      }
    } else {
      memoryState.locked = true;

      const currentState = memoryState;

      setTimeout(() => {
        if (memoryState !== currentState) return;

        currentState.selected.forEach(cardId => {
          const element = dynamicPage.querySelector(
            `[data-memory="${cardId}"]`
          );

          if (element) {
            element.textContent = "?";
            element.classList.remove("selected");
          }
        });

        currentState.selected = [];
        currentState.locked = false;
      }, 700);
    }
  }

  renderMemoryStats();
});

function renderMemoryBoardUpdate() {
  memoryState.matched.forEach(pair => {
    memoryState.cards
      .filter(card => card.pair === pair)
      .forEach(card => {
        const element = dynamicPage.querySelector(
          `[data-memory="${card.id}"]`
        );

        if (element) {
          element.textContent = card.text;
          element.classList.add("matched");
        }
      });
  });
}

function renderMemoryStats() {
  if (!$("memoryMoves")) return;

  $("memoryPairs").textContent =
    memoryState.matched.length +
    "/" +
    memoryState.cards.length / 2;

  $("memoryMoves").textContent = memoryState.moves;
  $("memoryScore").textContent = memoryState.score;
  $("memoryXP").textContent = memoryState.xp;
}

function finishMemory() {
  if (memoryState.finished) return;

  memoryState.finished = true;

  recordGame(
    "Memory Match",
    memoryState.score,
    memoryState.xp,
    memoryState.difficulty
  );

  $("memoryFeedback").innerHTML = `
    <div class="result-card">
      <div class="result-icon">🏆</div>
      <h2>Universe Cleared!</h2>
      <p>You matched all the pairs.</p>
      <div class="result-score">
        ${memoryState.score} POINTS
      </div>
      <p>+${memoryState.xp} XP earned</p>

      <button class="primary-button" data-back-games>
        BACK TO GAME CENTER
      </button>
    </div>`;
}

/* ==========================================
   SORTING RUSH
========================================== */

const sortingQuestions = [
  { text: "Membuat barang atau jasa", category: "Produksi" },
  { text: "Menyalurkan barang kepada konsumen", category: "Distribusi" },
  { text: "Menggunakan barang untuk memenuhi kebutuhan", category: "Konsumsi" },
  { text: "Menyisihkan sebagian pendapatan", category: "Keuangan" },
  { text: "Membeli barang untuk dijual kembali", category: "Distribusi" },
  { text: "Mengolah bahan baku menjadi produk", category: "Produksi" },
  { text: "Membuat anggaran pengeluaran", category: "Keuangan" },
  { text: "Memakai jasa transportasi", category: "Konsumsi" },
  { text: "Mengirim barang ke toko", category: "Distribusi" },
  { text: "Membuat roti untuk dijual", category: "Produksi" }
];

let sortingState = {};

function startSorting(difficulty) {
  const count = difficultySettings[difficulty].count;

  const questions = sortingQuestions
    .slice(0, count)
    .sort(() => Math.random() - 0.5);

  sortingState = {
    questions,
    index: 0,
    score: 0,
    xp: 0,
    lives: difficultySettings[difficulty].lives,
    difficulty,
    finished: false
  };

  renderSorting();
}

function renderSorting() {
  const item = sortingState.questions[sortingState.index];

  if (!item) return finishSorting();

  dynamicPage.innerHTML = `
    <div class="game-panel">
      <button class="secondary-button" data-back-games>
        ← Game Center
      </button>

      <h2 style="margin-top:20px">⚡ Sorting Rush</h2>

      <p class="muted">
        Choose the correct category for each economic activity.
      </p>

      <div class="game-stats">
        <div class="game-stat">
          <small>QUESTION</small>
          <strong>
            ${sortingState.index + 1}/${sortingState.questions.length}
          </strong>
        </div>

        <div class="game-stat">
          <small>LIVES</small>
          <strong>${"❤️".repeat(sortingState.lives)}</strong>
        </div>

        <div class="game-stat">
          <small>SCORE</small>
          <strong>${sortingState.score}</strong>
        </div>

        <div class="game-stat">
          <small>XP</small>
          <strong>${sortingState.xp}</strong>
        </div>
      </div>

      <div class="question-card">
        <p class="section-label">SORT THIS ACTIVITY</p>
        <h3>${item.text}</h3>
      </div>

      <div class="answer-grid">
        ${["Produksi", "Distribusi", "Konsumsi", "Keuangan"].map(category => `
          <button class="answer-option" data-sort="${category}">
            ${category}
          </button>
        `).join("")}
      </div>

      <div id="sortingFeedback"></div>
    </div>`;
}

dynamicPage.addEventListener("click", event => {
  const answer = event.target.closest("[data-sort]");

  if (!answer || sortingState.finished) return;
  if (answer.disabled) return;

  const item = sortingState.questions[sortingState.index];

  if (!item) return;

  const currentState = sortingState;
  const correct = answer.dataset.sort === item.category;

  dynamicPage.querySelectorAll("[data-sort]").forEach(button => {
    button.disabled = true;

    if (button.dataset.sort === item.category) {
      button.classList.add("correct");
    }
  });

  if (correct) {
    currentState.score += 10;
    currentState.xp +=
      difficultySettings[currentState.difficulty].xp;

    $("sortingFeedback").innerHTML =
      '<div class="feedback good">Correct! Great job!</div>';
  } else {
    currentState.lives--;
    answer.classList.add("wrong");

    $("sortingFeedback").innerHTML = `
      <div class="feedback bad">
        Not quite! Correct answer: ${item.category}.
      </div>`;
  }

  setTimeout(() => {
    if (sortingState !== currentState || currentState.finished) {
      return;
    }

    currentState.index++;

    if (
      currentState.lives <= 0 ||
      currentState.index >= currentState.questions.length
    ) {
      finishSorting();
    } else {
      renderSorting();
    }
  }, 850);
});

function finishSorting() {
  if (sortingState.finished) return;

  sortingState.finished = true;

  const xp = sortingState.xp || 0;
  const score = sortingState.score || 0;

  recordGame(
    "Sorting Rush",
    score,
    xp,
    sortingState.difficulty || "easy"
  );

  dynamicPage.innerHTML = `
    <div class="result-card">
      <div class="result-icon">⚡</div>
      <h2>Sorting Complete!</h2>

      <p class="muted">
        Your classification challenge is finished.
      </p>

      <div class="result-score">${score} POINTS</div>
      <p>+${xp} XP earned</p>

      <button class="primary-button" data-back-games>
        BACK TO GAME CENTER
      </button>
    </div>`;
}

/* ==========================================
   WORD SCRAMBLE
========================================== */

const wordQuestions = [
  { word: "EKONOMI", hint: "Ilmu yang mempelajari pilihan manusia." },
  { word: "PRODUKSI", hint: "Kegiatan menghasilkan barang atau jasa." },
  { word: "INFLASI", hint: "Kenaikan harga secara umum." },
  { word: "KONSUMSI", hint: "Kegiatan menggunakan barang atau jasa." },
  { word: "DISTRIBUSI", hint: "Kegiatan menyalurkan barang." },
  { word: "KELANGKAAN", hint: "Kondisi terbatasnya sumber daya." },
  { word: "TABUNGAN", hint: "Uang yang disimpan untuk masa depan." },
  { word: "INVESTASI", hint: "Penanaman modal." },
  { word: "KOPERASI", hint: "Badan usaha berasaskan kekeluargaan." },
  { word: "PAJAK", hint: "Kontribusi wajib kepada negara." }
];

let wordState = {};

function scramble(word) {
  let result = word.split("");

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  if (result.join("") === word) {
    result.reverse();
  }

  return result.join("");
}

function startWord(difficulty) {
  const count = difficultySettings[difficulty].count;

  const questions = wordQuestions
    .slice(0, count)
    .sort(() => Math.random() - 0.5);

  wordState = {
    questions,
    index: 0,
    score: 0,
    xp: 0,
    lives: difficultySettings[difficulty].lives,
    difficulty,
    answered: false,
    finished: false
  };

  renderWord();
}

function renderWord() {
  const item = wordState.questions[wordState.index];

  if (!item) return finishWord();

  wordState.scrambled = scramble(item.word);
  wordState.answered = false;

  dynamicPage.innerHTML = `
    <div class="game-panel">
      <button class="secondary-button" data-back-games>
        ← Game Center
      </button>

      <h2 style="margin-top:20px">🔤 Word Scramble</h2>

      <p class="muted">
        Unscramble the letters to discover the economics word.
      </p>

      <div class="game-stats">
        <div class="game-stat">
          <small>QUESTION</small>
          <strong>
            ${wordState.index + 1}/${wordState.questions.length}
          </strong>
        </div>

        <div class="game-stat">
          <small>LIVES</small>
          <strong>${"❤️".repeat(wordState.lives)}</strong>
        </div>

        <div class="game-stat">
          <small>SCORE</small>
          <strong>${wordState.score}</strong>
        </div>

        <div class="game-stat">
          <small>XP</small>
          <strong>${wordState.xp}</strong>
        </div>
      </div>

      <div class="question-card">
        <p class="section-label">SCRAMBLED WORD</p>

        <div class="word-display">
          ${wordState.scrambled}
        </div>

        <p class="muted">Hint: ${item.hint}</p>
      </div>

      <input
        id="wordAnswer"
        class="game-input"
        placeholder="Type your answer..."
        autocomplete="off"
      >

      <button class="primary-button" id="submitWord">
        SUBMIT ANSWER →
      </button>

      <div id="wordFeedback"></div>
    </div>`;

  $("wordAnswer").focus();
}

dynamicPage.addEventListener("click", event => {
  if (event.target.closest("#submitWord")) {
    submitWordAnswer();
  }
});

dynamicPage.addEventListener("keydown", event => {
  if (
    event.key === "Enter" &&
    event.target.id === "wordAnswer"
  ) {
    submitWordAnswer();
  }
});

function submitWordAnswer() {
  if (wordState.answered || wordState.finished) return;

  const answer = $("wordAnswer").value.trim().toUpperCase();

  if (!answer) {
    $("wordFeedback").innerHTML =
      '<div class="feedback bad">Enter your answer first.</div>';

    return;
  }

  wordState.answered = true;

  const currentState = wordState;
  const item = currentState.questions[currentState.index];

  const correct = answer === item.word;

  $("wordAnswer").disabled = true;
  $("submitWord").disabled = true;

  if (correct) {
    currentState.score += 10;

    currentState.xp +=
      difficultySettings[currentState.difficulty].xp;

    $("wordFeedback").innerHTML =
      '<div class="feedback good">Excellent! Correct answer.</div>';
  } else {
    currentState.lives--;

    $("wordFeedback").innerHTML = `
      <div class="feedback bad">
        The correct word was ${item.word}.
      </div>`;
  }

  setTimeout(() => {
    if (wordState !== currentState || currentState.finished) {
      return;
    }

    currentState.index++;

    if (
      currentState.lives <= 0 ||
      currentState.index >= currentState.questions.length
    ) {
      finishWord();
    } else {
      renderWord();
    }
  }, 900);
}

function finishWord() {
  if (wordState.finished) return;

  wordState.finished = true;

  const score = wordState.score || 0;
  const xp = wordState.xp || 0;

  recordGame(
    "Word Scramble",
    score,
    xp,
    wordState.difficulty || "easy"
  );

  dynamicPage.innerHTML = `
    <div class="result-card">
      <div class="result-icon">🔤</div>
      <h2>Word Challenge Complete!</h2>

      <div class="result-score">${score} POINTS</div>
      <p>+${xp} XP earned</p>

      <button class="primary-button" data-back-games>
        BACK TO GAME CENTER
      </button>
    </div>`;
}

/* ==========================================
   QUIZ ARENA
========================================== */

const quizQuestions = [
  {
    q: "Ilmu ekonomi mempelajari tentang...",
    a: [
      "Cara memenuhi kebutuhan dengan sumber daya terbatas",
      "Cara mencetak uang",
      "Cara membuat semua barang gratis",
      "Cara menghilangkan kebutuhan"
    ],
    c: 0,
    e: "Ilmu ekonomi mempelajari pilihan dalam menggunakan sumber daya yang terbatas."
  },
  {
    q: "Kondisi ketika kebutuhan tidak terbatas sedangkan sumber daya terbatas disebut...",
    a: ["Inflasi", "Kelangkaan", "Distribusi", "Produksi"],
    c: 1,
    e: "Kelangkaan mendorong manusia menentukan prioritas."
  },
  {
    q: "Kegiatan menghasilkan barang atau jasa disebut...",
    a: ["Konsumsi", "Distribusi", "Produksi", "Investasi"],
    c: 2,
    e: "Produksi adalah kegiatan menghasilkan atau menambah nilai guna barang dan jasa."
  },
  {
    q: "Kegiatan menyalurkan barang dari produsen kepada konsumen disebut...",
    a: ["Distribusi", "Konsumsi", "Produksi", "Tabungan"],
    c: 0,
    e: "Distribusi menyalurkan barang dan jasa."
  },
  {
    q: "Biaya peluang adalah...",
    a: [
      "Semua biaya produksi",
      "Alternatif terbaik yang dikorbankan",
      "Harga barang",
      "Pajak yang dibayar"
    ],
    c: 1,
    e: "Biaya peluang merupakan nilai alternatif terbaik yang dilepaskan."
  },
  {
    q: "Kenaikan harga barang secara umum dan terus-menerus disebut...",
    a: ["Deflasi", "Kelangkaan", "Inflasi", "Konsumsi"],
    c: 2,
    e: "Inflasi adalah kenaikan harga umum dan berkelanjutan."
  },
  {
    q: "Pihak yang menggunakan barang dan jasa untuk memenuhi kebutuhan disebut...",
    a: ["Produsen", "Distributor", "Konsumen", "Investor"],
    c: 2,
    e: "Konsumen menggunakan barang atau jasa."
  },
  {
    q: "Bagian pendapatan yang tidak digunakan untuk konsumsi dapat disebut...",
    a: ["Tabungan", "Inflasi", "Pajak", "Produksi"],
    c: 0,
    e: "Tabungan adalah bagian pendapatan yang disimpan."
  },
  {
    q: "Pajak merupakan salah satu sumber penerimaan...",
    a: ["Rumah tangga", "Negara", "Konsumen", "Pedagang"],
    c: 1,
    e: "Pajak menjadi salah satu sumber penerimaan negara."
  },
  {
    q: "Badan usaha yang berasaskan kekeluargaan adalah...",
    a: ["Perseroan", "Koperasi", "Firma", "CV"],
    c: 1,
    e: "Koperasi berasaskan kekeluargaan dan gotong royong."
  }
];

let quizState = {};

function renderQuizSetup() {
  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">KNOWLEDGE CHALLENGE</p>
      <h2>⚡ Quiz Arena</h2>

      <p class="muted">
        Test your economics knowledge and earn XP.
      </p>
    </div>

    <div class="game-panel">
      <h3>Select Difficulty</h3>

      <div class="game-toolbar">
        <select id="quizDifficulty">
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>

        <button class="primary-button" id="startQuizButton">
          START QUIZ →
        </button>
      </div>

      <p class="muted">
        Easy: 25 seconds · Medium: 18 seconds · Hard: 12 seconds per question.
      </p>

      <p class="muted">
        You have limited lives. Correct answers earn points and XP.
      </p>
    </div>`;
}

dynamicPage.addEventListener("click", event => {
  if (event.target.closest("#startQuizButton")) {
    startQuiz($("quizDifficulty").value);
  }
});

function startQuiz(difficulty) {
  const settings = difficultySettings[difficulty];

  const questions = [...quizQuestions]
    .sort(() => Math.random() - 0.5)
    .slice(0, settings.count);

  quizState = {
    questions,
    index: 0,
    score: 0,
    xp: 0,
    lives: settings.lives,
    time: settings.time,
    difficulty,
    answered: false,
    correct: 0,
    finished: false
  };

  renderQuizQuestion();
}

function renderQuizQuestion() {
  clearInterval(activeTimer);

  const question = quizState.questions[quizState.index];

  if (!question) return finishQuiz();

  quizState.time =
    difficultySettings[quizState.difficulty].time;

  quizState.answered = false;

  dynamicPage.innerHTML = `
    <div class="game-panel">
      <button class="secondary-button" data-back-games>
        ← Exit Quiz
      </button>

      <h2 style="margin-top:20px">⚡ Quiz Arena</h2>

      <div class="game-stats">
        <div class="game-stat">
          <small>QUESTION</small>
          <strong>
            ${quizState.index + 1}/${quizState.questions.length}
          </strong>
        </div>

        <div class="game-stat">
          <small>LIVES</small>
          <strong>${"❤️".repeat(quizState.lives)}</strong>
        </div>

        <div class="game-stat">
          <small>SCORE</small>
          <strong>${quizState.score}</strong>
        </div>

        <div class="game-stat">
          <small>TIME</small>
          <strong id="quizTime">${quizState.time}s</strong>
        </div>
      </div>

      <div class="timer-track">
        <div id="quizTimerBar" style="width:100%"></div>
      </div>

      <div class="question-card">
        <p class="section-label">
          QUESTION ${quizState.index + 1}
        </p>

        <h3>${question.q}</h3>
      </div>

      <div class="answer-grid">
        ${question.a.map((answer, index) => `
          <button class="answer-option" data-answer="${index}">
            ${String.fromCharCode(65 + index)}. ${answer}
          </button>
        `).join("")}
      </div>

      <div id="quizFeedback"></div>

      <button id="nextQuizQuestion" class="primary-button hidden">
        NEXT QUESTION →
      </button>
    </div>`;

  const currentState = quizState;

  activeTimer = setInterval(() => {
    if (quizState !== currentState || currentState.finished) {
      clearInterval(activeTimer);
      return;
    }

    currentState.time--;

    if ($("quizTime")) {
      $("quizTime").textContent = currentState.time + "s";
    }

    if ($("quizTimerBar")) {
      $("quizTimerBar").style.width =
        (
          currentState.time /
          difficultySettings[currentState.difficulty].time *
          100
        ) + "%";
    }

    if (currentState.time <= 0) {
      answerQuiz(-1);
    }
  }, 1000);
}

dynamicPage.addEventListener("click", event => {
  const answer = event.target.closest("[data-answer]");

  if (answer) {
    answerQuiz(Number(answer.dataset.answer));
  }

  if (event.target.closest("#nextQuizQuestion")) {
    quizState.index++;

    if (
      quizState.lives <= 0 ||
      quizState.index >= quizState.questions.length
    ) {
      finishQuiz();
    } else {
      renderQuizQuestion();
    }
  }
});

function answerQuiz(selected) {
  if (quizState.answered || quizState.finished) return;

  quizState.answered = true;

  clearInterval(activeTimer);
  activeTimer = null;

  const question = quizState.questions[quizState.index];
  const correct = selected === question.c;

  dynamicPage.querySelectorAll("[data-answer]").forEach(button => {
    button.disabled = true;

    const index = Number(button.dataset.answer);

    if (index === question.c) {
      button.classList.add("correct");
    }

    if (index === selected && !correct) {
      button.classList.add("wrong");
    }
  });

  if (correct) {
    quizState.score += 10;

    quizState.xp +=
      difficultySettings[quizState.difficulty].xp;

    quizState.correct++;

    $("quizFeedback").innerHTML = `
      <div class="feedback good">
        Correct! ${question.e}
      </div>`;
  } else {
    quizState.lives--;

    $("quizFeedback").innerHTML = `
      <div class="feedback bad">
        ${selected === -1 ? "Time is up!" : "Incorrect answer."}
        ${question.e}
      </div>`;
  }

  $("nextQuizQuestion").classList.remove("hidden");

  $("nextQuizQuestion").textContent =
    quizState.index === quizState.questions.length - 1 ||
    quizState.lives <= 0
      ? "VIEW RESULT →"
      : "NEXT QUESTION →";
}

function finishQuiz() {
  if (quizState.finished) return;

  quizState.finished = true;

  clearInterval(activeTimer);
  activeTimer = null;

  const score = quizState.score || 0;
  const xp = quizState.xp || 0;

  recordGame(
    "Quiz Arena",
    score,
    xp,
    quizState.difficulty || "easy"
  );

  dynamicPage.innerHTML = `
    <div class="result-card">
      <div class="result-icon">🏆</div>
      <h2>Quiz Completed!</h2>

      <p class="muted">
        You answered ${quizState.correct || 0} questions correctly.
      </p>

      <div class="result-score">${score} POINTS</div>
      <p>+${xp} XP earned</p>

      <button class="primary-button" data-back-games>
        BACK TO GAME CENTER
      </button>
    </div>`;
}

/* ==========================================
   LEADERBOARD - ALL PLAYERS
========================================== */

function renderLeaderboard() {
  const players = getStudentPlayers().sort((a, b) => {
    const scoreDifference =
      Number(b.score || 0) - Number(a.score || 0);

    if (scoreDifference !== 0) {
      return scoreDifference;
    }

    return Number(b.xp || 0) - Number(a.xp || 0);
  });

  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">ALL EXPLORERS</p>
      <h2>🏆 Leaderboard</h2>

      <p class="muted">
        All players ranked by their total scores.
      </p>
    </div>

    <div class="content-card table-wrap">
      ${players.length ? `
        <table>
          <thead>
            <tr>
              <th>RANK</th>
              <th>PLAYER</th>
              <th>LEVEL</th>
              <th>XP</th>
              <th>SCORE</th>
            </tr>
          </thead>

          <tbody>
            ${players.map((player, index) => `
              <tr>
                <td>
                  ${
                    index === 0 ? "🥇" :
                    index === 1 ? "🥈" :
                    index === 2 ? "🥉" :
                    index + 1
                  }
                </td>

                <td>${escapeHTML(player.name || "Explorer")}</td>
                <td>${Number(player.level) || 1}</td>
                <td>${Number(player.xp) || 0}</td>
                <td>${Number(player.score) || 0}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      ` : `
        <p class="empty-state">
          No player records yet. Complete a game to appear here!
        </p>
      `}
    </div>`;
}

/* ==========================================
   ACHIEVEMENT COLLECTION
========================================== */

function renderAchievements() {
  const unlocked = getAchievements();

  const total = achievementList.length;

  const collected = achievementList.filter(item => {
    return !!unlocked[currentUser + "_" + item.id];
  }).length;

  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">YOUR COLLECTION</p>
      <h2>🏅 Achievement Collection</h2>

      <p class="muted">
        Unlock badges as you progress through your journey.
      </p>
    </div>

    <div class="content-card achievement-progress">
      <div class="achievement-progress-info">
        <strong>YOUR COLLECTION PROGRESS</strong>
        <strong>${collected}/${total}</strong>
      </div>

      <div class="achievement-progress-track">
        <div
          class="achievement-progress-fill"
          style="width:${collected / total * 100}%"
        ></div>
      </div>

      <p class="muted">
        ${total - collected} more badges waiting to be unlocked.
      </p>
    </div>

    <div class="achievement-grid">
      ${achievementList.map(item => {
        const data = unlocked[currentUser + "_" + item.id];

        const isUnlocked = !!data;

        const earnedDate =
          typeof data === "object" && data.date
            ? data.date
            : "Previously unlocked";

        return `
          <article class="achievement-card ${
            isUnlocked ? "unlocked" : "locked"
          }">

            <div class="icon">
              ${isUnlocked ? item.icon : "🔒"}
            </div>

            <h3>${item.name}</h3>

            <p>${item.description}</p>

            <p class="achievement-status">
              ${isUnlocked ? "✓ UNLOCKED" : "🔒 LOCKED"}
            </p>

            ${isUnlocked ? `
              <small>
                Earned: ${escapeHTML(earnedDate)}
              </small>
            ` : ""}

          </article>`;
      }).join("")}
    </div>`;
}

/* ==========================================
   GAME HISTORY
========================================== */

function renderHistory() {
  const history = getHistory().filter(item => {
    return item.name === currentUser;
  });

  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">YOUR JOURNEY LOG</p>
      <h2>📜 Game History</h2>

      <p class="muted">
        Review your completed games and rewards.
      </p>
    </div>

    <div class="content-card table-wrap">
      ${history.length ? `
        <table>
          <thead>
            <tr>
              <th>GAME</th>
              <th>DIFFICULTY</th>
              <th>SCORE</th>
              <th>XP</th>
              <th>DATE</th>
            </tr>
          </thead>

          <tbody>
            ${history.map(item => `
              <tr>
                <td>${escapeHTML(item.game)}</td>
                <td>${escapeHTML(item.difficulty)}</td>
                <td>${Number(item.score) || 0}</td>
                <td>+${Number(item.xp) || 0}</td>
                <td>${escapeHTML(item.date)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      ` : `
        <p class="empty-state">
          Your game history will appear here.
        </p>
      `}
    </div>`;
}

/* ==========================================
   TEACHER DASHBOARD
========================================== */

function renderTeacherDashboard() {
  if (selectedRole !== "teacher") {
    showPage("overview");
    return;
  }

  const players = getStudentPlayers().sort((a, b) => {
    const scoreDifference =
      Number(b.score || 0) - Number(a.score || 0);

    if (scoreDifference !== 0) {
      return scoreDifference;
    }

    return Number(b.xp || 0) - Number(a.xp || 0);
  });

  const history = getHistory();

  const totalPlayers = players.length;

  const totalGames = history.length;

  const totalScore = players.reduce(
    (total, player) => {
      return total + Number(player.score || 0);
    },
    0
  );

  const averageScore = totalPlayers
    ? Math.round(totalScore / totalPlayers)
    : 0;

  const topStudent = players[0];

  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">TEACHER CONTROL CENTER</p>
      <h2>📊 Student Monitoring</h2>

      <p class="muted">
        Monitor student performance and learning progress.
      </p>
    </div>

    <div class="game-stats">

      <div class="game-stat">
        <small>TOTAL STUDENTS</small>
        <strong>${totalPlayers}</strong>
      </div>

      <div class="game-stat">
        <small>TOTAL GAMES</small>
        <strong>${totalGames}</strong>
      </div>

      <div class="game-stat">
        <small>AVERAGE SCORE</small>
        <strong>${averageScore}</strong>
      </div>

      <div class="game-stat">
        <small>TOP STUDENT</small>
        <strong style="font-size:16px">
          ${topStudent
            ? escapeHTML(topStudent.name || "Explorer")
            : "-"}
        </strong>
      </div>

    </div>

    <div class="content-card">
      <div class="page-heading">
        <p class="section-label">STUDENT PERFORMANCE</p>
        <h3>🏆 Student Ranking</h3>

        <p class="muted">
          All students ranked by total score.
        </p>
      </div>

      <div class="table-wrap">
        ${players.length ? `
          <table>
            <thead>
              <tr>
                <th>RANK</th>
                <th>STUDENT</th>
                <th>LEVEL</th>
                <th>XP</th>
                <th>SCORE</th>
                <th>GAMES</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              ${players.map((player, index) => {
                const score = Number(player.score) || 0;
                const games = Number(player.games) || 0;

                const status =
                  score >= 500
                    ? "Excellent"
                    : score >= 200
                    ? "Good"
                    : "Needs Practice";

                return `
                  <tr>
                    <td>
                      ${
                        index === 0 ? "🥇" :
                        index === 1 ? "🥈" :
                        index === 2 ? "🥉" :
                        index + 1
                      }
                    </td>

                    <td>
                      ${escapeHTML(player.name || "Explorer")}
                    </td>

                    <td>${Number(player.level) || 1}</td>
                    <td>${Number(player.xp) || 0}</td>
                    <td>${score}</td>
                    <td>${games}</td>
                    <td>${status}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        ` : `
          <p class="empty-state">
            No student data available yet.
          </p>
        `}
      </div>
    </div>

    <div class="content-card" style="margin-top:18px">
      <div class="page-heading">
        <p class="section-label">LEARNING ACTIVITY</p>
        <h3>🕹️ Recent Game Activities</h3>

        <p class="muted">
          Review the latest student game results.
        </p>
      </div>

      ${renderRecentActivities()}
    </div>`;
}

/* ==========================================
   RECENT ACTIVITIES
========================================== */

function renderRecentActivities() {
  const history = getHistory().slice(0, 30);

  if (!history.length) {
    return `
      <p class="empty-state">
        No activities recorded yet.
      </p>`;
  }

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>STUDENT</th>
            <th>GAME</th>
            <th>SCORE</th>
            <th>XP</th>
            <th>DATE</th>
          </tr>
        </thead>

        <tbody>
          ${history.map(item => `
            <tr>
              <td>${escapeHTML(item.name || "Explorer")}</td>
              <td>${escapeHTML(item.game || "Game")}</td>
              <td>${Number(item.score) || 0}</td>
              <td>+${Number(item.xp) || 0}</td>
              <td>${escapeHTML(item.date || "-")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>`;
}

/* ==========================================
   ACHIEVEMENT STYLE
========================================== */

const achievementStyle = document.createElement("style");

achievementStyle.textContent = `
  .achievement-notification {
    position: fixed;
    top: 25px;
    right: 25px;
    z-index: 99999;
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 18px 22px;
    background: #22233f;
    border: 1px solid #f3c66b;
    border-radius: 14px;
    color: white;
    box-shadow: 0 10px 35px rgba(0,0,0,.4);
    opacity: 0;
    transform: translateX(120%);
    transition: .4s ease;
    max-width: 340px;
  }

  .achievement-notification.show {
    opacity: 1;
    transform: translateX(0);
  }

  .achievement-notification-icon {
    font-size: 35px;
  }

  .achievement-notification strong {
    color: #f3c66b;
    font-size: 12px;
  }

  .achievement-notification p {
    margin: 5px 0 0;
  }

  .achievement-progress {
    margin-bottom: 22px;
  }

  .achievement-progress-info {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 12px;
  }

  .achievement-progress-track {
    height: 9px;
    background: #363650;
    border-radius: 20px;
    overflow: hidden;
    margin-bottom: 12px;
  }

  .achievement-progress-fill {
    height: 100%;
    background: #f3c66b;
    border-radius: 20px;
    transition: width .5s ease;
  }

  .achievement-card.unlocked {
    border: 1px solid #f3c66b;
  }

  .achievement-card.locked {
    opacity: .55;
    filter: grayscale(.8);
  }

  .achievement-status {
    color: #f3c66b;
    font-weight: bold;
    margin-top: 12px;
  }

  @media(max-width:600px) {
    .achievement-notification {
      top: 12px;
      right: 12px;
      left: 12px;
      max-width: none;
    }
  }
`;

document.head.appendChild(achievementStyle);

/* ==========================================
   INITIALIZE
========================================== */

console.log("FINANCEVERSE universe is ready.");

/* ==========================================
   FINANCEVERSE - TEACHER QUESTION MANAGEMENT
   Tambahkan di bagian paling bawah script.js
========================================== */

const QUESTION_STORAGE_KEY = "financeverseManagedQuestions";
let editingQuestionId = null;

/* LOAD QUESTIONS */

function getManagedQuestions() {
  let saved = readStorage(QUESTION_STORAGE_KEY, null);

  if (!Array.isArray(saved)) {
    saved = quizQuestions.map((q, index) => ({
      id: "default_" + index,
      q: q.q,
      a: [...q.a],
      c: q.c,
      e: q.e,
      difficulty: "all"
    }));

    saveData(QUESTION_STORAGE_KEY, saved);
  }

  return saved;
}

function saveManagedQuestions(questions) {
  saveData(QUESTION_STORAGE_KEY, questions);
}

/* QUESTION MANAGEMENT INTERFACE */

function renderQuestionManager() {
  if (selectedRole !== "teacher") return "";

  const questions = getManagedQuestions();

  return `
    <div class="content-card" id="questionManagement"
         style="margin-top:20px">

      <div class="page-heading">
        <p class="section-label">TEACHER CONTROL CENTER</p>
        <h3>📝 Question Management</h3>
        <p class="muted">
          Create, edit, and manage Quiz Arena questions.
        </p>
      </div>

      <div class="game-stats">
        <div class="game-stat">
          <small>TOTAL QUESTIONS</small>
          <strong>${questions.length}</strong>
        </div>

        <div class="game-stat">
          <small>EASY</small>
          <strong>${questions.filter(q =>
            q.difficulty === "easy" || q.difficulty === "all"
          ).length}</strong>
        </div>

        <div class="game-stat">
          <small>MEDIUM</small>
          <strong>${questions.filter(q =>
            q.difficulty === "medium" || q.difficulty === "all"
          ).length}</strong>
        </div>

        <div class="game-stat">
          <small>HARD</small>
          <strong>${questions.filter(q =>
            q.difficulty === "hard" || q.difficulty === "all"
          ).length}</strong>
        </div>
      </div>

      <div class="question-card" style="margin-top:20px">
        <h3 id="questionFormTitle">➕ Add New Question</h3>

        <form id="managedQuestionForm">

          <label>Question</label>
          <textarea
            id="managedQuestionText"
            required
            rows="3"
            placeholder="Write your economics question..."
            class="game-input"
            style="width:100%;margin:10px 0"
          ></textarea>

          <label>Answer Option A</label>
          <input
            id="managedAnswer0"
            class="game-input"
            required
            placeholder="Option A"
            style="width:100%;margin:10px 0"
          >

          <label>Answer Option B</label>
          <input
            id="managedAnswer1"
            class="game-input"
            required
            placeholder="Option B"
            style="width:100%;margin:10px 0"
          >

          <label>Answer Option C</label>
          <input
            id="managedAnswer2"
            class="game-input"
            required
            placeholder="Option C"
            style="width:100%;margin:10px 0"
          >

          <label>Answer Option D</label>
          <input
            id="managedAnswer3"
            class="game-input"
            required
            placeholder="Option D"
            style="width:100%;margin:10px 0"
          >

          <label>Correct Answer</label>
          <select
            id="managedCorrectAnswer"
            class="game-input"
            style="width:100%;margin:10px 0"
          >
            <option value="0">A</option>
            <option value="1">B</option>
            <option value="2">C</option>
            <option value="3">D</option>
          </select>

          <label>Difficulty</label>
          <select
            id="managedDifficulty"
            class="game-input"
            style="width:100%;margin:10px 0"
          >
            <option value="all">All Levels</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <label>Explanation / Discussion</label>
          <textarea
            id="managedExplanation"
            class="game-input"
            rows="3"
            placeholder="Explain why the answer is correct..."
            style="width:100%;margin:10px 0"
          ></textarea>

          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:15px">
            <button type="submit" class="primary-button">
              💾 SAVE QUESTION
            </button>

            <button
              type="button"
              class="secondary-button"
              id="cancelQuestionEdit"
            >
              CANCEL
            </button>
          </div>

        </form>
      </div>

      <div class="page-heading" style="margin-top:25px">
        <p class="section-label">QUESTION DATABASE</p>
        <h3>📚 Existing Questions</h3>
      </div>

      <div id="managedQuestionList">
        ${renderManagedQuestionList(questions)}
      </div>

    </div>
  `;
}

/* DISPLAY QUESTION LIST */

function renderManagedQuestionList(questions) {
  if (!questions.length) {
    return '<p class="empty-state">No questions available.</p>';
  }

  return questions.map((question, index) => `
    <div class="question-card" style="margin-bottom:15px">

      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">

        <strong>
          ${index + 1}. ${escapeHTML(question.q)}
        </strong>

        <span class="game-tag">
          ${escapeHTML(question.difficulty || "all").toUpperCase()}
        </span>

      </div>

      <div style="margin-top:12px">
        ${question.a.map((answer, i) => `
          <p style="margin:7px 0">
            <strong>${String.fromCharCode(65 + i)}.</strong>
            ${escapeHTML(answer)}
            ${i === Number(question.c)
              ? '<span style="color:#f3c66b"> ✓ CORRECT</span>'
              : ""}
          </p>
        `).join("")}
      </div>

      <p class="muted" style="margin-top:10px">
        Explanation: ${escapeHTML(question.e || "-")}
      </p>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:15px">

        <button
          class="secondary-button"
          data-question-edit="${escapeHTML(question.id)}"
        >
          ✏️ EDIT
        </button>

        <button
          class="secondary-button"
          data-question-delete="${escapeHTML(question.id)}"
        >
          🗑️ DELETE
        </button>

      </div>

    </div>
  `).join("");
}

/* RESET QUESTION FORM */

function resetQuestionForm() {
  editingQuestionId = null;

  const form = $("managedQuestionForm");

  if (form) form.reset();

  if ($("questionFormTitle")) {
    $("questionFormTitle").textContent = "➕ Add New Question";
  }

  const submit = document.querySelector(
    '#managedQuestionForm button[type="submit"]'
  );

  if (submit) submit.textContent = "💾 SAVE QUESTION";
}

/* EDIT QUESTION */

function editManagedQuestion(id) {
  if (selectedRole !== "teacher") return;

  const question = getManagedQuestions().find(
    item => String(item.id) === String(id)
  );

  if (!question) return;

  editingQuestionId = question.id;

  $("managedQuestionText").value = question.q;
  $("managedAnswer0").value = question.a[0] || "";
  $("managedAnswer1").value = question.a[1] || "";
  $("managedAnswer2").value = question.a[2] || "";
  $("managedAnswer3").value = question.a[3] || "";
  $("managedCorrectAnswer").value = question.c;
  $("managedDifficulty").value = question.difficulty || "all";
  $("managedExplanation").value = question.e || "";

  $("questionFormTitle").textContent = "✏️ Edit Question";

  const submit = document.querySelector(
    '#managedQuestionForm button[type="submit"]'
  );

  if (submit) submit.textContent = "💾 UPDATE QUESTION";

  $("managedQuestionForm").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

/* DELETE QUESTION */

function deleteManagedQuestion(id) {
  if (selectedRole !== "teacher") return;

  const confirmed = confirm(
    "Are you sure you want to delete this question?"
  );

  if (!confirmed) return;

  const questions = getManagedQuestions().filter(
    item => String(item.id) !== String(id)
  );

  saveManagedQuestions(questions);

  renderTeacherDashboard();
}

/* SAVE NEW OR UPDATED QUESTION */

dynamicPage.addEventListener("submit", event => {
  if (event.target.id !== "managedQuestionForm") return;

  event.preventDefault();

  if (selectedRole !== "teacher") return;

  const questionText = $("managedQuestionText").value.trim();

  const answers = [
    $("managedAnswer0").value.trim(),
    $("managedAnswer1").value.trim(),
    $("managedAnswer2").value.trim(),
    $("managedAnswer3").value.trim()
  ];

  const correctAnswer = Number(
    $("managedCorrectAnswer").value
  );

  const explanation = $("managedExplanation").value.trim();

  if (!questionText || answers.some(answer => !answer)) {
    alert("Please complete the question and all four answer options.");
    return;
  }

  const questions = getManagedQuestions();

  const questionData = {
    id: editingQuestionId || (
      "question_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8)
    ),
    q: questionText,
    a: answers,
    c: correctAnswer,
    e: explanation,
    difficulty: $("managedDifficulty").value
  };

  if (editingQuestionId) {
    const index = questions.findIndex(
      item => String(item.id) === String(editingQuestionId)
    );

    if (index !== -1) {
      questions[index] = questionData;
    }
  } else {
    questions.push(questionData);
  }

  saveManagedQuestions(questions);

  alert(
    editingQuestionId
      ? "Question updated successfully!"
      : "New question added successfully!"
  );

  renderTeacherDashboard();
});

/* QUESTION MANAGEMENT BUTTONS */

dynamicPage.addEventListener("click", event => {
  const editButton = event.target.closest("[data-question-edit]");
  const deleteButton = event.target.closest("[data-question-delete]");

  if (editButton) {
    editManagedQuestion(editButton.dataset.questionEdit);
  }

  if (deleteButton) {
    deleteManagedQuestion(deleteButton.dataset.questionDelete);
  }

  if (event.target.closest("#cancelQuestionEdit")) {
    resetQuestionForm();
  }
});

/* REPLACE TEACHER DASHBOARD */

renderTeacherDashboard = function() {
  if (selectedRole !== "teacher") {
    showPage("overview");
    return;
  }

  const players = getStudentPlayers().sort((a, b) => {
    const scoreDifference =
      Number(b.score || 0) - Number(a.score || 0);

    if (scoreDifference !== 0) return scoreDifference;

    return Number(b.xp || 0) - Number(a.xp || 0);
  });

  const history = getHistory();

  const totalPlayers = players.length;
  const totalGames = history.length;

  const totalScore = players.reduce(
    (total, player) => total + Number(player.score || 0),
    0
  );

  const averageScore = totalPlayers
    ? Math.round(totalScore / totalPlayers)
    : 0;

  const topStudent = players[0];

  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">TEACHER CONTROL CENTER</p>
      <h2>📊 Student Monitoring</h2>
      <p class="muted">
        Monitor student performance and manage learning questions.
      </p>
    </div>

    <div class="game-stats">

      <div class="game-stat">
        <small>TOTAL STUDENTS</small>
        <strong>${totalPlayers}</strong>
      </div>

      <div class="game-stat">
        <small>TOTAL GAMES</small>
        <strong>${totalGames}</strong>
      </div>

      <div class="game-stat">
        <small>AVERAGE SCORE</small>
        <strong>${averageScore}</strong>
      </div>

      <div class="game-stat">
        <small>TOP STUDENT</small>
        <strong style="font-size:16px">
          ${topStudent
            ? escapeHTML(topStudent.name || "Explorer")
            : "-"}
        </strong>
      </div>

    </div>

    <div class="content-card">
      <div class="page-heading">
        <p class="section-label">STUDENT PERFORMANCE</p>
        <h3>🏆 Student Ranking</h3>
      </div>

      ${renderStudentTable(players)}
    </div>

    <div class="content-card" style="margin-top:18px">
      <div class="page-heading">
        <p class="section-label">LEARNING ACTIVITY</p>
        <h3>🕹️ Recent Game Activities</h3>
      </div>

      ${renderRecentActivities()}
    </div>

    ${renderQuestionManager()}
  `;
};

/* REPLACE QUIZ SETUP */

renderQuizSetup = function() {
  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">KNOWLEDGE CHALLENGE</p>
      <h2>⚡ Quiz Arena</h2>

      <p class="muted">
        Test your economics knowledge and earn XP.
      </p>
    </div>

    <div class="game-panel">
      <h3>Select Difficulty</h3>

      <div class="game-toolbar">
        <select id="quizDifficulty">
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>

        <button class="primary-button" id="startQuizButton">
          START QUIZ →
        </button>
      </div>

      <p class="muted">
        Easy: 25 seconds · Medium: 18 seconds · Hard: 12 seconds per question.
      </p>

      <p class="muted">
        You have limited lives. Correct answers earn points and XP.
      </p>
    </div>`;
};

/* REPLACE QUIZ START FUNCTION */

startQuiz = function(difficulty) {
  const settings = difficultySettings[difficulty];

  const allQuestions = getManagedQuestions();

  let availableQuestions = allQuestions.filter(question => {
    return question.difficulty === "all" ||
           question.difficulty === difficulty;
  });

  if (!availableQuestions.length) {
    alert("There are no questions for this difficulty yet.");
    return;
  }

  availableQuestions = [...availableQuestions]
    .sort(() => Math.random() - 0.5);

  const questions = availableQuestions.slice(
    0,
    Math.min(settings.count, availableQuestions.length)
  );

  quizState = {
    questions,
    index: 0,
    score: 0,
    xp: 0,
    lives: settings.lives,
    time: settings.time,
    difficulty,
    answered: false,
    correct: 0,
    finished: false
  };

  renderQuizQuestion();
};

console.log("FINANCEVERSE Question Management is ready.");

/* ==========================================
   FINANCEVERSE - FINAL ROLE ACCESS CONTROL
   STUDENT & TEACHER SEPARATION
========================================== */

/* 1. ATUR TAMPILAN MENU BERDASARKAN ROLE */

function applyRoleAccess() {
  const isTeacher = selectedRole === "teacher";

  document.querySelectorAll(".student-only").forEach(element => {
    element.classList.toggle("hidden", isTeacher);
  });

  document.querySelectorAll(".teacher-only").forEach(element => {
    element.classList.toggle("hidden", !isTeacher);
  });

  $("userRole").textContent = isTeacher ? "Teacher" : "Student";
}

/* Terapkan setelah proses login yang sudah ada */
$("loginForm").addEventListener("submit", () => {
  setTimeout(() => {
    applyRoleAccess();
    showPage("overview");
  }, 0);
});

/* 2. BATASI AKSES HALAMAN */

const originalShowPage = showPage;

showPage = function(page) {
  const studentPages = [
    "quiz",
    "games",
    "leaderboard",
    "achievements",
    "history"
  ];

  if (
    selectedRole === "teacher" &&
    studentPages.includes(page)
  ) {
    alert("This feature is only available for students.");
    originalShowPage("overview");
    return;
  }

  if (
    selectedRole === "student" &&
    page === "teacher"
  ) {
    originalShowPage("overview");
    return;
  }

  originalShowPage(page);
};

/* 3. PASTIKAN GURU TIDAK BISA MENDAPATKAN XP */

const originalRecordGame = recordGame;

recordGame = function(game, score, xp, difficulty) {
  if (selectedRole !== "student") {
    console.warn("Teacher accounts cannot record game results.");
    return;
  }

  originalRecordGame(game, score, xp, difficulty);
};

/* 4. LINDUNGI SEMUA FUNGSI PERMAINAN */

const originalStartMemory = startMemory;
startMemory = function(difficulty) {
  if (selectedRole !== "student") return;
  originalStartMemory(difficulty);
};

const originalStartSorting = startSorting;
startSorting = function(difficulty) {
  if (selectedRole !== "student") return;
  originalStartSorting(difficulty);
};

const originalStartWord = startWord;
startWord = function(difficulty) {
  if (selectedRole !== "student") return;
  originalStartWord(difficulty);
};

/* startQuiz sudah menggunakan soal dari guru */
const originalStartQuiz = startQuiz;
startQuiz = function(difficulty) {
  if (selectedRole !== "student") return;
  originalStartQuiz(difficulty);
};

/* 5. FILTER AKTIVITAS KHUSUS SISWA */

function getStudentHistory() {
  const studentNames = new Set(
    getStudentPlayers().map(player => player.name)
  );

  return getHistory().filter(item => {
    return studentNames.has(item.name);
  });
}

/* 6. PERBARUI RECENT ACTIVITIES */

renderRecentActivities = function() {
  const history = getStudentHistory().slice(0, 30);

  if (!history.length) {
    return `
      <p class="empty-state">
        No student activities recorded yet.
      </p>`;
  }

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>STUDENT</th>
            <th>GAME</th>
            <th>SCORE</th>
            <th>XP</th>
            <th>DATE</th>
          </tr>
        </thead>

        <tbody>
          ${history.map(item => `
            <tr>
              <td>${escapeHTML(item.name || "Explorer")}</td>
              <td>${escapeHTML(item.game || "Game")}</td>
              <td>${Number(item.score) || 0}</td>
              <td>+${Number(item.xp) || 0}</td>
              <td>${escapeHTML(item.date || "-")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>`;
};

/* 7. PERBARUI DASHBOARD GURU */

renderTeacherDashboard = function() {
  if (selectedRole !== "teacher") {
    showPage("overview");
    return;
  }

  const players = getStudentPlayers().sort((a, b) => {
    const difference =
      Number(b.score || 0) - Number(a.score || 0);

    return difference ||
      Number(b.xp || 0) - Number(a.xp || 0);
  });

  const history = getStudentHistory();

  const totalPlayers = players.length;
  const totalGames = history.length;

  const totalScore = players.reduce(
    (total, player) =>
      total + Number(player.score || 0),
    0
  );

  const averageScore = totalPlayers
    ? Math.round(totalScore / totalPlayers)
    : 0;

  const topStudent = players[0];

  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">TEACHER CONTROL CENTER</p>
      <h2>📊 Student Monitoring</h2>
      <p class="muted">
        Monitor student performance and manage learning questions.
      </p>
    </div>

    <div class="game-stats">
      <div class="game-stat">
        <small>TOTAL STUDENTS</small>
        <strong>${totalPlayers}</strong>
      </div>

      <div class="game-stat">
        <small>TOTAL GAMES</small>
        <strong>${totalGames}</strong>
      </div>

      <div class="game-stat">
        <small>AVERAGE SCORE</small>
        <strong>${averageScore}</strong>
      </div>

      <div class="game-stat">
        <small>TOP STUDENT</small>
        <strong style="font-size:16px">
          ${topStudent
            ? escapeHTML(topStudent.name || "Explorer")
            : "-"}
        </strong>
      </div>
    </div>

    <div class="content-card">
      <div class="page-heading">
        <p class="section-label">STUDENT PERFORMANCE</p>
        <h3>🏆 Student Ranking</h3>
      </div>

      ${renderStudentTable(players)}
    </div>

    <div class="content-card" style="margin-top:18px">
      <div class="page-heading">
        <p class="section-label">LEARNING ACTIVITY</p>
        <h3>🕹️ Recent Game Activities</h3>
      </div>

      ${renderRecentActivities()}
    </div>

    ${renderQuestionManager()}
  `;
};

/* 8. PASTIKAN QUIZ ARENA HANYA UNTUK SISWA */

const originalRenderQuizSetup = renderQuizSetup;
renderQuizSetup = function() {
  if (selectedRole !== "student") {
    showPage("overview");
    return;
  }

  originalRenderQuizSetup();
};

/* 9. PASTIKAN GAME CENTER HANYA UNTUK SISWA */

const originalRenderGameCenter = renderGameCenter;
renderGameCenter = function() {
  if (selectedRole !== "student") {
    showPage("overview");
    return;
  }

  originalRenderGameCenter();
};

/* 10. LOGOUT DAN RESET TAMPILAN */

$("logoutButton").addEventListener("click", () => {
  clearInterval(activeTimer);
  activeTimer = null;

  selectedRole = "student";

  document.querySelectorAll(".role-button").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.role === "student"
    );
  });

  applyRoleAccess();
});

/* 11. SELESAI */

console.log("FINANCEVERSE Role Access Control is ready.");

/* ==========================================
   FINANCEVERSE - QUESTION MANAGEMENT UPGRADE
   SEARCH + FILTER + VALIDATION
========================================== */

let questionSearchTerm = "";
let questionDifficultyFilter = "all";

/* TAMBAHKAN SEARCH DAN FILTER KE HALAMAN GURU */

const previousQuestionManager = renderQuestionManager;

renderQuestionManager = function() {
  const html = previousQuestionManager();

  if (!html) return html;

  const filterInterface = `
    <div class="question-toolbar" style="
      display:grid;
      grid-template-columns:repeat(auto-fit,minmax(200px,1fr));
      gap:12px;
      margin:20px 0;
    ">
      <input
        type="search"
        id="questionSearch"
        class="game-input"
        placeholder="🔍 Search questions..."
        value="${escapeHTML(questionSearchTerm)}"
      >

      <select id="questionDifficultyFilter" class="game-input">
        <option value="all">All Difficulties</option>
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
      </select>
    </div>

    <div id="questionFilterCount" class="muted"
         style="margin-bottom:15px">
      Showing questions
    </div>
  `;

  return html.replace(
    '<div id="managedQuestionList">',
    filterInterface + '<div id="managedQuestionList">'
  );
};

/* FILTER DAN PENCARIAN SOAL */

renderManagedQuestionList = function(questions) {
  const filteredQuestions = questions.filter(question => {
    const keyword = questionSearchTerm.toLowerCase();

    const matchesSearch =
      String(question.q || "").toLowerCase().includes(keyword) ||
      (question.a || []).some(answer =>
        String(answer).toLowerCase().includes(keyword)
      );

    const difficulty = question.difficulty || "all";

    const matchesDifficulty =
      questionDifficultyFilter === "all" ||
      difficulty === questionDifficultyFilter ||
      difficulty === "all";

    return matchesSearch && matchesDifficulty;
  });

  if (!filteredQuestions.length) {
    return `
      <div class="question-card">
        <p class="empty-state">
          No questions match your search.
        </p>

        <button class="secondary-button" data-clear-question-filter>
          CLEAR FILTER
        </button>
      </div>
    `;
  }

  return filteredQuestions.map((question, index) => `
    <div class="question-card" style="margin-bottom:15px">

      <div style="
        display:flex;
        justify-content:space-between;
        gap:10px;
        flex-wrap:wrap;
      ">
        <strong>
          ${index + 1}. ${escapeHTML(question.q)}
        </strong>

        <span class="game-tag">
          ${escapeHTML(question.difficulty || "all").toUpperCase()}
        </span>
      </div>

      <div style="margin-top:12px">
        ${(question.a || []).map((answer, i) => `
          <p style="margin:7px 0">
            <strong>${String.fromCharCode(65 + i)}.</strong>
            ${escapeHTML(answer)}

            ${i === Number(question.c)
              ? '<span style="color:#f3c66b"> ✓ CORRECT</span>'
              : ""}
          </p>
        `).join("")}
      </div>

      <p class="muted" style="margin-top:10px">
        Explanation: ${escapeHTML(question.e || "-")}
      </p>

      <div style="
        display:flex;
        gap:10px;
        flex-wrap:wrap;
        margin-top:15px;
      ">
        <button
          class="secondary-button"
          data-question-edit="${escapeHTML(question.id)}"
        >
          ✏️ EDIT
        </button>

        <button
          class="secondary-button"
          data-question-delete="${escapeHTML(question.id)}"
        >
          🗑️ DELETE
        </button>
      </div>

    </div>
  `).join("");
};

/* UPDATE HASIL PENCARIAN */

function updateQuestionFilter() {
  if (selectedRole !== "teacher") return;

  const list = $("managedQuestionList");

  if (!list) return;

  const questions = getManagedQuestions();

  list.innerHTML = renderManagedQuestionList(questions);

  const count = $("questionFilterCount");

  if (count) {
    const total = questions.filter(question => {
      const keyword = questionSearchTerm.toLowerCase();

      const matchesSearch =
        String(question.q || "").toLowerCase().includes(keyword) ||
        (question.a || []).some(answer =>
          String(answer).toLowerCase().includes(keyword)
        );

      const difficulty = question.difficulty || "all";

      const matchesDifficulty =
        questionDifficultyFilter === "all" ||
        difficulty === questionDifficultyFilter ||
        difficulty === "all";

      return matchesSearch && matchesDifficulty;
    }).length;

    count.textContent =
      `Showing ${total} of ${questions.length} questions`;
  }
}

/* EVENT SEARCH */

dynamicPage.addEventListener("input", event => {
  if (event.target.id === "questionSearch") {
    questionSearchTerm = event.target.value;
    updateQuestionFilter();
  }
});

/* EVENT FILTER */

dynamicPage.addEventListener("change", event => {
  if (event.target.id === "questionDifficultyFilter") {
    questionDifficultyFilter = event.target.value;
    updateQuestionFilter();
  }
});

/* CLEAR SEARCH DAN FILTER */

dynamicPage.addEventListener("click", event => {
  if (event.target.closest("[data-clear-question-filter]")) {
    questionSearchTerm = "";
    questionDifficultyFilter = "all";

    renderTeacherDashboard();
  }
});

/* VALIDASI SOAL SEBELUM DISIMPAN */

const previousQuestionSubmitHandler = null;

/* RESET FORM SETELAH BERHASIL MENYIMPAN */

const previousResetQuestionForm = resetQuestionForm;

resetQuestionForm = function() {
  previousResetQuestionForm();

  const search = $("questionSearch");

  if (search) {
    search.value = questionSearchTerm;
  }
};

/* RESET FILTER SAAT GURU MEMBUKA DASHBOARD BARU */

console.log("FINANCEVERSE Question Management Upgrade Ready.");

/* ==========================================
   FINANCEVERSE - TEACHER GAME REPORTS
========================================== */

function renderGameReports() {
  const history = typeof getStudentHistory === "function"
    ? getStudentHistory()
    : [];

  const games = [
    "Quiz Arena",
    "Memory Match",
    "Sorting Rush",
    "Word Scramble"
  ];

  const totalGames = history.length;

  const totalScore = history.reduce(
    (sum, item) => sum + (Number(item.score) || 0), 0
  );

  const totalXP = history.reduce(
    (sum, item) => sum + (Number(item.xp) || 0), 0
  );

  const averageScore = totalGames
    ? Math.round(totalScore / totalGames)
    : 0;

  const escapeReport = value => String(value ?? "").replace(
    /[&<>"']/g,
    char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]
  );

  const gameStats = games.map(game => {
    const records = history.filter(item => item.game === game);
    const count = records.length;

    const average = count
      ? Math.round(
          records.reduce(
            (sum, item) => sum + (Number(item.score) || 0), 0
          ) / count
        )
      : 0;

    return { game, count, average };
  });

  const maxCount = Math.max(
    1,
    ...gameStats.map(item => item.count)
  );

  const studentMap = {};

  history.forEach(item => {
    const name = item.name || "Explorer";

    if (!studentMap[name]) {
      studentMap[name] = {
        name,
        attempts: 0,
        score: 0,
        xp: 0
      };
    }

    studentMap[name].attempts++;
    studentMap[name].score += Number(item.score) || 0;
    studentMap[name].xp += Number(item.xp) || 0;
  });

  const topStudents = Object.values(studentMap)
    .map(student => ({
      ...student,
      average: Math.round(student.score / student.attempts)
    }))
    .sort((a, b) => b.average - a.average)
    .slice(0, 5);

  const recentActivities = [...history]
    .reverse()
    .slice(0, 8);

  const gameColors = {
    "Quiz Arena": "#a78bfa",
    "Memory Match": "#38bdf8",
    "Sorting Rush": "#fbbf24",
    "Word Scramble": "#f472b6"
  };

  const formatDate = value => {
    if (!value) return "-";

    const date = new Date(value);

    if (isNaN(date.getTime())) return escapeReport(value);

    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return `
    <section class="content-card" style="margin-top:25px;">

      <div class="page-heading">
        <div>
          <h2>📊 Game Reports</h2>
          <p class="muted">
            Laporan perkembangan dan aktivitas permainan siswa.
          </p>
        </div>
      </div>

      <div style="
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(160px,1fr));
        gap:15px;
        margin:20px 0;
      ">

        <div class="game-stats">
          <h3>${totalGames}</h3>
          <p>Total Percobaan</p>
        </div>

        <div class="game-stats">
          <h3>${averageScore}</h3>
          <p>Rata-rata Skor</p>
        </div>

        <div class="game-stats">
          <h3>${totalXP}</h3>
          <p>Total XP Siswa</p>
        </div>

        <div class="game-stats">
          <h3>${Object.keys(studentMap).length}</h3>
          <p>Siswa Aktif</p>
        </div>

      </div>

      <div style="margin-top:30px;">
        <h3>🎮 Performa Setiap Permainan</h3>
        <p class="muted">
          Jumlah percobaan dan rata-rata skor setiap game.
        </p>

        <div style="margin-top:20px;">
          ${gameStats.map(item => `
            <div style="margin-bottom:22px;">
              <div style="
                display:flex;
                justify-content:space-between;
                gap:10px;
                margin-bottom:8px;
              ">
                <strong>${item.game}</strong>
                <span class="muted">
                  ${item.count} percobaan · Skor ${item.average}
                </span>
              </div>

              <div style="
                height:12px;
                background:rgba(255,255,255,.08);
                border-radius:20px;
                overflow:hidden;
              ">
                <div style="
                  height:100%;
                  width:${item.count / maxCount * 100}%;
                  background:${gameColors[item.game]};
                  border-radius:20px;
                  transition:width .4s;
                "></div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div style="margin-top:35px;">
        <h3>🏆 Peringkat Performa Siswa</h3>

        <div class="table-wrap" style="margin-top:15px;">
          <table>
            <thead>
              <tr>
                <th>Peringkat</th>
                <th>Nama Siswa</th>
                <th>Percobaan</th>
                <th>Rata-rata Skor</th>
                <th>Total XP</th>
              </tr>
            </thead>
            <tbody>
              ${
                topStudents.length
                  ? topStudents.map((student, index) => `
                    <tr>
                      <td>${["🥇","🥈","🥉","4","5"][index]}</td>
                      <td>${escapeReport(student.name)}</td>
                      <td>${student.attempts}</td>
                      <td>${student.average}</td>
                      <td>${student.xp} XP</td>
                    </tr>
                  `).join("")
                  : `<tr><td colspan="5">Belum ada data permainan siswa.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

      <div style="margin-top:35px;">
        <h3>🕹️ Aktivitas Permainan Terbaru</h3>

        <div class="table-wrap" style="margin-top:15px;">
          <table>
            <thead>
              <tr>
                <th>Nama Siswa</th>
                <th>Permainan</th>
                <th>Skor</th>
                <th>XP</th>
                <th>Tanggal</th>
              </tr>
            </thead>
            <tbody>
              ${
                recentActivities.length
                  ? recentActivities.map(item => `
                    <tr>
                      <td>${escapeReport(item.name)}</td>
                      <td>${escapeReport(item.game)}</td>
                      <td>${Number(item.score) || 0}</td>
                      <td>${Number(item.xp) || 0} XP</td>
                      <td>${formatDate(item.date)}</td>
                    </tr>
                  `).join("")
                  : `<tr><td colspan="5">Belum ada aktivitas permainan.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>

    </section>
  `;
}

// Helper untuk format tanggal
function escapeReport(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]
  );
}

// Tambahkan Game Reports ke dashboard guru
const previousTeacherDashboardReports = renderTeacherDashboard;

renderTeacherDashboard = function() {
  return previousTeacherDashboardReports() + renderGameReports();
};
