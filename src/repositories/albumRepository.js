const pool = require('../config/database');

/**
 * Lista os álbuns do catálogo, incluindo os nomes dos artistas.
 * @param {string} [termo=''] - Termo opcional para busca por título ou artista.
 * @returns {Promise<Array>} Lista de álbuns encontrados.
 */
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

/**
 * Cadastra um álbum e seu artista (quando ainda não existir) em uma transação.
 * @param {object} album - Dados do álbum a ser cadastrado.
 * @returns {Promise<object>} Álbum cadastrado com o nome do artista.
 */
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
      `INSERT INTO albuns (titulo, artista_id, ano, genero, capa_url, usuario_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        album.titulo.trim(),
        artistaId,
        album.ano || null,
        album.genero?.trim() || null,
        album.capa_url?.trim() || null,
        album.usuario_id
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

/**
 * Lista os álbuns que ainda não possuem URL de capa.
 * @returns {Promise<Array>} Lista de álbuns sem capa.
 */
async function listarAlbunsSemCapa() {
  const resultado = await pool.query(
    `SELECT
       albuns.id,
       albuns.titulo,
       artistas.nome AS artista
     FROM albuns
     INNER JOIN artistas
       ON artistas.id = albuns.artista_id
     WHERE albuns.capa_url IS NULL
        OR btrim(albuns.capa_url) = ''
     ORDER BY albuns.titulo ASC`
  );

  return resultado.rows;
}

/**
 * Atualiza somente a URL da capa de um álbum sem capa definida.
 * @param {number} id - Identificador do álbum.
 * @param {string} capaUrl - URL da capa encontrada.
 * @returns {Promise<boolean>} Indica se a capa foi atualizada.
 */
async function atualizarCapa(id, capaUrl) {
  const resultado = await pool.query(
    `UPDATE albuns
     SET capa_url = $2
     WHERE id = $1
       AND (capa_url IS NULL OR btrim(capa_url) = '')
     RETURNING id`,
    [id, capaUrl]
  );

  return resultado.rowCount > 0;
}

/**
 * Conta quantos álbuns foram cadastrados por um usuário.
 * @param {number} usuarioId - Identificador do usuário.
 * @returns {Promise<number>} Total de álbuns cadastrados.
 */
async function contarAlbunsPorUsuario(usuarioId) {
  const resultado = await pool.query(
    `SELECT COUNT(*) AS total
     FROM albuns
     WHERE usuario_id = $1`,
    [usuarioId]
  );

  return Number(resultado.rows[0].total);
}

/**
 * Exclui um álbum somente quando não existem registros vinculados.
 * @param {number} id - Identificador do álbum.
 * @returns {Promise<boolean>} Indica se o álbum foi excluído.
 */
async function excluirAlbum(id) {
  const resultado = await pool.query(
    `DELETE FROM albuns
     WHERE id = $1
     RETURNING id`,
    [id]
  );

  return resultado.rowCount > 0;
}

module.exports = {
  contarAlbunsPorUsuario,
  listarAlbuns,
  criarAlbum,
  listarAlbunsSemCapa,
  atualizarCapa,
  excluirAlbum
};
