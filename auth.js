// ===== 認証まわり =====
const AUTH_KEY = "dp_session";

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

// ログイン画面用：パスワード判定 → セッション保存 → メインへ
async function tryLogin(password) {
  const hash = await sha256(password.trim());
  if (hash === window.SITE_CONFIG.passwordHash) {
    sessionStorage.setItem(AUTH_KEY, hash);
    return true;
  }
  return false;
}

// メイン画面用：セッションがなければGoogleへ飛ばす
function requireAuth() {
  let ok = false;
  try {
    ok = sessionStorage.getItem(AUTH_KEY) === window.SITE_CONFIG.passwordHash;
  } catch (e) { ok = false; }
  if (!ok) {
    location.replace(window.SITE_CONFIG.fallbackUrl);
    return false;
  }
  document.documentElement.classList.add("authed");
  return true;
}
