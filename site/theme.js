// Applies a light or dark choice saved by the header toggle, before the page
// is drawn, so a dark page never flashes white. Nothing is sent anywhere.
(function () {
  try {
    var theme = localStorage.getItem('vnmsim-theme');
    if (theme === 'dark' || theme === 'light') document.documentElement.setAttribute('data-theme', theme);
  } catch (error) { /* storage blocked: follow the system */ }
})();
