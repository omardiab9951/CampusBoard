const API = "/api/announcements";
const studentTab = document.querySelector("#studentTab");
const instructorTab = document.querySelector("#instructorTab");
const studentView = document.querySelector("#studentView");
const instructorView = document.querySelector("#instructorView");
const feed = document.querySelector("#announcementFeed");
const managementList = document.querySelector("#managementList");
const form = document.querySelector("#announcementForm");
const formHeading = document.querySelector("#formHeading");
const submitButton = document.querySelector("#submitButton");
const cancelEditButton = document.querySelector("#cancelEditButton");
const toast = document.querySelector("#toast");
let editingId = null;
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3000);
}

function switchView(view) {
  const isStudent = view === "student";
  studentView.classList.toggle("hidden", !isStudent);
  instructorView.classList.toggle("hidden", isStudent);
  studentTab.classList.toggle("active", isStudent);
  instructorTab.classList.toggle("active", !isStudent);
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

function renderFeed(items) {
  if (!items.length) {
    feed.innerHTML = '<div class="empty-state"><span>✦</span><h3>All caught up!</h3><p>There are no announcements yet.</p></div>';
    return;
  }
  feed.innerHTML = items.map(item => `
    <article class="notice-card">
      <div class="notice-topline"><span class="notice-tag">COURSE NOTICE</span><time>${escapeHtml(formatDate(item.created_at))}</time></div>
      <h3>${escapeHtml(item.title)}</h3>
      <p class="notice-content">${escapeHtml(item.content)}</p>
      <div class="notice-author"><span class="avatar">${escapeHtml((item.instructor || "I").charAt(0).toUpperCase())}</span> Posted by <strong>${escapeHtml(item.instructor)}</strong></div>
    </article>
  `).join("");
}

function renderManagement(items) {
  document.querySelector("#noticeCount").textContent = `${items.length} ${items.length === 1 ? "notice" : "notices"}`;
  if (!items.length) {
    managementList.innerHTML = '<div class="empty-state compact">No published notices. Create your first announcement above.</div>';
    return;
  }
  managementList.innerHTML = items.map(item => `
    <article class="manage-item">
      <div class="manage-item-copy">
        <h4>${escapeHtml(item.title)}</h4>
        <p>${escapeHtml(item.content.length > 130 ? item.content.slice(0, 130) + "…" : item.content)}</p>
        <time>${escapeHtml(formatDate(item.created_at))}</time>
      </div>
      <div class="manage-actions">
        <button class="icon-button edit-button" data-action="edit" data-id="${item.id}" type="button" aria-label="Edit ${escapeHtml(item.title)}">Edit</button>
        <button class="icon-button delete-button" data-action="delete" data-id="${item.id}" type="button" aria-label="Delete ${escapeHtml(item.title)}">Delete</button>
      </div>
    </article>
  `).join("");
}

async function loadAnnouncements() {
  try {
    const items = await request(API);
    renderFeed(items);
    renderManagement(items);
    document.querySelector("#totalNotices").textContent = items.length;
    const latest = items.length ? new Date(items[0].created_at) : null;
    document.querySelector("#latestActivity").textContent = latest && !Number.isNaN(latest.getTime())
      ? latest.toLocaleDateString(undefined, { month: "short", day: "numeric" })
      : "None yet";
  } catch (error) {
    feed.innerHTML = `<div class="empty-state error-text">${escapeHtml(error.message)}</div>`;
    managementList.innerHTML = `<div class="empty-state error-text">${escapeHtml(error.message)}</div>`;
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  document.querySelector("#instructor").value = "Course Instructor";
  formHeading.textContent = "Create a notice";
  submitButton.textContent = "Publish announcement";
  cancelEditButton.classList.add("hidden");
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const payload = {
    title: document.querySelector("#title").value.trim(),
    instructor: document.querySelector("#instructor").value.trim(),
    content: document.querySelector("#content").value.trim()
  };
  try {
    await request(editingId ? `${API}/${editingId}` : API, {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    showToast(editingId ? "Announcement updated." : "Announcement published.");
    resetForm();
    await loadAnnouncements();
  } catch (error) {
    showToast(error.message, true);
  }
});

managementList.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.dataset.id;
  if (button.dataset.action === "edit") {
    try {
      const item = await request(`${API}/${id}`);
      document.querySelector("#title").value = item.title;
      document.querySelector("#instructor").value = item.instructor;
      document.querySelector("#content").value = item.content;
      editingId = item.id;
      formHeading.textContent = "Edit announcement";
      submitButton.textContent = "Save changes";
      cancelEditButton.classList.remove("hidden");
      document.querySelector("#title").focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      showToast(error.message, true);
    }
  } else if (button.dataset.action === "delete") {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await request(`${API}/${id}`, { method: "DELETE" });
      if (editingId === Number(id)) resetForm();
      showToast("Announcement deleted.");
      await loadAnnouncements();
    } catch (error) {
      showToast(error.message, true);
    }
  }
});

studentTab.addEventListener("click", () => switchView("student"));
instructorTab.addEventListener("click", () => switchView("instructor"));
cancelEditButton.addEventListener("click", resetForm);
document.querySelector("#refreshButton").addEventListener("click", loadAnnouncements);

loadAnnouncements();
