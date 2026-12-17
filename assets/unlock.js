// Decrypts a protected piece in the browser. Passwords that work are remembered
// on this device for 30 days, or until the viewer presses "Lock on this device".
import { renderBundle } from './markdown.js';

(function () {
  var box = JSON.parse(document.getElementById('box').textContent);
  var form = document.getElementById('gate');
  var input = document.getElementById('pw');
  var msg = document.getElementById('gate-msg');
  var out = document.getElementById('unlocked');
  var KEY = 'portfolio:passwords';

  function bytes(b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); }
  var DAYS = 30;
  // localStorage rather than a cookie: a cookie would send the password to the server on every request.
  function saved() {
    try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter(function (e) { return e.until > Date.now(); }); } catch (e) { return []; }
  }
  function remember(pw) {
    if (saved().some(function (e) { return e.pw === pw; })) return;
    try { localStorage.setItem(KEY, JSON.stringify(saved().concat({ pw: pw, until: Date.now() + DAYS * 864e5 }))); } catch (e) {}
  }
  function forget() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  }

  async function open(pw) {
    var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    var key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(box.salt), iterations: box.iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    var plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(box.iv) }, key, bytes(box.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }

  function show(bundle) {
    out.innerHTML = renderBundle(bundle);
    out.hidden = false;
    form.hidden = true;
    var lock = document.createElement('button');
    lock.type = 'button';
    lock.className = 'relock';
    lock.textContent = 'Lock on this device';
    lock.addEventListener('click', forget);
    out.append(lock);
  }

  async function attempt(pw) {
    var bundle;
    try { bundle = await open(pw); } catch (e) { return false; }
    remember(pw);
    show(bundle);
    return true;
  }

  if (!window.crypto || !crypto.subtle) { msg.textContent = 'Unlocking needs a secure (https) connection.'; return; }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    msg.textContent = 'Checking…';
    if (await attempt(input.value)) out.focus();
    else { msg.textContent = 'That password did not work.'; input.select(); }
  });

  (async function () { for (var entry of saved()) if (await attempt(entry.pw)) return; })();
})();
