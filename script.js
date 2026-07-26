const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('#main-nav');

function closeMenu({ returnFocus = false } = {}) {
  nav?.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Navigation öffnen');
  if (returnFocus) menuButton?.focus();
}

menuButton?.addEventListener('click', () => {
  const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(willOpen));
  menuButton.setAttribute('aria-label', willOpen ? 'Navigation schließen' : 'Navigation öffnen');
  nav?.classList.toggle('open', willOpen);
});

nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) closeMenu({ returnFocus: true });
});

const navigationGrid = document.querySelector('#navigation-grid');
const partnerUrl = 'https://home-5020974089.app-ionos.space/';

function createTile(item, index) {
  const link = document.createElement('a');
  link.className = `area-card${item.link === partnerUrl ? ' partner-card' : ''}`;
  link.href = item.link;

  const number = document.createElement('span');
  number.textContent = String(index + 1).padStart(2, '0');
  link.append(number);

  if (item.symbol) {
    const icon = document.createElement('img');
    icon.className = 'tile-icon';
    icon.src = item.symbol;
    icon.alt = '';
    icon.loading = 'lazy';
    icon.addEventListener('error', () => icon.remove(), { once: true });
    link.append(icon);
  }

  const title = document.createElement('h3');
  title.textContent = item.titel;
  const description = document.createElement('p');
  description.textContent = item.kurztext;
  const action = document.createElement('b');
  action.textContent = item.link === partnerUrl ? 'Partnerseite ↗' : 'Mehr erfahren →';
  link.append(title, description, action);
  return link;
}

if (navigationGrid) {
  fetch('content/navigation.json', { cache: 'no-store' })
    .then(response => {
      if (!response.ok) throw new Error('Navigation konnte nicht geladen werden.');
      return response.json();
    })
    .then(items => {
      const activeItems = items
        .filter(item => item.aktiv === true)
        .sort((a, b) => a.reihenfolge - b.reihenfolge);
      navigationGrid.replaceChildren(...activeItems.map(createTile));
    })
    .catch(() => {
      navigationGrid.dataset.fallback = 'true';
    });
}

const latestNews = document.querySelector('#latest-news');
if (latestNews) {
  fetch('content/beitraege.json', { cache: 'no-store' })
    .then(response => {
      if (!response.ok) throw new Error('Beiträge konnten nicht geladen werden.');
      return response.json();
    })
    .then(posts => {
      const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date))[0];
      if (!latest) return;
      const image = latestNews.querySelector('img');
      const time = latestNews.querySelector('time');
      const title = latestNews.querySelector('strong');
      const description = latestNews.querySelector('.latest-copy > span');
      image.src = latest.image;
      image.alt = latest.alt;
      time.dateTime = latest.date;
      time.textContent = `${new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(`${latest.date}T12:00:00`))}${latest.demo ? ' · Demo' : ''}`;
      title.textContent = latest.titel;
      description.textContent = latest.kurztext;
    })
    .catch(() => {
      latestNews.dataset.fallback = 'true';
    });
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));
}

const time = document.querySelector('#live-time');
if (time) {
  const update = () => {
    time.textContent = `Demo-Stand · ${new Intl.DateTimeFormat('de-DE', { weekday: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date())} Uhr`;
  };
  update();
  setInterval(update, 60000);
}

const pasture = document.querySelector('#pasture-demo');
const count = document.querySelector('#pasture-count');
let pastureState = 0;
pasture?.addEventListener('click', () => {
  pastureState = (pastureState + 1) % 3;
  if (count) count.textContent = ['12', '8', '4'][pastureState];
  pasture.textContent = ['Status simulieren', 'Nächste Gruppe', 'Zurücksetzen'][pastureState];
});

const dialog = document.querySelector('#booking-dialog');
document.querySelectorAll('.open-booking').forEach(button => button.addEventListener('click', () => dialog?.showModal()));
document.querySelector('.dialog-close')?.addEventListener('click', () => dialog?.close());
dialog?.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const form = document.querySelector('#booking-form');
form?.addEventListener('submit', event => {
  event.preventDefault();
  form.hidden = true;
  const success = document.querySelector('#booking-success');
  if (success) success.hidden = false;
});

const toast = document.querySelector('#toast');
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}
document.querySelector('.toast-trigger')?.addEventListener('click', () => showToast('Demo-Nachricht geöffnet — keine echten Mitteilungen vorhanden.'));
document.querySelector('#privacy-info')?.addEventListener('click', () => showToast('Privat: keine Cookies, kein Tracking, keine Übertragung und kein lokaler Speicher.'));

