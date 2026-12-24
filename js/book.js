const Book = (() => {
  const el = $('book'), narrow = matchMedia('(max-width:700px)');
  const toPages = list => ['<h3 class="title">Our stories</h3><p>Tap to turn the page.</p>',
    ...list.map(e => `<div class="story">${entry(e)}${(e.images || []).filter(i => i.caption).map(i => `<p class="caption">${esc(i.caption)}</p>`).join('')}</div>`), '<p class="title">More pages to come ♡</p>'];
  let pages = toPages(journalData);
  let at = 0, single, leaves;
  function build() {
    single = narrow.matches; at = 0; el.className = single ? 'single' : '';
    const step = single ? 1 : 2;
    const face = (i, side) => `<div class="face ${side}">${pages[i] || ''}${i ? `<small class="num">${i}</small>` : ''}</div>`;
    el.innerHTML = '';
    for (let i = 0; i < pages.length; i += step)
      el.insertAdjacentHTML('beforeend', `<div class="leaf">${face(i, 'front')}${single ? '<div class="face back"></div>' : face(i + 1, 'rear back')}</div>`);
    leaves = [...el.children]; draw();
  }
  function draw(moving) {
    leaves.forEach((l, i) => {
      l.classList.toggle('flipped', i < at);
      l.style.zIndex = i === moving ? 99 : i < at ? i : leaves.length - i;
      l.children[0].inert = i !== at; l.children[1].inert = i !== at - 1;
    });
    $('prev').disabled = !at; $('next').disabled = at === last();
  }
  const last = () => leaves.length - (single ? 1 : 0);
  function turn(dir) {
    const to = at + dir; if (to < 0 || to > last()) return;
    const moving = dir > 0 ? at : to; at = to; draw(moving);
    setTimeout(draw, 900);
  }
  let x = null, swiped = false;
  el.onpointerdown = e => { x = e.clientX; swiped = false; };
  el.onpointerup = e => { const d = e.clientX - x; if (x !== null && Math.abs(d) > 40) { swiped = true; turn(d < 0 ? 1 : -1); } x = null; };
  el.onclick = e => {
    if (swiped || e.target.matches('img')) return;
    const r = el.getBoundingClientRect();
    turn(at && e.clientX - r.left < r.width * (single ? .3 : .5) ? -1 : 1);
  };
  $('prev').onclick = () => turn(-1); $('next').onclick = () => turn(1);
  narrow.onchange = build; build();
  return { turn, load(list) { pages = toPages(list); build(); } };
})();
