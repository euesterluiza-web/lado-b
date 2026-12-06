const pool = require('../config/database');

/**
 * Adiciona um álbum à coleção pessoal de um usuário.
 */
async function adicionarAlbum(usuarioId, albumId) {
  const resultado = await pool.query(
    `INSERT INTO colecao (usuario_id, album_id)
     VALUES ($1, $2)
     RETURNING id, usuario_id, album_id, salvo_em`,
    [usuarioId, albumId]
  );

  return resultado.rows[0];
}

/**
 * Lista os álbuns salvos na coleção de um usuário.
 */
async function listarColecao(usuarioId) {
  const resultado = await pool.query(
    `SELECT
       colecao.id,
       colecao.album_id,
       albuns.titulo,
       artistas.nome AS artista,
       albuns.ano,
       albuns.genero,
       albuns.capa_url,
       colecao.salvo_em
     FROM colecao
     INNER JOIN albuns ON albuns.id = colecao.album_id
     INNER JOIN artistas ON artistas.id = albuns.artista_id
     WHERE colecao.usuario_id = $1
     ORDER BY colecao.salvo_em DESC`,
    [usuarioId]
  );

  return resultado.rows;
}

/**
 * Remove um álbum da coleção do usuário.
 */
async function removerAlbum(usuarioId, albumId) {
  const resultado = await pool.query(
    `DELETE FROM colecao
     WHERE usuario_id = $1 AND album_id = $2`,
    [usuarioId, albumId]
  );

  return resultado.rowCount > 0;
}

module.exports = {
  adicionarAlbum,
  listarColecao,
  removerAlbum
};
