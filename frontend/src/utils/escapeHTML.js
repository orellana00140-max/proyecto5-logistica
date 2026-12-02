// Úsela SIEMPRE que inserte texto que viene de la API o del usuario dentro de innerHTML (evita XSS)
export function escapeHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

export default escapeHTML;
