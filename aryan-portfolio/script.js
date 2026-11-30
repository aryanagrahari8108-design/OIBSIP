// Portfolio interactions — menu, theme, project filters, dialogs and contact.
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const menuToggle = $('#menuToggle');
const navLinks = $('#navLinks');

menuToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
});
$$('.nav-link', navLinks).forEach(link => link.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

// Theme switch. The choice is saved for the next visit.
const themeToggle = $('#themeToggle');
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme === 'light') document.body.classList.add('light');
function updateThemeButton() {
  const light = document.body.classList.contains('light');
  themeToggle.textContent = light ? '☾' : '☼';
  themeToggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
}
updateThemeButton();
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light');
  localStorage.setItem('portfolio-theme', document.body.classList.contains('light') ? 'light' : 'dark');
  updateThemeButton();
});

// Filter project cards.
const filterButtons = $$('.filter');
const projectCards = $$('.project-card');
const resultCount = $('#resultCount');
filterButtons.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  filterButtons.forEach(item => item.classList.toggle('active', item === button));
  let visible = 0;
  projectCards.forEach(card => {
    const show = filter === 'all' || card.dataset.category === filter;
    card.classList.toggle('hidden', !show);
    if (show) visible++;
  });
  resultCount.textContent = `Showing ${visible} project${visible === 1 ? '' : 's'}`;
}));

// Project information dialogs.
const projectInfo = {
  ecotwin: {
    title: 'EcoTwin',
    description: 'A solo, resource-conscious prototype exploring factory resource optimization. The concept uses optimization logic to help consider production decisions and resource use.',
    points: ['Explored Python with Flask for a lightweight dashboard.', 'Used PuLP to model an optimization problem.', 'Prototype and learning project — not a deployed commercial product.']
  },
  mediqueue: {
    title: 'MediQueue',
    description: 'A clinic appointment and queue-management application currently being planned and developed as a Java backend learning project.',
    points: ['Planned patient entry: online appointments and walk-ins.', 'Staff manage emergency priority and queue flow.', 'Planned stack: Java, Spring Boot, MySQL, HTML, CSS and JavaScript.', 'Status: in progress; features are not yet presented as a completed live system.']
  }
};
const dialog = $('#projectDialog');
function openProject(key) {
  const data = projectInfo[key];
  if (!data) return;
  $('#dialogTitle').textContent = data.title;
  $('#dialogText').textContent = data.description;
  const list = document.createElement('ul');
  data.points.forEach(point => {
    const item = document.createElement('li');
    item.textContent = point;
    list.appendChild(item);
  });
  $('#dialogPoints').replaceChildren(list);
  dialog.showModal();
}
$$('[data-project]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.project)));
$('#dialogClose').addEventListener('click', () => dialog.close());
$('#dialogDone').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

// Contact details: replace this once with the email address you want to publish.
const CONTACT_EMAIL = 'aryanagrahari8108@gmail.com';
$('#emailAddress').textContent = CONTACT_EMAIL + ' ↗';
$('#emailAddress').href = `mailto:${CONTACT_EMAIL}`;

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2400);
}
$('#copyEmail').addEventListener('click', async () => {
  if (CONTACT_EMAIL.includes('YOUR_EMAIL')) {
    showToast('Please add your email address in script.js first.');
    return;
  }
  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL);
    showToast('Email address copied.');
  } catch {
    showToast('Copy was blocked by the browser. Please copy the address manually.');
  }
});

// The form uses mailto so it works without a server or third-party form service.
$('#contactForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  if (CONTACT_EMAIL.includes('YOUR_EMAIL')) {
    $('#formNote').textContent = 'Please replace YOUR_EMAIL@example.com in script.js with your real email address before using the form.';
    showToast('Add your email address in script.js first.');
    return;
  }
  const name = $('#name').value.trim();
  const senderEmail = $('#senderEmail').value.trim();
  const message = $('#message').value.trim();
  const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${senderEmail}\n\nMessage:\n${message}`);
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  $('#formNote').textContent = 'Your email application should open with the message filled in. Review it and press Send there.';
});

// Scroll progress, back-to-top and active section indicator.
const progress = $('#progress');
const backTop = $('#backTop');
const sections = $$('main section[id]');
function handleScroll() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  backTop.classList.toggle('visible', window.scrollY > 500);
  let current = 'home';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 150) current = section.id;
  });
  $$('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${current}`));
}
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();
backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
$('#year').textContent = new Date().getFullYear();
