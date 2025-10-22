// API Configuration
const API_BASE_URL = window.location.origin + '/api';

// Global State
let currentUser = null;
let todos = [];
let editingTodo = null;

// Guest Mode Helpers
function isGuestMode() {
    return !localStorage.getItem('token');
}

function getLocalTodos() {
    try {
        return JSON.parse(localStorage.getItem('guest_todos') || '[]');
    } catch (e) {
        return [];
    }
}

function setLocalTodos(items) {
    localStorage.setItem('guest_todos', JSON.stringify(items));
}

function generateLocalId() {
    return 'local_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
}

// DOM Elements
const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const navUser = document.getElementById('nav-user');
const userAvatar = document.getElementById('user-avatar');
const userName = document.getElementById('user-name');
const todoModal = document.getElementById('todo-modal');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const loadingSpinner = document.getElementById('loading-spinner');

// Initialize App (robust against timing)
function bootstrap() {
    initializeApp();
    setupEventListeners();
    checkAuthStatus();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
} else {
    // DOM already ready
    bootstrap();
}

// Initialize Application
function initializeApp() {
    const token = localStorage.getItem('token');
    if (token) {
        setAuthToken(token);
        showApp();
        loadUserProfile();
        loadTodos();
        loadStats();
    } else {
        // Show the main app UI by default even without authentication
        showApp();
        // Load guest todos and stats from localStorage
        loadTodos();
        loadStats();
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Auth form toggles
    document.getElementById('show-register').addEventListener('click', (e) => {
        e.preventDefault();
        showRegisterForm();
    });

    document.getElementById('show-login').addEventListener('click', (e) => {
        e.preventDefault();
        showLoginForm();
    });

    // Auth forms
    document.getElementById('login-form-element').addEventListener('submit', handleLogin);
    document.getElementById('register-form-element').addEventListener('submit', handleRegister);

    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);

    // Todo controls
    document.getElementById('add-todo-btn').addEventListener('click', () => openTodoModal());
    document.getElementById('search-input').addEventListener('input', handleSearch);
    document.getElementById('filter-priority').addEventListener('change', handleFilter);
    document.getElementById('filter-category').addEventListener('change', handleFilter);
    document.getElementById('filter-status').addEventListener('change', handleFilter);
    const resetBtn = document.getElementById('reset-filters');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetFilters);
    }

    // Modal
    document.getElementById('modal-close').addEventListener('click', closeTodoModal);
    document.getElementById('cancel-btn').addEventListener('click', closeTodoModal);
    document.getElementById('todo-form').addEventListener('submit', handleTodoSubmit);

    // Close modal on backdrop click
    todoModal.addEventListener('click', (e) => {
        if (e.target === todoModal) {
            closeTodoModal();
        }
    });

    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && todoModal.classList.contains('active')) {
            closeTodoModal();
        }
    });

    // Event delegation for todo action buttons (container-level)
    const listEl = document.getElementById('todo-list');
    if (listEl) {
        listEl.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn || !listEl.contains(btn)) return;
            const action = btn.dataset.action;
            const id = btn.dataset.id || btn.closest('.todo-item')?.dataset.id;
            if (!action || !id) return;
            e.preventDefault();
            switch (action) {
                case 'toggle':
                    toggleTodo(id);
                    break;
                case 'read':
                    markAsRead(id);
                    break;
                case 'edit':
                    editTodo(id);
                    break;
                case 'delete':
                    deleteTodo(id);
                    break;
                default:
                    break;
            }
        });
    } else {
        console.warn('Todo list element not found; enabling document-level delegation.');
    }

    // Document-level fallback delegation (in case list element is replaced dynamically)
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.todo-actions button');
        if (!btn) return;
        const container = document.getElementById('todo-list');
        if (!container || !container.contains(btn)) return;
        const action = btn.dataset.action;
        const id = btn.dataset.id || btn.closest('.todo-item')?.dataset.id;
        if (!action || !id) return;
        e.preventDefault();
        switch (action) {
            case 'toggle':
                toggleTodo(id);
                break;
            case 'read':
                markAsRead(id);
                break;
            case 'edit':
                editTodo(id);
                break;
            case 'delete':
                deleteTodo(id);
                break;
            default:
                break;
        }
    });
}

// Authentication Functions
async function handleLogin(e) {
    e.preventDefault();
    showLoading();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (data.success) {
            localStorage.setItem('token', data.data.token);
            currentUser = data.data.user;
            setAuthToken(data.data.token);
            showApp();
            loadTodos();
            loadStats();
            showToast('Welcome back!', 'success');
        } else {
            showToast(data.message || 'Login failed', 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    } finally {
        hideLoading();
    }
}

async function handleRegister(e) {
    e.preventDefault();
    showLoading();

    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password }),
        });

        const data = await response.json();

        if (data.success) {
            localStorage.setItem('token', data.data.token);
            currentUser = data.data.user;
            setAuthToken(data.data.token);
            showApp();
            loadTodos();
            loadStats();
            showToast('Account created successfully!', 'success');
        } else {
            const errorMessage = data.errors ? 
                data.errors.map(err => err.msg).join(', ') : 
                data.message || 'Registration failed';
            showToast(errorMessage, 'error');
        }
    } catch (error) {
        showToast('Network error. Please try again.', 'error');
    } finally {
        hideLoading();
    }
}

function handleLogout() {
    localStorage.removeItem('token');
    currentUser = null;
    todos = [];
    setAuthToken(null);
    showAuth();
    showToast('Logged out successfully', 'success');
}

// UI State Functions
function showAuth() {
    authSection.style.display = 'flex';
    appSection.style.display = 'none';
    navUser.style.display = 'none';
}

function showApp() {
    authSection.style.display = 'none';
    appSection.style.display = 'block';
    // Only show user info when logged in
    const token = localStorage.getItem('token');
    if (token && currentUser) {
        navUser.style.display = 'flex';
    } else {
        navUser.style.display = 'none';
    }
    
    if (currentUser) {
        userName.textContent = currentUser.username;
        userAvatar.src = currentUser.avatar || `https://via.placeholder.com/40x40/4f46e5/ffffff?text=${currentUser.username.charAt(0).toUpperCase()}`;
    }
}

function showLoginForm() {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
}

function showRegisterForm() {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
}

// API Functions
function setAuthToken(token) {
    if (token) {
        window.authToken = token;
    } else {
        delete window.authToken;
    }
}

async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(window.authToken && { 'Authorization': `Bearer ${window.authToken}` }),
        },
        ...options,
    };

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'API request failed');
    }

    return data;
}

async function checkAuthStatus() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        setAuthToken(token);
        const data = await apiCall('/auth/profile');
        currentUser = data.data.user;
    } catch (error) {
        localStorage.removeItem('token');
        setAuthToken(null);
        showAuth();
    }
}

async function loadUserProfile() {
    try {
        const data = await apiCall('/auth/profile');
        currentUser = data.data.user;
        userName.textContent = currentUser.username;
        userAvatar.src = currentUser.avatar || `https://via.placeholder.com/40x40/4f46e5/ffffff?text=${currentUser.username.charAt(0).toUpperCase()}`;
    } catch (error) {
        console.error('Failed to load user profile:', error);
    }
}

// Todo Functions
async function loadTodos() {
    try {
        showLoading();
        const params = new URLSearchParams();

        // Add filters
        const priority = document.getElementById('filter-priority').value;
        const category = document.getElementById('filter-category').value;
        const status = document.getElementById('filter-status').value;
        const search = document.getElementById('search-input').value;

        if (isGuestMode()) {
            let items = getLocalTodos();

            // Apply filters locally
            if (priority) items = items.filter(t => t.priority === priority);
            if (category) items = items.filter(t => t.category === category);
            if (status !== '') items = items.filter(t => String(t.completed) === status);
            if (search) {
                const q = search.toLowerCase();
                items = items.filter(t => (t.title || '').toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q));
            }

            todos = items;
            renderTodos();
        } else {
            if (priority) params.append('priority', priority);
            if (category) params.append('category', category);
            if (status) params.append('completed', status);
            if (search) params.append('search', search);

            const data = await apiCall(`/todos?${params.toString()}`);
            todos = data.data.todos;
            renderTodos();
        }
    } catch (error) {
        showToast('Failed to load todos', 'error');
    } finally {
        hideLoading();
    }
}

async function loadStats() {
    try {
        if (isGuestMode()) {
            const items = getLocalTodos();
            const stats = {
                total: items.length,
                completed: items.filter(t => t.completed).length,
                pending: items.filter(t => !t.completed).length,
                high: items.filter(t => t.priority === 'high').length,
            };

            document.getElementById('total-todos').textContent = stats.total || 0;
            document.getElementById('completed-todos').textContent = stats.completed || 0;
            document.getElementById('pending-todos').textContent = stats.pending || 0;
            document.getElementById('high-priority-todos').textContent = stats.high || 0;
        } else {
            const data = await apiCall('/todos/stats');
            const stats = data.data.stats;

            document.getElementById('total-todos').textContent = stats.total || 0;
            document.getElementById('completed-todos').textContent = stats.completed || 0;
            document.getElementById('pending-todos').textContent = stats.pending || 0;
            document.getElementById('high-priority-todos').textContent = stats.high || 0;
        }
    } catch (error) {
        console.error('Failed to load stats:', error);
    }
}

function renderTodos() {
    if (todos.length === 0) {
        todoList.innerHTML = '<div class="empty-state" id="empty-state"><i class="fas fa-clipboard-list"></i><h3>No tasks found</h3><p>Try adjusting your filters or create a new task!</p></div>';
        return;
    }

    todoList.innerHTML = todos.map(todo => `
        <div class="todo-item ${todo.completed ? 'completed' : ''} priority-${todo.priority}" data-id="${todo._id}">
            <div class="todo-header">
                <div>
                    <h3 class="todo-title">${escapeHtml(todo.title)}</h3>
                    <div class="todo-meta">
                        <span class="todo-badge priority-${todo.priority}">${todo.priority}</span>
                        <span class="todo-badge category-${todo.category}">${todo.category}</span>
                        ${!todo.isRead ? '<span class="todo-badge" style="background: #fef3c7; color: #d97706;">Unread</span>' : ''}
                    </div>
                </div>
                <div class="todo-actions">
                    <button type="button" class="btn btn-success" data-action="toggle" data-id="${todo._id}" title="${todo.completed ? 'Mark as incomplete' : 'Mark as complete'}">
                        <i class="fas fa-${todo.completed ? 'undo' : 'check'}"></i>
                    </button>
                    ${!todo.isRead ? `<button type="button" class="btn btn-secondary" data-action="read" data-id="${todo._id}" title="Mark as read">
                        <i class="fas fa-eye"></i>
                    </button>` : ''}
                    <button type="button" class="btn btn-secondary" data-action="edit" data-id="${todo._id}" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button type="button" class="btn btn-danger" data-action="delete" data-id="${todo._id}" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            ${todo.description ? `<p class="todo-description">${escapeHtml(todo.description)}</p>` : ''}
            ${todo.dueDate ? `<p class="todo-due-date"><i class="fas fa-calendar"></i> Due: ${formatDate(todo.dueDate)}</p>` : ''}
        </div>
    `).join('');
}

async function createTodo(todoData) {
    try {
        showLoading();
        if (isGuestMode()) {
            const items = getLocalTodos();
            const newItem = {
                _id: generateLocalId(),
                title: todoData.title,
                description: todoData.description || '',
                priority: todoData.priority || 'medium',
                category: todoData.category || 'other',
                dueDate: todoData.dueDate || null,
                completed: false,
                isRead: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            items.unshift(newItem);
            setLocalTodos(items);
            todos = items;
        } else {
            await apiCall('/todos', {
                method: 'POST',
                body: JSON.stringify(todoData),
            });
        }

        await loadTodos();
        await loadStats();
        closeTodoModal();
        showToast('Task created successfully!', 'success');
    } catch (error) {
        showToast(error.message || 'Failed to create task', 'error');
    } finally {
        hideLoading();
    }
}

async function updateTodo(id, todoData) {
    try {
        showLoading();
        if (isGuestMode()) {
            const items = getLocalTodos();
            const idx = items.findIndex(t => t._id === id);
            if (idx !== -1) {
                items[idx] = {
                    ...items[idx],
                    ...todoData,
                    updatedAt: new Date().toISOString(),
                };
                setLocalTodos(items);
                todos = items;
            }
        } else {
            await apiCall(`/todos/${id}`, {
                method: 'PUT',
                body: JSON.stringify(todoData),
            });
        }

        await loadTodos();
        await loadStats();
        closeTodoModal();
        showToast('Task updated successfully!', 'success');
    } catch (error) {
        showToast(error.message || 'Failed to update task', 'error');
    } finally {
        hideLoading();
    }
}

async function toggleTodo(id) {
    try {
        if (isGuestMode()) {
            const items = getLocalTodos();
            const idx = items.findIndex(t => t._id === id);
            if (idx !== -1) {
                items[idx].completed = !items[idx].completed;
                items[idx].updatedAt = new Date().toISOString();
                setLocalTodos(items);
                todos = items;
            }
        } else {
            await apiCall(`/todos/${id}/toggle`, {
                method: 'PUT',
            });
        }

        await loadTodos();
        await loadStats();
        showToast('Task status updated!', 'success');
    } catch (error) {
        showToast('Failed to update task status', 'error');
    }
}

async function markAsRead(id) {
    try {
        if (isGuestMode()) {
            const items = getLocalTodos();
            const idx = items.findIndex(t => t._id === id);
            if (idx !== -1) {
                items[idx].isRead = true;
                items[idx].updatedAt = new Date().toISOString();
                setLocalTodos(items);
                todos = items;
            }
        } else {
            await apiCall(`/todos/${id}/read`, {
                method: 'PUT',
            });
        }

        await loadTodos();
        showToast('Task marked as read!', 'success');
    } catch (error) {
        showToast('Failed to mark task as read', 'error');
    }
}

async function deleteTodo(id) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }

    try {
        if (isGuestMode()) {
            const items = getLocalTodos().filter(t => t._id !== id);
            setLocalTodos(items);
            todos = items;
        } else {
            await apiCall(`/todos/${id}`, {
                method: 'DELETE',
            });
        }

        await loadTodos();
        await loadStats();
        showToast('Task deleted successfully!', 'success');
    } catch (error) {
        showToast('Failed to delete task', 'error');
    }
}

// Modal Functions
function openTodoModal(todo = null) {
    editingTodo = todo;
    
    if (todo) {
        document.getElementById('modal-title').textContent = 'Edit Task';
        document.getElementById('todo-title').value = todo.title;
        document.getElementById('todo-description').value = todo.description || '';
        document.getElementById('todo-priority').value = todo.priority;
        document.getElementById('todo-category').value = todo.category;
        
        if (todo.dueDate) {
            const date = new Date(todo.dueDate);
            document.getElementById('todo-due-date').value = date.toISOString().slice(0, 16);
        }
        
        document.getElementById('save-btn').innerHTML = '<i class="fas fa-save"></i> Update Task';
    } else {
        document.getElementById('modal-title').textContent = 'Add New Task';
        document.getElementById('todo-form').reset();
        document.getElementById('save-btn').innerHTML = '<i class="fas fa-plus"></i> Create Task';
    }
    
    todoModal.classList.add('active');
    document.getElementById('todo-title').focus();
}

function closeTodoModal() {
    todoModal.classList.remove('active');
    editingTodo = null;
    document.getElementById('todo-form').reset();
}

function editTodo(id) {
    const todo = todos.find(t => t._id === id);
    if (todo) {
        openTodoModal(todo);
    }
}

// Event Handlers
function handleTodoSubmit(e) {
    e.preventDefault();
    
    const todoData = {
        title: document.getElementById('todo-title').value.trim(),
        description: document.getElementById('todo-description').value.trim(),
        priority: document.getElementById('todo-priority').value,
        category: document.getElementById('todo-category').value,
    };

    const dueDate = document.getElementById('todo-due-date').value;
    if (dueDate) {
        todoData.dueDate = new Date(dueDate).toISOString();
    }

    if (editingTodo) {
        updateTodo(editingTodo._id, todoData);
    } else {
        createTodo(todoData);
    }
}

function handleSearch() {
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
        loadTodos();
    }, 300);
}

function handleFilter() {
    loadTodos();
}

function resetFilters() {
    const search = document.getElementById('search-input');
    const priority = document.getElementById('filter-priority');
    const category = document.getElementById('filter-category');
    const status = document.getElementById('filter-status');

    if (search) search.value = '';
    if (priority) priority.value = '';
    if (category) category.value = '';
    if (status) status.value = '';

    loadTodos();
    loadStats();
}

// Utility Functions
function showLoading() {
    loadingSpinner.classList.add('active');
}

function hideLoading() {
    loadingSpinner.classList.remove('active');
}

function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 
                 type === 'error' ? 'exclamation-circle' : 
                 'info-circle';
    
    toast.innerHTML = `
        <i class="fas fa-${icon} toast-icon"></i>
        <span class="toast-message">${escapeHtml(message)}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'toastSlideOut 0.3s ease forwards';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
        return `${Math.abs(diffDays)} day(s) overdue`;
    } else if (diffDays === 0) {
        return 'Due today';
    } else if (diffDays === 1) {
        return 'Due tomorrow';
    } else {
        return `Due in ${diffDays} day(s)`;
    }
}

// Add CSS for toast slide out animation
const style = document.createElement('style');
style.textContent = `
    @keyframes toastSlideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);

// Expose functions globally for inline onclick handlers in dynamically rendered items
// This ensures buttons like toggle, read, edit, delete work even if script is scoped
window.toggleTodo = toggleTodo;
window.markAsRead = markAsRead;
window.editTodo = editTodo;
window.deleteTodo = deleteTodo;
