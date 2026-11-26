/* NestEgg router and interactions: hash routes, the budget editor,
   the add-transaction form, bill toggles, goal contributions, the
   planner calculator and the demo reset. Everything runs from the
   files in app/; no network request is ever made. */
'use strict';

var view = document.getElementById('view');

function parseHash() {
  var raw = window.location.hash || '#/';
  var hash = raw.replace(/^#/, '');
  var parts = hash.split('?');
  var path = parts[0].split('/').filter(Boolean);
  var params = {};
  if (parts[1]) {
    parts[1].split('&').forEach(function (pair) {
      var kv = pair.split('=');
      if (kv[0]) params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
    });
  }
  return { path: path, params: params };
}

function route() {
  var r = parseHash();
  var p = r.path;
  if (p.length === 0) {
    view.innerHTML = renderHome();
  } else if (p[0] === 'budgets') {
    view.innerHTML = renderBudgets();
  } else if (p[0] === 'transactions') {
    view.innerHTML = renderTransactions(r.params.cat || '', r.params.q || '');
  } else if (p[0] === 'bills') {
    view.innerHTML = renderBills();
  } else if (p[0] === 'goals') {
    view.innerHTML = renderGoals();
  } else if (p[0] === 'planner') {
    var inc = r.params.income ? Number(r.params.income) : null;
    view.innerHTML = renderPlanner(inc && inc > 0 ? inc : null);
  } else if (p[0] === 'reports') {
    view.innerHTML = renderReports();
  } else if (p[0] === 'guide') {
    view.innerHTML = renderGuide();
  } else {
    view.innerHTML = renderHome();
  }
  bindView();
  window.scrollTo(0, 0);
}

function bindView() {
  var budgetForm = document.getElementById('budget-form');
  if (budgetForm) {
    var catSel = document.getElementById('budget-cat');
    var amtInput = document.getElementById('budget-amount');
    catSel.addEventListener('change', function () {
      amtInput.value = STATE.budgets[catSel.value] || 0;
    });
    budgetForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var amount = Math.max(0, Math.round(Number(amtInput.value) || 0));
      STATE.budgets[catSel.value] = amount;
      saveState();
      var note = document.getElementById('budget-note');
      note.textContent = 'Saved: ' + categoryByKey(catSel.value).label + ' is now ' + money(amount) + ' a month. The totals above already show it.';
      route();
    });
  }

  var txForm = document.getElementById('tx-form');
  if (txForm) {
    txForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = new FormData(txForm);
      var cat = String(data.get('cat'));
      var amount = Math.round(Number(data.get('amount')) * 100) / 100;
      if (!amount || amount <= 0) return;
      STATE.transactions.unshift({
        date: String(data.get('date')) || '2026-11-26',
        merchant: String(data.get('merchant')).trim() || 'Unnamed purchase',
        category: cat,
        amount: amount,
        note: String(data.get('note') || '').trim()
      });
      STATE.spent[cat] = Math.round(((STATE.spent[cat] || 0) + amount) * 100) / 100;
      saveState();
      window.location.hash = '#/transactions?cat=' + encodeURIComponent(cat);
      route();
    });
  }

  var filterForm = document.getElementById('tx-filter');
  if (filterForm) {
    filterForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = new FormData(filterForm);
      var qs = [];
      if (data.get('cat')) qs.push('cat=' + encodeURIComponent(String(data.get('cat'))));
      if (String(data.get('q') || '').trim()) qs.push('q=' + encodeURIComponent(String(data.get('q')).trim()));
      window.location.hash = '#/transactions' + (qs.length ? '?' + qs.join('&') : '');
      route();
    });
  }

  document.querySelectorAll('[data-bill]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var i = Number(btn.getAttribute('data-bill'));
      STATE.bills[i].paid = !STATE.bills[i].paid;
      saveState();
      route();
    });
  });

  document.querySelectorAll('.goal-form').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = new FormData(form);
      var amount = Math.max(0, Math.round(Number(data.get('amount')) || 0));
      if (!amount) return;
      var i = Number(form.getAttribute('data-goal'));
      STATE.goals[i].saved += amount;
      saveState();
      var note = document.getElementById('goal-note');
      if (note) note.textContent = 'Added ' + money(amount) + ' to ' + STATE.goals[i].name + ' — now ' + money(STATE.goals[i].saved) + ' of ' + money(STATE.goals[i].target) + '.';
      route();
    });
  });

  var plannerForm = document.getElementById('planner-form');
  if (plannerForm) {
    plannerForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = new FormData(plannerForm);
      var inc = Math.max(0, Math.round(Number(data.get('income')) || 0));
      if (!inc) return;
      window.location.hash = '#/planner?income=' + inc;
      route();
    });
  }

  var resetBtn = document.getElementById('reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      resetState();
      route();
    });
  }
}

window.addEventListener('hashchange', route);
route();
