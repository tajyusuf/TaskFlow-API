// ==========================================================================
// TASKFLOW FRONTEND STATE ENGINE
// SPA Flow, State Tracking, REST Client & Responsive Metric Calculation
// ==========================================================================

const API_BASE_URL = "http://127.0.0.1:8000";

// --- Global Application State ---
const state = {
    token: localStorage.getItem("token") || null,
    userEmail: localStorage.getItem("userEmail") || null,
    tasks: [],
    filters: {
        status: "all",      // 'all', 'pending', 'completed'
        priority: null,     // null, 'High', 'Medium', 'Low'
        category: null      // null, string
    },
    searchQuery: "",
    sortBy: "created_desc"  // 'created_desc', 'created_asc', 'due_asc', 'priority_desc'
};

// --- Initial Launch Setup ---
document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

function initApp() {
    if (state.token) {
        showDashboard();
    } else {
        showAuthScreen();
    }
}

// --- Toggle Views: Auth vs Dashboard ---
function showAuthScreen() {
    document.getElementById("dashboard-section").classList.remove("active");
    document.getElementById("auth-section").classList.add("active");
    document.getElementById("login-form").reset();
    document.getElementById("signup-form").reset();
}

function showDashboard() {
    document.getElementById("auth-section").classList.remove("active");
    document.getElementById("dashboard-section").classList.add("active");
    
    // Set profile info
    if (state.userEmail) {
        document.getElementById("user-display-email").textContent = state.userEmail;
        const initials = state.userEmail.split('@')[0].substring(0, 2).toUpperCase();
        document.getElementById("user-avatar-initials").textContent = initials;
    }
    
    loadTasks();
}

function switchAuthTab(tab) {
    const tabButtons = document.querySelectorAll(".tab-btn");
    const loginForm = document.getElementById("login-form");
    const signupForm = document.getElementById("signup-form");

    if (tab === "login") {
        tabButtons[0].classList.add("active");
        tabButtons[1].classList.remove("active");
        loginForm.classList.add("active");
        signupForm.classList.remove("active");
    } else {
        tabButtons[0].classList.remove("active");
        tabButtons[1].classList.add("active");
        loginForm.classList.remove("active");
        signupForm.classList.add("active");
    }
}

// ==========================================================================
// TOAST NOTIFICATIONS SERVICE
// ==========================================================================
function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let iconSvg = "";
    if (type === "success") {
        iconSvg = `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    } else if (type === "error") {
        iconSvg = `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
    } else {
        iconSvg = `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#06B6D4" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    }

    toast.innerHTML = `
        ${iconSvg}
        <span class="toast-message">${message}</span>
    `;

    toast.onclick = () => toast.remove();
    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.style.animation = "slideIn 0.35s reverse forwards";
        setTimeout(() => toast.remove(), 350);
    }, 4000);
}

// ==========================================================================
// AUTHENTICATION CONTROLLER ACTIONS
// ==========================================================================

async function handleSignup(event) {
    event.preventDefault();
    const email = document.getElementById("signup-email").value.trim();
    const password = document.getElementById("signup-password").value;
    const confirmPassword = document.getElementById("signup-confirm-password").value;

    if (password !== confirmPassword) {
        showToast("Passwords do not match", "error");
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.detail || "Sign up failed");
        }

        showToast("Account created successfully! Logging in...", "success");
        
        // Auto-login after signup
        await autoLogin(email, password);

    } catch (err) {
        showToast(err.message, "error");
    }
}

async function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    await autoLogin(email, password);
}

async function autoLogin(email, password) {
    try {
        // FastAPI OAuth2 endpoints expect x-www-form-urlencoded format
        const params = new URLSearchParams();
        params.append("username", email);
        params.append("password", password);

        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: params
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Incorrect email or password");
        }

        // Save session state
        state.token = data.access_token;
        state.userEmail = email;
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("userEmail", email);

        showToast("Signed in successfully!", "success");
        showDashboard();

    } catch (err) {
        showToast(err.message, "error");
    }
}

function handleLogout() {
    state.token = null;
    state.userEmail = null;
    state.tasks = [];
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    
    showToast("Signed out successfully", "info");
    showAuthScreen();
}

// ==========================================================================
// TASKS REST CRUD ACTIONS
// ==========================================================================

async function loadTasks() {
    const loadingEl = document.getElementById("tasks-loading");
    const emptyEl = document.getElementById("tasks-empty");
    const listEl = document.getElementById("tasks-list");
    
    loadingEl.style.display = "flex";
    emptyEl.style.display = "none";
    listEl.style.display = "none";

    try {
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            headers: { "Authorization": `Bearer ${state.token}` }
        });

        if (response.status === 401) {
            handleLogout();
            return;
        }

        if (!response.ok) {
            throw new Error("Could not retrieve tasks");
        }

        state.tasks = await response.json();
        
        loadingEl.style.display = "none";
        listEl.style.display = "flex";
        
        renderTasks();
        updateMetrics();
        renderCategories();

    } catch (err) {
        showToast(err.message, "error");
        loadingEl.style.display = "none";
    }
}

async function handleCreateTask(event) {
    event.preventDefault();
    const title = document.getElementById("task-title").value.trim();
    const description = document.getElementById("task-desc").value.trim();
    const priority = document.getElementById("task-priority").value;
    const category = document.getElementById("task-category").value.trim() || "General";
    const dueDateVal = document.getElementById("task-due").value;
    
    const body = {
        title,
        description: description || null,
        priority,
        category,
        due_date: dueDateVal ? new Date(dueDateVal).toISOString() : null,
        is_completed: false
    };

    try {
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${state.token}`
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Failed to create task");
        }

        showToast("Task created successfully!", "success");
        closeModal("create-task-modal");
        document.getElementById("create-task-form").reset();
        
        // Reload tasks lists
        loadTasks();

    } catch (err) {
        showToast(err.message, "error");
    }
}

async function toggleTaskComplete(taskId, isChecked) {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${state.token}`
            },
            body: JSON.stringify({ is_completed: isChecked })
        });

        if (!response.ok) throw new Error("Failed to update status");

        const updatedTask = await response.json();
        
        // Update state task item
        const idx = state.tasks.findIndex(t => t.id === taskId);
        if (idx !== -1) {
            state.tasks[idx] = updatedTask;
            
            // Visual element strike-through without fully rebuilding lists instantly
            const cardEl = document.getElementById(`task-card-${taskId}`);
            if (cardEl) {
                if (isChecked) {
                    cardEl.classList.add("completed");
                } else {
                    cardEl.classList.remove("completed");
                }
            }
            
            updateMetrics();
        }

    } catch (err) {
        showToast(err.message, "error");
        // Re-render to align UI checkbox status
        renderTasks();
    }
}

async function deleteTask(taskId) {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${state.token}` }
        });

        if (!response.ok) throw new Error("Failed to delete task");

        showToast("Task deleted successfully", "success");
        loadTasks();

    } catch (err) {
        showToast(err.message, "error");
    }
}

// Edit Modal Opening Action
function populateEditModal(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    document.getElementById("edit-task-id").value = task.id;
    document.getElementById("edit-task-title").value = task.title;
    document.getElementById("edit-task-desc").value = task.description || "";
    document.getElementById("edit-task-priority").value = task.priority;
    document.getElementById("edit-task-category").value = task.category || "General";
    document.getElementById("edit-task-completed").checked = task.is_completed;
    
    if (task.due_date) {
        // Convert to local datetime string formatted for datetime-local input
        const localDate = new Date(task.due_date);
        const yyyy = localDate.getFullYear();
        const mm = String(localDate.getMonth() + 1).padStart(2, '0');
        const dd = String(localDate.getDate()).padStart(2, '0');
        const hh = String(localDate.getHours()).padStart(2, '0');
        const min = String(localDate.getMinutes()).padStart(2, '0');
        document.getElementById("edit-task-due").value = `${yyyy}-${mm}-${dd}T${hh}:${min}`;
    } else {
        document.getElementById("edit-task-due").value = "";
    }

    openModal("edit-task-modal");
}

async function handleEditTask(event) {
    event.preventDefault();
    const id = document.getElementById("edit-task-id").value;
    const title = document.getElementById("edit-task-title").value.trim();
    const description = document.getElementById("edit-task-desc").value.trim();
    const priority = document.getElementById("edit-task-priority").value;
    const category = document.getElementById("edit-task-category").value.trim() || "General";
    const dueDateVal = document.getElementById("edit-task-due").value;
    const isCompleted = document.getElementById("edit-task-completed").checked;

    const body = {
        title,
        description: description || null,
        priority,
        category,
        due_date: dueDateVal ? new Date(dueDateVal).toISOString() : null,
        is_completed: isCompleted
    };

    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${state.token}`
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Failed to update task");
        }

        showToast("Task updated successfully!", "success");
        closeModal("edit-task-modal");
        loadTasks();

    } catch (err) {
        showToast(err.message, "error");
    }
}

// ==========================================================================
// FILTERS AND SEARCH COMPONENT LOGIC
// ==========================================================================

function setFilter(type, value) {
    // Reset other active tags
    if (type === 'status') {
        state.filters.status = value;
        state.filters.priority = null;
        state.filters.category = null;
    } else if (type === 'priority') {
        state.filters.priority = value;
        state.filters.status = 'all';
        state.filters.category = null;
    } else if (type === 'category') {
        state.filters.category = value;
        state.filters.status = 'all';
        state.filters.priority = null;
    }

    // Set UI indicators
    document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));
    
    if (type === 'status') {
        document.getElementById(`filter-${value}`).classList.add("active");
    } else if (type === 'priority') {
        document.getElementById(`filter-${value.toLowerCase()}`).classList.add("active");
    } else if (type === 'category') {
        const btn = document.getElementById(`filter-cat-${value}`);
        if (btn) btn.classList.add("active");
    }

    renderTasks();
    updateFilterBanner();
}

function handleSearch(val) {
    state.searchQuery = val.trim().toLowerCase();
    renderTasks();
}

function handleSort(val) {
    state.sortBy = val;
    renderTasks();
}

function updateFilterBanner() {
    const banner = document.getElementById("active-filter-banner");
    const textEl = document.getElementById("filter-banner-text");
    
    let isFiltered = false;
    let desc = "";

    if (state.filters.status !== "all") {
        isFiltered = true;
        desc = `Status: ${state.filters.status}`;
    } else if (state.filters.priority) {
        isFiltered = true;
        desc = `Priority: ${state.filters.priority}`;
    } else if (state.filters.category) {
        isFiltered = true;
        desc = `Category: ${state.filters.category}`;
    }

    if (isFiltered) {
        banner.style.display = "flex";
        textEl.textContent = desc;
    } else {
        banner.style.display = "none";
    }
}

function clearAllFilters() {
    state.filters.status = "all";
    state.filters.priority = null;
    state.filters.category = null;
    
    document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));
    document.getElementById("filter-all").classList.add("active");
    
    updateFilterBanner();
    renderTasks();
}

// ==========================================================================
// REACTIVE GRAPHICS AND DATA RENDERING
// ==========================================================================

function renderTasks() {
    const listEl = document.getElementById("tasks-list");
    const emptyEl = document.getElementById("tasks-empty");
    listEl.innerHTML = "";

    // 1. Apply Filtering
    let filtered = state.tasks.filter(task => {
        // Status filter
        if (state.filters.status === "pending" && task.is_completed) return false;
        if (state.filters.status === "completed" && !task.is_completed) return false;

        // Priority filter
        if (state.filters.priority && task.priority !== state.filters.priority) return false;

        // Category filter
        if (state.filters.category && task.category !== state.filters.category) return false;

        // Search query
        if (state.searchQuery) {
            const matchesTitle = task.title.toLowerCase().includes(state.searchQuery);
            const matchesDesc = task.description && task.description.toLowerCase().includes(state.searchQuery);
            return matchesTitle || matchesDesc;
        }

        return true;
    });

    // 2. Apply Sorting
    filtered.sort((a, b) => {
        if (state.sortBy === "created_desc") {
            return new Date(b.created_at) - new Date(a.created_at);
        } else if (state.sortBy === "created_asc") {
            return new Date(a.created_at) - new Date(b.created_at);
        } else if (state.sortBy === "due_asc") {
            if (!a.due_date) return 1;
            if (!b.due_date) return -1;
            return new Date(a.due_date) - new Date(b.due_date);
        } else if (state.sortBy === "priority_desc") {
            const map = { "High": 3, "Medium": 2, "Low": 1 };
            return map[b.priority] - map[a.priority];
        }
        return 0;
    });

    // 3. Render DOM Cards
    if (filtered.length === 0) {
        listEl.style.display = "none";
        emptyEl.style.display = "flex";
        return;
    }

    emptyEl.style.display = "none";
    listEl.style.display = "flex";

    filtered.forEach(task => {
        const card = document.createElement("div");
        card.id = `task-card-${task.id}`;
        card.className = `task-card card-${task.priority.toLowerCase()} ${task.is_completed ? 'completed' : ''}`;

        // Formatting Date
        let dateHtml = "";
        if (task.due_date) {
            const dateObj = new Date(task.due_date);
            const formatted = dateObj.toLocaleDateString(undefined, { 
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
            });
            const isOverdue = !task.is_completed && dateObj < new Date();
            dateHtml = `
                <div class="due-indicator ${isOverdue ? 'due-overdue' : ''}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    <span>${isOverdue ? 'Overdue: ' : 'Due: '}${formatted}</span>
                </div>
            `;
        }

        card.innerHTML = `
            <!-- Checkbox -->
            <label class="chk-container">
                <input type="checkbox" ${task.is_completed ? 'checked' : ''} onchange="toggleTaskComplete(${task.id}, this.checked)">
                <span class="checkmark"></span>
            </label>

            <!-- Card Body -->
            <div class="task-body">
                <div class="task-header">
                    <span class="task-title">${escapeHTML(task.title)}</span>
                    <span class="category-badge">${escapeHTML(task.category || 'General')}</span>
                    <span class="priority-badge badge-${task.priority.toLowerCase()}">${task.priority}</span>
                </div>
                ${task.description ? `<p class="task-description">${escapeHTML(task.description)}</p>` : ''}
                
                <div class="task-meta">
                    ${dateHtml}
                </div>
            </div>

            <!-- Action buttons -->
            <div class="task-actions">
                <button class="btn-icon" onclick="populateEditModal(${task.id})" title="Edit Task">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button class="btn-icon btn-delete" onclick="deleteTask(${task.id})" title="Delete Task">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
            </div>
        `;
        listEl.appendChild(card);
    });
}

function updateMetrics() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.is_completed).length;
    const pending = total - completed;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Direct dashboard metric texts
    document.getElementById("metric-total").textContent = total;
    document.getElementById("metric-pending").textContent = pending;
    document.getElementById("metric-completed").textContent = completed;
    document.getElementById("metric-rate").textContent = `${rate}%`;

    // Sidebar text indicators
    document.getElementById("count-all").textContent = total;
    document.getElementById("count-pending").textContent = pending;
    document.getElementById("count-completed").textContent = completed;

    // Sidebar custom progress ring
    const circle = document.getElementById("progress-circle-ring");
    const radius = circle.r.baseVal.value;
    const circumference = 2 * Math.PI * radius; // 150.796

    const offset = circumference - (rate / 100) * circumference;
    circle.style.strokeDashoffset = offset;
    
    document.getElementById("progress-percentage-label").textContent = `${rate}%`;
    document.getElementById("progress-ratio-label").textContent = `${completed} of ${total} tasks`;
}

function renderCategories() {
    const container = document.getElementById("category-filter-list");
    container.innerHTML = "";

    // Pull unique categories
    const categories = [...new Set(state.tasks.map(t => t.category).filter(Boolean))];

    if (categories.length === 0) {
        const placeholder = document.createElement("span");
        placeholder.style.cssText = "font-size: 11px; color: var(--text-dim); margin-left: 12px; display: block; margin-top: 4px;";
        placeholder.textContent = "No categories yet";
        container.appendChild(placeholder);
        return;
    }

    categories.forEach(cat => {
        const btn = document.createElement("button");
        btn.id = `filter-cat-${cat}`;
        btn.className = `nav-item ${state.filters.category === cat ? 'active' : ''}`;
        btn.onclick = () => setFilter('category', cat);
        
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHTML(cat)}</span>
        `;
        container.appendChild(btn);
    });
}

// Escaping scripts to avoid XSS injections
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// ==========================================================================
// INTERACTIVE MODALS UTILITIES
// ==========================================================================

function openModal(modalId) {
    document.getElementById(modalId).classList.add("active");
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove("active");
}

// Close modals when clicking overlay wrapper backdrop
window.onclick = function(event) {
    if (event.target.classList.contains("modal-overlay")) {
        event.target.classList.remove("active");
    }
}
