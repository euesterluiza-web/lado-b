const pool = require('../config/database');

/**
 * Registra uma nova escuta de um álbum por um usuário.
 * @param {number} usuarioId - Identificador do usuário.
 * @param {number} albumId - Identificador do álbum.
 * @param {string|null} observacao - Observação opcional da escuta.
 * @returns {Promise<object>} Escuta registrada.
 */
async function registrarEscuta(usuarioId, albumId, observacao) {
  const resultado = await pool.query(
    `INSERT INTO escutas (usuario_id, album_id, observacao)
     VALUES ($1, $2, $3)
     RETURNING id, usuario_id, album_id, data_escuta, observacao`,
    [usuarioId, albumId, observacao]
  );

  return resultado.rows[0];
}

/**
 * Lista as escutas registradas por um usuário.
 * @param {number} usuarioId - Identificador do usuário.
 * @returns {Promise<Array>} Lista de escutas com dados do álbum.
 */
async function listarEscutasPorUsuario(usuarioId) {
  const resultado = await pool.query(
    `SELECT
       escutas.id,
       escutas.album_id,
       albuns.titulo AS album,
       artistas.nome AS artista,
       albuns.capa_url,
       escutas.data_escuta,
       escutas.observacao
     FROM escutas
     INNER JOIN albuns ON albuns.id = escutas.album_id
     INNER JOIN artistas ON artistas.id = albuns.artista_id
     WHERE escutas.usuario_id = $1
     ORDER BY escutas.data_escuta DESC`,
    [usuarioId]
  );

  return resultado.rows;
}

module.exports = {
  registrarEscuta,
  listarEscutasPorUsuario
};
