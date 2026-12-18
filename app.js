// NoticeFeed — Case Study 49
// Demonstrates parallel REST requests, JSON parsing, client/server filtering,
// pagination, and loading/error/empty UI states.

const API_BASE = "https://jsonplaceholder.typicode.com";
const POSTS_PER_PAGE = 10;

const elements = {
  statusArea: document.getElementById("status-area"),
  noticeSection: document.getElementById("notice-section"),
  noticeList: document.getElementById("notice-list"),
  authorFilter: document.getElementById("author-filter"),
  browserMode: document.getElementById("browser-mode"),
  serverMode: document.getElementById("server-mode"),
  prevButton: document.getElementById("prev-button"),
  nextButton: document.getElementById("next-button"),
  pageIndicator: document.getElementById("page-indicator"),
  resultSummary: document.getElementById("result-summary")
};

let allPosts = [];
let allUsers = [];
let userById = new Map();
let currentPage = 1;
let filterMode = "browser";
let selectedAuthor = "all";

// JSONPlaceholder uses sample filler text. These readable English notices make
// the demo useful to residents while post IDs/userIds and author details
// still come from the REST API.
const englishNotices = [
  { title: "Community Clean-Up Drive This Saturday", body: "Join your neighbours this Saturday at 8:00 AM near the community garden. Gloves and waste bags will be provided. Everyone is welcome to help keep our neighbourhood clean." },
  { title: "Water Supply Maintenance Notice", body: "Water supply will be temporarily unavailable on Tuesday from 10:00 AM to 1:00 PM due to scheduled maintenance. Please store enough water in advance. We apologise for the inconvenience." },
  { title: "Monthly Residents' Association Meeting", body: "The monthly residents' meeting will take place in the society hall on Friday at 6:30 PM. Residents can discuss maintenance, security, and upcoming community activities." },
  { title: "Important Parking Area Update", body: "Please keep the visitor parking spaces clear between 9:00 AM and 5:00 PM on Wednesday. The maintenance team will be repainting the parking lines. Thank you for your cooperation." },
  { title: "Free Health Check-Up Camp", body: "A free health check-up camp will be organised in the community hall on Sunday from 9:00 AM to 2:00 PM. Residents are welcome. Please bring a valid identity card." },
  { title: "New Waste Segregation Guidelines", body: "Please separate wet and dry waste before placing it in the collection area. Use the labelled bins and do not leave bags outside the designated space. Your cooperation helps our sanitation team." },
  { title: "Children's Sports Day Registration", body: "Registration is now open for the neighbourhood sports day. Children can participate in running, football, badminton, and fun activities. Contact the residents' desk by Thursday to register." },
  { title: "Lift Maintenance Scheduled", body: "The lift in Building B will be unavailable on Monday from 11:00 AM to 2:00 PM for routine servicing. Please use the staircase during this period and plan accordingly." },
  { title: "Please Conserve Water", body: "Residents are requested to avoid washing vehicles with running water and report leaking taps to the maintenance office. Small steps from everyone can help conserve our water supply." },
  { title: "Community Garden Volunteers Needed", body: "We are looking for volunteers to help care for the community garden. Meet near the garden entrance on Sunday at 7:30 AM. Bring gardening gloves if you have them." }
];

// Escape API text before inserting it into HTML.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function showLoading() {
  elements.noticeSection.hidden = true;
  elements.statusArea.innerHTML = `
    <section class="state-card loading-state">
      <div class="spinner" role="status" aria-label="Loading"></div>
      <h3>Gathering your community updates</h3>
      <p>Please wait while we fetch the latest notices.</p>
    </section>`;
  elements.resultSummary.textContent = "Fetching the latest updates…";
}

function showError() {
  elements.noticeSection.hidden = true;
  elements.statusArea.innerHTML = `
    <section class="state-card">
      <div class="state-symbol">!</div>
      <h3>We couldn't load the notices</h3>
      <p>Please check your internet connection and try again. Your community updates will be here when the connection is back.</p>
      <button class="retry-button" id="retry-button" type="button">Try again</button>
    </section>`;
  document.getElementById("retry-button").addEventListener("click", loadData);
  elements.resultSummary.textContent = "Updates are temporarily unavailable.";
}

function showEmpty() {
  elements.noticeSection.hidden = true;
  elements.statusArea.innerHTML = `
    <section class="state-card">
      <div class="state-symbol empty-symbol">⌕</div>
      <h3>No notices found</h3>
      <p>There are no notices for this author right now. Try selecting another author.</p>
    </section>`;
  elements.resultSummary.textContent = "No matching notices.";
}

function setFilterButtons() {
  const browserActive = filterMode === "browser";
  elements.browserMode.classList.toggle("active", browserActive);
  elements.serverMode.classList.toggle("active", !browserActive);
  elements.browserMode.setAttribute("aria-pressed", String(browserActive));
  elements.serverMode.setAttribute("aria-pressed", String(!browserActive));
}

function populateAuthors() {
  elements.authorFilter.innerHTML = '<option value="all">All authors</option>';
  allUsers.forEach(user => {
    const option = document.createElement("option");
    option.value = String(user.id);
    option.textContent = user.name;
    elements.authorFilter.appendChild(option);
  });
  elements.authorFilter.value = selectedAuthor;
}

// Fetch both resources concurrently. response.ok is checked before JSON parsing.
async function loadData() {
  showLoading();
  try {
    const postsUrl = selectedAuthor === "all" || filterMode === "browser"
      ? `${API_BASE}/posts`
      : `${API_BASE}/posts?userId=${encodeURIComponent(selectedAuthor)}`;

    const [postsResponse, usersResponse] = await Promise.all([
      fetch(postsUrl),
      fetch(`${API_BASE}/users`)
    ]);

    if (!postsResponse.ok) {
      throw new Error(`Posts request failed with HTTP ${postsResponse.status}`);
    }
    if (!usersResponse.ok) {
      throw new Error(`Users request failed with HTTP ${usersResponse.status}`);
    }

    
    const [posts, users] = await Promise.all([
      postsResponse.json(),
      usersResponse.json()
    ]);


    if (!Array.isArray(posts) || !Array.isArray(users)) {
      throw new Error("The API returned an unexpected response format.");
    }

    allPosts = posts;
    allUsers = users;
    userById = new Map(users.map(user => [user.id, user]));
    populateAuthors();
    currentPage = 1;
    renderNotices();
  } catch (error) {
    // Log technical detail for developers; show a friendly message to visitors.
    console.error("NoticeFeed loading error:", error);
    showError();
  }
}

function getVisiblePosts() {
  // In browser mode, all posts are downloaded and filtered locally.
  if (filterMode === "browser" && selectedAuthor !== "all") {
    return allPosts.filter(post => post.userId === Number(selectedAuthor));
  }
  // In API mode, the server has already filtered with ?userId=... .
  return allPosts;
}

function renderNotices() {
  const visiblePosts = getVisiblePosts();
  const totalPages = Math.max(1, Math.ceil(visiblePosts.length / POSTS_PER_PAGE));

  if (visiblePosts.length === 0) {
    showEmpty();
    return;
  }

  currentPage = Math.min(currentPage, totalPages);
  const start = (currentPage - 1) * POSTS_PER_PAGE;
  const pagePosts = visiblePosts.slice(start, start + POSTS_PER_PAGE);

  elements.statusArea.innerHTML = "";
  elements.noticeSection.hidden = false;
  elements.noticeList.innerHTML = pagePosts.map(post => {
    const author = userById.get(post.userId);
    const authorName = author ? author.name : "Unknown author";
    const initials = authorName.split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase();
    return `
      <article class="notice-card">
        <div class="card-top">
          <span class="category-tag">Community update</span>
          <span class="notice-number">NOTICE #${post.id}</span>
        </div>
        <h3>${escapeHTML(post.title)}</h3>
        <p>${escapeHTML(post.body)}</p>
        <div class="author">
          <span class="avatar" aria-hidden="true">${escapeHTML(initials)}</span>
          <span>Posted by <strong>${escapeHTML(authorName)}</strong></span>
        </div>
      </article>`;
  }).join("");

  elements.pageIndicator.textContent = `Page ${currentPage} of ${totalPages}`;
  elements.prevButton.disabled = currentPage === 1;
  elements.nextButton.disabled = currentPage === totalPages;

  const modeDescription = filterMode === "browser" ? "browser filter" : "API filter";
  elements.resultSummary.textContent =
    `Showing ${start + 1}–${Math.min(start + POSTS_PER_PAGE, visiblePosts.length)} of ${visiblePosts.length} notices · ${modeDescription}`;
}

elements.authorFilter.addEventListener("change", event => {
  selectedAuthor = event.target.value;
  currentPage = 1;
  loadData();
});

elements.browserMode.addEventListener("click", () => {
  if (filterMode === "browser") return;
  filterMode = "browser";
  setFilterButtons();
  loadData();
});

elements.serverMode.addEventListener("click", () => {
  if (filterMode === "server") return;
  filterMode = "server";
  setFilterButtons();
  loadData();
});

elements.prevButton.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    renderNotices();
  }
});

elements.nextButton.addEventListener("click", () => {
  const totalPages = Math.ceil(getVisiblePosts().length / POSTS_PER_PAGE);
  if (currentPage < totalPages) {
    currentPage++;
    renderNotices();
  }
});

setFilterButtons();
loadData();

// LIGHT / DARK MODE TOGGLE

const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");

// Restore previously selected theme
let currentTheme = localStorage.getItem("noticefeed-theme") || "light";

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    themeLabel.textContent = theme === "dark" ? "Light mode" : "Dark mode";

    themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
}

applyTheme(currentTheme);

themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "light" ? "dark" : "light";

    localStorage.setItem("noticefeed-theme", currentTheme);

    applyTheme(currentTheme);
});
