const FORM_ENDPOINT = 'https://formspree.io/f/mdezzepq';
const menu = document.querySelector('.menu');
const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

const questions = document.querySelectorAll('.questions button');
questions.forEach(question => {
  question.onclick = () => {
    const open = question.getAttribute('aria-expanded') === 'false';
    questions.forEach(button => {
      const active = open && button === question;
      button.setAttribute('aria-expanded', active);
      document.getElementById(button.getAttribute('aria-controls')).setAttribute('aria-hidden', !active);
    });
  };
});

const form = document.querySelector('#release > form');
const { email, consent } = form.elements;
const submit = form.querySelector('button');
const message = document.querySelector('#status');
submit.disabled = false;
form.oninput = event => {
  event.target.removeAttribute('aria-invalid');
  message.textContent = '';
};
function invalid(field, text) {
  field.setAttribute('aria-invalid', 'true');
  message.textContent = text;
  field.focus();
}
form.onsubmit = async event => {
  event.preventDefault();
  if (submit.disabled) return;
  message.className = '';
  if (!email.validity.valid || !/^[^@\s]+@[^@\s]+\.[^@\s.]+$/.test(email.value)) {
    return invalid(email, 'Введи корректный e-mail.');
  }
  if (!consent.checked) return invalid(consent, 'Подтверди согласие на обработку данных и получение анонса.');
  if (FORM_ENDPOINT.includes('YOUR_FORM_ID')) {
    message.textContent = 'Форма ещё не настроена. Отправка недоступна.';
    return;
  }
  const data = new FormData(form);
  const title = submit.textContent;
  submit.disabled = email.disabled = consent.disabled = true;
  submit.textContent = 'Отправляем…';
  message.textContent = '';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: 'POST', body: data, headers: {Accept:'application/json'}, signal:controller.signal
    });
    if (!response.ok || response.redirected) throw new Error();
    const result = await response.json();
    if (result.errors || result.ok === false) throw new Error();
    form.reset();
    trackGoal("email_submit");
    message.className = 'success';
    message.textContent = 'Спасибо! Сообщим тебе, когда ЧОЙСИ станет доступен';
  } catch {
    message.textContent = 'Не удалось отправить заявку. Попробуй ещё раз';
  } finally {
    clearTimeout(timeout);
    submit.textContent = title;
    submit.disabled = email.disabled = consent.disabled = false;
  }
};

function trackGoal(name) {
  try {
    window.ym?.(115101085, 'reachGoal', name);
  } catch {
    // Ошибка аналитики не должна мешать подписке или переходу.
  }
}
document.querySelector('.telegram').addEventListener('click', () => trackGoal('telegram_click'));
