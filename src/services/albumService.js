
const albumRepository = require('../repositories/albumRepository');
const AppError = require('../utils/AppError');

/**
 * Lista os álbuns do catálogo.
 * @param {string} termo
 * @returns {Promise<Array>}
 */
async function listarAlbuns(termo = '') {
  if (typeof termo !== 'string') {
    throw new AppError('O termo de pesquisa deve ser um texto.', 400);
  }

  if (termo.trim().length > 100) {
    throw new AppError('A pesquisa deve ter no máximo 100 caracteres.', 400);
  }

  return albumRepository.listarAlbuns(termo);
}

/**
 * Valida e cadastra um álbum no catálogo.
 * @param {Object} album
 * @returns {Promise<Object>}
 */
async function criarAlbum(album) {
  if (!album || typeof album !== 'object' || Array.isArray(album)) {
    throw new AppError('Os dados do álbum são inválidos.', 400);
  }

  const { titulo, artista, ano, genero } = album;

  if (typeof titulo !== 'string' || !titulo.trim()) {
    throw new AppError('O título do álbum é obrigatório.', 400);
  }

  if (titulo.trim().length > 200) {
    throw new AppError('O título deve ter no máximo 200 caracteres.', 400);
  }

  if (typeof artista !== 'string' || !artista.trim()) {
    throw new AppError('O nome do artista é obrigatório.', 400);
  }

  if (artista.trim().length > 150) {
    throw new AppError('O nome do artista deve ter no máximo 150 caracteres.', 400);
  }

  if (ano !== undefined && ano !== null && ano !== '') {
    if (!Number.isInteger(Number(ano)) || Number(ano) < 1900 || Number(ano) > 2100) {
      throw new AppError('Informe um ano válido entre 1900 e 2100.', 400);
    }
  }

  if (genero !== undefined && genero !== null) {
    if (typeof genero !== 'string' || genero.trim().length > 100) {
      throw new AppError('O gênero deve ter no máximo 100 caracteres.', 400);
    }
  }

  return albumRepository.criarAlbum({
    titulo: titulo.trim(),
    artista: artista.trim(),
    ano: ano === '' || ano === undefined ? null : Number(ano),
    genero: genero?.trim() || null
  });
}

module.exports = {
  listarAlbuns,
  criarAlbum
};
