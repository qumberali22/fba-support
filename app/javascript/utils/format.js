const languageCode = 'en-US';           // REF. https://github.com/libyal/libfwnt/wiki/Language-Code-identifiers
const currencyCode = 'USD';             // REF. https://www.currency-iso.org/en/home/tables/table-a1.html

export const formatDefaultCurrency = ({
  value,
  language = languageCode,
  currency = currencyCode
}) => {
  const fn = new Intl.NumberFormat(language, { style: 'currency', currency });
  return fn.format(value);
}