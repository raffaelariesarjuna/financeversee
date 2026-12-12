
// ============================
// FINANCEVERSE JAVASCRIPT
// ============================

// Mobile Navigation

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("active");

    if (navLinks.classList.contains("active")) {
        menuToggle.textContent = "✕";
    } else {
        menuToggle.textContent = "☰";
    }
});

// Close menu after selecting navigation

document.querySelectorAll(".nav-links a").forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.classList.remove("active");
        menuToggle.textContent = "☰";
    });
});

// Grade Selection

function selectGrade(grade) {
    alert(
        "Welcome to FINANCEVERSE Grade " +
        grade +
        "! Learning features will be available in the next development stage."
    );
}

// Welcome Message

console.log("FINANCEVERSE website is ready!");
console.log("An Interactive Economics Learning Experience.");
