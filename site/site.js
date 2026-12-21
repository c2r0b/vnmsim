// VNMSim landing page. No tracking, no cookies. The one request it makes is
// to GitHub's public release list, to point the download buttons at the
// newest files. Without this script every link still works: they go to the
// releases page.
(() => {
  'use strict';

  // Header gets a border once the page scrolls.
  const head = document.querySelector('[data-head]');
  if (head) {
    const update = () => head.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // Light or dark: the system setting unless the visitor chose otherwise.
  // Choosing what the system already shows forgets the choice. The choice
  // stays in this browser only.
  const toggle = document.querySelector('[data-theme-toggle]');
  if (toggle) {
    const root = document.documentElement;
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const current = () => root.getAttribute('data-theme') || (system.matches ? 'dark' : 'light');
    const label = () => {
      const text = current() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      toggle.setAttribute('aria-label', text);
      toggle.setAttribute('title', text);
    };
    toggle.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      const follows = next === (system.matches ? 'dark' : 'light');
      try {
        if (follows) localStorage.removeItem('vnmsim-theme'); else localStorage.setItem('vnmsim-theme', next);
      } catch (error) { /* storage blocked: the choice lasts until the page is closed */ }
      if (follows) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', next);
      label();
    });
    system.addEventListener('change', label);
    label();
  }

  // Which desktop system is this? Labels the hero button.
  const ua = navigator.userAgent || '';
  const mobile = /Android|iPhone|iPad|iPod/i.test(ua);
  const os = mobile ? 'web' : /Mac/i.test(ua) ? 'mac' : /Win/i.test(ua) ? 'win' : /Linux|X11|CrOS/i.test(ua) ? 'linux' : 'web';
  const names = { mac: 'Mac', win: 'Windows', linux: 'Linux' };
  const heroButton = document.querySelector('[data-os-button]');
  const heroLabel = document.querySelector('[data-os-label]');
  if (heroButton && heroLabel) {
    if (names[os]) heroLabel.textContent = 'Download for ' + names[os];
    else { heroLabel.textContent = 'Download the app'; heroButton.setAttribute('href', '#download'); }
    if (names[os] && os !== 'mac') heroButton.setAttribute('href', '#download');
  }

  // Point the download buttons at the newest release's files.
  const pick = {
    mac: (n) => n === 'VNMSim-macOS.dmg',
    'win-exe': (n) => /_x64-setup\.exe$/.test(n),
    'win-msi': (n) => /_x64_[^.]*\.msi$/.test(n),
    'linux-appimage': (n) => /_amd64\.AppImage$/.test(n),
    'linux-deb': (n) => /_amd64\.deb$/.test(n),
    'linux-rpm': (n) => /\.x86_64\.rpm$/.test(n),
  };
  fetch('https://api.github.com/repos/c2r0b/vnmsim/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
    .then((release) => {
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const hideEmpty = () => document.querySelectorAll('details.more').forEach((box) => {
        if (![...box.querySelectorAll('a')].some((a) => !a.hidden)) box.hidden = true;
      });
      document.querySelectorAll('a[data-asset]').forEach((link) => {
        const match = assets.find((asset) => pick[link.dataset.asset](asset.name));
        if (match && /^https:\/\/github\.com\//.test(match.browser_download_url)) {
          link.setAttribute('href', match.browser_download_url);
        } else if (link.dataset.asset === 'mac') {
          // The newest release has no signed Mac file yet: do not link to a missing one.
          link.setAttribute('href', 'https://github.com/c2r0b/vnmsim/releases/latest');
          if (heroButton && os === 'mac') heroButton.setAttribute('href', '#download');
        } else {
          link.hidden = true;
        }
      });
      hideEmpty();
    })
    .catch(() => { /* offline or rate limited: the links go to the releases page */ });
})();
