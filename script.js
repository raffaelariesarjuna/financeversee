// ======================================
// FINANCEVERSE - INTRO, LOGIN & DASHBOARD
// ======================================

// SCREEN ELEMENTS

const introScreen = document.getElementById("introScreen");
const loginScreen = document.getElementById("loginScreen");
const dashboardScreen = document.getElementById("dashboardScreen");

const loadingBar = document.getElementById("loadingBar");
const loadingText = document.getElementById("loadingText");
const enterButton = document.getElementById("enterButton");

let selectedRole = "student";
let currentUser = "Explorer";
let introFinished = false;

// INTRO ANIMATION

function finishIntro() {
    if (introFinished) return;

    introFinished = true;
    loadingBar.style.width = "100%";
    loadingText.textContent = "UNIVERSE READY!";
    enterButton.classList.remove("hidden");
}

let progress = 0;

const introTimer = setInterval(() => {
    progress += 2;

    if (progress > 100) progress = 100;

    loadingBar.style.width = progress + "%";

    if (progress < 30) {
        loadingText.textContent = "CONNECTING TO THE UNIVERSE...";
    } else if (progress < 65) {
        loadingText.textContent = "LOADING ECONOMICS WORLD...";
    } else if (progress < 100) {
        loadingText.textContent = "PREPARING YOUR JOURNEY...";
    } else {
        clearInterval(introTimer);
        finishIntro();
    }
}, 65);

function openLogin() {
    introScreen.classList.add("hidden");
    loginScreen.classList.remove("hidden");
}

enterButton.addEventListener("click", openLogin);

document.getElementById("skipIntro").addEventListener("click", () => {
    clearInterval(introTimer);
    finishIntro();
    openLogin();
});

// BACK TO INTRO

document.getElementById("backToIntro").addEventListener("click", () => {
    loginScreen.classList.add("hidden");
    introScreen.classList.remove("hidden");
});

// ROLE SELECTION

document.querySelectorAll(".role-button").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".role-button").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        selectedRole = button.dataset.role;
    });
});

// LOGIN DEMO

document.getElementById("loginForm").addEventListener("submit", event => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
        alert("Please enter your username and password.");
        return;
    }

    currentUser = username;

    loginScreen.classList.add("hidden");
    dashboardScreen.classList.remove("hidden");

    document.getElementById("userName").textContent = currentUser;
    document.getElementById("userAvatar").textContent =
        currentUser.charAt(0).toUpperCase();

    document.getElementById("userRole").textContent =
        selectedRole === "student" ? "Student" : "Teacher";

    document.getElementById("welcomeName").textContent = currentUser;

    document.getElementById("studentOverview").classList.remove("hidden");
    showPage("overview");
    refreshDashboardStats();
});


// ======================================
// FINANCEVERSE - QUIZ ARENA
// ======================================

// BANK SOAL EKONOMI KELAS X

const quizQuestions = [
  {
    question: "Apa yang dipelajari dalam ilmu ekonomi?",
    options: [
      "Cara manusia memenuhi kebutuhan dengan sumber daya terbatas",
      "Cara manusia menghindari seluruh kebutuhan",
      "Cara membuat semua barang secara gratis",
      "Cara menggunakan uang tanpa batas"
    ],
    answer: 0,
    explanation: "Ilmu ekonomi mempelajari pilihan manusia dalam memenuhi kebutuhan dengan sumber daya yang terbatas."
  },
  {
    question: "Mengapa kelangkaan dapat terjadi?",
    options: [
      "Semua barang tersedia tanpa batas",
      "Kebutuhan manusia terbatas",
      "Sumber daya terbatas sementara kebutuhan manusia beragam",
      "Manusia tidak memiliki kebutuhan"
    ],
    answer: 2,
    explanation: "Kelangkaan terjadi karena sumber daya yang tersedia terbatas dibandingkan kebutuhan manusia."
  },
  {
    question: "Berikut ini yang termasuk kebutuhan primer adalah ...",
    options: [
      "Mobil mewah",
      "Makanan",
      "Perhiasan",
      "Liburan ke luar negeri"
    ],
    answer: 1,
    explanation: "Makanan termasuk kebutuhan primer karena diperlukan untuk mempertahankan kehidupan."
  },
  {
    question: "Biaya peluang adalah ...",
    options: [
      "Seluruh uang yang dimiliki seseorang",
      "Biaya untuk membeli barang mewah",
      "Nilai alternatif terbaik yang dikorbankan",
      "Harga semua barang di pasar"
    ],
    answer: 2,
    explanation: "Biaya peluang merupakan nilai alternatif terbaik yang dilepaskan ketika seseorang memilih suatu pilihan."
  },
  {
    question: "Kegiatan menghasilkan atau menambah nilai guna barang disebut ...",
    options: [
      "Konsumsi",
      "Distribusi",
      "Produksi",
      "Investasi"
    ],
    answer: 2,
    explanation: "Produksi adalah kegiatan menghasilkan barang atau jasa maupun menambah nilai gunanya."
  },
  {
    question: "Kegiatan menyalurkan barang dari produsen kepada konsumen disebut ...",
    options: [
      "Produksi",
      "Distribusi",
      "Konsumsi",
      "Tabungan"
    ],
    answer: 1,
    explanation: "Distribusi merupakan kegiatan menyalurkan barang atau jasa dari produsen kepada konsumen."
  },
  {
    question: "Siapakah yang berperan sebagai konsumen dalam kegiatan ekonomi?",
    options: [
      "Rumah tangga konsumen",
      "Pabrik saja",
      "Pemerintah saja",
      "Pedagang grosir saja"
    ],
    answer: 0,
    explanation: "Rumah tangga konsumen berperan menggunakan barang dan jasa untuk memenuhi kebutuhan."
  },
  {
    question: "Ketika seseorang memilih membeli buku daripada menonton film, konsep ekonomi yang berkaitan dengan pilihan tersebut adalah ...",
    options: [
      "Kelangkaan saja",
      "Biaya peluang",
      "Distribusi",
      "Inflasi"
    ],
    answer: 1,
    explanation: "Memilih satu alternatif berarti mengorbankan alternatif lain. Hal ini berkaitan dengan biaya peluang."
  }
];

// QUIZ STATE

let quizState = {
  questions: [],
  current: 0,
  score: 0,
      xp: 0,
  lives: 3,
  timeLeft: 20,
  timer: null,
  answered: false,
  finished: false
};

// OPEN QUIZ ARENA

function renderQuizArena() {
  stopQuizTimer();

  const dynamicPage = document.getElementById("dynamicPage");

  dynamicPage.innerHTML = `
    <div class="quiz-intro">
      <div class="quiz-intro-icon">✦</div>
      <p class="section-label">FINANCEVERSE CHALLENGE</p>
      <h2>QUIZ <span>ARENA</span></h2>
      <p>Test your knowledge. Collect XP. Become an Economics Explorer.</p>

      <div class="quiz-rules">
        <div><strong>8</strong><small>Questions</small></div>
        <div><strong>20s</strong><small>Per Question</small></div>
        <div><strong>♥ 3</strong><small>Lives</small></div>
        <div><strong>+10</strong><small>Points</small></div>
      </div>

      <button class="quiz-start-button" id="startQuizButton">
        START QUIZ <span>→</span>
      </button>

      <p class="quiz-hint">Choose the best answer before the timer runs out!</p>
    </div>
  `;

  dynamicPage.classList.remove("hidden");
}

// START GAME

function startQuiz() {
  stopQuizTimer();

  quizState = {
    questions: [...quizQuestions],
    current: 0,
    score: 0,
    xp: 0,
    lives: 3,
    timeLeft: 20,
    timer: null,
    answered: false,
    finished: false
  };

  renderQuizQuestion();
}

// RENDER QUESTION

function renderQuizQuestion() {
  const dynamicPage = document.getElementById("dynamicPage");

  if (quizState.lives <= 0 || quizState.current >= quizState.questions.length) {
    finishQuiz();
    return;
  }

  quizState.timeLeft = 20;
  quizState.answered = false;

  const question = quizState.questions[quizState.current];
  const progress = (quizState.current / quizState.questions.length) * 100;

  dynamicPage.innerHTML = `
    <div class="quiz-game">
      <div class="quiz-top-info">
        <span>ECONOMICS · GRADE X</span>
        <button class="quiz-exit" id="exitQuizButton">✕ EXIT</button>
      </div>

      <div class="quiz-status-grid">
        <div class="quiz-status-card">
          <small>YOUR SCORE</small>
          <strong id="quizScore">${quizState.score}</strong>
        </div>
        <div class="quiz-status-card">
          <small>YOUR XP</small>
          <strong id="quizXP">${quizState.xp}</strong>
        </div>
        <div class="quiz-status-card">
          <small>YOUR LIVES</small>
          <strong id="quizLives">${"♥ ".repeat(quizState.lives)}${"♡ ".repeat(3 - quizState.lives)}</strong>
        </div>
      </div>

      <div class="quiz-progress-info">
        <span>QUESTION ${quizState.current + 1} OF ${quizState.questions.length}</span>
        <span id="quizTimerText">20 SECONDS</span>
      </div>

      <div class="quiz-progress-track">
        <div style="width:${progress}%"></div>
      </div>

      <div class="quiz-question-card">
        <div class="quiz-question-number">QUESTION ${String(quizState.current + 1).padStart(2, "0")}</div>
        <h2>${question.question}</h2>

        <div class="quiz-timer-circle" id="quizTimerCircle">20</div>

        <div class="quiz-options" id="quizOptions">
          ${question.options.map((option, index) => `
            <button class="quiz-option" data-answer="${index}">
              <span class="option-letter">${String.fromCharCode(65 + index)}</span>
              <span>${option}</span>
            </button>
          `).join("")}
        </div>

        <div id="quizFeedback" class="quiz-feedback hidden"></div>
        <button id="nextQuestionButton" class="quiz-next-button hidden">
          NEXT QUESTION →
        </button>
      </div>
    </div>
  `;

  startQuizTimer();
}

// TIMER

function startQuizTimer() {
  stopQuizTimer();

  updateQuizTimer();

  quizState.timer = setInterval(() => {
    if (quizState.answered || quizState.finished) {
      stopQuizTimer();
      return;
    }

    quizState.timeLeft--;
    updateQuizTimer();

    if (quizState.timeLeft <= 0) {
      handleTimeOut();
    }
  }, 1000);
}

function stopQuizTimer() {
  if (quizState.timer) {
    clearInterval(quizState.timer);
    quizState.timer = null;
  }
}

function updateQuizTimer() {
  const timerText = document.getElementById("quizTimerText");
  const timerCircle = document.getElementById("quizTimerCircle");

  if (timerText) {
    timerText.textContent = quizState.timeLeft + " SECONDS";
  }

  if (timerCircle) {
    timerCircle.textContent = quizState.timeLeft;
    timerCircle.classList.toggle("timer-danger", quizState.timeLeft <= 5);
  }
}

// ANSWER CHECKING

function answerQuiz(selectedAnswer) {
  if (quizState.answered || quizState.finished) return;

  quizState.answered = true;
  stopQuizTimer();

  const question = quizState.questions[quizState.current];
  const buttons = document.querySelectorAll(".quiz-option");
  const feedback = document.getElementById("quizFeedback");

  buttons.forEach(button => {
    button.disabled = true;

    const answer = Number(button.dataset.answer);

    if (answer === question.answer) {
      button.classList.add("answer-correct");
    }

    if (answer === selectedAnswer && answer !== question.answer) {
      button.classList.add("answer-wrong");
    }
  });

  if (selectedAnswer === question.answer) {
    quizState.score += 10;
    quizState.xp += 5;

    feedback.className = "quiz-feedback feedback-correct";
    feedback.innerHTML = `
      <div class="feedback-icon">✦</div>
      <strong>EXCELLENT! CORRECT ANSWER!</strong>
      <p>+10 Points · +5 XP</p>
      <small>${question.explanation}</small>
    `;
  } else {
    quizState.lives--;

    feedback.className = "quiz-feedback feedback-wrong";
    feedback.innerHTML = `
      <div class="feedback-icon">✕</div>
      <strong>NOT QUITE! TRY AGAIN NEXT TIME.</strong>
            <p>−1 Life</p>
      <small>${question.explanation}</small>
    `;
  }

  document.getElementById("quizScore").textContent = quizState.score;
  document.getElementById("quizXP").textContent = quizState.xp;
  document.getElementById("quizLives").textContent =
    "♥ ".repeat(quizState.lives) + "♡ ".repeat(3 - quizState.lives);

  const nextButton = document.getElementById("nextQuestionButton");

  nextButton.textContent =
    quizState.lives <= 0 || quizState.current === quizState.questions.length - 1
      ? "VIEW MY RESULT →"
      : "NEXT QUESTION →";

  nextButton.classList.remove("hidden");
}

// TIME OUT

function handleTimeOut() {
  if (quizState.answered) return;

  quizState.answered = true;
  stopQuizTimer();

  quizState.lives--;

  const question = quizState.questions[quizState.current];
  const buttons = document.querySelectorAll(".quiz-option");

  buttons.forEach(button => {
    button.disabled = true;

    if (Number(button.dataset.answer) === question.answer) {
      button.classList.add("answer-correct");
    }
  });

  const feedback = document.getElementById("quizFeedback");

  feedback.className = "quiz-feedback feedback-wrong";
  feedback.innerHTML = `
    <div class="feedback-icon">⌛</div>
    <strong>TIME'S UP!</strong>
    <p>−1 Life</p>
    <small>${question.explanation}</small>
  `;

  document.getElementById("quizLives").textContent =
    "♥ ".repeat(quizState.lives) + "♡ ".repeat(3 - quizState.lives);

  const nextButton = document.getElementById("nextQuestionButton");

  nextButton.textContent =
    quizState.lives <= 0 || quizState.current === quizState.questions.length - 1
      ? "VIEW MY RESULT →"
      : "NEXT QUESTION →";

  nextButton.classList.remove("hidden");
}

// NEXT QUESTION

function nextQuizQuestion() {
  if (!quizState.answered) return;

  quizState.current++;
  renderQuizQuestion();
}

// FINAL RESULT

function finishQuiz() {
  stopQuizTimer();

  quizState.finished = true;

  const dynamicPage = document.getElementById("dynamicPage");
  const totalQuestions = quizState.questions.length;
  const correctAnswers = quizState.score / 10;
  const percentage = Math.round((correctAnswers / totalQuestions) * 100);

  const resultTitle = percentage >= 80
    ? "ECONOMICS MASTER!"
    : percentage >= 50
      ? "GREAT EXPLORER!"
      : "KEEP EXPLORING!";

  dynamicPage.innerHTML = `
    <div class="quiz-result">
      <div class="result-stars">✦ ✧ ✦</div>
      <p class="section-label">MISSION COMPLETED</p>
      <h2>${resultTitle}</h2>
      <p class="muted">Your Economics Journey Result</p>

      <div class="result-score-circle">
        <strong>${percentage}%</strong>
        <small>YOUR SCORE</small>
      </div>

      <div class="result-stats">
        <div><strong>${quizState.score}</strong><small>Total Points</small></div>
        <div><strong>${quizState.xp}</strong><small>XP Earned</small></div>
        <div><strong>${correctAnswers}/${totalQuestions}</strong><small>Correct</small></div>
      </div>

      <p class="result-message">
        ${quizState.lives <= 0
          ? "You have used all your lives. Keep practicing and try again!"
          : "Well done! You have completed the Economics Challenge!"}
      </p>

      <button class="quiz-start-button" id="retryQuizButton">
        PLAY AGAIN ↻
      </button>

      <button class="quiz-back-button" id="quizHomeButton">
        Back to Quiz Arena
      </button>
    </div>
  `;

  // UPDATE DEMO XP DISPLAY
  addRewards(quizState.xp, quizState.score);
}

// QUIZ BUTTON EVENTS

document.getElementById("dynamicPage").addEventListener("click", event => {
  const target = event.target;

  if (target.closest("#startQuizButton")) {
    startQuiz();
  }

  if (target.closest(".quiz-option")) {
    const button = target.closest(".quiz-option");
    answerQuiz(Number(button.dataset.answer));
  }

  if (target.closest("#nextQuestionButton")) {
    nextQuizQuestion();
  }

  if (target.closest("#retryQuizButton")) {
    startQuiz();
  }

  if (target.closest("#quizHomeButton")) {
    renderQuizArena();
  }

  if (target.closest("#exitQuizButton")) {
    stopQuizTimer();

    if (confirm("Exit this quiz? Your current progress will not be saved.")) {
      renderQuizArena();
    } else {
      startQuizTimer();
    }
  }
});


// ======================================
// FINANCEVERSE - GAME CENTER
// ======================================

const economicMatchPairs = [
  {
    term: "PRODUKSI",
    definition: "Kegiatan menghasilkan barang atau jasa."
  },
  {
    term: "DISTRIBUSI",
    definition: "Kegiatan menyalurkan barang kepada konsumen."
  },
  {
    term: "KONSUMSI",
    definition: "Kegiatan menggunakan barang atau jasa."
  },
  {
    term: "KELANGKAAN",
    definition: "Kondisi ketika sumber daya terbatas."
  },
  {
    term: "INFLASI",
    definition: "Kenaikan harga barang secara umum dan terus-menerus."
  },
  {
    term: "BIAYA PELUANG",
    definition: "Nilai alternatif terbaik yang dikorbankan."
  }
];

let matchState = {
  cards: [],
  selected: [],
  matched: [],
  moves: 0,
  score: 0,
  xp: 0,
  locked: false,
  finished: false
};

function renderGameCenter() {
  const dynamicPage = document.getElementById("dynamicPage");
  dynamicPage.innerHTML = `
    <div class="game-center-heading">
      <p class="section-label">ENTER YOUR PLAYGROUND</p>
      <h2>GAME <span>CENTER.</span></h2>
      <p class="muted">Play, make decisions, and earn rewards.</p>
    </div>
    <div class="game-center-grid">
      <article class="game-menu-card">
        <div class="game-menu-icon">🧩</div><span class="game-tag">AVAILABLE NOW</span>
                <h3>Economic Match</h3><p>Match economic concepts with their definitions.</p>
        <div class="game-menu-info"><span>6 Pairs</span><span>Memory Game</span></div>
        <button class="game-play-button" id="openMatchGame">PLAY GAME →</button>
      </article>
      <article class="game-menu-card">
        <div class="game-menu-icon">🏪</div><span class="game-tag">STRATEGY GAME</span>
        <h3>Market Master: Become a Tycoon</h3><p>Run your own shop, set prices, manage stock, and react to market events.</p>
        <div class="game-menu-info"><span>5 Business Days</span><span>Strategy</span></div>
        <button class="game-play-button" id="openMarketGame">PLAY GAME →</button>
      </article>
      <article class="game-menu-card">
        <div class="game-menu-icon">💸</div><span class="game-tag">SURVIVAL MODE</span>
        <h3>Budget Challenge: Survive the Month</h3><p>Make choices across 30 days, handle surprise events, and protect your savings.</p>
        <div class="game-menu-info"><span>30 Days</span><span>Decision Game</span></div>
        <button class="game-play-button" id="openBudgetGame">PLAY GAME →</button>
      </article>
    </div>`;
  dynamicPage.classList.remove("hidden");
}

// START ECONOMIC MATCH

function startEconomicMatch() {
  const cards = [];

  economicMatchPairs.forEach((pair, index) => {
    cards.push({
      id: index,
      pairId: index,
      type: "term",
      text: pair.term
    });

    cards.push({
      id: index + 100,
      pairId: index,
      type: "definition",
      text: pair.definition
    });
  });

  // Shuffle cards
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  matchState = {
    cards,
    selected: [],
    matched: [],
    moves: 0,
    score: 0,
    xp: 0,
    locked: false,
    finished: false
  };

  renderMatchGame();
}

// RENDER GAME BOARD

function renderMatchGame() {
  const dynamicPage = document.getElementById("dynamicPage");

  dynamicPage.innerHTML = `
    <div class="match-game">

      <div class="match-game-header">
        <button class="match-back-button" id="backToGames">
          ← Game Center
        </button>
        <span class="section-label">ECONOMIC MATCH CHALLENGE</span>
      </div>

      <div class="match-title">
        <h2>Find Your <span>Match.</span></h2>
        <p>Match each economic term with its correct definition.</p>
      </div>

      <div class="match-stats">
        <div>
          <small>MATCHED PAIRS</small>
          <strong id="matchProgress">0 / 6</strong>
        </div>
        <div>
          <small>MOVES</small>
          <strong id="matchMoves">0</strong>
        </div>
        <div>
          <small>SCORE</small>
          <strong id="matchScore">0</strong>
        </div>
        <div>
          <small>XP EARNED</small>
          <strong id="matchXP">0</strong>
        </div>
      </div>

      <div class="match-instruction">
        ✦ Select two cards that belong to the same pair.
      </div>

      <div class="match-board" id="matchBoard">
        ${matchState.cards.map(card => `
          <button
            class="match-card"
            data-card-id="${card.id}"
            type="button"
          >
            <span class="match-card-symbol">✦</span>
            <span class="match-card-text">${card.text}</span>
          </button>
        `).join("")}
      </div>

      <div class="match-feedback" id="matchFeedback">
        Your challenge starts now. Good luck, Explorer!
      </div>

      <div id="matchResult"></div>
    </div>
  `;

  updateMatchStats();
}

// SELECT CARD

function selectMatchCard(cardId) {
  if (matchState.locked || matchState.finished) return;

  if (matchState.selected.includes(cardId)) return;
  if (matchState.matched.includes(cardId)) return;

  matchState.selected.push(cardId);

  const cardElement = document.querySelector(
    '.match-card[data-card-id="' + cardId + '"]'
  );

  if (!cardElement) return;

  cardElement.classList.add("match-selected");

  if (matchState.selected.length === 2) {
    matchState.moves++;
    checkMatchPair();
  }
}

// CHECK PAIR

function checkMatchPair() {
  const [firstId, secondId] = matchState.selected;

  const firstCard = matchState.cards.find(card => card.id === firstId);
  const secondCard = matchState.cards.find(card => card.id === secondId);

  const feedback = document.getElementById("matchFeedback");

  if (firstCard.pairId === secondCard.pairId &&
      firstCard.type !== secondCard.type) {

    matchState.matched.push(firstId, secondId);
    matchState.score += 10;
    matchState.xp += 5;

    const firstElement = document.querySelector(
      '.match-card[data-card-id="' + firstId + '"]'
    );

    const secondElement = document.querySelector(
      '.match-card[data-card-id="' + secondId + '"]'
    );

    firstElement.classList.remove("match-selected");
    secondElement.classList.remove("match-selected");

    firstElement.classList.add("match-success");
    secondElement.classList.add("match-success");

    firstElement.disabled = true;
    secondElement.disabled = true;

    feedback.className = "match-feedback match-feedback-success";
    feedback.textContent = "✦ PERFECT MATCH! +10 POINTS · +5 XP";

    matchState.selected = [];

    updateMatchStats();

    if (matchState.matched.length === matchState.cards.length) {
      finishEconomicMatch();
    }

  } else {
    matchState.locked = true;

    feedback.className = "match-feedback match-feedback-error";
    feedback.textContent = "✕ NOT A MATCH! Try another combination.";

    const firstElement = document.querySelector(
      '.match-card[data-card-id="' + firstId + '"]'
    );

    const secondElement = document.querySelector(
      '.match-card[data-card-id="' + secondId + '"]'
    );

    firstElement.classList.add("match-error");
    secondElement.classList.add("match-error");

    setTimeout(() => {
      firstElement.classList.remove("match-selected", "match-error");
      secondElement.classList.remove("match-selected", "match-error");

      matchState.selected = [];
      matchState.locked = false;
              feedback.className = "match-feedback";
      feedback.textContent = "Keep exploring, Explorer!";
    }, 850);
  }
}

// UPDATE GAME STATS

function updateMatchStats() {
  const progress = document.getElementById("matchProgress");
  const moves = document.getElementById("matchMoves");
  const score = document.getElementById("matchScore");
  const xp = document.getElementById("matchXP");

  if (progress) progress.textContent =
    (matchState.matched.length / 2) + " / 6";

  if (moves) moves.textContent = matchState.moves;
  if (score) score.textContent = matchState.score;
  if (xp) xp.textContent = matchState.xp;
}

// FINISH GAME

function finishEconomicMatch() {
  matchState.finished = true;

  const dynamicPage = document.getElementById("dynamicPage");
  addRewards(matchState.xp, matchState.score);

  document.getElementById("matchResult").innerHTML = `
    <div class="match-result-card">
      <div class="match-result-icon">🏆</div>
      <p class="section-label">MISSION COMPLETED</p>
      <h2>YOU DID IT, EXPLORER!</h2>
      <p>All economic pairs have been matched.</p>

      <div class="match-result-stats">
        <div>
          <strong>${matchState.score}</strong>
          <small>Total Points</small>
        </div>
        <div>
          <strong>${matchState.xp}</strong>
          <small>XP Earned</small>
        </div>
        <div>
          <strong>${matchState.moves}</strong>
          <small>Total Moves</small>
        </div>
      </div>

      <button class="game-play-button" id="playMatchAgain">
        PLAY AGAIN ↻
      </button>

      <button class="match-back-button" id="backToGamesResult">
        BACK TO GAME CENTER
      </button>
    </div>
  `;

  document.getElementById("matchFeedback").textContent =
    "Congratulations! You completed Economic Match!";
}

// GAME CENTER EVENT HANDLER

document.getElementById("dynamicPage").addEventListener("click", event => {
  const target = event.target;

  if (target.closest("#openMatchGame")) {
    startEconomicMatch();
  }

  const matchCard = target.closest(".match-card");

  if (matchCard) {
    selectMatchCard(Number(matchCard.dataset.cardId));
  }

  if (target.closest("#backToGames") ||
      target.closest("#backToGamesResult")) {
    renderGameCenter();
  }

  if (target.closest("#playMatchAgain")) {
    startEconomicMatch();
  }
});


// ======================================
// MARKET MASTER: BECOME A TYCOON
// ======================================
const marketScenarios = [
 {name:"Es Teh Galaxy",cost:4,base:28,event:"☀️ Gelombang panas! Minuman dingin sedang dicari.",demand:1.25},
 {name:"Roti Nebula",cost:5,base:24,event:"🎒 Tahun ajaran baru! Banyak siswa mencari sarapan praktis.",demand:1.15},
 {name:"Cokelat Orbit",cost:6,base:26,event:"🍫 Tren cokelat viral! Minat pembeli naik.",demand:1.3},
 {name:"Botol Eco-Star",cost:8,base:18,event:"🌱 Kampanye ramah lingkungan sedang ramai.",demand:1.2},
 {name:"Snack Meteor",cost:5,base:25,event:"📉 Pesaing memberi diskon besar. Pembeli lebih sensitif harga.",demand:.85}
];
let marketState={day:0,cash:120,stock:0,price:10,marketing:0,profit:0,revenue:0,history:[],finished:false};
function renderMarketMaster(){marketState={day:0,cash:120,stock:0,price:10,marketing:0,profit:0,revenue:0,history:[],finished:false};showMarketIntro();}
function showMarketIntro(){document.getElementById("pageHeading").textContent="Market Master";document.getElementById("dynamicPage").innerHTML=`<div class="market-intro"><div class="market-icon">🏪</div><p class="section-label">BUILD YOUR BUSINESS EMPIRE</p><h2>MARKET <span>MASTER</span></h2><p>Kamu mendapat modal 120 Coins. Kelola toko selama lima hari bisnis. Beli stok, tentukan harga, dan pilih promosi. Keputusanmu menentukan apakah bisnismu berkembang atau merugi.</p><div class="market-rules"><div><strong>120</strong><small>Starting Capital</small></div><div><strong>5</strong><small>Business Days</small></div><div><strong>🏆</strong><small>Tycoon Goal</small></div></div><div class="market-how"><h3>HOW TO PLAY</h3><p>1. Beli stok sebelum toko dibuka.<br>2. Tentukan harga jual dan anggaran promosi.<br>3. Baca berita pasar setiap hari.<br>4. Evaluasi hasil penjualan dan jaga modal tetap positif.</p></div><button class="game-play-button" id="startMarket">OPEN MY STORE →</button><button class="match-back-button" id="marketBack">← GAME CENTER</button></div>`;document.getElementById("dynamicPage").classList.remove("hidden");}
function renderMarketDay(){const s=marketScenarios[marketState.day];marketState.price=s.cost+3;const maxStock=Math.max(0,Math.floor(marketState.cash/s.cost));document.getElementById("pageHeading").textContent="Market Master";document.getElementById("dynamicPage").innerHTML=`<div class="market-game"><div class="market-top"><button class="match-back-button" id="marketBack">← Exit Game</button><span class="section-label">BUSINESS DAY ${marketState.day+1}/5</span></div><div class="market-stats"><div><small>YOUR CASH</small><strong>${marketState.cash} Coins</strong></div><div><small>STOCK</small><strong>${marketState.stock} units</strong></div><div><small>NET PROFIT</small><strong>${marketState.profit} Coins</strong></div></div><div class="market-product-card"><p class="section-label">TODAY'S PRODUCT</p><div class="market-product-icon">📦</div><h2>${s.name}</h2><p>Modal per unit: <b>${s.cost} Coins</b> · Estimated base demand: ${s.base} units</p></div><div class="market-price-card"><h3>📰 Market News</h3><p>${s.event}</p><h3>1. Buy Your Stock</h3><p>Choose how many units to prepare. More stock means more potential sales, but unsold stock ties up your money.</p><input id="marketStock" type="range" min="0" max="${maxStock}" value="${Math.min(maxStock,Math.max(0,Math.floor(40/s.cost)))}"><div class="market-price-preview"><small>Stock to buy</small><strong id="marketStockValue">${Math.min(maxStock,Math.max(0,Math.floor(40/s.cost)))}</strong><span>Cost: <b id="marketStockCost">${Math.min(maxStock,Math.max(0,Math.floor(40/s.cost)))*s.cost}</b> Coins</span></div><h3>2. Set Your Selling Price</h3><div class="market-price-options">${[s.cost+1,s.cost+2,s.cost+3,s.cost+4,s.cost+6].map(p=>`<button class="market-price-option ${p===s.cost+3?'selected':''}" data-price="${p}">${p}<small>Coins</small></button>`).join("")}</div><div class="market-price-preview"><small>Selected selling price</small><strong id="marketPriceValue">${s.cost+3} Coins</strong><span>Margin per sold unit: ${3} Coins</span></div><h3>3. Marketing Campaign</h3><div class="market-price-options">${[0,5,10,15].map(v=>`<button class="market-price-option ${v===0?'selected':''}" data-marketing="${v}">${v}<small>Coins</small></button>`).join("")}</div><p class="muted">Promosi menambah peluang pembeli datang, tetapi biayanya mengurangi kas.</p><button class="game-play-button" id="runMarketDay">OPEN STORE & SEE RESULTS →</button></div></div>`;document.getElementById("dynamicPage").classList.remove("hidden");}
function runMarketDay(){const s=marketScenarios[marketState.day];const stock=Number(document.getElementById("marketStock").value);const totalCost=stock*s.cost+marketState.marketing;if(totalCost>marketState.cash){alert("Modal tidak cukup. Kurangi stok atau promosi.");return;}const price=marketState.price;const demand=Math.max(0,Math.round(s.base*s.demand-(price-(s.cost+2))*2+marketState.marketing/3+(Math.random()*6-3)));const sold=Math.min(stock,demand);const revenue=sold*price;const cost=stock*s.cost;const profit=revenue-cost-marketState.marketing;const leftover=stock-sold;marketState.cash+=profit;marketState.profit+=profit;marketState.revenue+=revenue;marketState.stock=leftover;marketState.history.push({name:s.name,stock,sold,leftover,price,revenue,profit,marketing:marketState.marketing});renderMarketDayResult({demand,sold,leftover,revenue,profit});}
function renderMarketDayResult(r){const h=marketState.history.at(-1);document.getElementById("dynamicPage").innerHTML=`<div class="market-result-round"><div class="market-icon">${r.profit>=0?'📈':'📉'}</div><p class="section-label">DAY ${marketState.day+1} REPORT</p><h2>${r.profit>=0?'BUSINESS IS GROWING':'A TOUGH BUSINESS DAY'}</h2><div class="market-result-highlight"><small>DAY PROFIT</small><strong class="${r.profit>=0?'market-profit-positive':'market-profit-negative'}">${r.profit>=0?'+':''}${r.profit} Coins</strong><p>${r.sold} units sold out of ${h.stock} stocked units.</p></div><div class="market-result-grid"><div><small>Market demand</small><strong>${r.demand}</strong></div><div><small>Units sold</small><strong>${r.sold}</strong></div><div><small>Unsold stock</small><strong>${r.leftover}</strong></div><div><small>Revenue</small><strong>${r.revenue}</strong></div><div><small>Cash balance</small><strong>${marketState.cash}</strong></div><div><small>Marketing cost</small><strong>${h.marketing}</strong></div></div><div class="market-learning-note"><h3>BUSINESS INSIGHT</h3><p>${h.price>marketScenarios[marketState.day].cost+4?'Harga tinggi dapat menekan jumlah permintaan. ': 'Harga yang sesuai membantu menjaga daya saing. '}${r.leftover>0?'Stok tersisa berarti sebagian modal masih tertahan dalam persediaan. ':'Persediaan terjual habis.'} Perhatikan hubungan harga, permintaan, biaya, dan keuntungan.</p></div><button class="game-play-button" id="nextMarketDay">${marketState.day===4?'VIEW TYCOON REPORT':'NEXT BUSINESS DAY →'}</button></div>`;}
function finishMarket(){marketState.finished=true;const xp=Math.max(10,Math.round(marketState.profit/5)+10);const score=Math.max(0,Math.min(100,Math.round((marketState.cash/200)*100)));addRewards(xp,score);document.getElementById("dynamicPage").innerHTML=`<div class="market-final-result"><div class="market-icon">🏆</div><p class="section-label">TYCOON REPORT</p><h2>YOUR BUSINESS <span>JOURNEY</span></h2><div class="market-final-profit"><small>FINAL CASH BALANCE</small><strong>${marketState.cash} Coins</strong></div><div class="market-final-stats"><div><strong>${marketState.profit}</strong><small>Net Profit</small></div><div><strong>${marketState.revenue}</strong><small>Total Revenue</small></div><div><strong>+${xp}</strong><small>XP Earned</small></div></div><div class="market-report-list">${marketState.history.map((h,i)=>`<div class="market-report-row"><span>Day ${i+1} · ${h.name}</span><strong>${h.profit>=0?'+':''}${h.profit} Coins</strong></div>`).join("")}</div><div class="market-learning-note"><h3>TYCOON LESSON</h3><p>Keuntungan dipengaruhi oleh harga jual, jumlah barang terjual, biaya persediaan, dan biaya promosi. Bisnis yang baik tidak hanya mengejar penjualan, tetapi juga menjaga arus kas dan mengelola risiko.</p></div><button class="game-play-button" id="replayMarket">PLAY AGAIN ↻</button><button class="match-back-button" id="marketBack">GAME CENTER</button></div>`;}

// ======================================
// BUDGET CHALLENGE: SURVIVE THE MONTH
// ======================================
const budgetEvents=[
 {title:"Day 3 · Unexpected Repair",text:"Sepeda yang kamu gunakan untuk sekolah rusak. Kamu perlu memilih tindakan.",choices:[{label:"Perbaiki sekarang",cost:18,need:8,save:-4,desc:"Transportasi kembali aman, tetapi tabungan berkurang."},{label:"Pinjam sepeda teman",cost:3,need:3,save:0,desc:"Lebih hemat, tetapi kamu harus mengatur waktu."},{label:"Abaikan dulu",cost:0,need:-8,save:0,desc:"Tidak mengeluarkan uang, tetapi aktivitas terganggu."}]},
 {title:"Day 8 · Flash Sale",text:"Ada diskon besar untuk barang yang sebenarnya tidak kamu rencanakan.",choices:[{label:"Beli karena diskon",cost:20,need:0,save:-8,desc:"Kamu mendapat barang, tetapi anggaran hiburan terpakai."},{label:"Lewatkan promo",cost:0,need:5,save:5,desc:"Kamu menjaga uang untuk prioritas lain."}]},
 {title:"Day 13 · Group Assignment",text:"Kelompokmu perlu membeli bahan untuk tugas sekolah.",choices:[{label:"Patungan bahan berkualitas",cost:15,need:10,save:-2,desc:"Hasil tugas lebih baik dan kebutuhan belajar terpenuhi."},{label:"Gunakan bahan sederhana",cost:7,need:6,save:0,desc:"Cukup untuk menyelesaikan tugas dengan hemat."}]},
 {title:"Day 19 · Friend's Birthday",text:"Teman dekat mengundangmu ke acara ulang tahun.",choices:[{label:"Beli hadiah spesial",cost:18,need:0,save:-5,desc:"Menyenangkan teman, tetapi pengeluaran meningkat."},{label:"Buat hadiah sendiri",cost:6,need:0,save:3,desc:"Lebih hemat dan tetap bermakna."},{label:"Tidak ikut acara",cost:0,need:0,save:0,desc:"Tidak ada biaya, tetapi melewatkan momen sosial."}]},
 {title:"Day 25 · Health Check",text:"Kamu merasa kurang fit dan perlu memilih cara menjaga kondisi.",choices:[{label:"Istirahat dan makan bergizi",cost:14,need:10,save:-2,desc:"Kesehatan dan kebutuhan utama terjaga."},{label:"Tetap beraktivitas seperti biasa",cost:0,need:-8,save:0,desc:"Hemat uang, tetapi kondisi bisa memburuk."}]}
];
let budgetState={day:1,cash:100,needs:45,savings:25,fun:20,score:0,history:[],eventIndex:0};
function renderBudgetGame(){budgetState={day:1,cash:100,needs:45,savings:25,fun:20,score:0,history:[],eventIndex:0};showBudgetIntro();}
function showBudgetIntro(){document.getElementById("pageHeading").textContent="Budget Challenge";document.getElementById("dynamicPage").innerHTML=`<div class="budget-intro"><div class="budget-intro-icon">💸</div><p class="section-label">30-DAY SURVIVAL MODE</p><h2>SURVIVE THE <span>MONTH</span></h2><div class="budget-income">100 Coins</div><p>Kamu harus bertahan selama 30 hari dengan uang 100 Coins. Atur kebutuhan, tabungan, dan hiburan. Hadapi kejadian tak terduga dan pilih keputusan terbaik.</p><div class="market-rules"><div><strong>30</strong><small>Days</small></div><div><strong>5</strong><small>Random Events</small></div><div><strong>💰</strong><small>Keep Savings</small></div></div><button class="game-play-button" id="startBudget">START MY MONTH →</button><button class="match-back-button" id="budgetBack">← GAME CENTER</button></div>`;document.getElementById("dynamicPage").classList.remove("hidden");}
function renderBudgetDay(){document.getElementById("pageHeading").textContent="Budget Challenge";const e=budgetEvents.find(x=>x.day===budgetState.day);const isEvent=[3,8,13,19,25].includes(budgetState.day);const eventIndex=[3,8,13,19,25].indexOf(budgetState.day);const event=isEvent?budgetEvents[eventIndex]:null;document.getElementById("dynamicPage").innerHTML=`<div class="budget-container"><div class="budget-header"><span class="budget-label">MONTHLY SURVIVAL</span><h2>DAY ${budgetState.day} <span>/ 30</span></h2><p>Every choice changes your financial condition.</p></div><div class="market-stats"><div><small>AVAILABLE CASH</small><strong>${budgetState.cash} Coins</strong></div><div><small>SAVINGS</small><strong>${budgetState.savings} Coins</strong></div><div><small>WELL-BEING</small><strong>${budgetState.needs}/100</strong></div></div><div class="budget-progress"><div style="width:${budgetState.day/30*100}%"></div></div>${event?`<div class="market-price-card"><p class="section-label">SPECIAL EVENT</p><h3>${event.title}</h3><p>${event.text}</p>${event.choices.map((c,i)=>`<button class="market-price-option" style="width:100%;margin:7px 0;text-align:left;padding:12px" data-budget-choice="${i}">${c.label}<small>${c.cost} Coins · ${c.desc}</small></button>`).join("")}</div>`:`<div class="market-price-card"><p class="section-label">DAILY EXPENSE</p><h3>Plan today's spending</h3><p>Choose how to use your daily allowance. Keep enough cash for upcoming events.</p><div class="budget-summary"><div><span>Daily allowance</span><strong>5 Coins</strong></div><div><span>Current cash</span><strong>${budgetState.cash} Coins</strong></div></div><button class="game-play-button" id="budgetCareful">🍚 Essentials only · Spend 3</button><button class="game-play-button" id="budgetBalanced">⚖️ Balanced day · Spend 5</button><button class="game-play-button" id="budgetTreat">🎮 Treat yourself · Spend 8</button></div>`}<div class="budget-warning">Days completed: ${budgetState.day-1}/30 · Keep your cash above zero and protect your savings.</div></div>`;document.getElementById("dynamicPage").classList.remove("hidden");}
function applyBudgetChoice(choice){const day=budgetState.day;const idx=[3,8,13,19,25].indexOf(day);const c=budgetEvents[idx].choices[choice];if(!c)return;if(budgetState.cash<c.cost){alert("Cash tidak cukup. Pilih keputusan lain.");return;}budgetState.cash-=c.cost;budgetState.needs=Math.max(0,Math.min(100,budgetState.needs+c.need));budgetState.savings=Math.max(0,budgetState.savings+c.save);budgetState.history.push({day,choice:c.label,cost:c.cost});budgetState.day++;if(budgetState.day>30)finishBudget();else renderBudgetDay();}
function budgetDaily(type){const options={careful:{cost:3,need:1,fun:-1},balanced:{cost:5,need:3,fun:1},treat:{cost:8,need:-1,fun:5}};const o=options[type];if(budgetState.cash<o.cost){alert("Uangmu tidak cukup untuk pilihan ini.");return;}budgetState.cash-=o.cost;budgetState.needs=Math.max(0,Math.min(100,budgetState.needs+o.need));budgetState.fun=Math.max(0,Math.min(100,budgetState.fun+o.fun));budgetState.day++;if(budgetState.day>30)finishBudget();else renderBudgetDay();}
function finishBudget(){const score=Math.max(0,Math.min(100,Math.round(budgetState.cash*.45+budgetState.savings*.5+budgetState.needs*.35+budgetState.fun*.1)));const xp=Math.max(10,Math.round(score/4));addRewards(xp,score);document.getElementById("dynamicPage").innerHTML=`<div class="budget-result"><div class="budget-result-icon">🏆</div><span class="budget-label">30 DAYS COMPLETED</span><h2>MONTHLY SURVIVAL REPORT</h2><div class="budget-score">${score}<small>/100</small></div><h3>${score>=80?'Financial Survivor!':score>=60?'Good Planner!':'Keep Practicing!'}</h3><p>Kamu berhasil menyelesaikan 30 hari. Pelajari bagaimana keputusan kecil memengaruhi kondisi keuangan.</p><div class="budget-result-details"><div><span>Remaining Cash</span><strong>${budgetState.cash} Coins</strong></div><div><span>Final Savings</span><strong>${budgetState.savings} Coins</strong></div><div><span>Well-being</span><strong>${budgetState.needs}/100</strong></div><div><span>XP Earned</span><strong>+${xp} XP</strong></div></div><div class="market-report-list">${budgetState.history.map(h=>`<div class="market-report-row"><span>Day ${h.day} · ${h.choice}</span><strong>-${h.cost}</strong></div>`).join("")}</div><button class="game-play-button" id="replayBudget">PLAY AGAIN ↻</button><button class="match-back-button" id="budgetBack">GAME CENTER</button></div>`;}

// ======================================
// ECONOMIC SIMULATION
// ======================================
function renderSimulation(){document.getElementById("pageHeading").textContent="Simulation";document.getElementById("dynamicPage").innerHTML=`<div class="game-center-heading"><p class="section-label">MAKE YOUR DECISIONS</p><h2>ECONOMIC <span>SIMULATION.</span></h2><p class="muted">Experiment with economic choices and see their effects.</p></div><div class="market-price-card"><p class="section-label">SIMULATION 01 · MARKET LAB</p><h3>Supply & Demand Simulator</h3><p>Atur harga dan lihat bagaimana perubahan harga memengaruhi jumlah permintaan dan penawaran.</p><label>Market price: <strong id="simPriceValue">10</strong> Coins</label><input id="simPrice" type="range" min="2" max="20" value="10" style="width:100%"><div class="market-result-grid"><div><small>DEMAND</small><strong id="simDemand">50</strong></div><div><small>SUPPLY</small><strong id="simSupply">50</strong></div><div><small>MARKET STATUS</small><strong id="simStatus">Balanced</strong></div></div><div class="market-learning-note"><h3>WHAT HAPPENS?</h3><p id="simExplanation">At this price, planned demand and supply are balanced.</p></div><button class="match-back-button" id="resetSimulation">RESET SIMULATION</button></div><div class="market-price-card"><p class="section-label">SIMULATION 02 · PERSONAL FINANCE</p><h3>Opportunity Cost Decision</h3><p>Kamu memiliki 50 Coins. Pilih satu keputusan dan lihat alternatif yang harus dikorbankan.</p><div class="market-price-options" style="grid-template-columns:1fr 1fr"><button class="market-price-option" data-opportunity="book">📚 Buy a Book<small>Knowledge +30</small></button><button class="market-price-option" data-opportunity="concert">🎵 Concert Ticket<small>Enjoyment +30</small></button></div><p id="opportunityResult" class="muted">Choose one option to reveal your opportunity cost.</p></div>`;document.getElementById("dynamicPage").classList.remove("hidden");updateSimulation();}
function updateSimulation(){const p=Number(document.getElementById("simPrice")?.value||10);const d=Math.max(5,100-p*5);const s=Math.min(95,p*5);const status=Math.abs(d-s)<=10?"Balanced":d>s?"Shortage":"Surplus";const el=id=>document.getElementById(id);if(el("simPriceValue"))el("simPriceValue").textContent=p;if(el("simDemand"))el("simDemand").textContent=d;if(el("simSupply"))el("simSupply").textContent=s;if(el("simStatus"))el("simStatus").textContent=status;if(el("simExplanation"))el("simExplanation").textContent=status==="Balanced"?"Demand and supply are close. The market is near equilibrium.":status==="Shortage"?"At a lower price, buyers want more than sellers provide. This creates a shortage.":"At a higher price, sellers offer more than buyers want. This creates a surplus.";}

// ======================================
// LEADERBOARD & PLAYER PROGRESS
// ======================================
function getPlayerRecords(){try{return JSON.parse(localStorage.getItem("financeversePlayers")||"[]");}catch(e){return [];}}
function savePlayerRecord(){const records=getPlayerRecords();const name=currentUser||"Explorer";const old=records.find(r=>r.name.toLowerCase()===name.toLowerCase());const xp=Number(document.getElementById("xpValue")?.textContent||120);const score=Number(document.getElementById("totalScoreValue")?.textContent||0);if(old){old.xp=Math.max(old.xp,xp);old.score=Math.max(old.score,score);}else records.push({name,xp,score});localStorage.setItem("financeversePlayers",JSON.stringify(records));}
function addRewards(xp,score){const xpEl=document.getElementById("xpValue");const scoreEl=document.getElementById("totalScoreValue");if(xpEl)xpEl.textContent=(Number(xpEl.textContent)||0)+xp;if(scoreEl)scoreEl.textContent=(Number(scoreEl.textContent)||0)+score;refreshDashboardStats();savePlayerRecord();}
function refreshDashboardStats(){const xp=Number(document.getElementById("xpValue")?.textContent||120);const level=Math.floor(xp/100)+1;const progress=xp%100;const levelEl=document.getElementById("levelValue");if(levelEl)levelEl.textContent=String(level).padStart(2,"0");const bar=document.getElementById("levelProgressBar");const pct=document.getElementById("levelProgressPercent");const txt=document.getElementById("levelProgressText");if(bar)bar.style.width=progress+"%";if(pct)pct.textContent=progress+"%";if(txt)txt.textContent="Level "+level+" Progress";}
function renderLeaderboard(){document.getElementById("pageHeading").textContent="Leaderboard";savePlayerRecord();const records=getPlayerRecords().sort((a,b)=>b.score-a.score||b.xp-a.xp);const mine=records.findIndex(r=>r.name.toLowerCase()===(currentUser||"Explorer").toLowerCase());document.getElementById("dynamicPage").innerHTML=`<div class="game-center-heading"><p class="section-label">TOP EXPLORERS</p><h2>LEADER<span>BOARD.</span></h2><p class="muted">Ranking is stored in this browser for the current demo.</p></div><div class="market-price-card"><div class="market-report-list">${records.length?records.map((r,i)=>`<div class="market-report-row"><span>${i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1)} ${r.name}${r.name===currentUser?' (You)':''}</span><strong>${r.score} pts · ${r.xp} XP</strong></div>`).join(""):'<p class="muted">No explorers yet. Complete a quiz or game to appear here.</p>'}</div><div class="market-learning-note"><h3>YOUR RANK</h3><p>${mine>=0?'You are currently ranked #'+(mine+1)+'. Keep earning points to climb higher!':'Complete an activity to join the leaderboard.'}</p></div></div>`;document.getElementById("dynamicPage").classList.remove("hidden");}

// ======================================
// NAVIGATION & GLOBAL EVENTS
// ======================================
function showPage(page){const overview=document.getElementById("studentOverview");const dynamic=document.getElementById("dynamicPage");overview.classList.add("hidden");dynamic.classList.add("hidden");document.querySelectorAll(".side-link[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));if(page==="overview"){document.getElementById("pageHeading").textContent="Dashboard";overview.classList.remove("hidden");refreshDashboardStats();return;}if(page==="quiz"){document.getElementById("pageHeading").textContent="Quiz Arena";renderQuizArena();return;}if(page==="games"){document.getElementById("pageHeading").textContent="Game Center";renderGameCenter();return;}if(page==="simulation"){renderSimulation();return;}if(page==="leaderboard"){renderLeaderboard();return;}}
document.querySelectorAll(".side-link[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
document.getElementById("logoutButton").addEventListener("click",()=>{if(!confirm("Are you sure you want to leave FINANCEVERSE?"))return;dashboardScreen.classList.add("hidden");loginScreen.classList.remove("hidden");document.getElementById("loginForm").reset();});

// Game Center event delegation
const dynamic=document.getElementById("dynamicPage");
dynamic.addEventListener("click",event=>{const t=event.target;
 if(t.closest("#openMarketGame")){renderMarketMaster();return;}if(t.closest("#openBudgetGame")){renderBudgetGame();return;}
 if(t.closest("#startMarket")){renderMarketDay();return;}if(t.closest("#marketBack")){renderGameCenter();return;}
 const price=t.closest("[data-price]");if(price){marketState.price=Number(price.dataset.price);dynamic.querySelectorAll("[data-price]").forEach(x=>x.classList.toggle("selected",x===price));const v=document.getElementById("marketPriceValue");if(v)v.textContent=marketState.price+" Coins";return;}
 const marketing=t.closest("[data-marketing]");if(marketing){marketState.marketing=Number(marketing.dataset.marketing);dynamic.querySelectorAll("[data-marketing]").forEach(x=>x.classList.toggle("selected",x===marketing));return;}
 if(t.closest("#marketStock"))return;if(t.closest("#runMarketDay")){const s=marketScenarios[marketState.day];const stock=Number(document.getElementById("marketStock").value);marketState.stock=stock;marketState.price=marketState.price||s.cost+3;runMarketDay();return;}
 if(t.closest("#nextMarketDay")){marketState.day++;if(marketState.day>=5)finishMarket();else{marketState.price=marketScenarios[marketState.day].cost+3;marketState.marketing=0;renderMarketDay();}return;}if(t.closest("#replayMarket")){renderMarketMaster();return;}
 if(t.closest("#startBudget")){renderBudgetDay();return;}if(t.closest("#budgetBack")){renderGameCenter();return;}const choice=t.closest("[data-budget-choice]");if(choice){applyBudgetChoice(Number(choice.dataset.budgetChoice));return;}if(t.closest("#budgetCareful")){budgetDaily("careful");return;}if(t.closest("#budgetBalanced")){budgetDaily("balanced");return;}if(t.closest("#budgetTreat")){budgetDaily("treat");return;}if(t.closest("#replayBudget")){renderBudgetGame();return;}
 const opportunity=t.closest("[data-opportunity]");if(opportunity){const result=document.getElementById("opportunityResult");result.textContent=opportunity.dataset.opportunity==="book"?"You chose knowledge. Opportunity cost: the concert experience you gave up.":"You chose entertainment. Opportunity cost: the learning benefit of the book you gave up.";dynamic.querySelectorAll("[data-opportunity]").forEach(x=>x.classList.toggle("selected",x===opportunity));return;}
 if(t.closest("#resetSimulation")){renderSimulation();return;}
});
dynamic.addEventListener("input",event=>{if(event.target.id==="simPrice")updateSimulation();if(event.target.id==="marketStock"){const v=Number(event.target.value);const val=document.getElementById("marketStockValue");const cost=document.getElementById("marketStockCost");if(val)val.textContent=v;if(cost)cost.textContent=v*marketScenarios[marketState.day].cost;}});

console.log("FINANCEVERSE universe is ready!");
