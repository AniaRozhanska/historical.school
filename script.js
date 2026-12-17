// Мобільне меню
const nav = document.querySelector('.nav');
const toggle = document.querySelector('.nav__toggle');

toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', open);
});

document.querySelectorAll('.nav__links a').forEach(link =>
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', false);
  })
);

// Плавна поява блоків при прокручуванні
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Поточний рік у футері
document.getElementById('year').textContent = new Date().getFullYear();

// ================= Форма заявки =================
// 1) Зареєструйтеся на https://formspree.io (безкоштовно), створіть форму
//    і вставте її адресу сюди, напр. "https://formspree.io/f/abcdwxyz".
//    Заявки приходитимуть вам на пошту.
// 2) Поки адресу не вказано, кнопка відкриває поштову програму
//    з уже заповненим листом на CONTACT_EMAIL.
const FORM_ENDPOINT = '';
const CONTACT_EMAIL = 'hello@example.com';

const form = document.getElementById('lead-form');
const statusEl = form.querySelector('.form__status');
const submitBtn = form.querySelector('button[type="submit"]');

function setStatus(text, type) {
  statusEl.textContent = text;
  statusEl.className = 'form__status' + (type ? ' is-' + type : '');
}

form.addEventListener('submit', async e => {
  e.preventDefault();

  const data = new FormData(form);
  if (data.get('_gotcha')) return; // захист від спам-ботів

  const name = data.get('name').trim();
  const contact = data.get('contact').trim();
  if (!name || !contact) {
    setStatus('Будь ласка, вкажіть ім\'я та контакт для зв\'язку.', 'error');
    form.elements[!name ? "name" : "contact"].focus();
    return;
  }

  if (!FORM_ENDPOINT) {
    const body = [
      `Ім'я: ${name}`,
      `Контакт: ${contact}`,
      `Мета: ${data.get('goal')}`,
      `Клас / курс: ${data.get('grade') || '—'}`,
      `Формат: ${data.get('format')}`,
      `Коментар: ${data.get('message') || '—'}`,
    ].join('\n');
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Заявка на заняття з історії')}&body=${encodeURIComponent(body)}`;
    setStatus('Відкриваємо поштову програму — залишилось натиснути «Надіслати».', 'ok');
    return;
  }

  submitBtn.disabled = true;
  setStatus('Надсилаємо…');
  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    setStatus('Дякую! Заявку отримано — я зв\'яжуся з вами найближчим часом.', 'ok');
  } catch {
    setStatus('Не вдалося надіслати. Спробуйте ще раз або напишіть мені в Telegram.', 'error');
  } finally {
    submitBtn.disabled = false;
  }
});
