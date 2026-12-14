/* Missing media keeps its intentional placeholder. */
for (const img of document.querySelectorAll('.art-slot img')) {
  img.addEventListener('load', () => {
    img.hidden = false;
    img.closest('.art-slot').classList.add('has-art');
  }, { once: true });
  img.addEventListener('error', () => { img.hidden = true; }, { once: true });
  img.loading = 'eager';
  img.src = img.dataset.src;
}

const hero = document.querySelector('#hero-frame');
const video = document.querySelector('#intro-video');
const motion = document.querySelector('#motion');
const status = document.querySelector('#video-status');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateButton() {
  motion.textContent = video.paused ? 'Play animation' : 'Pause animation';
  status.textContent = video.paused ? 'Paused' : 'Looping';
}
function startVideo() {
  // Muting makes autoplay eligible in most browsers; a manual fallback remains available.
  video.muted = true;
  video.play().catch(updateButton);
}
video.addEventListener('loadeddata', () => {
  video.hidden = false;
  hero.classList.add('has-art');
  motion.hidden = false;
  updateButton();
});
video.addEventListener('loadedmetadata', () => {
  // Reveal controls even when a mobile browser defers loading the first frame.
  video.hidden = false;
  hero.classList.add('has-art');
  motion.hidden = false;
  updateButton();
});
video.addEventListener('error', () => {
  video.hidden = true;
  hero.classList.remove('has-art');
  motion.hidden = true;
  status.textContent = 'MP4 pending';
});
video.addEventListener('play', updateButton);
video.addEventListener('pause', updateButton);
motion.addEventListener('click', () => {
  if (video.paused) startVideo();
  else video.pause();
});
reduceMotion.addEventListener('change', event => {
  if (event.matches) video.pause();
});
video.src = video.dataset.src;
if (!reduceMotion.matches) startVideo();
