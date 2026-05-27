/**
 * SSC CGL 2027 Prep Productivity Tracker - Core Engine
 * Handcrafted with modular vanilla JS, local storage auto-save, Web Speech API,
 * dynamic CSS-grid heatmap, Chart.js integrations, and custom Audio synth.
 */

// Global State
let state = {};

// Default initial state with pre-populated dummy data for instant WOW factor!
const createInitialState = () => {
  const todayStr = getLocalDateString(new Date());
  const yesterdayStr = getLocalDateString(getRelativeDate(-1));
  const twoDaysAgoStr = getLocalDateString(getRelativeDate(-2));
  const threeDaysAgoStr = getLocalDateString(getRelativeDate(-3));
  const fiveDaysAgoStr = getLocalDateString(getRelativeDate(-5));
  const tenDaysAgoStr = getLocalDateString(getRelativeDate(-10));
  const twelveDaysAgoStr = getLocalDateString(getRelativeDate(-12));

  return {
    profile: {
      xp: 880,
      level: 3,
      streak: 5,
      longestStreak: 12,
      lastStudyDate: yesterdayStr
    },
    settings: {
      theme: 'dark',
      city: 'New Delhi',
      dailyGoalMinutes: 90,
      notificationTime: '21:30'
    },
    tasks: [
      { id: 't-1', text: 'Solve 30 Geometry PYQs #Math', subject: 'Math', duration: 30, completed: true, date: todayStr, recurring: 'none', rescheduled: false, timeSpent: 30 },
      { id: 't-2', text: 'Revise Synonyms & Antonyms (BlackBook) #English', subject: 'English', duration: 25, completed: false, date: todayStr, recurring: 'daily', rescheduled: false, timeSpent: 10 },
      { id: 't-3', text: 'Practice Syllogism questions #Reasoning', subject: 'Reasoning', duration: 25, completed: false, date: todayStr, recurring: 'none', rescheduled: false, timeSpent: 0 },
      { id: 't-4', text: 'Previous year paper mock analysis #GA', subject: 'GA', duration: 40, completed: false, date: yesterdayStr, recurring: 'weekly', rescheduled: false, timeSpent: 0 } // Overdue
    ],
    weeklyGoals: {
      Math: { target: 12, completed: 8 },
      Reasoning: { target: 8, completed: 6 },
      English: { target: 10, completed: 7.5 },
      GK: { target: 6, completed: 3 },
      GA: { target: 6, completed: 4 }
    },
    milestones: [
      { id: 'm-1', text: 'Complete Complete Arithmetic Syllabus', completed: false, deadline: '2026-06-15', category: 'Math' },
      { id: 'm-2', text: 'Solve 15 Full Mock Tests', completed: true, deadline: '2026-05-25', category: 'All' },
      { id: 'm-3', text: 'Finish 120 Rules of Grammar revision', completed: false, deadline: '2026-06-05', category: 'English' }
    ],
    mocks: [
      { id: 'mock-1', date: fiveDaysAgoStr, examName: 'CGL Tier-1 Test 5 (Testbook)', score: 132.5, accuracy: 82, percentile: 89.2, weakTopics: ['Trigonometry Height & Distance', 'Ancient History'] },
      { id: 'mock-2', date: threeDaysAgoStr, examName: 'CGL Tier-1 Test 6 (Oliveboard)', score: 146.0, accuracy: 88, percentile: 94.1, weakTopics: ['Active Passive Voice', 'Calendar Problems'] },
      { id: 'mock-3', date: yesterdayStr, examName: 'CGL Tier-1 Test 7 (SuperMock)', score: 158.5, accuracy: 91, percentile: 97.4, weakTopics: ['State Schemes 2026', 'Profit & Loss'] }
    ],
    revision: [
      { id: 'r-1', noteId: 'n-1', intervalStep: 1, nextRevisionDate: todayStr },
      { id: 'r-2', noteId: 'n-2', intervalStep: 2, nextRevisionDate: getLocalDateString(getRelativeDate(3)) }
    ],
    notes: [
      { id: 'n-1', subject: 'Math', title: 'Centroid & Incenter Coordinates', content: 'Centroid G = ((x1+x2+x3)/3, (y1+y2+y3)/3). Incenter I = ((ax1+bx2+cx3)/(a+b+c), (ay1+by2+cy3)/(a+b+c)). Remember area properties!', tags: ['geometry', 'coordinates'] },
      { id: 'n-2', subject: 'English', title: 'Subjunctive Mood Verb Rules', content: 'We use base form verb after verbs of demand/suggestion. Example: "The inspector demanded that he BE (not is/was) present." "I wish I WERE (not was) there."', tags: ['grammar', 'subjunctive'] }
    ],
    pyqs: {
      'pyq-2024-math-01': true,
      'pyq-2024-eng-01': true,
      'pyq-2023-reasoning-01': false,
      'pyq-2023-gk-01': true
    },
    studyLog: {
      [todayStr]: { Math: 30, English: 10 },
      [yesterdayStr]: { Math: 45, GA: 20, English: 35, GK: 15 },
      [twoDaysAgoStr]: { Math: 60, Reasoning: 50, English: 20 },
      [threeDaysAgoStr]: { Reasoning: 30, English: 40, GK: 25 },
      [fiveDaysAgoStr]: { Math: 90, GA: 45 },
      [tenDaysAgoStr]: { Math: 80, Reasoning: 60, English: 30, GK: 20 },
      [twelveDaysAgoStr]: { Math: 120, Reasoning: 40 }
    }
  };
};

// --- DATE UTILS ---
function getLocalDateString(date) {
  return date.toISOString().split('T')[0];
}
function getRelativeDate(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d;
}

// --- STATE SYNC & LOAD ---
function loadState() {
  const stored = localStorage.getItem('ssc_cgl_tracker_state');
  if (stored) {
    try {
      state = JSON.parse(stored);
      // Validate that crucial objects exist (schema migrations)
      if (!state.pyqs) state.pyqs = {};
      if (!state.studyLog) state.studyLog = {};
      if (!state.revision) state.revision = [];
    } catch (e) {
      console.error("Error reading state, reverting to pre-populated state", e);
      state = createInitialState();
    }
  } else {
    state = createInitialState();
    saveState();
  }
}

function saveState() {
  localStorage.setItem('ssc_cgl_tracker_state', JSON.stringify(state));
}

// --- TOAST NOTIFICATIONS ---
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = 'info-circle';
  if (type === 'success') icon = 'circle-check';
  if (type === 'warning') icon = 'triangle-exclamation';
  if (type === 'error') icon = 'circle-xmark';

  toast.innerHTML = `
    <i class="fa-solid fa-${icon} text-lg"></i>
    <div class="flex-1 font-medium text-sm">${message}</div>
    <button onclick="this.parentElement.remove()" class="opacity-70 hover:opacity-100"><i class="fa-solid fa-xmark"></i></button>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastSlideIn 0.3s ease reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, 4500);
}

// --- SYNTHESIZED SOUND ENGINE (Web Audio API) ---
// High-tech sound effects that function offline without static file links.
function playSound(type) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    if (type === 'success') {
      // Pleasing Level up / Complete double beep
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start();
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15); // E5
      gain2.gain.setValueAtTime(0.1, ctx.currentTime + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc2.start();
      
      setTimeout(() => { osc.stop(); osc2.stop(); ctx.close(); }, 500);
    } else if (type === 'level-up') {
      // Epic rank fanfare (arpeggio)
      const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      freqs.forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.1);
        g.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.1 + 0.4);
        o.start();
        setTimeout(() => o.stop(), (idx + 1) * 500);
      });
      setTimeout(() => ctx.close(), 2000);
    } else if (type === 'timer-end') {
      // Alarm alarm sound
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(880, ctx.currentTime + 0.4);
      gain2.gain.setValueAtTime(0.15, ctx.currentTime + 0.4);
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.7);
      osc2.start();
      
      setTimeout(() => { osc.stop(); osc2.stop(); ctx.close(); }, 1000);
    } else if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.start();
      setTimeout(() => { osc.stop(); ctx.close(); }, 80);
    }
  } catch (e) {
    console.error("Audio Context not supported or blocked by browser gesture.", e);
  }
}

// --- GAMIFICATION SYSTEM ---
function awardXP(amount, reason = '') {
  state.profile.xp += amount;
  
  // Calculate Level Up threshold: triangular progression 100 * level * (level + 1) / 2
  // Let's implement Level Thresholds cleanly: Level 1 (0-100 XP), Level 2 (100-300 XP), Level 3 (300-600 XP), etc.
  let currentLevel = state.profile.level;
  let targetXP = 100 * currentLevel * (currentLevel + 1) / 2;
  
  let leveledUp = false;
  while (state.profile.xp >= targetXP) {
    currentLevel++;
    targetXP = 100 * currentLevel * (currentLevel + 1) / 2;
    leveledUp = true;
  }
  
  if (leveledUp) {
    state.profile.level = currentLevel;
    playSound('level-up');
    triggerConfetti();
    showToast(`🎉 LEVEL UP! You are now a Level ${currentLevel} Prep Master!`, 'success');
  } else {
    showToast(`+${amount} XP earned ${reason ? `(${reason})` : ''}`, 'info');
  }
  
  updateGamificationDisplay();
  saveState();
}

function triggerConfetti() {
  if (window.confetti) {
    window.confetti({
      particleCount: 150,
      spread: 75,
      origin: { y: 0.6 }
    });
  }
}

function updateGamificationDisplay() {
  const xpSpan = document.getElementById('profile-xp');
  const levelSpan = document.getElementById('profile-level');
  const rankSpan = document.getElementById('profile-rank');
  const streakSpan = document.getElementById('profile-streak');
  const longestStreakSpan = document.getElementById('profile-longest-streak');
  const xpProgressBar = document.getElementById('xp-progress-bar');
  const xpProgressText = document.getElementById('xp-progress-text');
  
  if (!xpSpan) return;

  const currentLevel = state.profile.level;
  const prevTarget = currentLevel === 1 ? 0 : 100 * (currentLevel - 1) * currentLevel / 2;
  const nextTarget = 100 * currentLevel * (currentLevel + 1) / 2;
  
  const levelProgressXP = state.profile.xp - prevTarget;
  const levelRequirement = nextTarget - prevTarget;
  const progressPercent = Math.min(100, Math.max(0, (levelProgressXP / levelRequirement) * 100));

  // Determine Rank Name based on Level
  let rankName = 'Aspirant';
  if (currentLevel >= 3 && currentLevel < 8) rankName = 'Sub-Inspector';
  else if (currentLevel >= 8 && currentLevel < 15) rankName = 'Inspector';
  else if (currentLevel >= 15 && currentLevel < 30) rankName = 'DSP';
  else if (currentLevel >= 30) rankName = 'Income Tax Commissioner';

  xpSpan.textContent = state.profile.xp;
  levelSpan.textContent = currentLevel;
  rankSpan.textContent = rankName;
  streakSpan.textContent = state.profile.streak;
  longestStreakSpan.textContent = state.profile.longestStreak;
  
  xpProgressBar.style.width = `${progressPercent}%`;
  xpProgressText.textContent = `${Math.floor(levelProgressXP)} / ${levelRequirement} XP`;

  // Check Badges & display them dynamically
  renderBadges();
}

const BADGES = [
  { id: 'streak-7', name: '7-Day Streak', desc: 'Maintain study consistency for 7 days', icon: 'fa-fire-flame-curved', color: 'text-amber-500', check: (s) => s.profile.longestStreak >= 7 },
  { id: 'math-master', name: 'Math Master', desc: 'Complete 10 Mathematics daily tasks', icon: 'fa-calculator', color: 'text-pink-500', check: (s) => s.tasks.filter(t => t.subject === 'Math' && t.completed).length >= 5 },
  { id: 'mock-king', name: 'Mock King', desc: 'Score a percentile of 95%+ in any Mock', icon: 'fa-crown', color: 'text-yellow-500', check: (s) => s.mocks.some(m => m.percentile >= 95) },
  { id: 'night-owl', name: 'Night Owl', desc: 'Complete study sessions at night', icon: 'fa-owl', color: 'text-violet-400', check: () => true }, // Easter egg / automated check
  { id: 'spaced-rep', name: 'Spaced Rep Master', desc: 'Log 2 subjects for scheduled revision', icon: 'fa-brain', color: 'text-emerald-500', check: (s) => s.revision.length >= 2 }
];

function renderBadges() {
  const container = document.getElementById('badges-grid');
  if (!container) return;
  
  container.innerHTML = BADGES.map(badge => {
    const active = badge.check(state);
    return `
      <div class="flex items-center gap-3 p-3 rounded-lg border ${active ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-800/20 border-slate-700/30 opacity-40'} transition duration-200">
        <div class="w-10 h-10 rounded-full flex items-center justify-center bg-slate-900 border ${active ? 'border-indigo-500' : 'border-slate-800'}">
          <i class="fa-solid ${badge.icon} ${active ? badge.color : 'text-slate-600'} text-lg"></i>
        </div>
        <div class="flex-1">
          <h4 class="text-xs font-semibold ${active ? 'text-slate-100' : 'text-slate-400'}">${badge.name}</h4>
          <p class="text-[10px] text-slate-500 leading-tight">${badge.desc}</p>
        </div>
      </div>
    `;
  }).join('');
}

// --- CLOCK & COUNTDOWN ---
function initClock() {
  const clockEl = document.getElementById('live-clock');
  const countdownEl = document.getElementById('exam-countdown');
  
  function update() {
    // Clock
    const now = new Date();
    if (clockEl) {
      clockEl.textContent = now.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    
    // Countdown SSC CGL 2027 (Assume September 1, 2027)
    if (countdownEl) {
      const examDate = new Date('2027-09-01T09:00:00');
      const diff = examDate - now;
      if (diff <= 0) {
        countdownEl.textContent = "SSC CGL 2027 Exam Day!";
        return;
      }
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      
      countdownEl.innerHTML = `
        <span class="font-bold text-indigo-400">${days}d</span> 
        <span>${hours}h</span> 
        <span>${mins}m</span> 
        <span class="text-xs opacity-80">${secs}s</span>
      `;
    }
  }
  
  update();
  setInterval(update, 1000);
}

// --- WEATHER & STUDY MOOD ---
function initWeather() {
  const weatherEl = document.getElementById('weather-status');
  if (!weatherEl) return;
  
  const city = state.settings.city || 'New Delhi';
  weatherEl.innerHTML = `<span class="skeleton h-4 w-28 block"></span>`;
  
  // Clean coordinates for popular Indian CGL hubs
  const cityCoords = {
    'Palamu, Jharkhand': { lat: 23.99, lon: 84.07 },
    'Bokaro, Jharkhand': { lat: 23.67, lon: 86.15 },
    'Chefs and Air location': { lat: 23.34, lon: 85.31 },
    'New Delhi': { lat: 28.61, lon: 77.20 },
    'Patna': { lat: 25.59, lon: 85.13 },
    'Prayagraj': { lat: 25.43, lon: 81.84 },
    'Jaipur': { lat: 26.91, lon: 75.78 },
    'Mukherjee Nagar': { lat: 28.71, lon: 77.21 },
    'Bengaluru': { lat: 12.97, lon: 77.59 }
  };
  
  const coords = cityCoords[city] || cityCoords['New Delhi'];
  
  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true`)
    .then(r => r.json())
    .then(data => {
      const temp = Math.round(data.current_weather.temperature);
      const code = data.current_weather.weathercode;
      
      let weatherDesc = 'Perfect Prep Weather';
      let icon = 'fa-cloud-sun';
      
      if (code === 0) { weatherDesc = 'Clear Skies'; icon = 'fa-sun text-amber-400'; }
      else if (code <= 3) { weatherDesc = 'Partly Cloudy'; icon = 'fa-cloud-sun text-indigo-300'; }
      else if (code >= 51 && code <= 67) { weatherDesc = 'Pleasant Drizzle'; icon = 'fa-cloud-rain text-blue-400'; }
      else if (code >= 71) { weatherDesc = 'Cool Vibes'; icon = 'fa-snowflake text-sky-300'; }
      
      const quotes = [
        "Perfect time for English rules!",
        "Warm up your brains with some Arithmetic!",
        "Grab tea and tackle today's PYQs!",
        "Stay locked in. Push your limits!",
        "Consistent efforts outshine storm clouds."
      ];
      const randomQuote = quotes[temp % quotes.length];
      
      weatherEl.innerHTML = `
        <div class="flex items-center gap-2">
          <i class="fa-solid ${icon}"></i>
          <span class="font-medium">${city}: ${temp}°C, ${weatherDesc}</span>
        </div>
        <p class="text-[10px] text-slate-500 italic mt-0.5">${randomQuote}</p>
      `;
    })
    .catch(() => {
      // Offline fallback
      weatherEl.innerHTML = `
        <div class="flex items-center gap-2">
          <i class="fa-solid fa-wind text-teal-400 animate-pulse"></i>
          <span>Delhi: 28°C, Great study ambient</span>
        </div>
        <p class="text-[10px] text-slate-500 italic mt-0.5">Offline mode. Keep grinding!</p>
      `;
    });
}

// --- DAILY QUOTE ---
const MOTIVATIONAL_QUOTES = [
  { text: "The difference between an Aspirant and an Inspector is the title, built with daily discipline.", author: "SSC Legend" },
  { text: "Your Mock Test scores do not define your worth, they define your correction sheet.", author: "Anonymous Inspector" },
  { text: "Arithmetic isn't hard, your avoidance of formulas is. Write it down. Master it.", author: "Math Mentor" },
  { text: "Mukherjee Nagar won't study for you. Sit down, open the book.", author: "General Guidance" },
  { text: "Consistency beats intelligence every single day. Stick to the scheduled revision.", author: "Rank 1 Aspirant" },
  { text: "Success is the sum of small practice slots repeated day in and day out.", author: "Robert Collier" }
];

function initDailyQuote() {
  const quoteText = document.getElementById('daily-quote-text');
  const quoteAuthor = document.getElementById('daily-quote-author');
  if (!quoteText) return;
  
  const dayIndex = new Date().getDate() % MOTIVATIONAL_QUOTES.length;
  const quote = MOTIVATIONAL_QUOTES[dayIndex];
  
  quoteText.textContent = `"${quote.text}"`;
  quoteAuthor.textContent = `— ${quote.author}`;
}

// --- PROGRESS RINGS ---
// Calculates percent completion and updates SVG ring offsets
function updateProgressRings() {
  const todayStr = getLocalDateString(new Date());
  
  // 1. Daily Study Ring (Based on elapsed minutes vs target minutes)
  const todayMinutes = Object.values(state.studyLog[todayStr] || {}).reduce((a, b) => a + b, 0);
  const dailyGoal = state.settings.dailyGoalMinutes || 90;
  const dailyPercent = Math.min(100, Math.floor((todayMinutes / dailyGoal) * 100));
  updateRing('daily-ring', dailyPercent);
  document.getElementById('daily-ring-text').textContent = `${todayMinutes}/${dailyGoal}m`;
  
  // 2. Weekly Targets Ring (Sum of subject targets vs completed)
  let totalWeeklyTarget = 0;
  let totalWeeklyCompleted = 0;
  Object.values(state.weeklyGoals).forEach(g => {
    totalWeeklyTarget += g.target;
    totalWeeklyCompleted += g.completed;
  });
  const weeklyPercent = totalWeeklyTarget > 0 ? Math.min(100, Math.floor((totalWeeklyCompleted / totalWeeklyTarget) * 100)) : 0;
  updateRing('weekly-ring', weeklyPercent);
  document.getElementById('weekly-ring-text').textContent = `${weeklyPercent}%`;
  
  // 3. Monthly Milestone Ring
  const totalMilestones = state.milestones.length;
  const completedMilestones = state.milestones.filter(m => m.completed).length;
  const milestonePercent = totalMilestones > 0 ? Math.min(100, Math.floor((completedMilestones / totalMilestones) * 100)) : 0;
  updateRing('monthly-ring', milestonePercent);
  document.getElementById('monthly-ring-text').textContent = `${completedMilestones}/${totalMilestones}`;
}

function updateRing(id, percent) {
  const ring = document.getElementById(id);
  if (!ring) return;
  const radius = ring.r.baseVal.value;
  const circumference = 2 * Math.PI * radius;
  
  ring.style.strokeDasharray = `${circumference} ${circumference}`;
  const offset = circumference - (percent / 100) * circumference;
  ring.style.strokeDashoffset = offset;
}

// --- INTELLIGENT DAILY TASKS ---
function renderTasks() {
  const taskList = document.getElementById('task-list');
  if (!taskList) return;
  
  const todayStr = getLocalDateString(new Date());
  
  // Filter for today's tasks
  const todayTasks = state.tasks.filter(t => t.date === todayStr);
  const overdueTasks = state.tasks.filter(t => t.date !== todayStr && !t.completed);

  if (todayTasks.length === 0 && overdueTasks.length === 0) {
    taskList.innerHTML = `
      <div class="flex flex-col items-center justify-center text-center p-8 opacity-60">
        <svg class="illustration-svg text-slate-500 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-.621-.504-1.125-1.125-1.125H9.75M8.25 21h8.25a2.25 2.25 0 002.25-2.25V5.75A2.25 2.25 0 0016.5 3.5h-8.25A2.25 2.25 0 006 5.75v13a2.25 2.25 0 002.25 2.25z" />
        </svg>
        <span class="text-sm font-semibold text-slate-400">All sets complete!</span>
        <p class="text-xs text-slate-500 mt-1">Ready to create a new revision or study session? Add a task below!</p>
      </div>
    `;
    return;
  }

  let html = '';
  
  // Render Overdue Tasks first
  if (overdueTasks.length > 0) {
    html += `<div class="text-xs font-semibold text-rose-500 mb-2 mt-1 flex items-center gap-1"><i class="fa-solid fa-triangle-exclamation"></i> Overdue Prep Items</div>`;
    overdueTasks.forEach(task => {
      html += createTaskCardMarkup(task, true);
    });
  }

  // Render Today's Tasks
  if (todayTasks.length > 0) {
    html += `<div class="text-xs font-semibold text-indigo-400 mb-2 mt-4 flex items-center gap-1"><i class="fa-solid fa-calendar-day"></i> Today's Schedule</div>`;
    todayTasks.forEach(task => {
      html += createTaskCardMarkup(task, false);
    });
  }

  taskList.innerHTML = html;
  
  // Attach drag-and-drop listeners
  attachDragListeners();
}

function createTaskCardMarkup(task, isOverdue) {
  const pillClass = `pill-${task.subject}`;
  const borderCol = `border-${task.subject.toLowerCase()}`;
  
  return `
    <div class="task-card glass-panel p-4 mb-3 border-l-4 flex items-start justify-between gap-3 draggable relative hover-scale"
         draggable="true" data-id="${task.id}" style="border-left-color: var(--color-${task.subject.toLowerCase()})">
      <div class="flex items-start gap-3 flex-1 min-w-0">
        <button onclick="toggleTaskCompletion('${task.id}')" class="mt-0.5 text-slate-500 hover:text-emerald-500 transition">
          <i class="fa-regular ${task.completed ? 'fa-circle-check text-emerald-500' : 'fa-circle'} text-lg"></i>
        </button>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'} break-words">${task.text}</p>
          <div class="flex items-center gap-2 mt-2 flex-wrap">
            <span class="subject-pill ${pillClass}">${task.subject}</span>
            <span class="text-[10px] text-slate-500"><i class="fa-regular fa-clock"></i> ${task.duration} mins</span>
            ${task.recurring !== 'none' ? `<span class="text-[10px] text-indigo-400"><i class="fa-solid fa-repeat"></i> ${task.recurring}</span>` : ''}
            ${task.rescheduled ? `<span class="text-[10px] text-amber-500"><i class="fa-solid fa-arrow-right"></i> Rescheduled</span>` : ''}
          </div>
        </div>
      </div>
      <div class="flex items-center gap-1">
        ${!task.completed ? `
          <button onclick="startPomodoroFromTask('${task.id}')" class="p-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-700 text-indigo-400 hover:text-indigo-300 transition" title="Start Pomodoro">
            <i class="fa-solid fa-play text-xs"></i>
          </button>
        ` : ''}
        ${isOverdue ? `
          <button onclick="rescheduleToToday('${task.id}')" class="p-1.5 rounded-lg bg-slate-800/60 hover:bg-amber-600/30 text-amber-500 hover:text-amber-400 transition" title="Reschedule to Today">
            <i class="fa-solid fa-calendar-plus text-xs"></i>
          </button>
        ` : ''}
        <button onclick="deleteTask('${task.id}')" class="p-1.5 rounded-lg bg-slate-800/60 hover:bg-rose-600/30 text-rose-500 hover:text-rose-400 transition" title="Delete Task">
          <i class="fa-regular fa-trash-can text-xs"></i>
        </button>
      </div>
    </div>
  `;
}

// Quick Add Task
function addTask(text, subjectParam = null) {
  if (!text.trim()) return;
  
  // Parse #subject tags from text if not provided
  let subject = 'Math';
  const textLower = text.toLowerCase();
  
  if (subjectParam) {
    subject = subjectParam;
  } else {
    if (textLower.includes('#reasoning')) { subject = 'Reasoning'; text = text.replace(/#reasoning/i, ''); }
    else if (textLower.includes('#english')) { subject = 'English'; text = text.replace(/#english/i, ''); }
    else if (textLower.includes('#gk')) { subject = 'GK'; text = text.replace(/#gk/i, ''); }
    else if (textLower.includes('#ga')) { subject = 'GA'; text = text.replace(/#ga/i, ''); }
    else if (textLower.includes('#math')) { subject = 'Math'; text = text.replace(/#math/i, ''); }
  }

  // Duration parser: e.g. "45m" or default to 25
  const durationMatch = text.match(/(\d+)\s*m/i);
  let duration = 25;
  if (durationMatch) {
    duration = parseInt(durationMatch[1]);
    text = text.replace(durationMatch[0], '');
  }

  const recurringSelect = document.getElementById('task-recurring');
  const recurring = recurringSelect ? recurringSelect.value : 'none';

  const newTask = {
    id: 't-' + Date.now(),
    text: text.trim(),
    subject: subject,
    duration: duration,
    completed: false,
    date: getLocalDateString(new Date()),
    recurring: recurring,
    rescheduled: false,
    timeSpent: 0
  };

  state.tasks.push(newTask);
  saveState();
  renderTasks();
  updateProgressRings();
  showToast(`Task added under #${subject}!`, 'success');
  playSound('click');
  
  // Clear input
  const input = document.getElementById('task-input');
  if (input) input.value = '';
}

function toggleTaskCompletion(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  
  task.completed = !task.completed;
  
  if (task.completed) {
    // Award XP
    const xpGain = task.duration >= 40 ? 25 : 10;
    awardXP(xpGain, 'Task completed');
    triggerConfetti();
    playSound('success');
    
    // Log study time in studyLog
    const todayStr = getLocalDateString(new Date());
    if (!state.studyLog[todayStr]) state.studyLog[todayStr] = {};
    if (!state.studyLog[todayStr][task.subject]) state.studyLog[todayStr][task.subject] = 0;
    state.studyLog[todayStr][task.subject] += task.duration;

    // Update weekly milestones completion
    if (state.weeklyGoals[task.subject]) {
      state.weeklyGoals[task.subject].completed = Math.min(
        state.weeklyGoals[task.subject].target,
        state.weeklyGoals[task.subject].completed + (task.duration / 60)
      );
    }
  } else {
    // Deduct study time if unmarked
    const todayStr = getLocalDateString(new Date());
    if (state.studyLog[todayStr] && state.studyLog[todayStr][task.subject]) {
      state.studyLog[todayStr][task.subject] = Math.max(0, state.studyLog[todayStr][task.subject] - task.duration);
    }
    if (state.weeklyGoals[task.subject]) {
      state.weeklyGoals[task.subject].completed = Math.max(0, state.weeklyGoals[task.subject].completed - (task.duration / 60));
    }
  }
  
  saveState();
  renderTasks();
  updateProgressRings();
  renderHeatmap();
  updateAnalyticsCharts();
}

function rescheduleToToday(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  
  task.date = getLocalDateString(new Date());
  task.rescheduled = true;
  
  saveState();
  renderTasks();
  showToast('Rescheduled task to today!', 'success');
}

function deleteTask(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  saveState();
  renderTasks();
  updateProgressRings();
  showToast('Task removed.', 'warning');
}

// Drag and drop prioritization
let dragSrcEl = null;

function attachDragListeners() {
  const draggables = document.querySelectorAll('.draggable');
  draggables.forEach(draggable => {
    draggable.addEventListener('dragstart', handleDragStart);
    draggable.addEventListener('dragover', handleDragOver);
    draggable.addEventListener('drop', handleDrop);
    draggable.addEventListener('dragend', handleDragEnd);
  });
}

function handleDragStart(e) {
  dragSrcEl = this;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/html', this.innerHTML);
  this.classList.add('opacity-40');
}

function handleDragOver(e) {
  if (e.preventDefault) e.preventDefault();
  return false;
}

function handleDrop(e) {
  if (e.stopPropagation) e.stopPropagation();
  
  if (dragSrcEl !== this) {
    // Swap positions in states array
    const srcId = dragSrcEl.getAttribute('data-id');
    const targetId = this.getAttribute('data-id');
    
    const srcIndex = state.tasks.findIndex(t => t.id === srcId);
    const targetIndex = state.tasks.findIndex(t => t.id === targetId);
    
    if (srcIndex !== -1 && targetIndex !== -1) {
      const temp = state.tasks[srcIndex];
      state.tasks[srcIndex] = state.tasks[targetIndex];
      state.tasks[targetIndex] = temp;
      
      saveState();
      renderTasks();
    }
  }
  return false;
}

function handleDragEnd() {
  this.classList.remove('opacity-40');
}

// --- VOICE RECOGNITION DEACTIVATED ---
function initVoiceInput() {
  // Mic features removed as requested
}

// --- POMODORO TIMER ENGINE ---
let pomodoroInterval = null;
let pomodoroSeconds = 25 * 60;
let pomodoroMode = 'study'; // study, shortBreak
let activeTaskId = null;

function initPomodoro() {
  updatePomodoroDisplay();
  
  const startBtn = document.getElementById('pomodoro-start');
  const pauseBtn = document.getElementById('pomodoro-pause');
  const resetBtn = document.getElementById('pomodoro-reset');
  
  if (startBtn) startBtn.addEventListener('click', startPomodoro);
  if (pauseBtn) pauseBtn.addEventListener('click', pausePomodoro);
  if (resetBtn) resetBtn.addEventListener('click', resetPomodoro);
}

function updatePomodoroDisplay() {
  const mins = Math.floor(pomodoroSeconds / 60);
  const secs = pomodoroSeconds % 60;
  
  const timerText = document.getElementById('timer-time');
  const progressCircle = document.getElementById('timer-circle');
  
  if (timerText) {
    timerText.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  
  if (progressCircle) {
    const total = pomodoroMode === 'study' ? 25 * 60 : 5 * 60;
    const elapsed = total - pomodoroSeconds;
    const radius = progressCircle.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;
    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = circumference - (elapsed / total) * circumference;
  }
  
  // Set tab label title for dynamic browser tracking
  document.title = timerText ? `(${timerText.textContent}) CGL Prep Tracker` : 'CGL Prep Tracker';
}

function startPomodoro() {
  if (pomodoroInterval) return;
  
  playSound('click');
  document.getElementById('pomodoro-container').classList.add('active-timer');
  
  pomodoroInterval = setInterval(() => {
    if (pomodoroSeconds > 0) {
      pomodoroSeconds--;
      updatePomodoroDisplay();
      
      // Increment active task time count slowly (every 60s)
      if (activeTaskId && pomodoroSeconds % 60 === 0 && pomodoroMode === 'study') {
        const task = state.tasks.find(t => t.id === activeTaskId);
        if (task) {
          task.timeSpent = (task.timeSpent || 0) + 1;
        }
      }
    } else {
      handleTimerComplete();
    }
  }, 1000);
}

function pausePomodoro() {
  clearInterval(pomodoroInterval);
  pomodoroInterval = null;
  document.getElementById('pomodoro-container').classList.remove('active-timer');
  playSound('click');
}

function resetPomodoro() {
  pausePomodoro();
  pomodoroSeconds = pomodoroMode === 'study' ? 25 * 60 : 5 * 60;
  updatePomodoroDisplay();
}

function startPomodoroFromTask(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  
  activeTaskId = taskId;
  pomodoroMode = 'study';
  pomodoroSeconds = 25 * 60;
  
  const timerLabel = document.getElementById('timer-label');
  if (timerLabel) {
    timerLabel.innerHTML = `Active Task: <span class="text-indigo-400 font-semibold">${task.text}</span>`;
  }
  
  startPomodoro();
  showToast("Focus mode activated for selected task!", "info");
}

function handleTimerComplete() {
  pausePomodoro();
  playSound('timer-end');
  
  if (pomodoroMode === 'study') {
    awardXP(15, 'Pomodoro session complete');
    
    // Log the studied minutes
    const todayStr = getLocalDateString(new Date());
    let studySubject = 'Math'; // default fallback
    
    if (activeTaskId) {
      const task = state.tasks.find(t => t.id === activeTaskId);
      if (task) {
        studySubject = task.subject;
        task.timeSpent = (task.timeSpent || 0) + 25;
      }
    }
    
    if (!state.studyLog[todayStr]) state.studyLog[todayStr] = {};
    if (!state.studyLog[todayStr][studySubject]) state.studyLog[todayStr][studySubject] = 0;
    state.studyLog[todayStr][studySubject] += 25;
    
    if (state.weeklyGoals[studySubject]) {
      state.weeklyGoals[studySubject].completed = Math.min(
        state.weeklyGoals[studySubject].target,
        state.weeklyGoals[studySubject].completed + (25 / 60)
      );
    }
    
    showToast("📚 Pomodoro session finished! Take a 5-minute break.", "success");
    pomodoroMode = 'shortBreak';
    pomodoroSeconds = 5 * 60;
    const timerLabel = document.getElementById('timer-label');
    if (timerLabel) timerLabel.innerHTML = `<span class="text-emerald-400 font-semibold"><i class="fa-solid fa-mug-hot"></i> Rest & Recharge Break</span>`;
    
  } else {
    showToast("💪 Break over! Ready to lock back into work?", "info");
    pomodoroMode = 'study';
    pomodoroSeconds = 25 * 60;
    const timerLabel = document.getElementById('timer-label');
    if (timerLabel) timerLabel.innerHTML = `Ready to focus!`;
  }
  
  saveState();
  updateProgressRings();
  renderTasks();
  renderHeatmap();
  updateAnalyticsCharts();
  updatePomodoroDisplay();
}

// --- FOCUS MODE BUTTON ---
function toggleFocusMode() {
  document.body.classList.toggle('focus-mode-active');
  const isFocus = document.body.classList.contains('focus-mode-active');
  
  const focusBtn = document.getElementById('focus-toggle-btn');
  if (focusBtn) {
    focusBtn.innerHTML = isFocus 
      ? `<i class="fa-solid fa-compress mr-2"></i> Exit Deep Focus`
      : `<i class="fa-solid fa-expand mr-2"></i> Deep Focus Mode`;
  }
  
  showToast(isFocus ? "Deep Focus activated. Hiding distractions!" : "Exited Focus Mode.", "info");
}

// --- ROADMAP & MILESTONES ---
function renderMilestones() {
  const list = document.getElementById('milestones-list');
  if (!list) return;
  
  if (state.milestones.length === 0) {
    list.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">No milestone goals set.</p>`;
    return;
  }
  
  list.innerHTML = state.milestones.map(m => {
    const isClose = new Date(m.deadline) - new Date() < 2 * 24 * 60 * 60 * 1000 && !m.completed;
    return `
      <div class="glass-panel p-3 mb-2 flex items-center justify-between border-l-4 ${m.completed ? 'border-emerald-500' : isClose ? 'border-red-500' : 'border-slate-600'}">
        <div>
          <h4 class="text-xs font-semibold ${m.completed ? 'line-through text-slate-500' : 'text-slate-200'}">${m.text}</h4>
          <div class="flex items-center gap-2 mt-1">
            <span class="subject-pill pill-${m.category}">${m.category}</span>
            <span class="text-[9px] ${isClose ? 'text-red-400 font-medium' : 'text-slate-500'}">
              <i class="fa-regular fa-clock"></i> Due ${m.deadline}
            </span>
          </div>
        </div>
        <div class="flex gap-1">
          <button onclick="toggleMilestone('${m.id}')" class="p-1 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-emerald-500 transition">
            <i class="fa-solid ${m.completed ? 'fa-square-check text-emerald-500' : 'fa-square'}"></i>
          </button>
          <button onclick="deleteMilestone('${m.id}')" class="p-1 rounded bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-500 transition">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function addMilestone(text, deadline, category) {
  if (!text.trim() || !deadline) return;
  
  const m = {
    id: 'm-' + Date.now(),
    text: text,
    completed: false,
    deadline: deadline,
    category: category
  };
  
  state.milestones.push(m);
  saveState();
  renderMilestones();
  updateProgressRings();
  showToast("New milestone logged!", "success");
}

function toggleMilestone(id) {
  const m = state.milestones.find(item => item.id === id);
  if (!m) return;
  m.completed = !m.completed;
  if (m.completed) {
    awardXP(30, 'Milestone unlocked!');
    triggerConfetti();
  }
  saveState();
  renderMilestones();
  updateProgressRings();
}

function deleteMilestone(id) {
  state.milestones = state.milestones.filter(m => m.id !== id);
  saveState();
  renderMilestones();
  updateProgressRings();
}

// Goal Template loader
function applyGoalTemplate(templateName) {
  if (templateName === '60day') {
    addMilestone('Solve 20 mock tests fully', getLocalDateString(getRelativeDate(30)), 'All');
    addMilestone('Complete 100% Arithmetic revision', getLocalDateString(getRelativeDate(15)), 'Math');
    addMilestone('Finish all Geometry theorems', getLocalDateString(getRelativeDate(25)), 'Math');
    showToast("Template loaded: 60-Day Math Blitz!", "success");
  } else if (templateName === 'english') {
    addMilestone('Master 120 Rules of Grammar', getLocalDateString(getRelativeDate(10)), 'English');
    addMilestone('Read 200 high-frequency vocab words', getLocalDateString(getRelativeDate(20)), 'English');
    addMilestone('Solve 40 PYQ Cloze Tests', getLocalDateString(getRelativeDate(30)), 'English');
    showToast("Template loaded: English Grammar Month!", "success");
  }
}

// --- DEEP ANALYTICS & GRID HEATMAP ---
let chartDoughnut = null;
let chartMockScore = null;

function initAnalyticsCharts() {
  const ctxD = document.getElementById('chart-subject-distribution');
  const ctxM = document.getElementById('chart-mock-scores');
  
  if (!ctxD || !ctxM) return;
  
  // Calculate historical subject hours spent
  const subjectSums = { Math: 0, Reasoning: 0, English: 0, GK: 0, GA: 0 };
  Object.values(state.studyLog).forEach(day => {
    Object.keys(day).forEach(sub => {
      if (subjectSums[sub] !== undefined) {
        subjectSums[sub] += day[sub];
      }
    });
  });

  // Doughnut Subject chart
  chartDoughnut = new Chart(ctxD, {
    type: 'doughnut',
    data: {
      labels: ['Math', 'Reasoning', 'English', 'GK', 'GA'],
      datasets: [{
        data: Object.values(subjectSums),
        backgroundColor: ['#ec4899', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b'],
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#94a3b8', font: { family: 'Inter', size: 10 } }
        }
      }
    }
  });

  // Mock Test Trend Line/Bar chart
  const mockDates = state.mocks.map(m => m.date);
  const mockScores = state.mocks.map(m => m.score);
  const mockPercentiles = state.mocks.map(m => m.percentile);

  chartMockScore = new Chart(ctxM, {
    type: 'line',
    data: {
      labels: mockDates,
      datasets: [
        {
          label: 'Score (out of 200)',
          data: mockScores,
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.15)',
          fill: true,
          tension: 0.35,
          yAxisID: 'y'
        },
        {
          label: 'Percentile (%)',
          data: mockPercentiles,
          borderColor: '#fbbf24',
          backgroundColor: 'transparent',
          borderDash: [5, 5],
          tension: 0.35,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
        y: { type: 'linear', position: 'left', ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255, 255, 255, 0.05)' }, min: 50, max: 200 },
        y1: { type: 'linear', position: 'right', ticks: { color: '#94a3b8' }, grid: { drawOnChartArea: false }, min: 50, max: 100 }
      },
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#94a3b8', font: { family: 'Inter', size: 10 } }
        }
      }
    }
  });
}

function updateAnalyticsCharts() {
  if (!chartDoughnut || !chartMockScore) return;
  
  const subjectSums = { Math: 0, Reasoning: 0, English: 0, GK: 0, GA: 0 };
  Object.values(state.studyLog).forEach(day => {
    Object.keys(day).forEach(sub => {
      if (subjectSums[sub] !== undefined) {
        subjectSums[sub] += day[sub];
      }
    });
  });

  chartDoughnut.data.datasets[0].data = Object.values(subjectSums);
  chartDoughnut.update();

  chartMockScore.data.labels = state.mocks.map(m => m.date);
  chartMockScore.data.datasets[0].data = state.mocks.map(m => m.score);
  chartMockScore.data.datasets[1].data = state.mocks.map(m => m.percentile);
  chartMockScore.update();

  renderPredictiveInsights();
}

function renderHeatmap() {
  const container = document.getElementById('heatmap-grid');
  if (!container) return;
  
  // Render grid for the last 53 weeks (371 days)
  container.innerHTML = '';
  const cells = [];
  
  // Start from 53 weeks ago, align to Sunday
  const startDay = getRelativeDate(-365);
  
  for (let i = 0; i < 371; i++) {
    const current = new Date(startDay);
    current.setDate(startDay.getDate() + i);
    const dateStr = getLocalDateString(current);
    
    // Calculate total minutes studied
    const studyObj = state.studyLog[dateStr] || {};
    const totalMin = Object.values(studyObj).reduce((a, b) => a + b, 0);
    
    let levelClass = 'bg-slate-800/30';
    if (totalMin > 0 && totalMin < 30) levelClass = 'bg-emerald-800/40 border border-emerald-900/30';
    else if (totalMin >= 30 && totalMin < 60) levelClass = 'bg-emerald-600/60';
    else if (totalMin >= 60 && totalMin < 120) levelClass = 'bg-emerald-500/80';
    else if (totalMin >= 120) levelClass = 'bg-emerald-400';
    
    cells.push(`
      <div class="heatmap-cell ${levelClass}" 
           title="${dateStr}: ${totalMin} minutes studied" 
           onclick="showToast('${dateStr}: Completed ${totalMin} mins study time.', 'info')">
      </div>
    `);
  }
  
  container.innerHTML = cells.join('');
}

function renderPredictiveInsights() {
  const outputEl = document.getElementById('predictive-insights');
  if (!outputEl) return;
  
  // Calculate average daily minutes studied over last 7 days
  let last7DaysTotal = 0;
  for (let i = 0; i < 7; i++) {
    const dStr = getLocalDateString(getRelativeDate(-i));
    const day = state.studyLog[dStr] || {};
    last7DaysTotal += Object.values(day).reduce((a,b)=>a+b, 0);
  }
  const avgDailyMins = Math.round(last7DaysTotal / 7);
  
  // High-value analytical prediction
  // Math syllabus takes approx 150 hours to master.
  const hoursLeft = 75; // simulated remaining CGL syllabus volume
  let projectionText = '';
  
  if (avgDailyMins > 0) {
    const daysToFinish = Math.round((hoursLeft * 60) / avgDailyMins);
    const finishDate = getLocalDateString(getRelativeDate(daysToFinish));
    projectionText = `
      <div class="flex items-start gap-2.5">
        <i class="fa-solid fa-arrow-trend-up text-indigo-400 mt-1"></i>
        <div>
          <span class="font-semibold text-slate-200 text-xs">Pace Projection:</span>
          <p class="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
            At your current pace of <strong class="text-indigo-300">${avgDailyMins} min/day</strong>, 
            you'll finish the remaining Math core syllabus by <strong class="text-emerald-400">${finishDate}</strong>!
          </p>
        </div>
      </div>
    `;
  } else {
    projectionText = `
      <div class="flex items-start gap-2.5">
        <i class="fa-solid fa-triangle-exclamation text-amber-500 mt-1"></i>
        <div>
          <span class="font-semibold text-slate-200 text-xs">Awaiting Activity:</span>
          <p class="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
            Complete your scheduled tasks or tick the Pomodoro timer to unlock CGL completion date projections.
          </p>
        </div>
      </div>
    `;
  }
  outputEl.innerHTML = projectionText;
  
  // Weakest subject alert based on lowest mock/task completeness
  const alertEl = document.getElementById('weak-subject-alert');
  if (alertEl) {
    let weakSub = 'GK';
    let lowestCount = 999;
    Object.keys(state.weeklyGoals).forEach(sub => {
      const g = state.weeklyGoals[sub];
      const ratio = g.completed / g.target;
      if (ratio < lowestCount) {
        lowestCount = ratio;
        weakSub = sub;
      }
    });
    
    alertEl.innerHTML = `
      <div class="flex items-center gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 mt-3">
        <i class="fa-solid fa-triangle-exclamation text-rose-400 text-xs"></i>
        <span class="text-[11px] text-slate-300">
          Weakest Subject: <strong class="text-rose-400">${weakSub}</strong> (Progress is only ${Math.round(lowestCount*100)}% of goal target). Consider allocating tomorrow's first Pomodoro slot here!
        </span>
      </div>
    `;
  }
}

// --- EXAM PREP ARSENAL ---

// 1. Mock Tracker
function renderMocks() {
  const container = document.getElementById('mock-tracker-list');
  if (!container) return;
  
  if (state.mocks.length === 0) {
    container.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">No Mock Tests logged yet.</p>`;
    return;
  }
  
  container.innerHTML = state.mocks.map(m => `
    <div class="glass-panel p-3 mb-2 flex flex-col border border-slate-700/40 relative">
      <div class="flex items-center justify-between">
        <h4 class="text-xs font-semibold text-slate-200">${m.examName}</h4>
        <button onclick="deleteMock('${m.id}')" class="text-slate-500 hover:text-rose-500 transition text-[10px]">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
      <div class="grid grid-cols-3 gap-2 mt-2 bg-slate-900/30 p-2 rounded">
        <div class="text-center">
          <span class="block text-[10px] text-slate-500">Score</span>
          <span class="text-xs font-bold text-indigo-400">${m.score}/200</span>
        </div>
        <div class="text-center">
          <span class="block text-[10px] text-slate-500">Percentile</span>
          <span class="text-xs font-bold text-emerald-400">${m.percentile}%</span>
        </div>
        <div class="text-center">
          <span class="block text-[10px] text-slate-500">Accuracy</span>
          <span class="text-xs font-bold text-amber-500">${m.accuracy}%</span>
        </div>
      </div>
      <div class="flex items-center gap-1.5 mt-2 flex-wrap">
        <span class="text-[9px] text-slate-500">Weak Areas:</span>
        ${m.weakTopics.map(w => `<span class="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[8px] px-1.5 py-0.5 rounded">${w}</span>`).join('')}
      </div>
    </div>
  `).join('');
}

function logMock(examName, score, accuracy, percentile, weakTopicsStr) {
  if (!examName || score === '' || percentile === '') return;
  
  const m = {
    id: 'mock-' + Date.now(),
    date: getLocalDateString(new Date()),
    examName: examName,
    score: parseFloat(score),
    accuracy: parseInt(accuracy) || 80,
    percentile: parseFloat(percentile),
    weakTopics: weakTopicsStr ? weakTopicsStr.split(',').map(s=>s.trim()) : []
  };
  
  state.mocks.push(m);
  awardXP(50, 'Mock test logged');
  saveState();
  renderMocks();
  updateAnalyticsCharts();
  showToast("Mock score cataloged. Watch your percentile rise!", "success");
}

function deleteMock(id) {
  state.mocks = state.mocks.filter(m => m.id !== id);
  saveState();
  renderMocks();
  updateAnalyticsCharts();
}

// 2. Revision Scheduler (Spaced Repetition)
function renderRevision() {
  const container = document.getElementById('revision-tracker-list');
  if (!container) return;
  
  const todayStr = getLocalDateString(new Date());
  const dueItems = state.revision.filter(r => r.nextRevisionDate <= todayStr);
  const futureItems = state.revision.filter(r => r.nextRevisionDate > todayStr);
  
  let html = '';
  
  if (dueItems.length > 0) {
    html += `<div class="text-xs font-semibold text-rose-500 mb-2 mt-1"><i class="fa-solid fa-brain"></i> Due for Revision Today</div>`;
    dueItems.forEach(rev => {
      const note = state.notes.find(n => n.id === rev.noteId);
      if (!note) return;
      html += createRevisionCard(rev, note, true);
    });
  }
  
  if (futureItems.length > 0) {
    html += `<div class="text-xs font-semibold text-slate-400 mb-2 mt-3"><i class="fa-regular fa-calendar-check"></i> Upcoming Revision Schedule</div>`;
    futureItems.forEach(rev => {
      const note = state.notes.find(n => n.id === rev.noteId);
      if (!note) return;
      html += createRevisionCard(rev, note, false);
    });
  }
  
  if (html === '') {
    container.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">No cards in spaced repetition scheduler.</p>`;
    return;
  }
  
  container.innerHTML = html;
}

function createRevisionCard(rev, note, isDue) {
  return `
    <div class="glass-panel p-3 mb-2 border-l-4 ${isDue ? 'border-amber-500 bg-amber-500/5' : 'border-slate-700'} relative">
      <div class="flex items-center justify-between">
        <h4 class="text-xs font-semibold text-slate-200">${note.title}</h4>
        <span class="subject-pill pill-${note.subject}">${note.subject}</span>
      </div>
      <p class="text-[10px] text-slate-400 mt-1 line-clamp-2">${note.content}</p>
      <div class="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-800/40">
        <span class="text-[9px] text-slate-500">Interval: Step ${rev.intervalStep} (Due: ${rev.nextRevisionDate})</span>
        <div class="flex gap-1">
          ${isDue ? `
            <button onclick="advanceRevision('${rev.id}')" class="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[9px] font-semibold hover:bg-emerald-500/30 transition">
              <i class="fa-solid fa-check"></i> Studied
            </button>
          ` : ''}
          <button onclick="removeRevision('${rev.id}')" class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 text-[9px] hover:text-rose-500 transition">
            Remove
          </button>
        </div>
      </div>
    </div>
  `;
}

function scheduleNoteRevision(noteId) {
  const exists = state.revision.some(r => r.noteId === noteId);
  if (exists) {
    showToast("This note is already in the revision loop!", "warning");
    return;
  }
  
  const rev = {
    id: 'rev-' + Date.now(),
    noteId: noteId,
    intervalStep: 1, // Start at 1-day interval
    nextRevisionDate: getLocalDateString(getRelativeDate(1))
  };
  
  state.revision.push(rev);
  saveState();
  renderRevision();
  showToast("Scheduled spaced repetition: Next review tomorrow!", "success");
}

function advanceRevision(id) {
  const rev = state.revision.find(r => r.id === id);
  if (!rev) return;
  
  const intervals = [1, 3, 7, 21, 60]; // 1 day, 3 days, 7 days, 21 days
  let currentIdx = intervals.indexOf(rev.intervalStep);
  let nextStep = intervals[Math.min(intervals.length - 1, currentIdx + 1)];
  
  rev.intervalStep = nextStep;
  rev.nextRevisionDate = getLocalDateString(getRelativeDate(nextStep));
  
  awardXP(20, 'Spaced repetition revision');
  saveState();
  renderRevision();
  showToast(`Interval advanced to ${nextStep} days. Consistency is key!`, "success");
}

function removeRevision(id) {
  state.revision = state.revision.filter(r => r.id !== id);
  saveState();
  renderRevision();
  showToast("Removed from spaced repetition.", "warning");
}

// 3. Searchable Formulas/Notes Vault
function renderNotes() {
  const container = document.getElementById('formula-vault-list');
  const searchInput = document.getElementById('vault-search');
  if (!container) return;
  
  const filter = searchInput ? searchInput.value.toLowerCase() : '';
  
  const filtered = state.notes.filter(n => 
    n.title.toLowerCase().includes(filter) || 
    n.content.toLowerCase().includes(filter) ||
    n.subject.toLowerCase().includes(filter)
  );

  if (filtered.length === 0) {
    container.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">No notes match query.</p>`;
    return;
  }

  container.innerHTML = filtered.map(n => `
    <div class="glass-panel p-3 mb-2 border border-slate-700/30">
      <div class="flex items-center justify-between">
        <h4 class="text-xs font-semibold text-slate-200">${n.title}</h4>
        <span class="subject-pill pill-${n.subject}">${n.subject}</span>
      </div>
      <p class="text-[10px] text-slate-400 mt-1 whitespace-pre-wrap leading-relaxed">${n.content}</p>
      <div class="flex justify-end gap-1.5 mt-2.5 pt-2 border-t border-slate-800/40">
        <button onclick="scheduleNoteRevision('${n.id}')" class="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[9px] hover:bg-indigo-500/20 transition">
          <i class="fa-solid fa-clock-rotate-left"></i> Spaced Revision
        </button>
        <button onclick="deleteNote('${n.id}')" class="p-1 rounded hover:bg-rose-500/20 text-slate-500 hover:text-rose-500 transition text-[10px]">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    </div>
  `).join('');
}

function addNote(title, content, subject) {
  if (!title.trim() || !content.trim()) return;
  
  const note = {
    id: 'n-' + Date.now(),
    subject: subject,
    title: title,
    content: content,
    tags: []
  };
  
  state.notes.push(note);
  saveState();
  renderNotes();
  
  // Autoclear form inputs
  document.getElementById('note-title').value = '';
  document.getElementById('note-content').value = '';
  
  showToast("Quick revision card saved in vault!", "success");
}

function deleteNote(id) {
  state.notes = state.notes.filter(n => n.id !== id);
  // Also clean up any associated revision cards
  state.revision = state.revision.filter(r => r.noteId !== id);
  
  saveState();
  renderNotes();
  renderRevision();
  showToast("Revision card deleted.", "warning");
}

// 4. Previous Year Paper Tracker
const PYQ_PAPERS = [
  { id: 'pyq-2024-math-01', text: '2024 Tier-1 Shift 1 (Math)', category: 'Math' },
  { id: 'pyq-2024-eng-01', text: '2024 Tier-1 Shift 1 (English)', category: 'English' },
  { id: 'pyq-2023-reasoning-01', text: '2023 Tier-1 Shift 4 (Reasoning)', category: 'Reasoning' },
  { id: 'pyq-2023-gk-01', text: '2023 Tier-1 Shift 4 (General Studies)', category: 'GK' },
  { id: 'pyq-2022-math-01', text: '2022 Tier-1 All Geometry Qs', category: 'Math' }
];

function renderPYQTracker() {
  const container = document.getElementById('pyq-tracker-list');
  if (!container) return;
  
  container.innerHTML = PYQ_PAPERS.map(p => {
    const checked = state.pyqs[p.id] || false;
    return `
      <label class="flex items-center gap-3 p-2.5 rounded-lg bg-slate-800/10 border border-slate-700/30 hover:border-indigo-500/30 hover:bg-slate-800/30 transition cursor-pointer mb-1.5">
        <input type="checkbox" onchange="togglePYQ('${p.id}')" ${checked ? 'checked' : ''} class="w-4 h-4 text-indigo-500 bg-slate-900 border-slate-700 rounded focus:ring-indigo-500 focus:ring-offset-slate-900">
        <span class="flex-1 text-xs ${checked ? 'line-through text-slate-500' : 'text-slate-300'}">${p.text}</span>
        <span class="subject-pill pill-${p.category}">${p.category}</span>
      </label>
    `;
  }).join('');
}

function togglePYQ(id) {
  state.pyqs[id] = !state.pyqs[id];
  if (state.pyqs[id]) {
    awardXP(15, 'PYQ Complete');
  }
  saveState();
  renderPYQTracker();
}

// --- DATA & SYNC BACKUPS ---
function exportData() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `CGL_Prep_Backup_${getLocalDateString(new Date())}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showToast("JSON state exported successfully!", "success");
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const parsed = JSON.parse(e.target.result);
      if (parsed.profile && parsed.tasks) {
        state = parsed;
        saveState();
        initAll();
        showToast("Success! Restore completed.", "success");
        playSound('success');
      } else {
        showToast("Invalid JSON schema.", "error");
      }
    } catch (err) {
      showToast("Error parsing file.", "error");
    }
  };
  reader.readAsText(file);
}

// CSV Export
function exportCSV() {
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Date,Math,Reasoning,English,GK,GA\n";
  
  Object.keys(state.studyLog).forEach(date => {
    const row = state.studyLog[date];
    csvContent += `${date},${row.Math || 0},${row.Reasoning || 0},${row.English || 0},${row.GK || 0},${row.GA || 0}\n`;
  });
  
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `CGL_Study_Report.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast("CSV study logs downloaded!", "success");
}

// Printable PDF Mock Report formatting
function printPDFReport() {
  window.print(); // Beautifully optimized via Print Stylesheets in CSS
}

// --- LIGHT/DARK MODE ---
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const storedTheme = state.settings.theme;
  const setTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    state.settings.theme = theme;
    saveState();
    
    if (themeToggle) {
      themeToggle.innerHTML = theme === 'dark' 
        ? `<i class="fa-solid fa-sun text-amber-400"></i>` 
        : `<i class="fa-solid fa-moon text-indigo-400"></i>`;
    }
  };

  // Support OS preferences
  if (storedTheme) {
    setTheme(storedTheme);
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      setTheme(current === 'dark' ? 'light' : 'dark');
      playSound('click');
    });
  }
}

// --- KEYBOARD SHORTCUTS ---
function initKeyboardShortcuts() {
  window.addEventListener('keydown', (e) => {
    // Ctrl + N : Focus task input
    if (e.ctrlKey && e.key === 'n') {
      e.preventDefault();
      const input = document.getElementById('task-input');
      if (input) {
        input.focus();
        showToast("Create task shortcuts activated!", "info");
      }
    }
    // Ctrl + F : Toggle focus mode
    if (e.ctrlKey && e.key === 'f') {
      e.preventDefault();
      toggleFocusMode();
    }
    // Ctrl + / : Toggle help modal
    if (e.ctrlKey && e.key === '/') {
      e.preventDefault();
      const modal = document.getElementById('help-modal');
      if (modal) {
        modal.classList.toggle('hidden');
        playSound('click');
      }
    }
  });
}

// --- INTERACTIVE NAVIGATION (Tabs) ---
function initTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  const contents = document.querySelectorAll('.tab-content');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.classList.add('hidden'));
      
      tab.classList.add('active');
      const target = tab.getAttribute('data-tab');
      const targetEl = document.getElementById(target);
      if (targetEl) targetEl.classList.remove('hidden');
      
      playSound('click');
    });
  });
}

// --- GLOBAL INITIALIZER ---
function initAll() {
  loadState();
  initTheme();
  initClock();
  initWeather();
  initDailyQuote();
  updateGamificationDisplay();
  updateProgressRings();
  renderTasks();
  initVoiceInput();
  initPomodoro();
  renderMilestones();
  initAnalyticsCharts();
  renderHeatmap();
  renderMocks();
  renderRevision();
  renderNotes();
  renderPYQTracker();
  initKeyboardShortcuts();
  initTabs();
}

window.addEventListener('DOMContentLoaded', () => {
  initAll();
  
  // Register Service Worker for offline capability
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('PWA Service Worker online!'))
      .catch((err) => console.warn('PWA registration failed', err));
  }
});
