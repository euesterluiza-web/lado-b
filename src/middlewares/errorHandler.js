/**
 * Centraliza o tratamento de erros da aplicação.
 * Converte erros conhecidos em respostas HTTP e protege detalhes internos.
 */
function errorHandler(erro, req, res, next) {
  const statusCode = erro.code === '23505'
    ? 409
    : erro.code === '23503'
      ? 404
      : erro.statusCode || 500;

  if (statusCode === 500) {
    console.error('Erro interno:', erro);
  }

  let mensagem;

  if (statusCode === 500) {
    mensagem = 'Erro interno do servidor.';
  } else if (erro.statusCode) {
    // Preserva mensagens específicas definidas pelos serviços.
    mensagem = erro.message;
  } else if (statusCode === 409) {
    mensagem = 'Conflito: o registro já existe.';
  } else if (statusCode === 404) {
    mensagem = 'Registro relacionado não encontrado.';
  } else {
    mensagem = erro.message;
  }

  res.status(statusCode).json({ message: mensagem });
}

module.exports = errorHandler;
