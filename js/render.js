const $ = id => document.getElementById(id);
const db = window.supabase && CONFIG.url ? window.supabase.createClient(CONFIG.url, CONFIG.key, { auth: { persistSession: false } }) : null;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
const frame = (file, caption = '', date = '') => `<figure><div class="shot">${/^http/.test(file) ? '' : `<span>Add ${esc(file)}</span>`}<img src="${esc(/^http/.test(file) ? file : 'assets/images/' + file)}" alt="${esc(caption || 'Our photo')}" loading="lazy" onerror="this.remove()"></div><figcaption>${esc(caption)} <small>${esc(date)}</small></figcaption></figure>`;
const paragraphs = t => String(t || '').split('\n').filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('');
const entry = e => `<h3>${esc(e.title)}</h3>${e.date ? `<small>${esc(e.date)}</small>` : ''}${paragraphs(e.description)}`;
const photosOf = e => (e.images || []).map(i => frame(i.url || i.file, i.caption)).join('');
function source(url = '') {
  let m = url.match(/^https:\/\/open\.spotify\.com\/(?:intl-[\w-]+\/)?(track|album|playlist|episode)\/(\w+)/);
  if (m) return { type: 'spotify', id: `spotify:${m[1]}:${m[2]}` };
  m = url.match(/^https:\/\/(?:youtu\.be\/|(?:www\.|music\.|m\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/))([\w-]{11})/);
  if (m) return { type: 'youtube', id: m[1] };
  return /^(https:\/\/|assets\/music\/).+\.(mp3|m4a|aac|ogg|wav)(\?.*)?$/i.test(url) ? { type: 'audio', id: url } : null;
}
const imageUrl = f => /^https?:/.test(f) ? f : 'assets/images/' + f;
const tracks = [];
const songCard = s => `<article class="song" data-i="${tracks.push(s) - 1}"><div class="sleeve">${frame(s.art || 'album-art.jpg')}</div><h3>${esc(s.title)}</h3><p>${esc(s.artist)}</p>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}<button class="pill" aria-label="Play or pause ${esc(s.title)}">▶ / ❚❚</button>${safeUrl(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">Listen on its site</a>` : ''}</article>`;
