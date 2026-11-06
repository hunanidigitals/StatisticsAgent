const themeStorageKey = 'hunani-statistics-theme';
const themeRoot = document.documentElement;
const themeButton = document.querySelector('#theme-toggle');
function readTheme() {
  try { return localStorage.getItem(themeStorageKey) === 'dark' ? 'dark' : 'light'; }
  catch { return 'light'; }
}
function applyTheme(theme) {
  const dark = theme === 'dark';
  themeRoot.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
  themeButton.setAttribute('title', `Switch to ${dark ? 'light' : 'dark'} mode`);
  themeButton.querySelector('.theme-icon').textContent = dark ? '☀' : '☾';
  themeButton.querySelector('.theme-label').textContent = dark ? 'Light mode' : 'Dark mode';
}
applyTheme(readTheme());
themeButton.addEventListener('click', () => {
  const next = themeRoot.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(themeStorageKey, next); } catch {}
  applyTheme(next);
});