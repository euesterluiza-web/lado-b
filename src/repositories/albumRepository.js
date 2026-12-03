const pool = require('../config/database');

// Lista os álbuns do catálogo, incluindo os nomes dos artistas.
async function listarAlbuns(termo = '') {
  const resultado = await pool.query(
    `SELECT
       albuns.id,
       albuns.titulo,
       artistas.nome AS artista,
       albuns.ano,
       albuns.genero,
       albuns.capa_url
     FROM albuns
     INNER JOIN artistas
       ON artistas.id = albuns.artista_id
     WHERE
       unaccent(albuns.titulo) ILIKE unaccent($1)
       OR unaccent(artistas.nome) ILIKE unaccent($1)
     ORDER BY albuns.titulo ASC`,
    [`%${termo.trim()}%`]
  );

  return resultado.rows;
}

// Cadastra um álbum e seu artista, se necessário.
async function criarAlbum(album) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Procura o artista ou cadastra um novo.
    const artistaInserido = await client.query(
      `INSERT INTO artistas (nome)
       VALUES ($1)
       ON CONFLICT (nome_normalizado) DO NOTHING
       RETURNING id`,
      [album.artista.trim()]
    );

    let artistaId;

    if (artistaInserido.rows.length > 0) {
      artistaId = artistaInserido.rows[0].id;
    } else {
      const artistaExistente = await client.query(
        `SELECT id
         FROM artistas
         WHERE nome_normalizado =
           lower(unaccent('unaccent', btrim($1)))`,
        [album.artista.trim()]
      );

      artistaId = artistaExistente.rows[0].id;
    }

    // Insere o álbum. O índice único impede duplicatas.
    const insercao = await client.query(
      `INSERT INTO albuns (titulo, artista_id, ano, genero)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [
        album.titulo.trim(),
        artistaId,
        album.ano || null,
        album.genero?.trim() || null
      ]
    );

    const resultado = await client.query(
      `SELECT
         albuns.id,
         albuns.titulo,
         artistas.nome AS artista,
         albuns.ano,
         albuns.genero,
         albuns.capa_url
       FROM albuns
       INNER JOIN artistas
         ON artistas.id = albuns.artista_id
       WHERE albuns.id = $1`,
      [insercao.rows[0].id]
    );

    await client.query('COMMIT');

    return resultado.rows[0];
  } catch (erro) {
    await client.query('ROLLBACK');
    throw erro;
  } finally {
    client.release();
  }
}

module.exports = {
  listarAlbuns,
  criarAlbum
};
