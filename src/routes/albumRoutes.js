
const express = require('express');

const albumService = require('../services/albumService');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

const router = express.Router();

// Retorna a quantidade de álbuns cadastrados pelo usuário.
router.get('/meus/total', authMiddleware, async (req, res, next) => {
  try {
    const total = await albumService.contarAlbunsPorUsuario(req.usuario.id);

    res.status(200).json({ total });
  } catch (erro) {
    next(erro);
  }
});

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
    const album = await albumService.criarAlbum(req.body, req.usuario.id);

    res.status(201).json({
      mensagem: 'Álbum cadastrado com sucesso!',
      album
    });
  } catch (erro) {
    next(erro);
  }
});

// Exclui um álbum do catálogo. Acesso exclusivo de administradores.
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res, next) => {
  try {
    await albumService.excluirAlbum(req.params.id);

    res.status(200).json({
      mensagem: 'Álbum excluído com sucesso!'
    });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
