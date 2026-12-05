const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const authRepository = require('../repositories/authRepository');
const AppError = require('../utils/AppError');

/**
 * Valida os dados e cadastra um novo usuário.
 * @param {{nome: string, email: string, senha: string}} dados
 * @returns {Promise<object>}
 */
async function cadastrarUsuario({ nome, email, senha }) {
  if (
    typeof nome !== 'string' ||
    typeof email !== 'string' ||
    typeof senha !== 'string' ||
    !nome.trim() ||
    !email.trim() ||
    !senha
  ) {
    throw new AppError('Preencha todos os campos obrigatórios.', 400);
  }

  const nomeNormalizado = nome.trim();
  const emailNormalizado = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
    throw new AppError('Informe um e-mail válido.', 400);
  }

  if (senha.length < 8) {
    throw new AppError('A senha deve ter pelo menos 8 caracteres.', 400);
  }

  const usuarioExistente = await authRepository.buscarPorEmail(
    emailNormalizado
  );

  if (usuarioExistente) {
    throw new AppError('Este e-mail já está cadastrado.', 409);
  }

  const senhaHash = await bcrypt.hash(senha, 10);

    try {
    return await authRepository.criarUsuario(
      nomeNormalizado,
      emailNormalizado,
      senhaHash
    );
  } catch (erro) {
    if (erro.code === '23505') {
      throw new AppError('Este e-mail já está cadastrado.', 409);
    }

    throw erro;
  }
}

/**
 * Autentica um usuário e gera seu token de acesso.
 * @param {{email: string, senha: string}} dados
 * @returns {Promise<object>}
 */
async function loginUsuario({ email, senha }) {
  if (
    typeof email !== 'string' ||
    typeof senha !== 'string' ||
    !email.trim() ||
    !senha
  ) {
    throw new AppError('Informe o e-mail e a senha.', 400);
  }

  const emailNormalizado = email.trim().toLowerCase();

  const usuario = await authRepository.buscarPorEmail(
    emailNormalizado
  );

  if (!usuario) {
    throw new AppError('E-mail ou senha incorretos.', 401);
  }

  const senhaValida = await bcrypt.compare(
    senha,
    usuario.senha_hash
  );

  if (!senhaValida) {
    throw new AppError('E-mail ou senha incorretos.', 401);
  }

  const token = jwt.sign(
    {
      id: usuario.id,
      papel: usuario.papel
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  return {
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      papel: usuario.papel
    },
    token
  };
}

/**
 * Lista os usuários cadastrados para consulta administrativa.
 * @returns {Promise<object[]>}
 */
async function listarUsuarios() {
  return authRepository.listarUsuarios();
}

module.exports = {
  cadastrarUsuario,
  loginUsuario,
  listarUsuarios
};
