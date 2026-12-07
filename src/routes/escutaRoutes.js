
const express = require('express');

const escutaService = require('../services/escutaService');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Registra uma nova escuta.
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { album_id, observacao } = req.body || {};

    const escuta = await escutaService.registrarEscuta(
      req.usuario.id,
      album_id,
      observacao
    );

    res.status(201).json({
      mensagem: 'Escuta registrada com sucesso!',
      escuta
    });
  } catch (erro) {
    next(erro);
  }
});

// Lista as escutas do usuário autenticado.
router.get('/minhas', authMiddleware, async (req, res, next) => {
  try {
    const escutas = await escutaService.listarEscutasPorUsuario(
      req.usuario.id
    );

    res.status(200).json({
      total: escutas.length,
      escutas
    });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
