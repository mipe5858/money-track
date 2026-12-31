import { seedVault } from './data.js';

const STORAGE_KEY = 'money-track-transactions-v2';
const LEGACY_STORAGE_KEY = 'money-track-transactions-v1';
const APPEARANCE_KEY = 'money-track-appearance-v1';
const LOCAL_VAULT_KEY = 'money-track-vault-v1';
const SYNC_META_KEY = 'money-track-sync-v1';
const SYNC_AUTH_SALT = 'money-track-sync-auth-v1';
const SYNC_AUTH_ITERATIONS = 100000;
const VAULT_ITERATIONS = 600000;
const RESET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbysqU9BVnK3br-qtdjq3CvNnoKCp6kP2KXQY6YyxCvou6nP-2oWBRbb3ZfS0gnXSolCiA/exec';

const CATEGORIES = {
  expense: [
    { id: 'makan', name: 'Makan', icon: '🍽️' },
    { id: 'minum', name: 'Minum', icon: '🥤' },
    { id: 'transportasi', name: 'Transportasi', icon: '🚌' },
    { id: 'tagihan', name: 'Tagihan & Utilitas', icon: '💡' },
    { id: 'kesehatan', name: 'Kesehatan', icon: '🩺' },
    { id: 'hiburan', name: 'Hiburan', icon: '🎬' },
    { id: 'belanja-pribadi', name: 'Belanja Pribadi', icon: '🛍️' },
  ],
  income: [
    { id: 'salary', name: 'Gaji', icon: '💼' },
    { id: 'business', name: 'Usaha', icon: '🏪' },
    { id: 'freelance', name: 'Freelance', icon: '🛠️' },
    { id: 'investment', name: 'Investasi', icon: '📈' },
    { id: 'gift', name: 'Hadiah / Pemberian', icon: '🎁' },
    { id: 'other-income', name: 'Lainnya', icon: '📦' },
  ],
};

const SOURCE_OPTIONS = ['BCA', 'Sinarmas', 'Permata', 'Jenius', 'Blu BCA'];

const SOURCE_ICONS = {
  BCA: '🏦',
  Jenius: '💳',
  Permata: '💎',
  Sinarmas: '📲',
  'Blu BCA': '🔷',
};

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});
const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const shortDateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const els = {
  fromDate: document.getElementById('fromDate'),
  toDate: document.getElementById('toDate'),
  searchInput: document.getElementById('searchInput'),
  resetFilters: document.getElementById('resetFilters'),
  presetButtons: [...document.querySelectorAll('[data-preset]')],
  categoryMulti: document.getElementById('categoryMulti'),
  categoryMenu: document.querySelector('#categoryMulti .multi-menu'),
  sourceMulti: document.getElementById('sourceMulti'),
  sourceMenu: document.querySelector('#sourceMulti .multi-menu'),
  activeFilters: document.getElementById('activeFilters'),
  periodLabel: document.getElementById('periodLabel'),
  savingTotal: document.getElementById('savingTotal'),
  savingNote: document.getElementById('savingNote'),
  incomeTotal: document.getElementById('incomeTotal'),
  expenseTotal: document.getElementById('expenseTotal'),
  tabExpense: document.getElementById('tabExpense'),
  tabIncome: document.getElementById('tabIncome'),
  breakdownList: document.getElementById('breakdownList'),
  sourceList: document.getElementById('sourceList'),
  transactionList: document.getElementById('transactionList'),
  transactionCount: document.getElementById('transactionCount'),
  addButton: document.getElementById('addButton'),
  dialog: document.getElementById('transactionDialog'),
  form: document.getElementById('transactionForm'),
  dialogTitle: document.getElementById('dialogTitle'),
  closeDialog: document.getElementById('closeDialog'),
  typeExpense: document.getElementById('typeExpense'),
  typeIncome: document.getElementById('typeIncome'),
  amountInput: document.getElementById('amountInput'),
  categorySelect: document.getElementById('categorySelect'),
  nameSelect: document.getElementById('nameSelect'),
  sourceSelect: document.getElementById('sourceSelect'),
  dateInput: document.getElementById('dateInput'),
  noteInput: document.getElementById('noteInput'),
  formError: document.getElementById('formError'),
  deleteButton: document.getElementById('deleteButton'),
  header: document.getElementById('appHeader'),
  main: document.getElementById('appMain'),
  scrollProgress: document.getElementById('scrollProgress'),
  lockScreen: document.getElementById('lockScreen'),
  unlockForm: document.getElementById('unlockForm'),
  passphraseInput: document.getElementById('passphraseInput'),
  togglePassphrase: document.getElementById('togglePassphrase'),
  lockError: document.getElementById('lockError'),
  lockNotice: document.getElementById('lockNotice'),
  forgotPasswordButton: document.getElementById('forgotPasswordButton'),
  unlockButton: document.getElementById('unlockButton'),
  lockButton: document.getElementById('lockButton'),
  themeToggle: document.getElementById('themeToggle'),
  appearanceButton: document.getElementById('appearanceButton'),
  appearancePanel: document.getElementById('appearancePanel'),
  closeAppearance: document.getElementById('closeAppearance'),
  themeButtons: [...document.querySelectorAll('[data-theme-mode]')],
  transparencyRange: document.getElementById('transparencyRange'),
  transparencyValue: document.getElementById('transparencyValue'),
  tickerTrack: document.getElementById('tickerTrack'),
  changePasswordButton: document.getElementById('changePasswordButton'),
  syncStatus: document.getElementById('syncStatus'),
  syncNowButton: document.getElementById('syncNowButton'),
  mergeOldSyncButton: document.getElementById('mergeOldSyncButton'),
  connectDeviceButton: document.getElementById('connectDeviceButton'),
  showPairingButton: document.getElementById('showPairingButton'),
  pairingCodeBox: document.getElementById('pairingCodeBox'),
  pairingCodeValue: document.getElementById('pairingCodeValue'),
  copyPairingCode: document.getElementById('copyPairingCode'),
  mergeSyncDialog: document.getElementById('mergeSyncDialog'),
  mergeSyncForm: document.getElementById('mergeSyncForm'),
  closeMergeSyncDialog: document.getElementById('closeMergeSyncDialog'),
  cancelMergeSync: document.getElementById('cancelMergeSync'),
  oldSyncPassphrase: document.getElementById('oldSyncPassphrase'),
  mergeSyncError: document.getElementById('mergeSyncError'),
  mergeSyncSubmitButton: document.getElementById('mergeSyncSubmitButton'),
  pairSyncDialog: document.getElementById('pairSyncDialog'),
  pairSyncForm: document.getElementById('pairSyncForm'),
  closePairSyncDialog: document.getElementById('closePairSyncDialog'),
  cancelPairSync: document.getElementById('cancelPairSync'),
  pairSyncNote: document.getElementById('pairSyncNote'),
  pairPasswordFields: document.getElementById('pairPasswordFields'),
  pairNewPassphrase: document.getElementById('pairNewPassphrase'),
  pairConfirmPassphrase: document.getElementById('pairConfirmPassphrase'),
  pairingCodeInput: document.getElementById('pairingCodeInput'),
  pairSyncError: document.getElementById('pairSyncError'),
  pairSyncSubmitButton: document.getElementById('pairSyncSubmitButton'),
  linkDeviceButton: document.getElementById('linkDeviceButton'),
  passwordDialog: document.getElementById('passwordDialog'),
  passwordForm: document.getElementById('passwordForm'),
  closePasswordDialog: document.getElementById('closePasswordDialog'),
  cancelPasswordChange: document.getElementById('cancelPasswordChange'),
  currentPassphrase: document.getElementById('currentPassphrase'),
  newPassphrase: document.getElementById('newPassphrase'),
  confirmPassphrase: document.getElementById('confirmPassphrase'),
  passwordError: document.getElementById('passwordError'),
  passwordSuccess: document.getElementById('passwordSuccess'),
  savePasswordButton: document.getElementById('savePasswordButton'),
  resetDialog: document.getElementById('resetDialog'),
  resetForm: document.getElementById('resetForm'),
  closeResetDialog: document.getElementById('closeResetDialog'),
  cancelReset: document.getElementById('cancelReset'),
  resetEmail: document.getElementById('resetEmail'),
  resetCodeSection: document.getElementById('resetCodeSection'),
  resetCode: document.getElementById('resetCode'),
  resetNewPassphrase: document.getElementById('resetNewPassphrase'),
  resetConfirmPassphrase: document.getElementById('resetConfirmPassphrase'),
  resetError: document.getElementById('resetError'),
  resetSuccess: document.getElementById('resetSuccess'),
  resetSubmitButton: document.getElementById('resetSubmitButton'),
  resendResetCodeButton: document.getElementById('resendResetCodeButton'),
};

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const appearance = loadAppearance();

const today = new Date();
const defaultFrom = toDateString(startOfMonth(today));
const defaultTo = toDateString(new Date(today.getFullYear(), today.getMonth() + 1, 0));

const state = {
  from: defaultFrom,
  to: defaultTo,
  search: '',
  categories: new Set(),
  sources: new Set(),
  breakdownType: 'expense',
};

let transactions = [];
let appStarted = false;
let sessionPassphrase = '';
let sessionSyncKey = '';
let sessionSyncAuth = '';
let syncBusy = false;
let syncQueuePush = false;
let syncQueuePull = false;
let syncPushTimer = 0;
let syncCheckTimer = 0;
let localChangeVersion = 0;

let formType = 'expense';
let editingId = null;

function loadAppearance() {
  const fallback = { mode: 'auto', transparency: 55 };
  try {
    const raw = localStorage.getItem(APPEARANCE_KEY);
    if (!raw) return fallback;
    const saved = JSON.parse(raw);
    const mode = saved && ['auto', 'light', 'dark'].includes(saved.mode) ? saved.mode : 'auto';
    const rawValue = Number(saved && saved.transparency);
    const transparency = Number.isFinite(rawValue) ? Math.min(100, Math.max(0, rawValue)) : 55;
    return { mode, transparency };
  } catch {
    return fallback;
  }
}

function saveAppearance() {
  try {
    localStorage.setItem(APPEARANCE_KEY, JSON.stringify(appearance));
  } catch {
  }
}

function resolveTheme() {
  if (appearance.mode !== 'auto') return appearance.mode;
  return systemTheme.matches ? 'dark' : 'light';
}

function applyAppearance() {
  const root = document.documentElement;
  const theme = resolveTheme();
  root.dataset.theme = theme;
  root.style.setProperty('--transparency', String(appearance.transparency / 100));

  const themeColor = document.getElementById('themeColor');
  if (themeColor) themeColor.setAttribute('content', theme === 'dark' ? '#040711' : '#e8f0fb');

  if (els.themeToggle) {
    els.themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
  }

  for (const button of els.themeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.themeMode === appearance.mode));
  }

  if (els.transparencyRange) {
    els.transparencyRange.value = String(appearance.transparency);
    els.transparencyRange.style.setProperty('--fill', `${appearance.transparency}%`);
  }
  if (els.transparencyValue) els.transparencyValue.textContent = `${appearance.transparency}%`;
}

function setAppearanceMode(mode) {
  if (!['auto', 'light', 'dark'].includes(mode)) return;
  appearance.mode = mode;
  saveAppearance();
  applyAppearance();
}

function setTransparency(value) {
  const next = Number(value);
  if (!Number.isFinite(next)) return;
  appearance.transparency = Math.min(100, Math.max(0, Math.round(next)));
  saveAppearance();
  applyAppearance();
}

function closeAppearancePanel() {
  if (!els.appearancePanel) return;
  els.appearancePanel.hidden = true;
  els.appearanceButton.setAttribute('aria-expanded', 'false');
}

function toggleAppearancePanel() {
  if (!els.appearancePanel) return;
  const willOpen = els.appearancePanel.hidden;
  closeMenus();
  els.appearancePanel.hidden = !willOpen;
  els.appearanceButton.setAttribute('aria-expanded', String(willOpen));
}

function setupAppearance() {
  applyAppearance();

  els.themeToggle.addEventListener('click', () => {
    setAppearanceMode(resolveTheme() === 'dark' ? 'light' : 'dark');
  });

  els.appearanceButton.addEventListener('click', (event) => {
    event.stopPropagation();
    updateSyncConnectionUi();
    toggleAppearancePanel();
  });

  els.closeAppearance.addEventListener('click', closeAppearancePanel);

  for (const button of els.themeButtons) {
    button.addEventListener('click', () => setAppearanceMode(button.dataset.themeMode));
  }

  els.transparencyRange.addEventListener('input', () => {
    setTransparency(els.transparencyRange.value);
  });

  systemTheme.addEventListener('change', () => {
    if (appearance.mode === 'auto') applyAppearance();
  });
}

let scrollTicking = false;

function updateScrollUi() {
  const scrolled = window.scrollY > 18;
  els.header.classList.toggle('is-scrolled', scrolled);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  els.scrollProgress.style.transform = `scaleX(${progress})`;
  scrollTicking = false;
}

function setupScrollUi() {
  updateScrollUi();
  window.addEventListener(
    'scroll',
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(updateScrollUi);
    },
    { passive: true },
  );
  window.addEventListener('resize', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(updateScrollUi);
  });
}

function setupReveals() {
  const items = [...document.querySelectorAll('.reveal')];
  if (!('IntersectionObserver' in window) || reducedMotion.matches) {
    for (const item of items) item.classList.add('is-visible');
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
  );

  for (const item of items) observer.observe(item);

  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    for (const item of items) {
      item.classList.add('is-visible');
      observer.unobserve(item);
    }
  });
}

function setupTilt() {
  for (const card of document.querySelectorAll('[data-tilt]')) {
    if (card.classList.contains('transactions-panel')) continue;
    const strength = Number(card.dataset.tiltStrength) || 4;
    let frame = 0;
    let pending = null;

    const resetTilt = () => {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      pending = null;
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    };

    const applyTilt = () => {
      frame = 0;
      if (!pending) return;
      const { x, y } = pending;
      pending = null;
      card.classList.add('is-tilting');
      card.style.setProperty('--rx', `${((0.5 - y) * strength).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((x - 0.5) * strength * 1.35).toFixed(2)}deg`);
      card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    };

    card.addEventListener('pointermove', (event) => {
      if (!finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;
      if (event.target instanceof Element && event.target.closest('input, select, button, label, textarea')) {
        resetTilt();
        return;
      }
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pending = {
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
      };
      if (!frame) frame = requestAnimationFrame(applyTilt);
    });

    card.addEventListener('pointerleave', resetTilt);
    card.addEventListener('pointercancel', resetTilt);
  }

  let pointerFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  const applyPointer = () => {
    pointerFrame = 0;
    document.documentElement.style.setProperty('--pointer-x', pointerX);
    document.documentElement.style.setProperty('--pointer-y', pointerY);
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      if (!finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;
      pointerX = ((event.clientX / window.innerWidth) - 0.5).toFixed(3);
      pointerY = ((event.clientY / window.innerHeight) - 0.5).toFixed(3);
      if (!pointerFrame) pointerFrame = requestAnimationFrame(applyPointer);
    },
    { passive: true },
  );
}

function pad(number) {
  return String(number).padStart(2, '0');
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseDateString(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatAmountInput(value) {
  const digits = value.replace(/\D/g, '');
  return digits ? Number(digits).toLocaleString('id-ID') : '';
}

function getCategory(type, id) {
  return CATEGORIES[type].find((category) => category.id === id) || { id, name: 'Lainnya', icon: '📦' };
}

function getAnyCategory(id) {
  return CATEGORIES.expense.find((category) => category.id === id) || CATEGORIES.income.find((category) => category.id === id) || null;
}

function sourceIcon(source) {
  return SOURCE_ICONS[source] || '👛';
}

function normalizeTransaction(tx) {
  return {
    ...tx,
    name: typeof tx.name === 'string' ? tx.name : '',
    source: typeof tx.source === 'string' ? tx.source : '',
  };
}

function migrateLegacyTransaction(tx) {
  if (typeof tx.source === 'string') return normalizeTransaction(tx);
  let note = typeof tx.note === 'string' ? tx.note : '';
  let source = '';
  const match = note.match(/ \(([^()]+)\)$/);
  if (match) {
    source = match[1];
    note = note.slice(0, match.index).trim();
  }
  return normalizeTransaction({ ...tx, note, source });
}

function isTransaction(tx) {
  return (
    tx &&
    typeof tx === 'object' &&
    typeof tx.id === 'string' &&
    (tx.type === 'income' || tx.type === 'expense') &&
    typeof tx.amount === 'number' &&
    tx.amount > 0 &&
    typeof tx.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(tx.date) &&
    typeof tx.category === 'string'
  );
}

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(normalizeTransaction).filter(isTransaction) : [];
    }
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw !== null) {
      const parsed = JSON.parse(legacyRaw);
      if (Array.isArray(parsed)) return parsed.map(migrateLegacyTransaction).filter(isTransaction);
    }
    return null;
  } catch {
    return null;
  }
}

function persistTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch {
    /* penyimpanan tidak tersedia: data tetap ada selama halaman terbuka */
  }
}

function saveTransactions({ sync = true } = {}) {
  persistTransactions();
  if (!sync || !appStarted || !sessionPassphrase || !sessionSyncAuth) return;
  const meta = readSyncMeta();
  meta.dirty = true;
  writeSyncMeta(meta);
  localChangeVersion += 1;
  scheduleSyncPush();
}

function normalizeDeletedMap(value) {
  const result = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
  for (const [id, timestamp] of Object.entries(value)) {
    const time = Number(timestamp);
    if (typeof id === 'string' && id && Number.isFinite(time) && time > 0) result[id] = time;
  }
  return result;
}

function emptySyncMeta() {
  return { revision: 0, updatedAt: 0, lastSyncedAt: 0, dirty: false, deleted: {}, pendingOldAuth: '' };
}

function readSyncMeta() {
  const fallback = emptySyncMeta();
  try {
    const raw = localStorage.getItem(SYNC_META_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const revision = Number(parsed.revision);
    const updatedAt = Number(parsed.updatedAt);
    const lastSyncedAt = Number(parsed.lastSyncedAt);
    return {
      revision: Number.isInteger(revision) && revision > 0 ? revision : 0,
      updatedAt: Number.isFinite(updatedAt) && updatedAt > 0 ? updatedAt : 0,
      lastSyncedAt: Number.isFinite(lastSyncedAt) && lastSyncedAt > 0 ? lastSyncedAt : 0,
      dirty: parsed.dirty === true,
      deleted: normalizeDeletedMap(parsed.deleted),
      pendingOldAuth: typeof parsed.pendingOldAuth === 'string' ? parsed.pendingOldAuth : '',
    };
  } catch {
    return fallback;
  }
}

function writeSyncMeta(meta) {
  try {
    localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
    return true;
  } catch {
    return false;
  }
}

function transactionTimestamp(tx) {
  const updatedAt = Number(tx && tx.updatedAt);
  if (Number.isFinite(updatedAt) && updatedAt > 0) return updatedAt;
  const createdAt = Number(tx && tx.createdAt);
  if (Number.isFinite(createdAt) && createdAt > 0) return createdAt;
  return 0;
}

function mergeVaultData(localTransactions, localDeleted, remoteTransactions, remoteDeleted) {
  const deleted = normalizeDeletedMap(remoteDeleted);
  for (const [id, timestamp] of Object.entries(normalizeDeletedMap(localDeleted))) {
    if (!deleted[id] || timestamp > deleted[id]) deleted[id] = timestamp;
  }

  const merged = new Map();
  const consider = (tx, preferNew) => {
    if (!tx || typeof tx.id !== 'string') return;
    if (deleted[tx.id] && deleted[tx.id] >= transactionTimestamp(tx)) return;
    const existing = merged.get(tx.id);
    if (!existing) {
      merged.set(tx.id, tx);
      return;
    }
    const oldTime = transactionTimestamp(existing);
    const newTime = transactionTimestamp(tx);
    if (newTime > oldTime || (newTime === oldTime && preferNew)) merged.set(tx.id, tx);
  };

  for (const tx of remoteTransactions) consider(tx, false);
  for (const tx of localTransactions) consider(tx, true);
  return { transactions: [...merged.values()], deleted };
}

function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function bytesToBase64(bytes) {
  let binary = '';
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return btoa(binary);
}

function normalizePassphrase(value) {
  return value.trim().replace(/\s+/g, '').toUpperCase();
}

function toDecryptableVault(vault) {
  if (
    !vault ||
    typeof vault !== 'object' ||
    typeof vault.salt !== 'string' ||
    typeof vault.iv !== 'string' ||
    typeof vault.ciphertext !== 'string' ||
    !Number.isInteger(vault.iterations) ||
    vault.iterations < 1
  ) {
    return null;
  }
  return {
    salt: vault.salt,
    iv: vault.iv,
    ciphertext: vault.ciphertext,
    iterations: vault.iterations,
  };
}

async function deriveVaultKey(passphrase, salt, iterations) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt', 'encrypt'],
  );
}

async function decryptVaultData(vault, passphrase) {
  const cleanVault = toDecryptableVault(vault);
  if (!cleanVault) throw new Error('Vault tidak valid.');
  const key = await deriveVaultKey(passphrase, base64ToBytes(cleanVault.salt), cleanVault.iterations);
  const plainBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: base64ToBytes(cleanVault.iv), tagLength: 128 },
    key,
    base64ToBytes(cleanVault.ciphertext),
  );
  const parsed = JSON.parse(new TextDecoder().decode(plainBuffer));
  if (Array.isArray(parsed)) {
    return {
      transactions: parsed.map(normalizeTransaction).filter(isTransaction),
      deleted: {},
      syncKey: '',
    };
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.transactions)) {
    throw new Error('Data tidak dapat dibaca.');
  }
  return {
    transactions: parsed.transactions.map(normalizeTransaction).filter(isTransaction),
    deleted: normalizeDeletedMap(parsed.deleted),
    syncKey: typeof parsed.syncKey === 'string' ? parsed.syncKey : '',
  };
}

async function decryptVault(vault, passphrase) {
  return (await decryptVaultData(vault, passphrase)).transactions;
}

async function encryptVault(data, passphrase) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveVaultKey(passphrase, salt, VAULT_ITERATIONS);
  const plainBuffer = new TextEncoder().encode(JSON.stringify(data));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, tagLength: 128 },
    key,
    plainBuffer,
  );
  return {
    version: 1,
    iterations: VAULT_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
  };
}

async function decryptSeed(passphrase) {
  return decryptVault(seedVault, passphrase);
}

function readLocalVault() {
  try {
    const raw = localStorage.getItem(LOCAL_VAULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return toDecryptableVault(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeLocalVault(vault) {
  try {
    localStorage.setItem(LOCAL_VAULT_KEY, JSON.stringify(vault));
    return true;
  } catch {
    return false;
  }
}

async function deriveSyncAuth(passphrase) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(SYNC_AUTH_SALT),
      iterations: SYNC_AUTH_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  return bytesToBase64(new Uint8Array(bits));
}

async function postSyncAction(action, payload, timeoutMs = 12000) {
  if (!RESET_ENDPOINT) {
    const error = new Error('Layanan sinkron belum diatur.');
    error.code = 'unsupported';
    throw error;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(RESET_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify({ action, ...payload }),
      signal: controller.signal,
      redirect: 'follow',
    });
  } catch {
    const error = new Error('Tidak dapat terhubung ke layanan sinkron.');
    error.code = 'network';
    throw error;
  } finally {
    clearTimeout(timer);
  }

  let data;
  try {
    data = JSON.parse(await response.text());
  } catch {
    const error = new Error('Jawaban layanan sinkron tidak bisa dibaca.');
    error.code = response.ok ? 'server' : 'unsupported';
    throw error;
  }
  if (!response.ok || !data || !data.ok) {
    const message = (data && data.error) || 'Permintaan sinkron gagal.';
    const error = new Error(message);
    error.code = (data && data.code) || (message === 'Permintaan tidak dikenal.' ? 'unsupported' : 'server');
    error.payload = data || null;
    throw error;
  }
  return data;
}

function setSyncStatus(kind, text) {
  if (!els.syncStatus) return;
  const labels = {
    syncing: 'Menyinkronkan perubahan...',
    synced: 'Semua perubahan sudah tersinkron.',
    local: 'Tersimpan di perangkat ini. Sinkron akan dicoba lagi saat tersambung.',
    auth: 'Sinkron terhenti: kata sandi di perangkat lain sudah berubah.',
    unsupported: 'Sinkron antar perangkat belum aktif. Layanan Google Apps Script perlu diperbarui.',
    error: 'Belum tersinkron. Akan dicoba lagi.',
  };
  els.syncStatus.textContent = text || labels[kind] || labels.error;
  els.syncStatus.dataset.state = kind;
}

function handleSyncError(error) {
  if (!error) {
    setSyncStatus('error');
    return;
  }
  if (error.code === 'auth') {
    setSyncStatus('auth');
  } else if (error.code === 'unsupported') {
    setSyncStatus('unsupported');
  } else if (error.code === 'network') {
    setSyncStatus('local');
  } else {
    setSyncStatus('error', error.message || 'Belum tersinkron. Akan dicoba lagi.');
  }
}

function refreshAfterSyncChange() {
  if (!appStarted) return;
  refreshSourceOptions();
  render();
}

async function syncPushNow() {
  if (!appStarted || !sessionPassphrase || !sessionSyncAuth) return;
  if (syncBusy) {
    syncQueuePush = true;
    return;
  }
  if (syncPushTimer) {
    clearTimeout(syncPushTimer);
    syncPushTimer = 0;
  }

  syncBusy = true;
  setSyncStatus('syncing');
  let finished = false;
  try {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const meta = readSyncMeta();
      const changeVersion = localChangeVersion;
      const payloadTransactions = transactions.map((tx) => ({ ...tx }));
      const payloadDeleted = { ...meta.deleted };
      const syncSecret = sessionSyncKey || sessionPassphrase;
      const usePendingAuth = Boolean(meta.pendingOldAuth);
      const vault = await encryptVault({ transactions: payloadTransactions, deleted: payloadDeleted }, syncSecret);
      let data;
      try {
        data = await postSyncAction('syncPush', {
          auth: usePendingAuth ? meta.pendingOldAuth : sessionSyncAuth,
          newAuth: usePendingAuth ? sessionSyncAuth : undefined,
          expectedRevision: meta.revision,
          vault,
        });
      } catch (error) {
        if (error.code === 'auth' && usePendingAuth) {
          const current = readSyncMeta();
          if (current.pendingOldAuth) {
            current.pendingOldAuth = '';
            writeSyncMeta(current);
            continue;
          }
        }
        if (error.code === 'conflict' && error.payload && error.payload.vault && !usePendingAuth && attempt < 2) {
          const remote = await decryptVaultData(error.payload.vault, syncSecret);
          const merged = mergeVaultData(transactions, meta.deleted, remote.transactions, remote.deleted);
          transactions = merged.transactions;
          persistTransactions();
          const current = readSyncMeta();
          current.revision = Number(error.payload.revision) || 0;
          current.updatedAt = Number(error.payload.updatedAt) || 0;
          current.dirty = true;
          current.deleted = merged.deleted;
          writeSyncMeta(current);
          refreshAfterSyncChange();
          continue;
        }
        throw error;
      }

      const currentMeta = readSyncMeta();
      const changedMeanwhile = localChangeVersion !== changeVersion;
      const nextMeta = {
        revision: Number(data.revision) || 0,
        updatedAt: Number(data.updatedAt) || 0,
        lastSyncedAt: Date.now(),
        dirty: changedMeanwhile,
        deleted: changedMeanwhile ? currentMeta.deleted : payloadDeleted,
        pendingOldAuth: '',
      };
      const localVault = await encryptVault(
        {
          transactions: payloadTransactions,
          deleted: payloadDeleted,
          syncKey: sessionSyncKey || sessionPassphrase,
        },
        sessionPassphrase,
      );
      writeLocalVault(localVault);
      writeSyncMeta(nextMeta);
      if (changedMeanwhile) syncQueuePush = true;
      else setSyncStatus('synced');
      finished = true;
      break;
    }
    if (!finished) {
      const error = new Error('Sinkron gagal karena data terus berubah. Coba lagi.');
      error.code = 'conflict';
      throw error;
    }
  } catch (error) {
    handleSyncError(error);
  } finally {
    syncBusy = false;
    if (syncQueuePush) {
      syncQueuePush = false;
      syncPushNow();
    } else if (syncQueuePull) {
      syncQueuePull = false;
      syncPullNow();
    }
  }
}

async function syncPullNow() {
  if (!appStarted || !sessionPassphrase || !sessionSyncAuth) return;
  if (els.dialog.open || els.passwordDialog.open || els.resetDialog.open || els.mergeSyncDialog.open || els.pairSyncDialog.open) return;
  if (syncBusy) {
    syncQueuePull = true;
    return;
  }
  if (syncCheckTimer) {
    clearTimeout(syncCheckTimer);
    syncCheckTimer = 0;
  }

  syncBusy = true;
  let shouldPush = false;
  try {
    const metaBefore = readSyncMeta();
    if (metaBefore.pendingOldAuth) {
      shouldPush = true;
    } else {
      const data = await postSyncAction('syncPull', { auth: sessionSyncAuth });
      if (!data.exists) {
        shouldPush = true;
      } else {
        const remoteRevision = Number(data.revision) || 0;
        const meta = readSyncMeta();
        if (remoteRevision > meta.revision) {
          const syncSecret = sessionSyncKey || sessionPassphrase;
          const remote = await decryptVaultData(data.vault, syncSecret);
          if (meta.dirty || meta.revision === 0) {
            const merged = mergeVaultData(transactions, meta.deleted, remote.transactions, remote.deleted);
            transactions = merged.transactions;
            persistTransactions();
            writeSyncMeta({
              ...meta,
              revision: remoteRevision,
              updatedAt: Number(data.updatedAt) || 0,
              dirty: true,
              deleted: merged.deleted,
            });
            refreshAfterSyncChange();
            shouldPush = true;
          } else {
            transactions = remote.transactions;
            persistTransactions();
            const localVault = await encryptVault(
              {
                transactions,
                deleted: remote.deleted,
                syncKey: syncSecret,
              },
              sessionPassphrase,
            );
            writeLocalVault(localVault);
            writeSyncMeta({
              revision: remoteRevision,
              updatedAt: Number(data.updatedAt) || 0,
              lastSyncedAt: Date.now(),
              dirty: false,
              deleted: remote.deleted,
              pendingOldAuth: '',
            });
            refreshAfterSyncChange();
            setSyncStatus('synced');
          }
        } else if (meta.dirty || remoteRevision < meta.revision) {
          shouldPush = true;
        } else {
          setSyncStatus('synced');
        }
      }
    }
  } catch (error) {
    handleSyncError(error);
  } finally {
    syncBusy = false;
    if (shouldPush) syncPushNow();
    else if (syncQueuePush) {
      syncQueuePush = false;
      syncPushNow();
    } else if (syncQueuePull) {
      syncQueuePull = false;
      syncPullNow();
    }
  }
}

function scheduleSyncPush() {
  if (!appStarted || !sessionPassphrase || !sessionSyncAuth) return;
  setSyncStatus('syncing');
  if (syncPushTimer) clearTimeout(syncPushTimer);
  syncPushTimer = setTimeout(() => {
    syncPushTimer = 0;
    syncPushNow();
  }, 150);
}

function scheduleSyncCheck(delay = 300) {
  if (!appStarted || !sessionPassphrase || !sessionSyncAuth || document.hidden) return;
  if (syncPushTimer) return;
  if (syncCheckTimer) clearTimeout(syncCheckTimer);
  syncCheckTimer = setTimeout(() => {
    syncCheckTimer = 0;
    if (document.hidden || !appStarted) return;
    if (els.dialog.open || els.passwordDialog.open || els.resetDialog.open || els.mergeSyncDialog.open || els.pairSyncDialog.open) return;
    if (readSyncMeta().pendingOldAuth) syncPushNow();
    else syncPullNow();
  }, delay);
}

function waitForSyncIdle(timeout = 20000) {
  return new Promise((resolve) => {
    const start = Date.now();
    const check = () => {
      if ((!syncBusy && !syncQueuePush && !syncQueuePull) || Date.now() - start > timeout) {
        resolve();
      } else {
        setTimeout(check, 100);
      }
    };
    setTimeout(check, 80);
  });
}

async function handleManualSync() {
  if (!appStarted || !sessionPassphrase || !sessionSyncAuth) return;
  if (els.syncNowButton) {
    els.syncNowButton.disabled = true;
    els.syncNowButton.textContent = 'Menyinkronkan...';
  }
  setSyncStatus('syncing');
  try {
    if (syncPushTimer) {
      clearTimeout(syncPushTimer);
      syncPushTimer = 0;
    }
    if (syncBusy) {
      syncQueuePull = true;
      await waitForSyncIdle();
    } else {
      await syncPullNow();
      await waitForSyncIdle();
    }
  } finally {
    if (els.syncNowButton) {
      els.syncNowButton.disabled = false;
      els.syncNowButton.textContent = 'Sinkronkan sekarang';
    }
  }
}

function generateSyncKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function hasSeparateSyncKey() {
  return Boolean(sessionSyncKey && sessionSyncKey !== sessionPassphrase);
}

function updateSyncConnectionUi() {
  if (!els.showPairingButton || !els.pairingCodeBox) return;
  const separate = hasSeparateSyncKey();
  if (els.mergeOldSyncButton) els.mergeOldSyncButton.hidden = separate;
  els.showPairingButton.hidden = !separate;
  if (!separate) {
    els.pairingCodeBox.hidden = true;
    els.pairingCodeValue.textContent = '';
  }
  els.showPairingButton.textContent = els.pairingCodeBox.hidden
    ? 'Tampilkan kode penghubung'
    : 'Sembunyikan kode penghubung';
}

function showMergeSyncError(message) {
  els.mergeSyncError.textContent = message;
  els.mergeSyncError.hidden = false;
}

function openMergeSyncDialog() {
  closeAppearancePanel();
  els.mergeSyncError.textContent = '';
  els.mergeSyncError.hidden = true;
  els.oldSyncPassphrase.value = '';
  els.mergeSyncDialog.showModal();
  els.oldSyncPassphrase.focus();
}

function closeMergeSyncDialog() {
  els.oldSyncPassphrase.value = '';
  els.mergeSyncError.textContent = '';
  els.mergeSyncError.hidden = true;
  if (els.mergeSyncDialog.open) els.mergeSyncDialog.close();
}

async function handleMergeOldSync(event) {
  event.preventDefault();
  els.mergeSyncError.textContent = '';
  els.mergeSyncError.hidden = true;
  if (!sessionPassphrase || !crypto || !crypto.subtle) return;
  const oldPassphrase = normalizePassphrase(els.oldSyncPassphrase.value);
  if (!oldPassphrase) {
    showMergeSyncError('Masukkan kata sandi data lama.');
    els.oldSyncPassphrase.focus();
    return;
  }

  els.mergeSyncSubmitButton.disabled = true;
  els.mergeSyncSubmitButton.textContent = 'Menggabungkan...';
  try {
    const oldAuth = await deriveSyncAuth(oldPassphrase);
    let remote;
    try {
      remote = await postSyncAction('syncPull', { auth: oldAuth });
    } catch (error) {
      if (error.code === 'auth' || error.code === 'invalid') {
        throw new Error('Kata sandi data lama salah.');
      }
      throw error;
    }
    if (!remote.exists || !remote.vault) {
      throw new Error('Data lama tidak ditemukan di layanan sinkron.');
    }
    let remoteData;
    try {
      remoteData = await decryptVaultData(remote.vault, oldPassphrase);
    } catch {
      throw new Error('Kata sandi data lama salah.');
    }

    const meta = readSyncMeta();
    let merged = mergeVaultData(transactions, meta.deleted, remoteData.transactions, remoteData.deleted);
    let revision = Number(remote.revision) || 0;
    const nextSyncKey = generateSyncKey();
    const nextAuth = await deriveSyncAuth(nextSyncKey);
    let remoteVault = await encryptVault(
      { transactions: merged.transactions, deleted: merged.deleted },
      nextSyncKey,
    );
    let pushed = null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        pushed = await postSyncAction('syncPush', {
          auth: oldAuth,
          newAuth: nextAuth,
          expectedRevision: revision,
          vault: remoteVault,
        });
        break;
      } catch (error) {
        if (
          error.code === 'conflict' &&
          error.payload &&
          error.payload.vault &&
          attempt < 2
        ) {
          let latest;
          try {
            latest = await decryptVaultData(error.payload.vault, oldPassphrase);
          } catch {
            throw new Error('Data lama berubah di perangkat lain. Coba lagi.');
          }
          merged = mergeVaultData(merged.transactions, merged.deleted, latest.transactions, latest.deleted);
          revision = Number(error.payload.revision) || 0;
          remoteVault = await encryptVault(
            { transactions: merged.transactions, deleted: merged.deleted },
            nextSyncKey,
          );
          continue;
        }
        throw error;
      }
    }
    if (!pushed) throw new Error('Data lama terus berubah. Coba lagi.');

    transactions = merged.transactions;
    persistTransactions();
    sessionSyncKey = nextSyncKey;
    sessionSyncAuth = nextAuth;
    const localVault = await encryptVault(
      { transactions, deleted: merged.deleted, syncKey: nextSyncKey },
      sessionPassphrase,
    );
    if (!writeLocalVault(localVault)) {
      throw new Error('Penyimpanan perangkat tidak tersedia.');
    }
    writeSyncMeta({
      revision: Number(pushed.revision) || 0,
      updatedAt: Number(pushed.updatedAt) || 0,
      lastSyncedAt: Date.now(),
      dirty: false,
      deleted: merged.deleted,
      pendingOldAuth: '',
    });
    refreshAfterSyncChange();
    setSyncStatus('synced', 'Data berhasil digabung. Tampilkan kode penghubung untuk perangkat lain.');
    closeMergeSyncDialog();
    updateSyncConnectionUi();
  } catch (error) {
    showMergeSyncError(error.message || 'Penggabungan gagal. Coba lagi.');
  } finally {
    els.mergeSyncSubmitButton.disabled = false;
    els.mergeSyncSubmitButton.textContent = 'Gabungkan data';
  }
}

function showPairSyncError(message) {
  els.pairSyncError.textContent = message;
  els.pairSyncError.hidden = false;
}

function openPairSyncDialog(fromSettings) {
  if (fromSettings) closeAppearancePanel();
  els.pairSyncDialog.dataset.mode = fromSettings ? 'settings' : 'lock';
  els.pairSyncError.textContent = '';
  els.pairSyncError.hidden = true;
  els.pairingCodeInput.value = '';
  els.pairNewPassphrase.value = '';
  els.pairConfirmPassphrase.value = '';
  els.pairPasswordFields.hidden = Boolean(fromSettings);
  els.pairNewPassphrase.required = !fromSettings;
  els.pairConfirmPassphrase.required = !fromSettings;
  els.pairSyncNote.textContent = fromSettings
    ? 'Masukkan kode penghubung dari perangkat lain. Kata sandi buka perangkat ini tidak berubah dan semua data akan disamakan.'
    : 'Tentukan kata sandi untuk perangkat ini, lalu masukkan kode penghubung dari perangkat yang sudah memakai data utama. Kata sandi tiap perangkat boleh berbeda.';
  els.pairSyncSubmitButton.textContent = fromSettings ? 'Hubungkan' : 'Hubungkan perangkat';
  els.pairSyncDialog.showModal();
  if (fromSettings) els.pairingCodeInput.focus();
  else els.pairNewPassphrase.focus();
}

function closePairSyncDialog() {
  els.pairingCodeInput.value = '';
  els.pairNewPassphrase.value = '';
  els.pairConfirmPassphrase.value = '';
  els.pairSyncError.textContent = '';
  els.pairSyncError.hidden = true;
  if (els.pairSyncDialog.open) els.pairSyncDialog.close();
}

async function handlePairDevice(event) {
  event.preventDefault();
  els.pairSyncError.textContent = '';
  els.pairSyncError.hidden = true;
  if (!globalThis.crypto || !crypto.subtle) {
    showPairSyncError('Fitur ini membutuhkan browser dengan koneksi aman (HTTPS).');
    return;
  }
  const fromSettings = els.pairSyncDialog.dataset.mode === 'settings';
  const pairingKey = els.pairingCodeInput.value.trim();
  if (!pairingKey) {
    showPairSyncError('Masukkan kode penghubung.');
    els.pairingCodeInput.focus();
    return;
  }

  let devicePassphrase = sessionPassphrase;
  let localData = null;
  if (!fromSettings) {
    const passphrase = normalizePassphrase(els.pairNewPassphrase.value);
    const confirmPassphrase = normalizePassphrase(els.pairConfirmPassphrase.value);
    if (passphrase.length < 8) {
      showPairSyncError('Kata sandi perangkat ini minimal 8 karakter.');
      els.pairNewPassphrase.focus();
      return;
    }
    if (passphrase !== confirmPassphrase) {
      showPairSyncError('Kata sandi dan ulangannya tidak sama.');
      els.pairConfirmPassphrase.focus();
      return;
    }
    devicePassphrase = passphrase;
    const localVault = readLocalVault();
    if (localVault) {
      try {
        localData = await decryptVaultData(localVault, passphrase);
      } catch {
        showPairSyncError('Kata sandi perangkat ini tidak cocok dengan data lokal. Gunakan kata sandi lama perangkat ini, lalu ubah setelah terhubung.');
        els.pairNewPassphrase.focus();
        return;
      }
    }
  } else {
    const meta = readSyncMeta();
    localData = { transactions, deleted: meta.deleted };
  }

  els.pairSyncSubmitButton.disabled = true;
  els.pairSyncSubmitButton.textContent = 'Menghubungkan...';
  try {
    const auth = await deriveSyncAuth(pairingKey);
    let remote;
    try {
      remote = await postSyncAction('syncPull', { auth }, 12000);
    } catch (error) {
      if (error.code === 'auth' || error.code === 'invalid') {
        throw new Error('Kode penghubung salah atau data utama belum tersedia.');
      }
      throw error;
    }
    if (!remote.exists || !remote.vault) {
      throw new Error('Data utama belum tersedia di layanan sinkron.');
    }
    let remoteData;
    try {
      remoteData = await decryptVaultData(remote.vault, pairingKey);
    } catch {
      throw new Error('Kode penghubung tidak cocok dengan data utama.');
    }
    const merged = localData
      ? mergeVaultData(localData.transactions, localData.deleted, remoteData.transactions, remoteData.deleted)
      : remoteData;
    const localVault = await encryptVault(
      { transactions: merged.transactions, deleted: merged.deleted, syncKey: pairingKey },
      devicePassphrase,
    );
    if (!writeLocalVault(localVault)) {
      throw new Error('Penyimpanan perangkat tidak tersedia.');
    }
    const nextAuth = await deriveSyncAuth(pairingKey);
    const meta = {
      revision: Number(remote.revision) || 0,
      updatedAt: Number(remote.updatedAt) || 0,
      lastSyncedAt: Date.now(),
      dirty: Boolean(localData),
      deleted: merged.deleted,
      pendingOldAuth: '',
    };
    transactions = merged.transactions;
    persistTransactions();
    writeSyncMeta(meta);
    sessionPassphrase = devicePassphrase;
    sessionSyncKey = pairingKey;
    sessionSyncAuth = nextAuth;
    closePairSyncDialog();
    if (!appStarted) {
      els.passphraseInput.value = '';
      setPassphraseVisible(false);
      startApp();
    } else {
      refreshAfterSyncChange();
    }
    updateSyncConnectionUi();
    if (localData) {
      syncPushNow();
    } else {
      setSyncStatus('synced');
    }
  } catch (error) {
    showPairSyncError(error.message || 'Gagal menghubungkan perangkat.');
  } finally {
    els.pairSyncSubmitButton.disabled = false;
    els.pairSyncSubmitButton.textContent =
      els.pairSyncDialog.dataset.mode === 'settings' ? 'Hubungkan' : 'Hubungkan perangkat';
  }
}

function setupSync() {
  if (els.mergeOldSyncButton) els.mergeOldSyncButton.addEventListener('click', openMergeSyncDialog);
  if (els.connectDeviceButton) els.connectDeviceButton.addEventListener('click', () => openPairSyncDialog(true));
  if (els.linkDeviceButton) els.linkDeviceButton.addEventListener('click', () => openPairSyncDialog(false));
  if (els.showPairingButton) {
    els.showPairingButton.addEventListener('click', () => {
      if (!hasSeparateSyncKey()) return;
      els.pairingCodeBox.hidden = !els.pairingCodeBox.hidden;
      els.pairingCodeValue.textContent = els.pairingCodeBox.hidden ? '' : sessionSyncKey;
      updateSyncConnectionUi();
    });
  }
  if (els.copyPairingCode) {
    els.copyPairingCode.addEventListener('click', async () => {
      if (!hasSeparateSyncKey()) return;
      try {
        await navigator.clipboard.writeText(sessionSyncKey);
        els.copyPairingCode.textContent = 'Kode tersalin';
      } catch {
        els.copyPairingCode.textContent = 'Pilih kode lalu salin manual';
      }
      setTimeout(() => {
        els.copyPairingCode.textContent = 'Salin kode';
      }, 1800);
    });
  }
  if (els.mergeSyncForm) {
    els.mergeSyncForm.addEventListener('submit', handleMergeOldSync);
    els.closeMergeSyncDialog.addEventListener('click', closeMergeSyncDialog);
    els.cancelMergeSync.addEventListener('click', closeMergeSyncDialog);
    els.mergeSyncDialog.addEventListener('click', (event) => {
      if (event.target === els.mergeSyncDialog) closeMergeSyncDialog();
    });
  }
  if (els.pairSyncForm) {
    els.pairSyncForm.addEventListener('submit', handlePairDevice);
    els.closePairSyncDialog.addEventListener('click', closePairSyncDialog);
    els.cancelPairSync.addEventListener('click', closePairSyncDialog);
    els.pairSyncDialog.addEventListener('click', (event) => {
      if (event.target === els.pairSyncDialog) closePairSyncDialog();
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) scheduleSyncCheck(200);
  });
  window.addEventListener('focus', () => scheduleSyncCheck(300));
  window.addEventListener('online', () => scheduleSyncCheck(100));
  if (els.syncNowButton) els.syncNowButton.addEventListener('click', handleManualSync);
  setInterval(() => {
    if (!document.hidden && appStarted) scheduleSyncCheck(0);
  }, 15000);
}

function syncAfterUnlock() {
  if (!sessionPassphrase || !sessionSyncAuth) return;
  if (readSyncMeta().pendingOldAuth) syncPushNow();
  else syncPullNow();
}

function clearLockError() {
  els.lockError.textContent = '';
  els.lockError.hidden = true;
  if (els.lockNotice) {
    els.lockNotice.textContent = '';
    els.lockNotice.hidden = true;
  }
}

function showLockError(message) {
  els.lockError.textContent = message;
  els.lockError.hidden = false;
}

function setPassphraseVisible(visible) {
  els.passphraseInput.type = visible ? 'text' : 'password';
  els.togglePassphrase.setAttribute('aria-pressed', String(visible));
  const label = visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi';
  els.togglePassphrase.setAttribute('aria-label', label);
  els.togglePassphrase.title = label;
}

function startApp() {
  if (appStarted) return;
  appStarted = true;
  els.lockScreen.hidden = true;
  els.header.hidden = false;
  els.main.hidden = false;
  els.addButton.hidden = false;
  els.dialog.hidden = false;
  els.passwordDialog.hidden = false;
  setupScrollUi();
  setupReveals();
  setupTilt();
  buildCategoryMenu();
  handleMenu(els.categoryMenu, state.categories);
  handleMenu(els.sourceMenu, state.sources);
  refreshSourceOptions();
  render();
  updateSyncConnectionUi();
}

async function handleUnlock(event) {
  event.preventDefault();
  clearLockError();

  if (!globalThis.crypto || !crypto.subtle) {
    showLockError('Login ini membutuhkan browser dengan koneksi aman (HTTPS).');
    return;
  }

  const passphrase = normalizePassphrase(els.passphraseInput.value);
  if (!passphrase) {
    showLockError('Masukkan kata sandi terlebih dahulu.');
    els.passphraseInput.focus();
    return;
  }

  els.unlockButton.disabled = true;
  els.unlockButton.textContent = 'Membuka...';

  try {
    const localVault = readLocalVault();
    let unlockedData = null;
    let remoteInfo = null;
    let remoteBlocked = false;
    let localDecryptFailed = false;
    let syncSecret = passphrase;

    if (localVault) {
      try {
        unlockedData = await decryptVaultData(localVault, passphrase);
        if (unlockedData.syncKey) syncSecret = unlockedData.syncKey;
      } catch {
        localDecryptFailed = true;
      }
    }

    if (!unlockedData) {
      try {
        const remoteAuth = await deriveSyncAuth(syncSecret);
        const remote = await postSyncAction('syncPull', { auth: remoteAuth }, 8000);
        if (remote.exists && remote.vault) {
          try {
            unlockedData = await decryptVaultData(remote.vault, syncSecret);
            if (unlockedData.syncKey) syncSecret = unlockedData.syncKey;
            remoteInfo = remote;
          } catch {
            remoteBlocked = true;
          }
        }
      } catch (error) {
        if (error && (error.code === 'auth' || error.code === 'invalid')) remoteBlocked = true;
      }
    }

    if (!unlockedData) {
      if (localVault || localDecryptFailed || remoteBlocked) {
        throw new Error('Kata sandi salah.');
      }
      unlockedData = { transactions: await decryptSeed(passphrase), deleted: {}, syncKey: '' };
    }

    sessionPassphrase = passphrase;
    sessionSyncKey = syncSecret;
    sessionSyncAuth = await deriveSyncAuth(sessionSyncKey);

    if (remoteInfo) {
      transactions = unlockedData.transactions;
      persistTransactions();
      const localVaultData = await encryptVault(
        { transactions, deleted: unlockedData.deleted, syncKey: sessionSyncKey },
        passphrase,
      );
      writeLocalVault(localVaultData);
      writeSyncMeta({
        revision: Number(remoteInfo.revision) || 0,
        updatedAt: Number(remoteInfo.updatedAt) || 0,
        lastSyncedAt: Date.now(),
        dirty: false,
        deleted: unlockedData.deleted,
        pendingOldAuth: '',
      });
    } else {
      const stored = loadTransactions();
      transactions = stored === null ? unlockedData.transactions : stored;
      if (stored === null) persistTransactions();
      if (Object.keys(unlockedData.deleted).length) {
        const meta = readSyncMeta();
        meta.deleted = { ...unlockedData.deleted, ...meta.deleted };
        writeSyncMeta(meta);
      }
    }

    els.passphraseInput.value = '';
    setPassphraseVisible(false);
    startApp();
    if (remoteInfo) setSyncStatus('synced');
    syncAfterUnlock();
  } catch {
    showLockError('Kata sandi salah. Coba lagi.');
    els.passphraseInput.select();
  } finally {
    els.unlockButton.disabled = false;
    els.unlockButton.textContent = 'Buka';
  }
}

function setupLockScreen() {
  els.unlockForm.addEventListener('submit', handleUnlock);

  els.togglePassphrase.addEventListener('click', () => {
    setPassphraseVisible(els.passphraseInput.type === 'password');
    els.passphraseInput.focus();
  });

  els.lockButton.addEventListener('click', () => {
    window.location.reload();
  });
}

let resetBusy = false;

function clearResetMessages() {
  els.resetError.textContent = '';
  els.resetError.hidden = true;
  els.resetSuccess.textContent = '';
  els.resetSuccess.hidden = true;
}

function showResetError(message) {
  els.resetSuccess.hidden = true;
  els.resetError.textContent = message;
  els.resetError.hidden = false;
}

function showResetSuccess(message) {
  els.resetError.hidden = true;
  els.resetSuccess.textContent = message;
  els.resetSuccess.hidden = false;
}

function resetSubmitLabel() {
  return els.resetCodeSection.hidden ? 'Kirim kode' : 'Reset total';
}

function setResetBusy(busy, label) {
  resetBusy = busy;
  els.resetSubmitButton.disabled = busy;
  els.resendResetCodeButton.disabled = busy;
  els.resetSubmitButton.textContent = busy ? label || 'Memproses...' : resetSubmitLabel();
}

function resetResetDialog() {
  clearResetMessages();
  els.resetCodeSection.hidden = true;
  els.resendResetCodeButton.hidden = true;
  els.resetCode.value = '';
  els.resetNewPassphrase.value = '';
  els.resetConfirmPassphrase.value = '';
  setResetBusy(false);
}

function openResetDialog() {
  clearLockError();
  resetResetDialog();
  els.resetDialog.showModal();
  els.resetEmail.focus();
}

function closeResetDialog() {
  if (els.resetDialog.open) els.resetDialog.close();
}

async function postResetAction(action, payload) {
  if (!RESET_ENDPOINT) {
    throw new Error('Fitur reset lewat email belum diatur.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  let response;
  try {
    response = await fetch(RESET_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify({ action, ...payload }),
      signal: controller.signal,
      redirect: 'follow',
    });
  } catch (error) {
    if (error && error.name === 'AbortError') {
      throw new Error('Koneksi terlalu lama. Coba lagi.');
    }
    throw new Error('Tidak dapat terhubung ke layanan email. Periksa koneksi lalu coba lagi.');
  } finally {
    clearTimeout(timer);
  }

  let data;
  try {
    data = JSON.parse(await response.text());
  } catch {
    throw new Error('Layanan email mengirim jawaban yang tidak bisa dibaca.');
  }
  if (!response.ok || !data || !data.ok) {
    throw new Error((data && data.error) || 'Permintaan gagal. Coba lagi.');
  }
  return data;
}

async function requestResetCode() {
  clearResetMessages();
  const email = els.resetEmail.value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showResetError('Masukkan alamat email yang benar.');
    els.resetEmail.focus();
    return;
  }

  setResetBusy(true, 'Mengirim...');
  try {
    await postResetAction('requestReset', { email });
    els.resetCodeSection.hidden = false;
    els.resendResetCodeButton.hidden = false;
    showResetSuccess(`Kode sudah dikirim ke ${email}. Periksa kotak masuk atau folder Spam.`);
    setResetBusy(false);
    els.resetCode.focus();
  } catch (error) {
    showResetError(error.message);
    setResetBusy(false);
  }
}

async function handleResetSubmit(event) {
  event.preventDefault();
  if (resetBusy) return;
  clearResetMessages();

  if (els.resetCodeSection.hidden) {
    await requestResetCode();
    return;
  }

  const email = els.resetEmail.value.trim().toLowerCase();
  const code = els.resetCode.value.trim();
  const newPassphrase = normalizePassphrase(els.resetNewPassphrase.value);
  const confirmPassphrase = normalizePassphrase(els.resetConfirmPassphrase.value);

  if (!/^\d{6}$/.test(code)) {
    showResetError('Kode harus 6 angka.');
    els.resetCode.focus();
    return;
  }
  if (newPassphrase.length < 8) {
    showResetError('Kata sandi baru minimal 8 karakter.');
    els.resetNewPassphrase.focus();
    return;
  }
  if (newPassphrase !== confirmPassphrase) {
    showResetError('Kata sandi baru dan ulangannya tidak sama.');
    els.resetConfirmPassphrase.focus();
    return;
  }

  setResetBusy(true, 'Memproses...');
  try {
    const syncAuth = await deriveSyncAuth(newPassphrase);
    const newVault = await encryptVault({ transactions: [], deleted: {} }, newPassphrase);
    const resetData = await postResetAction('verifyReset', {
      email,
      code,
      newAuth: syncAuth,
      vault: newVault,
    });
    if (!writeLocalVault(newVault)) {
      throw new Error('Penyimpanan perangkat tidak tersedia. Reset tidak disimpan.');
    }
    transactions = [];
    persistTransactions();
    sessionPassphrase = '';
    sessionSyncKey = '';
    sessionSyncAuth = '';
    const syncRevision = Number(resetData && resetData.syncRevision) || 0;
    writeSyncMeta({
      revision: syncRevision,
      updatedAt: syncRevision ? Date.now() : 0,
      lastSyncedAt: Date.now(),
      dirty: false,
      deleted: {},
      pendingOldAuth: '',
    });
    closeResetDialog();
    els.passphraseInput.value = '';
    els.passphraseInput.focus();
    els.lockNotice.textContent = 'Reset selesai. Semua data di perangkat ini sudah dihapus. Buka dengan kata sandi baru.';
    els.lockNotice.hidden = false;
  } catch (error) {
    showResetError(error.message || 'Reset gagal. Coba lagi.');
    setResetBusy(false);
  }
}

async function handleResendResetCode() {
  if (resetBusy) return;
  await requestResetCode();
}

function setupResetDialog() {
  els.forgotPasswordButton.addEventListener('click', openResetDialog);
  els.resetForm.addEventListener('submit', handleResetSubmit);
  els.closeResetDialog.addEventListener('click', closeResetDialog);
  els.cancelReset.addEventListener('click', closeResetDialog);
  els.resendResetCodeButton.addEventListener('click', handleResendResetCode);
  els.resetDialog.addEventListener('close', resetResetDialog);
  els.resetDialog.addEventListener('click', (event) => {
    if (event.target === els.resetDialog) closeResetDialog();
  });
}

function clearPasswordMessages() {
  els.passwordError.textContent = '';
  els.passwordError.hidden = true;
  els.passwordSuccess.textContent = '';
  els.passwordSuccess.hidden = true;
}

function showPasswordError(message) {
  els.passwordSuccess.hidden = true;
  els.passwordError.textContent = message;
  els.passwordError.hidden = false;
}

function openPasswordDialog() {
  closeAppearancePanel();
  clearPasswordMessages();
  els.currentPassphrase.value = '';
  els.newPassphrase.value = '';
  els.confirmPassphrase.value = '';
  els.passwordDialog.showModal();
  els.currentPassphrase.focus();
}

function closePasswordDialog() {
  els.currentPassphrase.value = '';
  els.newPassphrase.value = '';
  els.confirmPassphrase.value = '';
  clearPasswordMessages();
  els.passwordDialog.close();
}

async function handleChangePassword(event) {
  event.preventDefault();
  clearPasswordMessages();

  const currentPassphrase = normalizePassphrase(els.currentPassphrase.value);
  const newPassphraseValue = normalizePassphrase(els.newPassphrase.value);
  const confirmPassphraseValue = normalizePassphrase(els.confirmPassphrase.value);

  if (!currentPassphrase) {
    showPasswordError('Masukkan kata sandi lama terlebih dahulu.');
    els.currentPassphrase.focus();
    return;
  }
  if (!newPassphraseValue) {
    showPasswordError('Masukkan kata sandi baru.');
    els.newPassphrase.focus();
    return;
  }
  if (newPassphraseValue.length < 8) {
    showPasswordError('Kata sandi baru minimal 8 karakter.');
    els.newPassphrase.focus();
    return;
  }
  if (newPassphraseValue !== confirmPassphraseValue) {
    showPasswordError('Kata sandi baru dan ulangannya tidak sama.');
    els.confirmPassphrase.focus();
    return;
  }
  if (newPassphraseValue === currentPassphrase) {
    showPasswordError('Kata sandi baru harus berbeda dari kata sandi lama.');
    els.newPassphrase.focus();
    return;
  }
  if (!globalThis.crypto || !crypto.subtle) {
    showPasswordError('Fitur ini membutuhkan browser dengan koneksi aman (HTTPS).');
    return;
  }

  els.savePasswordButton.disabled = true;
  els.savePasswordButton.textContent = 'Menyimpan...';

  try {
    const localVault = readLocalVault();
    if (localVault) {
      await decryptVault(localVault, currentPassphrase);
    } else {
      await decryptSeed(currentPassphrase);
    }
  } catch {
    els.savePasswordButton.disabled = false;
    els.savePasswordButton.textContent = 'Simpan kata sandi';
    showPasswordError('Kata sandi lama salah.');
    els.currentPassphrase.select();
    return;
  }

  try {
    if (sessionSyncKey && sessionSyncKey !== sessionPassphrase) {
      const meta = readSyncMeta();
      const localVault = await encryptVault(
        { transactions, deleted: meta.deleted, syncKey: sessionSyncKey },
        newPassphraseValue,
      );
      if (!writeLocalVault(localVault)) {
        throw new Error('Penyimpanan tidak tersedia.');
      }
      sessionPassphrase = newPassphraseValue;
      saveTransactions({ sync: false });
      refreshAfterSyncChange();
      els.currentPassphrase.value = '';
      els.newPassphrase.value = '';
      els.confirmPassphrase.value = '';
      els.passwordSuccess.textContent = 'Kata sandi perangkat ini berhasil diubah. Data utama tidak berubah.';
      els.passwordSuccess.hidden = false;
      return;
    }

    const oldAuth = await deriveSyncAuth(currentPassphrase);
    const newAuth = await deriveSyncAuth(newPassphraseValue);
    let meta = readSyncMeta();
    let deleted = { ...meta.deleted };
    let vault = await encryptVault({ transactions, deleted }, newPassphraseValue);
    let synced = false;

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const data = await postSyncAction('syncPush', {
          auth: oldAuth,
          newAuth,
          expectedRevision: meta.revision,
          vault,
        });
        meta = {
          revision: Number(data.revision) || 0,
          updatedAt: Number(data.updatedAt) || 0,
          lastSyncedAt: Date.now(),
          dirty: false,
          deleted,
          pendingOldAuth: '',
        };
        synced = true;
        break;
      } catch (error) {
        if (error.code === 'conflict' && error.payload && error.payload.vault && attempt === 0) {
          const remote = await decryptVaultData(error.payload.vault, currentPassphrase);
          const merged = mergeVaultData(transactions, meta.deleted, remote.transactions, remote.deleted);
          transactions = merged.transactions;
          deleted = merged.deleted;
          persistTransactions();
          meta = {
            ...meta,
            revision: Number(error.payload.revision) || 0,
            updatedAt: Number(error.payload.updatedAt) || 0,
            dirty: true,
            deleted,
          };
          vault = await encryptVault({ transactions, deleted }, newPassphraseValue);
          continue;
        }
        if (error.code === 'network' || error.code === 'unsupported') {
          meta = { ...meta, dirty: true, deleted, pendingOldAuth: oldAuth };
          break;
        }
        throw error;
      }
    }

    if (!writeLocalVault(vault)) {
      throw new Error('Penyimpanan tidak tersedia.');
    }
    writeSyncMeta(meta);
    sessionPassphrase = newPassphraseValue;
    sessionSyncKey = newPassphraseValue;
    sessionSyncAuth = newAuth;
    localChangeVersion += 1;
    saveTransactions({ sync: false });
    refreshAfterSyncChange();
    setSyncStatus(
      synced ? 'synced' : 'local',
      synced ? undefined : 'Kata sandi diubah di perangkat ini, tetapi sinkron belum diperbarui.',
    );
    els.currentPassphrase.value = '';
    els.newPassphrase.value = '';
    els.confirmPassphrase.value = '';
    els.passwordSuccess.textContent = synced
      ? 'Kata sandi berhasil diubah dan disinkronkan.'
      : 'Kata sandi berhasil diubah di perangkat ini, tetapi belum tersinkron.';
    els.passwordSuccess.hidden = false;
  } catch {
    showPasswordError('Kata sandi gagal diubah. Coba lagi.');
  } finally {
    els.savePasswordButton.disabled = false;
    els.savePasswordButton.textContent = 'Simpan kata sandi';
  }
}

function setupPasswordDialog() {
  els.changePasswordButton.addEventListener('click', openPasswordDialog);
  els.passwordForm.addEventListener('submit', handleChangePassword);
  els.closePasswordDialog.addEventListener('click', closePasswordDialog);
  els.cancelPasswordChange.addEventListener('click', closePasswordDialog);
  els.passwordDialog.addEventListener('click', (event) => {
    if (event.target === els.passwordDialog) closePasswordDialog();
  });
}

function inDateRange(tx) {
  if (state.from && tx.date < state.from) return false;
  if (state.to && tx.date > state.to) return false;
  return true;
}

function matchesSearch(tx) {
  const query = state.search.trim().toLowerCase();
  if (!query) return true;
  const category = getCategory(tx.type, tx.category);
  const haystack = [
    category.name,
    tx.name || '',
    tx.note || '',
    tx.source || '',
    tx.type === 'income' ? 'pemasukan' : 'pengeluaran',
    String(tx.amount),
    rupiah.format(tx.amount),
  ]
    .join(' ')
    .toLowerCase();
  return query.split(/\s+/).every((word) => haystack.includes(word));
}

function matchesCategories(tx) {
  return state.categories.size === 0 || state.categories.has(tx.category);
}

function matchesSources(tx) {
  return state.sources.size === 0 || state.sources.has(tx.source);
}

function hasActiveFilters() {
  return Boolean(state.search.trim()) || state.categories.size > 0 || state.sources.size > 0;
}

function isDefaultRange() {
  return state.from === defaultFrom && state.to === defaultTo;
}

function formatPeriod() {
  const from = state.from ? parseDateString(state.from) : null;
  const to = state.to ? parseDateString(state.to) : null;
  if (from && to) {
    if (state.from === state.to) return shortDateFormatter.format(from);
    return `${shortDateFormatter.format(from)} – ${shortDateFormatter.format(to)}`;
  }
  if (from) return `Sejak ${shortDateFormatter.format(from)}`;
  if (to) return `Sampai ${shortDateFormatter.format(to)}`;
  return 'Semua tanggal';
}

function sumAmounts(list) {
  let income = 0;
  let expense = 0;
  for (const tx of list) {
    if (tx.type === 'income') income += tx.amount;
    else expense += tx.amount;
  }
  return { income, expense, balance: income - expense };
}

function groupTotals(list, type, getKey) {
  const totals = new Map();
  let total = 0;
  for (const tx of list) {
    if (tx.type !== type) continue;
    const key = getKey(tx);
    totals.set(key, (totals.get(key) || 0) + tx.amount);
    total += tx.amount;
  }
  return { totals, total };
}

function formatSavingNote({ income, expense, balance }) {
  if (income > 0) {
    const rate = Math.round((balance / income) * 100);
    const rateText = String(rate).replace('-', '−');
    return `Pemasukan − Pengeluaran · ${rateText}% dari pemasukan`;
  }
  if (expense > 0) {
    return 'Pemasukan − Pengeluaran · belum ada pemasukan';
  }
  return 'Pemasukan − Pengeluaran';
}

function render() {
  const rangeList = transactions.filter((tx) => inDateRange(tx) && matchesSearch(tx));
  const tableList = rangeList.filter((tx) => matchesCategories(tx) && matchesSources(tx));

  const totals = sumAmounts(tableList);
  els.savingTotal.textContent = rupiah.format(totals.balance);
  els.savingTotal.classList.toggle('negative', totals.balance < 0);
  els.savingNote.textContent = formatSavingNote(totals);
  els.incomeTotal.textContent = rupiah.format(totals.income);
  els.expenseTotal.textContent = rupiah.format(totals.expense);
  els.periodLabel.textContent = formatPeriod();
  els.transactionCount.textContent = tableList.length ? `${tableList.length} transaksi` : '';

  renderTicker(tableList, totals);
  renderCharts(rangeList);
  renderTransactions(tableList);
  syncFilterControls(rangeList);
}

function renderTicker(tableList, totals) {
  if (!els.tickerTrack) return;
  const items = [
    `Periode ${formatPeriod()}`,
    `Saving ${rupiah.format(totals.balance)}`,
    `Pemasukan ${rupiah.format(totals.income)}`,
    `Pengeluaran ${rupiah.format(totals.expense)}`,
    `${tableList.length} transaksi`,
  ];

  els.tickerTrack.innerHTML = '';
  for (let pass = 0; pass < 2; pass += 1) {
    const group = document.createElement('div');
    group.className = 'ticker-group';
    if (pass === 1) group.setAttribute('aria-hidden', 'true');
    for (const text of items) {
      const item = document.createElement('span');
      item.className = 'ticker-item';
      item.textContent = text;
      group.appendChild(item);
    }
    els.tickerTrack.appendChild(group);
  }
}

function renderCharts(rangeList) {
  const catBase = rangeList.filter((tx) => matchesSources(tx));
  const catGrouped = groupTotals(catBase, state.breakdownType, (tx) => tx.category);
  const catRows = [...catGrouped.totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, amount]) => {
      const category = getCategory(state.breakdownType, id);
      return {
        key: id,
        icon: category.icon,
        name: category.name,
        amount,
        percent: catGrouped.total ? (amount / catGrouped.total) * 100 : 0,
      };
    });

  renderBarList(els.breakdownList, catRows, {
    dataType: state.breakdownType,
    selectedSet: state.categories,
    onToggle: toggleCategory,
    emptyText:
      state.breakdownType === 'expense'
        ? 'Tidak ada pengeluaran pada filter ini.'
        : 'Tidak ada pemasukan pada filter ini.',
  });

  const sourceBase = rangeList.filter((tx) => matchesCategories(tx));
  const sourceGrouped = groupTotals(sourceBase, state.breakdownType, (tx) => tx.source);
  const sourceRows = [...sourceGrouped.totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([source, amount]) => ({
      key: source,
      icon: sourceIcon(source),
      name: source || 'Tanpa sumber',
      amount,
      percent: sourceGrouped.total ? (amount / sourceGrouped.total) * 100 : 0,
    }));

  renderBarList(els.sourceList, sourceRows, {
    dataType: state.breakdownType,
    selectedSet: state.sources,
    onToggle: toggleSource,
    emptyText: 'Tidak ada data sumber dana pada filter ini.',
  });
}

function renderBarList(listEl, rows, { dataType, selectedSet, onToggle, emptyText }) {
  listEl.innerHTML = '';
  listEl.dataset.type = dataType;

  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = emptyText;
    listEl.appendChild(empty);
    return;
  }

  for (const [rowIndex, row] of rows.entries()) {
    const selected = selectedSet.has(row.key);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `breakdown-row${selected ? ' selected' : ''}`;
    button.setAttribute('aria-pressed', String(selected));
    button.style.setProperty('--i', String(rowIndex));
    button.addEventListener('click', () => onToggle(row.key));

    const top = document.createElement('span');
    top.className = 'breakdown-top';

    const icon = document.createElement('span');
    icon.className = 'cat-icon';
    icon.textContent = row.icon;
    icon.setAttribute('aria-hidden', 'true');

    const name = document.createElement('span');
    name.className = 'cat-name';
    name.textContent = row.name;

    const pct = document.createElement('span');
    pct.className = 'cat-percent';
    pct.textContent = `${Math.round(row.percent)}%`;

    const value = document.createElement('span');
    value.className = 'cat-value';
    value.textContent = rupiah.format(row.amount);

    top.append(icon, name, pct, value);

    const bar = document.createElement('span');
    bar.className = 'bar';
    const fill = document.createElement('span');
    fill.style.setProperty('--w', `${row.percent.toFixed(1)}%`);
    fill.style.setProperty('--i', String(rowIndex));
    bar.appendChild(fill);

    button.append(top, bar);
    listEl.appendChild(button);
  }
}

function renderTransactions(list) {
  const listEl = els.transactionList;
  listEl.innerHTML = '';

  if (!list.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = hasActiveFilters()
      ? 'Tidak ada transaksi yang cocok dengan filter.'
      : 'Belum ada transaksi pada rentang tanggal ini. Tekan tombol + untuk mulai mencatat.';
    listEl.appendChild(empty);
    return;
  }

  const sorted = [...list].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  const groups = new Map();
  for (const tx of sorted) {
    if (!groups.has(tx.date)) groups.set(tx.date, []);
    groups.get(tx.date).push(tx);
  }

  for (const [dateStr, items] of groups) {
    const group = document.createElement('section');
    group.className = 'day-group';

    const heading = document.createElement('h3');
    heading.className = 'day-title';
    heading.textContent = dateFormatter.format(parseDateString(dateStr));
    group.appendChild(heading);

    for (const [itemIndex, tx] of items.entries()) {
      const category = getCategory(tx.type, tx.category);

      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'transaction';
      row.style.setProperty('--i', String(Math.min(itemIndex, 8)));
      row.addEventListener('click', () => openEdit(tx));

      const icon = document.createElement('span');
      icon.className = 'tx-icon';
      icon.textContent = category.icon;
      icon.setAttribute('aria-hidden', 'true');

      const main = document.createElement('span');
      main.className = 'tx-main';

      const catName = document.createElement('span');
      catName.className = 'tx-category';
      catName.textContent = category.name;

      const meta = document.createElement('span');
      meta.className = 'tx-meta';
      meta.textContent =
        [tx.name, tx.note, tx.source].filter(Boolean).join(' · ') ||
        (tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran');

      const amount = document.createElement('span');
      amount.className = `tx-amount ${tx.type}`;
      amount.textContent = `${tx.type === 'expense' ? '−' : '+'}${rupiah.format(tx.amount)}`;

      main.append(catName, meta);
      row.append(icon, main, amount);
      group.appendChild(row);
    }

    listEl.appendChild(group);
  }
}

function toggleCategory(id) {
  if (state.categories.has(id)) state.categories.delete(id);
  else state.categories.add(id);
  render();
}

function toggleSource(source) {
  if (state.sources.has(source)) state.sources.delete(source);
  else state.sources.add(source);
  render();
}

function syncFilterControls(rangeList) {
  if (els.fromDate.value !== state.from) els.fromDate.value = state.from;
  if (els.toDate.value !== state.to) els.toDate.value = state.to;

  const presets = getPresetRanges();
  for (const button of els.presetButtons) {
    const preset = presets[button.dataset.preset];
    const active = Boolean(preset) && state.from === preset.from && state.to === preset.to;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }

  const categoryCounts = new Map();
  const sourceCounts = new Map();
  for (const tx of rangeList) {
    categoryCounts.set(tx.category, (categoryCounts.get(tx.category) || 0) + 1);
    sourceCounts.set(tx.source, (sourceCounts.get(tx.source) || 0) + 1);
  }

  syncMenu(els.categoryMenu, categoryCounts, state.categories);
  syncMenu(els.sourceMenu, sourceCounts, state.sources);
  syncMultiButton(els.categoryMulti, 'Kategori', state.categories.size);
  syncMultiButton(els.sourceMulti, 'Sumber Dana', state.sources.size);

  renderActiveFilters();
  els.resetFilters.hidden = !(hasActiveFilters() || !isDefaultRange());
}

function syncMenu(menu, counts, selectedSet) {
  for (const input of menu.querySelectorAll('input[type="checkbox"]')) {
    const value = input.dataset.value;
    const count = counts.get(value) || 0;
    input.checked = selectedSet.has(value);
    input.dataset.count = String(count);
    const option = input.closest('.multi-option');
    if (!option) continue;
    option.classList.toggle('zero', count === 0);
    const countEl = option.querySelector('.option-count');
    if (countEl) countEl.textContent = String(count);
  }
}

function syncMultiButton(multi, label, count) {
  const toggle = multi.querySelector('.multi-toggle');
  toggle.querySelector('.multi-label').textContent = label;
  const countEl = toggle.querySelector('.multi-count');
  countEl.textContent = count ? String(count) : '';
  countEl.hidden = count === 0;
  toggle.classList.toggle('has-value', count > 0);
}

function renderActiveFilters() {
  const container = els.activeFilters;
  container.innerHTML = '';

  const addChip = (label, onRemove) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'filter-chip';
    chip.textContent = `${label} ×`;
    chip.setAttribute('aria-label', `Hapus filter ${label}`);
    chip.addEventListener('click', onRemove);
    container.appendChild(chip);
  };

  for (const id of state.categories) {
    const category = getAnyCategory(id);
    addChip(category ? `${category.icon} ${category.name}` : id, () => {
      state.categories.delete(id);
      render();
    });
  }
  for (const source of state.sources) {
    addChip(source || 'Tanpa sumber', () => {
      state.sources.delete(source);
      render();
    });
  }

  container.hidden = container.childElementCount === 0;
}

function getPresetRanges() {
  const now = new Date();
  const todayStr = toDateString(now);
  const weekStart = toDateString(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
  const monthStart = toDateString(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29));
  const thisMonthStart = toDateString(startOfMonth(now));
  const thisMonthEnd = toDateString(new Date(now.getFullYear(), now.getMonth() + 1, 0));
  return {
    today: { from: todayStr, to: todayStr },
    '7d': { from: weekStart, to: todayStr },
    '30d': { from: monthStart, to: todayStr },
    month: { from: thisMonthStart, to: thisMonthEnd },
    all: { from: '', to: '' },
  };
}

function buildMenuActions() {
  const actions = document.createElement('div');
  actions.className = 'multi-actions';

  const all = document.createElement('button');
  all.type = 'button';
  all.dataset.action = 'all';
  all.textContent = 'Pilih semua';

  const clear = document.createElement('button');
  clear.type = 'button';
  clear.dataset.action = 'clear';
  clear.textContent = 'Kosongkan';

  actions.append(all, clear);
  return actions;
}

function buildOption({ value, label, icon, count = 0 }) {
  const option = document.createElement('label');
  option.className = 'multi-option';

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.dataset.value = value;
  input.dataset.count = String(count);

  const iconEl = document.createElement('span');
  iconEl.className = 'option-icon';
  iconEl.textContent = icon;
  iconEl.setAttribute('aria-hidden', 'true');

  const name = document.createElement('span');
  name.className = 'option-name';
  name.textContent = label;

  const countEl = document.createElement('span');
  countEl.className = 'option-count';
  countEl.textContent = String(count);

  option.append(input, iconEl, name, countEl);
  return option;
}

function buildCategoryMenu() {
  const menu = els.categoryMenu;
  menu.innerHTML = '';
  menu.appendChild(buildMenuActions());

  for (const type of ['expense', 'income']) {
    const heading = document.createElement('p');
    heading.className = 'multi-group';
    heading.textContent = type === 'expense' ? 'Pengeluaran' : 'Pemasukan';
    menu.appendChild(heading);
    for (const category of CATEGORIES[type]) {
      menu.appendChild(buildOption({ value: category.id, label: category.name, icon: category.icon }));
    }
  }
}

function buildSourceMenu(sources) {
  const menu = els.sourceMenu;
  menu.innerHTML = '';
  menu.appendChild(buildMenuActions());

  if (transactions.some((tx) => tx.source === '')) sources = [...sources, ''];
  for (const source of sources) {
    menu.appendChild(buildOption({ value: source, label: source || 'Tanpa sumber', icon: sourceIcon(source) }));
  }
}

function handleMenu(menu, selectedSet) {
  menu.addEventListener('change', (event) => {
    const input = event.target.closest('input[type="checkbox"]');
    if (!input) return;
    if (input.checked) selectedSet.add(input.dataset.value);
    else selectedSet.delete(input.dataset.value);
    render();
  });

  menu.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]');
    if (!action) return;
    if (action.dataset.action === 'clear') {
      selectedSet.clear();
    } else if (action.dataset.action === 'all') {
      for (const input of menu.querySelectorAll('input[type="checkbox"]')) {
        if (Number(input.dataset.count) > 0) selectedSet.add(input.dataset.value);
      }
    }
    render();
  });
}

function refreshSourceOptions() {
  const customSources = [...new Set(transactions.map((tx) => tx.source).filter((source) => source && !SOURCE_OPTIONS.includes(source)))].sort((a, b) =>
    a.localeCompare(b, 'id'),
  );
  buildSourceMenu([...SOURCE_OPTIONS, ...customSources]);
}

function closeMenus(except) {
  for (const multi of document.querySelectorAll('.multi')) {
    if (multi === except) continue;
    multi.querySelector('.multi-menu').hidden = true;
    multi.querySelector('.multi-toggle').setAttribute('aria-expanded', 'false');
  }
}

function fillCategories() {
  const categories = CATEGORIES[formType];
  const previous = els.categorySelect.value;
  els.categorySelect.innerHTML = '';
  for (const category of categories) {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = `${category.icon} ${category.name}`;
    els.categorySelect.appendChild(option);
  }
  if (categories.some((category) => category.id === previous)) {
    els.categorySelect.value = previous;
  }
}

function setFormType(type) {
  formType = type;
  els.typeExpense.setAttribute('aria-pressed', String(type === 'expense'));
  els.typeIncome.setAttribute('aria-pressed', String(type === 'income'));
  fillCategories();
}

function showError(message) {
  els.formError.textContent = message;
  els.formError.hidden = false;
}

function clearError() {
  els.formError.hidden = true;
  els.formError.textContent = '';
}

function setFormSelectValue(select, value) {
  for (const option of [...select.options]) {
    if (option.dataset.custom === 'true') option.remove();
  }
  if (value && ![...select.options].some((option) => option.value === value)) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    option.dataset.custom = 'true';
    select.appendChild(option);
  }
  select.value = value || '';
}

function openAdd() {
  editingId = null;
  els.dialogTitle.textContent = 'Tambah Transaksi';
  els.amountInput.value = '';
  els.noteInput.value = '';
  setFormSelectValue(els.nameSelect, '');
  setFormSelectValue(els.sourceSelect, '');
  els.dateInput.value = toDateString(new Date());
  els.categorySelect.value = '';
  els.deleteButton.hidden = true;
  clearError();
  setFormType('expense');
  els.dialog.showModal();
}

function openEdit(tx) {
  editingId = tx.id;
  els.dialogTitle.textContent = 'Edit Transaksi';
  els.amountInput.value = formatAmountInput(String(tx.amount));
  els.noteInput.value = tx.note || '';
  setFormSelectValue(els.nameSelect, tx.name || '');
  setFormSelectValue(els.sourceSelect, tx.source || '');
  els.dateInput.value = tx.date;
  els.deleteButton.hidden = false;
  clearError();
  setFormType(tx.type);
  els.categorySelect.value = tx.category;
  els.dialog.showModal();
}

function setBreakdownType(type) {
  if (state.breakdownType === type) return;
  state.breakdownType = type;
  state.categories.clear();
  els.tabExpense.setAttribute('aria-selected', String(type === 'expense'));
  els.tabIncome.setAttribute('aria-selected', String(type === 'income'));
  render();
}

els.presetButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const preset = getPresetRanges()[button.dataset.preset];
    if (!preset) return;
    state.from = preset.from;
    state.to = preset.to;
    render();
  });
});

els.fromDate.addEventListener('change', () => {
  state.from = els.fromDate.value;
  if (state.from && state.to && state.from > state.to) {
    state.to = state.from;
  }
  render();
});

els.toDate.addEventListener('change', () => {
  state.to = els.toDate.value;
  if (state.from && state.to && state.from > state.to) {
    state.from = state.to;
  }
  render();
});

els.searchInput.addEventListener('input', () => {
  state.search = els.searchInput.value;
  render();
});

els.resetFilters.addEventListener('click', () => {
  state.from = defaultFrom;
  state.to = defaultTo;
  state.search = '';
  state.categories.clear();
  state.sources.clear();
  els.searchInput.value = '';
  closeMenus();
  render();
});

document.querySelectorAll('.multi-toggle').forEach((toggle) => {
  toggle.addEventListener('click', (event) => {
    event.stopPropagation();
    const multi = toggle.closest('.multi');
    const menu = multi.querySelector('.multi-menu');
    const willOpen = menu.hidden;
    closeAppearancePanel();
    closeMenus(multi);
    menu.hidden = !willOpen;
    toggle.setAttribute('aria-expanded', String(willOpen));
  });
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.multi')) closeMenus();
  if (!event.target.closest('#appearancePanel') && !event.target.closest('#appearanceButton')) {
    closeAppearancePanel();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeMenus();
    closeAppearancePanel();
  }
});

els.tabExpense.addEventListener('click', () => setBreakdownType('expense'));
els.tabIncome.addEventListener('click', () => setBreakdownType('income'));

els.addButton.addEventListener('click', openAdd);
els.closeDialog.addEventListener('click', () => els.dialog.close());

els.dialog.addEventListener('click', (event) => {
  if (event.target === els.dialog) els.dialog.close();
});

els.typeExpense.addEventListener('click', () => setFormType('expense'));
els.typeIncome.addEventListener('click', () => setFormType('income'));

els.amountInput.addEventListener('input', () => {
  const formatted = formatAmountInput(els.amountInput.value);
  if (els.amountInput.value !== formatted) els.amountInput.value = formatted;
});

els.form.addEventListener('submit', (event) => {
  event.preventDefault();

  const digits = els.amountInput.value.replace(/\D/g, '');
  const amount = Number(digits);
  const category = els.categorySelect.value;
  const name = els.nameSelect.value;
  const source = els.sourceSelect.value;
  const date = els.dateInput.value;
  const note = els.noteInput.value.trim();

  clearError();

  if (!amount || amount <= 0) {
    showError('Masukkan jumlah yang lebih dari 0.');
    els.amountInput.focus();
    return;
  }
  if (!category) {
    showError('Pilih kategori terlebih dahulu.');
    els.categorySelect.focus();
    return;
  }
  if (!name) {
    showError('Pilih nama terlebih dahulu.');
    els.nameSelect.focus();
    return;
  }
  if (!source) {
    showError('Pilih source expenses terlebih dahulu.');
    els.sourceSelect.focus();
    return;
  }
  if (!date) {
    showError('Pilih tanggal transaksi.');
    els.dateInput.focus();
    return;
  }

  if (editingId) {
    const index = transactions.findIndex((tx) => tx.id === editingId);
    if (index !== -1) {
      transactions[index] = { ...transactions[index], type: formType, amount, category, name, date, note, source, updatedAt: Date.now() };
    }
  } else {
    const now = Date.now();
    transactions.push({
      id: crypto.randomUUID ? crypto.randomUUID() : `${now}-${Math.random().toString(16).slice(2)}`,
      type: formType,
      amount,
      category,
      name,
      date,
      note,
      source,
      createdAt: now,
      updatedAt: now,
    });
  }

  saveTransactions();
  els.dialog.close();

  if (state.from && date < state.from) state.from = date;
  if (state.to && date > state.to) state.to = date;

  refreshSourceOptions();
  render();
});

els.deleteButton.addEventListener('click', () => {
  if (!editingId) return;
  const tx = transactions.find((item) => item.id === editingId);
  if (!tx) return;

  const confirmed = window.confirm('Hapus transaksi ini? Tindakan ini tidak bisa dibatalkan.');
  if (!confirmed) return;

  const deletedId = editingId;
  transactions = transactions.filter((item) => item.id !== deletedId);
  const meta = readSyncMeta();
  meta.deleted[deletedId] = Date.now();
  writeSyncMeta(meta);
  saveTransactions();
  els.dialog.close();
  refreshSourceOptions();
  render();
});

setupAppearance();
setupLockScreen();
setupResetDialog();
setupPasswordDialog();
setupSync();
