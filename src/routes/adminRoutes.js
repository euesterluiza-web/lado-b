const express = require('express');

const authService = require('../services/authService');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

const router = express.Router();

// Lista os usuários cadastrados. Acesso exclusivo de administradores.
router.get('/usuarios', authMiddleware, adminMiddleware, async (req, res, next) => {
  try {
    const usuarios = await authService.listarUsuarios();

    res.status(200).json({
      total: usuarios.length,
      usuarios
    });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
