const express = require('express');

const avaliacaoService = require('../services/avaliacaoService');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Cria uma avaliação para um álbum.
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { album_id, nota, comentario } = req.body || {};

    const avaliacao = await avaliacaoService.criarAvaliacao(
      req.usuario.id,
      album_id,
      nota,
      comentario
    );

    res.status(201).json({
      mensagem: 'Avaliação registrada com sucesso!',
      avaliacao
    });
  } catch (erro) {
    next(erro);
  }
});

// Lista as avaliações do usuário autenticado.
router.get('/minhas', authMiddleware, async (req, res, next) => {
  try {
    const avaliacoes = await avaliacaoService.listarAvaliacoesPorUsuario(
      req.usuario.id
    );

    res.status(200).json({
      total: avaliacoes.length,
      avaliacoes
    });
  } catch (erro) {
    next(erro);
  }
});

// Atualiza a avaliação de um álbum.
router.put('/:albumId', authMiddleware, async (req, res, next) => {
  try {
    const { nota, comentario } = req.body || {};

    const avaliacao = await avaliacaoService.atualizarAvaliacao(
      req.usuario.id,
      req.params.albumId,
      nota,
      comentario
    );

    res.status(200).json({
      mensagem: 'Avaliação atualizada com sucesso!',
      avaliacao
    });
  } catch (erro) {
    next(erro);
  }
});

// Exclui a avaliação de um álbum.
router.delete('/:albumId', authMiddleware, async (req, res, next) => {
  try {
    await avaliacaoService.excluirAvaliacao(
      req.usuario.id,
      req.params.albumId
    );

    res.status(204).send();
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
