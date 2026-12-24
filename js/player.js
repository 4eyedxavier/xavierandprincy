// One player for both rooms. "Playing" is shown only when the source itself reports it.
const Player = (() => {
  let ctl, card, key, token = 0, state, waiting;
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function set(next, pos, dur, message) {
    state = next;
    if (next !== 'loading') clearTimeout(waiting);
    $('p-status').textContent = message || { loading: 'Loading…', playing: 'Now playing', paused: 'Paused', blocked: 'Press play in the player to start', error: 'This song can’t be played here. Use “Listen” on the song.' }[next];
    $('p-toggle').textContent = next === 'playing' ? '❚❚' : '▶';
    $('p-toggle').setAttribute('aria-label', next === 'playing' ? 'Pause' : 'Play');
    card?.classList.toggle('playing', next === 'playing');
    card?.classList.toggle('selected', true);
    if (dur > 0) {
      Object.assign($('p-seek'), { disabled: false, max: dur, value: pos });
      $('p-time').textContent = `${fmt(pos)} / ${fmt(dur)}`;
    }
  }
  function stop() {
    token++; clearTimeout(waiting);
    ctl?.destroy(); ctl = null; key = null;
    card?.classList.remove('playing', 'selected'); card = null;
    $('p-stage').innerHTML = ''; $('player').hidden = true; $('view').classList.remove('has-player');
  }
  const script = src => new Promise((ok, fail) => document.head.append(Object.assign(document.createElement('script'), { src, onload: ok, onerror: fail })));
  let ytApi, spApi;
  const youtube = () => ytApi ||= new Promise((ok, fail) => { window.onYouTubeIframeAPIReady = () => ok(window.YT); script('https://www.youtube.com/iframe_api').catch(e => { ytApi = null; fail(e); }); });
  const spotify = () => spApi ||= new Promise((ok, fail) => { window.onSpotifyIframeApiReady = ok; script('https://open.spotify.com/embed/iframe-api/v1').catch(e => { spApi = null; fail(e); }); });

  async function play(song, el) {
    if (key === el.dataset.i) return toggle();
    stop();
    const mine = token, live = () => mine === token, src = source(song.url);
    key = el.dataset.i; card = el;
    $('player').hidden = false; $('view').classList.add('has-player');
    $('p-title').textContent = song.title; $('p-artist').textContent = song.artist;
    $('p-art').hidden = false; $('p-art').src = imageUrl(song.art || 'album-art.jpg');
    Object.assign($('p-seek'), { disabled: true, value: 0 }); $('p-time').textContent = '';
    $('p-toggle').disabled = true;
    if (!src) return set('error', 0, 0, 'No playable link has been added for this song yet.');
    set('loading');
    waiting = setTimeout(() => live() && set('blocked'), 6000);
    const ready = c => { ctl = c; $('p-toggle').disabled = false; };
    const mount = $('p-stage').appendChild(document.createElement('div'));
    try {
      if (src.type === 'audio') {
        const a = new Audio(src.id);
        const report = s => live() && set(s, a.currentTime, a.duration);
        a.onplaying = () => report('playing'); a.onpause = () => report('paused'); a.ontimeupdate = () => report(a.paused ? 'paused' : 'playing'); a.onerror = () => report('error');
        ready({ toggle: () => a.paused ? a.play().catch(() => report('blocked')) : a.pause(), seek: t => a.currentTime = t, destroy: () => { a.pause(); a.removeAttribute('src'); } });
        a.play().catch(() => !a.error && report('blocked'));
      } else if (src.type === 'youtube') {
        const YT = await youtube(); if (!live()) return;
        let timer;
        const p = new YT.Player(mount, { videoId: src.id, width: '100%', height: 200, playerVars: { autoplay: 1, playsinline: 1, rel: 0 }, events: {
          onReady: () => { if (!live()) return; ready({ toggle: () => p.getPlayerState() === 1 ? p.pauseVideo() : p.playVideo(), seek: t => p.seekTo(t, true), destroy: () => { clearInterval(timer); p.destroy(); } });
            p.playVideo(); timer = setInterval(() => state === 'playing' && set('playing', p.getCurrentTime(), p.getDuration()), 500); },
          onStateChange: e => { const s = { 1: 'playing', 2: 'paused', 0: 'paused', 3: 'loading' }[e.data]; if (s && live()) set(s, p.getCurrentTime(), p.getDuration()); },
          onError: () => live() && set('error') } });
      } else {
        const api = await spotify(); if (!live()) return;
        api.createController(mount, { uri: src.id, width: '100%', height: 80 }, c => {
          if (!live()) return c.destroy();
          ready({ toggle: () => c.togglePlay(), seek: t => c.seek(t), destroy: () => c.destroy() });
          c.addListener('playback_update', ({ data: d }) => {
            if (!live()) return;
            if (d.isBuffering) return set('loading');
            if (d.isPaused && !d.position && state === 'loading') return;
            set(d.isPaused ? 'paused' : 'playing', d.position / 1000, d.duration / 1000);
          });
          c.addListener('ready', () => live() && c.play());
          c.play();
        });
      }
    } catch (err) { console.warn('player', err); if (live()) set('error', 0, 0, 'The player could not load. Check the internet connection.'); }
  }
  const toggle = () => ctl?.toggle();
  $('p-toggle').onclick = toggle;
  $('p-seek').oninput = e => ctl?.seek(+e.target.value);
  addEventListener('click', e => {
    const el = e.target.closest('.song');
    if (el && !e.target.closest('a')) play(tracks[el.dataset.i], el);
  });
  $('back').addEventListener('click', stop);
  addEventListener('keydown', e => e.key === 'Escape' && stop());
  return { stop };
})();
