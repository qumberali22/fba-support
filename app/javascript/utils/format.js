const languageCode = 'en-US';
const currencyCode = 'USD';

export const formatDefaultCurrency = ({
  value,
  language = languageCode,
  currency = currencyCode
}) => {
  const fn = new Intl.NumberFormat(language, { style: 'currency', currency });
  return fn.format(value);
}