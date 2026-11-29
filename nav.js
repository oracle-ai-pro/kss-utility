document.addEventListener('DOMContentLoaded', () => {
    applyTabFavicon();
    initSidebarNavigation();
});

function applyTabFavicon() {
    const miniLogoSrc = "assets/kss-mini-logo.png";
    let linkEl = document.querySelector('link[rel="icon"]');
    if (!linkEl) {
        linkEl = document.createElement('link');
        linkEl.rel = 'icon';
        linkEl.type = 'image/png';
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
        .map(v => (typeof v === 'string' ? v.trim() : ''))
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

function initSidebarNavigation() {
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

    const navContainer = document.getElementById('mainNav');
    if (!navContainer) return;

    const allLinks = [
        { id: 'allgemein', title: 'Allgemein', icon: 'home', url: 'index.html', roles: ['admin', 'lehrer', 'eltern', 'schueler'] },
        { id: 'mitteilungen', title: 'Mitteilungen', icon: 'chat', url: 'mitteilungen.html', roles: ['admin', 'lehrer', 'eltern', 'schueler'] },
        { id: 'stundenplan', title: 'Mein Stundenplan', icon: 'calendar_month', url: 'stundenplan.html', roles: ['admin', 'lehrer', 'eltern', 'schueler'] },
        { id: 'weitere_planen', title: 'Weitere Planen', icon: 'alt_route', url: 'weitere-planen.html', roles: ['admin', 'lehrer', 'eltern', 'schueler'] },
        { id: 'abwesenheiten', title: 'Abwesenheiten', icon: 'hotel', url: 'abwesenheiten.html', roles: ['admin', 'lehrer', 'eltern', 'schueler'] },
        { id: 'dienste', title: 'Dienste', icon: 'flight_takeoff', url: 'dienste.html', roles: ['admin', 'lehrer', 'eltern', 'schueler'] },
        { id: 'pruefungen', title: 'Prüfungen', icon: 'assignment', url: 'pruefungen.html', roles: ['admin', 'lehrer', 'eltern', 'schueler'] },
        { id: 'profile', title: 'Profil', icon: 'person', url: 'profile.html', roles: ['admin', 'lehrer', 'eltern', 'schueler'] }
    ];

    const roleLabels = {
        'admin': '⚙️ Admin',
        'lehrer': '👨‍🏫 Lehrer*in',
        'eltern': '👨‍👩‍👦 Eltern',
        'schueler': '🎓 Schüler*in'
    };

    const availableLinks = allLinks.filter(link => link.roles.includes(userRole));

    let childSwitcherHtml = "";
    if (userRole === "eltern" && parentChildren.length > 0) {
        const optionsHtml = parentChildren
            .map(child => `<option value="${child}" ${child === activeChildName ? 'selected' : ''}>${child}</option>`)
            .join('');

        childSwitcherHtml = `
            <div class="child-switcher-box">
                <label for="navChildSelect" class="child-switcher-label">Kind auswählen (${parentChildren.length})</label>
                <select id="navChildSelect" class="child-switcher-select" onchange="switchActiveChild(this.value)">
                    ${optionsHtml}
                </select>
            </div>
        `;
    }

    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    let menuItemsHtml = "";
    availableLinks.forEach(link => {
        const isActive = currentPage === link.url ? 'active' : '';
        menuItemsHtml += `
            <a href="${link.url}" class="menu-item ${isActive}" onclick="closeMobileMenu()">
                <span class="material-symbols-outlined">${link.icon}</span>
                <span class="menu-text">${link.title}</span>
            </a>
        `;
    });

    const logoHtml = `
        <img
            src="assets/kss-logo.png"
            alt="KSS Logo"
            class="nav-brand-logo"
            style="width:28px;height:28px;border-radius:8px;object-fit:cover;flex-shrink:0;"
        >
    `;

    navContainer.innerHTML = `
        <div class="mobile-topbar">
            <div class="mobile-brand" style="display:flex;align-items:center;gap:8px;">
                ${logoHtml}
                <span class="year-badge">2026/27</span>
                <span class="app-title">Prestige HQ</span>
            </div>
            <button type="button" class="mobile-menu-toggle" id="mobileMenuToggle" aria-label="Menü öffnen" onclick="toggleMobileMenu()">
                <span class="material-symbols-outlined" id="mobileMenuIcon">menu</span>
            </button>
        </div>

        <div class="mobile-drawer-backdrop" id="mobileBackdrop" onclick="closeMobileMenu()"></div>

        <aside class="sidebar" id="mainSidebarDrawer">
            <div class="sidebar-header" style="display:flex;align-items:center;gap:8px;">
                ${logoHtml}
                <span class="year-badge">2026/27</span>
                <span class="app-title">Prestige HQ</span>
            </div>

            <nav class="sidebar-menu">
                ${menuItemsHtml}
            </nav>

            <div class="sidebar-footer">
                ${childSwitcherHtml}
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

function toggleMobileMenu() {
    const drawer = document.getElementById("mainSidebarDrawer");
    const backdrop = document.getElementById("mobileBackdrop");
    const icon = document.getElementById("mobileMenuIcon");
    if (!drawer || !backdrop) return;

    const isOpen = drawer.classList.toggle("mobile-open");
    backdrop.classList.toggle("open", isOpen);
    if (icon) icon.textContent = isOpen ? "close" : "menu";
}

function closeMobileMenu() {
    const drawer = document.getElementById("mainSidebarDrawer");
    const backdrop = document.getElementById("mobileBackdrop");
    const icon = document.getElementById("mobileMenuIcon");
    if (drawer) drawer.classList.remove("mobile-open");
    if (backdrop) backdrop.classList.remove("open");
    if (icon) icon.textContent = "menu";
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