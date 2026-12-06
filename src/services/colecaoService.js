const colecaoRepository = require('../repositories/colecaoRepository');
const AppError = require('../utils/AppError');

/**
 * Valida o identificador de um usuário ou álbum.
 */
function validarId(id, mensagem) {
  const valor = Number(id);

  if (!Number.isInteger(valor) || valor <= 0) {
    throw new AppError(mensagem, 400);
  }

  return valor;
}

/**
 * Adiciona um álbum à coleção pessoal do usuário.
 */
async function adicionarAlbum(usuarioId, albumId) {
  const idUsuario = validarId(usuarioId, 'Usuário inválido.');
  const idAlbum = validarId(albumId, 'Informe um álbum válido.');

  try {
    return await colecaoRepository.adicionarAlbum(idUsuario, idAlbum);
  } catch (erro) {
    if (erro.code === '23505') {
      throw new AppError('Este álbum já está na sua coleção.', 409);
    }

    if (erro.code === '23503') {
      throw new AppError('Álbum não encontrado.', 404);
    }

    throw erro;
  }
}

/**
 * Lista os álbuns salvos pelo usuário.
 */
async function listarColecao(usuarioId) {
  const idUsuario = validarId(usuarioId, 'Usuário inválido.');

  return colecaoRepository.listarColecao(idUsuario);
}

/**
 * Remove um álbum da coleção pessoal do usuário.
 */
async function removerAlbum(usuarioId, albumId) {
  const idUsuario = validarId(usuarioId, 'Usuário inválido.');
  const idAlbum = validarId(albumId, 'Informe um álbum válido.');

  const removido = await colecaoRepository.removerAlbum(
    idUsuario,
    idAlbum
  );

  if (!removido) {
    throw new AppError('Álbum não encontrado na sua coleção.', 404);
  }

  return true;
}

module.exports = {
  adicionarAlbum,
  listarColecao,
  removerAlbum
};
