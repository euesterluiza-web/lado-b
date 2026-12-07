
const albumRepository = require('../repositories/albumRepository');
const AppError = require('../utils/AppError');
// Normaliza textos para comparar nomes de álbuns e artistas.
function normalizarTexto(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

// Busca automaticamente a capa do álbum no catálogo do iTunes.
async function buscarCapaAlbum(titulo, artista) {
  try {
    const parametros = new URLSearchParams({
      term: `${artista} ${titulo}`,
      entity: 'album',
      limit: '20',
      country: 'BR'
    });

    const resposta = await fetch(
      `https://itunes.apple.com/search?${parametros}`,
      { signal: AbortSignal.timeout(15000) }
    );

    if (!resposta.ok) {
      return null;
    }

    const dados = await resposta.json();

    const resultados = dados.results || [];

    const tituloNormalizado = normalizarTexto(titulo);
    const partesArtista = artista
      .split(/\s+(?:e|&)\s+/i)
      .map(normalizarTexto)
      .filter(Boolean);

    const correspondeTitulo = (resultado) =>
      normalizarTexto(resultado.collectionName || '') === tituloNormalizado;

    const correspondeArtista = (resultado) => {
      const artistaResultado = normalizarTexto(resultado.artistName || '');

      return partesArtista.length > 0 &&
        partesArtista.every((parte) => artistaResultado.includes(parte));
    };

    const albumEncontrado = resultados.find((resultado) =>
      correspondeTitulo(resultado) && correspondeArtista(resultado)
    );
    return albumEncontrado?.artworkUrl100 || null;
  } catch (erro) {
    console.error('Não foi possível buscar a capa do álbum:', erro.message);
    return null;
  }
}

/**
 * Lista os álbuns do catálogo.
 * @param {string} termo
 * @returns {Promise<Array>}
 */
async function listarAlbuns(termo = '') {
  if (typeof termo !== 'string') {
    throw new AppError('O termo de pesquisa deve ser um texto.', 400);
  }

  if (termo.trim().length > 100) {
    throw new AppError('A pesquisa deve ter no máximo 100 caracteres.', 400);
  }

  return albumRepository.listarAlbuns(termo);
}

/**
 * Conta os álbuns cadastrados pelo usuário.
 */
async function contarAlbunsPorUsuario(usuarioId) {
  return albumRepository.contarAlbunsPorUsuario(usuarioId);
}

/**
 * Valida e cadastra um álbum no catálogo.
 * @param {Object} album
 * @returns {Promise<Object>}
 */
async function criarAlbum(album, usuarioId) {
  if (!album || typeof album !== 'object' || Array.isArray(album)) {
    throw new AppError('Os dados do álbum são inválidos.', 400);
  }

  const { titulo, artista, ano, genero, capa_url } = album;

  if (typeof titulo !== 'string' || !titulo.trim()) {
    throw new AppError('O título do álbum é obrigatório.', 400);
  }

  if (titulo.trim().length > 200) {
    throw new AppError('O título deve ter no máximo 200 caracteres.', 400);
  }

  if (typeof artista !== 'string' || !artista.trim()) {
    throw new AppError('O nome do artista é obrigatório.', 400);
  }

  if (artista.trim().length > 150) {
    throw new AppError('O nome do artista deve ter no máximo 150 caracteres.', 400);
  }

  if (ano !== undefined && ano !== null && ano !== '') {
    if (
      typeof ano === 'boolean' ||
      Array.isArray(ano) ||
      (typeof ano === 'string' && !ano.trim()) ||
      !Number.isInteger(Number(ano)) ||
      Number(ano) < 1900 ||
      Number(ano) > 2100
    ) {
      throw new AppError('Informe um ano válido entre 1900 e 2100.', 400);
    }
  }

  if (genero !== undefined && genero !== null) {
    if (typeof genero !== 'string' || genero.trim().length > 100) {
      throw new AppError('O gênero deve ter no máximo 100 caracteres.', 400);
    }
  }

  if (capa_url !== undefined && capa_url !== null && capa_url !== '') {
    if (typeof capa_url !== 'string' || capa_url.trim().length > 2048) {
      throw new AppError('A URL da capa deve ter no máximo 2048 caracteres.', 400);
    }

    try {
      const url = new URL(capa_url.trim());

      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Protocolo inválido');
      }
    } catch {
      throw new AppError('Informe uma URL válida para a capa do álbum.', 400);
    }
  }

   let capaFinal = capa_url?.trim() || null;

  if (!capaFinal) {
    capaFinal = await buscarCapaAlbum(titulo.trim(), artista.trim());
  }

  try {
    return await albumRepository.criarAlbum({
      titulo: titulo.trim(),
      artista: artista.trim(),
      ano: ano === '' || ano === undefined || ano === null ? null : Number(ano),
      genero: genero?.trim() || null,
      capa_url: capaFinal,
      usuario_id: usuarioId
    });
  } catch (erro) {
    if (erro.code === '23505') {
      throw new AppError('Este álbum já está cadastrado no catálogo.', 409);
    }

    throw erro;
  }
}

// Busca e atualiza as capas dos álbuns antigos.
async function atualizarCapasPendentes() {
  const albuns = await albumRepository.listarAlbunsSemCapa();

  let atualizados = 0;
  let naoEncontrados = 0;

  for (const album of albuns) {
    const capa = await buscarCapaAlbum(album.titulo, album.artista);

    if (capa) {
      const atualizado = await albumRepository.atualizarCapa(
        album.id,
        capa
      );

      if (atualizado) {
        atualizados++;
      }
    } else {
      naoEncontrados++;
    }
  }

  return {
    totalVerificados: albuns.length,
    atualizados,
    naoEncontrados
  };
}

/**
 * Exclui um álbum do catálogo quando não existem registros vinculados.
 * @param {number|string} albumId
 * @returns {Promise<void>}
 */
async function excluirAlbum(albumId) {
  const id = Number(albumId);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Identificador de álbum inválido.', 400);
  }

  try {
    const excluido = await albumRepository.excluirAlbum(id);

    if (!excluido) {
      throw new AppError('Álbum não encontrado.', 404);
    }
  } catch (erro) {
    if (erro.code === '23503') {
      throw new AppError(
        'Este álbum não pode ser excluído porque possui escutas, avaliações ou itens em coleções.',
        409
      );
    }

    throw erro;
  }
}

module.exports = {
  listarAlbuns,
  contarAlbunsPorUsuario,
  criarAlbum,
  atualizarCapasPendentes,
  excluirAlbum
};
