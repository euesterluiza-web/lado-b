const express = require('express');

const authService = require('../services/authService');

const router = express.Router();

// Cadastra um novo usuário.
router.post('/cadastro', async (req, res, next) => {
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
router.post('/login', async (req, res, next) => {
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
