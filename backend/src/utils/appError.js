// Error controlado. Uso: throw new AppError('Cliente no encontrado', 404);
class AppError extends Error {
  constructor(mensaje, status = 400, detalles) {
    super(mensaje);
    this.status = status;
    this.detalles = detalles;
    this.esOperacional = true;
  }
}

module.exports = AppError;
