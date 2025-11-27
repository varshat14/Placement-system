const API_BASE = "http://localhost:8081"; // update if needed

// Helpers
function authHeaders() {
  const token = localStorage.getItem("authToken");
  return token ? { "Authorization": "Bearer " + token } : {};
}

// Logout
document.getElementById("logoutBtn")?.addEventListener("click", () => {
  localStorage.removeItem("authToken");
  localStorage.removeItem("userId");
  window.location.href = "login.html";
});

// Save student data
document.getElementById("saveBtn").addEventListener("click", async () => {
  const body = {
    name: document.getElementById("name").value,
    qualification: document.getElementById("qualification").value,
    course: document.getElementById("course").value,
    yearOfPassing: document.getElementById("yearOfPassing").value,
    hallTicket: document.getElementById("hallTicket").value
  };

  try {
    const res = await fetch(`${API_BASE}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error("Could not save");
    alert("Saved successfully");
  } catch (err) {
    alert("Save failed: " + err.message);
  }
});

// Load my details (backend should support /students/byUser or /students/{id})
document.getElementById("loadBtn").addEventListener("click", async () => {
  const userId = localStorage.getItem("userId");
  if (!userId) {
    alert("No userId in localStorage. Backend login should store it.");
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/students/user/${userId}`, {
      headers: authHeaders()
    });
    if (!res.ok) {
      alert("No data found");
      return;
    }
    const student = await res.json();
    document.getElementById("name").value = student.name || "";
    document.getElementById("qualification").value = student.qualification || "";
    document.getElementById("course").value = student.course || "";
    document.getElementById("yearOfPassing").value = student.yearOfPassing || "";
    document.getElementById("hallTicket").value = student.hallTicket || "";
    document.getElementById("studentId").value = student.id || "";

    document.getElementById("savedSection").classList.remove("d-none");
    document.getElementById("savedJson").textContent = JSON.stringify(student, null, 2);

    if (student.certificateUrl) {
      const link = document.getElementById("downloadCertLink");
      link.href = student.certificateUrl;
      link.classList.remove("d-none");
    }
  } catch (err) {
    console.error(err);
    alert("Failed to load details.");
  }
});

// Upload certificate
document.getElementById("uploadCertBtn").addEventListener("click", async () => {
  const fileInput = document.getElementById("certificate");
  const hallTicket = document.getElementById("hallTicket").value;
  if (!fileInput.files.length) return alert("Choose a file");

  const fd = new FormData();
  fd.append("file", fileInput.files[0]);
  fd.append("hallTicket", hallTicket);

  try {
    const res = await fetch(`${API_BASE}/students/uploadCertificate`, {
      method: "POST",
      body: fd,
      headers: authHeaders() // do not set Content-Type for FormData
    });
    if (!res.ok) throw new Error("Upload failed");
    const json = await res.json();
    alert("Uploaded: " + (json.message || "OK"));
  } catch (err) {
    console.error(err);
    alert("Upload error: " + err.message);
  }
});
