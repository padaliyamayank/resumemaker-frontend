
// ==========================================
// 1. CHECK USER AUTHENTICATION
// ==========================================

const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "/";
}


// ==========================================
// 2. HELPER FUNCTIONS
// ==========================================

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

async function apiRequest(url, options = {}) {

    const response = await fetch(url, {
        ...options,

        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            ...options.headers
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

function showMessage(element, message, success = true) {

    if (!element) return;

    element.textContent = message;
    element.style.color = success ? "#16a34a" : "#dc2626";
}


// ==========================================
// 3. GET DASHBOARD ELEMENTS
// ==========================================

const createResumeBtn = $("#createResumeBtn");
const quickStartBtn = $("#quickStartBtn");
const emptyCreateBtn = $("#emptyCreateBtn");
const logoutBtn = $("#logoutBtn");
const viewTemplatesBtn = $("#viewTemplatesBtn");

const templateButtons = $$(".use-template-btn");


// ==========================================
// 4. OPEN RESUME EDITOR
// ==========================================

function startResume(theme = null) {

    const allowedThemes = ["classic", "modern", "executive"];

    if (!theme) {
        theme = localStorage.getItem("defaultResumeTheme") || "classic";
    }

    if (!allowedThemes.includes(theme)) {
        theme = "classic";
    }

    localStorage.setItem("selectedResumeTheme", theme);

    window.location.href = "/resume-editor.html";
}


// ==========================================
// 5. CREATE RESUME BUTTONS
// ==========================================

if (createResumeBtn) {
    createResumeBtn.addEventListener("click", () => {
        startResume();
    });
}

if (quickStartBtn) {
    quickStartBtn.addEventListener("click", () => {
        startResume();
    });
}

if (emptyCreateBtn) {
    emptyCreateBtn.addEventListener("click", () => {
        startResume();
    });
}


// ==========================================
// 6. DASHBOARD SECTION NAVIGATION
// ==========================================

const navLinks = $$(".nav-link[data-view]");
const dashboardViews = $$(".dashboard-view");

const pageTitle = $("#pageTitle");
const pageBreadcrumb = $("#pageBreadcrumb");

const sectionTitles = {
    dashboard: "Dashboard",
    "my-resumes": "My Resumes",
    templates: "Templates",
    account: "My Account",
    settings: "Settings"
};

function showSection(sectionName) {

    if (!sectionTitles[sectionName]) {
        sectionName = "dashboard";
    }

    // Hide every section
    dashboardViews.forEach(section => {
        section.classList.remove("active-view");
    });

    // Show selected section
    const selectedSection = document.getElementById(sectionName);

    if (selectedSection) {
        selectedSection.classList.add("active-view");
    }

    // Update sidebar active link
    navLinks.forEach(link => {

        link.classList.toggle(
            "active",
            link.dataset.view === sectionName
        );

    });

    // Update page heading
    if (pageTitle) {
        pageTitle.textContent = sectionTitles[sectionName];
    }

    if (pageBreadcrumb) {
        pageBreadcrumb.textContent =
            "Workspace / " + sectionTitles[sectionName];
    }

    // Update URL without reloading
    history.replaceState(null, "", "#" + sectionName);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Sidebar navigation
navLinks.forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        showSection(link.dataset.view);

    });

});


// Open section from URL
const initialSection = window.location.hash.replace("#", "");

showSection(
    sectionTitles[initialSection]
        ? initialSection
        : "dashboard"
);


// ==========================================
// 7. PROFILE LINK
// ==========================================

const profileLink = $("#profileLink");

if (profileLink) {

    profileLink.addEventListener("click", event => {

        event.preventDefault();

        showSection("account");

    });

}


// ==========================================
// 8. EXPLORE TEMPLATES BUTTON
// ==========================================

if (viewTemplatesBtn) {

    viewTemplatesBtn.addEventListener("click", () => {

        showSection("templates");

    });

}


// ==========================================
// 9. USE TEMPLATE BUTTONS
// ==========================================

templateButtons.forEach(button => {

    button.addEventListener("click", () => {

        const selectedTheme = button.dataset.theme;

        startResume(selectedTheme);

    });

});


// ==========================================
// 10. LOGOUT USER
// ==========================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", () => {

        localStorage.removeItem("token");
        localStorage.removeItem("selectedResumeTheme");

        window.location.href = "/";

    });

}


// ==========================================
// 11. LOAD USER ACCOUNT DETAILS
// ==========================================

const accountName = $("#accountName");
const accountEmail = $("#accountEmail");
const userName = $("#userName");

async function loadAccountDetails() {

    try {

        const data = await apiRequest("/account");

        // Support either a direct user object
        // or an object containing a user property.
        const user = data.user || data;

        if (accountName && user.name) {
            accountName.value = user.name;
        }

        if (accountEmail && user.email) {
            accountEmail.value = user.email;
        }

        if (userName && user.name) {
            userName.textContent = user.name;
        }

        const avatar = $(".avatar");

        if (avatar && user.name) {
            avatar.textContent = user.name.charAt(0).toUpperCase();
        }

    } catch (error) {

        console.error("Account loading error:", error);

        if (error.message.toLowerCase().includes("token")) {
            localStorage.removeItem("token");
            window.location.href = "/";
        }

    }

}

loadAccountDetails();


// ==========================================
// 12. UPDATE PROFILE
// ==========================================

const profileForm = $("#profileForm");
const profileMessage = $("#profileMessage");

if (profileForm) {

    profileForm.addEventListener("submit", async event => {

        event.preventDefault();

        const name = accountName.value.trim();
        const email = accountEmail.value.trim();

        if (!name || !email) {

            showMessage(
                profileMessage,
                "Please enter your name and email.",
                false
            );

            return;
        }

        try {

            const data = await apiRequest("/account/profile", {

                method: "PUT",

                body: JSON.stringify({
                    name,
                    email
                })

            });

            showMessage(
                profileMessage,
                data.message || "Profile updated successfully!"
            );

            if (userName) {
                userName.textContent = name;
            }

            const avatar = $(".avatar");

            if (avatar) {
                avatar.textContent = name.charAt(0).toUpperCase();
            }

        } catch (error) {

            showMessage(
                profileMessage,
                error.message,
                false
            );

        }

    });

}


// ==========================================
// 13. CHANGE PASSWORD
// ==========================================

const passwordForm = $("#passwordForm");
const passwordMessage = $("#passwordMessage");

if (passwordForm) {

    passwordForm.addEventListener("submit", async event => {

        event.preventDefault();

        const currentPassword = $("#currentPassword").value;
        const newPassword = $("#newPassword").value;
        const confirmPassword = $("#confirmPassword").value;

        if (newPassword.length < 8) {

            showMessage(
                passwordMessage,
                "New password must contain at least 8 characters.",
                false
            );

            return;
        }

        if (newPassword !== confirmPassword) {

            showMessage(
                passwordMessage,
                "New password and confirm password do not match.",
                false
            );

            return;
        }

        try {

            const data = await apiRequest("/account/password", {

                method: "PUT",

                body: JSON.stringify({
                    currentPassword,
                    newPassword
                })

            });

            showMessage(
                passwordMessage,
                data.message || "Password changed successfully!"
            );

            passwordForm.reset();

        } catch (error) {

            showMessage(
                passwordMessage,
                error.message,
                false
            );

        }

    });

}


// ==========================================
// 14. SETTINGS - LOAD SAVED PREFERENCES
// ==========================================

const appearanceSelect = $("#appearanceSelect");
const defaultTemplate = $("#defaultTemplate");
const saveSettingsBtn = $("#saveSettingsBtn");
const settingsMessage = $("#settingsMessage");

function applyAppearance(mode) {

    document.body.classList.toggle(
        "dark-mode",
        mode === "dark"
    );

}

function loadSettings() {

    const savedAppearance =
        localStorage.getItem("appearance") || "light";

    const savedTemplate =
        localStorage.getItem("defaultResumeTheme") || "classic";

    if (appearanceSelect) {
        appearanceSelect.value = savedAppearance;
    }

    if (defaultTemplate) {
        defaultTemplate.value = savedTemplate;
    }

    applyAppearance(savedAppearance);

}

loadSettings();


// ==========================================
// 15. SETTINGS - SAVE PREFERENCES
// ==========================================

if (saveSettingsBtn) {

    saveSettingsBtn.addEventListener("click", () => {

        const appearance = appearanceSelect
            ? appearanceSelect.value
            : "light";

        const template = defaultTemplate
            ? defaultTemplate.value
            : "classic";

        localStorage.setItem("appearance", appearance);

        localStorage.setItem("defaultResumeTheme", template);

        applyAppearance(appearance);

        showMessage(
            settingsMessage,
            "Settings saved successfully!"
        );

    });

}


// ==========================================
// 16. END OF DASHBOARD.JS
// ==========================================

console.log("ResumeForge Dashboard loaded successfully!");
