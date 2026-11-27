(() => {
  const storageKey = 'talha-portfolio-theme';
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  let preference;
  let toggle;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch {
    // The toggle still works when browser storage is unavailable.
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content =
      theme === 'dark' ? '#11151d' : '#f7f8fa';
    if (toggle) toggle.setAttribute('aria-pressed', String(theme === 'dark'));
  }

  // Run before styles load to avoid flashing the wrong theme on refresh.
  applyTheme(preference || (systemTheme.matches ? 'dark' : 'light'));

  systemTheme.addEventListener('change', (event) => {
    if (!preference) applyTheme(event.matches ? 'dark' : 'light');
  });

  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.querySelector('.theme-toggle');
    toggle.hidden = false;
    toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    toggle.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(preference);
      try {
        localStorage.setItem(storageKey, preference);
      } catch {
        // Keep the selected theme for this visit even if it cannot be saved.
      }
    });
  });
})();
