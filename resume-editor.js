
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

const $ = (selector, parent = document) =>
    parent.querySelector(selector);

const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

const valueOf = (id) =>
    document.getElementById(id).value.trim();


// ==========================================
// 3. RESUME THEME SELECTOR
// ==========================================

const themeSelect = document.getElementById("themeSelect");
const resumePreview = document.getElementById("resumePreview");

const profilePhotoInput = document.getElementById("profilePhoto");
const previewPhoto = document.getElementById("previewPhoto");

// Get theme selected from dashboard
const savedTheme = localStorage.getItem("selectedResumeTheme");

const allowedThemes = ["classic", "modern", "executive"];

if (savedTheme && allowedThemes.includes(savedTheme)) {
    themeSelect.value = savedTheme;
}

// Remove the temporary selection after reading it
localStorage.removeItem("selectedResumeTheme");


function applyResumeTheme() {

    const selectedTheme = themeSelect.value;

    if (!allowedThemes.includes(selectedTheme)) {
        themeSelect.value = "classic";
    }

    const activeTheme = themeSelect.value;

    resumePreview.classList.remove(
        "theme-classic",
        "theme-modern",
        "theme-executive"
    );

    resumePreview.classList.add("theme-" + activeTheme);

    // Classic theme must not display a profile photo
    updateProfilePhotoVisibility();

    console.log("Applied theme:", resumePreview.className);
}


// Theme change event
themeSelect.addEventListener("change", applyResumeTheme);


// ==========================================
// 4. PROFILE PHOTO VISIBILITY
// ==========================================

function updateProfilePhotoVisibility() {

    if (!previewPhoto) return;

    const selectedTheme = themeSelect.value;

    const hasPhoto = Boolean(previewPhoto.getAttribute("src"));

    if (selectedTheme === "classic" || !hasPhoto) {
        previewPhoto.hidden = true;
    } else {
        previewPhoto.hidden = false;
    }
}


// ==========================================
// 5. PROFILE PHOTO LIVE PREVIEW
// ==========================================

if (profilePhotoInput && previewPhoto) {

    profilePhotoInput.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) {
            previewPhoto.removeAttribute("src");
            previewPhoto.hidden = true;
            return;
        }

        if (!file.type.startsWith("image/")) {

            alert("Please select a valid image.");

            this.value = "";

            previewPhoto.removeAttribute("src");
            previewPhoto.hidden = true;

            return;
        }

        // Limit image size to 5 MB
        if (file.size > 5 * 1024 * 1024) {

            alert("Please select an image smaller than 5 MB.");

            this.value = "";

            previewPhoto.removeAttribute("src");
            previewPhoto.hidden = true;

            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            previewPhoto.src = event.target.result;

            updateProfilePhotoVisibility();

        };

        reader.onerror = function () {

            alert("Could not load this image. Please try another one.");

        };

        reader.readAsDataURL(file);

    });

}


// ==========================================
// 6. SHOW OR HIDE RESUME SECTIONS
// ==========================================

function setSectionVisible(sectionId, hasContent) {

    document.getElementById(sectionId).hidden = !hasContent;

}


// ==========================================
// 7. CREATE PROJECT ENTRY
// ==========================================

function createProjectEntry() {

    const item = document.createElement("div");

    item.className = "repeatable-item project-item";

    item.innerHTML = `
        <label>Project Name</label>
        <input type="text" class="project-name"
               placeholder="e.g. ResumeForge">

        <label>Technologies Used</label>
        <input type="text" class="project-tech"
               placeholder="HTML, CSS, JavaScript">

        <label>Project Description</label>
        <textarea class="project-description" rows="3"
                  placeholder="What did you build?"></textarea>

        <button type="button"
                class="remove-entry-btn remove-project-btn">
            Remove Project
        </button>
    `;

    $("#projectsContainer").appendChild(item);

    updateResume();

}


// ==========================================
// 8. CREATE EXPERIENCE ENTRY
// ==========================================

function createExperienceEntry() {

    const item = document.createElement("div");

    item.className = "repeatable-item experience-item";

    item.innerHTML = `
        <label>Role / Job Title</label>
        <input type="text" class="experience-role"
               placeholder="e.g. Web Development Intern">

        <label>Company / Organization</label>
        <input type="text" class="experience-company"
               placeholder="Company name">

        <label>Start Date</label>
        <input type="text" class="experience-start"
               placeholder="e.g. June 2026">

        <label>End Date</label>
        <input type="text" class="experience-end"
               placeholder="e.g. August 2026 or Present">

        <label>Responsibilities / Work Description</label>
        <textarea class="experience-description" rows="3"
                  placeholder="What did you work on or learn?"></textarea>

        <button type="button"
                class="remove-entry-btn remove-experience-btn">
            Remove Experience
        </button>
    `;

    $("#experienceContainer").appendChild(item);

    updateResume();

}


// ==========================================
// 9. BUILD PROJECT PREVIEW
// ==========================================

function buildProjectPreview(item) {

    const name = $(".project-name", item).value.trim();

    const tech = $(".project-tech", item).value.trim();

    const description = $(".project-description", item).value.trim();

    if (!name && !tech && !description) return null;

    const block = document.createElement("div");

    block.className = "resume-entry";

    if (name) {

        const heading = document.createElement("h3");

        heading.textContent = name;

        block.appendChild(heading);

    }

    if (tech) {

        const techLine = document.createElement("p");

        techLine.textContent = "Technologies: " + tech;

        block.appendChild(techLine);

    }

    if (description) {

        const desc = document.createElement("p");

        desc.textContent = description;

        block.appendChild(desc);

    }

    return block;

}


// ==========================================
// 10. BUILD EXPERIENCE PREVIEW
// ==========================================

function buildExperiencePreview(item) {

    const role = $(".experience-role", item).value.trim();

    const company = $(".experience-company", item).value.trim();

    const start = $(".experience-start", item).value.trim();

    const end = $(".experience-end", item).value.trim();

    const description = $(".experience-description", item).value.trim();

    if (!role && !company && !start && !end && !description) {
        return null;
    }

    const block = document.createElement("div");

    block.className = "resume-entry";

    const headingText = [role, company].filter(Boolean).join(" — ");

    if (headingText) {

        const heading = document.createElement("h3");

        heading.textContent = headingText;

        block.appendChild(heading);

    }

    const dates = [start, end].filter(Boolean).join(" – ");

    if (dates) {

        const dateLine = document.createElement("p");

        dateLine.textContent = dates;

        block.appendChild(dateLine);

    }

    if (description) {

        const desc = document.createElement("p");

        desc.textContent = description;

        block.appendChild(desc);

    }

    return block;

}


// ==========================================
// 11. UPDATE LIVE RESUME PREVIEW
// ==========================================

function updateResume() {

    const name = valueOf("fullName");

    const title = valueOf("jobTitle");

    const email = valueOf("email");

    const phone = valueOf("phone");

    const location = valueOf("location");

    const summary = valueOf("summary");

    const education = valueOf("education");

    const skills = valueOf("skills");


    // Personal information

    $("#previewName").textContent = name || "Your Name";

    $("#previewTitle").textContent =
        title || "Your Role or Career Title";


    const contacts = [email, phone, location].filter(Boolean);

    $("#previewContact").textContent = contacts.join(" · ");

    $("#previewContact").hidden = contacts.length === 0;


    // Summary

    $("#previewSummary").textContent = summary;

    setSectionVisible(
        "previewAboutSection",
        Boolean(summary)
    );


    // Education

    $("#previewEducation").textContent = education;

    setSectionVisible(
        "previewEducationSection",
        Boolean(education)
    );


    // Skills

    $("#previewSkills").textContent = skills;

    setSectionVisible(
        "previewSkillsSection",
        Boolean(skills)
    );


    // Projects

    const projectsPreview = $("#previewProjects");

    projectsPreview.replaceChildren();

    $$(".project-item", $("#projectsContainer")).forEach((item) => {

        const preview = buildProjectPreview(item);

        if (preview) {
            projectsPreview.appendChild(preview);
        }

    });

    setSectionVisible(
        "previewProjectsSection",
        projectsPreview.children.length > 0
    );


    // Experience

    const experiencePreview = $("#previewExperience");

    experiencePreview.replaceChildren();

    $$(".experience-item", $("#experienceContainer")).forEach((item) => {

        const preview = buildExperiencePreview(item);

        if (preview) {
            experiencePreview.appendChild(preview);
        }

    });

    setSectionVisible(
        "previewExperienceSection",
        experiencePreview.children.length > 0
    );

}


// ==========================================
// 12. ADD PROJECT AND EXPERIENCE BUTTONS
// ==========================================

$("#addProjectBtn").addEventListener("click", createProjectEntry);

$("#addExperienceBtn").addEventListener("click", createExperienceEntry);


// ==========================================
// 13. REMOVE PROJECT ENTRIES
// ==========================================

$("#projectsContainer").addEventListener("click", (event) => {

    if (event.target.closest(".remove-project-btn")) {

        event.target.closest(".project-item").remove();

        updateResume();

    }

});


// ==========================================
// 14. REMOVE EXPERIENCE ENTRIES
// ==========================================

$("#experienceContainer").addEventListener("click", (event) => {

    if (event.target.closest(".remove-experience-btn")) {

        event.target.closest(".experience-item").remove();

        updateResume();

    }

});


// ==========================================
// 15. LIVE UPDATE WHILE TYPING
// ==========================================

$(".editor-form").addEventListener("input", updateResume);


// ==========================================
// 16. PRINT OR SAVE AS PDF
// ==========================================

$("#printBtn").addEventListener("click", () => {

    window.print();

});


// ==========================================
// 17. SAVE RESUME TO MYSQL DATABASE
// ==========================================

$("#saveResumeBtn").addEventListener("click", async () => {

    const saveBtn = $("#saveResumeBtn");

    const editorMessage = $("#editorMessage");


    const resumeData = {

        // Save the selected template
        theme: themeSelect.value,

        personalDetails: {

            fullName: valueOf("fullName"),

            jobTitle: valueOf("jobTitle"),

            email: valueOf("email"),

            phone: valueOf("phone"),

            location: valueOf("location")

        },

        summary: valueOf("summary"),

        education: valueOf("education"),

        skills: valueOf("skills"),

        projects: $$(".project-item", $("#projectsContainer")).map(item => ({

            name: $(".project-name", item).value.trim(),

            technologies: $(".project-tech", item).value.trim(),

            description: $(".project-description", item).value.trim()

        })),

        experience: $$(".experience-item", $("#experienceContainer")).map(item => ({

            role: $(".experience-role", item).value.trim(),

            company: $(".experience-company", item).value.trim(),

            startDate: $(".experience-start", item).value.trim(),

            endDate: $(".experience-end", item).value.trim(),

            description: $(".experience-description", item).value.trim()

        }))

    };


    const title = resumeData.personalDetails.fullName

        ? resumeData.personalDetails.fullName + "'s Resume"

        : "My Resume";


    saveBtn.disabled = true;

    saveBtn.textContent = "Saving...";


    try {

        const response = await fetch("/save-resume", {

            method: "POST",

            headers: {

                "Content-Type": "application/json",

                "Authorization": "Bearer " + token

            },

            body: JSON.stringify({

                title: title,

                resumeData: resumeData

            })

        });


        const result = await response.json();


        if (!response.ok) {

            editorMessage.textContent =
                result.message || "Could not save resume.";

            return;

        }


        editorMessage.textContent =
            "Resume saved successfully!";


    } catch (error) {

        console.error("Save error:", error);

        editorMessage.textContent =
            "Could not connect to the server. Please try again.";

    } finally {

        saveBtn.disabled = false;

        saveBtn.textContent = "Save Resume";

    }

});


// ==========================================
// 18. AI SUMMARY PLACEHOLDER
// ==========================================

$("#aiSummaryBtn").addEventListener("click", () => {

    $("#editorMessage").textContent =
        "AI writing assistant will be connected in a future update.";

});


// ==========================================
// 19. INITIALIZE RESUME EDITOR
// ==========================================

// Apply selected theme first
applyResumeTheme();

// Update the live preview
updateResume();
