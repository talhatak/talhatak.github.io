// Keep the gallery usable as ordinary image links when JavaScript is unavailable.
const renderLinks = [...document.querySelectorAll('.render-link')];
const filters = document.querySelector('.gallery-filters');
filters.hidden = false;
filters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  filters.querySelectorAll('button').forEach((item) => {
    item.setAttribute('aria-pressed', String(item === button));
  });
  document.querySelectorAll('.gallery-slot').forEach((card) => {
    card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
  });
});

const dialog = document.querySelector('.render-dialog');
const preview = dialog.querySelector('.lightbox-image');
const previewTitle = dialog.querySelector('#render-title');
const count = dialog.querySelector('.lightbox-count');
let visibleRenders = [];
let currentRender = 0;

function showRender(index) {
  currentRender = (index + visibleRenders.length) % visibleRenders.length;
  const link = visibleRenders[currentRender];
  preview.src = link.href;
  preview.alt = link.querySelector('img').alt;
  previewTitle.textContent = link.dataset.caption;
  count.textContent = `${currentRender + 1} of ${visibleRenders.length}`;
}

renderLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    visibleRenders = renderLinks.filter((item) => !item.closest('.gallery-slot').hidden);
    showRender(visibleRenders.indexOf(link));
    dialog.showModal();
    document.documentElement.classList.add('lightbox-open');
  });
});

dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
dialog.querySelector('.lightbox-prev').addEventListener('click', () => showRender(currentRender - 1));
dialog.querySelector('.lightbox-next').addEventListener('click', () => showRender(currentRender + 1));
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  document.documentElement.classList.remove('lightbox-open');
  preview.removeAttribute('src');
});
dialog.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showRender(currentRender + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

// Import the local viewer and fetch a GLB only after a visitor asks to explore it.
let viewerLibrary;
document.querySelectorAll('.model-stage').forEach((stage) => {
  const button = stage.querySelector('.model-load');
  const status = stage.parentElement.querySelector('.model-status');
  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = 'Loading 3D view…';
    status.textContent = 'Preparing the interactive model. The render stays visible while it loads.';
    let viewer;
    let settled = false;

    function fail() {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (viewer) viewer.remove();
      button.disabled = false;
      button.hidden = false;
      button.textContent = 'Retry 3D view';
      status.textContent = 'The 3D view could not load. You can still explore the renders below, or retry. If opening files directly, use a local web server.';
    }

    const timeout = setTimeout(fail, 45000);
    try {
      if (!viewerLibrary) {
        viewerLibrary = import('./vendor/model-viewer.min.js').catch((error) => {
          viewerLibrary = null;
          throw error;
        });
      }
      await viewerLibrary;
      if (settled) return;
      viewer = document.createElement('model-viewer');
      viewer.setAttribute('alt', `Interactive ${stage.dataset.modelName} model. Use arrow keys or drag to rotate, and scroll or pinch to zoom.`);
      viewer.setAttribute('camera-controls', '');
      viewer.setAttribute('touch-action', 'pan-y');
      viewer.setAttribute('disable-pan', '');
      viewer.setAttribute('interaction-prompt', 'none');
      viewer.setAttribute('environment-image', 'neutral');
      viewer.setAttribute('camera-orbit', '15deg 78deg auto');
      viewer.setAttribute('shadow-intensity', '0.5');
      viewer.setAttribute('exposure', '1');
      viewer.setAttribute('loading', 'eager');
      viewer.addEventListener('error', fail);
      viewer.addEventListener('load', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        stage.classList.add('model-ready');
        button.hidden = true;
        status.textContent = 'Drag to rotate. Scroll or pinch to zoom. Keyboard: focus the model and use the arrow keys.';
        viewer.focus();
      }, { once: true });
      viewer.setAttribute('src', stage.dataset.model);
      stage.append(viewer);
    } catch {
      fail();
    }
  });
});
