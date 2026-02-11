// =============================================================
//  script.js  —  ROSE VITAL
//  Auth + Header logic
//  TODO comments mark every place to swap for a real API call
// =============================================================

// =============================================================
//  USER STORE  (localStorage — replace with API calls later)
//  Users are stored as an array under the key "rv_users"
//  Each user: { email, password, role }
//  role = "user" (admin/dashboard) | "customer"
// =============================================================

function getUsers() {
  // TODO: replace with GET /api/users  (admin only)
  return JSON.parse(localStorage.getItem("rv_users")) || [];
}

function saveUsers(users) {
  // TODO: remove when using real backend
  localStorage.setItem("rv_users", JSON.stringify(users));
}

function findUser(email, password) {
  // TODO: replace with POST /api/auth/login  { email, password }
  const users = getUsers();
  return users.find(u => u.email === email && u.password === password) || null;
}

function registerUser(email, password) {
  // TODO: replace with POST /api/auth/register  { email, password }
  const users = getUsers();

  // Check if email already exists
  if (users.find(u => u.email === email)) {
    return { success: false, message: "An account with this email already exists." };
  }

  // Role: emails ending in @rosevital.com are admin/user
  const role = email.endsWith("@rosevital.com") ? "user" : "customer";
  users.push({ email, password, role });
  saveUsers(users);
  return { success: true, role };
}

// =============================================================
//  SESSION HELPERS
// =============================================================

function getLoggedInUser() {
  // TODO: replace with GET /api/auth/me  (uses session cookie / JWT)
  return JSON.parse(localStorage.getItem("loggedInUser")) || null;
}

function setLoggedInUser(user) {
  // TODO: remove — session will be managed by the server
  // Store only safe fields (never store password in session)
  localStorage.setItem("loggedInUser", JSON.stringify({ email: user.email, role: user.role }));
}

function logoutUser() {
  // TODO: replace with POST /api/auth/logout
  localStorage.removeItem("loggedInUser");
  localStorage.removeItem("cart");
}

// =============================================================
//  HEADER: Show/hide Dashboard link & swap Login → Logout
// =============================================================

document.addEventListener("DOMContentLoaded", () => {
  const loginLink = document.querySelector('.header-links a[href="login.html"]');
  const dashboardLink = document.getElementById("dashboardLink");       // customer
  const userDashboardLink = document.getElementById("userDashboardLink"); // admin/user
  const user = getLoggedInUser();

  if (user) {
    // Show the correct Dashboard link
    if (user.role === "customer" && dashboardLink) {
      dashboardLink.style.display = "inline-block";
    } else if (user.role === "user" && userDashboardLink) {
      userDashboardLink.style.display = "inline-block";
    }

    // Swap Login icon → Logout text
    if (loginLink) {
      loginLink.innerHTML = "Logout";
      loginLink.href = "#";
      loginLink.style.fontSize = "14px";
      loginLink.style.fontWeight = "500";
      loginLink.onclick = (e) => {
        e.preventDefault();
        logoutUser();
        window.location.href = "index.html";
      };
    }
  }
});

// =============================================================
//  LOGIN FORM
// =============================================================

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email    = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const errorDiv = document.getElementById("loginError");

    // TODO: replace findUser() with:
    //   const res = await fetch('/api/auth/login', { method:'POST', body: JSON.stringify({email,password}) });
    //   const data = await res.json();
    //   if (!res.ok) { showError(data.message); return; }
    //   const user = data.user;

    const user = findUser(email, password);

    if (!user) {
      errorDiv.textContent = "Incorrect email or password.";
      errorDiv.style.display = "block";
      return;
    }

    errorDiv.style.display = "none";
    setLoggedInUser(user);

    // Redirect logic
    const redirect = localStorage.getItem("redirectAfterLogin");
    localStorage.removeItem("redirectAfterLogin");

    if (user.role === "user") {
      window.location.href = "dashboard.html";
    } else {
      window.location.href = redirect || "customer-dashboard.html";
    }
  });
});

// =============================================================
//  SIGNUP FORM
// =============================================================

document.addEventListener("DOMContentLoaded", () => {
  const signupForm = document.getElementById("signupForm");
  if (!signupForm) return;

  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email    = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirm  = document.getElementById("confirmPassword").value;
    const errorDiv = document.getElementById("signupError");

    // Basic validation
    if (password.length < 6) {
      errorDiv.textContent = "Password must be at least 6 characters.";
      errorDiv.style.display = "block";
      return;
    }

    if (password !== confirm) {
      errorDiv.textContent = "Passwords do not match.";
      errorDiv.style.display = "block";
      return;
    }

    // TODO: replace registerUser() with:
    //   const res = await fetch('/api/auth/register', { method:'POST', body: JSON.stringify({email,password}) });
    //   const data = await res.json();
    //   if (!res.ok) { showError(data.message); return; }

    const result = registerUser(email, password);

    if (!result.success) {
      errorDiv.textContent = result.message;
      errorDiv.style.display = "block";
      return;
    }

    alert("Account created successfully! Please login.");
    window.location.href = "login.html";
  });
});

// =============================================================
//  PROCEED TO CHECKOUT  (called from cart.html button)
// =============================================================

function proceedToCheckout() {
  const user = getLoggedInUser();

  if (!user) {
    localStorage.setItem("redirectAfterLogin", "cart.html");
    window.location.href = "login.html";
    return;
  }

  if (user.role !== "customer") {
    alert("Only customers can place orders.");
    return;
  }

  // TODO: replace with POST /api/orders  { items: cart }
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  localStorage.setItem("lastOrder", JSON.stringify(cart));
  localStorage.removeItem("cart");

  alert("Order placed successfully!");
  window.location.href = "customer-dashboard.html";
}