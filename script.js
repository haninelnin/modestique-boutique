
// =========================================
// 01. MOBILE NAVIGATION
// =========================================

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const navbar = document.querySelector(".navbar");

function setMenuState(isOpen) {

    navLinks.classList.toggle("is-open", isOpen);

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    menuToggle.setAttribute(
        "aria-label",
        isOpen
            ? "Close navigation menu"
            : "Open navigation menu"
    );
}


// Toggle the mobile menu

menuToggle.addEventListener("click", () => {

    const isOpen =
        menuToggle.getAttribute("aria-expanded") === "true";

    setMenuState(!isOpen);

});


// Close menu when a navigation link is clicked

navLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {
        setMenuState(false);
    });

});


// Close menu when clicking outside

document.addEventListener("click", event => {

    if (!navbar.contains(event.target)) {
        setMenuState(false);
    }

});


// Close menu when pressing Escape

document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        menuToggle.getAttribute("aria-expanded") === "true"
    ) {
        setMenuState(false);
        menuToggle.focus();
    }

});


// Reset mobile menu when switching to desktop

const desktopScreen = window.matchMedia("(min-width: 1001px)");

desktopScreen.addEventListener("change", event => {

    if (event.matches) {
        setMenuState(false);
    }

});
