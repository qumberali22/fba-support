export const getFirstDigitOfNumber = ({ num }) => {
  while (num > 9) {
    num /= 10;
  }
  return parseInt(num);
};

export const applyEncodingToValues = ({ value, firstDigitOfUserId }) => {
  let result = '';
  for (let index = 0; index < value.length; index += 1) {
    let enc = Number(value[index]) + firstDigitOfUserId;
    while (enc > 9) {
      enc /= 10;
    }
    result += parseInt(enc).toString();
  }
  return result;
};
