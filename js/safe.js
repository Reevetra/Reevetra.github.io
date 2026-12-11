'use strict';
/* Safe rendering for everything that comes from remote JSON (XSS protection). DOMPurify is vendored in assets/vendor/purify.min.js.
   Rule: remote HTML is rendered only through safeHtml()/renderSafe(); plain strings keep going through esc(). Without DOMPurify nothing is rendered as HTML. */
const SAFE_TAGS = ['p', 'br', 'div', 'span', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'sub', 'sup', 'ul', 'ol', 'li', 'blockquote', 'h1', 'h2', 'h3', 'h4', 'pre', 'code', 'hr', 'a'];
const SAFE_STYLE = new Set(['color', 'background-color', 'font-weight', 'font-style', 'text-decoration', 'text-align', 'direction']);
const SAFE_CSS_VALUE = /^[#\w\s(),.%-]{1,60}$/;
const SAFE_CFG = { ALLOWED_TAGS: SAFE_TAGS, ALLOWED_ATTR: ['href', 'target', 'rel', 'dir', 'style'], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false, ALLOWED_URI_REGEXP: /^(?:https?:|mailto:)/i };
if (window.DOMPurify) DOMPurify.addHook('afterSanitizeAttributes', el => {
  if (el.tagName === 'A' && el.hasAttribute('href')) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); }
  if (el.hasAttribute && el.hasAttribute('style')) {                      // keep only harmless formatting declarations (no url(), no expression)
    const keep = el.getAttribute('style').split(';').map(d => d.split(':')).filter(([k, v]) => v && SAFE_STYLE.has(k.trim().toLowerCase()) && SAFE_CSS_VALUE.test(v.trim()) && !/url|expression|import/i.test(v)).map(([k, v]) => `${k.trim()}:${v.trim()}`).join(';');
    keep ? el.setAttribute('style', keep) : el.removeAttribute('style');
  }
});
const plain = s => { const d = document.createElement('div'); d.textContent = String(s == null ? '' : s); return d.innerHTML; };
const safeHtml = h => window.DOMPurify ? DOMPurify.sanitize(String(h == null ? '' : h), SAFE_CFG) : plain(h);
function renderSafe(el, html) { el.innerHTML = safeHtml(html); }
/* an image source is accepted only if it is an inline webp/png/jpeg or a blob */
function safeImgSrc(u) {
  u = String(u || '').trim();
  return /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(u) || /^blob:/.test(u) || IMG_REF.test(u) ? u : '';
}
/* clean a whole loaded payload once, right after download and before anything is rendered */
function sanitizePayload(p) {
  if (!p || typeof p !== 'object') return p;
  const secs = [...Object.values(p.journals || {}).flatMap(j => j && j.sections || []), ...(p.template || [])];
  secs.forEach(s => {
    if (!s || typeof s !== 'object') return;
    if (s.type === 'text') s.value = safeHtml(s.value);
    else if (s.type === 'images') s.value = (Array.isArray(s.value) ? s.value : []).map(safeImgSrc).filter(Boolean);
    else if (s.type === 'link') s.value = typeof safeUrl === 'function' ? safeUrl(s.value) : (/^https?:\/\//i.test(String(s.value)) ? String(s.value) : '');
  });
  return p;
}
