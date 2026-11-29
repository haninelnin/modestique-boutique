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

// Toggle mobile menu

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

const desktopScreen = window.matchMedia(
    "(min-width: 1001px)"
);

desktopScreen.addEventListener("change", event => {
    if (event.matches) {
        setMenuState(false);
    }
});


// =========================================
// 02. FASHION IN MOTION — VIDEO GALLERY
// =========================================

const filmTrack = document.querySelector("#film-track");
const filmCards = document.querySelectorAll(".film-media");
const filmPrev = document.querySelector("#film-prev");
const filmNext = document.querySelector("#film-next");
const filmProgress = document.querySelector("#film-progress-bar");

const supportsHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
);

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

// Check fullscreen or Picture-in-Picture

function isFilmFullscreen(video) {
    const fullscreenElement =
        document.fullscreenElement ||
        document.webkitFullscreenElement;

    return Boolean(
        document.pictureInPictureElement === video ||
        video.webkitDisplayingFullscreen ||
        (
            fullscreenElement &&
            (
                fullscreenElement === video ||
                fullscreenElement.contains(video)
            )
        )
    );
}

// Pause a video

function pauseFilm(card) {
    const video = card.querySelector("video");

    if (document.pictureInPictureElement !== video) {
        video.pause();
    }
}

// Play a video

function playFilm(card) {
    if (
        document.pictureInPictureElement &&
        document.pictureInPictureElement !== card.querySelector("video")
    ) {
        return;
    }

    const video = card.querySelector("video");

    // Pause all other videos

    filmCards.forEach(otherCard => {
        if (otherCard !== card) {
            pauseFilm(otherCard);
        }
    });

    // Start playback

    video.play().catch(() => {
        // Manual video controls remain available
    });
}


// =========================================
// 03. VIDEO INTERACTIONS
// =========================================

filmCards.forEach(card => {
    const video = card.querySelector("video");

    // Keep native browser controls enabled,
    // including Picture-in-Picture.

    video.controls = true;
    video.disablePictureInPicture = false;

    // Play video when hovering

    card.addEventListener("pointerenter", event => {
        if (
            supportsHover.matches &&
            event.pointerType === "mouse" &&
            !prefersReducedMotion.matches
        ) {
            playFilm(card);
        }
    });

    // Pause video when leaving

    card.addEventListener("pointerleave", event => {
        if (
            event.pointerType === "mouse" &&
            !isFilmFullscreen(video)
        ) {
            pauseFilm(card);
        }
    });

    // Pause other videos during playback

    video.addEventListener("play", () => {
        filmCards.forEach(otherCard => {
            if (otherCard !== card) {
                pauseFilm(otherCard);
            }
        });
    });
});


// =========================================
// 04. GALLERY NAVIGATION
// =========================================

if (filmTrack && filmPrev && filmNext && filmProgress) {

    function updateFilmNavigation() {

        const maxScroll = Math.max(
            0,
            filmTrack.scrollWidth - filmTrack.clientWidth
        );

        const currentScroll = Math.max(
            0,
            Math.min(filmTrack.scrollLeft, maxScroll)
        );

        // Disable arrows at the beginning and end

        filmPrev.disabled = currentScroll <= 2;

        filmNext.disabled =
            currentScroll >= maxScroll - 2;

        // Update gallery progress indicator

        const visibleRatio =
            filmTrack.scrollWidth > 0
                ? filmTrack.clientWidth / filmTrack.scrollWidth
                : 1;

        const progressWidth =
            Math.min(visibleRatio * 100, 100);

        const progressPosition = maxScroll > 0
            ? (currentScroll / maxScroll) * (100 - progressWidth)
            : 0;

        filmProgress.style.width = `${progressWidth}%`;

        filmProgress.style.left = `${progressPosition}%`;
    }

    // Scroll to previous or next video

    function scrollFilms(direction) {

        const firstCard =
            filmTrack.querySelector(".film-card");

        if (!firstCard) return;

        const gap = parseFloat(
            getComputedStyle(filmTrack).columnGap
        ) || 0;

        const scrollAmount =
            firstCard.getBoundingClientRect().width + gap;

        filmTrack.scrollBy({
            left: direction * scrollAmount,

            behavior: prefersReducedMotion.matches
                ? "auto"
                : "smooth"
        });
    }

    // Previous arrow

    filmPrev.addEventListener("click", () => {
        scrollFilms(-1);
    });

    // Next arrow

    filmNext.addEventListener("click", () => {
        scrollFilms(1);
    });

    // Update navigation while scrolling

    filmTrack.addEventListener(
        "scroll",
        updateFilmNavigation,
        { passive: true }
    );

    // Update navigation when screen size changes

    window.addEventListener(
        "resize",
        updateFilmNavigation
    );

    updateFilmNavigation();
}


// =========================================
// 05. PAUSE VIDEOS WHEN OUTSIDE THE SCREEN
// =========================================

if ("IntersectionObserver" in window) {

    const filmObserver = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {

                const video =
                    entry.target.querySelector("video");

                if (
                    !entry.isIntersecting &&
                    !isFilmFullscreen(video)
                ) {
                    pauseFilm(entry.target);
                }
            });
        },

        { threshold: 0 }
    );

    filmCards.forEach(card => {
        filmObserver.observe(card);
    });
}

// Pause videos when leaving browser tab

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        filmCards.forEach(pauseFilm);
    }
});


// =========================================
// 06. COLLECTION IMAGE VIEWER
// =========================================

const collectionExpandButtons =
    document.querySelectorAll(".collection-expand");

const collectionLightbox =
    document.getElementById("collection-lightbox");

const collectionLightboxImage =
    document.getElementById("collection-lightbox-image");

const collectionCloseButton =
    document.querySelector(".collection-lightbox-close");

let collectionPreviousOverflow = "";

// Open full image

collectionExpandButtons.forEach(button => {

    button.addEventListener("click", () => {

        const image = button
            .closest(".collection-image")
            .querySelector("img");

        collectionLightboxImage.src =
            image.currentSrc || image.src;

        collectionLightboxImage.alt = image.alt;

        collectionPreviousOverflow =
            document.body.style.overflow;

        collectionLightbox.showModal();

        document.body.style.overflow = "hidden";
    });
});

// Close using X button

collectionCloseButton.addEventListener("click", () => {
    collectionLightbox.close();
});

// Close by clicking outside image

collectionLightbox.addEventListener("click", event => {
    if (event.target === collectionLightbox) {
        collectionLightbox.close();
    }
});

// Restore scrolling whenever viewer closes

collectionLightbox.addEventListener("close", () => {
    document.body.style.overflow =
        collectionPreviousOverflow;
});


// =========================================
// 07. JOURNAL — ARTICLE SWITCHING & READ MORE
// =========================================

(() => {

    const journal = document.getElementById("journal");

    if (!journal) return;

    const articles = journal.querySelectorAll(
        ".journal-article"
    );

    const previousButton = journal.querySelector(
        "#journal-prev"
    );

    const nextButton = journal.querySelector(
        "#journal-next"
    );

    const currentCounter = journal.querySelector(
        "#journal-current"
    );

    const totalCounter = journal.querySelector(
        "#journal-total"
    );

    let currentArticle = 0;

    // ======================================
    // COLLAPSE ARTICLE
    // ======================================

    function collapseArticle(article) {

        const fullText = article.querySelector(
            ".journal-full-text"
        );

        const button = article.querySelector(
            ".journal-read-button"
        );

        fullText.hidden = true;

        button.setAttribute(
            "aria-expanded",
            "false"
        );

        button.querySelector(
            ".journal-button-text"
        ).textContent = "Read full article";

        // Keep SVG arrow instead of Unicode emoji

        button.querySelector(
            ".journal-button-arrow svg path"
        ).setAttribute(
            "d",
            "M4 12 12 4M5 4h7v7"
        );
    }

    // ======================================
    // DISPLAY SELECTED ARTICLE
    // ======================================

    function showArticle(index) {

        currentArticle =
            (index + articles.length) % articles.length;

        articles.forEach((article, articleIndex) => {

            collapseArticle(article);

            article.hidden =
                articleIndex !== currentArticle;
        });

        currentCounter.textContent = String(
            currentArticle + 1
        ).padStart(2, "0");

        totalCounter.textContent = String(
            articles.length
        ).padStart(2, "0");
    }

    // ======================================
    // PREVIOUS / NEXT ARTICLE
    // ======================================

    previousButton.addEventListener("click", () => {
        showArticle(currentArticle - 1);
    });

    nextButton.addEventListener("click", () => {
        showArticle(currentArticle + 1);
    });

    // ======================================
    // READ FULL ARTICLE / READ LESS
    // ======================================

    articles.forEach(article => {

        const button = article.querySelector(
            ".journal-read-button"
        );

        const fullText = article.querySelector(
            ".journal-full-text"
        );

        const buttonText = button.querySelector(
            ".journal-button-text"
        );

        const buttonArrow = button.querySelector(
            ".journal-button-arrow"
        );

        button.addEventListener("click", () => {

            const isExpanded =
                button.getAttribute("aria-expanded") === "true";

            if (isExpanded) {

                collapseArticle(article);

                button.scrollIntoView({
                    block: "nearest"
                });

            } else {

                fullText.hidden = false;

                button.setAttribute(
                    "aria-expanded",
                    "true"
                );

                buttonText.textContent = "Read less";

                // Change SVG path to upward arrow

                buttonArrow.querySelector(
                    "svg path"
                ).setAttribute(
                    "d",
                    "M8 13V3M3 8l5-5 5 5"
                );
            }
        });
    });

    // Initialize first article

    showArticle(0);

})();


// =========================================
// 08. NAVBAR APPEARANCE WHILE SCROLLING
// =========================================

const heroHeader = document.querySelector(".site-header");
const heroBanner = document.querySelector(".hero-section");

if (heroHeader && heroBanner) {

    function updateHeroHeader() {

        heroHeader.classList.toggle(
            "is-scrolled",
            heroBanner.getBoundingClientRect().bottom
                <= heroHeader.offsetHeight
        );
    }

    window.addEventListener(
        "scroll",
        updateHeroHeader,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        updateHeroHeader
    );

    window.addEventListener(
        "pageshow",
        updateHeroHeader
    );

    updateHeroHeader();
}


// =========================================
// 09. COLLECTION — CATEGORY TABS
// =========================================

const collectionTabs = Array.from(
    document.querySelectorAll(".collection-tab")
);

function selectCollectionTab(selectedTab) {

    const changed =
        selectedTab.getAttribute("aria-selected") !== "true";

    collectionTabs.forEach(tab => {

        const selected = tab === selectedTab;

        tab.setAttribute(
            "aria-selected",
            String(selected)
        );

        tab.tabIndex = selected ? 0 : -1;

        document.getElementById(
            tab.getAttribute("aria-controls")
        ).hidden = !selected;
    });

    // Animate newly selected collection

    if (changed) {

        const selectedPanel = document.getElementById(
            selectedTab.getAttribute("aria-controls")
        );

        animateCollectionPanel(selectedPanel);
    }
}

collectionTabs.forEach((tab, index) => {

    tab.addEventListener("click", () => {
        selectCollectionTab(tab);
    });

    // Keyboard navigation

    tab.addEventListener("keydown", event => {

        let next;

        if (event.key === "ArrowRight") {

            next =
                (index + 1) % collectionTabs.length;

        } else if (event.key === "ArrowLeft") {

            next =
                (index - 1 + collectionTabs.length)
                % collectionTabs.length;

        } else if (event.key === "Home") {

            next = 0;

        } else if (event.key === "End") {

            next = collectionTabs.length - 1;

        } else {

            return;
        }

        event.preventDefault();

        selectCollectionTab(collectionTabs[next]);

        collectionTabs[next].focus();
    });
});


// =========================================
// 10. SMOOTH SCROLL ENTRANCE ANIMATIONS
// =========================================

let mbScrollObserver;

// Elements that animate when scrolling

const mbScrollTargets = document.querySelectorAll(

    ".welcome-content, " +

    ".about-content, " +

    ".film-heading, " +

    ".philosophy-content, " +

    ".collection-header, " +

    ".journal-heading, " +

    ".conclusion-content, " +

    ".collection-panel:not([hidden]) .collection-gallery, " +

    ".collection-panel:not([hidden]) .collection-list"
);

// =========================================
// REVEAL AN ELEMENT
// =========================================

function revealScrollElement(element) {

    // Remove waiting state

    element.classList.remove(
        "mb-scroll-pending"
    );

    // Start animation

    element.classList.add(
        "mb-scroll-enter"
    );

    // Stop observing after animation starts

    mbScrollObserver?.unobserve(element);
}

// =========================================
// SCROLL OBSERVER
// =========================================

if (
    "IntersectionObserver" in window &&
    !prefersReducedMotion.matches
) {

    mbScrollObserver = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (
                    entry.isIntersecting &&
                    entry.intersectionRatio > 0
                ) {
                    revealScrollElement(entry.target);
                }
            });
        },

        {
            // Wait until content reaches visible screen

            rootMargin: "0px 0px -25% 0px",

            threshold: 0.001
        }
    );

    // Prepare every animated element

    mbScrollTargets.forEach(element => {

        element.classList.add(
            "mb-scroll-pending"
        );

        mbScrollObserver.observe(element);
    });
}


// =========================================
// 11. COLLECTION SWITCHING ANIMATIONS
// =========================================

// Replay outfit animations when switching
// between Women and Little Ones.

function animateCollectionPanel(panel) {

    if (
        !panel ||
        prefersReducedMotion.matches
    ) {
        return;
    }

    const animatedElements = panel.querySelectorAll(
        ".collection-gallery, .collection-list"
    );

    animatedElements.forEach(element => {

        // Stop previous observation

        mbScrollObserver?.unobserve(element);

        // Reset previous animation

        element.classList.remove(
            "mb-scroll-enter",
            "mb-scroll-pending"
        );

        // Allow browser to restart animation

        void element.offsetWidth;

        // Wait if content is below visible screen

        if (
            mbScrollObserver &&
            element.getBoundingClientRect().top >=
                window.innerHeight * 0.75
        ) {

            element.classList.add(
                "mb-scroll-pending"
            );

            mbScrollObserver.observe(element);

        } else {

            revealScrollElement(element);
        }
    });
}


// =========================================
// 12. REDUCED MOTION ACCESSIBILITY
// =========================================

prefersReducedMotion.addEventListener(

    "change",

    event => {

        if (!event.matches) return;

        // Stop scroll animations

        mbScrollObserver?.disconnect();

        // Make all content immediately visible

        document.querySelectorAll(

            ".mb-scroll-pending, .mb-scroll-enter"

        ).forEach(element => {

            element.classList.remove(
                "mb-scroll-pending",
                "mb-scroll-enter"
            );
        });
    }
);


// =========================================
// 13. BOUTIQUE LOCATION — CUSTOM MAP
// =========================================

// Load map only when approaching the section.

(() => {

    const container =
        document.getElementById("mb-boutique-map");

    const status =
        document.getElementById("mb-map-status");

    if (!container || !status) return;

    const apiKey = "texU5ROiUMpecQTgW8kN";

    const coordinates = [
        35.393694,
        33.569222
    ];

    const mapId =
        "01a223e9-078e-7c09-9b64-9944e91633f5";

    async function loadMap() {

        try {

            const base =
                "https://unpkg.com/maplibre-gl@4.7.1/dist/";

            const stylesheet =
                document.createElement("link");

            stylesheet.rel = "stylesheet";

            stylesheet.href =
                base + "maplibre-gl.css";

            const script =
                document.createElement("script");

            script.src =
                base + "maplibre-gl.js";

            await Promise.all(

                [stylesheet, script].map(element =>

                    new Promise((resolve, reject) => {

                        element.onload = resolve;

                        element.onerror = reject;

                        document.head.appendChild(element);
                    })
                )
            );

            // Initialize custom MapTiler map

            const map = new maplibregl.Map({

                container,

                style: `https://api.maptiler.com/maps/${mapId}/style.json?key=${encodeURIComponent(apiKey)}`,

                center: coordinates,

                zoom: 17,

                scrollZoom: false,

                attributionControl: true
            });

            // Map zoom controls

            map.addControl(

                new maplibregl.NavigationControl({
                    showCompass: false
                }),

                "top-right"
            );

            // Custom boutique marker

            const marker =
                document.createElement("div");

            marker.className = "mb-map-marker";

            marker.innerHTML = `
                <span>Modestique Boutique</span>

                <svg viewBox="0 0 34 42" aria-hidden="true">

                    <path
                        d="M17 1C8 1 1 8 1 17c0 11 16 24 16 24s16-13 16-24C33 8 26 1 17 1Z"
                        fill="#754E60"
                        stroke="white"
                        stroke-width="2"
                    />

                    <circle
                        cx="17"
                        cy="16"
                        r="5"
                        fill="white"
                    />

                </svg>
            `;

            new maplibregl.Marker({

                element: marker,

                anchor: "bottom"

            })

                .setLngLat(coordinates)

                .addTo(map);

            // Hide loading message

            map.once("load", () => {

                status.hidden = true;
            });

            // Handle map loading errors

            map.on("error", () => {

                if (!map.loaded() && !status.hidden) {

                    status.textContent =
                        "Map unavailable. Use Get directions to find us.";
                }
            });

        } catch (error) {

            status.textContent =
                "Map unavailable. Use Get directions to find us.";
        }
    }

    // Lazy-load map when approaching its section

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(

            entries => {

                if (
                    entries.some(entry => entry.isIntersecting)
                ) {

                    observer.disconnect();

                    loadMap();
                }
            },

            { rootMargin: "200px" }
        );

        observer.observe(container);

    } else {

        loadMap();
    }

})();