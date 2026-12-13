/* Load real artwork only when it exists. Keep empty frames clean while building. */
const hero = document.querySelector('#hero-frame');
const motion = document.querySelector('#motion');
const counter = document.querySelector('#frame-count');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const heroImages = [...hero.querySelectorAll('img')];
function loadArt(img) {
  return new Promise(resolve => {
    img.addEventListener('load', () => {
      img.hidden = false;
      img.closest('.art-slot').classList.add('has-art');
      resolve(img);
    }, { once: true });
    img.addEventListener('error', () => { img.hidden = true; resolve(null); }, { once: true });
    // Hidden lazy images may never start loading. Load these small preview assets normally.
    img.loading = 'eager';
    img.src = img.dataset.src;
  });
}
document.querySelectorAll('.art-slot img:not(.hero-shot)').forEach(loadArt);
Promise.all(heroImages.map(loadArt)).then(results => {
  const slides = results.filter(Boolean);
  if (!slides.length) { counter.textContent = 'Artwork pending'; return; }
  let index = 0, timer = null, paused = false;
  function show(i) {
    slides.forEach((img, n) => {
      img.classList.toggle('active', n === i);
      img.setAttribute('aria-hidden', String(n !== i));
    });
    counter.textContent = `${String(i + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  }
  function stop() { clearTimeout(timer); timer = null; }
  function schedule() {
    stop();
    if (paused || reduceMotion.matches || index >= slides.length - 1) return;
    timer = setTimeout(() => { index += 1; show(index); update(); schedule(); }, 3200);
  }
  function update() {
    motion.textContent = index === slides.length - 1 ? 'Replay sequence' : paused ? 'Resume motion' : 'Pause motion';
  }
  function setup() {
    stop();
    motion.hidden = slides.length < 2 || reduceMotion.matches;
    paused = false;
    index = reduceMotion.matches ? slides.length - 1 : 0;
    show(index); update(); schedule();
  }
  motion.addEventListener('click', () => {
    if (index === slides.length - 1) { index = 0; paused = false; show(index); }
    else paused = !paused;
    update(); schedule();
  });
  reduceMotion.addEventListener('change', setup);
  setup();
});
