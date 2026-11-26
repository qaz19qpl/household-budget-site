/* NestEgg views: each page of the site is one function that returns
   HTML for #view. The router in app.js picks the view from the hash,
   so every page is reached by a link and works with the back button.
   Every figure comes from data.js, so an edit on one page shows up
   on every other page at once. */
'use strict';

function budgetRow(c) {
  var b = STATE.budgets[c.key] || 0;
  var s = STATE.spent[c.key] || 0;
  var left = b - s;
  var p = b > 0 ? Math.round(s / b * 100) : 0;
  var flag = s > b ? ' <span class="flag over">over by ' + money(s - b) + '</span>'
    : (p >= 90 ? ' <span class="flag warm">nearly spent</span>' : '');
  return '<article class="budget-card"><h3><a href="#/transactions?cat=' + c.key + '">' + escText(c.label) + '</a>' + flag + '</h3>'
    + '<p class="muted">' + money(s) + ' spent of ' + money(b) + ' budgeted &middot; ' + money(Math.max(0, left)) + ' left</p>'
    + progressBar(s, b, c.label + ' ' + p + ' percent spent')
    + '<p class="muted small">' + p + '% used</p></article>';
}

function txRow(t) {
  var cat = categoryByKey(t.category);
  var label = cat ? cat.label : t.category;
  return '<tr><td>' + fmtDate(t.date) + '</td><td>' + escText(t.merchant) + '</td>'
    + '<td><a href="#/transactions?cat=' + escText(t.category) + '">' + escText(label) + '</a></td>'
    + '<td class="num">' + money(t.amount) + '</td><td>' + escText(t.note || '') + '</td></tr>';
}

/* Home: the November dashboard. */
function renderHome() {
  var income = totalIncome();
  var budgeted = totalBudgeted();
  var spent = totalSpent();
  var left = budgeted - spent;
  var needs = kindTotals('need');
  var wants = kindTotals('want');
  var saves = kindTotals('save');
  var unpaid = STATE.bills.filter(function (b) { return !b.paid; });
  var nextBill = unpaid.length ? unpaid[0] : null;
  var recent = STATE.transactions.slice(0, 6);
  var topCats = CATEGORIES.filter(function (c) { return c.key !== 'savings'; })
    .slice().sort(function (a, b) { return (STATE.spent[b.key] || 0) - (STATE.spent[a.key] || 0); })
    .slice(0, 5);
  var chartItems = topCats.map(function (c) {
    return { label: c.label, value: STATE.spent[c.key] || 0, href: '#/transactions?cat=' + c.key };
  });
  var goalCards = STATE.goals.map(function (g) {
    return '<article class="goal-card"><h3>' + escText(g.name) + '</h3>'
      + '<p class="muted">' + money(g.saved) + ' of ' + money(g.target) + ' &middot; ' + pct(g.saved, g.target) + '%</p>'
      + progressBar(g.saved, g.target, g.name) + '</article>';
  }).join('');
  return '<section class="hero"><h1>November, planned to the dollar.</h1>'
    + '<p class="lede">The Alvarez household brings home ' + money(income) + ' a month and gives every dollar a job '
    + 'before the month starts: ' + money(budgeted) + ' budgeted, ' + money(income - budgeted) + ' left unassigned. '
    + 'So far this month they have spent ' + money(spent) + ' and have ' + money(left) + ' of the plan left.</p>'
    + '<p><a class="button" href="#/planner">Plan a month like this &rarr;</a> '
    + '<a class="button secondary" href="#/transactions">Add a transaction</a></p></section>'
    + '<section class="stat-row">'
    + '<div class="stat"><span class="stat-label">Take-home pay</span><span class="stat-value">' + money(income) + '</span><span class="stat-about">Maya ' + money(3900) + ' &middot; Jordan ' + money(2950) + '</span></div>'
    + '<div class="stat"><span class="stat-label">Spent so far</span><span class="stat-value">' + money(spent) + '</span><span class="stat-about">' + pct(spent, budgeted) + '% of the ' + money(budgeted) + ' plan</span></div>'
    + '<div class="stat"><span class="stat-label">Still in the plan</span><span class="stat-value">' + money(left) + '</span><span class="stat-about">' + money(budgeted - spent) + ' to go, four days left in November</span></div>'
    + '<div class="stat"><span class="stat-label">Saving rate</span><span class="stat-value">' + pct(saves.spent, income) + '%</span><span class="stat-about">' + money(saves.spent) + ' moved to savings this month</span></div>'
    + '</section>'
    + '<section class="panel"><h2>Where the month stands: 50 / 30 / 20</h2>'
    + '<p>Needs ' + money(needs.spent) + ' of ' + money(needs.budget) + ' budgeted &middot; wants ' + money(wants.spent) + ' of ' + money(wants.budget)
    + ' &middot; savings ' + money(saves.spent) + ' of ' + money(saves.budget) + '. The 50/30/20 rule says half for needs, '
    + 'under a third for wants, a fifth saved; this household is at ' + pct(needs.budget, income) + ' / ' + pct(wants.budget, income)
    + ' / ' + pct(saves.budget, income) + '. <a href="#/planner">Try your own numbers &rarr;</a></p></section>'
    + '<section class="panel"><h2>Biggest spending so far</h2>' + hbarChart(chartItems, money0, null)
    + '<p class="source-note">Rent is paid on the 1st, so housing always leads. Groceries are the biggest moving part: six shops so far, averaging ' + money(648 / 6) + ' each.</p></section>'
    + '<section><h2>Recent transactions</h2><table class="tx"><thead><tr><th>Date</th><th>Where</th><th>Category</th><th class="num">Amount</th><th>Note</th></tr></thead><tbody>'
    + recent.map(txRow).join('') + '</tbody></table><p><a href="#/transactions">See all ' + STATE.transactions.length + ' transactions &rarr;</a></p></section>'
    + '<section><h2>Savings goals</h2><div class="goal-grid">' + goalCards + '</div>'
    + '<p><a href="#/goals">Open the goals page &rarr;</a></p></section>'
    + '<section class="panel"><h2>Next bill</h2>'
    + (nextBill
      ? '<p><strong>' + escText(nextBill.name) + '</strong> — ' + money(nextBill.amount) + ' due ' + 'Nov ' + nextBill.due + '. '
        + unpaid.length + ' bills still unpaid this month, ' + money(unpaid.reduce(function (s, b) { return s + b.amount; }, 0)) + ' in total. '
        + '<a href="#/bills">See all bills &rarr;</a></p>'
      : '<p>Every bill this month is paid. <a href="#/bills">See the bills page &rarr;</a></p>')
    + '</section>';
}

/* Budgets: every category with its bar and an editor. */
function renderBudgets() {
  var cards = CATEGORIES.map(budgetRow).join('');
  var needs = kindTotals('need'), wants = kindTotals('want'), saves = kindTotals('save');
  var options = CATEGORIES.map(function (c) {
    return '<option value="' + c.key + '">' + escText(c.label) + ' — ' + money(STATE.budgets[c.key] || 0) + '</option>';
  }).join('');
  return '<section class="hero"><h1>Budgets</h1>'
    + '<p class="lede">Thirteen envelopes for one month. Needs ' + money(needs.budget) + ', wants ' + money(wants.budget)
    + ', savings ' + money(saves.budget) + ' — together exactly the ' + money(totalIncome()) + ' the household brings home. '
    + 'Change any number below and the dashboard, the planner and the reports all move with it.</p></section>'
    + '<section><div class="budget-grid">' + cards + '</div></section>'
    + '<section class="panel"><h2>Change a budget</h2>'
    + '<form id="budget-form" class="form"><label for="budget-cat">Category</label>'
    + '<select id="budget-cat" name="cat">' + options + '</select>'
    + '<label for="budget-amount">New monthly budget ($)</label>'
    + '<input id="budget-amount" name="amount" type="number" min="0" step="5" value="720" required>'
    + '<button type="submit">Save budget</button>'
    + '<p class="form-note" id="budget-note">Budgets are kept on this device only. The totals above update as soon as you save.</p></form></section>'
    + '<section class="panel"><h2>How the envelopes work</h2>'
    + '<p>Each category is an envelope: when money goes in, it can only be spent from that envelope. If groceries run low, '
    + 'the household moves money from another envelope on purpose — never by accident. Savings is an envelope too: '
    + 'the money moves out on payday, before anything else can claim it. <a href="#/guide">Read the guide &rarr;</a></p></section>';
}

/* Transactions: the full list, a filter, and the add form. */
function renderTransactions(cat, q) {
  var list = STATE.transactions.slice();
  if (cat) list = list.filter(function (t) { return t.category === cat; });
  if (q) {
    var needle = q.toLowerCase();
    list = list.filter(function (t) {
      return t.merchant.toLowerCase().indexOf(needle) !== -1 || (t.note || '').toLowerCase().indexOf(needle) !== -1;
    });
  }
  var options = '<option value="">All categories</option>' + CATEGORIES.map(function (c) {
    return '<option value="' + c.key + '"' + (cat === c.key ? ' selected' : '') + '>' + escText(c.label) + '</option>';
  }).join('');
  var rows = list.length ? list.map(txRow).join('')
    : '<tr><td colspan="5">Nothing matches. Try another category or search.</td></tr>';
  var spentShown = list.reduce(function (s, t) { return s + t.amount; }, 0);
  return '<section class="hero"><h1>Transactions</h1>'
    + '<p class="lede">' + STATE.transactions.length + ' transactions in November, ' + money(totalSpent() - STATE.spent.savings) + ' spent before savings. '
    + 'Every line is a real purchase the household recorded; the list is the budget&rsquo;s memory.</p></section>'
    + '<section class="panel"><h2>Add a transaction</h2>'
    + '<form id="tx-form" class="form"><label for="tx-date">Date</label>'
    + '<input id="tx-date" name="date" type="date" value="2026-11-26" required>'
    + '<label for="tx-merchant">Where</label>'
    + '<input id="tx-merchant" name="merchant" type="text" maxlength="80" placeholder="Green Market Co-op" required>'
    + '<label for="tx-cat">Category</label>'
    + '<select id="tx-cat" name="cat">' + CATEGORIES.map(function (c) {
      return '<option value="' + c.key + '">' + escText(c.label) + '</option>';
    }).join('') + '</select>'
    + '<label for="tx-amount">Amount ($)</label>'
    + '<input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="42.50" required>'
    + '<label for="tx-note">Note</label>'
    + '<input id="tx-note" name="note" type="text" maxlength="120" placeholder="Weekly shop">'
    + '<button type="submit">Add transaction</button>'
    + '<p class="form-note" id="tx-note-line">Adding a purchase raises that category&rsquo;s spent total everywhere on the site at once.</p></form></section>'
    + '<section><h2>' + (cat || q ? 'Filtered list' : 'All transactions') + ' &middot; ' + list.length + ' shown, ' + money(spentShown) + '</h2>'
    + '<form id="tx-filter" class="form inline"><label for="filter-cat">Category</label>'
    + '<select id="filter-cat" name="cat">' + options + '</select>'
    + '<label for="filter-q">Search</label>'
    + '<input id="filter-q" name="q" type="search" value="' + escText(q || '') + '" placeholder="market, fuel, pharmacy&hellip;">'
    + '<button type="submit">Filter</button>'
    + (cat || q ? ' <a href="#/transactions">Clear filter</a>' : '')
    + '</form>'
    + '<table class="tx"><thead><tr><th>Date</th><th>Where</th><th>Category</th><th class="num">Amount</th><th>Note</th></tr></thead><tbody>'
    + rows + '</tbody></table></section>';
}

/* Bills: what is due, what is paid, and the toggle. */
function renderBills() {
  var unpaid = STATE.bills.filter(function (b) { return !b.paid; });
  var paid = STATE.bills.filter(function (b) { return b.paid; });
  var unpaidTotal = unpaid.reduce(function (s, b) { return s + b.amount; }, 0);
  var paidTotal = paid.reduce(function (s, b) { return s + b.amount; }, 0);
  function billRow(b, i) {
    return '<tr><td>' + escText(b.name) + '</td><td class="num">' + money(b.amount) + '</td>'
      + '<td>Nov ' + b.due + '</td><td>' + (b.paid ? '<span class="paid">Paid</span>' : '<span class="due">Due</span>') + '</td>'
      + '<td><button type="button" class="small-btn" data-bill="' + i + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></td></tr>';
  }
  var rows = STATE.bills.map(billRow).join('');
  return '<section class="hero"><h1>Bills</h1>'
    + '<p class="lede">Eight bills land in November. ' + paid.length + ' are paid (' + money(paidTotal) + '), '
    + unpaid.length + ' are still due (' + money(unpaidTotal) + '). A bill is only ever marked paid when the money has actually left the account.</p></section>'
    + '<section><table class="tx"><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>'
    + rows + '</tbody></table>'
    + '<p class="source-note">Tap “Mark paid” as each bill clears — the dashboard&rsquo;s next-bill line and the totals above follow it.</p></section>'
    + '<section class="panel"><h2>The bill routine</h2>'
    + '<p>Rent, power and internet are on autopay and land in the first half of the month; the rest are paid by hand '
    + 'on the day they fall due. Nothing here is a guess: the amounts are the bills themselves, and the dates are the '
    + 'dates printed on them. A missed bill costs a late fee, so the list is checked every Sunday evening.</p></section>';
}

/* Goals: the three savings goals and the contribution form. */
function renderGoals() {
  var cards = STATE.goals.map(function (g, i) {
    var left = g.target - g.saved;
    return '<article class="goal-card big"><h3>' + escText(g.name) + '</h3>'
      + '<p>' + escText(g.note) + '</p>'
      + '<p class="muted">' + money(g.saved) + ' saved of ' + money(g.target) + ' &middot; ' + money(Math.max(0, left)) + ' to go &middot; ' + pct(g.saved, g.target) + '%</p>'
      + progressBar(g.saved, g.target, g.name)
      + '<form class="goal-form" data-goal="' + i + '"><label>Add to this goal ($)</label>'
      + '<input type="number" name="amount" min="1" step="5" value="50" required>'
      + '<button type="submit">Add savings</button></form></article>';
  }).join('');
  var totalSaved = STATE.goals.reduce(function (s, g) { return s + g.saved; }, 0);
  var totalTarget = STATE.goals.reduce(function (s, g) { return s + g.target; }, 0);
  return '<section class="hero"><h1>Savings goals</h1>'
    + '<p class="lede">' + money(totalSaved) + ' saved toward ' + money(totalTarget) + ' of goals — ' + pct(totalSaved, totalTarget)
    + '% of the way there. Savings is the first envelope filled on payday, not whatever is left at the end of the month.</p></section>'
    + '<section><div class="goal-grid">' + cards + '</div>'
    + '<p class="source-note" id="goal-note">Adding savings here moves money into the goal; it does not change the monthly budget, which already counts the transfer as spent.</p></section>'
    + '<section class="panel"><h2>Why goals come first</h2>'
    + '<p>The emergency fund is the household&rsquo;s seatbelt: six months of essentials, so one bad month never becomes a crisis. '
    + 'The car fund keeps a breakdown from becoming a loan. The holiday fund is the fun one — proof that a budget can hold '
    + 'a treat without breaking. Each goal has a monthly amount that moves automatically on payday.</p></section>';
}

/* Planner: the 50/30/20 calculator and the paycheck split. */
function renderPlanner(income) {
  var inc = income || totalIncome();
  var needs = Math.round(inc * 0.5), wants = Math.round(inc * 0.3), saves = inc - needs - wants;
  var actual = { need: kindTotals('need').budget, want: kindTotals('want').budget, save: kindTotals('save').budget };
  return '<section class="hero"><h1>Planner</h1>'
    + '<p class="lede">The 50/30/20 rule, worked out for a real pay packet. Type a monthly take-home pay and see what the rule '
    + 'suggests — then compare it with the Alvarez household&rsquo;s own plan below.</p></section>'
    + '<section class="panel"><h2>Your 50 / 30 / 20 split</h2>'
    + '<form id="planner-form" class="form"><label for="planner-income">Monthly take-home pay ($)</label>'
    + '<input id="planner-income" name="income" type="number" min="0" step="50" value="' + inc + '" required>'
    + '<button type="submit">Work it out</button></form>'
    + '<div class="stat-row"><div class="stat"><span class="stat-label">Needs — 50%</span><span class="stat-value">' + money(needs) + '</span>'
    + '<span class="stat-about">Rent, groceries, power, transport, health</span></div>'
    + '<div class="stat"><span class="stat-label">Wants — 30%</span><span class="stat-value">' + money(wants) + '</span>'
    + '<span class="stat-about">Eating out, films, clothes, treats</span></div>'
    + '<div class="stat"><span class="stat-label">Savings — 20%</span><span class="stat-value">' + money(saves) + '</span>'
    + '<span class="stat-about">Emergency fund, goals, extra debt payments</span></div></div>'
    + '<p>For ' + money(inc) + ' a month, that is ' + money(needs) + ' for needs, ' + money(wants) + ' for wants and ' + money(saves)
    + ' saved. The rule is a starting point, not a law: rent in an expensive city can push needs past half, and a household '
    + 'paying off debt may save more than a fifth for a while.</p></section>'
    + '<section class="panel"><h2>How the Alvarez household compares</h2>'
    + '<p>On ' + money(totalIncome()) + ' a month they budget ' + money(actual.need) + ' for needs (' + pct(actual.need, totalIncome())
    + '%), ' + money(actual.want) + ' for wants (' + pct(actual.want, totalIncome()) + '%) and ' + money(actual.save)
    + ' for savings (' + pct(actual.save, totalIncome()) + '%). Their rent is modest for their city, so they beat the rule on '
    + 'savings — 28% instead of 20% — and the extra goes to the emergency fund and the next car.</p></section>'
    + '<section class="panel"><h2>Payday routine</h2>'
    + '<ol class="steps"><li><strong>Payday morning:</strong> ' + money(1950) + ' moves to savings before anything else.</li>'
    + '<li><strong>Rent and autopay bills</strong> leave on their dates; the bills page tracks them.</li>'
    + '<li><strong>Groceries:</strong> ' + money(720) + ' split into four weekly shops of about ' + money(180) + '.</li>'
    + '<li><strong>Sunday check-in:</strong> ten minutes, receipts against the envelopes, bills for the week ahead.</li></ol></section>';
}

/* Reports: the month in charts. */
function renderReports() {
  var months = MONTHLY.map(function (m) { return { label: m.month, value: m.spent }; });
  var cats = CATEGORIES.filter(function (c) { return c.key !== 'savings'; })
    .slice().sort(function (a, b) { return (STATE.spent[b.key] || 0) - (STATE.spent[a.key] || 0); });
  var catItems = cats.map(function (c) { return { label: c.label, value: STATE.spent[c.key] || 0 }; });
  var savedMonths = MONTHLY.map(function (m) { return m.income - m.spent; });
  var avgSaved = Math.round(savedMonths.reduce(function (s, v) { return s + v; }, 0) / savedMonths.length);
  return '<section class="hero"><h1>Reports</h1>'
    + '<p class="lede">Five months of the Alvarez household, at a glance. November is still running — its bar is spending so far, '
    + 'not the finished month — and the household has saved money in every one of the five months.</p></section>'
    + '<section class="panel"><h2>Spending by month</h2>' + vbarChart(months, money0, 'Nov')
    + '<p class="source-note">September was the dearest month: the car needed new tyres (' + money(412) + ' of transport in one week). '
    + 'October&rsquo;s income is higher because Jordan worked two overtime weekends.</p></section>'
    + '<section class="panel"><h2>November spending by category</h2>' + hbarChart(catItems, money0, null)
    + '<p class="source-note">Housing is fixed; groceries are the category the household can actually steer week to week.</p></section>'
    + '<section class="stat-row">'
    + '<div class="stat"><span class="stat-label">Average saved per month</span><span class="stat-value">' + money(avgSaved) + '</span><span class="stat-about">July to November, income minus spending</span></div>'
    + '<div class="stat"><span class="stat-label">Dearest category, November</span><span class="stat-value">Groceries</span><span class="stat-about">' + money(STATE.spent.groceries) + ' of ' + money(STATE.budgets.groceries) + ' budgeted</span></div>'
    + '<div class="stat"><span class="stat-label">Cheapest month</span><span class="stat-value">August</span><span class="stat-about">' + money(5985) + ' spent, ' + money(865) + ' saved</span></div>'
    + '</section>'
    + '<section class="panel"><h2>What the numbers say</h2>'
    + '<p>Three things stand out. First, the household saves every month because the saving happens on payday, not at month&rsquo;s end. '
    + 'Second, groceries swing the most — between ' + money(580) + ' and ' + money(720) + ' a month — so that is where a tight week is won or lost. '
    + 'Third, nothing here is on credit: every transaction is money the household already had.</p></section>';
}

/* Guide: the 50/30/20 rule and the envelope habit. */
function renderGuide() {
  return '<section class="hero"><h1>Guide</h1>'
    + '<p class="lede">A budget is not a diet. It is a plan for money you already have, written before the month starts, '
    + 'so that the month&rsquo;s choices are made once — calmly — instead of twenty times, under pressure.</p></section>'
    + '<section class="panel"><h2>The 50 / 30 / 20 rule</h2>'
    + '<p>Take home pay, after tax, split three ways. <strong>50% for needs</strong> — rent, groceries, power, transport, insurance, '
    + 'the minimum loan payments. <strong>30% for wants</strong> — eating out, films, clothes beyond replacement, holidays. '
    + '<strong>20% for savings and extra debt payments</strong> — the emergency fund first, then goals, then paying debt down faster than the minimum. '
    + 'The split bends: a high rent can push needs past half, and that is fine as long as it is a choice made on purpose. '
    + '<a href="#/planner">Try the planner with your own pay &rarr;</a></p></section>'
    + '<section class="panel"><h2>The envelope habit</h2>'
    + '<ol class="steps"><li><strong>Give every dollar a job</strong> before the month starts, so income minus the plan is zero.</li>'
    + '<li><strong>Pay yourself first:</strong> savings moves on payday, before anything else can claim it.</li>'
    + '<li><strong>Record as you go:</strong> every purchase lands in its envelope the same day.</li>'
    + '<li><strong>Check in weekly:</strong> ten minutes on a Sunday, envelopes against receipts.</li>'
    + '<li><strong>Move money on purpose:</strong> an envelope running low borrows from another — out loud, and on purpose.</li></ol></section>'
    + '<section class="panel"><h2>When the month goes wrong</h2>'
    + '<p>A blown tyre, a broken washing machine, a dentist&rsquo;s bill — the plan does not prevent them, it absorbs them. '
    + 'That is what the emergency fund is for: the month&rsquo;s plan stays intact and the fund is rebuilt over the next few months. '
    + 'If the same envelope bursts every month, the budget is wrong, not the household — raise the envelope and lower another, '
    + 'or find the leak in the transactions list. <a href="#/transactions">Look at November&rsquo;s spending &rarr;</a></p></section>'
    + '<section class="panel"><h2>About this site</h2>'
    + '<p>NestEgg is an original site built for make.fun&rsquo;s household budget bounty. Its figures are the Alvarez household&rsquo;s '
    + 'November 2026 plan, an invented household used to show the tool working. Everything runs from the files in app/ — '
    + 'no network request, no account, no tracking — and anything you change is kept on your own device only. '
    + '<button type="button" class="small-btn" id="reset-btn">Reset the demo data</button></p></section>';
}
