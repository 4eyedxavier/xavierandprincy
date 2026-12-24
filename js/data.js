// songs from content.js, replaced per collection by published Supabase songs
function showSongs(remote = []) {
  for (const c of ['princy', 'xavier']) {
    const own = remote.filter(s => s.collection === c);
    $(c + '-list').innerHTML = (own.length ? own : CONTENT.songs[c]).map(songCard).join('');
  }
}
showSongs();
(async () => {
  if (!db) return;
  const get = t => db.from(t).select('*').eq('published', true).order('sort_order');
  const [e, s] = await Promise.all([get('entries'), get('songs')]);
  if (s.data) showSongs(s.data);
  if (!e.data?.length) return; // keep built-in entries
  const stories = e.data.filter(x => x.type === 'story');
  const letter = e.data.find(x => x.type === 'letter'), pics = e.data.filter(x => x.type === 'photo');
  if (stories.length) Book.load(stories);
  if (letter) document.querySelector('#letter article').innerHTML = paragraphs(letter.description);
  if (pics.length) {
    $('gallery').classList.add('remote');
    $('gallery').insertAdjacentHTML('beforeend', pics.map(p => (p.images || []).map(i => frame(i.url, p.title, p.date)).join('')).join(''));
  }
})();
