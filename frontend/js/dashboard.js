/* ============================================================
   dashboard.js — Complete Dashboard Logic
   ============================================================ */

/* ---- Auth Guard ---- */
if (!getToken()) window.location.href = 'index.html';

/* ============================================================
   CONSTANTS
   ============================================================ */
const INCOME_CATS  = ['Allowance','Scholarship','Part-time Job','Freelance','Prize/Reward','Other Income'];
const EXPENSE_CATS = ['Food','Transport','Education','Entertainment','Health','Shopping','Rent','Utilities','Stationery','Personal Care','Other'];
const CAT_EMOJI = {
  'Allowance':'💵','Scholarship':'🎓','Part-time Job':'💼','Freelance':'💻','Prize/Reward':'🏆','Other Income':'📥',
  'Food':'🍛','Transport':'🚇','Education':'📚','Entertainment':'🎮','Health':'💊',
  'Shopping':'🛒','Rent':'🏠','Utilities':'💡','Stationery':'✏️','Personal Care':'🪥','Other':'📌'
};
const TIPS = [
  "The 50/30/20 rule: 50% needs, 30% wants, 20% savings.",
  "Track every small expense — coffee adds up to ₹1000+ a month!",
  "Cook at the mess instead of ordering food delivery.",
  "Use student discounts on apps, software, and transport.",
  "Set a weekly cash limit and withdraw only that amount.",
  "Review your subscriptions — cancel what you don't use.",
  "Buy second-hand textbooks or borrow from the library.",
  "Save at least 10% of any income, no matter how small.",
];

/* ============================================================
   STATE
   ============================================================ */
let currentPage   = 'overview';
let currentPeriod = 'all';
let txType        = 'INCOME';
let allTxCache    = [];
let summaryCache  = null;
let histPage      = 1;
const PER_PAGE    = 15;
let pendingDelete = null;

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', async () => {
  const user = getUser();
  if (!user) { window.location.href = 'index.html'; return; }

  // Set user info in sidebar
  const initials = user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);
  document.getElementById('sb-av').textContent  = initials;
  document.getElementById('top-av').textContent = initials;
  document.getElementById('sb-name').textContent  = user.name;
  document.getElementById('sb-email').textContent = user.email;

  // Set defaults
  document.getElementById('a-date').value = todayStr();
  setTxType('INCOME');
  populateBudgetCatSelect();

  // Load initial data
  await loadAndRenderOverview();
});

/* ============================================================
   NAVIGATION
   ============================================================ */
function openSidebar()  {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sb-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sb-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

function showPage(pageId, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
  document.getElementById('pg-' + pageId).classList.add('active');
  if (el) el.classList.add('active');

  currentPage = pageId;
  const titles = { overview:'Overview', add:'Add Transaction', history:'History', summary:'Summary', budget:'Budget Goals' };
  document.getElementById('pg-title').textContent = titles[pageId] || pageId;

  const showPeriod = ['overview','summary'].includes(pageId);
  document.getElementById('period-tabs').style.display = showPeriod ? 'flex' : 'none';

  closeSidebar();

  // Lazy load per page
  if (pageId === 'overview') loadAndRenderOverview();
  else if (pageId === 'history') renderHistory();
  else if (pageId === 'summary') loadAndRenderSummary();
  else if (pageId === 'budget') loadAndRenderBudget();
  else if (pageId === 'add') {
    renderRecentTxList();
    document.getElementById('tip-text').textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
  }
}

/* ============================================================
   PERIOD
   ============================================================ */
async function setPeriod(p, btn) {
  currentPeriod = p;
  document.querySelectorAll('.pd-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  if (currentPage === 'overview') await loadAndRenderOverview();
  else if (currentPage === 'summary') await loadAndRenderSummary();
}

/* ============================================================
   OVERVIEW
   ============================================================ */
async function loadAndRenderOverview() {
  try {
    const [txs, summary] = await Promise.all([
      TxAPI.getAll(currentPeriod),
      TxAPI.getSummary(currentPeriod)
    ]);
    allTxCache   = txs;
    summaryCache = summary;
    renderOverview(txs, summary);
  } catch (err) {
    if (err.message?.includes('401') || err.message?.includes('403')) {
      clearAuth(); window.location.href = 'index.html';
    }
    showToast('Failed to load data: ' + err.message, 'error');
  }
}

function renderOverview(txs, s) {
  // Balance hero
  const balEl = document.getElementById('bh-amount');
  const bal   = parseFloat(s.balance);
  balEl.textContent = fmtRs(bal);
  balEl.className = 'bh-amount ' + (bal >= 0 ? 'pos' : 'neg');
  document.getElementById('bh-sub').textContent = bal >= 0
    ? `You're ₹${Math.abs(bal).toLocaleString('en-IN')} in the green 🎉`
    : `You've overspent by ₹${Math.abs(bal).toLocaleString('en-IN')} ⚠`;

  // Stat cards
  document.getElementById('sc-income').textContent       = fmtRs(s.totalIncome);
  document.getElementById('sc-expense').textContent      = fmtRs(s.totalExpense);
  document.getElementById('sc-save').textContent         = fmtRs(Math.max(bal, 0));
  document.getElementById('sc-tx').textContent           = s.transactionCount;
  const savePct = s.totalIncome > 0 ? ((Math.max(bal,0)/s.totalIncome)*100).toFixed(0) : 0;
  document.getElementById('sc-save-meta').textContent    = savePct + '% save rate';
  document.getElementById('sc-income-meta').textContent  = txs.filter(t=>t.type==='INCOME').length + ' entries';
  document.getElementById('sc-expense-meta').textContent = txs.filter(t=>t.type==='EXPENSE').length + ' entries';

  // Donut chart
  renderDonut(s);

  // 7-day bar chart
  renderBarChart(txs);

  // Recent 8 transactions
  const recent = [...txs].slice(0, 8);
  document.getElementById('ov-txlist').innerHTML =
    recent.length ? recent.map(txHTML).join('') : emptyState('No transactions in this period');
}

/* ============================================================
   DONUT CHART
   ============================================================ */
function renderDonut(s) {
  const circ = 2 * Math.PI * 48; // 301.6
  const total = parseFloat(s.totalIncome) + parseFloat(s.totalExpense);
  if (total === 0) {
    document.getElementById('donut-inc').setAttribute('stroke-dasharray', `0 ${circ}`);
    document.getElementById('donut-exp').setAttribute('stroke-dasharray', `0 ${circ}`);
    document.getElementById('donut-pct').textContent = '0%';
    document.getElementById('donut-legend').innerHTML = '';
    return;
  }
  const inc = parseFloat(s.totalIncome), exp = parseFloat(s.totalExpense);
  const incArc = (inc / total) * circ;
  const expArc = (exp / total) * circ;
  const expPct = inc > 0 ? Math.min((exp/inc)*100, 100).toFixed(0) : 100;

  document.getElementById('donut-inc').setAttribute('stroke-dasharray', `${incArc} ${circ-incArc}`);
  document.getElementById('donut-exp').setAttribute('stroke-dasharray', `0 ${incArc} ${expArc} ${circ-incArc-expArc}`);

  const pctEl = document.getElementById('donut-pct');
  pctEl.textContent = expPct + '%';
  pctEl.style.color = expPct > 80 ? 'var(--danger)' : expPct > 60 ? 'var(--warning)' : 'var(--accent)';

  document.getElementById('donut-legend').innerHTML = `
    <div class="legend-item"><div class="legend-dot" style="background:var(--income)"></div>Income: ${fmtRs(inc)}</div>
    <div class="legend-item"><div class="legend-dot" style="background:var(--expense)"></div>Spent: ${fmtRs(exp)}</div>
    <div class="legend-item"><div class="legend-dot" style="background:var(--save)"></div>Saved: ${fmtRs(Math.max(parseFloat(s.balance),0))}</div>
  `;
}

/* ============================================================
   7-DAY BAR CHART
   ============================================================ */
function renderBarChart(txs) {
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const total = txs.filter(t => t.type === 'EXPENSE' && t.date === key).reduce((s,t) => s + parseFloat(t.amount), 0);
    days.push({ label: d.toLocaleDateString('en',{weekday:'short'}), total, key });
  }
  const maxVal = Math.max(...days.map(d => d.total), 1);
  document.getElementById('bar-chart').innerHTML = days.map(d => `
    <div class="bar-col">
      <div class="bar-wrap">
        <div class="bar-stick" style="height:${Math.max((d.total/maxVal)*100,2)}%" data-val="${fmtRs(d.total)}"></div>
      </div>
      <span class="bar-day">${d.label}</span>
    </div>`).join('');
}

/* ============================================================
   TX TYPE (Add form)
   ============================================================ */
function setTxType(type) {
  txType = type;
  const cats = type === 'INCOME' ? INCOME_CATS : EXPENSE_CATS;
  const sel = document.getElementById('a-cat');
  sel.innerHTML = '<option value="">Select category</option>' +
    cats.map(c => `<option value="${c}">${CAT_EMOJI[c]||'📌'} ${c}</option>`).join('');

  document.getElementById('tbtn-income').className  = 'type-btn' + (type==='INCOME'  ? ' active-inc' : '');
  document.getElementById('tbtn-expense').className = 'type-btn' + (type==='EXPENSE' ? ' active-exp' : '');

  const btn = document.getElementById('btn-add');
  btn.style.background = type === 'INCOME'
    ? 'linear-gradient(135deg,#6ee7b7,#34d399)'
    : 'linear-gradient(135deg,#f87171,#fb923c)';
}

/* ============================================================
   ADD TRANSACTION
   ============================================================ */
async function submitTransaction() {
  const desc   = document.getElementById('a-desc').value.trim();
  const amount = document.getElementById('a-amount').value;
  const cat    = document.getElementById('a-cat').value;
  const date   = document.getElementById('a-date').value;
  const note   = document.getElementById('a-note').value.trim();
  const msgEl  = document.getElementById('add-msg');
  const btn    = document.getElementById('btn-add');

  msgEl.textContent = ''; msgEl.className = 'form-msg';

  if (!desc)                       { msgEl.textContent='Description required.'; msgEl.className='form-msg err'; return; }
  if (!amount||parseFloat(amount)<=0){ msgEl.textContent='Enter a valid amount.'; msgEl.className='form-msg err'; return; }
  if (!cat)                         { msgEl.textContent='Select a category.';   msgEl.className='form-msg err'; return; }
  if (!date)                        { msgEl.textContent='Select a date.';        msgEl.className='form-msg err'; return; }

  btn.disabled = true;
  document.getElementById('add-btn-txt').textContent = 'Saving…';

  try {
    await TxAPI.add({ type: txType, description: desc, amount: parseFloat(amount), category: cat, date, note: note||null });

    // Reset form
    document.getElementById('a-desc').value   = '';
    document.getElementById('a-amount').value = '';
    document.getElementById('a-cat').value    = '';
    document.getElementById('a-note').value   = '';
    document.getElementById('a-date').value   = todayStr();

    showToast(txType === 'INCOME' ? '✓ Income added!' : '✓ Expense recorded!', 'success');
    renderRecentTxList();
    // Refresh overview cache in background
    loadAndRenderOverview();
  } catch(err) {
    msgEl.textContent = err.message; msgEl.className = 'form-msg err';
  } finally {
    btn.disabled = false;
    document.getElementById('add-btn-txt').textContent = 'Add Transaction';
  }
}

/* ============================================================
   DELETE TRANSACTION
   ============================================================ */
function confirmDelete(id) {
  pendingDelete = id;
  document.getElementById('modal-msg').textContent = 'Delete this transaction? This cannot be undone.';
  document.getElementById('mbtn-confirm').textContent = 'Delete';
  document.getElementById('mbtn-confirm').onclick = async () => {
    try {
      await TxAPI.delete(id);
      closeModal();
      showToast('Transaction deleted.', 'error');
      await loadAndRenderOverview();
      if (currentPage === 'history') renderHistory();
    } catch(err) {
      showToast('Error: ' + err.message, 'error');
    }
  };
  document.getElementById('modal-bg').classList.add('open');
}
function closeModal() {
  document.getElementById('modal-bg').classList.remove('open');
  pendingDelete = null;
}

/* ============================================================
   HISTORY
   ============================================================ */
function renderHistory() {
  const txs    = allTxCache;
  const search = document.getElementById('hist-search')?.value.toLowerCase() || '';
  const typeF  = document.getElementById('hist-type')?.value  || 'all';
  const catF   = document.getElementById('hist-cat')?.value   || 'all';
  const sortF  = document.getElementById('hist-sort')?.value  || 'newest';

  let filtered = [...txs];
  if (search)        filtered = filtered.filter(t => t.description.toLowerCase().includes(search) || t.category.toLowerCase().includes(search));
  if (typeF !=='all') filtered = filtered.filter(t => t.type === typeF);
  if (catF  !=='all') filtered = filtered.filter(t => t.category === catF);

  const sorters = {
    newest:  (a,b) => new Date(b.date) - new Date(a.date),
    oldest:  (a,b) => new Date(a.date) - new Date(b.date),
    highest: (a,b) => parseFloat(b.amount) - parseFloat(a.amount),
    lowest:  (a,b) => parseFloat(a.amount) - parseFloat(b.amount),
  };
  filtered.sort(sorters[sortF] || sorters.newest);

  // Populate category filter once
  const catSel = document.getElementById('hist-cat');
  if (!catSel.dataset.populated) {
    const cats = [...new Set(txs.map(t => t.category))].sort();
    cats.forEach(c => { const o=document.createElement('option'); o.value=c; o.textContent=CAT_EMOJI[c]+' '+c; catSel.appendChild(o); });
    catSel.dataset.populated = '1';
  }

  // Summary bar
  const inc = filtered.filter(t=>t.type==='INCOME').reduce((s,t)=>s+parseFloat(t.amount),0);
  const exp = filtered.filter(t=>t.type==='EXPENSE').reduce((s,t)=>s+parseFloat(t.amount),0);
  document.getElementById('hist-summary').innerHTML = `
    <div class="hsbi"><div class="hsb-dot" style="background:var(--text3)"></div>${filtered.length} transactions</div>
    <div class="hsbi"><div class="hsb-dot" style="background:var(--income)"></div>Income: ${fmtRs(inc)}</div>
    <div class="hsbi"><div class="hsb-dot" style="background:var(--expense)"></div>Spent: ${fmtRs(exp)}</div>
    <div class="hsbi"><div class="hsb-dot" style="background:var(--save)"></div>Balance: ${fmtRs(inc-exp)}</div>
  `;

  // Pagination
  const total = Math.ceil(filtered.length / PER_PAGE) || 1;
  if (histPage > total) histPage = total;
  const page = filtered.slice((histPage-1)*PER_PAGE, histPage*PER_PAGE);
  document.getElementById('hist-txlist').innerHTML = page.length ? page.map(txHTML).join('') : emptyState('No transactions match your filters');

  let pHtml = '';
  for (let i = 1; i <= total; i++) pHtml += `<button class="pg-btn${i===histPage?' active':''}" onclick="goPage(${i})">${i}</button>`;
  document.getElementById('pagination').innerHTML = pHtml;
}

function goPage(n) { histPage = n; renderHistory(); }

/* ============================================================
   SUMMARY PAGE
   ============================================================ */
async function loadAndRenderSummary() {
  try {
    const s = await TxAPI.getSummary(currentPeriod);
    const txs = await TxAPI.getAll(currentPeriod);

    // Category breakdown
    const cats = Object.entries(s.expenseByCategory || {});
    const totalExp = cats.reduce((s,[,v])=>s+parseFloat(v),0) || 1;
    document.getElementById('cat-breakdown').innerHTML = cats.length
      ? cats.map(([cat,amt]) => {
          const pct = ((parseFloat(amt)/totalExp)*100).toFixed(1);
          return `<div class="cat-row">
            <div class="cat-top">
              <div class="cat-lname"><span>${CAT_EMOJI[cat]||'📌'}</span><span>${cat}</span></div>
              <div style="display:flex;gap:12px;align-items:center">
                <span class="cat-pct">${pct}%</span>
                <span style="font-family:'Syne',sans-serif;font-weight:700;color:var(--expense)">${fmtRs(amt)}</span>
              </div>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          </div>`;
        }).join('')
      : emptyState('No expense data for this period');

    // Monthly trend
    const monthly = s.monthlyData || [];
    const maxM = Math.max(...monthly.map(m=>Math.max(parseFloat(m.income),parseFloat(m.expense))),1);
    document.getElementById('monthly-chart').innerHTML = monthly.length
      ? `<div class="monthly-grid">${monthly.map(m => `
          <div class="mo-row">
            <span class="mo-lbl">${m.month}</span>
            <div class="mo-bwrap">
              <div class="mo-bar inc" style="width:${(parseFloat(m.income)/maxM*180).toFixed(0)}px"></div>
              <span class="mo-val">${fmtRs(m.income)}</span>
            </div>
            <div class="mo-bwrap">
              <div class="mo-bar exp" style="width:${(parseFloat(m.expense)/maxM*180).toFixed(0)}px"></div>
              <span class="mo-val">${fmtRs(m.expense)}</span>
            </div>
            <div class="mo-bal" style="color:${parseFloat(m.income)-parseFloat(m.expense)>=0?'var(--income)':'var(--expense)'}">
              ${fmtRs(parseFloat(m.income)-parseFloat(m.expense))}
            </div>
          </div>`).join('')}</div>`
      : emptyState('Not enough data yet');
  } catch(err) {
    showToast('Failed to load summary: ' + err.message, 'error');
  }
}

/* ============================================================
   BUDGET GOALS
   ============================================================ */
function populateBudgetCatSelect() {
  const sel = document.getElementById('bg-cat');
  if (!sel) return;
  EXPENSE_CATS.forEach(c => {
    const o = document.createElement('option'); o.value=c; o.textContent=c; sel.appendChild(o);
  });
}

async function saveBudget() {
  const cat   = document.getElementById('bg-cat').value;
  const limit = document.getElementById('bg-limit').value;
  if (!cat)                          { showToast('Select a category.','error'); return; }
  if (!limit || parseFloat(limit)<=0){ showToast('Enter a valid limit.','error'); return; }
  try {
    await BudgetAPI.save({ category: cat, monthlyLimit: parseFloat(limit) });
    document.getElementById('bg-limit').value = '';
    showToast('✓ Budget goal saved!','success');
    await loadAndRenderBudget();
  } catch(err) {
    showToast('Error: ' + err.message,'error');
  }
}

async function loadAndRenderBudget() {
  try {
    const [goals, summary] = await Promise.all([BudgetAPI.getAll(), TxAPI.getSummary('month')]);
    const catSpend = summary.expenseByCategory || {};

    if (!goals.length) {
      document.getElementById('budget-list').innerHTML = emptyState('No budget goals yet.\nSet one above to start tracking!');
      return;
    }

    document.getElementById('budget-list').innerHTML = goals.map(b => {
      const spent = parseFloat(catSpend[b.category] || 0);
      const limit = parseFloat(b.monthlyLimit);
      const pct   = Math.min((spent/limit)*100, 100).toFixed(0);
      const cls   = pct>=100?'exceeded':pct>=80?'warning':'safe';
      const status= pct>=100?'🚨 Over budget!':pct>=80?'⚠ Near limit':'✓ On track';
      return `
        <div class="budget-item">
          <div class="bi-top">
            <div class="bi-cat">
              <span>${CAT_EMOJI[b.category]||'📌'}</span>
              <span>${b.category}</span>
              <span class="bi-status">${status}</span>
            </div>
            <div class="bi-right">
              <div class="bi-amts">
                <span class="bi-spent">${fmtRs(spent)}</span>
                <span style="color:var(--text3)"> / </span>
                <span class="bi-limit">${fmtRs(limit)}</span>
              </div>
              <button class="bg-del" onclick="deleteBudget(${b.id})">✕</button>
            </div>
          </div>
          <div class="bi-bar-track"><div class="bi-bar-fill ${cls}" style="width:${pct}%"></div></div>
        </div>`;
    }).join('');
  } catch(err) {
    showToast('Failed to load budgets: ' + err.message,'error');
  }
}

async function deleteBudget(id) {
  document.getElementById('modal-msg').textContent = 'Delete this budget goal?';
  document.getElementById('mbtn-confirm').textContent = 'Delete';
  document.getElementById('mbtn-confirm').onclick = async () => {
    try {
      await BudgetAPI.delete(id);
      closeModal();
      showToast('Budget goal deleted.','error');
      await loadAndRenderBudget();
    } catch(err) {
      showToast('Error: '+err.message,'error');
    }
  };
  document.getElementById('modal-bg').classList.add('open');
}

/* ============================================================
   RECENT TX LIST (Add page sidebar)
   ============================================================ */
async function renderRecentTxList() {
  const el = document.getElementById('recent-txlist');
  if (!el) return;
  try {
    const txs = await TxAPI.getAll('all');
    allTxCache = txs;
    const recent = txs.slice(0, 4);
    el.innerHTML = recent.length ? recent.map(txHTML).join('') : '<p style="color:var(--text3);font-size:13px">No recent transactions.</p>';
  } catch(e) {
    el.innerHTML = '<p style="color:var(--text3);font-size:13px">Could not load.</p>';
  }
}

/* ============================================================
   LOGOUT
   ============================================================ */
function logout() {
  clearAuth();
  window.location.href = 'index.html';
}

/* ============================================================
   HELPERS
   ============================================================ */
function txHTML(t) {
  const type = t.type.toLowerCase();
  const sign = t.type==='INCOME' ? '+' : '-';
  return `
    <div class="tx-item">
      <div class="tx-icon ${type}">${CAT_EMOJI[t.category]||'📌'}</div>
      <div class="tx-body">
        <div class="tx-desc">${esc(t.description)}</div>
        <div class="tx-meta">${t.category} · ${fmtDate(t.date)}</div>
        ${t.note?`<div class="tx-note">${esc(t.note)}</div>`:''}
      </div>
      <div class="tx-amount ${type}">${sign}${fmtRs(t.amount)}</div>
      <button class="tx-del" onclick="confirmDelete(${t.id})" title="Delete">✕</button>
    </div>`;
}

function emptyState(msg) {
  const [l1,l2] = msg.split('\n');
  return `<div class="empty-state"><div class="es-icon">📭</div><strong>${l1}</strong>${l2?`<p>${l2}</p>`:''}</div>`;
}

function fmtRs(n) {
  return '₹' + Number(n||0).toLocaleString('en-IN',{minimumFractionDigits:0,maximumFractionDigits:0});
}

function fmtDate(s) {
  if (!s) return '';
  const d = new Date(s + 'T00:00:00');
  return d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
}

function todayStr() { return new Date().toISOString().split('T')[0]; }

function esc(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function showToast(msg, type='success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast ${type} show`;
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 3000);
}

/* ---- Keyboard shortcuts ---- */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeSidebar(); }
});
