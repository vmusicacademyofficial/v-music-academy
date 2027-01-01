// Set the palette before paint, then attach the same control to each header.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'vma-theme';
  let control;
  function preferred() {
    try {
      const value = localStorage.getItem(key);
      if (value === 'dark' || value === 'light') return value;
    } catch {}
    return system.matches ? 'dark' : 'light';
  }
  function apply(theme) {
    root.dataset.theme = theme;
    if (!control) return;
    const dark = theme === 'dark';
    control.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    control.setAttribute('aria-label', control.title);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#101b2a' : '#f6fbff';
  }
  apply(preferred());
  const sync = () => apply(preferred());
  system.addEventListener?.('change', sync);
  window.addEventListener('storage', e => { if (!e.key || e.key === key) sync(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('header');
    control = header.querySelector('#themeToggle,#theme');
    if (!control) {
      control = document.createElement('button');
      header.querySelector('.brand').parentElement.append(control);
    }
    control.type = 'button';
    control.classList.add('vma-mode');
    control.removeAttribute('aria-pressed');
    control.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/></g>
      <path class="moon" d="M21 14A9 9 0 0 1 10 3a8 8 0 0 0 11 11Z"/></svg>`;
    apply(root.dataset.theme);
    control.addEventListener('click', () => {
      apply(root.dataset.theme === 'dark' ? 'light' : 'dark');
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
    });
    const trigger = document.querySelector('#learn-toggle');
    if (!trigger) return;
    const menu = document.querySelector('#navLinks');
    const mobile = document.querySelector('#menuToggle');
    const setOpen = open => {
      trigger.setAttribute('aria-expanded', String(open));
      document.querySelector('#learn-links').inert = !open;
    };
    function close() {
      setOpen(false);
      if (menu.classList.contains('open')) mobile.click();
    }
    trigger.addEventListener('click', () => setOpen(trigger.getAttribute('aria-expanded') !== 'true'));
    mobile.addEventListener('click', event => {
      setOpen(false);
      if (menu.classList.contains('open') && event.detail === 0) menu.querySelector('a').focus();
    });
    menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    for (const type of ['click','focusin']) document.addEventListener(type, e => {
      if (!trigger.parentElement.contains(e.target)) setOpen(false);
      if (!menu.contains(e.target) && !mobile.contains(e.target)) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (trigger.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        trigger.focus();
      } else if (menu.classList.contains('open')) {
        close();
        mobile.focus();
      }
    });
    matchMedia('(max-width: 1040px)').addEventListener?.('change', close);
  });
})();
