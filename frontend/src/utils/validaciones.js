
export function validarTexto(valor, minimo = 1, maximo = 120) {
  const texto = String(valor ?? '').trim();
  return texto.length >= minimo && texto.length <= maximo;
}

export function validarNumero(valor, minimo = 0) {
  const numero = Number(valor);
  return valor !== '' && Number.isFinite(numero) && numero >= minimo;
}

export function validarRango(minimo, maximo) {
  const min = Number(minimo);
  const max = Number(maximo);

  return Number.isFinite(min) &&
    Number.isFinite(max) &&
    min >= 0 &&
    max > min;
}

export function validarCorreo(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    String(correo ?? '').trim()
  );
}
