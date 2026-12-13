const STORAGE_KEY = 'pocketPalAccounts';
const SESSION_KEY = 'pocketPalCurrentUser';
const $ = (selector) => document.querySelector(selector);
const moneyModal = $('#money-modal');
const withdrawModal = $('#withdraw-modal');
const goalModal = $('#goal-modal');
const accountModal = $('#account-modal');
const decayModal = $('#decay-modal');
let accountMode = 'signup';
let currentUser = localStorage.getItem(SESSION_KEY) || '';
let state = null;

const starterState = () => ({ saved: 32, goal: 80, goalName: 'Cozy corner', comfort: 3, lastSaveAt: null, savedDates: [], activities: [] });
const todayKey = (date = new Date()) => { const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000); return local.toISOString().slice(0, 10); };
const formatMoney = (number) => '$' + Number(number).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const formatDate = (date) => date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
function readAccounts() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; } }
function writeAccounts(accounts) { localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts)); }
function saveState() { if (!currentUser || !state) return; const accounts = readAccounts(); accounts[currentUser] = state; writeAccounts(accounts); localStorage.setItem(SESSION_KEY, currentUser); }
function loadState() { const accounts = readAccounts(); state = accounts[currentUser] || starterState(); state.savedDates ||= []; state.activities ||= []; state.comfort ??= 3; }
function openModal(modal) { modal.hidden = false; document.body.style.overflow = 'hidden'; const firstInput = modal.querySelector('input:not([hidden])'); if (firstInput) setTimeout(() => firstInput.focus(), 50); }
function closeModal(modal) { modal.hidden = true; document.body.style.overflow = ''; }
function showToast(message) { const toast = document.createElement('div'); toast.className = 'toast'; toast.textContent = message; document.body.appendChild(toast); setTimeout(() => toast.remove(), 2800); }
function requireAccount() { if (currentUser) return true; openModal(accountModal); showToast('Make an account to save your game ✦'); return false; }

function setAccountMode(mode) {
  accountMode = mode;
  $('#account-title').textContent = mode === 'signup' ? 'Make an account' : 'Welcome back';
  $('#account-submit').textContent = mode === 'signup' ? 'Create account ✦' : 'Log in ✦';
  $('#account-pin').setAttribute('autocomplete', mode === 'signup' ? 'new-password' : 'current-password');
  document.querySelectorAll('.account-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.accountMode === mode));
}
function updateAccountUI() {
  const name = currentUser || 'Little saver';
  const initial = name.charAt(0).toUpperCase() || '?';
  $('#greeting-name').textContent = name;
  $('#sidebar-name').textContent = currentUser || 'Guest saver';
  $('#sidebar-status').textContent = currentUser ? 'Habitat keeper' : 'Create an account';
  $('#sidebar-avatar').textContent = initial;
  $('#top-avatar').textContent = initial;
  $('#logout-button').hidden = !currentUser;
  if (!currentUser) setAccountMode('signup');
}
function addActivity(kind, title, amount) { state.activities.unshift({ kind, title, amount, at: Date.now() }); state.activities = state.activities.slice(0, 8); }
function renderActivity() {
  const list = $('#activity-list');
  if (!state.activities.length) { list.innerHTML = '<p class="empty-activity">Your next little win will show up here.</p>'; return; }
  list.innerHTML = state.activities.map(item => `<div class="activity-row"><span class="activity-icon ${item.kind === 'withdraw' ? 'heart' : item.kind === 'decay' ? 'leaf' : 'coin'}">${item.kind === 'withdraw' ? '−' : item.kind === 'decay' ? '⌁' : '✦'}</span><div><b>${item.title}</b><small>${new Date(item.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</small></div><strong class="${item.kind !== 'save' ? 'soft' : ''}">${item.kind === 'save' ? '+' : item.kind === 'withdraw' ? '−' : ''}${item.amount ? formatMoney(item.amount) : '✦'}</strong></div>`).join('');
}
function calculateStreak() {
  const dates = new Set(state.savedDates); let cursor = new Date(); let streak = 0;
  while (dates.has(todayKey(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }
  return streak;
}
function renderWeek() {
  const dates = new Set(state.savedDates); const now = new Date(); const days = [];
  for (let offset = 6; offset >= 0; offset--) { const day = new Date(now); day.setHours(12, 0, 0, 0); day.setDate(now.getDate() - offset); const key = todayKey(day); days.push(`<span class="${dates.has(key) ? 'done' : ''} ${offset === 0 ? 'today' : ''}" title="${key}">${day.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1)}</span>`); }
  $('#week-days').innerHTML = days.join('');
}
function updateHabitat() {
  const percent = Math.min(100, Math.round((state.saved / state.goal) * 100));
  $('#saved-amount').textContent = formatMoney(state.saved); $('#goal-amount').textContent = formatMoney(state.goal); $('#progress-percent').textContent = percent + '% saved'; $('#remaining-amount').textContent = state.saved >= state.goal ? 'Goal reached!' : formatMoney(state.goal - state.saved) + ' to go'; $('#progress-fill').style.width = percent + '%';
  const unlockPercent = Math.min(100, Math.round((state.saved / 50) * 100)); $('#unlock-progress').style.width = unlockPercent + '%'; $('#unlock-pct').textContent = unlockPercent + '%'; $('#next-unlock').textContent = state.saved >= 80 ? 'Moonlight rug' : state.saved >= 50 ? 'Cozy reading nook' : 'Sunny window'; $('#level-badge').textContent = state.saved >= 80 ? 'LEVEL 3' : 'LEVEL 2';
  $('#habitat-preview').classList.toggle('habitat-sleepy', state.comfort < 3); $('#habitat-preview').classList.toggle('habitat-bare', state.comfort < 2);
  const happy = state.comfort >= 3; $('.pill').innerHTML = `<span class="status-dot"></span> LUNA IS ${happy ? 'HAPPY' : 'SLEEPY'}`; $('.hero-copy p').textContent = happy ? 'Every time you save, Luna gets closer to a bigger, brighter habitat.' : 'A little saving will bring the cozy details back to Luna’s habitat.';
}
function render() { $('#today-label').textContent = formatDate(new Date()).toUpperCase(); const streak = calculateStreak(); $('#streak-count').textContent = streak; $('#streak-message').textContent = streak ? 'You’re on a roll.' : 'Start your streak with a save today.'; updateAccountUI(); updateHabitat(); renderWeek(); renderActivity(); }
function recordSaveDay() { const key = todayKey(); if (!state.savedDates.includes(key)) state.savedDates.push(key); state.lastSaveAt = Date.now(); state.comfort = Math.min(3, state.comfort + 1); }
function checkForDecay() { if (!state.lastSaveAt || !currentUser) return; const daysQuiet = Math.floor((Date.now() - state.lastSaveAt) / 86400000); if (daysQuiet >= 3 && state.comfort > 0) openModal(decayModal); }

document.querySelectorAll('[data-open-modal]').forEach(button => button.addEventListener('click', () => { if (button.dataset.openModal !== 'account-modal' && !requireAccount()) return; openModal($('#' + button.dataset.openModal)); }));
document.querySelectorAll('[data-close-modal]').forEach(button => button.addEventListener('click', () => closeModal(button.closest('.modal-backdrop'))));
document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(backdrop); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(closeModal); });
document.querySelectorAll('[data-amount]').forEach(button => button.addEventListener('click', () => { $('#money-input').value = button.dataset.amount; }));
document.querySelectorAll('[data-account-mode]').forEach(button => button.addEventListener('click', () => setAccountMode(button.dataset.accountMode)));

$('#account-form').addEventListener('submit', e => { e.preventDefault(); const name = $('#account-name').value.trim(); const pin = $('#account-pin').value; const accounts = readAccounts(); if (name.length < 2 || pin.length < 4) return showToast('Use a name and a 4+ character passcode.'); if (accountMode === 'signup' && accounts[name]) return showToast('That account already exists. Try logging in.'); if (accountMode === 'login' && !accounts[name]) return showToast('No account found with that name.'); if (accountMode === 'login' && accounts[name].pin !== btoa(pin)) return showToast('That passcode does not match.'); if (accountMode === 'signup') accounts[name] = { pin: btoa(pin), ...starterState() }; currentUser = name; writeAccounts(accounts); loadState(); saveState(); closeModal(accountModal); $('#account-form').reset(); render(); showToast(accountMode === 'signup' ? `Welcome to Pocket Pal, ${name} ✦` : `Welcome back, ${name} ✦`); checkForDecay(); });
$('#logout-button').addEventListener('click', () => { saveState(); currentUser = ''; state = null; localStorage.removeItem(SESSION_KEY); closeModal(accountModal); render(); showToast('Logged out. Your account is safe on this device.'); });
$('#money-form').addEventListener('submit', e => { e.preventDefault(); if (!requireAccount()) return; const amount = Number($('#money-input').value); if (!amount || amount <= 0) return; state.saved = Math.round((state.saved + amount) * 100) / 100; recordSaveDay(); addActivity('save', `Saved for ${state.goalName}`, amount); saveState(); render(); closeModal(moneyModal); $('#money-form').reset(); showToast(`Luna is growing! You saved ${formatMoney(amount)} ✦`); });
$('#withdraw-form').addEventListener('submit', e => { e.preventDefault(); const amount = Number($('#withdraw-input').value); if (!amount || amount <= 0) return; if (amount > state.saved) return showToast(`You can only log out up to ${formatMoney(state.saved)}.`); state.saved = Math.round((state.saved - amount) * 100) / 100; if (state.saved < 50) state.comfort = Math.min(state.comfort, 2); if (state.saved < 20) state.comfort = Math.min(state.comfort, 1); addActivity('withdraw', 'Logged money out', amount); saveState(); render(); closeModal(withdrawModal); $('#withdraw-form').reset(); showToast(`${formatMoney(amount)} logged out. Luna’s home adjusted.`); });
$('#goal-form').addEventListener('submit', e => { e.preventDefault(); const name = $('#goal-name-input').value.trim(); const target = Number($('#goal-target-input').value); if (!name || !target || target <= 0) return; state.goalName = name; state.goal = target; $('.goal-card h3').textContent = name; $('.goal-card .muted').textContent = 'A new dream for Luna'; saveState(); render(); closeModal(goalModal); $('#goal-form').reset(); showToast(`New goal set: ${name} ✦`); });
$('#decay-confirm').addEventListener('click', () => { state.comfort = Math.max(0, state.comfort - 1); addActivity('decay', 'A habitat detail faded', 0); saveState(); render(); closeModal(decayModal); showToast('One cozy detail faded. A save can bring it back.'); });

if (currentUser) { loadState(); render(); checkForDecay(); } else { state = starterState(); render(); setTimeout(() => openModal(accountModal), 450); }
