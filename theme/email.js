// "Email" slides out to the right, then the address slides in from the right. Click again to copy it.
// Without JavaScript it stays an ordinary mailto link.
const link = document.querySelector('a.mail');
if (link) {
  const address = link.getAttribute('href').replace(/^mailto:/, '');
  const [word, full] = link.querySelectorAll('.mw span');
  const box = link.querySelector('.mw');
  const note = link.parentNode.querySelector('.copied');
  const touch = matchMedia('(hover: none)');
  let closeTimer, noteTimer;

  const size = () => { box.style.width = `${(link.classList.contains('on') ? full : word).offsetWidth}px`; };
  const set = (on) => { link.classList.toggle('on', on); size(); };
  const open = () => { set(true); clearTimeout(closeTimer); closeTimer = setTimeout(() => set(false), 5000); };
  size();
  document.fonts?.ready.then(size);

  link.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(); });
  link.addEventListener('focus', open);
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (!link.classList.contains('on')) { open(); if (touch.matches) return; }
    const failed = () => { location.href = link.href; };
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(address).then(() => {
      note.textContent = 'Copied!';
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => { note.textContent = ''; }, 1800);
    }, failed);
  });
}
