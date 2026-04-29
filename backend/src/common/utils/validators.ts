export const validateEcuadorianDNI = (dni: string): boolean => {
  if (!/^\d{10}$/.test(dni)) return false;

  const province = parseInt(dni.substring(0, 2));
  if (province < 1 || province > 24) return false;

  const thirdDigit = parseInt(dni[2]);
  if (thirdDigit >= 6) return false;

  const coefficients = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let sum = 0;

  for (let i = 0; i < 9; i++) {
    let value = parseInt(dni[i]) * coefficients[i];
    if (value >= 10) value -= 9;
    sum += value;
  }

  const checkDigit = sum % 10 === 0 ? 0 : 10 - (sum % 10);
  return checkDigit === parseInt(dni[9]);
};

export const validateEcuadorianRUC = (ruc: string): boolean => {
  if (!/^\d{13}$/.test(ruc)) return false;
  const lastThree = ruc.substring(10);
  if (lastThree !== '001') return false;
  return validateEcuadorianDNI(ruc.substring(0, 10));
};