/* NestEgg data: the Alvarez household's November 2026 budget.
   Two incomes, thirteen categories, every dollar assigned, and the
   month's transactions, bills and savings goals as they stood on
   26 November 2026. Amounts are US dollars. The site lets the
   household change all of it; edits are kept in localStorage on
   this device only and never leave the browser. */
'use strict';

var HOUSEHOLD = {
  name: 'The Alvarez household',
  month: 'November 2026',
  members: 'Maya & Jordan Alvarez, two adults, one dog',
  incomes: [
    { who: 'Maya — school nurse, Riverside Clinic', amount: 3900 },
    { who: 'Jordan — bus driver, City Transit', amount: 2950 }
  ]
};

var CATEGORIES = [
  { key: 'housing',      label: 'Housing',       budget: 1950, kind: 'need' },
  { key: 'groceries',    label: 'Groceries',     budget: 720,  kind: 'need' },
  { key: 'utilities',    label: 'Utilities',     budget: 310,  kind: 'need' },
  { key: 'transport',    label: 'Transport',     budget: 480,  kind: 'need' },
  { key: 'health',       label: 'Health',        budget: 220,  kind: 'need' },
  { key: 'dining',       label: 'Dining out',    budget: 260,  kind: 'want' },
  { key: 'entertainment',label: 'Entertainment', budget: 180,  kind: 'want' },
  { key: 'clothing',     label: 'Clothing',      budget: 120,  kind: 'want' },
  { key: 'home',         label: 'Home & garden', budget: 150,  kind: 'want' },
  { key: 'personal',     label: 'Personal',      budget: 140,  kind: 'want' },
  { key: 'gifts',        label: 'Gifts & giving',budget: 220,  kind: 'want' },
  { key: 'misc',         label: 'Miscellaneous', budget: 150,  kind: 'want' },
  { key: 'savings',      label: 'Savings',       budget: 1950, kind: 'save' }
];

/* Spending so far this month, per category, as recorded before any
   edits on this device. Savings counts as "spent" the moment it is
   moved to a savings account: the money has left the spending pot. */
var SPENT = {
  housing: 1950, groceries: 648, utilities: 284, transport: 412,
  health: 96, dining: 238, entertainment: 142, clothing: 87,
  home: 121, personal: 103, gifts: 45, misc: 64, savings: 1950
};

var TRANSACTIONS = [
  { date: '2026-11-25', merchant: 'Green Market Co-op', category: 'groceries', amount: 86.40, note: 'Weekly shop' },
  { date: '2026-11-24', merchant: 'City Transit — monthly pass', category: 'transport', amount: 98.00, note: 'Jordan, December pass' },
  { date: '2026-11-24', merchant: 'Riverside Clinic payroll', category: 'savings', amount: 1950.00, note: 'Auto-transfer to savings', income: true },
  { date: '2026-11-23', merchant: 'Pete\u2019s Diner', category: 'dining', amount: 34.20, note: 'Sunday breakfast' },
  { date: '2026-11-22', merchant: 'Green Market Co-op', category: 'groceries', amount: 112.75, note: 'Weekly shop' },
  { date: '2026-11-21', merchant: 'Cineplex — two tickets', category: 'entertainment', amount: 31.00, note: 'Saturday film' },
  { date: '2026-11-20', merchant: 'Northside Pharmacy', category: 'health', amount: 18.50, note: 'Prescription refill' },
  { date: '2026-11-19', merchant: 'Shell — fuel', category: 'transport', amount: 47.30, note: 'Maya\u2019s car' },
  { date: '2026-11-18', merchant: 'Green Market Co-op', category: 'groceries', amount: 94.10, note: 'Weekly shop' },
  { date: '2026-11-17', merchant: 'Hargreaves Hardware', category: 'home', amount: 42.90, note: 'Fence paint' },
  { date: '2026-11-15', merchant: 'Green Market Co-op', category: 'groceries', amount: 128.55, note: 'Weekly shop + Thanksgiving prep' },
  { date: '2026-11-14', merchant: 'Thread & Co', category: 'clothing', amount: 64.00, note: 'Jordan\u2019s work shirt' },
  { date: '2026-11-13', merchant: 'City Power & Light', category: 'utilities', amount: 132.40, note: 'Electric bill' },
  { date: '2026-11-12', merchant: 'Taco Verde', category: 'dining', amount: 28.75, note: 'Takeaway' },
  { date: '2026-11-11', merchant: 'Green Market Co-op', category: 'groceries', amount: 101.20, note: 'Weekly shop' },
  { date: '2026-11-10', merchant: 'Metro Internet', category: 'utilities', amount: 79.00, note: 'Internet bill' },
  { date: '2026-11-09', merchant: 'Shell — fuel', category: 'transport', amount: 44.85, note: 'Jordan\u2019s car' },
  { date: '2026-11-08', merchant: 'Green Market Co-op', category: 'groceries', amount: 89.30, note: 'Weekly shop' },
  { date: '2026-11-07', merchant: 'StreamBox', category: 'entertainment', amount: 15.99, note: 'Monthly streaming' },
  { date: '2026-11-06', merchant: 'Northside Pharmacy', category: 'health', amount: 42.00, note: 'Vitamins' },
  { date: '2026-11-05', merchant: 'Corner Bakery', category: 'dining', amount: 12.40, note: 'Coffee and rolls' },
  { date: '2026-11-04', merchant: 'Green Market Co-op', category: 'groceries', amount: 95.40, note: 'Weekly shop' },
  { date: '2026-11-03', merchant: 'Water Authority', category: 'utilities', amount: 58.20, note: 'Water bill' },
  { date: '2026-11-02', merchant: 'City Transit — fuel card', category: 'transport', amount: 52.00, note: 'Top-up' },
  { date: '2026-11-01', merchant: 'Harborview Apartments', category: 'housing', amount: 1950.00, note: 'November rent' }
];

var BILLS = [
  { name: 'Rent — Harborview Apartments', amount: 1950.00, due: 1, paid: true },
  { name: 'Electric — City Power & Light', amount: 132.40, due: 12, paid: true },
  { name: 'Internet — Metro Internet', amount: 79.00, due: 15, paid: true },
  { name: 'Water — Water Authority', amount: 58.20, due: 18, paid: true },
  { name: 'Phone — Northstar Mobile (2 lines)', amount: 96.00, due: 21, paid: false },
  { name: 'Car insurance — Beacon Mutual', amount: 142.00, due: 25, paid: false },
  { name: 'Gym — Riverside Fitness', amount: 45.00, due: 28, paid: false },
  { name: 'Streaming — StreamBox', amount: 15.99, due: 30, paid: false }
];

var GOALS = [
  { name: 'Emergency fund', target: 12000, saved: 8400, note: 'Six months of essentials, kept in a high-yield savings account.' },
  { name: 'Next car — replace the 2011 Civic', target: 9000, saved: 3250, note: 'Jordan\u2019s car is on its last legs; $250 a month goes in.' },
  { name: 'Summer holiday — Oregon coast', target: 2400, saved: 1875, note: 'A week by the sea in July; $150 a month goes in.' }
];

/* Spending by month, July to November 2026, for the reports page.
   November is spending so far, not the finished month. */
var MONTHLY = [
  { month: 'Jul', income: 6850, spent: 6120 },
  { month: 'Aug', income: 6850, spent: 5985 },
  { month: 'Sep', income: 6850, spent: 6410 },
  { month: 'Oct', income: 7100, spent: 6230 },
  { month: 'Nov', income: 6850, spent: 6140 }
];

/* ---- State: the household's edits, kept on this device only. ---- */
var STORE_KEY = 'nestegg-nov-2026-v1';

function loadState() {
  var base = {
    spent: JSON.parse(JSON.stringify(SPENT)),
    budgets: {},
    transactions: JSON.parse(JSON.stringify(TRANSACTIONS)),
    bills: JSON.parse(JSON.stringify(BILLS)),
    goals: JSON.parse(JSON.stringify(GOALS))
  };
  CATEGORIES.forEach(function (c) { base.budgets[c.key] = c.budget; });
  try {
    var raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return base;
    var saved = JSON.parse(raw);
    if (saved.spent) base.spent = saved.spent;
    if (saved.budgets) base.budgets = saved.budgets;
    if (saved.transactions) base.transactions = saved.transactions;
    if (saved.bills) base.bills = saved.bills;
    if (saved.goals) base.goals = saved.goals;
    return base;
  } catch (e) { return base; }
}

var STATE = loadState();

function saveState() {
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(STATE)); } catch (e) { /* storage full or blocked: edits still show until reload */ }
}

function resetState() {
  try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
  STATE = loadState();
}

/* ---- Derived figures, always computed from STATE. ---- */
function totalIncome() {
  return HOUSEHOLD.incomes.reduce(function (s, i) { return s + i.amount; }, 0);
}

function totalBudgeted() {
  return CATEGORIES.reduce(function (s, c) { return s + (STATE.budgets[c.key] || 0); }, 0);
}

function totalSpent() {
  return CATEGORIES.reduce(function (s, c) { return s + (STATE.spent[c.key] || 0); }, 0);
}

function categoryByKey(key) {
  for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].key === key) return CATEGORIES[i];
  return null;
}

function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function money0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

function pct(part, whole) {
  if (!whole) return 0;
  return Math.round(part / whole * 100);
}

function kindTotals(kind) {
  var b = 0, s = 0;
  CATEGORIES.forEach(function (c) {
    if (c.kind !== kind) return;
    b += STATE.budgets[c.key] || 0;
    s += STATE.spent[c.key] || 0;
  });
  return { budget: b, spent: s };
}

function fmtDate(iso) {
  var parts = iso.split('-');
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
}
