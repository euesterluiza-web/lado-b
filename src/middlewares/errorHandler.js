/**
 * Centraliza o tratamento de erros da aplicação.
 * Converte erros conhecidos em respostas HTTP e protege detalhes internos.
 */
function errorHandler(erro, req, res, next) {
  const statusCode = erro.code === '23505'
    ? 409
    : erro.code === '23503' ? 404 : erro.statusCode || 500;

  if (statusCode === 500) {
    console.error('Erro interno:', erro);
  }

  res.status(statusCode).json({
    message: statusCode === 500
      ? 'Erro interno do servidor.'
      : statusCode === 409
        ? 'Conflito: o registro já existe.'
        : statusCode === 404 ? 'Registro relacionado não encontrado.' : erro.message
  });
}

module.exports = errorHandler;
