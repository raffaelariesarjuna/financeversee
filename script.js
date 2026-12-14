/* =====================================================
   FINANCEVERSE - SUPABASE INTEGRATED SYSTEM
   Student & Teacher | Database | Games | Reports
===================================================== */

/* =====================================================
   1. SUPABASE CONNECTION
===================================================== */

const SUPABASE_URL = "https://iqaqbsdmwhcmtmboztot.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_8b2YLoL61LVhRW04tEm-VQ_B_Zycw6F";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const $ = id => document.getElementById(id);

const introScreen = $("introScreen");
const loginScreen = $("loginScreen");
const registerScreen = $("registerScreen");
const dashboardScreen = $("dashboardScreen");
const dynamicPage = $("dynamicPage");

let selectedRole = "student";
let registerRole = "student";
let currentUser = null;
let currentProfile = null;
let activeTimer = null;
let introFinished = false;

let questionSearchTerm = "";
let questionDifficultyFilter = "all";
let editingQuestionId = null;

let memoryState = {};
let sortingState = {};
let wordState = {};
let quizState = {};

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

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function showMessage(element, message, type = "error") {
  if (!element) return;

  element.textContent = message;
  element.className = type;
}

function stopTimer() {
  if (activeTimer) {
    clearInterval(activeTimer);
    activeTimer = null;
  }
}

function getInternalEmail(username) {
  return `${String(username).trim().toLowerCase()}@financeverse.local`;
}

function getLevel(xp) {
  return Math.floor(Number(xp || 0) / 100) + 1;
}

function getProgress(xp) {
  return Number(xp || 0) % 100;
}

function currentDifficulty() {
  return $("gameDifficulty")?.value || "easy";
}

/* =====================================================
   2. INTRO
===================================================== */

function finishIntro() {
  if (introFinished) return;

  introFinished = true;

  if ($("loadingBar")) {
    $("loadingBar").style.width = "100%";
  }

  if ($("loadingText")) {
    $("loadingText").textContent = "UNIVERSE READY!";
  }

  $("enterButton")?.classList.remove("hidden");
}

let introProgress = 0;

const introTimer = setInterval(() => {
  introProgress = Math.min(100, introProgress + 2);

  if ($("loadingBar")) {
    $("loadingBar").style.width = introProgress + "%";
  }

  if ($("loadingText")) {
    if (introProgress < 30) {
      $("loadingText").textContent =
        "CONNECTING TO THE UNIVERSE...";
    } else if (introProgress < 65) {
      $("loadingText").textContent =
        "LOADING ECONOMICS WORLD...";
    } else if (introProgress < 100) {
      $("loadingText").textContent =
        "PREPARING YOUR JOURNEY...";
    }
  }

  if (introProgress >= 100) {
    clearInterval(introTimer);
    finishIntro();
  }
}, 65);

function openLogin() {
  introScreen?.classList.add("hidden");
  registerScreen?.classList.add("hidden");
  loginScreen?.classList.remove("hidden");
}

$("enterButton")?.addEventListener("click", openLogin);

$("skipIntro")?.addEventListener("click", () => {
  clearInterval(introTimer);
  finishIntro();
  openLogin();
});

$("backToIntro")?.addEventListener("click", () => {
  loginScreen?.classList.add("hidden");
  introScreen?.classList.remove("hidden");
});

/* =====================================================
   3. LOGIN ROLE SELECTION
===================================================== */

document.querySelectorAll(
  '#loginScreen [data-role]'
).forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(
      '#loginScreen [data-role]'
    ).forEach(item => item.classList.remove("active"));

    button.classList.add("active");
    selectedRole = button.dataset.role;
  });
});

/* =====================================================
   4. REGISTRATION PAGE - IMPROVED ERROR HANDLING
===================================================== */

$("showRegister")?.addEventListener("click", () => {
  loginScreen?.classList.add("hidden");
  registerScreen?.classList.remove("hidden");
});

$("backToLogin")?.addEventListener("click", () => {
  registerScreen?.classList.add("hidden");
  loginScreen?.classList.remove("hidden");
});

document.querySelectorAll(
  '[data-register-role]'
).forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(
      '[data-register-role]'
    ).forEach(item => item.classList.remove("active"));

    button.classList.add("active");

    registerRole = button.dataset.registerRole;

    $("teacherCodeGroup")?.classList.toggle(
      "hidden",
      registerRole !== "teacher"
    );

    if (registerRole !== "teacher" && $("teacherCode")) {
      $("teacherCode").value = "";
    }
  });
});

// Membaca pesan error asli dari Supabase Edge Function
async function getRegistrationError(error) {
  console.error("Registration raw error:", error);

  if (error?.context) {
    try {
      const response = error.context.clone
        ? error.context.clone()
        : error.context;

      const responseData = await response.json();

      console.error("Registration server response:", responseData);

      if (responseData?.error) {
        return responseData.error;
      }

      if (responseData?.message) {
        return responseData.message;
      }
    } catch (readError) {
      console.warn("Unable to read error response:", readError);
    }

    if (error.context.status) {
      return `Registration failed. Server returned HTTP ${error.context.status}.`;
    }
  }

  return error?.message || "Unable to create account.";
}

$("registerForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  const name = $("registerName").value.trim();
  const username = $("registerUsername").value.trim().toLowerCase();
  const password = $("registerPassword").value;
  const teacherCode = $("teacherCode")?.value || "";

  const message = $("registerMessage");
  const submitButton = event.submitter;

  if (!name || !username || !password) {
    showMessage(message, "Please complete all required fields.");
    return;
  }

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    showMessage(
      message,
      "Username must be 3–20 characters, using lowercase letters, numbers, or underscore."
    );
    return;
  }

  if (password.length < 8) {
    showMessage(message, "Password must be at least 8 characters.");
    return;
  }

  if (registerRole === "teacher" && !teacherCode.trim()) {
    showMessage(message, "Please enter the teacher verification code.");
    return;
  }

  if (submitButton) submitButton.disabled = true;

  showMessage(message, "Creating your account...", "muted");

  try {
    const { data, error } =
      await supabaseClient.functions.invoke("register-user", {
        body: {
          display_name: name,
          username,
          password,
          role: registerRole,
          teacher_code: teacherCode.trim()
        }
      });

    if (error) {
      const errorMessage = await getRegistrationError(error);
      throw new Error(errorMessage);
    }

    if (!data?.success) {
      throw new Error(
        data?.error || "Registration failed."
      );
    }

    showMessage(
      message,
      "Account created successfully! Please log in.",
      "success"
    );

    $("registerForm").reset();

    registerRole = "student";

    document.querySelectorAll(
      '[data-register-role]'
    ).forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.registerRole === "student"
      );
    });

    $("teacherCodeGroup")?.classList.add("hidden");

    setTimeout(() => {
      registerScreen?.classList.add("hidden");
      loginScreen?.classList.remove("hidden");
    }, 1200);

  } catch (error) {
    console.error("Registration error:", error);

    showMessage(
      message,
      error.message || "Unable to create account."
    );

  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

/* =====================================================
   5. LOGIN WITH SUPABASE AUTH
===================================================== */

$("loginForm")?.addEventListener("submit", async event => {
  event.preventDefault();

  const username = $("username").value.trim().toLowerCase();
  const password = $("password").value;

  if (!username || !password) {
    alert("Please enter your username and password.");
    return;
  }

  const submitButton = event.submitter;

  if (submitButton) submitButton.disabled = true;

  try {
    const { data: authData, error: authError } =
      await supabaseClient.auth.signInWithPassword({
        email: getInternalEmail(username),
        password
      });

    if (authError) throw authError;

    const { data: profile, error: profileError } =
      await supabaseClient
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .single();

    if (profileError) throw profileError;

    if (!profile) {
      throw new Error("User profile was not found.");
    }

    if (profile.role !== selectedRole) {
      await supabaseClient.auth.signOut();

      throw new Error(
        "The selected account type does not match this account."
      );
    }

    currentUser = authData.user;
    currentProfile = profile;

    await openDashboard();

  } catch (error) {
    console.error("Login error:", error);

    alert(
      error.message ||
      "Login failed. Please check your username and password."
    );

  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

/* =====================================================
   6. RESTORE SESSION
===================================================== */

async function restoreSession() {
  try {
    const { data } = await supabaseClient.auth.getSession();

    if (!data.session) return;

    const user = data.session.user;

    const { data: profile, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error || !profile) {
      await supabaseClient.auth.signOut();
      return;
    }

    currentUser = user;
    currentProfile = profile;
    selectedRole = profile.role;

    await openDashboard();

  } catch (error) {
    console.error("Session restore error:", error);
  }
}

/* =====================================================
   7. DASHBOARD
===================================================== */

async function openDashboard() {
  if (!currentProfile) return;

  const teacher = currentProfile.role === "teacher";

  introScreen?.classList.add("hidden");
  loginScreen?.classList.add("hidden");
  registerScreen?.classList.add("hidden");
  dashboardScreen?.classList.remove("hidden");

  const displayName =
    currentProfile.display_name || currentProfile.username;

  $("userName").textContent = displayName;
  $("userAvatar").textContent =
    displayName.charAt(0).toUpperCase();

  $("userRole").textContent = teacher ? "Teacher" : "Student";
  $("welcomeName").textContent = displayName;
  $("teacherWelcome").textContent = displayName;

  $("studentOverview")?.classList.toggle("hidden", teacher);
  $("teacherOverview")?.classList.toggle("hidden", !teacher);

  applyRoleAccess();

  await refreshDashboard();
  await showPage("overview");
}

function applyRoleAccess() {
  const teacher = currentProfile?.role === "teacher";

  document.querySelectorAll(".teacher-only").forEach(element => {
    element.classList.toggle("hidden", !teacher);
  });

  document.querySelectorAll(".student-only").forEach(element => {
    element.classList.toggle("hidden", teacher);
  });
}

/* =====================================================
   8. DATABASE: STUDENT AND GAME DATA
===================================================== */

async function getAllStudentProfiles() {
  const { data, error } = await supabaseClient
    .from("profiles")
    .select("id, display_name, username, total_xp, level, role")
    .eq("role", "student")
    .order("total_xp", { ascending: false });

  if (error) throw error;

  return data || [];
}

async function getStudentSessions() {
  const { data, error } = await supabaseClient
    .from("game_sessions")
    .select("*")
    .order("played_at", { ascending: false });

  if (error) throw error;

  return data || [];
}

async function getMySessions() {
  if (!currentUser) return [];

  const { data, error } = await supabaseClient
    .from("game_sessions")
    .select("*")
    .eq("player_id", currentUser.id)
    .order("played_at", { ascending: false });

  if (error) throw error;

  return data || [];
}

async function getMyAchievements() {
  if (!currentUser) return [];

  const { data, error } = await supabaseClient
    .from("player_achievements")
    .select("achievement_id, unlocked_at, achievements(*)")
    .eq("player_id", currentUser.id);

  if (error) throw error;

  return data || [];
}

/* =====================================================
   9. REFRESH DASHBOARD
===================================================== */

async function refreshDashboard() {
  if (!currentProfile) return;

  try {
    if (currentProfile.role === "student") {
      const sessions = await getMySessions();

      const totalScore = sessions.reduce(
        (sum, item) => sum + Number(item.score || 0),
        0
      );

      const xp = Number(currentProfile.total_xp || 0);
      const level = getLevel(xp);
      const progress = getProgress(xp);

      $("xpValue").textContent = xp;
      $("levelValue").textContent =
        String(level).padStart(2, "0");

      $("scoreValue").textContent = totalScore;

      $("levelProgressBar").style.width =
        progress + "%";

      $("levelProgressText").textContent =
        progress + " / 100 XP";

      $("levelMessage").textContent =
        (100 - progress) + " XP to your next level.";

    } else {
      const [players, sessions] = await Promise.all([
        getAllStudentProfiles(),
        getStudentSessions()
      ]);

      $("teacherPlayers").textContent = players.length;
      $("teacherGames").textContent = sessions.length;

      const average = sessions.length
        ? Math.round(
            sessions.reduce(
              (sum, item) => sum + Number(item.score || 0),
              0
            ) / sessions.length
          )
        : 0;

      $("teacherAverage").textContent = average;

      $("teacherSummary").innerHTML =
        renderStudentTableFromDatabase(players, sessions);
    }

  } catch (error) {
    console.error("Dashboard error:", error);
  }
}

function renderStudentTableFromDatabase(players, sessions) {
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
          ${players.map(player => {
            const records = sessions.filter(
              item => item.player_id === player.id
            );

            const score = records.reduce(
              (sum, item) => sum + Number(item.score || 0),
              0
            );

            return `
              <tr>
                <td>${escapeHTML(player.display_name)}</td>
                <td>${Number(player.level) || 1}</td>
                <td>${Number(player.total_xp) || 0}</td>
                <td>${score}</td>
                <td>${records.length}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>`;
}


/* =====================================================
   10. SAVE GAME RESULT TO SUPABASE - DEBUG VERSION
===================================================== */

async function recordGame(game, score, xp, difficulty) {
  if (!currentUser || currentProfile?.role !== "student") {
    console.warn("Only students can record game results.");
    return;
  }

  const safeScore = Math.max(0, Number(score) || 0);
  const safeXP = Math.max(0, Number(xp) || 0);

  let currentStep = "Preparing game result";

  try {

    // STEP 1: SAVE GAME SESSION
    currentStep = "Saving game session";

    const { error: sessionError } = await supabaseClient
      .from("game_sessions")
      .insert({
        player_id: currentUser.id,
        game_name: game,
        score: safeScore,
        xp_earned: safeXP,
        difficulty: difficulty || "easy",
        details: {
          source: "FINANCEVERSE"
        }
      });

    if (sessionError) throw sessionError;


    // STEP 2: UPDATE STUDENT XP
    currentStep = "Updating student XP";

    const newXP =
      Number(currentProfile.total_xp || 0) + safeXP;

    const newLevel = getLevel(newXP);

    const { data: updatedProfile, error: updateError } =
      await supabaseClient
        .from("profiles")
        .update({
          total_xp: newXP,
          level: newLevel
        })
        .eq("id", currentUser.id)
        .select()
        .single();

    if (updateError) throw updateError;

    currentProfile = updatedProfile;


    // STEP 3: CHECK ACHIEVEMENTS
    currentStep = "Checking achievements";

    await checkAchievements();


    // STEP 4: REFRESH DASHBOARD
    currentStep = "Refreshing dashboard";

    await refreshDashboard();

    console.log("Game result saved successfully:", {
      game,
      score: safeScore,
      xp: safeXP
    });

  } catch (error) {

    console.error("FINANCEVERSE SAVE ERROR:", {
      step: currentStep,
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
      error: error
    });

    alert(
      "Gagal menyimpan hasil permainan.\n\n" +
      "Tahap: " + currentStep + "\n" +
      "Pesan: " + (error.message || "Unknown error") + "\n" +
      "Kode: " + (error.code || "-")
    );
  }
}

/* =====================================================
   11. ACHIEVEMENTS
===================================================== */

async function checkAchievements() {
  if (currentProfile?.role !== "student") return;

  try {
    const sessions = await getMySessions();

    const totalGames = sessions.length;

    const totalScore = sessions.reduce(
      (sum, item) => sum + Number(item.score || 0),
      0
    );

    const xp = Number(currentProfile.total_xp || 0);
    const level = getLevel(xp);

    const checks = {
      first: totalGames >= 1,
      five: totalGames >= 5,
      xp100: xp >= 100,
      level5: level >= 5,
      score500: totalScore >= 500
    };

    const earned = await getMyAchievements();

    const existingIds = new Set(
      earned.map(item => item.achievements?.name)
    );

    const newlyUnlocked = [];

    for (const achievement of achievementList) {
      if (!checks[achievement.id]) continue;
      if (existingIds.has(achievement.name)) continue;

      const { data: databaseAchievement, error } =
        await supabaseClient
          .from("achievements")
          .select("id, name")
          .eq("name", achievement.name)
          .maybeSingle();

      if (error) {
        console.error(error);
        continue;
      }

      if (!databaseAchievement) continue;

      const { error: insertError } = await supabaseClient
        .from("player_achievements")
        .insert({
          player_id: currentUser.id,
          achievement_id: databaseAchievement.id
        });

      if (!insertError) {
        newlyUnlocked.push(achievement);
      }
    }

    if (newlyUnlocked.length) {
      showAchievementNotification(newlyUnlocked);
    }

  } catch (error) {
    console.error("Achievement error:", error);
  }
}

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

  setTimeout(() => notification.classList.add("show"), 100);
  setTimeout(() => notification.remove(), 4500);
}

/* =====================================================
   12. NAVIGATION
===================================================== */

async function showPage(page) {
  stopTimer();

  const teacher = currentProfile?.role === "teacher";

  const studentPages = [
    "quiz",
    "games",
    "leaderboard",
    "achievements",
    "history"
  ];

  if (teacher && studentPages.includes(page)) {
    page = "overview";
  }

  if (!teacher && page === "teacher") {
    page = "overview";
  }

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

  document.querySelectorAll(
    ".side-link[data-page]"
  ).forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  $("studentOverview")?.classList.toggle(
    "hidden",
    page !== "overview" || teacher
  );

  $("teacherOverview")?.classList.toggle(
    "hidden",
    page !== "overview" || !teacher
  );

  dynamicPage.classList.add("hidden");

  if (page === "overview") {
    await refreshDashboard();
    return;
  }

  dynamicPage.classList.remove("hidden");

  try {
    if (page === "games") renderGameCenter();
    if (page === "quiz") renderQuizSetup();
    if (page === "leaderboard") await renderLeaderboard();
    if (page === "achievements") await renderAchievements();
    if (page === "history") await renderHistory();
    if (page === "teacher") await renderTeacherDashboard();
  } catch (error) {
    console.error("Page error:", error);

    dynamicPage.innerHTML = `
      <div class="content-card">
        <p class="empty-state">
          Unable to load this page. Please try again.
        </p>
      </div>`;
  }
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.addEventListener("click", event => {
  const go = event.target.closest("[data-go]");

  if (go) showPage(go.dataset.go);
});

/* =====================================================
   13. LOGOUT
===================================================== */

$("logoutButton")?.addEventListener("click", async () => {
  stopTimer();

  try {
    await supabaseClient.auth.signOut();
  } catch (error) {
    console.error("Logout error:", error);
  }

  currentUser = null;
  currentProfile = null;
  selectedRole = "student";

  dashboardScreen?.classList.add("hidden");
  registerScreen?.classList.add("hidden");
  loginScreen?.classList.remove("hidden");

  $("password").value = "";

  document.querySelectorAll(
    '#loginScreen [data-role]'
  ).forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.role === "student"
    );
  });
});

/* =====================================================
   14. GAME CENTER
===================================================== */

function renderGameCenter() {
  if (currentProfile?.role !== "student") return;

  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">ENTER YOUR PLAYGROUND</p>
      <h2>GAME <span style="color:var(--violet)">CENTER.</span></h2>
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
          <span>Memory skills</span><span>Earn XP</span>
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
          <span>Classification</span><span>Earn XP</span>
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
          <span>Vocabulary</span><span>Earn XP</span>
        </div>
        <button class="game-play-button" data-game="word">
          PLAY GAME →
        </button>
      </article>

      <article class="game-menu-card">
        <div class="game-menu-icon">🔗</div>
        <span class="game-tag">ECONOMICS MATCHING</span>
        <h3>Match the Economy</h3>
        <p>Connect economic terms with their correct definitions.</p>
        <div class="game-menu-info">
          <span>Concept matching</span><span>Earn XP</span>
        </div>
        <button class="game-play-button" data-game="match">
          PLAY GAME →
        </button>
      </article>
    </div>`;
}

dynamicPage.addEventListener("click", event => {
  const button = event.target.closest("[data-game]");

  if (!button || currentProfile?.role !== "student") return;

  const difficulty = currentDifficulty();
  const game = button.dataset.game;

  if (game === "memory") startMemory(difficulty);
  if (game === "sorting") startSorting(difficulty);
  if (game === "word") startWord(difficulty);
  if (game === "match") startMatchEconomy(difficulty);
});

dynamicPage.addEventListener("click", event => {
  if (event.target.closest("[data-back-games]")) {
    showPage("games");
  }
});

/* =====================================================
   15. MEMORY MATCH
===================================================== */

const memoryPairs = [
  ["PASAR MONOPOLI", "Pasar yang hanya memiliki satu penjual."],
  ["PASAR OLIGOPOLI", "Pasar yang dikuasai beberapa perusahaan besar."],
  ["PERSAINGAN SEMPURNA", "Pasar dengan banyak penjual dan produk homogen."],
  ["PASAR MONOPOLISTIK", "Pasar dengan banyak penjual dan produk berbeda."],
  ["PASAR KONKRET", "Pasar tempat penjual dan pembeli bertemu secara langsung."],
  ["PASAR ABSTRAK", "Pasar tempat transaksi tidak harus bertemu langsung."],
  ["PASAR INPUT", "Pasar yang memperjualbelikan faktor-faktor produksi."],
  ["PASAR OUTPUT", "Pasar yang memperjualbelikan barang dan jasa hasil produksi."]
];

function startMemory(difficulty) {
  if (currentProfile?.role !== "student") return;

  const count = difficulty === "easy" ? 4 :
    difficulty === "medium" ? 6 : 8;

  const pairs = memoryPairs.slice(0, count);
  const cards = [];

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
      <p class="muted">Select two cards that belong to the same pair.</p>

      <div class="game-stats">
        <div class="game-stat">
          <small>PAIRS</small>
          <strong id="memoryPairs">0/${memoryState.cards.length / 2}</strong>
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
          <button class="match-card" data-memory="${card.id}">?</button>
        `).join("")}
      </div>

      <div id="memoryFeedback" class="muted">
        Find all matching pairs!
      </div>
    </div>`;
}

dynamicPage.addEventListener("click", event => {
  const card = event.target.closest("[data-memory]");

  if (!card || memoryState.locked || memoryState.finished) return;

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

  if (memoryState.selected.length !== 2) return;

  memoryState.moves++;

  const [firstId, secondId] = memoryState.selected;

  const first = memoryState.cards.find(item => item.id === firstId);
  const second = memoryState.cards.find(item => item.id === secondId);

  if (first.pair === second.pair && first.type !== second.type) {
    memoryState.matched.push(first.pair);
    memoryState.score += 10;
    memoryState.xp += 5;
    memoryState.selected = [];

    renderMemoryBoardUpdate();
    renderMemoryStats();

    if (memoryState.matched.length === memoryState.cards.length / 2) {
      finishMemory();
    }
  } else {
    memoryState.locked = true;

    const state = memoryState;

    setTimeout(() => {
      if (memoryState !== state) return;

      state.selected.forEach(cardId => {
        const element = dynamicPage.querySelector(
          `[data-memory="${cardId}"]`
        );

        if (element) {
          element.textContent = "?";
          element.classList.remove("selected");
        }
      });

      state.selected = [];
      state.locked = false;
    }, 700);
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
    `${memoryState.matched.length}/${memoryState.cards.length / 2}`;

  $("memoryMoves").textContent = memoryState.moves;
  $("memoryScore").textContent = memoryState.score;
  $("memoryXP").textContent = memoryState.xp;
}

async function finishMemory() {
  if (memoryState.finished) return;

  memoryState.finished = true;

  await recordGame(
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
      <div class="result-score">${memoryState.score} POINTS</div>
      <p>+${memoryState.xp} XP earned</p>
      <button class="primary-button" data-back-games>
        BACK TO GAME CENTER
      </button>
    </div>`;
}

/* =====================================================
   16. SORTING RUSH
===================================================== */

const sortingCategories = [
  "Rumah Tangga Konsumen",
  "Rumah Tangga Produsen",
  "Pemerintah",
  "Masyarakat Luar Negeri"
];

const sortingQuestions = [
  {
    text: "Menyediakan tenaga kerja kepada perusahaan.",
    category: "Rumah Tangga Konsumen"
  },
  {
    text: "Membeli barang dan jasa untuk memenuhi kebutuhan keluarga.",
    category: "Rumah Tangga Konsumen"
  },
  {
    text: "Menerima upah sebagai balas jasa faktor produksi.",
    category: "Rumah Tangga Konsumen"
  },
  {
    text: "Menghasilkan barang untuk dijual kepada masyarakat.",
    category: "Rumah Tangga Produsen"
  },
  {
    text: "Membayar gaji kepada para pekerja.",
    category: "Rumah Tangga Produsen"
  },
  {
    text: "Membeli bahan baku untuk kegiatan usaha.",
    category: "Rumah Tangga Produsen"
  },
  {
    text: "Memungut pajak dari masyarakat.",
    category: "Pemerintah"
  },
  {
    text: "Menyediakan fasilitas jalan dan layanan publik.",
    category: "Pemerintah"
  },
  {
    text: "Melakukan ekspor barang ke Indonesia.",
    category: "Masyarakat Luar Negeri"
  },
  {
    text: "Mengimpor mesin dari negara lain.",
    category: "Masyarakat Luar Negeri"
  }
];

function startSorting(difficulty) {
  if (currentProfile?.role !== "student") return;

  const count = difficultySettings[difficulty].count;

  sortingState = {
    questions: [...sortingQuestions]
      .sort(() => Math.random() - 0.5)
      .slice(0, count),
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

  if (!item) {
    finishSorting();
    return;
  }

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
          <strong>${sortingState.index + 1}/${sortingState.questions.length}</strong>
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
        <h3>${escapeHTML(item.text)}</h3>
      </div>

      <div class="answer-grid">
        ${sortingCategories.map(category => `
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

  if (!answer || sortingState.finished || answer.disabled) return;

  const item = sortingState.questions[sortingState.index];
  const state = sortingState;
  const correct = answer.dataset.sort === item.category;

  dynamicPage.querySelectorAll("[data-sort]").forEach(button => {
    button.disabled = true;

    if (button.dataset.sort === item.category) {
      button.classList.add("correct");
    }
  });

  if (correct) {
    state.score += 10;
    state.xp += difficultySettings[state.difficulty].xp;

    $("sortingFeedback").innerHTML =
      '<div class="feedback good">Correct! Great job!</div>';
  } else {
    state.lives--;
    answer.classList.add("wrong");

    $("sortingFeedback").innerHTML = `
      <div class="feedback bad">
        Not quite! Correct answer: ${item.category}.
      </div>`;
  }

  setTimeout(() => {
    if (sortingState !== state || state.finished) return;

    state.index++;

    if (
      state.lives <= 0 ||
      state.index >= state.questions.length
    ) {
      finishSorting();
    } else {
      renderSorting();
    }
  }, 850);
});

async function finishSorting() {
  if (sortingState.finished) return;

  sortingState.finished = true;

  await recordGame(
    "Sorting Rush",
    sortingState.score,
    sortingState.xp,
    sortingState.difficulty
  );

  dynamicPage.innerHTML = `
    <div class="result-card">
      <div class="result-icon">⚡</div>
      <h2>Sorting Complete!</h2>
      <p class="muted">Your classification challenge is finished.</p>
      <div class="result-score">${sortingState.score} POINTS</div>
      <p>+${sortingState.xp} XP earned</p>
      <button class="primary-button" data-back-games>
        BACK TO GAME CENTER
      </button>
    </div>`;
}

/* =====================================================
   17. WORD SCRAMBLE
===================================================== */

const wordQuestions = [
  {
    word: "KOPERASI",
    hint: "Badan usaha yang berasaskan kekeluargaan."
  },
  {
    word: "PERSERO",
    hint: "Bentuk BUMN yang modalnya terbagi atas saham."
  },
  {
    word: "PERUM",
    hint: "BUMN yang seluruh modalnya dimiliki negara dan tidak terbagi atas saham."
  },
  {
    word: "FIRMA",
    hint: "Badan usaha yang didirikan oleh dua orang atau lebih dengan satu nama bersama."
  },
  {
    word: "KOMANDITER",
    hint: "Nama lain dari bentuk badan usaha CV."
  },
  {
    word: "SAHAM",
    hint: "Bukti kepemilikan seseorang atas suatu perusahaan."
  },
  {
    word: "DIVIDEN",
    hint: "Bagian laba perusahaan yang dibagikan kepada pemegang saham."
  },
  {
    word: "WARALABA",
    hint: "Kerja sama usaha dengan menggunakan merek dan sistem bisnis pihak lain."
  },
  {
    word: "MERGER",
    hint: "Penggabungan dua perusahaan atau lebih menjadi satu perusahaan."
  },
  {
    word: "AKUISISI",
    hint: "Pengambilalihan kepemilikan atau pengendalian perusahaan lain."
  }
];

function scramble(word) {
  const result = word.split("");

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  if (result.join("") === word) result.reverse();

  return result.join("");
}

function startWord(difficulty) {
  if (currentProfile?.role !== "student") return;

  const count = difficultySettings[difficulty].count;

  wordState = {
    questions: [...wordQuestions]
      .sort(() => Math.random() - 0.5)
      .slice(0, count),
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

  if (!item) {
    finishWord();
    return;
  }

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
          <strong>${wordState.index + 1}/${wordState.questions.length}</strong>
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
        <div class="word-display">${wordState.scrambled}</div>
        <p class="muted">Hint: ${escapeHTML(item.hint)}</p>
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

  $("wordAnswer")?.focus();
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

  const state = wordState;
  const item = state.questions[state.index];
  const correct = answer === item.word;

  $("wordAnswer").disabled = true;
  $("submitWord").disabled = true;

  if (correct) {
    state.score += 10;
    state.xp += difficultySettings[state.difficulty].xp;

    $("wordFeedback").innerHTML =
      '<div class="feedback good">Excellent! Correct answer.</div>';
  } else {
    state.lives--;

    $("wordFeedback").innerHTML = `
      <div class="feedback bad">
        The correct word was ${item.word}.
      </div>`;
  }

  setTimeout(() => {
    if (wordState !== state || state.finished) return;

    state.index++;

    if (
      state.lives <= 0 ||
      state.index >= state.questions.length
    ) {
      finishWord();
    } else {
      renderWord();
    }
  }, 900);
}

async function finishWord() {
  if (wordState.finished) return;

  wordState.finished = true;

  await recordGame(
    "Word Scramble",
    wordState.score,
    wordState.xp,
    wordState.difficulty
  );

  dynamicPage.innerHTML = `
    <div class="result-card">
      <div class="result-icon">🔤</div>
      <h2>Word Challenge Complete!</h2>
      <div class="result-score">${wordState.score} POINTS</div>
      <p>+${wordState.xp} XP earned</p>
      <button class="primary-button" data-back-games>
        BACK TO GAME CENTER
      </button>
    </div>`;
}

/* =====================================================
   17. MATCH THE ECONOMY
===================================================== */

let matchEconomyState = {};
function shuffleArray(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function makeNoSameRowDefinitions(terms) {
  const definitions = [...terms];

  const offset = 1 + Math.floor(
    Math.random() * (definitions.length - 1)
  );

  return definitions
    .slice(offset)
    .concat(definitions.slice(0, offset));
}
const economyMatchPairs = [
  {
    term: "OPERASI PASAR TERBUKA",
    definition: "Kebijakan bank sentral dengan membeli atau menjual surat berharga."
  },
  {
    term: "POLITIK DISKONTO",
    definition: "Kebijakan mengubah tingkat suku bunga untuk memengaruhi jumlah uang beredar."
  },
  {
    term: "GIRO WAJIB MINIMUM",
    definition: "Ketentuan saldo minimum yang wajib disimpan bank umum di bank sentral."
  },
  {
    term: "KEBIJAKAN FISKAL",
    definition: "Kebijakan pemerintah dalam mengatur penerimaan dan pengeluaran negara."
  },
  {
    term: "SUBSIDI",
    definition: "Bantuan pemerintah untuk mengurangi beban biaya masyarakat atau produsen."
  },
  {
    term: "PAJAK",
    definition: "Pungutan wajib dari masyarakat yang digunakan untuk membiayai kebutuhan negara."
  },
  {
    term: "DEFISIT ANGGARAN",
    definition: "Keadaan ketika pengeluaran pemerintah lebih besar daripada penerimaannya."
  },
  {
    term: "SURPLUS ANGGARAN",
    definition: "Keadaan ketika penerimaan pemerintah lebih besar daripada pengeluarannya."
  }
];

function startMatchEconomy(difficulty) {
  if (currentProfile?.role !== "student") return;

  // Match the Economy uses 4, 6, or 8 pairs.
  const validDifficulty = ["easy", "medium", "hard"].includes(difficulty)
    ? difficulty
    : "easy";

  const count = validDifficulty === "easy" ? 4 :
    validDifficulty === "medium" ? 6 : 8;

  // Randomize the selected pairs and the terms independently.
  const pairs = shuffleArray(economyMatchPairs).slice(0, count);
  const terms = shuffleArray(pairs);

  // Rotate definitions so a correct answer never starts beside its term.
  const definitions = makeNoSameRowDefinitions(terms);

  matchEconomyState = {
    pairs,
    terms,
    definitions,
    selectedTerm: null,
    matched: [],
    score: 0,
    xp: 0,
    difficulty: validDifficulty,
    finished: false,
    locked: false
  };

  renderMatchEconomy();
}

function renderMatchEconomy() {
  const state = matchEconomyState;
  if (!state) return;

  dynamicPage.innerHTML = `
    <div class="game-panel">
      <button class="secondary-button" data-back-games>
        ← Game Center
      </button>

      <h2 style="margin-top:20px">🔗 Match the Economy</h2>
      <p class="muted">
        Select an economic term, then select its correct definition.
      </p>

      <div class="game-stats">
        <div class="game-stat">
          <small>PAIRS</small>
          <strong id="economyMatchProgress">
            ${state.matched.length}/${state.pairs.length}
          </strong>
        </div>
        <div class="game-stat">
          <small>SCORE</small>
          <strong id="economyMatchScore">${state.score}</strong>
        </div>
        <div class="game-stat">
          <small>XP</small>
          <strong id="economyMatchXP">${state.xp}</strong>
        </div>
      </div>

      <div style="
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:15px;
        margin-top:25px;
      ">
        <div>
          <h3>Economic Terms</h3>
          <div style="display:grid;gap:10px">
            ${state.terms.map(item => `
              <button
                class="answer-option ${state.selectedTerm === item.term ? "selected" : ""}"
                data-economy-term="${escapeHTML(item.term)}"
                ${state.matched.includes(item.term) ? "disabled" : ""}
                style="min-height:65px;${state.matched.includes(item.term)
                  ? "opacity:.45;background:#d1fae5;color:#065f46;" : ""}"
              >
                ${escapeHTML(item.term)}
              </button>
            `).join("")}
          </div>
        </div>

        <div>
          <h3>Definitions</h3>
          <div style="display:grid;gap:10px">
            ${state.definitions.map(item => `
              <button
                class="answer-option"
                data-economy-definition="${escapeHTML(item.term)}"
                ${state.matched.includes(item.term) ? "disabled" : ""}
                style="min-height:65px;font-size:13px;${state.matched.includes(item.term)
                  ? "opacity:.45;background:#d1fae5;color:#065f46;" : ""}"
              >
                ${escapeHTML(item.definition)}
              </button>
            `).join("")}
          </div>
        </div>
      </div>

      <div id="economyMatchFeedback" class="muted" style="margin-top:20px">
        Select a term to begin matching!
      </div>
    </div>
  `;
}

dynamicPage.addEventListener("click", event => {
  const termButton = event.target.closest("[data-economy-term]");
  const definitionButton = event.target.closest("[data-economy-definition]");
  const state = matchEconomyState;

  if (!state || state.finished || state.locked) return;

  if (termButton && !termButton.disabled) {
    state.selectedTerm = termButton.dataset.economyTerm;

    dynamicPage.querySelectorAll("[data-economy-term]")
      .forEach(button => {
        button.classList.toggle(
          "selected",
          button.dataset.economyTerm === state.selectedTerm
        );
      });

    const feedback = $("economyMatchFeedback");
    if (feedback) feedback.textContent = "Now choose the correct definition!";
    return;
  }

  if (definitionButton && !definitionButton.disabled) {
    const feedback = $("economyMatchFeedback");

    if (!state.selectedTerm) {
      if (feedback) feedback.textContent = "Select an economic term first!";
      return;
    }

    const selectedDefinition = definitionButton.dataset.economyDefinition;

    if (state.selectedTerm === selectedDefinition) {
      state.matched.push(state.selectedTerm);
      state.score += 10;
      state.xp += difficultySettings[state.difficulty].xp;
      state.selectedTerm = null;

      if (state.matched.length === state.pairs.length) {
        finishMatchEconomy();
        return;
      }

      renderMatchEconomy();
      const newFeedback = $("economyMatchFeedback");
      if (newFeedback) {
        newFeedback.innerHTML =
          '<div class="feedback good">Correct match! Great job!</div>';
      }
    } else {
      state.locked = true;
      state.selectedTerm = null;

      if (feedback) {
        feedback.innerHTML =
          '<div class="feedback bad">Not quite! Try another pair.</div>';
      }

      setTimeout(() => {
        if (matchEconomyState !== state || state.finished) return;
        state.locked = false;
        dynamicPage.querySelectorAll("[data-economy-term]")
          .forEach(button => button.classList.remove("selected"));
      }, 700);
    }
  }
});

async function finishMatchEconomy() {
  const state = matchEconomyState;
  if (!state || state.finished) return;

  state.finished = true;

  await recordGame(
    "Match the Economy",
    state.score,
    state.xp,
    state.difficulty
  );

  dynamicPage.innerHTML = `
    <div class="result-card">
      <div class="result-icon">🏆</div>
      <h2>Matching Complete!</h2>
      <p class="muted">Excellent! You matched all economic concepts.</p>
      <div class="result-score">${state.score} POINTS</div>
      <p>+${state.xp} XP earned</p>
      <button class="primary-button" data-back-games>
        BACK TO GAME CENTER
      </button>
    </div>
  `;
}

/* =====================================================
   18. QUIZ ARENA - DATABASE QUESTIONS
===================================================== */

function renderQuizSetup() {
  if (currentProfile?.role !== "student") return;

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

async function startQuiz(difficulty) {
  if (currentProfile?.role !== "student") return;

  const settings = difficultySettings[difficulty];

  try {
    const { data, error } = await supabaseClient
      .from("questions")
      .select("*")
      .eq("is_active", true)
      .in("difficulty", [difficulty, "all"]);

    if (error) throw error;

    if (!data?.length) {
      alert("There are no questions for this difficulty yet.");
      return;
    }

    const questions = [...data]
      .sort(() => Math.random() - 0.5)
      .slice(0, settings.count)
      .map(question => {
        const options = Array.isArray(question.options)
          ? question.options
          : [];

        return {
          id: question.id,
          q: question.question_text,
          a: options,
          c: Number(question.correct_answer),
          e: question.explanation || ""
        };
      });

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

  } catch (error) {
    console.error("Quiz loading error:", error);
    alert("Unable to load quiz questions.");
  }
}

function renderQuizQuestion() {
  stopTimer();

  const question = quizState.questions[quizState.index];

  if (!question) {
    finishQuiz();
    return;
  }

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
          <strong>${quizState.index + 1}/${quizState.questions.length}</strong>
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
        <p class="section-label">QUESTION ${quizState.index + 1}</p>
        <h3>${escapeHTML(question.q)}</h3>
      </div>

      <div class="answer-grid">
        ${question.a.map((answer, index) => `
          <button class="answer-option" data-answer="${index}">
            ${String.fromCharCode(65 + index)}. ${escapeHTML(answer)}
          </button>
        `).join("")}
      </div>

      <div id="quizFeedback"></div>

      <button id="nextQuizQuestion" class="primary-button hidden">
        NEXT QUESTION →
      </button>
    </div>`;

  const state = quizState;

  activeTimer = setInterval(() => {
    if (quizState !== state || state.finished) {
      stopTimer();
      return;
    }

    state.time--;

    if ($("quizTime")) {
      $("quizTime").textContent = state.time + "s";
    }

    if ($("quizTimerBar")) {
      $("quizTimerBar").style.width =
        (state.time / difficultySettings[state.difficulty].time * 100) + "%";
    }

    if (state.time <= 0) {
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
  stopTimer();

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
    quizState.xp += difficultySettings[quizState.difficulty].xp;
    quizState.correct++;

    $("quizFeedback").innerHTML = `
      <div class="feedback good">
        Correct! ${escapeHTML(question.e)}
      </div>`;
  } else {
    quizState.lives--;

    $("quizFeedback").innerHTML = `
      <div class="feedback bad">
        ${selected === -1 ? "Time is up!" : "Incorrect answer."}
        ${escapeHTML(question.e)}
      </div>`;
  }

  $("nextQuizQuestion").classList.remove("hidden");

  $("nextQuizQuestion").textContent =
    quizState.index === quizState.questions.length - 1 ||
    quizState.lives <= 0
      ? "VIEW RESULT →"
      : "NEXT QUESTION →";
}

async function finishQuiz() {
  if (quizState.finished) return;

  quizState.finished = true;
  stopTimer();

  const score = quizState.score || 0;
  const xp = quizState.xp || 0;
  const correct = quizState.correct || 0;
  const difficulty = quizState.difficulty || "easy";

  await recordGame("Quiz Arena", score, xp, difficulty);

  dynamicPage.innerHTML = `
    <div class="result-card">
      <div class="result-icon">🏆</div>
      <h2>Quiz Completed!</h2>
      <p class="muted">
        You answered ${correct} questions correctly.
      </p>
      <div class="result-score">${score} POINTS</div>
      <p>+${xp} XP earned</p>
      <button class="primary-button" data-back-games>
        BACK TO GAME CENTER
      </button>
    </div>`;
}

/* =====================================================
   19. LEADERBOARD
===================================================== */

async function renderLeaderboard() {
  const [players, sessions] = await Promise.all([
    getAllStudentProfiles(),
    getStudentSessions()
  ]);

  const ranking = players.map(player => {
    const records = sessions.filter(
      item => item.player_id === player.id
    );

    return {
      ...player,
      score: records.reduce(
        (sum, item) => sum + Number(item.score || 0),
        0
      )
    };
  }).sort((a, b) => {
    return b.score - a.score ||
      Number(b.total_xp || 0) - Number(a.total_xp || 0);
  });

  dynamicPage.innerHTML = `
    <div class="page-heading">
      <p class="section-label">ALL EXPLORERS</p>
      <h2>🏆 Leaderboard</h2>
      <p class="muted">All players ranked by their total scores.</p>
    </div>

    <div class="content-card table-wrap">
      ${ranking.length ? `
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
            ${ranking.map((player, index) => `
              <tr>
                <td>${["🥇","🥈","🥉"][index] || index + 1}</td>
                <td>${escapeHTML(player.display_name)}</td>
                <td>${Number(player.level) || 1}</td>
                <td>${Number(player.total_xp) || 0}</td>
                <td>${player.score}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      ` : `
        <p class="empty-state">No player records yet.</p>
      `}
    </div>`;
}

/* =====================================================
   20. ACHIEVEMENT COLLECTION
===================================================== */

async function renderAchievements() {
  const earned = await getMyAchievements();

  const earnedMap = new Map(
    earned.map(item => [
      item.achievements?.name,
      item.unlocked_at
    ])
  );

  const collected = achievementList.filter(item =>
    earnedMap.has(item.name)
  ).length;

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
        <strong>${collected}/${achievementList.length}</strong>
      </div>

      <div class="achievement-progress-track">
        <div class="achievement-progress-fill"
          style="width:${collected / achievementList.length * 100}%">
        </div>
      </div>

      <p class="muted">
        ${achievementList.length - collected} more badges waiting to be unlocked.
      </p>
    </div>

    <div class="achievement-grid">
      ${achievementList.map(item => {
        const date = earnedMap.get(item.name);
        const unlocked = !!date;

        return `
          <article class="achievement-card ${unlocked ? "unlocked" : "locked"}">
            <div class="icon">${unlocked ? item.icon : "🔒"}</div>
            <h3>${escapeHTML(item.name)}</h3>
            <p>${escapeHTML(item.description)}</p>
            <p class="achievement-status">
              ${unlocked ? "✓ UNLOCKED" : "🔒 LOCKED"}
            </p>
            ${unlocked ? `
              <small>
                Earned: ${new Date(date).toLocaleDateString("id-ID")}
              </small>
            ` : ""}
          </article>`;
      }).join("")}
    </div>`;
}

/* =====================================================
   21. GAME HISTORY
===================================================== */

async function renderHistory() {
  const history = await getMySessions();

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
                <td>${escapeHTML(item.game_name)}</td>
                <td>${escapeHTML(item.difficulty || "-")}</td>
                <td>${Number(item.score) || 0}</td>
                <td>+${Number(item.xp_earned) || 0}</td>
                <td>${new Date(item.played_at).toLocaleString("id-ID")}</td>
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

/* =====================================================
   22. TEACHER DASHBOARD
===================================================== */

async function renderTeacherDashboard() {
  if (currentProfile?.role !== "teacher") {
    await showPage("overview");
    return;
  }

  const [players, sessions] = await Promise.all([
    getAllStudentProfiles(),
    getStudentSessions()
  ]);

  const ranking = players.map(player => {
    const records = sessions.filter(
      item => item.player_id === player.id
    );

    const score = records.reduce(
      (sum, item) => sum + Number(item.score || 0),
      0
    );

    return {
      ...player,
      score,
      games: records.length
    };
  }).sort((a, b) => b.score - a.score);

  const average = sessions.length
    ? Math.round(
        sessions.reduce(
          (sum, item) => sum + Number(item.score || 0),
          0
        ) / sessions.length
      )
    : 0;

  const topStudent = ranking[0];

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
        <strong>${players.length}</strong>
      </div>
      <div class="game-stat">
        <small>TOTAL GAMES</small>
        <strong>${sessions.length}</strong>
      </div>
      <div class="game-stat">
        <small>AVERAGE SCORE</small>
        <strong>${average}</strong>
      </div>
      <div class="game-stat">
        <small>TOP STUDENT</small>
        <strong style="font-size:16px">
          ${topStudent ? escapeHTML(topStudent.display_name) : "-"}
        </strong>
      </div>
    </div>

    <div class="content-card">
      <div class="page-heading">
        <p class="section-label">STUDENT PERFORMANCE</p>
        <h3>🏆 Student Ranking</h3>
      </div>

      <div class="table-wrap">
        ${ranking.length ? `
          <table>
            <thead>
              <tr>
                <th>RANK</th>
                <th>STUDENT</th>
                <th>LEVEL</th>
                <th>XP</th>
                <th>SCORE</th>
                <th>GAMES</th>
              </tr>
            </thead>
            <tbody>
              ${ranking.map((player, index) => `
                <tr>
                  <td>${["🥇","🥈","🥉"][index] || index + 1}</td>
                  <td>${escapeHTML(player.display_name)}</td>
                  <td>${Number(player.level) || 1}</td>
                  <td>${Number(player.total_xp) || 0}</td>
                  <td>${player.score}</td>
                  <td>${player.games}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        ` : `
          <p class="empty-state">No student data available yet.</p>
        `}
      </div>
    </div>

    <div class="content-card" style="margin-top:18px">
      <div class="page-heading">
        <p class="section-label">LEARNING ACTIVITY</p>
        <h3>🕹️ Recent Game Activities</h3>
      </div>
      ${renderRecentActivities(sessions, players)}
    </div>

    ${renderGameReports(sessions, players, ranking)}

    ${renderQuestionManager()}
  `;
}

function renderRecentActivities(sessions, players) {
  if (!sessions.length) {
    return '<p class="empty-state">No activities recorded yet.</p>';
  }

  const names = new Map(
    players.map(player => [player.id, player.display_name])
  );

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
          ${sessions.slice(0, 30).map(item => `
            <tr>
              <td>${escapeHTML(names.get(item.player_id) || "Student")}</td>
              <td>${escapeHTML(item.game_name)}</td>
              <td>${Number(item.score) || 0}</td>
              <td>+${Number(item.xp_earned) || 0}</td>
              <td>${new Date(item.played_at).toLocaleString("id-ID")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>`;
}

/* =====================================================
   23. TEACHER GAME REPORTS
===================================================== */

function renderGameReports(sessions, players, ranking) {
  const games = [
    "Quiz Arena",
    "Memory Match",
    "Sorting Rush",
    "Word Scramble",
    "Match the Economy"
  ];

  const totalXP = sessions.reduce(
    (sum, item) => sum + Number(item.xp_earned || 0),
    0
  );

  const totalScore = sessions.reduce(
    (sum, item) => sum + Number(item.score || 0),
    0
  );

  const average = sessions.length
    ? Math.round(totalScore / sessions.length)
    : 0;

  const gameStats = games.map(game => {
    const records = sessions.filter(
      item => item.game_name === game
    );

    const score = records.reduce(
      (sum, item) => sum + Number(item.score || 0),
      0
    );

    return {
      game,
      count: records.length,
      average: records.length
        ? Math.round(score / records.length)
        : 0
    };
  });

  const maxCount = Math.max(
    1,
    ...gameStats.map(item => item.count)
  );

  const names = new Map(
    players.map(player => [player.id, player.display_name])
  );

  return `
    <section class="content-card" style="margin-top:25px">
      <div class="page-heading">
        <h2>📊 Game Reports</h2>
        <p class="muted">
          Laporan perkembangan dan aktivitas permainan siswa.
        </p>
      </div>

      <div style="
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(160px,1fr));
        gap:15px;
        margin:20px 0;
      ">
        <div class="game-stat">
          <h3>${sessions.length}</h3>
          <p>Total Percobaan</p>
        </div>
        <div class="game-stat">
          <h3>${average}</h3>
          <p>Rata-rata Skor</p>
        </div>
        <div class="game-stat">
          <h3>${totalXP}</h3>
          <p>Total XP Siswa</p>
        </div>
        <div class="game-stat">
          <h3>${players.length}</h3>
          <p>Total Siswa</p>
        </div>
      </div>

      <div style="margin-top:30px">
        <h3>🎮 Performa Setiap Permainan</h3>
        <p class="muted">
          Jumlah percobaan dan rata-rata skor setiap game.
        </p>

        <div style="margin-top:20px">
          ${gameStats.map(item => `
            <div style="margin-bottom:22px">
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
                  background:var(--violet);
                  border-radius:20px;
                "></div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div style="margin-top:35px">
        <h3>🏆 Peringkat Performa Siswa</h3>
        <div class="table-wrap" style="margin-top:15px">
          <table>
            <thead>
              <tr>
                <th>Peringkat</th>
                <th>Nama Siswa</th>
                <th>Percobaan</th>
                <th>Total Skor</th>
                <th>Total XP</th>
              </tr>
            </thead>
            <tbody>
              ${ranking.slice(0, 5).map((player, index) => {
                const xp = sessions
                  .filter(item => item.player_id === player.id)
                  .reduce(
                    (sum, item) => sum + Number(item.xp_earned || 0),
                    0
                  );

                return `
                  <tr>
                    <td>${["🥇","🥈","🥉","4","5"][index]}</td>
                    <td>${escapeHTML(player.display_name)}</td>
                    <td>${player.games}</td>
                    <td>${player.score}</td>
                    <td>${xp} XP</td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div style="margin-top:35px">
        <h3>🕹️ Aktivitas Permainan Terbaru</h3>
        <div class="table-wrap" style="margin-top:15px">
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
              ${sessions.slice(0, 8).map(item => `
                <tr>
                  <td>${escapeHTML(names.get(item.player_id) || "Student")}</td>
                  <td>${escapeHTML(item.game_name)}</td>
                  <td>${Number(item.score) || 0}</td>
                  <td>${Number(item.xp_earned) || 0} XP</td>
                  <td>${new Date(item.played_at).toLocaleDateString("id-ID")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>`;
}

/* =====================================================
   24. QUESTION MANAGEMENT - DATABASE
===================================================== */

async function getManagedQuestions() {
  const { data, error } = await supabaseClient
    .from("questions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map(question => ({
    id: question.id,
    q: question.question_text,
    a: Array.isArray(question.options) ? question.options : [],
    c: Number(question.correct_answer),
    e: question.explanation || "",
    difficulty: question.difficulty || "all",
    is_active: question.is_active
  }));
}

function renderQuestionManager() {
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
        >

        <select id="questionDifficultyFilter" class="game-input">
          <option value="all">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      <div id="questionFilterCount" class="muted">
        Loading questions...
      </div>

      <div class="question-card" style="margin-top:20px">
        <h3 id="questionFormTitle">➕ Add New Question</h3>

        <form id="managedQuestionForm">
          <label>Question</label>
          <textarea id="managedQuestionText"
            required rows="3"
            placeholder="Write your economics question..."
            class="game-input"
            style="width:100%;margin:10px 0"></textarea>

          <label>Answer Option A</label>
          <input id="managedAnswer0" class="game-input"
            required placeholder="Option A"
            style="width:100%;margin:10px 0">

          <label>Answer Option B</label>
          <input id="managedAnswer1" class="game-input"
            required placeholder="Option B"
            style="width:100%;margin:10px 0">

          <label>Answer Option C</label>
          <input id="managedAnswer2" class="game-input"
            required placeholder="Option C"
            style="width:100%;margin:10px 0">

          <label>Answer Option D</label>
          <input id="managedAnswer3" class="game-input"
            required placeholder="Option D"
            style="width:100%;margin:10px 0">

          <label>Correct Answer</label>
          <select id="managedCorrectAnswer" class="game-input"
            style="width:100%;margin:10px 0">
            <option value="0">A</option>
            <option value="1">B</option>
            <option value="2">C</option>
            <option value="3">D</option>
          </select>

          <label>Difficulty</label>
          <select id="managedDifficulty" class="game-input"
            style="width:100%;margin:10px 0">
            <option value="all">All Levels</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <label>Explanation / Discussion</label>
          <textarea id="managedExplanation"
            class="game-input"
            rows="3"
            placeholder="Explain why the answer is correct..."
            style="width:100%;margin:10px 0"></textarea>

          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:15px">
            <button type="submit" class="primary-button">
              💾 SAVE QUESTION
            </button>

            <button type="button" class="secondary-button"
              id="cancelQuestionEdit">
              CANCEL
            </button>
          </div>
        </form>
      </div>

      <div class="page-heading" style="margin-top:25px">
        <p class="section-label">QUESTION DATABASE</p>
        <h3>📚 Existing Questions</h3>
      </div>

      <div id="managedQuestionList"></div>
    </div>`;
}

function renderManagedQuestionList(questions) {
  const filtered = questions.filter(question => {
    const keyword = questionSearchTerm.toLowerCase();

    const matchesSearch =
      question.q.toLowerCase().includes(keyword) ||
      question.a.some(answer =>
        String(answer).toLowerCase().includes(keyword)
      );

    const matchesDifficulty =
      questionDifficultyFilter === "all" ||
      question.difficulty === questionDifficultyFilter ||
      question.difficulty === "all";

    return matchesSearch && matchesDifficulty;
  });

  if (!filtered.length) {
    return `
      <div class="question-card">
        <p class="empty-state">No questions match your search.</p>
      </div>`;
  }

  return filtered.map((question, index) => `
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
          ${escapeHTML(question.difficulty).toUpperCase()}
        </span>
      </div>

      <div style="margin-top:12px">
        ${question.a.map((answer, i) => `
          <p style="margin:7px 0">
            <strong>${String.fromCharCode(65 + i)}.</strong>
            ${escapeHTML(answer)}
            ${i === question.c
              ? '<span style="color:#f3c66b"> ✓ CORRECT</span>'
              : ""}
          </p>
        `).join("")}
      </div>

      <p class="muted" style="margin-top:10px">
        Explanation: ${escapeHTML(question.e || "-")}
      </p>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:15px">
        <button class="secondary-button"
          data-question-edit="${question.id}">
          ✏️ EDIT
        </button>

        <button class="secondary-button"
          data-question-delete="${question.id}">
          🗑️ DELETE
        </button>
      </div>
    </div>
  `).join("");
}

async function loadQuestionList() {
  const list = $("managedQuestionList");
  if (!list) return;

  try {
    const questions = await getManagedQuestions();

    list.innerHTML = renderManagedQuestionList(questions);

    const count = $("questionFilterCount");

    if (count) {
      const filtered = questions.filter(question => {
        const keyword = questionSearchTerm.toLowerCase();

        const matchesSearch =
          question.q.toLowerCase().includes(keyword) ||
          question.a.some(answer =>
            String(answer).toLowerCase().includes(keyword)
          );

        const matchesDifficulty =
          questionDifficultyFilter === "all" ||
          question.difficulty === questionDifficultyFilter ||
          question.difficulty === "all";

        return matchesSearch && matchesDifficulty;
      }).length;

      count.textContent =
        `Showing ${filtered} of ${questions.length} questions`;
    }

  } catch (error) {
    console.error("Question loading error:", error);

    list.innerHTML =
      '<p class="empty-state">Unable to load questions.</p>';
  }
}

function resetQuestionForm() {
  editingQuestionId = null;

  $("managedQuestionForm")?.reset();

  if ($("questionFormTitle")) {
    $("questionFormTitle").textContent = "➕ Add New Question";
  }

  const submit = document.querySelector(
    '#managedQuestionForm button[type="submit"]'
  );

  if (submit) submit.textContent = "💾 SAVE QUESTION";
}

async function editManagedQuestion(id) {
  if (currentProfile?.role !== "teacher") return;

  try {
    const questions = await getManagedQuestions();

    const question = questions.find(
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

  } catch (error) {
    console.error(error);
    alert("Unable to open this question.");
  }
}

async function deleteManagedQuestion(id) {
  if (currentProfile?.role !== "teacher") return;

  if (!confirm("Are you sure you want to delete this question?")) {
    return;
  }

  try {
    const { error } = await supabaseClient
      .from("questions")
      .delete()
      .eq("id", id);

    if (error) throw error;

    await loadQuestionList();

  } catch (error) {
    console.error(error);
    alert("Unable to delete question. Check teacher permissions.");
  }
}

dynamicPage.addEventListener("submit", async event => {
  if (event.target.id !== "managedQuestionForm") return;

  event.preventDefault();

  if (currentProfile?.role !== "teacher") return;

  const questionText = $("managedQuestionText").value.trim();

  const answers = [
    $("managedAnswer0").value.trim(),
    $("managedAnswer1").value.trim(),
    $("managedAnswer2").value.trim(),
    $("managedAnswer3").value.trim()
  ];

  const correctAnswer = Number($("managedCorrectAnswer").value);
  const difficulty = $("managedDifficulty").value;
  const explanation = $("managedExplanation").value.trim();

  if (!questionText || answers.some(answer => !answer)) {
    alert("Please complete the question and all four answer options.");
    return;
  }

  const questionData = {
    question_text: questionText,
    options: answers,
    correct_answer: String(correctAnswer),
    explanation,
    difficulty,
    is_active: true,
    created_by: currentUser.id
  };

  try {
    let result;

    if (editingQuestionId) {
      result = await supabaseClient
        .from("questions")
        .update(questionData)
        .eq("id", editingQuestionId);
    } else {
      result = await supabaseClient
        .from("questions")
        .insert(questionData);
    }

    if (result.error) throw result.error;

    alert(
      editingQuestionId
        ? "Question updated successfully!"
        : "New question added successfully!"
    );

    questionSearchTerm = "";
    questionDifficultyFilter = "all";

    await renderTeacherDashboard();

  } catch (error) {
    console.error("Save question error:", error);
    alert("Unable to save question. Check teacher permissions.");
  }
});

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

dynamicPage.addEventListener("input", event => {
  if (event.target.id === "questionSearch") {
    questionSearchTerm = event.target.value;
    loadQuestionList();
  }
});

dynamicPage.addEventListener("change", event => {
  if (event.target.id === "questionDifficultyFilter") {
    questionDifficultyFilter = event.target.value;
    loadQuestionList();
  }
});

/* =====================================================
   25. TEACHER DASHBOARD QUESTION INITIALIZATION
===================================================== */

const originalRenderTeacherDashboard = renderTeacherDashboard;

renderTeacherDashboard = async function() {
  await originalRenderTeacherDashboard();
  await loadQuestionList();
};

/* =====================================================
   26. ACHIEVEMENT STYLE
===================================================== */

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

/* =====================================================
   27. INITIALIZE FINANCEVERSE
===================================================== */

console.log("FINANCEVERSE Supabase system is ready.");

restoreSession();
