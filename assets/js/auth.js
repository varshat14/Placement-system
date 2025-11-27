// Base URL for backend - update if backend uses different host/port
const API_BASE = "http://localhost:8081";

document.getElementById("loginBtn").addEventListener("click", login);

async function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const role = document.getElementById("role").value;

  const alertEl = document.getElementById("alert");
  alertEl.classList.add("d-none");

  if (!username || !password) {
    alertEl.textContent = "Enter username and password.";
    alertEl.classList.remove("d-none");
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role })
    });

    if (!res.ok) {
      const err = await res.json().catch(()=>({message: "Login failed"}));
      alertEl.textContent = err.message || "Login failed";
      alertEl.classList.remove("d-none");
      return;
    }

    const body = await res.json();
    // expecting { token: "...", role: "STUDENT", userId: 123 }
    localStorage.setItem("authToken", body.token);
    localStorage.setItem("userRole", body.role);
    localStorage.setItem("userId", body.userId ?? "");

    // redirect based on role (students -> student dashboard)
    if (body.role === "STUDENT") {
  window.location.href = "student-dashboard.html";
} else if (body.role === "CORPORATE") {
  window.location.href = "corporate-dashboard.html";
} else if (body.role === "ADMIN") {
  window.location.href = "admin-dashboard.html";
} else {
  alertEl.textContent = "Unknown role. Cannot redirect.";
  alertEl.classList.remove("d-none");
}


  } catch (err) {
    alertEl.textContent = "Could not reach server. Is backend running?";
    alertEl.classList.remove("d-none");
    console.error(err);
  }
}
