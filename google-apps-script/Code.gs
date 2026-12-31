const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

function doPost(event) {
  try {
    const payload = JSON.parse((event.postData && event.postData.contents) || '{}');
    if (payload.action === 'requestReset') return respond(handleRequestReset(payload.email));
    if (payload.action === 'verifyReset') return respond(handleVerifyReset(payload.email, payload.code));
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

function handleVerifyReset(rawEmail, rawCode) {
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

  properties.deleteProperty(key);
  return { ok: true };
}
