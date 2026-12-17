(() => {
  const root = document.documentElement;
  const button = document.getElementById('theme');
  const media = matchMedia('(prefers-color-scheme: light)');
  let saved;
  try { saved = localStorage.getItem('graft-theme'); } catch {}
  function apply(theme) {
    root.dataset.theme = theme;
    button?.setAttribute('aria-pressed', String(theme === 'light'));
    button?.setAttribute('aria-label', 'Light theme');
  }
  apply(saved === 'dark' || saved === 'light' ? saved : media.matches ? 'light' : 'dark');
  button?.addEventListener('click', () => {
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    apply(theme);
    try { localStorage.setItem('graft-theme', theme); } catch {}
  });
})();
