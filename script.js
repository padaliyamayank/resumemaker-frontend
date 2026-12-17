
const startBtn = document.getElementById("startBtn");
const home = document.getElementById("home");
const authSection = document.getElementById("authSection");
const authForm = document.getElementById("authForm");

const formTitle = document.getElementById("formTitle");
const nameField = document.getElementById("nameField");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const submitBtn = document.getElementById("submitBtn");
const toggleBtn = document.getElementById("toggleBtn");
const toggleText = document.getElementById("toggleText");
const backBtn = document.getElementById("backBtn");
const message = document.getElementById("message");

let isLogin = false;

// Open the registration form
startBtn.addEventListener("click", function () {
    home.hidden = true;
    authSection.hidden = false;
    showMessage("");
});

// Switch between registration and login
toggleBtn.addEventListener("click", function () {
    isLogin = !isLogin;

    formTitle.textContent = isLogin
        ? "Login to ResumeForge"
        : "Create Your Account";

    submitBtn.textContent = isLogin ? "Login" : "Register";
    nameField.hidden = isLogin;

    toggleText.textContent = isLogin
        ? "Don't have an account?"
        : "Already have an account?";

    toggleBtn.textContent = isLogin ? "Register" : "Login";

    passwordInput.autocomplete = isLogin
        ? "current-password"
        : "new-password";

    showMessage("");
});

// Return to the homepage
backBtn.addEventListener("click", function () {
    authSection.hidden = true;
    home.hidden = false;
    authForm.reset();
    isLogin = false;
    resetForm();
    showMessage("");
});

// Submit registration or login
authForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    showMessage("");

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    const data = {
        email: email,
        password: password
    };

    if (!isLogin) {
        data.name = nameInput.value.trim();

        if (!data.name) {
            showMessage("Please enter your name.");
            return;
        }

        if (password.length < 8) {
            showMessage("Password must be at least 8 characters.");
            return;
        }
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Please wait...";

    try {
        const endpoint = isLogin ? "/login" : "/register";

        const response = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            showMessage(result.message || "Something went wrong.");
            return;
        }


showMessage(result.message || "Success!");

if (isLogin) {

    // Store JWT token after successful login
    localStorage.setItem("token", result.token);

    // Open dashboard
    window.location.href = "/dashboard.html";

} else {
    authForm.reset();
}

    } catch (error) {
        showMessage(
            "Could not connect to the server. Please try again."
        );
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = isLogin ? "Login" : "Register";
    }
});

function showMessage(text) {
    message.textContent = text;
}

function resetForm() {
    isLogin = false;
    formTitle.textContent = "Create Your Account";
    submitBtn.textContent = "Register";
    nameField.hidden = false;
    toggleText.textContent = "Already have an account?";
    toggleBtn.textContent = "Login";
    authForm.hidden = false;
    toggleText.hidden = false;
    toggleBtn.hidden = false;
    backBtn.textContent = "Back to Home";
    passwordInput.autocomplete = "new-password";
}
