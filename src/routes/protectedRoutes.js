const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Verifica a identidade do usuário autenticado.
router.get('/verificar', authMiddleware, (req, res) => {
  res.status(200).json({
    autenticado: true,
    usuario: {
      id: req.usuario.id,
      papel: req.usuario.papel
    }
  });
});

module.exports = router;
