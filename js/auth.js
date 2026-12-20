/**
 * Giriş / üyelik kapısı (Firebase Auth + Firestore).
 * Kural: hesap yönetici onaylı olmalı (onayli/{uid}.aktif) ve tek cihaza bağlıdır
 * (kullanicilar/{uid}.cihazId). Çevrimdışıyken son doğrulamadan sonra 7 gün açılır.
 */
const firebaseConfig = {
  apiKey: 'AIzaSyAZwnJQk6UuWmqWdslZXgh6mFr42WveguA',
  authDomain: 'vergihesap-35a8b.firebaseapp.com',
  projectId: 'vergihesap-35a8b',
  storageBucket: 'vergihesap-35a8b.firebasestorage.app',
  messagingSenderId: '552477088226',
  appId: '1:552477088226:web:36fa28cb840c2547e841bb'
};

const DEVICE_KEY = 'vh_device', GATE_KEY = 'vh_gate', GRACE_DAYS = 7;
const gateEl = document.getElementById('authgate');
const bodyEl = document.getElementById('authgate-body');

function deviceId() {
  let d = null; try { d = localStorage.getItem(DEVICE_KEY); } catch (e) { /* yoksay */ }
  if (!d) { d = 'dev-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36); try { localStorage.setItem(DEVICE_KEY, d); } catch (e) { /* yoksay */ } }
  return d;
}
function saveGate(uid) { try { localStorage.setItem(GATE_KEY, JSON.stringify({ uid, dev: deviceId(), t: Date.now() })); } catch (e) { /* yoksay */ } }
function readGate() { try { return JSON.parse(localStorage.getItem(GATE_KEY) || 'null'); } catch (e) { return null; } }
function clearGate() { try { localStorage.removeItem(GATE_KEY); } catch (e) { /* yoksay */ } }
function showApp() { gateEl.style.display = 'none'; }
function showGate() { gateEl.style.display = 'flex'; }
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const view = html => { bodyEl.innerHTML = html; };
const loading = t => `<div class="ag-center"><div class="ag-spin"></div><div class="ag-note">${esc(t || 'Yükleniyor…')}</div></div>`;
const mesaj = (m, tip) => (m ? `<div class="ag-msg ${tip || 'err'}">${esc(m)}</div>` : '');

const HATALAR = {
  'auth/invalid-email': 'Geçersiz e-posta adresi.',
  'auth/user-not-found': 'Bu e-posta ile kayıt yok.',
  'auth/wrong-password': 'Şifre hatalı.',
  'auth/invalid-credential': 'E-posta veya şifre hatalı.',
  'auth/email-already-in-use': 'Bu e-posta zaten kayıtlı.',
  'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
  'auth/too-many-requests': 'Çok fazla deneme. Biraz sonra tekrar deneyin.',
  'auth/network-request-failed': 'İnternet bağlantısı yok.'
};
const hataMetni = e => HATALAR[e && e.code] || (e && e.message) || 'Bir hata oluştu.';

/* ---------- Ekranlar (düğmeler data-ag ile bağlanır) ---------- */
const sekmeler = aktif => `<div class="ag-tabs">
  <button type="button" data-ag="tab-login" class="${aktif === 'login' ? 'on' : ''}">Giriş yap</button>
  <button type="button" data-ag="tab-signup" class="${aktif === 'signup' ? 'on' : ''}">Üye ol</button></div>`;

function renderLogin(msg, tip) {
  view(sekmeler('login') + mesaj(msg, tip) +
    `<form data-ag-form="login">
      <div class="ag-field"><label for="ag-email">E-posta</label><input class="fi" id="ag-email" type="email" inputmode="email" autocomplete="username" placeholder="ornek@mail.com"></div>
      <div class="ag-field"><label for="ag-pass">Şifre</label><input class="fi" id="ag-pass" type="password" autocomplete="current-password" placeholder="••••••"></div>
      <button class="ag-btn" id="ag-go" type="submit">Giriş yap</button>
    </form>
    <div class="ag-note">Hesabın yoksa <b>Üye ol</b> ile kayıt olabilir, yönetici onayından sonra giriş yapabilirsin.</div>`);
}
function renderSignup(msg, tip) {
  view(sekmeler('signup') + mesaj(msg, tip) +
    `<form data-ag-form="signup">
      <div class="ag-field"><label for="ag-ad">Ad soyad</label><input class="fi" id="ag-ad" type="text" autocomplete="name" placeholder="Adınız"></div>
      <div class="ag-field"><label for="ag-email">E-posta</label><input class="fi" id="ag-email" type="email" inputmode="email" autocomplete="username" placeholder="ornek@mail.com"></div>
      <div class="ag-field"><label for="ag-pass">Şifre (en az 6 karakter)</label><input class="fi" id="ag-pass" type="password" autocomplete="new-password" placeholder="••••••"></div>
      <button class="ag-btn" id="ag-go" type="submit">Üye ol</button>
    </form>
    <div class="ag-note">Üye olduktan sonra hesabın <b>yönetici onayı</b> bekler. Onaylanınca giriş yapabilirsin.</div>`);
}
function renderPending(user) {
  view(`<div class="ag-msg warn"><b>Hesabın onay bekliyor.</b><br>Üyeliğin yönetici tarafından onaylandığında giriş yapabilirsin.</div>
    <div class="ag-note">Kayıtlı e-posta:<br><b>${esc(user.email)}</b></div>
    <button class="ag-btn ikincil" type="button" data-ag="recheck" style="margin-top:16px">Tekrar dene</button>
    <div class="ag-center"><button class="ag-link" type="button" data-ag="logout">Çıkış yap</button></div>`);
}
function renderDevice() {
  view(`<div class="ag-msg err"><b>Bu hesap başka bir cihaza kayıtlı.</b><br>Güvenlik nedeniyle her hesap tek cihazda kullanılabilir. Kendi hesabınsa yöneticiden cihaz sıfırlaması iste.</div>
    <div class="ag-center"><button class="ag-link" type="button" data-ag="logout">Çıkış yap</button></div>`);
}
function renderOffline() {
  view(`<div class="ag-msg info">Çevrimdışısın ve oturum doğrulama süresi doldu. Devam etmek için internete bağlanıp tekrar giriş yap.</div>
    <button class="ag-btn" type="button" data-ag="recheck">Tekrar dene</button>
    <div class="ag-center"><button class="ag-link" type="button" data-ag="logout">Çıkış yap</button></div>`);
}

function graceVarMi(uid) {
  const g = readGate();
  return g && (uid === undefined || g.uid === uid) && (uid === undefined || g.dev === deviceId()) && (Date.now() - g.t) < GRACE_DAYS * 86400000;
}

if (typeof firebase === 'undefined') {
  // SDK yüklenemedi (çok eski tarayıcı): yalnızca son doğrulamanın 7 günlük süresine bak
  if (graceVarMi()) gateEl.style.display = 'none';
} else {
  firebase.initializeApp(firebaseConfig);
  const auth = firebase.auth();
  const db = firebase.firestore();
  try { db.enablePersistence({ synchronizeTabs: true }).catch(() => {}); } catch (e) { /* yoksay */ }

  /** Onay ve cihaz kontrolü → {ok} | {ok:false, reason:'pending'|'device'} */
  function validate(user) {
    const dev = deviceId();
    return db.collection('onayli').doc(user.uid).get().then(onay => {
      const aktif = onay.exists && onay.data().aktif !== false;
      if (!aktif) return { ok: false, reason: 'pending' };
      const ref = db.collection('kullanicilar').doc(user.uid);
      return ref.get().then(k => {
        const bound = (k.exists ? (k.data() || {}) : {}).cihazId || '';
        if (!bound) return ref.set({ cihazId: dev, sonGiris: Date.now() }, { merge: true }).then(() => ({ ok: true }));
        if (bound !== dev) return { ok: false, reason: 'device' };
        ref.set({ sonGiris: Date.now() }, { merge: true }).catch(() => {});
        return { ok: true };
      });
    });
  }
  function graceOrBlock(user) {
    if (graceVarMi(user.uid)) showApp(); else { renderOffline(); showGate(); }
  }
  function sonucuUygula(user, r) {
    if (r.ok) { saveGate(user.uid); showApp(); }
    else if (r.reason === 'device') { renderDevice(); showGate(); }
    else { renderPending(user); showGate(); }
  }

  auth.onAuthStateChanged(user => {
    if (!user) { clearGate(); renderLogin(); showGate(); return; }
    showGate(); view(loading('Doğrulanıyor…'));
    if (navigator.onLine === false) { graceOrBlock(user); return; }
    validate(user).then(r => sonucuUygula(user, r)).catch(e => {
      if (e && e.code === 'permission-denied') { renderPending(user); showGate(); }
      else graceOrBlock(user); // ağ hatası → çevrimdışı süresi
    });
  });

  const alan = id => (document.getElementById(id) || {}).value || '';
  function girisYap() {
    const em = alan('ag-email'), pw = alan('ag-pass');
    if (!em || !pw) { renderLogin('E-posta ve şifre gerekli.'); return; }
    const btn = document.getElementById('ag-go'); btn.disabled = true; btn.textContent = 'Giriş yapılıyor…';
    auth.signInWithEmailAndPassword(em.trim(), pw).catch(e => renderLogin(hataMetni(e)));
  }
  function uyeOl() {
    const ad = alan('ag-ad'), em = alan('ag-email'), pw = alan('ag-pass');
    if (!ad.trim() || !em || !pw) { renderSignup('Tüm alanları doldurun.'); return; }
    const btn = document.getElementById('ag-go'); btn.disabled = true; btn.textContent = 'Kaydediliyor…';
    auth.createUserWithEmailAndPassword(em.trim(), pw)
      .then(cred => db.collection('kullanicilar').doc(cred.user.uid).set({ ad: ad.trim(), email: em.trim(), cihazId: '', olusturma: Date.now() }))
      .catch(e => renderSignup(hataMetni(e)));
    // Başarılıysa onAuthStateChanged → validate → onay bekliyor ekranı
  }
  function tekrarDene() {
    const u = auth.currentUser;
    if (!u) { renderLogin(); return; }
    view(loading('Kontrol ediliyor…'));
    if (navigator.onLine === false) { graceOrBlock(u); return; }
    validate(u).then(r => sonucuUygula(u, r)).catch(() => graceOrBlock(u));
  }
  function cikis() { return auth.signOut().then(() => { clearGate(); renderLogin(); }); }

  bodyEl.addEventListener('click', e => {
    const b = e.target.closest('[data-ag]'); if (!b) return;
    const ne = b.dataset.ag;
    if (ne === 'tab-login') renderLogin();
    else if (ne === 'tab-signup') renderSignup();
    else if (ne === 'recheck') tekrarDene();
    else if (ne === 'logout') cikis();
  });
  bodyEl.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.dataset.agForm === 'signup') uyeOl(); else girisYap();
  });

  window.cikisYap = () => {
    if (confirm('Çıkış yapmak istiyor musunuz?')) { cikis(); showGate(); }
  };
}
