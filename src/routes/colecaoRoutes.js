const express = require('express');

const colecaoService = require('../services/colecaoService');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Lista a coleção pessoal do usuário autenticado.
router.get('/minha', authMiddleware, async (req, res, next) => {
  try {
    const albuns = await colecaoService.listarColecao(req.usuario.id);

    res.status(200).json({
      total: albuns.length,
      albuns
    });
  } catch (erro) {
    next(erro);
  }
});

// Adiciona um álbum à coleção pessoal.
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { album_id } = req.body || {};

    const item = await colecaoService.adicionarAlbum(
      req.usuario.id,
      album_id
    );

    res.status(201).json({
      mensagem: 'Álbum adicionado à sua coleção!',
      item
    });
  } catch (erro) {
    next(erro);
  }
});

// Remove um álbum da coleção pessoal.
router.delete('/:albumId', authMiddleware, async (req, res, next) => {
  try {
    await colecaoService.removerAlbum(
      req.usuario.id,
      req.params.albumId
    );

    res.status(204).send();
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
