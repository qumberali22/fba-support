export const getFirstDigitOfNumber = ({ num }) => {
  while (num > 9) {
    num /= 10;
  }
  return parseInt(num);
};

export const applyEncodingToValues = ({ value, firstDigitOfUserId }) => {
  let result = '';
  for (let index = 0; index < value.length; index += 1) {
    const enc = Number(value[index]) + firstDigitOfUserId;
    const lastDigit = enc.toString().slice(-1);
    result += lastDigit.toString();
  }
  return result;
};
