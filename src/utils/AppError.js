/**
 * Representa erros esperados durante a execução da aplicação.
 */
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);

    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
