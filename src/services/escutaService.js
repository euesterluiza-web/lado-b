
const escutaRepository = require('../repositories/escutaRepository');
const AppError = require('../utils/AppError');

/**
 * Registra uma nova escuta.
 */
async function registrarEscuta(usuarioId, albumId, observacao) {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new AppError('Usuário inválido.', 400);
  }

  const idAlbum = Number(albumId);

  if (!Number.isInteger(idAlbum) || idAlbum <= 0) {
    throw new AppError('Informe um álbum válido.', 400);
  }

  if (
    observacao !== undefined &&
    observacao !== null &&
    typeof observacao !== 'string'
  ) {
    throw new AppError('A observação deve ser um texto.', 400);
  }

  const observacaoLimpa = observacao?.trim() || null;

  if (observacaoLimpa && observacaoLimpa.length > 2000) {
    throw new AppError('A observação deve ter no máximo 2.000 caracteres.', 400);
  }

  try {
    return await escutaRepository.registrarEscuta(
      usuarioId,
      idAlbum,
      observacaoLimpa
    );
  } catch (erro) {
    if (erro.code === '23503') {
      throw new AppError('Álbum não encontrado.', 404);
    }

    throw erro;
  }
}

/**
 * Lista as escutas de um usuário.
 */
async function listarEscutasPorUsuario(usuarioId) {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new AppError('Usuário inválido.', 400);
  }

  return escutaRepository.listarEscutasPorUsuario(usuarioId);
}

module.exports = {
  registrarEscuta,
  listarEscutasPorUsuario
};
