import { isPhoneValid } from './phone.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const PACKAGES = {
  start: 'Хочу пакет Start. Нужны посадочная страница и запуск рекламы — расскажу подробнее на созвоне.',
  business: 'Хочу пакет Business. Нужен сайт компании и SEO-старт — расскажу подробнее на созвоне.',
  pro: 'Хочу пакет Pro. Нужен интернет-магазин с рекламой — расскажу подробнее на созвоне.',
};

export function initLeadForms() {
  document.querySelectorAll('[data-lead-form]').forEach((form) => {
    setup(form);
    prefill(form);
  });
}

function prefill(form) {
  const params = new URLSearchParams(location.search);
  const pack = params.get('package');
  const { service, message } = form.elements;

  if (Object.hasOwn(PACKAGES, pack)) {
    service.value = pack;
    message.value = PACKAGES[pack];
    message.classList.add('is-prefilled');
    message.addEventListener('input', () => message.classList.remove('is-prefilled'), { once: true });
    return;
  }

  const wanted = params.get('service');
  if ([...service.options].some((option) => option.value === wanted)) service.value = wanted;
}

function setup(form) {
  const { name, phone, email } = form.elements;
  const submit = form.querySelector('[type="submit"]');

  const setError = (input, message) => {
    const field = input.closest('.field');
    field.classList.toggle('field--error', Boolean(message));
    field.querySelector('.field__error').textContent = message;
    input.setAttribute('aria-invalid', String(Boolean(message)));
  };

  const phoneOk = () => isPhoneValid(phone);
  const emailOk = () => EMAIL.test(email.value.trim());

  const checkName = () => {
    const ok = name.value.trim() !== '';
    setError(name, ok ? '' : 'Напишите, как к вам обращаться');
    return ok;
  };
  const checkPhone = () => {
    const ok = phone.value.trim() === '' || phoneOk();
    setError(phone, ok ? '' : 'Проверьте номер телефона');
    return ok;
  };
  const checkEmail = () => {
    const ok = email.value.trim() === '' || emailOk();
    setError(email, ok ? '' : 'Укажите email полностью, например ivan@company.com');
    return ok;
  };

  name.addEventListener('blur', checkName);
  phone.addEventListener('blur', checkPhone);
  email.addEventListener('blur', checkEmail);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const results = [checkName(), checkPhone(), checkEmail()];

    if (phone.value.trim() === '' && email.value.trim() === '') {
      setError(phone, 'Укажите телефон или email');
      setError(email, 'Укажите email или телефон');
      results.push(false);
    }

    if (results.includes(false)) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    submit.disabled = true;
    location.assign('/ru/thank-you.html');
  });

  window.addEventListener('pageshow', () => { submit.disabled = false; });
}
