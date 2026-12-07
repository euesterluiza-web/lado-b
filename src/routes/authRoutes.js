const express = require('express');
const { rateLimit } = require('express-rate-limit');

const authService = require('../services/authService');

const router = express.Router();

// Limita tentativas de login para reduzir ataques de força bruta.
const limitarLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Muitas tentativas de login. Tente novamente em 15 minutos.'
  }
});

// Limita tentativas de cadastro para reduzir abuso de criação de contas.
const limitarCadastro = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    message: 'Muitas tentativas de cadastro. Tente novamente em 15 minutos.'
  }
});

// Cadastra um novo usuário.
router.post('/cadastro', limitarCadastro, async (req, res, next) => {
  try {
    const usuario = await authService.cadastrarUsuario(req.body);

    res.status(201).json({
      message: 'Usuário cadastrado com sucesso!',
      usuario
    });
  } catch (erro) {
    next(erro);
  }
});

// Realiza o login de um usuário.
router.post('/login', limitarLogin, async (req, res, next) => {
  try {
    const resultado = await authService.loginUsuario(req.body);

    res.status(200).json({
      message: 'Login realizado com sucesso!',
      ...resultado
    });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
