import './styles.css';
import { renderHome } from './pages/home.js';
import { renderGuides } from './pages/guides.js';
import { renderKb } from './pages/kb.js';
import { renderTools } from './pages/tools.js';

const app = document.getElementById('app');
const themeBtn = document.getElementById('theme-toggle');

function currentRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart] = raw.split('?');
  return pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
}

function updateNav(route) {
  document.querySelectorAll('.site-nav a[data-route]').forEach((link) => {
    const target = link.getAttribute('data-route');
    link.classList.toggle('active', target === route);
    if (target === route) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function renderRoute() {
  const route = currentRoute();
  updateNav(route);

  switch (route) {
    case '/guides':
      renderGuides(app);
      break;
    case '/kb':
      renderKb(app);
      break;
    case '/tools':
      renderTools(app);
      break;
    default:
      updateNav('/');
      renderHome(app);
      break;
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function updateThemeLabel() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  themeBtn.textContent = current === 'dark' ? 'Light' : 'Dark';
}

themeBtn.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem('ss-theme', next);
  } catch {}
  updateThemeLabel();
});

window.addEventListener('hashchange', renderRoute);

updateThemeLabel();
renderRoute();
