// A small, predictable subset of Markdown. Used by the build and, for protected pieces, by the browser.
export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const isLocalRef = (url) => !/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(url);

/* ---------- Markdown (a small, predictable subset) ---------- */
function inline(text, asset) {
  const holds = [];
  const hold = (html) => `\u0000${holds.push(html) - 1}\u0000`;
  const safe = (u) => (/^(javascript|data|vbscript):/i.test(u) ? '#' : u);
  let s = text
    .replace(/`([^`]+)`/g, (_, c) => hold(`<code>${esc(c)}</code>`))
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, u) => hold(`<img src="${esc(asset(safe(u)))}" alt="${esc(alt)}" loading="lazy">`))
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, u) => hold(`<a href="${esc(safe(u))}">${esc(label)}</a>`));
  s = esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // links may contain held code, so restore until nothing is left
  while (/\u0000\d+\u0000/.test(s)) s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => holds[i]);
  return s;
}

export function markdown(src, asset = (u) => u) {
  const blocks = src.replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '').split(/\n\s*\n/);
  return blocks.map((block) => {
    const b = block.trim();
    if (!b) return '';
    let m;
    if ((m = b.match(/^(#{2,4}) (.+)$/))) return `<h${m[1].length}>${inline(m[2], asset)}</h${m[1].length}>`;
    if ((m = b.match(/^@embed (https:\/\/\S+)(?: +(.*))?$/))) return `<div class="embed"><iframe src="${esc(m[1])}" title="${esc(m[2] || 'Embedded content')}" loading="lazy" allowfullscreen></iframe></div>`;
    if ((m = b.match(/^!\[([^\]]*)\]\(([^)\s]+)\)(?:\n\*(.+)\*)?$/))) return `<figure>${inline(`![${m[1]}](${m[2]})`, asset)}${m[3] ? `<figcaption>${inline(m[3], asset)}</figcaption>` : ''}</figure>`;
    const lines = b.split('\n');
    if (lines.every((l) => /^- /.test(l))) return `<ul>${lines.map((l) => `<li>${inline(l.slice(2), asset)}</li>`).join('')}</ul>`;
    if (lines.every((l) => /^\d+\. /.test(l))) return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\d+\. /, ''), asset)}</li>`).join('')}</ol>`;
    if (lines.every((l) => /^>/.test(l))) return `<blockquote><p>${inline(lines.map((l) => l.replace(/^> ?/, '')).join(' '), asset)}</p></blockquote>`;
    return `<p>${inline(lines.join(' '), asset)}</p>`;
  }).join('\n');
}

const IMAGE = { jpg: 'jpeg', svg: 'svg+xml' };
// A decrypted bundle ({ md, files }) to HTML, with its images inlined.
export function renderBundle({ md, files }) {
  return markdown(md, (u) => {
    if (!files[u]) return u;
    const ext = u.split('.').pop().toLowerCase();
    return `data:image/${IMAGE[ext] || ext};base64,${files[u]}`;
  });
}
