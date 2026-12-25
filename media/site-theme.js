(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'softinfotech-theme-mode';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const names = { system: 'Según el sistema', light: 'Claro', dark: 'Oscuro' };
  const normalize = value => value === 'light' || value === 'dark' ? value : 'system';
  let mode = 'system', picker, summary, buttons = [];
  function load() {
    for (const name of ['localStorage','sessionStorage']) {
      try { const value = window[name].getItem(key); if (value !== null) return normalize(value); } catch {}
    }
    return 'system';
  }
  function save() {
    for (const name of ['localStorage','sessionStorage']) {
      try { window[name].setItem(key, mode); return; } catch {}
    }
  }
  function render() {
    const resolved = mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
    root.dataset.theme = resolved;
    root.dataset.themeMode = mode;
    if (!picker) return;
    summary.setAttribute('aria-label', 'Cambiar tema. ' + names[mode]);
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === mode)));
  }
  mode = load();
  render();
  if (document.referrer) {
    const previous = new URL(document.referrer);
    const base = new URL('.', previous).pathname;
    const destination = location.pathname.slice(base.length);
    if (previous.origin === location.origin && location.pathname.startsWith(base) &&
        (previous.pathname === base || previous.pathname === base + 'index.html') &&
        /^(catalogo|demostracion)\/index\.html$/.test(destination)) {
      root.dataset.fromHome = '';
    }
  }
  if (system.addEventListener) system.addEventListener('change', render);
  else if (system.addListener) system.addListener(render);
  window.addEventListener('storage', event => { if (event.key === key) { mode = load(); render(); } });
  function init() {
    picker = document.querySelector('.theme-picker');
    if (!picker) return;
    summary = picker.querySelector('summary');
    buttons = Array.from(picker.querySelectorAll('[data-theme-choice]'));
    buttons.forEach(button => button.addEventListener('click', () => {
      mode = normalize(button.dataset.themeChoice);
      save();
      picker.open = false;
      summary.focus();
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const transition = document.startViewTransition(render);
        transition.ready.catch(() => {});
      } else {
        render();
      }
    }));
    picker.addEventListener('keydown', event => {
      if (event.key === 'Escape' && picker.open) {
        event.preventDefault();
        picker.open = false;
        summary.focus();
      }
    });
    const toggles = document.querySelectorAll('.mobile-trigger');
    const closePanels = () => toggles.forEach(button => button.setAttribute('aria-expanded', 'false'));
    toggles.forEach(button => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      button.addEventListener('click', () => {
        const opening = button.getAttribute('aria-expanded') !== 'true';
        closePanels();
        if (opening) {
          picker.open = false;
          button.setAttribute('aria-expanded', 'true');
          panel.querySelector('input, a')?.focus();
        }
      });
      panel.addEventListener('click', event => {
        if (event.target.closest('a')) closePanels();
      });
      panel.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          closePanels();
          button.focus();
        }
      });
    });
    picker.addEventListener('toggle', () => { if (picker.open) closePanels(); });
    const header = picker.closest('header');
    function dismiss(event) {
      if (!header.contains(event.target)) closePanels();
      if (!picker.contains(event.target)) picker.open = false;
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    window.matchMedia('(max-width: 820px)').addEventListener('change', closePanels);
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
