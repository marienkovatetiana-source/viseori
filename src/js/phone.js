const instances = new WeakMap();

export async function initPhones() {
  const inputs = document.querySelectorAll('input[data-phone]');
  if (!inputs.length) return;

  const [{ default: intlTelInput }, { default: uiTranslations }] = await Promise.all([
    import('intl-tel-input'),
    import('intl-tel-input/locale/ru'),
    import('intl-tel-input/styles'),
  ]);

  inputs.forEach((input) => {
    instances.set(input, intlTelInput(input, {
      initialCountry: 'ua',
      countryOrder: ['ua', 'pl', 'de', 'be', 'gb', 'us'],
      countryNameLocale: 'ru',
      uiTranslations,
      separateDialCode: true,
      formatAsYouType: true,
      strictMode: true,
      loadUtils: () => import('intl-tel-input/utils'),
    }));
  });
}

export function isPhoneValid(input) {
  const checked = instances.get(input)?.isValidNumber();
  if (typeof checked === 'boolean') return checked;
  const digits = input.value.replace(/\D/g, '').length;
  return digits >= 7 && digits <= 15;
}
