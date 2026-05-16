// =============================================================
//  script.js  —  ROSE VITAL
//  Auth + Header logic
//  TODO comments mark every place to swap for a real API call
// =============================================================

// =============================================================
//  ROLE REFERENCE:
//    "admin"     = admin  (email ends in @rosevital.com)
//    "customer" = regular customer
// =============================================================

// =============================================================
//  USER STORE  (localStorage — replace with API calls later)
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

  if (users.find(u => u.email === email)) {
    return { success: false, message: "An account with this email already exists." };
  }

  // "user" = admin (rosevital.com email), "customer" = everyone else
  const role = email.endsWith("@rosevital.com") ? "admin" : "customer";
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
  const loginLink         = document.querySelector('.header-links a[href="login.html"]');
  const dashboardLink     = document.getElementById("dashboardLink");       // customer
  const userDashboardLink = document.getElementById("userDashboardLink");   // admin
  const user              = getLoggedInUser();

  if (user) {
    if (user.role === "customer" && dashboardLink) {
      dashboardLink.style.display = "inline-block";
    } else if (user.role === "admin" && userDashboardLink) {
      userDashboardLink.style.display = "inline-block";
    }

    if (loginLink) {
      loginLink.innerHTML    = "Logout";
      loginLink.href         = "#";
      loginLink.style.fontSize   = "14px";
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

    // TODO: replace with POST /api/auth/login
    const user = findUser(email, password);

    if (!user) {
      errorDiv.textContent   = "Incorrect email or password.";
      errorDiv.style.display = "block";
      return;
    }

    errorDiv.style.display = "none";
    setLoggedInUser(user);

    const redirect = localStorage.getItem("redirectAfterLogin");
    localStorage.removeItem("redirectAfterLogin");

    if (user.role === "admin") {
      window.location.href = "dashboard.html";          // admin
    } else {
      window.location.href = redirect || "customer-dashboard.html"; // customer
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

    if (password.length < 6) {
      errorDiv.textContent   = "Password must be at least 6 characters.";
      errorDiv.style.display = "block";
      return;
    }

    if (password !== confirm) {
      errorDiv.textContent   = "Passwords do not match.";
      errorDiv.style.display = "block";
      return;
    }

    // TODO: replace with POST /api/auth/register
    const result = registerUser(email, password);

    if (!result.success) {
      errorDiv.textContent   = result.message;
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

  // Build the order object
  const order = {
    id:            "ord_" + Date.now(),
    customerEmail: user.email,
    date:          new Date().toLocaleDateString(),
    total:         cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    status:        "pending",
    items:         [...cart]
  };

  // 1. Save to per-customer list  →  customer dashboard reads this
  const customerKey    = "rv_orders_" + user.email;
  const customerOrders = JSON.parse(localStorage.getItem(customerKey)) || [];
  customerOrders.push(order);
  localStorage.setItem(customerKey, JSON.stringify(customerOrders));

  // 2. Save to global admin list  →  admin dashboard reads this
  //    NOTE: works only when admin & customer share the same browser (no backend yet).
  //    TODO: replace both saves above with POST /api/orders
  const globalOrders = JSON.parse(localStorage.getItem("rv_orders")) || [];
  globalOrders.push(order);
  localStorage.setItem("rv_orders", JSON.stringify(globalOrders));

  // 3. Clear cart and any legacy lastOrder key
  localStorage.removeItem("cart");
  localStorage.removeItem("lastOrder");

  alert("Order placed successfully!");
  window.location.href = "customer-dashboard.html";
}