
/**
 * Centraliza o tratamento de erros da aplicação.
 */
function errorHandler(erro, req, res, next) {
  const statusCode = erro.code === '23505'
    ? 409
    : erro.statusCode || 500;

  if (statusCode === 500) {
    console.error('Erro interno:', erro);
  }

  res.status(statusCode).json({
    message: statusCode === 500
      ? 'Erro interno do servidor.'
      : statusCode === 409
        ? 'Este álbum já está cadastrado no catálogo.'
        : erro.message
  });
}

module.exports = errorHandler;
