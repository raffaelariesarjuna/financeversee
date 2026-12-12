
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
