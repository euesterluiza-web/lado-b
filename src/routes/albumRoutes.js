
const express = require('express');

const albumService = require('../services/albumService');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Lista os álbuns do catálogo ou pesquisa por título e artista.
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const termo = req.query.busca || '';

    const albuns = await albumService.listarAlbuns(termo);

    res.status(200).json({
      total: albuns.length,
      albuns
    });
  } catch (erro) {
    next(erro);
  }
});

// Cadastra um novo álbum no catálogo compartilhado.
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const album = await albumService.criarAlbum(req.body);

    res.status(201).json({
      mensagem: 'Álbum cadastrado com sucesso!',
      album
    });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
