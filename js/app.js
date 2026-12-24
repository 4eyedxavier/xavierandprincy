const room = $('room'), view = $('view'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let zoomAnim, current, busy = false;

$('gallery').innerHTML = CONTENT.photos.map(p => frame(p.file, p.caption, p.date)).join('');
document.querySelector('#vow article').innerHTML = paragraphs(VOW_LETTER);
document.querySelector('#letter article').innerHTML = CONTENT.letter.map(t => `<p>${t}</p>`).join('');

$('enter').onclick = () => { $('intro').classList.add('gone'); $('intro').inert = true; room.inert = false; };

async function go(obj) {
  if (busy) return; busy = true; current = obj;
  const r = obj.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const dx = innerWidth / 2 - cx, dy = innerHeight / 2 - cy;
  room.style.transformOrigin = `${cx}px ${cy}px`; room.inert = true;
  // the middle keyframe bends the path, so the camera travels in a curve
  zoomAnim = room.animate([
    { transform: 'none', filter: 'blur(0)', opacity: 1 },
    { transform: `translate(${dx*.35}px,${dy*.7}px) scale(1.8) rotate(${dx > 0 ? -2 : 2}deg)`, filter: 'blur(1px)', opacity: 1, offset: .5 },
    { transform: `translate(${dx}px,${dy}px) scale(5)`, filter: 'blur(10px)', opacity: 0 }
  ], { duration: calm ? 1 : 950, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
  await zoomAnim.finished;
  view.querySelectorAll('section').forEach(s => s.hidden = s.id !== obj.dataset.go);
  view.hidden = false; view.offsetWidth; view.classList.add('on'); $('back').focus(); busy = false;
}
async function back() {
  if (busy || view.hidden) return; busy = true;
  view.classList.remove('on');
  await new Promise(r => setTimeout(r, calm ? 1 : 350));
  view.hidden = true;
  zoomAnim.reverse(); await zoomAnim.finished; zoomAnim.cancel();
  room.inert = false; current.focus(); busy = false;
}
document.querySelectorAll('.obj').forEach(o => o.onclick = () => go(o));
$('back').onclick = back;
$('env').onclick = () => {
  $('env').classList.add('open');
  setTimeout(() => { $('env').hidden = true; document.querySelector('#letter article').hidden = false; }, calm ? 1 : 900);
};
addEventListener('click', e => { if (e.target.matches('.shot img')) { $('zoom').firstElementChild.src = e.target.src; $('zoom').showModal(); } });
$('zoom').onclick = () => $('zoom').close();
addEventListener('keydown', e => {
  if ($('zoom').open) return;
  if (e.key === 'Escape') back();
  if (!view.hidden && !$('stories').hidden) { if (e.key === 'ArrowRight') Book.turn(1); if (e.key === 'ArrowLeft') Book.turn(-1); }
});
