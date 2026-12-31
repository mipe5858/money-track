const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
const SYNC_CHUNK_SIZE = 8000;
const SYNC_MAX_VAULT_CHARS = 320000;
const SYNC_META_KEY = 'sync_meta_v1';

function doPost(event) {
  try {
    const payload = JSON.parse((event.postData && event.postData.contents) || '{}');
    if (payload.action === 'requestReset') return respond(handleRequestReset(payload.email));
    if (payload.action === 'verifyReset') return respond(handleVerifyReset(payload.email, payload.code, payload));
    if (payload.action === 'syncPull') return respond(handleSyncPull(payload.auth));
    if (payload.action === 'syncPush') return respond(handleSyncPush(payload));
    return respond({ ok: false, error: 'Permintaan tidak dikenal.' });
  } catch (error) {
    return respond({ ok: false, error: 'Permintaan gagal. Coba lagi.' });
  }
}

function respond(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function getRecoveryEmail() {
  const configured = PropertiesService.getScriptProperties().getProperty('RECOVERY_EMAIL');
  return String(configured || Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function stateKey(email) {
  return 'reset_' + hashText(email).slice(0, 32);
}

function hashText(value) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value);
  return bytes.map(function (byte) {
    return ('0' + ((byte + 256) % 256).toString(16)).slice(-2);
  }).join('');
}

function createCode() {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid());
  let value = 0;
  for (let index = 0; index < 4; index += 1) {
    value = (value * 256 + ((bytes[index] + 256) % 256)) % 1000000;
  }
  return String(value).padStart(6, '0');
}

function handleRequestReset(rawEmail) {
  const email = normalizeEmail(rawEmail);
  const recoveryEmail = getRecoveryEmail();
  if (!recoveryEmail) return { ok: false, error: 'Email pemulihan belum diatur.' };
  if (!email || email !== recoveryEmail) return { ok: false, error: 'Email tidak cocok dengan pemilik situs.' };

  const properties = PropertiesService.getScriptProperties();
  const key = stateKey(email);
  const now = Date.now();
  const existing = properties.getProperty(key);
  if (existing) {
    const saved = JSON.parse(existing);
    if (saved && saved.lastSentAt && now - saved.lastSentAt < RESEND_COOLDOWN_MS) {
      const wait = Math.ceil((RESEND_COOLDOWN_MS - (now - saved.lastSentAt)) / 1000);
      return { ok: false, error: 'Tunggu ' + wait + ' detik sebelum meminta kode lagi.' };
    }
  }

  const code = createCode();
  properties.setProperty(key, JSON.stringify({
    codeHash: hashText(email + ':' + code),
    expiresAt: now + CODE_TTL_MS,
    attempts: 0,
    lastSentAt: now,
  }));

  try {
    GmailApp.sendEmail(recoveryEmail, 'Kode reset Money Track', [
      'Kode reset kata sandi Money Track: ' + code,
      '',
      'Kode berlaku 10 menit. Jangan berikan kode ini kepada siapa pun.',
      'Jika kamu tidak memintanya, abaikan email ini.',
    ].join('\n'));
  } catch (error) {
    properties.deleteProperty(key);
    return { ok: false, error: 'Email gagal dikirim. Coba lagi nanti.' };
  }
  return { ok: true };
}

function isValidSyncVault(vault) {
  return Boolean(
    vault &&
    typeof vault === 'object' &&
    typeof vault.salt === 'string' &&
    vault.salt.length > 0 &&
    typeof vault.iv === 'string' &&
    vault.iv.length > 0 &&
    typeof vault.ciphertext === 'string' &&
    vault.ciphertext.length > 0 &&
    Number.isInteger(vault.iterations) &&
    vault.iterations >= 1 &&
    vault.iterations <= 5000000
  );
}

function syncChunkKey(revision, index) {
  return 'sync_v1_' + revision + '_' + index;
}

function readSyncMeta() {
  const raw = PropertiesService.getScriptProperties().getProperty(SYNC_META_KEY);
  if (!raw) return null;
  try {
    const meta = JSON.parse(raw);
    if (!meta || typeof meta !== 'object' || typeof meta.authHash !== 'string') return null;
    if (!Number.isInteger(meta.revision) || meta.revision < 1) return null;
    if (!Number.isInteger(meta.chunks) || meta.chunks < 1) return null;
    return meta;
  } catch (error) {
    return null;
  }
}

function readSyncVault(meta) {
  if (!meta) return null;
  const properties = PropertiesService.getScriptProperties();
  let text = '';
  for (let index = 0; index < meta.chunks; index += 1) {
    const part = properties.getProperty(syncChunkKey(meta.revision, index));
    if (part === null) return null;
    text += part;
  }
  try {
    const vault = JSON.parse(text);
    return isValidSyncVault(vault) ? vault : null;
  } catch (error) {
    return null;
  }
}

function writeSyncVault(vault, authHash, previousMeta) {
  const text = JSON.stringify(vault);
  if (text.length > SYNC_MAX_VAULT_CHARS) {
    throw new Error('Data terlalu besar untuk disinkronkan.');
  }
  const properties = PropertiesService.getScriptProperties();
  const revision = previousMeta ? previousMeta.revision + 1 : 1;
  const chunks = Math.ceil(text.length / SYNC_CHUNK_SIZE);
  for (let index = 0; index < chunks; index += 1) {
    properties.setProperty(syncChunkKey(revision, index), text.slice(index * SYNC_CHUNK_SIZE, (index + 1) * SYNC_CHUNK_SIZE));
  }
  const meta = {
    authHash: authHash,
    revision: revision,
    updatedAt: Date.now(),
    chunks: chunks,
  };
  properties.setProperty(SYNC_META_KEY, JSON.stringify(meta));
  if (previousMeta && previousMeta.revision !== revision) {
    for (let index = 0; index < previousMeta.chunks; index += 1) {
      properties.deleteProperty(syncChunkKey(previousMeta.revision, index));
    }
  }
  return meta;
}

function handleSyncPull(rawAuth) {
  const meta = readSyncMeta();
  if (!meta) return { ok: true, exists: false };
  const auth = typeof rawAuth === 'string' ? rawAuth : '';
  if (!auth || meta.authHash !== hashText(auth)) {
    return { ok: false, code: 'auth', error: 'Kata sandi sinkron tidak cocok.' };
  }
  const vault = readSyncVault(meta);
  if (!vault) return { ok: false, error: 'Data sinkron tidak dapat dibaca.' };
  return {
    ok: true,
    exists: true,
    revision: meta.revision,
    updatedAt: meta.updatedAt,
    vault: vault,
  };
}

function handleSyncPush(payload) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return { ok: false, code: 'busy', error: 'Layanan sinkron sedang sibuk. Coba lagi.' };
  }
  try {
    return handleSyncPushLocked(payload);
  } finally {
    lock.releaseLock();
  }
}

function handleSyncPushLocked(payload) {
  const auth = typeof payload.auth === 'string' ? payload.auth : '';
  const newAuth = payload.newAuth === undefined ? '' : payload.newAuth;
  const expectedRevision = Number(payload.expectedRevision);
  if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
    return { ok: false, code: 'invalid', error: 'Permintaan sinkron tidak valid.' };
  }
  if (newAuth !== '' && (typeof newAuth !== 'string' || newAuth.length < 16)) {
    return { ok: false, code: 'invalid', error: 'Kata sandi sinkron baru tidak valid.' };
  }
  if (!isValidSyncVault(payload.vault)) {
    return { ok: false, code: 'invalid', error: 'Data sinkron tidak valid.' };
  }

  const meta = readSyncMeta();
  if (meta) {
    if (!auth || meta.authHash !== hashText(auth)) {
      return { ok: false, code: 'auth', error: 'Kata sandi sinkron tidak cocok.' };
    }
    if (meta.revision !== expectedRevision) {
      const vault = readSyncVault(meta);
      if (!vault) return { ok: false, error: 'Data sinkron tidak dapat dibaca.' };
      return {
        ok: false,
        code: 'conflict',
        error: 'Data sudah berubah di perangkat lain.',
        revision: meta.revision,
        updatedAt: meta.updatedAt,
        vault: vault,
      };
    }
  }

  try {
    const nextHash = newAuth !== '' ? hashText(newAuth) : (meta ? meta.authHash : hashText(auth));
    const stored = writeSyncVault(payload.vault, nextHash, meta);
    return {
      ok: true,
      revision: stored.revision,
      updatedAt: stored.updatedAt,
    };
  } catch (error) {
    return { ok: false, code: 'storage', error: 'Data gagal disimpan di layanan sinkron.' };
  }
}

function handleVerifyReset(rawEmail, rawCode, syncPayload) {
  const email = normalizeEmail(rawEmail);
  const code = String(rawCode || '').trim();
  const recoveryEmail = getRecoveryEmail();
  if (!recoveryEmail || email !== recoveryEmail) return { ok: false, error: 'Email tidak cocok dengan pemilik situs.' };
  if (!/^\d{6}$/.test(code)) return { ok: false, error: 'Kode harus 6 angka.' };

  const properties = PropertiesService.getScriptProperties();
  const key = stateKey(email);
  const existing = properties.getProperty(key);
  if (!existing) return { ok: false, error: 'Minta kode reset baru terlebih dahulu.' };

  const saved = JSON.parse(existing);
  if (!saved || Date.now() > saved.expiresAt) {
    properties.deleteProperty(key);
    return { ok: false, error: 'Kode sudah kedaluwarsa. Minta kode baru.' };
  }
  if (saved.attempts >= MAX_ATTEMPTS) {
    properties.deleteProperty(key);
    return { ok: false, error: 'Terlalu banyak percobaan. Minta kode baru.' };
  }

  if (saved.codeHash !== hashText(email + ':' + code)) {
    saved.attempts = (saved.attempts || 0) + 1;
    if (saved.attempts >= MAX_ATTEMPTS) {
      properties.deleteProperty(key);
      return { ok: false, error: 'Terlalu banyak percobaan. Minta kode baru.' };
    }
    properties.setProperty(key, JSON.stringify(saved));
    return { ok: false, error: 'Kode salah.' };
  }

  let syncRevision = null;
  if (syncPayload && (syncPayload.newAuth !== undefined || syncPayload.vault !== undefined)) {
    if (typeof syncPayload.newAuth !== 'string' || !syncPayload.newAuth || !isValidSyncVault(syncPayload.vault)) {
      return { ok: false, error: 'Data sinkron tidak valid.' };
    }
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) {
      return { ok: false, error: 'Layanan sinkron sedang sibuk. Coba lagi.' };
    }
    try {
      const previousMeta = readSyncMeta();
      const stored = writeSyncVault(syncPayload.vault, hashText(syncPayload.newAuth), previousMeta);
      syncRevision = stored.revision;
    } catch (error) {
      return { ok: false, error: 'Data sinkron gagal direset. Coba lagi.' };
    } finally {
      lock.releaseLock();
    }
  }

  properties.deleteProperty(key);
  return { ok: true, syncRevision: syncRevision };
}
