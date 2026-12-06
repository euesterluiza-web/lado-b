const avaliacaoRepository = require('../repositories/avaliacaoRepository');
const AppError = require('../utils/AppError');

/**
 * Valida os dados e cria uma avaliação para um álbum.
 */
async function criarAvaliacao(usuarioId, albumId, nota, comentario) {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new AppError('Usuário inválido.', 400);
  }

  const idAlbum = Number(albumId);

  if (!Number.isInteger(idAlbum) || idAlbum <= 0) {
    throw new AppError('Informe um álbum válido.', 400);
  }

  if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
    throw new AppError('A nota deve ser um número inteiro entre 1 e 5.', 400);
  }

  if (
    comentario !== undefined &&
    comentario !== null &&
    typeof comentario !== 'string'
  ) {
    throw new AppError('O comentário deve ser um texto.', 400);
  }

  const comentarioLimpo = comentario?.trim() || null;

  if (comentarioLimpo && comentarioLimpo.length > 2000) {
    throw new AppError('O comentário deve ter no máximo 2.000 caracteres.', 400);
  }

  const existe = await avaliacaoRepository.albumExiste(idAlbum);

  if (!existe) {
    throw new AppError('Álbum não encontrado.', 404);
  }

  try {
    return await avaliacaoRepository.criarAvaliacao(
      usuarioId,
      idAlbum,
      nota,
      comentarioLimpo
    );
  } catch (erro) {
    if (erro.code === '23505') {
      throw new AppError('Você já avaliou este álbum.', 409);
    }

    throw erro;
  }
}

/**
 * Lista as avaliações do usuário autenticado.
 */
async function listarAvaliacoesPorUsuario(usuarioId) {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new AppError('Usuário inválido.', 400);
  }

  return avaliacaoRepository.listarAvaliacoesPorUsuario(usuarioId);
}

/**
 * Atualiza uma avaliação do usuário autenticado.
 */
async function atualizarAvaliacao(usuarioId, albumId, nota, comentario) {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new AppError('Usuário inválido.', 400);
  }

  const idAlbum = Number(albumId);

  if (!Number.isInteger(idAlbum) || idAlbum <= 0) {
    throw new AppError('Informe um álbum válido.', 400);
  }

  if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
    throw new AppError('A nota deve ser um número inteiro entre 1 e 5.', 400);
  }

  if (
    comentario !== undefined &&
    comentario !== null &&
    typeof comentario !== 'string'
  ) {
    throw new AppError('O comentário deve ser um texto.', 400);
  }

  const comentarioLimpo = comentario?.trim() || null;

  if (comentarioLimpo && comentarioLimpo.length > 2000) {
    throw new AppError('O comentário deve ter no máximo 2.000 caracteres.', 400);
  }

  const avaliacao = await avaliacaoRepository.atualizarAvaliacao(
    usuarioId,
    idAlbum,
    nota,
    comentarioLimpo
  );

  if (!avaliacao) {
    throw new AppError('Avaliação não encontrada.', 404);
  }

  return avaliacao;
}

/**
 * Exclui uma avaliação do usuário autenticado.
 */
async function excluirAvaliacao(usuarioId, albumId) {
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    throw new AppError('Usuário inválido.', 400);
  }

  const idAlbum = Number(albumId);

  if (!Number.isInteger(idAlbum) || idAlbum <= 0) {
    throw new AppError('Informe um álbum válido.', 400);
  }

  const excluida = await avaliacaoRepository.excluirAvaliacao(
    usuarioId,
    idAlbum
  );

  if (!excluida) {
    throw new AppError('Avaliação não encontrada.', 404);
  }
}

module.exports = {
  criarAvaliacao,
  listarAvaliacoesPorUsuario,
  atualizarAvaliacao,
  excluirAvaliacao
};
