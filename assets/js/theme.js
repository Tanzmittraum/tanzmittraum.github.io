(() => {
  const root = document.documentElement;
  const scheme = window.matchMedia('(prefers-color-scheme: dark)');

  function preference() {
    try {
      const saved = localStorage.getItem('academic-theme');
      if (['light', 'dark', 'system'].includes(saved)) return saved;
    } catch {}
    return 'system';
  }

  function setTheme(value, save = false) {
    if (save) {
      try { localStorage.setItem('academic-theme', value); } catch {}
    }
    root.dataset.themePreference = value;
    root.dataset.theme = value === 'system' ? (scheme.matches ? 'dark' : 'light') : value;
  }

  setTheme(preference());
  scheme.addEventListener('change', () => setTheme(preference()));

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-theme-choice]').forEach((input) => {
      input.checked = input.value === preference();
      input.addEventListener('change', () => setTheme(input.value, true));
    });
    const menu = document.querySelector('[data-theme-menu]');
    if (menu) {
      document.addEventListener('click', (event) => {
        if (!menu.contains(event.target)) menu.open = false;
      });
      menu.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        menu.open = false;
        menu.querySelector('summary').focus();
      });
    }
  });
})();
