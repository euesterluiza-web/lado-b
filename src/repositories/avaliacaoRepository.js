const pool = require('../config/database');

/**
 * Verifica se um álbum existe no catálogo.
 * @param {number} albumId - Identificador do álbum.
 * @returns {Promise<boolean>} Indica se o álbum existe.
 */
async function albumExiste(albumId) {
  const resultado = await pool.query(
    'SELECT id FROM albuns WHERE id = $1',
    [albumId]
  );

  return resultado.rowCount > 0;
}

/**
 * Cria uma avaliação para um álbum.
 * @param {number} usuarioId - Identificador do usuário.
 * @param {number} albumId - Identificador do álbum.
 * @param {number} nota - Nota entre 1 e 5.
 * @param {string|null} comentario - Comentário opcional.
 * @returns {Promise<object>} Avaliação criada.
 */
async function criarAvaliacao(usuarioId, albumId, nota, comentario) {
  const resultado = await pool.query(
    `INSERT INTO avaliacoes (usuario_id, album_id, nota, comentario)
     VALUES ($1, $2, $3, $4)
     RETURNING id, usuario_id, album_id, nota, comentario, criada_em`,
    [usuarioId, albumId, nota, comentario]
  );

  return resultado.rows[0];
}

/**
 * Lista somente as avaliações do usuário autenticado.
 * @param {number} usuarioId - Identificador do usuário.
 * @returns {Promise<Array>} Lista de avaliações.
 */
async function listarAvaliacoesPorUsuario(usuarioId) {
  const resultado = await pool.query(
    `SELECT
       avaliacoes.id,
       avaliacoes.album_id,
       albuns.titulo AS album,
       artistas.nome AS artista,
       albuns.capa_url,
       avaliacoes.nota,
       avaliacoes.comentario,
       avaliacoes.criada_em
     FROM avaliacoes
     INNER JOIN albuns ON albuns.id = avaliacoes.album_id
     INNER JOIN artistas ON artistas.id = albuns.artista_id
     WHERE avaliacoes.usuario_id = $1
     ORDER BY avaliacoes.criada_em DESC`,
    [usuarioId]
  );

  return resultado.rows;
}

/**
 * Atualiza uma avaliação pertencente ao usuário.
 * @param {number} usuarioId - Identificador do usuário.
 * @param {number} albumId - Identificador do álbum.
 * @param {number} nota - Nova nota.
 * @param {string|null} comentario - Novo comentário.
 * @returns {Promise<object|null>} Avaliação atualizada ou null.
 */
async function atualizarAvaliacao(usuarioId, albumId, nota, comentario) {
  const resultado = await pool.query(
    `UPDATE avaliacoes
     SET nota = $3, comentario = $4
     WHERE usuario_id = $1 AND album_id = $2
     RETURNING id, usuario_id, album_id, nota, comentario, criada_em`,
    [usuarioId, albumId, nota, comentario]
  );

  return resultado.rows[0] || null;
}

/**
 * Exclui uma avaliação pertencente ao usuário.
 * @param {number} usuarioId - Identificador do usuário.
 * @param {number} albumId - Identificador do álbum.
 * @returns {Promise<boolean>} Indica se a avaliação foi excluída.
 */
async function excluirAvaliacao(usuarioId, albumId) {
  const resultado = await pool.query(
    `DELETE FROM avaliacoes
     WHERE usuario_id = $1 AND album_id = $2`,
    [usuarioId, albumId]
  );

  return resultado.rowCount > 0;
}

module.exports = {
  albumExiste,
  criarAvaliacao,
  listarAvaliacoesPorUsuario,
  atualizarAvaliacao,
  excluirAvaliacao
};
