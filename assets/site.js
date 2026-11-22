const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');

function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
}

toggle.hidden = false;
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') === 'false'));
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
  closeMenu();
  toggle.focus();
});

document.addEventListener('focusin', (event) => {
  if (event.target !== toggle && !nav.contains(event.target)) closeMenu();
});

document.addEventListener('click', (event) => {
  if (!toggle.contains(event.target) && !nav.contains(event.target)) closeMenu();
});

window.matchMedia('(max-width: 1080px)').addEventListener('change', closeMenu);

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const entrance = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      entrance.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px 56px 0px' });

  document.querySelectorAll('.reveal').forEach((element) => entrance.observe(element));
}

const form = document.querySelector('#request-form');
if (form) {
  const service = form.querySelector('#service');
  const sizes = form.querySelector('#canopy-sizes');
  const attachment = form.querySelector('#drawing');
  const status = form.querySelector('.form-status');
  const fileError = form.querySelector('.file-error');
  const removeFile = form.querySelector('.remove-file');
  const allowedExtensions = /\.(pdf|dwg|dxf|jpe?g|png|webp)$/i;
  const maxBytes = 15 * 1024 * 1024;

  function validateAttachment() {
    const file = attachment.files[0];
    let error = '';
    if (file && !allowedExtensions.test(file.name)) error = 'Выберите файл PDF, DWG, DXF, JPG, PNG или WebP.';
    else if (file && file.size > maxBytes) error = 'Размер вложения превышает 15 МБ.';
    attachment.setCustomValidity(error);
    attachment.setAttribute('aria-invalid', String(Boolean(error)));
    fileError.textContent = error;
    fileError.hidden = !error;
    removeFile.hidden = !file;
  }

  attachment.addEventListener('change', validateAttachment);
  removeFile.addEventListener('click', () => {
    attachment.value = '';
    status.textContent = '';
    validateAttachment();
    attachment.focus();
  });
  const suggested = new URLSearchParams(location.search).get('service');

  if (Array.from(service.options).some((option) => option.value === suggested)) {
    service.value = suggested;
  }

  function updateDimensions() {
    const hasDimensions = service.value === 'canopies';
    sizes.hidden = !hasDimensions;
    sizes.disabled = !hasDimensions;
  }

  updateDimensions();
  service.addEventListener('change', updateDimensions);
  form.addEventListener('input', () => { status.textContent = ''; });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = attachment.files.length
      ? 'Данные проверены. Приложите выбранный файл к письму на psk.stroyin@yandex.ru.'
      : 'Данные проверены. Для расчёта отправьте описание на psk.stroyin@yandex.ru.';
    status.scrollIntoView({block: 'nearest'});
  });
  form.querySelector('button[type="submit"]').disabled = false;
}

// Wheel deltas vary by browser and mouse settings; preserve their distance.
const wheelMotion = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
let glideFrame = 0;
let glideTarget = 0;
function stopGlide() {
  cancelAnimationFrame(glideFrame);
  glideFrame = 0;
}
window.addEventListener('wheel', event => {
  if (!wheelMotion.matches || !event.cancelable || !event.deltaY || event.ctrlKey || event.shiftKey ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.target.closest('textarea,select,input,.menu-toggle[aria-expanded="true"] + nav')) {
    stopGlide();
    return;
  }
  const root = matchMedia('(max-width: 1120px)').matches ? document.querySelector('.site-scroll') : document.scrollingElement;
  const delta = event.deltaY * (event.deltaMode === 2 ? root.clientHeight : event.deltaMode === 1 ? 16 : 1);
  const start = root.scrollTop;
  const continuing = glideFrame && Math.sign(glideTarget - start) === Math.sign(delta);
  const end = Math.max(0, Math.min(root.scrollHeight - root.clientHeight, (continuing ? glideTarget : start) + delta));
  stopGlide();
  if (end === start) return;
  event.preventDefault();
  glideTarget = end;
  const begin = performance.now();
  function advance(now) {
    const t = Math.max(0, Math.min(1, (now - begin) / 325));
    root.scrollTop = start + (end - start) * (1 - (1 - t) ** 2);
    glideFrame = t < 1 ? requestAnimationFrame(advance) : 0;
  }
  glideFrame = requestAnimationFrame(advance);
}, { passive: false });
for (const type of ['pointerdown', 'touchstart', 'keydown', 'resize', 'pagehide']) {
  window.addEventListener(type, stopGlide, { passive: true });
}
wheelMotion.addEventListener('change', stopGlide);
