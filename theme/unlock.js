// Decrypts a protected piece in the browser. Passwords that work are remembered until the tab closes.
import { renderBundle } from './markdown.js';

(function () {
  var box = JSON.parse(document.getElementById('box').textContent);
  var form = document.getElementById('gate');
  var input = document.getElementById('pw');
  var msg = document.getElementById('gate-msg');
  var out = document.getElementById('unlocked');
  var KEY = 'portfolio:passwords';

  function bytes(b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); }
  function remembered() { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function remember(pw) {
    try { if (remembered().indexOf(pw) < 0) sessionStorage.setItem(KEY, JSON.stringify(remembered().concat(pw))); } catch (e) {}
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

  (async function () { for (var pw of remembered()) if (await attempt(pw)) return; })();
})();
