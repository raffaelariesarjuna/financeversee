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
    document.getElementById("teacherWelcome").textContent = currentUser;

    const isTeacher = selectedRole === "teacher";

    document.getElementById("studentOverview")
        .classList.toggle("hidden", isTeacher);

    document.getElementById("teacherOverview")
        .classList.toggle("hidden", !isTeacher);

    document.querySelectorAll(".teacher-only").forEach(item => {
        item.classList.toggle("hidden", !isTeacher);
    });

    showPage("overview");
});

// DASHBOARD NAVIGATION

const pageContent = {
    learning: {
        title: "Learning Center",
        description: "Explore economics learning materials for Grade X, XI, and XII.",
        items: ["Grade X - Economic Foundations", "Grade XI - Economic Insights", "Grade XII - Economic Applications"]
    },
    quiz: {
        title: "Quiz Arena",
        description: "Challenge yourself and test your understanding of economics.",
        items: ["Knowledge Challenge", "Daily Economics Quiz", "Final Learning Assessment"]
    },
    games: {
        title: "Game Center",
        description: "Learn economics through exciting educational games.",
        items: ["Economic Match", "Market Master", "Budget Challenge"]
    },
    simulation: {
        title: "Economic Simulation",
        description: "Experience economic decisions through interactive scenarios.",
        items: ["Personal Budget Simulation", "Simple Business Simulation", "Market Price Simulation"]
    },
    leaderboard: {
        title: "Leaderboard",
        description: "See how explorers progress through their learning journey.",
        items: ["Your Ranking: Not available yet", "Class Ranking: Coming soon", "Achievement Ranking: Coming soon"]
    },
    classes: {
        title: "My Classes",
        description: "Manage your classes and monitor student participation.",
        items: ["Create a Class", "View Class Members", "Manage Class Activities"]
    },
    materials: {
        title: "Manage Materials",
        description: "Organize learning materials for your students.",
        items: ["Create Learning Material", "Edit Existing Material", "Publish Learning Material"]
    },
    reports: {
        title: "Reports & Scores",
        description: "Review learning performance and student assessment results.",
        items: ["Student Scores", "Class Performance", "Learning Progress Reports"]
    }
};

// ======================================
// LEARNING CENTER DATA
// ======================================

const learningData = {
  X: {
    title: "Grade X - Economic Foundations",
    description: "Mengenal dasar-dasar ilmu ekonomi.",
    topics: [
      {
        title: "Pengantar Ilmu Ekonomi",
        description: "Memahami pengertian, tujuan, dan ruang lingkup ilmu ekonomi.",
        objective: "Siswa mampu menjelaskan pengertian ilmu ekonomi dan perannya dalam kehidupan.",
        material: "Ilmu ekonomi merupakan ilmu yang mempelajari bagaimana manusia memenuhi kebutuhan yang tidak terbatas dengan sumber daya yang terbatas. Ilmu ekonomi membantu manusia menentukan pilihan dan menggunakan sumber daya secara bijak.",
        example: "Ketika memiliki uang saku Rp20.000, seorang siswa harus menentukan apakah uang tersebut akan digunakan untuk membeli makanan, alat tulis, atau ditabung.",
        summary: "Ilmu ekonomi membantu manusia membuat pilihan dalam menggunakan sumber daya yang terbatas."
      },
      {
        title: "Kebutuhan dan Kelangkaan",
        description: "Mengenali kebutuhan manusia dan masalah kelangkaan.",
        objective: "Siswa mampu membedakan kebutuhan dan menjelaskan penyebab kelangkaan.",
        material: "Kebutuhan adalah segala sesuatu yang diperlukan manusia untuk mempertahankan kehidupan dan mencapai kesejahteraan. Kelangkaan terjadi ketika alat pemuas kebutuhan terbatas dibandingkan kebutuhan manusia.",
        example: "Air bersih menjadi langka ketika musim kemarau panjang sehingga masyarakat perlu menghemat penggunaannya.",
        summary: "Kelangkaan mendorong manusia menentukan prioritas kebutuhan."
      },
      {
        title: "Biaya Peluang",
        description: "Memahami nilai pilihan terbaik yang dikorbankan.",
        objective: "Siswa mampu mengidentifikasi biaya peluang dalam pengambilan keputusan.",
        material: "Biaya peluang adalah nilai dari alternatif terbaik yang harus dikorbankan ketika seseorang memilih suatu tindakan.",
        example: "Jika kamu memilih bekerja paruh waktu daripada mengikuti kursus, maka kesempatan memperoleh ilmu dari kursus menjadi biaya peluang.",
        summary: "Setiap pilihan dapat memiliki biaya peluang."
      },
      {
        title: "Kegiatan dan Pelaku Ekonomi",
        description: "Mempelajari produksi, distribusi, konsumsi, dan pelaku ekonomi.",
        objective: "Siswa mampu menjelaskan kegiatan ekonomi dan peran pelakunya.",
        material: "Kegiatan ekonomi terdiri atas produksi, distribusi, dan konsumsi. Pelaku ekonomi meliputi rumah tangga konsumen, rumah tangga produsen, pemerintah, dan masyarakat luar negeri.",
        example: "Petani menghasilkan beras, pedagang menyalurkan beras, dan keluarga membeli beras untuk dikonsumsi.",
        summary: "Kegiatan ekonomi saling berkaitan dan melibatkan berbagai pelaku."
      }
    ]
  },

  XI: {
    title: "Grade XI - Economic Insights",
    description: "Memahami proses dan dinamika perekonomian.",
    topics: [
      {
        title: "Pendapatan Nasional",
        description: "Mengenal konsep dan pengukuran pendapatan nasional.",
        objective: "Siswa mampu menjelaskan konsep dasar pendapatan nasional.",
        material: "Pendapatan nasional merupakan ukuran aktivitas ekonomi suatu negara dalam periode tertentu. Konsep yang sering dipelajari antara lain PDB, PNB, dan pendapatan nasional.",
        example: "Nilai barang dan jasa akhir yang diproduksi di dalam suatu negara selama satu tahun digunakan dalam penghitungan PDB.",
        summary: "Pendapatan nasional digunakan untuk memahami kondisi perekonomian suatu negara."
      },
      {
        title: "Pertumbuhan dan Pembangunan Ekonomi",
        description: "Membedakan pertumbuhan ekonomi dan pembangunan ekonomi.",
        objective: "Siswa mampu menjelaskan perbedaan pertumbuhan dan pembangunan ekonomi.",
        material: "Pertumbuhan ekonomi berkaitan dengan peningkatan output suatu negara. Pembangunan ekonomi memiliki cakupan lebih luas karena memperhatikan perubahan struktur ekonomi dan kesejahteraan masyarakat.",
        example: "Peningkatan produksi nasional menunjukkan pertumbuhan, sedangkan peningkatan akses pendidikan dan kesehatan merupakan bagian dari pembangunan.",
        summary: "Pertumbuhan berfokus pada peningkatan output, sedangkan pembangunan mencakup kesejahteraan."
      },
      {
        title: "Ketenagakerjaan",
        description: "Mempelajari tenaga kerja, kesempatan kerja, dan pengangguran.",
        objective: "Siswa mampu mengidentifikasi masalah ketenagakerjaan.",
        material: "Ketenagakerjaan membahas penduduk usia kerja, angkatan kerja, kesempatan kerja, dan berbagai bentuk pengangguran.",
        example: "Lulusan sekolah yang sedang mencari pekerjaan tetapi belum mendapatkannya termasuk pengangguran terbuka.",
        summary: "Kualitas tenaga kerja dan ketersediaan pekerjaan memengaruhi kondisi ekonomi."
      },
      {
        title: "Inflasi dan Kebijakan Ekonomi",
        description: "Mengenali kenaikan harga umum dan kebijakan pengendaliannya.",
        objective: "Siswa mampu menjelaskan inflasi dan dampaknya terhadap masyarakat.",
        material: "Inflasi adalah kenaikan harga barang dan jasa secara umum dan terus-menerus. Pengendaliannya dapat melibatkan kebijakan moneter dan kebijakan fiskal.",
        example: "Ketika harga berbagai kebutuhan pokok meningkat secara berkelanjutan, daya beli masyarakat dapat menurun.",
        summary: "Inflasi memengaruhi daya beli dan stabilitas perekonomian."
      }
    ]
  },

  XII: {
    title: "Grade XII - Economic Applications",
    description: "Menerapkan konsep ekonomi dalam kehidupan masyarakat.",
    topics: [
      {
        title: "APBN dan APBD",
        description: "Memahami anggaran pendapatan dan belanja pemerintah.",
        objective: "Siswa mampu menjelaskan fungsi dan komponen anggaran pemerintah.",
        material: "APBN merupakan rencana keuangan tahunan pemerintah pusat yang disetujui oleh DPR. APBD merupakan rencana keuangan tahunan pemerintah daerah yang dibahas dan disetujui bersama DPRD.",
        example: "Pembangunan fasilitas pendidikan dan infrastruktur dapat dibiayai melalui anggaran pemerintah sesuai ketentuan.",
        summary: "APBN dan APBD menjadi instrumen penting dalam pengelolaan keuangan publik."
      },
      {
        title: "Perpajakan",
        description: "Mengenal fungsi pajak dan perannya dalam pembangunan.",
        objective: "Siswa mampu menjelaskan fungsi dan manfaat pajak.",
        material: "Pajak merupakan kontribusi wajib kepada negara berdasarkan undang-undang. Pajak digunakan untuk membiayai berbagai kebutuhan publik dan pembangunan.",
        example: "Penerimaan pajak dapat mendukung pembiayaan layanan pendidikan, kesehatan, dan infrastruktur.",
        summary: "Pajak merupakan salah satu sumber penerimaan negara."
      },
      {
        title: "Perdagangan Internasional",
        description: "Memahami ekspor, impor, dan kerja sama ekonomi antarnegara.",
        objective: "Siswa mampu menjelaskan manfaat dan tantangan perdagangan internasional.",
        material: "Perdagangan internasional merupakan kegiatan pertukaran barang dan jasa antarnegara. Kegiatan ini meliputi ekspor dan impor.",
        example: "Indonesia mengekspor produk tertentu ke negara lain dan mengimpor barang yang belum dapat dipenuhi dari produksi dalam negeri.",
        summary: "Perdagangan internasional memungkinkan negara saling memenuhi kebutuhan."
      },
      {
        title: "Lembaga Jasa Keuangan",
        description: "Mengenali peran lembaga keuangan dalam perekonomian.",
        objective: "Siswa mampu mengidentifikasi jenis dan fungsi lembaga jasa keuangan.",
        material: "Lembaga jasa keuangan menyediakan layanan yang berkaitan dengan penghimpunan, pengelolaan, dan penyaluran dana. Contohnya bank dan lembaga keuangan nonbank.",
        example: "Bank menyediakan layanan tabungan dan penyaluran kredit kepada masyarakat.",
        summary: "Lembaga jasa keuangan mendukung aktivitas ekonomi masyarakat."
      }
    ]
  }
};

// ======================================
// LEARNING CENTER FUNCTIONS
// ======================================
  const dynamicPage = document.getElementById("dynamicPage");

  dynamicPage.innerHTML = `
    <div class="learning-heading">
      <p class="section-label">EXPLORE YOUR KNOWLEDGE</p>
      <h2>Learning <span>Center.</span></h2>
      <p class="muted">Choose your grade and discover economics.</p>
    </div>

    <div class="grade-selector">
      ${["X", "XI", "XII"].map(grade => `
        <button class="grade-select-card" data-grade="${grade}">
          <span>GRADE</span>
          <strong>${grade}</strong>
          <small>Explore Learning →</small>
        </button>
      `).join("")}
    </div>

    <div id="learningContent">
      <div class="learning-empty">
        <div>✦</div>
        <h3>Your Learning Universe Awaits</h3>
        <p>Select your grade to explore learning materials.</p>
      </div>
    </div>
  `;

  dynamicPage.classList.remove("hidden");
}

function renderGradeTopics(grade) {
  const data = learningData[grade];
  const container = document.getElementById("learningContent");

  container.innerHTML = `
    <div class="learning-grade-heading">
      <div>
        <p class="section-label">YOUR SELECTED JOURNEY</p>
        <h3>${data.title}</h3>
        <p class="muted">${data.description}</p>
      </div>
      <button class="back-grade" data-action="back">← All Grades</button>
    </div>

    <div class="topic-grid">
      ${data.topics.map((topic, index) => `
        <article class="topic-card">
          <div class="topic-number">0${index + 1}</div>
          <p class="section-label">ECONOMICS MATERIAL</p>
          <h3>${topic.title}</h3>
          <p>${topic.description}</p>
          <button class="small-primary"
            data-action="topic"
            data-grade="${grade}"
            data-topic="${index}">
            Open Material →
          </button>
        </article>
      `).join("")}
    </div>
  `;
}

function renderTopicDetail(grade, index) {
  const topic = learningData[grade].topics[index];
  const container = document.getElementById("learningContent");

  container.innerHTML = `
    <button class="back-grade" data-action="grade" data-grade="${grade}">
      ← Back to Materials
    </button>

    <article class="material-detail">
      <p class="section-label">GRADE ${grade} · ECONOMICS</p>
      <h2>${topic.title}</h2>
      <p class="muted">${topic.description}</p>

      <div class="material-section">
        <h3>🎯 Learning Objectives</h3>
        <p>${topic.objective}</p>
      </div>

      <div class="material-section">
        <h3>📖 Learning Material</h3>
        <p>${topic.material}</p>
      </div>

      <div class="material-section example-section">
        <h3>💡 Real Life Example</h3>
        <p>${topic.example}</p>
      </div>

      <div class="material-section summary-section">
        <h3>✦ Key Takeaways</h3>
        <p>${topic.summary}</p>
      </div>

      <p class="material-note">
        Materi pengantar FINANCEVERSE. Referensi dan penyesuaian CP
        Kurikulum Merdeka akan dilengkapi pada tahap pengembangan konten.
      </p>

      <button class="small-primary" data-action="grade" data-grade="${grade}">
        Finish Reading →
      </button>
    </article>
  `;
}

// LEARNING CENTER CLICK HANDLER

document.getElementById("dynamicPage").addEventListener("click", event => {
  const button = event.target.closest("button[data-action], button[data-grade]");

  if (!button) return;

  if (button.dataset.grade && !button.dataset.action) {
    renderGradeTopics(button.dataset.grade);
    return;
  }

  const action = button.dataset.action;

  if (action === "back") {
    renderLearningCenter();
  }

  if (action === "grade") {
    renderGradeTopics(button.dataset.grade);
  }

  if (action === "topic") {
    renderTopicDetail(
      button.dataset.grade,
      Number(button.dataset.topic)
    );
  }
});

function showPage(page) {
    const studentOverview = document.getElementById("studentOverview");
    const teacherOverview = document.getElementById("teacherOverview");
    const dynamicPage = document.getElementById("dynamicPage");

    studentOverview.classList.add("hidden");
    teacherOverview.classList.add("hidden");
    dynamicPage.classList.add("hidden");

    document.querySelectorAll(".side-link").forEach(button => {
        button.classList.remove("active");
    });

    const selectedButton = document.querySelector(
        '.side-link[data-page="' + page + '"]'
    );

    if (selectedButton) {
        selectedButton.classList.add("active");
    }

    if (page === "overview") {
        document.getElementById("pageHeading").textContent = "Dashboard";

        if (selectedRole === "student") {
            studentOverview.classList.remove("hidden");
        } else {
            teacherOverview.classList.remove("hidden");
        }

        return;
    }

    if (page === "learning") {
        document.getElementById("pageHeading").textContent = "Learning Center";
        renderLearningCenter();
        return;
    }

    if (page === "quiz") {
        document.getElementById("pageHeading").textContent = "Quiz Arena";
        renderQuizArena();
        return;
    }

    if (page === "games") {
        document.getElementById("pageHeading").textContent = "Game Center";
        renderGameCenter();
        return;
    }

    const content = pageContent[page];

    if (!content) return;

    document.getElementById("pageHeading").textContent = content.title;

    dynamicPage.innerHTML = `
        <div class="dynamic-card">
            <p class="section-label">FINANCEVERSE EXPERIENCE</p>
            <h3>${content.title}</h3>
            <p>${content.description}</p>
        </div>

        ${content.items.map((item, index) => `
            <div class="dynamic-card">
                <h3>${index + 1}. ${item}</h3>
                <p>This feature will be developed in the next stage.</p>
            </div>
        `).join("")}
    `;

    dynamicPage.classList.remove("hidden");
}

// SIDEBAR BUTTONS

document.querySelectorAll(".side-link[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

// QUICK ACCESS BUTTONS

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.go);
    });
});

// LOG OUT

document.getElementById("logoutButton").addEventListener("click", () => {
    const confirmLogout = confirm("Are you sure you want to leave FINANCEVERSE?");

    if (!confirmLogout) return;

    dashboardScreen.classList.add("hidden");
    loginScreen.classList.remove("hidden");

    document.getElementById("loginForm").reset();

    selectedRole = "student";

    document.querySelectorAll(".role-button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.role === "student"
        );
    });
});

console.log("FINANCEVERSE universe is ready!");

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
  const xpDisplay = document.getElementById("xpValue");

  if (xpDisplay) {
    const currentXP = Number(xpDisplay.textContent) || 120;
    xpDisplay.textContent = currentXP + quizState.xp;
  }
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
      <p class="muted">Learn economics. Play smart. Earn rewards.</p>
    </div>

    <div class="game-center-grid">

      <article class="game-menu-card economic-match-card">
        <div class="game-menu-icon">🧩</div>
        <span class="game-tag">AVAILABLE NOW</span>
        <h3>Economic Match</h3>
        <p>Match economic terms with their correct definitions.</p>
        <div class="game-menu-info">
          <span>6 Pairs</span>
          <span>+5 XP / Pair</span>
        </div>
        <button class="game-play-button" id="openMatchGame">
          PLAY GAME →
        </button>
      </article>

      <article class="game-menu-card">
        <div class="game-menu-icon">📈</div>
        <span class="game-tag coming-soon">COMING NEXT</span>
        <h3>Market Master</h3>
        <p>Explore demand, supply, and market decisions.</p>
        <div class="game-menu-info">
          <span>Market Strategy</span>
          <span>Interactive</span>
        </div>
        <button class="game-play-button" id="openMarketGame">
        PLAY GAME →
        </button>
      </article>

      <article class="game-menu-card budget-challenge-card">
        <div class="game-menu-icon">💰</div>
        <span class="game-tag">AVAILABLE NOW</span>
        <h3>Budget Challenge</h3>
        <p>Manage your money, prioritize needs, and make smart financial choices.</p>
        <div class="game-menu-info">
          <span>Money Management</span>
          <span>Interactive</span>
        </div>
        <button class="game-play-button" id="openBudgetGame">
          PLAY GAME →
        </button>
      </article>

    </div>
  `;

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
  const xpDisplay = document.getElementById("xpValue");

  if (xpDisplay) {
    const currentXP = Number(xpDisplay.textContent) || 120;
    xpDisplay.textContent = currentXP + matchState.xp;
  }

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
// FINANCEVERSE - MARKET MASTER
// ======================================

const marketRounds = [
  { product: "Fresh Orange Juice", baseDemand: 24, event: "Cuaca panas membuat banyak orang mencari minuman segar." },
  { product: "School Lunch Box", baseDemand: 22, event: "Permintaan meningkat karena banyak siswa membutuhkan bekal." },
  { product: "Chocolate Cookies", baseDemand: 25, event: "Produk sedang populer di kalangan pembeli." },
  { product: "Reusable Bottle", baseDemand: 18, event: "Banyak pembeli mulai membandingkan harga." },
  { product: "Healthy Snack", baseDemand: 23, event: "Kesadaran hidup sehat meningkatkan minat pembeli." }
];

const marketPrices = [8, 10, 12, 14, 16];
const marketUnitCost = 6;
const marketStock = 30;

let marketState = {
  round: 0,
  cash: 0,
  totalRevenue: 0,
  totalCost: 0,
  totalProfit: 0,
  decisions: [],
  finished: false,
  selectedPrice: 10
};

// OPEN MARKET MASTER

function renderMarketMaster() {
  marketState = {
    round: 0,
    cash: 0,
    totalRevenue: 0,
    totalCost: 0,
    totalProfit: 0,
    decisions: [],
    finished: false,
    selectedPrice: 10
  };

  const dynamicPage = document.getElementById("dynamicPage");

  dynamicPage.innerHTML = `
    <div class="market-intro">
      <div class="market-icon">📈</div>
      <p class="section-label">BUSINESS STRATEGY SIMULATION</p>
      <h2>MARKET <span>MASTER.</span></h2>
      <p>Become a smart entrepreneur. Set your price, understand demand, and grow your profit.</p>

      <div class="market-rules">
        <div><strong>5</strong><small>Market Rounds</small></div>
        <div><strong>30</strong><small>Stock / Round</small></div>
        <div><strong>6</strong><small>Cost / Unit</small></div>
      </div>
            <div class="market-how">
        <h3>HOW TO PLAY</h3>
        <p>1. Choose a selling price for your product.</p>
        <p>2. The market responds to your price decision.</p>
        <p>3. Review the number of products sold and your profit.</p>
        <p>4. Complete all five rounds and collect XP!</p>
      </div>

      <button class="game-play-button" id="startMarketGame">
        START BUSINESS →
      </button>
    </div>
  `;

  dynamicPage.classList.remove("hidden");
}

// RENDER MARKET ROUND

function renderMarketRound() {
  const round = marketRounds[marketState.round];
  const dynamicPage = document.getElementById("dynamicPage");

  marketState.selectedPrice = 10;

  dynamicPage.innerHTML = `
    <div class="market-game">
      <div class="market-top">
        <button class="match-back-button" id="marketExit">← Exit Game</button>
        <span class="section-label">MARKET MASTER · ROUND ${marketState.round + 1}/5</span>
      </div>

      <div class="market-stats">
        <div><small>YOUR CASH</small><strong>${marketState.cash} coins</strong></div>
        <div><small>TOTAL PROFIT</small><strong>${marketState.totalProfit} coins</strong></div>
        <div><small>ROUND</small><strong>${marketState.round + 1}/5</strong></div>
      </div>

      <div class="market-product-card">
        <p class="section-label">YOUR PRODUCT</p>
        <div class="market-product-icon">📦</div>
        <h2>${round.product}</h2>
        <p>${round.event}</p>

        <div class="market-product-info">
          <div><small>STOCK AVAILABLE</small><strong>${marketStock} units</strong></div>
          <div><small>COST PER UNIT</small><strong>${marketUnitCost} coins</strong></div>
        </div>
      </div>

      <div class="market-price-card">
        <p class="section-label">YOUR BUSINESS DECISION</p>
        <h3>Set Your Selling Price</h3>
        <p>Choose the price that you think customers will accept.</p>

        <div class="market-price-options">
          ${marketPrices.map(price => `
            <button
              class="market-price-option ${price === 10 ? "selected" : ""}"
              data-market-price="${price}"
            >
              ${price}
              <small>coins</small>
            </button>
          `).join("")}
        </div>

        <div class="market-price-preview">
          <small>SELECTED SELLING PRICE</small>
          <strong id="selectedMarketPrice">10 coins</strong>
          <small>Estimated profit per unit: <span id="unitProfitPreview">4 coins</span></small>
        </div>

        <button class="game-play-button" id="confirmMarketPrice">
          CONFIRM PRICE →
        </button>
      </div>
    </div>
  `;

  dynamicPage.classList.remove("hidden");
}

// SELECT PRICE

function selectMarketPrice(price) {
  marketState.selectedPrice = price;

  document.querySelectorAll(".market-price-option").forEach(button => {
    button.classList.toggle(
      "selected",
      Number(button.dataset.marketPrice) === price
    );
  });

  document.getElementById("selectedMarketPrice").textContent =
    price + " coins";

  document.getElementById("unitProfitPreview").textContent =
    (price - marketUnitCost) + " coins";
}

// CALCULATE MARKET RESPONSE

function calculateMarketResult() {
  const round = marketRounds[marketState.round];
  const price = marketState.selectedPrice;

  // Higher prices generally reduce demand.
  const marketVariation = Math.floor(Math.random() * 5) - 2;

  const demand = Math.max(
    3,
    Math.min(
      30,
      round.baseDemand - ((price - 10) * 3) + marketVariation
    )
  );

  const sold = Math.min(demand, marketStock);
  const revenue = sold * price;
  const cost = sold * marketUnitCost;
  const profit = revenue - cost;

  marketState.cash += revenue;
  marketState.totalRevenue += revenue;
  marketState.totalCost += cost;
  marketState.totalProfit += profit;

  marketState.decisions.push({
    product: round.product,
    price,
    demand,
    sold,
    revenue,
    cost,
    profit
  });

  renderMarketResult({
    price,
    demand,
    sold,
    revenue,
    cost,
    profit
  });
}

// SHOW ROUND RESULT

function renderMarketResult(result) {
  const dynamicPage = document.getElementById("dynamicPage");

  const profitClass = result.profit >= 0
    ? "market-profit-positive"
    : "market-profit-negative";

  dynamicPage.innerHTML = `
    <div class="market-result-round">
      <p class="section-label">MARKET RESPONSE · ROUND ${marketState.round + 1}</p>
      <h2>Here's Your <span>Market Result.</span></h2>

      <div class="market-result-highlight">
        <small>YOUR PROFIT</small>
        <strong class="${profitClass}">${result.profit} coins</strong>
        <p>${result.profit >= 0 ? "Your business made a profit!" : "Your business experienced a loss."}</p>
      </div>

      <div class="market-result-grid">
        <div><small>Selling Price</small><strong>${result.price}</strong></div>
        <div><small>Market Demand</small><strong>${result.demand}</strong></div>
        <div><small>Products Sold</small><strong>${result.sold}</strong></div>
        <div><small>Revenue</small><strong>${result.revenue}</strong></div>
        <div><small>Total Cost</small><strong>${result.cost}</strong></div>
        <div><small>Profit</small><strong>${result.profit}</strong></div>
      </div>

      <div class="market-learning-note">
        <h3>💡 ECONOMICS INSIGHT</h3>
        <p>
          ${result.price > 10
            ? "A higher selling price generally reduces the quantity demanded. You may earn more per unit, but fewer customers may buy your product."
            : result.price < 10
              ? "A lower selling price can encourage more customers to buy. However, your profit per unit becomes smaller."
              : "At this price, compare your revenue and costs. A good business decision considers both demand and profit per unit."}
        </p>
      </div>

      <button class="game-play-button" id="nextMarketRound">
        ${marketState.round === 4 ? "VIEW FINAL REPORT →" : "NEXT MARKET ROUND →"}
      </button>
    </div>
  `;

  dynamicPage.classList.remove("hidden");
}

// NEXT ROUND

function nextMarketRound() {
  marketState.round++;

  if (marketState.round >= marketRounds.length) {
    finishMarketMaster();
  } else {
    renderMarketRound();
  }
}

// FINAL REPORT

function finishMarketMaster() {
  marketState.finished = true;

  const earnedXP = Math.max(
    10,
    10 + Math.floor(marketState.totalProfit / 20)
  );

  const averageProfit = Math.round(
    marketState.totalProfit / marketRounds.length
  );

  const dynamicPage = document.getElementById("dynamicPage");

  dynamicPage.innerHTML = `
    <div class="market-final-result">
      <div class="market-icon">🏆</div>
      <p class="section-label">BUSINESS SIMULATION COMPLETED</p>
      <h2>MARKET <span>MASTER!</span></h2>
      <p>You have completed all five market rounds.</p>

      <div class="market-final-profit">
        <small>TOTAL BUSINESS PROFIT</small>
        <strong>${marketState.totalProfit} coins</strong>
      </div>

      <div class="market-final-stats">
        <div><strong>${marketState.totalRevenue}</strong><small>Total Revenue</small></div>
        <div><strong>${marketState.totalCost}</strong><small>Total Cost</small></div>
        <div><strong>${earnedXP}</strong><small>XP Earned</small></div>
      </div>

      <h3>YOUR BUSINESS REPORT</h3>

      <div class="market-report-list">
        ${marketState.decisions.map((item, index) => `
          <div class="market-report-row">
            <span>${index + 1}. ${item.product}</span>
            <strong>${item.profit} coins</strong>
          </div>
        `).join("")}
      </div>

      <div class="market-learning-note">
        <h3>✦ WHAT DID YOU LEARN?</h3>
        <p>
          Selling price influences demand. Revenue is calculated by multiplying
          the selling price by the number of products sold. Profit is revenue
          minus total production cost.
        </p>
      </div>

      <button class="game-play-button" id="playMarketAgain">
        PLAY AGAIN ↻
      </button>

      <button class="match-back-button" id="marketBackToCenter">
        BACK TO GAME CENTER
      </button>
    </div>
  `;

  const xpDisplay = document.getElementById("xpValue");

  if (xpDisplay) {
    const currentXP = Number(xpDisplay.textContent) || 120;
    xpDisplay.textContent = currentXP + earnedXP;
  }
}

// MARKET MASTER EVENTS

document.getElementById("dynamicPage").addEventListener("click", event => {
  const target = event.target;

  if (target.closest("#openMarketGame")) {
    renderMarketMaster();
  }

  if (target.closest("#startMarketGame")) {
    marketState.round = 0;
    renderMarketRound();
  }

  const priceButton = target.closest("[data-market-price]");

  if (priceButton) {
          selectMarketPrice(Number(priceButton.dataset.marketPrice));
  }

  if (target.closest("#confirmMarketPrice")) {
    calculateMarketResult();
  }

  if (target.closest("#nextMarketRound")) {
    nextMarketRound();
  }

  if (target.closest("#playMarketAgain")) {
    renderMarketMaster();
  }

  if (target.closest("#marketBackToCenter")) {
    renderGameCenter();
  }

  if (target.closest("#marketExit")) {
    if (confirm("Exit Market Master? Your current progress will be lost.")) {
      renderGameCenter();
    }
  }
});




// ======================================
// FINANCEVERSE - BUDGET CHALLENGE
// ======================================

const budgetInitialCategories = [
  { name: "Kebutuhan", icon: "🍚", amount: 40, minimum: 35, description: "Makanan dan kebutuhan sehari-hari" },
  { name: "Transportasi", icon: "🚌", amount: 20, minimum: 15, description: "Biaya perjalanan" },
  { name: "Pendidikan", icon: "📚", amount: 15, minimum: 10, description: "Buku dan perlengkapan belajar" },
  { name: "Tabungan", icon: "🐷", amount: 15, minimum: 10, description: "Simpanan untuk masa depan" },
  { name: "Hiburan", icon: "🎮", amount: 10, minimum: 0, description: "Kebutuhan rekreasi" }
];

let budgetState = {
  income: 100,
  categories: [],
  finished: false
};

function renderBudgetGame() {
  budgetState = {
    income: 100,
    categories: budgetInitialCategories.map(item => ({ ...item })),
    finished: false
  };
  showBudgetIntro();
}

function showBudgetIntro() {
  const dynamicPage = document.getElementById("dynamicPage");
  document.getElementById("pageHeading").textContent = "Budget Challenge";

  dynamicPage.innerHTML = `
    <div class="budget-container">
      <div class="budget-header">
        <span class="budget-label">FINANCEVERSE GAME</span>
        <h2>💰 Budget Challenge</h2>
        <p>Can you manage your money wisely?</p>
      </div>

      <div class="budget-intro">
        <div class="budget-intro-icon">💳</div>
        <h3>Your Monthly Budget</h3>
        <div class="budget-income">100 Coins</div>
        <p>
          Kamu memiliki 100 Coins untuk memenuhi kebutuhan selama satu bulan.
          Atur anggaranmu dengan bijak!
        </p>
        <ul>
          <li>Prioritaskan kebutuhan utama.</li>
          <li>Sisihkan uang untuk tabungan.</li>
          <li>Jangan sampai pengeluaran melebihi anggaran.</li>
        </ul>
        <button id="startBudgetGame" class="game-play-button">
          START CHALLENGE →
        </button>
        <button id="budgetBackToGames" class="match-back-button">
          ← BACK TO GAME CENTER
        </button>
      </div>
    </div>
  `;

  dynamicPage.classList.remove("hidden");
}

function startBudgetRound() {
  renderBudgetBoard();
}

function renderBudgetBoard() {
  const dynamicPage = document.getElementById("dynamicPage");
  const total = budgetState.categories.reduce((sum, item) => sum + item.amount, 0);
  const remaining = budgetState.income - total;
  const allocatedPercent = Math.min(100, (total / budgetState.income) * 100);

  dynamicPage.innerHTML = `
    <div class="budget-container">
      <div class="budget-header">
        <span class="budget-label">YOUR FINANCIAL PLAN</span>
        <h2>Manage Your Budget</h2>
        <p>Atur pembagian uangmu sebelum menyelesaikan tantangan.</p>
      </div>

      <div class="budget-summary">
        <div>
          <span>Total Budget</span>
          <strong>${budgetState.income} Coins</strong>
        </div>
        <div>
          <span>Remaining</span>
          <strong class="${remaining < 0 ? "budget-danger" : ""}">${remaining} Coins</strong>
        </div>
      </div>

      <div class="budget-progress">
        <div style="width:${allocatedPercent}%"></div>
      </div>

      <div class="budget-list">
        ${budgetState.categories.map((item, index) => `
          <div class="budget-item">
            <div class="budget-item-info">
              <span class="budget-item-icon">${item.icon}</span>
              <div>
                <strong>${item.name}</strong>
                <small>${item.description} · Minimum ${item.minimum} Coins</small>
              </div>
            </div>
            <div class="budget-controls">
              <button type="button" class="budget-change"
                data-index="${index}" data-change="-5"
                ${item.amount < 5 ? "disabled" : ""}>−</button>
              <strong>${item.amount}</strong>
              <button type="button" class="budget-change"
                data-index="${index}" data-change="5"
                ${remaining < 5 ? "disabled" : ""}>+</button>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="budget-warning">
        ${remaining > 0
          ? `Masih ada ${remaining} Coins yang belum dialokasikan.`
          : remaining === 0
            ? "Seluruh anggaran sudah dialokasikan!"
            : "Anggaranmu melebihi batas!"}
      </div>

      <div class="budget-actions">
        <button id="finishBudgetGame" class="game-play-button" ${remaining !== 0 ? "disabled" : ""}>
          SUBMIT BUDGET →
        </button>
        <button id="budgetCancelGame" class="match-back-button">
          ← BACK TO GAME CENTER
        </button>
      </div>
    </div>
  `;

  dynamicPage.classList.remove("hidden");
}

function calculateBudgetScore() {
  // Skor berdasarkan terpenuhinya alokasi minimum pada setiap kategori.
  let score = 0;

  budgetState.categories.forEach(item => {
    if (item.minimum === 0 || item.amount >= item.minimum) {
      score += 20;
    } else {
      score += Math.floor((item.amount / item.minimum) * 20);
    }
  });

  return Math.min(100, score);
}

function finishBudgetGame() {
  if (budgetState.finished) return;

  const total = budgetState.categories.reduce((sum, item) => sum + item.amount, 0);
  if (total !== budgetState.income) return;

  budgetState.finished = true;

  const score = calculateBudgetScore();
  const xp = Math.max(10, Math.floor(score / 5));
  const savings = budgetState.categories.find(item => item.name === "Tabungan").amount;
  const needsMet = budgetState.categories
    .filter(item => item.name !== "Hiburan")
    .every(item => item.amount >= item.minimum);

  const feedback = score >= 90
    ? "Excellent! Kamu sangat bijak dalam mengatur keuangan."
    : score >= 70
      ? "Good job! Pengelolaan anggaranmu sudah cukup baik."
      : "Keep learning! Coba prioritaskan kebutuhan dan tabungan.";

  const dynamicPage = document.getElementById("dynamicPage");

  dynamicPage.innerHTML = `
    <div class="budget-container budget-result">
      <div class="budget-result-icon">🏆</div>
      <span class="budget-label">CHALLENGE COMPLETED</span>
      <h2>Budget Report</h2>
      <div class="budget-score">${score}<small>/100</small></div>
      <h3>${score >= 90 ? "Excellent!" : score >= 70 ? "Well Done!" : "Keep Practicing!"}</h3>
      <p>${feedback}</p>

      <div class="budget-result-details">
        <div><span>Allocated Budget</span><strong>${total} Coins</strong></div>
        <div><span>Saving Allocation</span><strong>${savings} Coins</strong></div>
        <div><span>Essential Needs</span><strong>${needsMet ? "Fulfilled" : "Not Yet"}</strong></div>
        <div><span>XP Earned</span><strong>+${xp} XP</strong></div>
      </div>

      <div class="budget-allocation-report">
        <h3>Your Allocation</h3>
        ${budgetState.categories.map(item => `
          <div class="budget-report-row">
            <span>${item.icon} ${item.name}</span>
            <strong>${item.amount} Coins</strong>
          </div>
        `).join("")}
      </div>

      <button id="replayBudgetGame" class="game-play-button">PLAY AGAIN ↻</button>
      <button id="backBudgetGame" class="match-back-button">BACK TO GAME CENTER</button>
    </div>
  `;

  const xpValue = document.getElementById("xpValue");
  if (xpValue) {
    xpValue.textContent = (Number(xpValue.textContent) || 0) + xp;
  }
}

// BUDGET CHALLENGE EVENTS
// Event delegation keeps buttons working even when dynamicPage content changes.

document.getElementById("dynamicPage").addEventListener("click", event => {
  const target = event.target;

  if (target.closest("#openBudgetGame")) {
    renderBudgetGame();
    return;
  }

  if (target.closest("#startBudgetGame")) {
    startBudgetRound();
    return;
  }

  if (target.closest("#budgetBackToGames") ||
      target.closest("#budgetCancelGame") ||
      target.closest("#backBudgetGame")) {
    renderGameCenter();
    return;
  }

  const changeButton = target.closest(".budget-change");
  if (changeButton) {
    if (budgetState.finished) return;

    const index = Number(changeButton.dataset.index);
    const change = Number(changeButton.dataset.change);
    const item = budgetState.categories[index];

    if (!item) return;

    const currentTotal = budgetState.categories.reduce((sum, category) => sum + category.amount, 0);

    if (change < 0 && item.amount >= Math.abs(change)) {
      item.amount += change;
    } else if (change > 0 && currentTotal + change <= budgetState.income) {
      item.amount += change;
    }

    renderBudgetBoard();
    return;
  }

  if (target.closest("#finishBudgetGame")) {
    finishBudgetGame();
    return;
  }

  if (target.closest("#replayBudgetGame")) {
    renderBudgetGame();
  }
});

console.log("FINANCEVERSE: Budget Challenge is ready!");

function renderLearningCenter() {
