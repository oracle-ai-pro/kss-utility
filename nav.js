document.addEventListener("DOMContentLoaded", () => {
    applyTabFavicon();
    initNavigationSystem();
});

const MOBILE_BREAKPOINT = 850;

function applyTabFavicon() {
    const miniLogoSrc = "assets/kss-mini-logo.png";
    let linkEl = document.querySelector('link[rel="icon"]');
    if (!linkEl) {
        linkEl = document.createElement("link");
        linkEl.rel = "icon";
        linkEl.type = "image/png";
        document.head.appendChild(linkEl);
    }
    linkEl.href = miniLogoSrc;
}

function getParentChildren(userData) {
    if (!userData) return [];
    const candidates = [
        userData.kindName,
        userData.secondKindName,
        userData.secondkindName
    ];
    return candidates
        .map(v => (typeof v === "string" ? v.trim() : ""))
        .filter(Boolean);
}

function normalizeRole(rawRole) {
    const r = String(rawRole || "").trim().toLowerCase();
    if (r === "student" || r === "child" || r === "schüler" || r === "schueler") return "schueler";
    if (r === "teacher" || r === "lehrer") return "lehrer";
    if (r === "parent" || r === "eltern") return "eltern";
    if (r === "admin" || r === "administrator") return "admin";
    return r || "schueler";
}

function isMobileViewport() {
    return window.innerWidth <= MOBILE_BREAKPOINT;
}

function initNavigationSystem() {
    const isLoggedIn = sessionStorage.getItem("isLoggedIn");
    const userRole = normalizeRole(sessionStorage.getItem("userRole"));
    sessionStorage.setItem("userRole", userRole);

    const userName = sessionStorage.getItem("userName") || "Benutzer";

    let userData = {};
    try {
        userData = JSON.parse(sessionStorage.getItem("userData") || "{}");
    } catch (e) {
        userData = {};
    }

    if (!isLoggedIn || isLoggedIn !== "true") {
        if (!window.location.pathname.endsWith("login.html")) {
            window.location.href = "login.html";
        }
        return;
    }

    let parentChildren = [];
    let activeChildName = "";
    if (userRole === "eltern") {
        parentChildren = getParentChildren(userData);
        sessionStorage.setItem("parentChildren", JSON.stringify(parentChildren));

        const savedChild = sessionStorage.getItem("activeChildName");
        if (savedChild && parentChildren.includes(savedChild)) {
            activeChildName = savedChild;
        } else {
            activeChildName = parentChildren[0] || "";
            sessionStorage.setItem("activeChildName", activeChildName);
        }
    }

    const navContainer = document.getElementById("mainNav");
    if (!navContainer) return;

    const allLinks = [
        { id: "allgemein", title: "Allgemein", icon: "home", url: "index.html", roles: ["admin", "lehrer", "eltern", "schueler"] },
        { id: "mitteilungen", title: "Mitteilungen", icon: "chat", url: "mitteilungen.html", roles: ["admin", "lehrer", "eltern", "schueler"] },
        { id: "stundenplan", title: "Stundenplan", icon: "calendar_today", url: "stundenplan.html", roles: ["admin", "lehrer", "eltern", "schueler"] },
        { id: "klassenbuch", title: "Klassenbuch", icon: "menu_book", url: "class_register.html", roles: ["admin", "lehrer"] },
        { id: "meine_unterricht", title: "Meine Unterricht", icon: "co_present", url: "meine-unterricht.html", roles: ["admin", "lehrer"] },
        { id: "weitere_planen", title: "Weitere Planen", icon: "alt_route", url: "weitere-planen.html", roles: ["admin", "lehrer", "eltern", "schueler"] },
        { id: "abwesenheiten", title: "Abwesenheiten", icon: "hotel", url: "abwesenheiten.html", roles: ["admin", "lehrer", "eltern", "schueler"] },
        { id: "dienste", title: "Dienste", icon: "flight_takeoff", url: "dienste.html", roles: ["admin", "lehrer", "eltern", "schueler"] },
        { id: "pruefungen", title: "Prüfungen", icon: "assignment", url: "pruefungen.html", roles: ["admin", "lehrer", "eltern", "schueler"] },
        { id: "profile", title: "Profil", icon: "person", url: "profile.html", roles: ["admin", "lehrer", "eltern", "schueler"] }
    ];

    const roleLabels = {
        "admin": "⚙️ Admin",
        "lehrer": "👨‍🏫 Lehrer*in",
        "eltern": "👨‍👩‍👦 Eltern",
        "schueler": "🎓 Schüler*in"
    };

    const availableLinks = allLinks.filter(link => link.roles.includes(userRole));
    const currentPage = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    const dayNumber = String(new Date().getDate());

    function renderIcon(link) {
        if (link.id === "stundenplan") {
            return `
                <span class="nav-day-badge" aria-hidden="true">
                    <span class="material-symbols-outlined">calendar_today</span>
                    <span class="nav-day-num">${dayNumber}</span>
                </span>
            `;
        }
        return `<span class="material-symbols-outlined" aria-hidden="true">${link.icon}</span>`;
    }

    function renderChildSwitcher() {
        if (userRole !== "eltern" || parentChildren.length === 0) return "";
        const optionsHtml = parentChildren
            .map(child => `<option value="${child}" ${child === activeChildName ? "selected" : ""}>${child}</option>`)
            .join("");
        return `
            <div class="child-switcher-box">
                <label for="navChildSelect" class="child-switcher-label">Kind auswählen (${parentChildren.length})</label>
                <select id="navChildSelect" class="child-switcher-select" onchange="switchActiveChild(this.value)">
                    ${optionsHtml}
                </select>
            </div>
        `;
    }

    function attachLogoFallbacks() {
        navContainer.querySelectorAll(".nav-brand-logo").forEach(img => {
            img.addEventListener("error", () => {
                if (!img.dataset.fb) {
                    img.dataset.fb = "1";
                    img.src = "kss-logo.png";
                } else {
                    img.style.display = "none";
                }
            });
        });
    }

    function renderDesktopSidebar() {
        navContainer.setAttribute("data-nav-mode", "desktop");
        const menuItemsHtml = availableLinks.map(link => {
            const isActive = currentPage === link.url.toLowerCase() ? "active" : "";
            return `
                <a href="${link.url}" class="menu-item ${isActive}">
                    ${renderIcon(link)}
                    <span class="menu-text">${link.title}</span>
                </a>
            `;
        }).join("");

        navContainer.innerHTML = `
            <aside class="sidebar" id="mainSidebarDrawer" aria-label="Hauptnavigation">
                <div class="sidebar-header">
                    <img src="assets/kss-logo.png" alt="KSS Logo" class="nav-brand-logo">
                    <span class="year-badge">2026/27</span>
                    <span class="app-title">Prestige HQ</span>
                </div>

                <nav class="sidebar-menu">
                    ${menuItemsHtml}
                </nav>

                <div class="sidebar-footer">
                    ${renderChildSwitcher()}
                    <div class="user-profile-card">
                        <span class="material-symbols-outlined profile-icon">account_circle</span>
                        <div class="user-details">
                            <span class="user-name">${userName}</span>
                            <span class="user-role">${roleLabels[userRole] || userRole}</span>
                        </div>
                    </div>
                    <button type="button" class="logout-btn" onclick="logoutNav()">
                        <span class="material-symbols-outlined">logout</span>
                        <span>Abmelden</span>
                    </button>
                </div>
            </aside>
        `;
        attachLogoFallbacks();
    }

    function getMobilePrimaryLinks() {
        const byId = Object.fromEntries(availableLinks.map(l => [l.id, l]));
        if (userRole === "eltern") {
            return [byId.allgemein, byId.mitteilungen, byId.stundenplan].filter(Boolean);
        }
        if (userRole === "lehrer" || userRole === "admin") {
            return [
                byId.allgemein,
                byId.mitteilungen,
                byId.stundenplan,
                byId.klassenbuch,
                byId.meine_unterricht
            ].filter(Boolean);
        }
        return [byId.allgemein, byId.stundenplan].filter(Boolean);
    }

    function renderMobileBottomNav() {
        navContainer.setAttribute("data-nav-mode", "mobile");
        const primaryLinks = getMobilePrimaryLinks();
        const primaryIds = new Set(primaryLinks.map(l => l.id));
        const moreLinks = availableLinks.filter(l => !primaryIds.has(l.id));

        const primaryHtml = primaryLinks.map(link => {
            const isActive = currentPage === link.url.toLowerCase() ? "active" : "";
            return `
                <a href="${link.url}" class="mobile-bottom-item ${isActive}">
                    ${renderIcon(link)}
                    <span class="mobile-bottom-label">${link.title}</span>
                </a>
            `;
        }).join("");

        const moreHtml = moreLinks.map(link => {
            const isActive = currentPage === link.url.toLowerCase() ? "active" : "";
            return `
                <a href="${link.url}" class="mobile-more-item ${isActive}" onclick="closeMobileMoreMenu()">
                    ${renderIcon(link)}
                    <span>${link.title}</span>
                </a>
            `;
        }).join("");

        navContainer.innerHTML = `
            <div class="mobile-more-backdrop" id="mobileMoreBackdrop" onclick="closeMobileMoreMenu()"></div>

            <div class="mobile-more-sheet" id="mobileMoreSheet" role="menu" aria-label="Weitere Seiten">
                <div class="mobile-more-header">
                    <div class="mobile-more-brand">
                        <img src="assets/kss-logo.png" alt="KSS Logo" class="nav-brand-logo">
                        <span>Mehr · ${roleLabels[userRole] || userRole}</span>
                    </div>
                    <button type="button" class="mobile-more-close" onclick="closeMobileMoreMenu()" aria-label="Schließen">
                        <span class="material-symbols-outlined">close</span>
                    </button>
                </div>

                <div class="mobile-more-list">
                    ${moreHtml}
                </div>

                <div class="mobile-more-footer">
                    ${renderChildSwitcher()}
                    <div class="user-profile-card">
                        <span class="material-symbols-outlined profile-icon">account_circle</span>
                        <div class="user-details">
                            <span class="user-name">${userName}</span>
                            <span class="user-role">${roleLabels[userRole] || userRole}</span>
                        </div>
                    </div>
                    <button type="button" class="logout-btn" onclick="logoutNav()">
                        <span class="material-symbols-outlined">logout</span>
                        <span>Abmelden</span>
                    </button>
                </div>
            </div>

            <nav class="mobile-bottom-bar" aria-label="Mobile Navigation">
                ${primaryHtml}
                <button type="button" class="mobile-bottom-item mobile-more-btn" id="mobileMoreBtn" aria-expanded="false" aria-controls="mobileMoreSheet" onclick="toggleMobileMoreMenu(event)">
                    <span class="material-symbols-outlined" id="mobileMoreArrow" aria-hidden="true">keyboard_arrow_up</span>
                    <span class="mobile-bottom-label">Mehr ^</span>
                </button>
            </nav>
        `;
        attachLogoFallbacks();
    }

    function applyMode() {
        if (isMobileViewport()) {
            renderMobileBottomNav();
        } else {
            renderDesktopSidebar();
        }
    }

    applyMode();

    let lastIsMobile = isMobileViewport();
    window.addEventListener("resize", () => {
        const nowMobile = isMobileViewport();
        if (nowMobile !== lastIsMobile) {
            lastIsMobile = nowMobile;
            applyMode();
        }
    });
}

function toggleMobileMoreMenu(event) {
    if (event) event.stopPropagation();
    const sheet = document.getElementById("mobileMoreSheet");
    const backdrop = document.getElementById("mobileMoreBackdrop");
    const btn = document.getElementById("mobileMoreBtn");
    const arrow = document.getElementById("mobileMoreArrow");
    if (!sheet || !backdrop) return;

    const isOpen = !sheet.classList.contains("open");
    sheet.classList.toggle("open", isOpen);
    backdrop.classList.toggle("open", isOpen);
    if (btn) btn.setAttribute("aria-expanded", String(isOpen));
    if (arrow) arrow.textContent = isOpen ? "keyboard_arrow_down" : "keyboard_arrow_up";
}

function closeMobileMoreMenu() {
    const sheet = document.getElementById("mobileMoreSheet");
    const backdrop = document.getElementById("mobileMoreBackdrop");
    const btn = document.getElementById("mobileMoreBtn");
    const arrow = document.getElementById("mobileMoreArrow");
    if (sheet) sheet.classList.remove("open");
    if (backdrop) backdrop.classList.remove("open");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (arrow) arrow.textContent = "keyboard_arrow_up";
}

function switchActiveChild(childName) {
    sessionStorage.setItem("activeChildName", childName);
    window.dispatchEvent(new CustomEvent("activeChildChanged", { detail: { childName } }));
}

function logoutNav() {
    localStorage.removeItem("keepLoggedInUntilLogout");
    sessionStorage.clear();
    window.location.href = "login.html";
}
