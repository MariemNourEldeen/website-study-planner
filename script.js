/* ========================================
   Study Planner - Global JavaScript
   Functional: Theme, LocalStorage, Quotes,
   Countdown, Toast, Modal, Auth
   ======================================== */

// ==========================================
// 1. THEME TOGGLE (Dark / Light)
// ==========================================
function initTheme() {
  const savedTheme = localStorage.getItem('studyPlanner_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('studyPlanner_theme', next);
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  btn.innerHTML = theme === 'light' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
}

// ==========================================
// 2. LOCAL STORAGE HELPERS
// ==========================================
const Storage = {
  get(key, fallback = []) {
    try {
      const data = localStorage.getItem(`studyPlanner_${key}`);
      return data ? JSON.parse(data) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(`studyPlanner_${key}`, JSON.stringify(value));
  }
};

// ==========================================
// 3. MOTIVATIONAL QUOTES
// ==========================================
const quotes = [
  { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
  { text: "Education is the passport to the future.", author: "Malcolm X" },
  { text: "Strive for progress, not perfection.", author: "Unknown" },
  { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
  { text: "Dreams don't work unless you do.", author: "John C. Maxwell" },
  { text: "A journey of a thousand miles begins with a single step.", author: "Lao Tzu" }
];

function displayRandomQuote() {
  const container = document.getElementById('quote-container');
  if (!container) return;
  const quote = quotes[Math.floor(Math.random() * quotes.length)];
  container.innerHTML = `
    <p class="quote-text">${quote.text}</p>
    <p class="quote-author">— ${quote.author}</p>
  `;
}

// ==========================================
// 4. TOAST NOTIFICATIONS
// ==========================================
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
  toast.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ==========================================
// 5. MODAL UTILITIES
// ==========================================
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add('active');
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('active');
}

// ==========================================
// 6. MOBILE MENU
// ==========================================
function initMobileMenu() {
  const btn = document.querySelector('.mobile-menu-btn');
  const links = document.querySelector('.nav-links');
  if (btn && links) {
    btn.addEventListener('click', () => {
      links.classList.toggle('open');
    });
  }
}

// ==========================================
// 7. NAVIGATION ACTIVE STATE
// ==========================================
function setActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href') === current) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// ==========================================
// 8. AUTHENTICATION (UI + LocalStorage)
// ==========================================
function initAuth() {
  const authForm = document.getElementById('auth-form');
  const authTabs = document.querySelectorAll('.auth-tab');
  let mode = 'login';

  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      authTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      mode = tab.dataset.mode;
      document.getElementById('auth-submit').textContent = mode === 'login' ? 'Log In' : 'Sign Up';
      document.getElementById('auth-title').textContent = mode === 'login' ? 'Welcome Back' : 'Create Account';
    });
  });

  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('auth-email').value.trim();
      const password = document.getElementById('auth-password').value.trim();
      if (!email || !password) {
        showToast('Please fill in all fields.', 'error');
        return;
      }
      if (mode === 'signup') {
        const users = Storage.get('users');
        if (users.find(u => u.email === email)) {
          showToast('Email already registered.', 'error');
          return;
        }
        users.push({ email, password });
        Storage.set('users', users);
        showToast('Account created! Please log in.', 'success');
        authTabs[0].click();
      } else {
        const users = Storage.get('users');
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
          Storage.set('session', { email, loggedIn: true });
          showToast('Logged in successfully!', 'success');
          updateAuthUI();
          setTimeout(() => window.location.href = 'index.html', 800);
        } else {
          showToast('Invalid email or password.', 'error');
        }
      }
    });
  }

  // Logout button
  document.querySelectorAll('.logout-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      Storage.set('session', { loggedIn: false });
      showToast('Logged out.', 'info');
      updateAuthUI();
      setTimeout(() => window.location.href = 'index.html', 500);
    });
  });
}

function updateAuthUI() {
  const session = Storage.get('session', { loggedIn: false });
  const loginLink = document.getElementById('nav-login');
  const logoutLink = document.getElementById('nav-logout');
  if (loginLink) loginLink.style.display = session.loggedIn ? 'none' : 'flex';
  if (logoutLink) logoutLink.style.display = session.loggedIn ? 'flex' : 'none';
}

// ==========================================
// 9. STUDY PLANNER (Weekly Timetable)
// ==========================================
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function initPlanner() {
  renderTimetable();
  const addBtn = document.getElementById('add-session-btn');
  const saveBtn = document.getElementById('save-session-btn');

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      document.getElementById('session-id').value = '';
      document.getElementById('session-form').reset();
      openModal('session-modal');
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', saveSession);
  }

  // Close modal on overlay click
  document.getElementById('session-modal')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) closeModal('session-modal');
  });
}

function renderTimetable() {
  const grid = document.getElementById('timetable-grid');
  if (!grid) return;
  const sessions = Storage.get('sessions');
  grid.innerHTML = '';

  days.forEach(day => {
    const dayEl = document.createElement('div');
    dayEl.className = 'timetable-day';
    const daySessions = sessions.filter(s => s.day === day);
    dayEl.innerHTML = `
      <div class="day-header">${day}</div>
      <div class="day-sessions" id="day-${day}">
        ${daySessions.length ? daySessions.map(s => renderSessionItem(s)).join('') : '<p style="color:var(--text-secondary);font-size:0.875rem;text-align:center;">No sessions</p>'}
      </div>
    `;
    grid.appendChild(dayEl);
  });

  // Attach edit/delete listeners
  document.querySelectorAll('.edit-session').forEach(btn => {
    btn.addEventListener('click', () => editSession(btn.dataset.id));
  });
  document.querySelectorAll('.delete-session').forEach(btn => {
    btn.addEventListener('click', () => deleteSession(btn.dataset.id));
  });
}

function renderSessionItem(session) {
  return `
    <div class="session-item">
      <div class="session-time">${session.start} - ${session.end}</div>
      <div class="session-subject">${escapeHtml(session.subject)}</div>
      <div class="session-actions">
        <button class="edit-session" data-id="${session.id}" title="Edit"><i class="fas fa-edit"></i></button>
        <button class="delete-session" data-id="${session.id}" title="Delete"><i class="fas fa-trash"></i></button>
      </div>
    </div>
  `;
}

function saveSession() {
  const idInput = document.getElementById('session-id');
  const subject = document.getElementById('session-subject').value.trim();
  const day = document.getElementById('session-day').value;
  const start = document.getElementById('session-start').value;
  const end = document.getElementById('session-end').value;

  if (!subject || !start || !end) {
    showToast('Please fill all fields.', 'error');
    return;
  }
  if (start >= end) {
    showToast('End time must be after start time.', 'error');
    return;
  }

  const sessions = Storage.get('sessions');
  const id = idInput.value || Date.now().toString();

  if (idInput.value) {
    const idx = sessions.findIndex(s => s.id === idInput.value);
    if (idx !== -1) sessions[idx] = { id, subject, day, start, end };
  } else {
    sessions.push({ id, subject, day, start, end });
  }

  Storage.set('sessions', sessions);
  closeModal('session-modal');
  renderTimetable();
  showToast('Session saved!', 'success');
}

function editSession(id) {
  const sessions = Storage.get('sessions');
  const s = sessions.find(x => x.id === id);
  if (!s) return;
  document.getElementById('session-id').value = s.id;
  document.getElementById('session-subject').value = s.subject;
  document.getElementById('session-day').value = s.day;
  document.getElementById('session-start').value = s.start;
  document.getElementById('session-end').value = s.end;
  openModal('session-modal');
}

function deleteSession(id) {
  if (!confirm('Delete this session?')) return;
  const sessions = Storage.get('sessions').filter(s => s.id !== id);
  Storage.set('sessions', sessions);
  renderTimetable();
  showToast('Session deleted.', 'info');
}

// ==========================================
// 10. TASKS (To-Do List)
// ==========================================
let currentFilter = 'all';

function initTasks() {
  renderTasks();

  document.getElementById('add-task-btn')?.addEventListener('click', addTask);
  document.getElementById('task-input')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
  });
  document.getElementById('search-tasks')?.addEventListener('input', renderTasks);

  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentFilter = tab.dataset.filter;
      renderTasks();
    });
  });
}

function addTask() {
  const input = document.getElementById('task-input');
  const text = input.value.trim();
  if (!text) return;
  const tasks = Storage.get('tasks');
  tasks.unshift({ id: Date.now().toString(), text, completed: false, createdAt: new Date().toISOString() });
  Storage.set('tasks', tasks);
  input.value = '';
  renderTasks();
  showToast('Task added!', 'success');
}

function toggleTask(id) {
  const tasks = Storage.get('tasks');
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    Storage.set('tasks', tasks);
    renderTasks();
  }
}

function deleteTask(id) {
  const tasks = Storage.get('tasks').filter(t => t.id !== id);
  Storage.set('tasks', tasks);
  renderTasks();
  showToast('Task deleted.', 'info');
}

function renderTasks() {
  const list = document.getElementById('task-list');
  if (!list) return;
  const search = document.getElementById('search-tasks')?.value.toLowerCase() || '';
  let tasks = Storage.get('tasks');

  if (search) tasks = tasks.filter(t => t.text.toLowerCase().includes(search));
  if (currentFilter === 'completed') tasks = tasks.filter(t => t.completed);
  if (currentFilter === 'pending') tasks = tasks.filter(t => !t.completed);

  if (!tasks.length) {
    list.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-clipboard-list"></i>
        <p>No tasks found.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = tasks.map(t => `
    <div class="task-item ${t.completed ? 'completed' : ''}">
      <div class="task-checkbox ${t.completed ? 'checked' : ''}" onclick="toggleTask('${t.id}')">
        ${t.completed ? '<i class="fas fa-check"></i>' : ''}
      </div>
      <span class="task-text">${escapeHtml(t.text)}</span>
      <div class="task-actions">
        <button onclick="deleteTask('${t.id}')" title="Delete"><i class="fas fa-trash"></i></button>
      </div>
    </div>
  `).join('');
}

// ==========================================
// 11. DASHBOARD
// ==========================================
function initDashboard() {
  const tasks = Storage.get('tasks');
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const percentage = total ? Math.round((completed / total) * 100) : 0;

  animateValue('stat-total', 0, total, 800);
  animateValue('stat-completed', 0, completed, 800);
  animateValue('stat-pending', 0, pending, 800);
  animateValue('stat-exams', 0, Storage.get('exams').length, 800);

  const fill = document.getElementById('progress-fill');
  if (fill) {
    setTimeout(() => { fill.style.width = `${percentage}%`; fill.textContent = `${percentage}%`; }, 200);
  }

  const msgEl = document.getElementById('motivation-message');
  if (msgEl) {
    let msg = "Let's get started! Add some tasks to track your progress.";
    if (percentage === 100 && total > 0) msg = "Outstanding! All tasks completed! You're on fire! 🔥";
    else if (percentage >= 75) msg = "Amazing progress! You're almost there! Keep pushing! 🚀";
    else if (percentage >= 50) msg = "Great work! You're halfway through. Stay focused! 💪";
    else if (percentage > 0) msg = "Good start! Every step counts. Keep going! ✨";
    msgEl.textContent = msg;
  }

  renderExamCountdowns();
}

function animateValue(id, start, end, duration) {
  const el = document.getElementById(id);
  if (!el) return;
  const range = end - start;
  const minTimer = 50;
  let stepTime = Math.abs(Math.floor(duration / range));
  stepTime = Math.max(stepTime, minTimer);
  let current = start;
  const timer = setInterval(() => {
    current += 1;
    el.textContent = current;
    if (current >= end) clearInterval(timer);
  }, stepTime);
  if (range === 0) el.textContent = end;
}

// ==========================================
// 12. EXAM COUNTDOWN
// ==========================================
function initExamCountdown() {
  document.getElementById('add-exam-btn')?.addEventListener('click', () => {
    document.getElementById('exam-form').reset();
    openModal('exam-modal');
  });

  document.getElementById('save-exam-btn')?.addEventListener('click', saveExam);

  document.getElementById('exam-modal')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) closeModal('exam-modal');
  });

  renderExamCountdowns();
  setInterval(renderExamCountdowns, 60000); // Update every minute
}

function saveExam() {
  const name = document.getElementById('exam-name').value.trim();
  const date = document.getElementById('exam-date').value;
  if (!name || !date) {
    showToast('Please fill all fields.', 'error');
    return;
  }
  const exams = Storage.get('exams');
  exams.push({ id: Date.now().toString(), name, date });
  Storage.set('exams', exams);
  closeModal('exam-modal');
  renderExamCountdowns();
  showToast('Exam added!', 'success');
}

function deleteExam(id) {
  if (!confirm('Delete this exam?')) return;
  const exams = Storage.get('exams').filter(e => e.id !== id);
  Storage.set('exams', exams);
  renderExamCountdowns();
  showToast('Exam deleted.', 'info');
}

function renderExamCountdowns() {
  const container = document.getElementById('countdown-list');
  if (!container) return;
  const exams = Storage.get('exams');
  if (!exams.length) {
    container.innerHTML = `<p style="color:var(--text-secondary);text-align:center;">No exams added yet.</p>`;
    return;
  }

  container.innerHTML = exams.map(exam => {
    const diff = new Date(exam.date) - new Date();
    let timeText;
    if (diff <= 0) {
      timeText = 'Exam has passed';
    } else {
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      timeText = `${days}d ${hours}h remaining`;
    }
    return `
      <div class="countdown-card">
        <h3>${escapeHtml(exam.name)}</h3>
        <div class="countdown-timer">${timeText}</div>
        <div class="countdown-date">${new Date(exam.date).toLocaleDateString()}</div>
        <button class="btn btn-sm btn-danger" style="margin-top:1rem;" onclick="deleteExam('${exam.id}')">Delete</button>
      </div>
    `;
  }).join('');
}

// ==========================================
// 13. UTILITY
// ==========================================
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==========================================
// 15. TRANSLATOR (MyMemory API)
// ==========================================
function initTranslator() {
  const btn = document.getElementById('trans-btn');
  const swapBtn = document.getElementById('trans-swap');
  const copyBtn = document.getElementById('trans-copy');
  const clearBtn = document.getElementById('trans-clear');
  const input = document.getElementById('trans-input');
  const output = document.getElementById('trans-output');
  const fromSel = document.getElementById('trans-from');
  const toSel = document.getElementById('trans-to');

  if (!btn) return;

  btn.addEventListener('click', async () => {
    const text = input.value.trim();
    if (!text) { showToast('Please enter text to translate.', 'error'); return; }
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Translating...';
    try {
      const from = fromSel.value;
      const to = toSel.value;
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.responseData && data.responseData.translatedText) {
        output.value = data.responseData.translatedText;
        showToast('Translation complete!', 'success');
      } else {
        showToast('Translation failed. Please try again.', 'error');
      }
    } catch (err) {
      showToast('Network error. Please check your connection.', 'error');
    }
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-exchange-alt"></i> Translate';
  });

  swapBtn?.addEventListener('click', () => {
    const temp = fromSel.value;
    fromSel.value = toSel.value;
    toSel.value = temp;
    const tempText = input.value;
    input.value = output.value;
    output.value = tempText;
  });

  copyBtn?.addEventListener('click', () => {
    if (!output.value) return;
    navigator.clipboard.writeText(output.value).then(() => showToast('Copied to clipboard!', 'success'));
  });

  clearBtn?.addEventListener('click', () => {
    input.value = '';
    output.value = '';
  });
}

// ==========================================
// 16. POMODORO TIMER
// ==========================================
let timerInterval = null;
let timerSeconds = 25 * 60;
let timerTotal = 25 * 60;
let timerRunning = false;
let timerMode = 'study';

function initTimer() {
  const display = document.getElementById('timer-display');
  const progress = document.getElementById('timer-progress');
  const status = document.getElementById('timer-status');
  const startBtn = document.getElementById('timer-start');
  const pauseBtn = document.getElementById('timer-pause');
  const resetBtn = document.getElementById('timer-reset');
  const modes = document.querySelectorAll('.timer-mode');
  const sessionCount = document.getElementById('timer-sessions-count');

  if (!display) return;

  const CIRCUMFERENCE = 2 * Math.PI * 120; // r=120
  progress.style.strokeDasharray = `${CIRCUMFERENCE} ${CIRCUMFERENCE}`;
  progress.style.strokeDashoffset = 0;

  function updateDisplay() {
    const m = Math.floor(timerSeconds / 60).toString().padStart(2, '0');
    const s = (timerSeconds % 60).toString().padStart(2, '0');
    display.textContent = `${m}:${s}`;
    const offset = CIRCUMFERENCE - (timerSeconds / timerTotal) * CIRCUMFERENCE;
    progress.style.strokeDashoffset = offset;
  }

  function setMode(mode, minutes) {
    timerMode = mode;
    timerTotal = minutes * 60;
    timerSeconds = timerTotal;
    timerRunning = false;
    clearInterval(timerInterval);
    updateDisplay();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    status.textContent = mode === 'study' ? 'Ready to focus?' : 'Time for a break!';
    modes.forEach(m => m.classList.toggle('active', m.dataset.mode === mode));
  }

  modes.forEach(btn => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode, parseInt(btn.dataset.min)));
  });

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) { /* Audio not supported */ }
  }

  startBtn?.addEventListener('click', () => {
    if (timerRunning) return;
    timerRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    status.textContent = timerMode === 'study' ? 'Stay focused! 🔥' : 'Relax and recharge. ☕';
    timerInterval = setInterval(() => {
      timerSeconds--;
      updateDisplay();
      if (timerSeconds <= 0) {
        clearInterval(timerInterval);
        timerRunning = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        playBeep();
        if (timerMode === 'study') {
          const sessions = Storage.get('timer_sessions', 0) + 1;
          Storage.set('timer_sessions', sessions);
          if (sessionCount) sessionCount.textContent = sessions;
          status.textContent = 'Great job! Session complete. 🎉';
          showToast('Study session complete!', 'success');
        } else {
          status.textContent = 'Break over! Ready to go again? 💪';
          showToast('Break is over!', 'info');
        }
      }
    }, 1000);
  });

  pauseBtn?.addEventListener('click', () => {
    if (!timerRunning) return;
    timerRunning = false;
    clearInterval(timerInterval);
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    status.textContent = 'Timer paused.';
  });

  resetBtn?.addEventListener('click', () => {
    timerRunning = false;
    clearInterval(timerInterval);
    const activeMode = document.querySelector('.timer-mode.active');
    if (activeMode) {
      timerTotal = parseInt(activeMode.dataset.min) * 60;
      timerSeconds = timerTotal;
    }
    updateDisplay();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    status.textContent = 'Timer reset.';
  });

  // Load session count
  if (sessionCount) sessionCount.textContent = Storage.get('timer_sessions', 0);
}

// ==========================================
// 17. MOTIVATION SECTION
// ==========================================
const motivationQuotes = [
  { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
  { text: "Education is the passport to the future.", author: "Malcolm X" },
  { text: "Strive for progress, not perfection.", author: "Unknown" },
  { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
  { text: "Dreams don't work unless you do.", author: "John C. Maxwell" },
  { text: "A journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Learning is never done without errors and defeat.", author: "Vladimir Lenin" },
  { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
  { text: "Don't let what you cannot do interfere with what you can do.", author: "John Wooden" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "There are no shortcuts to any place worth going.", author: "Beverly Sills" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { text: "The best way to predict your future is to create it.", author: "Peter Drucker" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
  { text: "Great things never come from comfort zones.", author: "Unknown" },
  { text: "Dream it. Wish it. Do it.", author: "Unknown" },
  { text: "Success doesn't just find you. You have to go out and get it.", author: "Unknown" }
];

let motivationInterval = null;
let motivationProgressInterval = null;
let motivationIndex = 0;

function initMotivation() {
  const quoteEl = document.getElementById('motivation-quote');
  const authorEl = document.getElementById('motivation-author');
  const btn = document.getElementById('motivation-btn');
  const copyBtn = document.getElementById('motivation-copy');
  const autoCheck = document.getElementById('motivation-auto');
  const progressFill = document.getElementById('motivation-progress');
  const card = document.getElementById('motivation-card');

  if (!quoteEl) return;

  function showQuote(idx) {
    quoteEl.style.opacity = '0';
    authorEl.style.opacity = '0';
    setTimeout(() => {
      const q = motivationQuotes[idx];
      quoteEl.textContent = `"${q.text}"`;
      authorEl.textContent = `— ${q.author}`;
      quoteEl.style.opacity = '1';
      authorEl.style.opacity = '1';
    }, 300);
  }

  function startAutoRotate() {
    clearInterval(motivationInterval);
    clearInterval(motivationProgressInterval);
    if (!autoCheck?.checked) { progressFill.style.width = '0%'; return; }

    let elapsed = 0;
    const duration = 8000; // 8 seconds
    progressFill.style.width = '0%';

    motivationProgressInterval = setInterval(() => {
      elapsed += 100;
      const pct = Math.min((elapsed / duration) * 100, 100);
      progressFill.style.width = `${pct}%`;
    }, 100);

    motivationInterval = setInterval(() => {
      motivationIndex = (motivationIndex + 1) % motivationQuotes.length;
      showQuote(motivationIndex);
      elapsed = 0;
      progressFill.style.width = '0%';
    }, duration);
  }

  showQuote(motivationIndex);
  startAutoRotate();

  btn?.addEventListener('click', () => {
    motivationIndex = Math.floor(Math.random() * motivationQuotes.length);
    showQuote(motivationIndex);
    startAutoRotate();
  });

  copyBtn?.addEventListener('click', () => {
    const text = `${motivationQuotes[motivationIndex].text} — ${motivationQuotes[motivationIndex].author}`;
    navigator.clipboard.writeText(text).then(() => showToast('Quote copied!', 'success'));
  });

  autoCheck?.addEventListener('change', startAutoRotate);

  card?.addEventListener('mouseenter', () => {
    clearInterval(motivationInterval);
    clearInterval(motivationProgressInterval);
    progressFill.style.width = '0%';
  });

  card?.addEventListener('mouseleave', () => {
    if (autoCheck?.checked) startAutoRotate();
  });
}

// ==========================================
// 18. STUDY TIPS
// ==========================================
const studyTips = [
  { icon: 'fa-bullseye', title: 'Set Clear Goals', text: 'Define exactly what you want to achieve in each study session. Specific goals help maintain focus and give you a sense of accomplishment when completed.' },
  { icon: 'fa-clock', title: 'Use the Pomodoro Technique', text: 'Study in focused 25-minute blocks followed by 5-minute breaks. This prevents burnout and keeps your mind fresh throughout long sessions.' },
  { icon: 'fa-mobile-alt', title: 'Eliminate Distractions', text: 'Put your phone on silent or in another room. Use website blockers if needed. A distraction-free environment is essential for deep focus.' },
  { icon: 'fa-brain', title: 'Active Recall', text: 'Instead of re-reading, test yourself on the material. Active recall strengthens memory pathways far more effectively than passive review.' },
  { icon: 'fa-layer-group', title: 'Spaced Repetition', text: 'Review material at increasing intervals over time. This scientifically-proven technique dramatically improves long-term retention.' },
  { icon: 'fa-pen', title: 'Take Handwritten Notes', text: 'Writing by hand engages your brain differently than typing. Summarize concepts in your own words to deepen understanding.' },
  { icon: 'fa-bed', title: 'Prioritize Sleep', text: 'Sleep is when your brain consolidates memories. Aim for 7-9 hours. A well-rested mind learns and retains information far better.' },
  { icon: 'fa-running', title: 'Exercise Regularly', text: 'Physical activity boosts blood flow to the brain, improving concentration, memory, and overall cognitive function.' },
  { icon: 'fa-users', title: 'Study in Groups', text: 'Explaining concepts to peers reinforces your own understanding. Group study also exposes you to different perspectives and problem-solving approaches.' },
  { icon: 'fa-tint', title: 'Stay Hydrated', text: 'Even mild dehydration impairs concentration. Keep water nearby and sip regularly during study sessions.' },
  { icon: 'fa-music', title: 'Use Focus Music', text: 'Instrumental or lo-fi music can help block distractions. Avoid songs with lyrics when doing reading-intensive tasks.' },
  { icon: 'fa-calendar-check', title: 'Plan Ahead', text: 'Create a weekly study schedule. Planning reduces procrastination and ensures you allocate enough time to each subject.' }
];

function initStudyTips() {
  const grid = document.getElementById('tips-grid');
  if (!grid) return;
  grid.innerHTML = studyTips.map(tip => `
    <div class="tip-card">
      <div class="tip-card-header">
        <div class="tip-card-icon"><i class="fas ${tip.icon}"></i></div>
        <h3>${tip.title}</h3>
      </div>
      <p>${tip.text}</p>
    </div>
  `).join('');
}

// ==========================================
// 19. INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  setActiveNav();
  initMobileMenu();
  updateAuthUI();
  displayRandomQuote();

  // Page-specific inits
  if (document.getElementById('timetable-grid')) initPlanner();
  if (document.getElementById('task-list')) initTasks();
  if (document.getElementById('stat-total')) initDashboard();
  if (document.getElementById('countdown-list')) initExamCountdown();
  if (document.getElementById('auth-form')) initAuth();
  if (document.getElementById('trans-input')) initTranslator();
  if (document.getElementById('timer-display')) initTimer();
  if (document.getElementById('motivation-quote')) initMotivation();
  if (document.getElementById('tips-grid')) initStudyTips();

  // Theme toggle listener
  document.querySelector('.theme-toggle')?.addEventListener('click', toggleTheme);
});

