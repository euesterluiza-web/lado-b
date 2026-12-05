const pool = require('../config/database');

/**
 * Registra uma nova escuta de um álbum por um usuário.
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

module.exports = {
  registrarEscuta,
  listarEscutasPorUsuario
};

/**
 * Lista as escutas registradas por um usuário.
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
