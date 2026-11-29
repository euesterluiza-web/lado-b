
require('dotenv').config();

const pool = require('../src/config/database');

// Dados iniciais para o catálogo musical.
const catalogoInicial = [
  {
    artista: 'Maria Bethânia',
    album: 'Mel',
    ano: 1979,
    genero: 'MPB'
  },
  {
    artista: 'Liniker',
    album: 'CAJU',
    ano: 2024,
    genero: 'MPB'
  },
  {
    artista: 'Belchior',
    album: 'Era Uma Vez Um Homem E Seu Tempo',
    ano: 1979,
    genero: 'MPB'
  }
];

/**
 * Localiza um artista ou cadastra um novo.
 * @param {import('pg').PoolClient} client
 * @param {string} nome
 * @returns {Promise<number>}
 */
async function obterOuCriarArtista(client, nome) {
  const insercao = await client.query(
    `INSERT INTO artistas (nome)
     VALUES ($1)
     ON CONFLICT (nome) DO NOTHING
     RETURNING id`,
    [nome]
  );

  if (insercao.rows.length > 0) {
    return insercao.rows[0].id;
  }

  const consulta = await client.query(
    'SELECT id FROM artistas WHERE nome = $1',
    [nome]
  );

  return consulta.rows[0].id;
}

/**
 * Cadastra um álbum somente se ele ainda não existir.
 * @param {import('pg').PoolClient} client
 * @param {object} album
 * @param {number} artistaId
 */
/**
 * Atualiza um álbum existente ou cadastra um novo.
 * @param {import('pg').PoolClient} client
 * @param {object} album
 * @param {number} artistaId
 * @returns {Promise<string>}
 */
async function inserirAlbum(client, album, artistaId) {
  const atualizacao = await client.query(
    `UPDATE albuns
     SET ano = $3, genero = $4
     WHERE titulo = $1 AND artista_id = $2
     RETURNING id`,
    [album.album, artistaId, album.ano, album.genero]
  );

  if (atualizacao.rowCount > 0) {
    return 'atualizado';
  }

  await client.query(
    `INSERT INTO albuns (titulo, artista_id, ano, genero)
     VALUES ($1, $2, $3, $4)`,
    [album.album, artistaId, album.ano, album.genero]
  );

  return 'cadastrado';
}

/**
 * Executa a inserção dos dados iniciais em uma transação.
 */
async function executarSeed() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const item of catalogoInicial) {
      const artistaId = await obterOuCriarArtista(
        client,
        item.artista
      );

      const inserido = await inserirAlbum(
        client,
        item,
        artistaId
      );

      console.log(`${item.album}: ${inserido}`
      );
    }

    await client.query('COMMIT');

    console.log('Seed executado com sucesso!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Erro ao executar seed:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

executarSeed();
