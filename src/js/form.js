import { isPhoneValid } from './phone.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

  const chosen = [...service.options].find((option) => option.value === pack && option.dataset.prefill);

  if (chosen) {
    service.value = pack;
    message.value = chosen.dataset.prefill;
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
  const text = form.dataset;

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
    setError(name, ok ? '' : text.errorName);
    return ok;
  };
  const checkPhone = () => {
    const ok = phone.value.trim() === '' || phoneOk();
    setError(phone, ok ? '' : text.errorPhone);
    return ok;
  };
  const checkEmail = () => {
    const ok = email.value.trim() === '' || emailOk();
    setError(email, ok ? '' : text.errorEmail);
    return ok;
  };

  name.addEventListener('blur', checkName);
  phone.addEventListener('blur', checkPhone);
  email.addEventListener('blur', checkEmail);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const results = [checkName(), checkPhone(), checkEmail()];

    if (phone.value.trim() === '' && email.value.trim() === '') {
      setError(phone, text.needPhone);
      setError(email, text.needEmail);
      results.push(false);
    }

    if (results.includes(false)) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    submit.disabled = true;
    location.assign(form.getAttribute('action'));
  });

  window.addEventListener('pageshow', () => {
    submit.disabled = false;
  });
}
