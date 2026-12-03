const pool = require('../config/database');

/**
 * Busca um usuário pelo endereço de e-mail.
 * @param {string} email
 * @returns {Promise<object|null>}
 */
async function buscarPorEmail(email) {
  const resultado = await pool.query(
    `SELECT id, nome, email, senha_hash, papel
     FROM usuarios
     WHERE email = $1`,
    [email]
  );

  return resultado.rows[0] || null;
}

/**
 * Cadastra um novo usuário com o papel padrão de ouvinte.
 * @param {string} nome
 * @param {string} email
 * @param {string} senhaHash
 * @returns {Promise<object>}
 */
async function criarUsuario(nome, email, senhaHash) {
  const resultado = await pool.query(
    `INSERT INTO usuarios (nome, email, senha_hash)
     VALUES ($1, $2, $3)
     RETURNING id, nome, email, papel`,
    [nome, email, senhaHash]
  );

  return resultado.rows[0];
}

module.exports = {
  buscarPorEmail,
  criarUsuario
};
