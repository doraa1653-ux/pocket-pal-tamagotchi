const state = { saved: 32, goal: 80, goalName: 'Cozy corner' };
const $ = (selector) => document.querySelector(selector);
const moneyModal = $('#money-modal');
const goalModal = $('#goal-modal');

function openModal(modal) { modal.hidden = false; document.body.style.overflow = 'hidden'; const firstInput = modal.querySelector('input'); if (firstInput) setTimeout(() => firstInput.focus(), 50); }
function closeModal(modal) { modal.hidden = true; document.body.style.overflow = ''; }
document.querySelectorAll('[data-open-modal]').forEach(button => button.addEventListener('click', () => openModal($('#' + button.dataset.openModal))));
document.querySelectorAll('[data-close-modal]').forEach(button => button.addEventListener('click', () => closeModal(button.closest('.modal-backdrop'))));
document.querySelectorAll('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(backdrop); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(closeModal); });

function formatMoney(number) { return '$' + Number(number).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
function updateGoal() {
  const percent = Math.min(100, Math.round((state.saved / state.goal) * 100));
  $('#saved-amount').textContent = formatMoney(state.saved);
  $('#goal-amount').textContent = formatMoney(state.goal);
  $('#progress-percent').textContent = percent + '% saved';
  $('#remaining-amount').textContent = state.saved >= state.goal ? 'Goal reached!' : formatMoney(state.goal - state.saved) + ' to go';
  $('#progress-fill').style.width = percent + '%';
  $('#unlock-progress').style.width = Math.min(100, Math.round((state.saved / 50) * 100)) + '%';
  $('#unlock-pct').textContent = Math.min(100, Math.round((state.saved / 50) * 100)) + '%';
  $('#next-unlock').textContent = state.saved >= 50 ? 'Cozy reading nook' : 'Sunny window';
  if (state.saved >= 80) { $('#level-badge').textContent = 'LEVEL 3'; $('#next-unlock').textContent = 'Moonlight rug'; }
}
function showToast(message) { const toast = document.createElement('div'); toast.className = 'toast'; toast.textContent = message; document.body.appendChild(toast); setTimeout(() => toast.remove(), 2800); }

document.querySelectorAll('[data-amount]').forEach(button => button.addEventListener('click', () => { $('#money-input').value = button.dataset.amount; }));
$('#money-form').addEventListener('submit', e => { e.preventDefault(); const amount = Number($('#money-input').value); if (!amount || amount <= 0) return; state.saved = Math.round((state.saved + amount) * 100) / 100; updateGoal(); const row = document.createElement('div'); row.className = 'activity-row'; row.innerHTML = `<span class="activity-icon coin">✦</span><div><b>Saved for ${state.goalName}</b><small>Just now</small></div><strong>+${formatMoney(amount)}</strong>`; $('#activity-list').prepend(row); closeModal(moneyModal); $('#money-form').reset(); showToast(`Luna is growing! You saved ${formatMoney(amount)} ✦`); });
$('#goal-form').addEventListener('submit', e => { e.preventDefault(); const name = $('#goal-name-input').value.trim(); const target = Number($('#goal-target-input').value); if (!name || !target || target <= 0) return; state.goalName = name; state.goal = target; $('.goal-card h3').textContent = name; $('.goal-card .muted').textContent = 'A new dream for Luna'; updateGoal(); closeModal(goalModal); $('#goal-form').reset(); showToast(`New goal set: ${name} ✦`); });
updateGoal();
