
import { Modal } from 'bootstrap';

export function crearModal(elemento, opciones = {}) {
  if (!elemento) {
    throw new Error('No se encontró el elemento del modal');
  }

  return Modal.getOrCreateInstance(elemento, opciones);
}
