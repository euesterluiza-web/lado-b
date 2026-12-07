
import { useCallback, useEffect, useState } from 'react'
import './App.css'
import Auth from './Auth.jsx'

const navegacao = [
  { nome: 'Início', simbolo: '⌂' },
  { nome: 'Explorar', simbolo: '⌕' },
  { nome: 'Meu diário', simbolo: '✎' },
  { nome: 'Minha coleção', simbolo: '▤' },
  { nome: 'Meu perfil', simbolo: '◉' },
]

function App() {
  const [sessao, setSessao] = useState(() => {
    try {
      const sessaoSalva = sessionStorage.getItem('lado-b-sessao')
      return sessaoSalva ? JSON.parse(sessaoSalva) : null
    } catch {
      sessionStorage.removeItem('lado-b-sessao')
      return null
    }
  })

  const [pagina, setPagina] = useState('Início')
  const [albuns, setAlbuns] = useState([])
  const [albunsExplorar, setAlbunsExplorar] = useState([])
  const [albunsDestaque, setAlbunsDestaque] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [termoBusca, setTermoBusca] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [mensagemCadastro, setMensagemCadastro] = useState('')
  const [erroCadastro, setErroCadastro] = useState('')
  const [novoAlbum, setNovoAlbum] = useState({
    titulo: '',
    artista: '',
    ano: '',
    genero: '',
    capa_url: '',
  })

  const [escutas, setEscutas] = useState([])
  const [carregandoEscutas, setCarregandoEscutas] = useState(false)
  const [erroCarregarEscutas, setErroCarregarEscutas] = useState("")

  const [avaliacoes, setAvaliacoes] = useState([])
  const [carregandoAvaliacoes, setCarregandoAvaliacoes] = useState(false)
  const [erroCarregarAvaliacoes, setErroCarregarAvaliacoes] = useState("")
  const [albumAvaliando, setAlbumAvaliando] = useState('')
  const [notaSelecionada, setNotaSelecionada] = useState(0)
  const [comentarioAvaliacao, setComentarioAvaliacao] = useState('')
  const [salvandoAvaliacao, setSalvandoAvaliacao] = useState(false)
  const [erroAvaliacao, setErroAvaliacao] = useState('')
  const [mensagemAvaliacao, setMensagemAvaliacao] = useState('')

  const [colecao, setColecao] = useState([])
  const [totalAlbunsAdicionados, setTotalAlbunsAdicionados] = useState(0)
  const [carregandoPerfil, setCarregandoPerfil] = useState(false)
  const [erroPerfil, setErroPerfil] = useState('')
  const [carregandoColecao, setCarregandoColecao] = useState(false)
  const [erroColecao, setErroColecao] = useState('')
  const [mensagemColecao, setMensagemColecao] = useState('')
  const [albunsSalvando, setAlbunsSalvando] = useState([])
  const [erroExclusaoAlbum, setErroExclusaoAlbum] = useState('')
  const [mensagemExclusaoAlbum, setMensagemExclusaoAlbum] = useState('')
  const [erroEscutas, setErroEscutas] = useState('')
  const [albumSelecionado, setAlbumSelecionado] = useState('')
  const [observacaoEscuta, setObservacaoEscuta] = useState('')
  const [salvandoEscuta, setSalvandoEscuta] = useState(false)
  const [mensagemEscuta, setMensagemEscuta] = useState('')

  // Encerra a sessão do usuário e limpa os dados em memória.
  const sair = useCallback(() => {
    setSessao(null)
    setPagina('Início')
    setAlbuns([])
    setAlbunsExplorar([])
    setAlbunsDestaque(null)
    setTermoBusca('')
    setMostrarFormulario(false)
    setMensagemCadastro('')
    setErroCadastro('')
    setErro('')
    setEscutas([])
    setErroCarregarEscutas('')
    setErroEscutas('')
    setMensagemEscuta('')
    setAlbumSelecionado('')
    setObservacaoEscuta('')
    setAvaliacoes([])
    setErroCarregarAvaliacoes('')
    setErroAvaliacao('')
    setMensagemAvaliacao('')
    setAlbumAvaliando('')
    setNotaSelecionada(0)
    setComentarioAvaliacao('')
    setColecao([])
    setErroColecao('')
    setMensagemColecao('')
    setTotalAlbunsAdicionados(0)
    setErroPerfil('')
    setErroExclusaoAlbum('')
    setMensagemExclusaoAlbum('')
    setAlbunsSalvando([])
  }, [])

  // Salva a sessão no navegador.
  useEffect(() => {
    if (sessao?.token) {
      sessionStorage.setItem('lado-b-sessao', JSON.stringify(sessao))
    } else {
      sessionStorage.removeItem('lado-b-sessao')
    }
  }, [sessao])

  // Busca os álbuns do catálogo.
  const buscarAlbuns = useCallback(async (termo = '', atualizarCarregamento = true) => {
    if (atualizarCarregamento) {
      setCarregando(true)
    }

    setErro('')

    try {
      const parametros = new URLSearchParams()

      if (termo.trim()) {
        parametros.set('busca', termo.trim())
      }

      const resposta = await fetch(`/api/albuns?${parametros.toString()}`, {
        headers: {
          Authorization: `Bearer ${sessao.token}`,
        },
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível carregar os álbuns.')
      }

      const listaAlbuns = dados.albuns || []
      setAlbunsExplorar(listaAlbuns)

      if (!termo.trim()) {
        setAlbuns(listaAlbuns)
        setAlbunsDestaque((atuais) => {
          if (atuais !== null && atuais.length > 0) return atuais

          const embaralhados = [...listaAlbuns]

          for (let i = embaralhados.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[embaralhados[i], embaralhados[j]] = [embaralhados[j], embaralhados[i]]
          }

          return embaralhados.slice(0, 3)
        })
      }
    } catch (erro) {
      setErro(erro.message || 'Erro ao conectar com o servidor.')
    } finally {
      setCarregando(false)
    }
  }, [sessao, sair])

  // Busca as escutas do usuário autenticado.
  const buscarEscutas = useCallback(async () => {
    setCarregandoEscutas(true)
    setErroCarregarEscutas('')

    try {
      const resposta = await fetch('/api/escutas/minhas', {
        headers: {
          Authorization: `Bearer ${sessao.token}`,
        },
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível carregar seu diário.')
      }

      setEscutas(dados.escutas || [])
    } catch (erro) {
      setErroCarregarEscutas(erro.message || 'Erro ao carregar suas escutas.')
    } finally {
      setCarregandoEscutas(false)
    }
  }, [sessao, sair])

  // Busca as avaliações do usuário autenticado.
  const buscarAvaliacoes = useCallback(async () => {
    setCarregandoAvaliacoes(true)
    setErroCarregarAvaliacoes('')

    try {
      const resposta = await fetch('/api/avaliacoes/minhas', {
        headers: {
          Authorization: `Bearer ${sessao.token}`,
        },
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível carregar suas avaliações.')
      }

      setAvaliacoes(dados.avaliacoes || [])
    } catch (erro) {
      setErroCarregarAvaliacoes(erro.message || 'Erro ao carregar suas avaliações.')
    } finally {
      setCarregandoAvaliacoes(false)
    }
  }, [sessao, sair])

  // Busca a coleção pessoal do usuário autenticado.
  const buscarColecao = useCallback(async () => {
    setCarregandoColecao(true)
    setErroColecao('')

    try {
      const resposta = await fetch('/api/colecao/minha', {
        headers: {
          Authorization: `Bearer ${sessao.token}`,
        },
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível carregar sua coleção.')
      }

      setColecao(dados.albuns || [])
    } catch (erro) {
      setErroColecao(erro.message || 'Erro ao carregar sua coleção.')
    } finally {
      setCarregandoColecao(false)
    }
  }, [sessao, sair])

  // Busca a quantidade de álbuns cadastrados pelo usuário.
  const buscarTotalAlbunsAdicionados = useCallback(async () => {
    setCarregandoPerfil(true)
    setErroPerfil('')

    try {
      const resposta = await fetch('/api/albuns/meus/total', {
        headers: {
          Authorization: `Bearer ${sessao.token}`,
        },
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível carregar seu perfil.')
      }

      setTotalAlbunsAdicionados(dados.total || 0)
    } catch (erro) {
      setErroPerfil(erro.message || 'Erro ao carregar seu perfil.')
    } finally {
      setCarregandoPerfil(false)
    }
  }, [sessao, sair])

  // Adiciona um álbum à coleção pessoal.
  async function adicionarAlbumColecao(albumId) {
    if (albunsSalvando.includes(albumId)) return

    setAlbunsSalvando((atuais) => [...atuais, albumId])
    setErroColecao('')
    setMensagemColecao('')

    try {
      const resposta = await fetch('/api/colecao', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessao.token}`,
        },
        body: JSON.stringify({ album_id: albumId }),
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível salvar o álbum.')
      }

      setMensagemColecao(dados.mensagem || 'Álbum adicionado à sua coleção!')
      await buscarColecao()
    } catch (erro) {
      setErroColecao(erro.message || 'Erro ao salvar o álbum.')
    } finally {
      setAlbunsSalvando((atuais) => atuais.filter((item) => item !== albumId))
    }
  }

  // Remove um álbum da coleção pessoal.
  async function removerAlbumColecao(albumId) {
    if (albunsSalvando.includes(albumId)) return

    setAlbunsSalvando((atuais) => [...atuais, albumId])
    setErroColecao('')
    setMensagemColecao('')

    try {
      const resposta = await fetch(`/api/colecao/${albumId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${sessao.token}`,
        },
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      if (!resposta.ok) {
        const dados = await resposta.json()
        throw new Error(dados.message || 'Não foi possível remover o álbum.')
      }

      setMensagemColecao('Álbum removido da sua coleção.')
      await buscarColecao()
    } catch (erro) {
      setErroColecao(erro.message || 'Erro ao remover o álbum.')
    } finally {
      setAlbunsSalvando((atuais) => atuais.filter((item) => item !== albumId))
    }
  }

  // Carrega o catálogo quando existe uma sessão.
  useEffect(() => {
    if (sessao?.token) {
      buscarAlbuns()
    }
  }, [sessao, buscarAlbuns])

  // Carrega a coleção quando o usuário acessa a página.
  useEffect(() => {
    if (sessao?.token && pagina === 'Minha coleção') {
      buscarColecao()
    }
  }, [sessao, pagina, buscarColecao])

  // Carrega o diário e as avaliações quando o usuário acessa a página.
  useEffect(() => {
    if (sessao?.token && pagina === 'Meu diário') {
      buscarEscutas()
      buscarAvaliacoes()
    }
  }, [sessao, pagina, buscarEscutas, buscarAvaliacoes])

  // Carrega os dados do perfil quando o usuário acessa a página.
  useEffect(() => {
    if (sessao?.token && pagina === 'Meu perfil') {
      buscarTotalAlbunsAdicionados()
      buscarEscutas()
      buscarColecao()
    }
  }, [sessao, pagina, buscarTotalAlbunsAdicionados, buscarEscutas, buscarColecao])

  // Cadastra um novo álbum no catálogo.
  async function cadastrarAlbum(evento) {
    evento.preventDefault()

    if (salvando) return

    if (!novoAlbum.titulo.trim() || !novoAlbum.artista.trim()) {
      setErroCadastro('Informe o título do álbum e o nome do artista.')
      return
    }

    setSalvando(true)
    setErroCadastro('')
    setMensagemCadastro('')

    try {
      const resposta = await fetch('/api/albuns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessao.token}`,
        },
        body: JSON.stringify({
          titulo: novoAlbum.titulo.trim(),
          artista: novoAlbum.artista.trim(),
          ano: novoAlbum.ano ? Number(novoAlbum.ano) : null,
          genero: novoAlbum.genero.trim() || null,
          capa_url: novoAlbum.capa_url.trim() || null,
        }),
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível cadastrar o álbum.')
      }

      setNovoAlbum({
        titulo: '',
        artista: '',
        ano: '',
        genero: '',
        capa_url: '',
      })

      setMostrarFormulario(false)
      setTermoBusca('')
      setMensagemCadastro(dados.mensagem || 'Álbum cadastrado com sucesso!')

      await buscarAlbuns('', false)
    } catch (erro) {
      setErroCadastro(erro.message || 'Erro ao cadastrar o álbum.')
    } finally {
      setSalvando(false)
    }
  }

  // Registra uma nova escuta no diário.
  async function registrarEscuta(evento) {
    evento.preventDefault()

    setSalvandoEscuta(true)
    setErroEscutas('')
    setMensagemEscuta('')

    try {
      const resposta = await fetch('/api/escutas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessao.token}`,
        },
        body: JSON.stringify({
          album_id: Number(albumSelecionado),
          observacao: observacaoEscuta.trim() || null,
        }),
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível registrar a escuta.')
      }

      setAlbumSelecionado('')
      setObservacaoEscuta('')
      setMensagemEscuta('Sua escuta foi registrada!')

      await buscarEscutas()
    } catch (erro) {
      setErroEscutas(erro.message || 'Erro ao registrar a escuta.')
    } finally {
      setSalvandoEscuta(false)
    }
  }

  // Registra ou atualiza a avaliação pessoal de um álbum.
  async function salvarAvaliacao(evento) {
    evento.preventDefault()

    if (!albumAvaliando || notaSelecionada < 1 || notaSelecionada > 5) {
      setErroAvaliacao('Selecione um álbum e uma nota de 1 a 5 estrelas.')
      return
    }

    setSalvandoAvaliacao(true)
    setErroAvaliacao('')
    setMensagemAvaliacao('')

    const avaliacaoExistente = avaliacoes.find(
      (avaliacao) => Number(avaliacao.album_id) === Number(albumAvaliando)
    )

    try {
      const resposta = await fetch(
        avaliacaoExistente
          ? `/api/avaliacoes/${albumAvaliando}`
          : '/api/avaliacoes',
        {
          method: avaliacaoExistente ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessao.token}`,
          },
          body: JSON.stringify({
            album_id: Number(albumAvaliando),
            nota: notaSelecionada,
            comentario: comentarioAvaliacao.trim() || null,
          }),
        }
      )

      if (resposta.status === 401) {
        sair()
        return
      }

      const dados = resposta.status === 204 ? {} : await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível salvar sua avaliação.')
      }

      await buscarAvaliacoes()
      setMensagemAvaliacao('Sua avaliação foi salva!')
    } catch (erro) {
      setErroAvaliacao(erro.message || 'Erro ao salvar sua avaliação.')
    } finally {
      setSalvandoAvaliacao(false)
    }
  }

  // Exclui a avaliação de um álbum.
  async function excluirAvaliacao(albumId) {
    if (!window.confirm('Deseja realmente excluir esta avaliação?')) return

    setSalvandoAvaliacao(true)
    setErroAvaliacao('')
    setMensagemAvaliacao('')

    try {
      const resposta = await fetch(`/api/avaliacoes/${albumId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${sessao.token}`,
        },
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      if (!resposta.ok) {
        const dados = await resposta.json()
        throw new Error(dados.message || 'Não foi possível excluir a avaliação.')
      }

      await buscarAvaliacoes()

      if (Number(albumAvaliando) === Number(albumId)) {
        setAlbumAvaliando('')
        setNotaSelecionada(0)
        setComentarioAvaliacao('')
      }

      setMensagemAvaliacao('Avaliação excluída com sucesso!')
    } catch (erro) {
      setErroAvaliacao(erro.message || 'Erro ao excluir a avaliação.')
    } finally {
      setSalvandoAvaliacao(false)
    }
  }

  // Exclui um álbum do catálogo, com permissão exclusiva de administrador.
  async function excluirAlbum(album) {
    if (albunsSalvando.includes(album.id)) return
    if (!window.confirm(`Deseja excluir o álbum "${album.titulo}" do catálogo compartilhado?`)) return

    setAlbunsSalvando((atuais) => [...atuais, album.id])
    setErroExclusaoAlbum('')
    setMensagemExclusaoAlbum('')

    try {
      const resposta = await fetch(`/api/albuns/${album.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${sessao.token}`,
        },
      })

      if (resposta.status === 401) {
        sair()
        return
      }

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível excluir o álbum.')
      }

      await buscarAlbuns(termoBusca, false)
      setAlbuns((atuais) => atuais.filter((item) => item.id !== album.id))
      setAlbunsDestaque((atuais) => atuais ? atuais.filter((item) => item.id !== album.id) : atuais)
      setMensagemExclusaoAlbum(dados.mensagem || 'Álbum excluído com sucesso!')
    } catch (erro) {
      setErroExclusaoAlbum(erro.message || 'Erro ao excluir o álbum.')
    } finally {
      setAlbunsSalvando((atuais) => atuais.filter((item) => item !== album.id))
    }
  }

  if (!sessao) {
    return <Auth onLogin={setSessao} />
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand"
          href="#"
          onClick={(evento) => {
            evento.preventDefault()
            setPagina('Início')
          }}
        >
          lado b<span>.</span>
        </a>

        <div className="topbar-actions">
          <div className="avatar">
            {sessao.usuario.nome.charAt(0).toUpperCase()}
          </div>
          <button className="logout-button" onClick={sair}>
            Sair
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          {navegacao.map((item) => (
            <button
              key={item.nome}
              className={`nav-item ${pagina === item.nome ? 'active' : ''}`}
              onClick={() => setPagina(item.nome)}
            >
              <span className="nav-symbol">{item.simbolo}</span>
              {item.nome}
            </button>
          ))}
        </aside>

        <main className="content">
          {pagina === 'Meu diário' ? (
            <section className="diary-section">
              <div className="eyebrow">SUAS MEMÓRIAS MUSICAIS</div>
              <h1>Meu diário</h1>
              <p>Um álbum, diferentes momentos. Guarde cada experiência.</p>

              <form className="diary-form" onSubmit={registrarEscuta}>
                <label>
                  Álbum
                  <select
                    required
                    value={albumSelecionado}
                    onChange={(evento) => setAlbumSelecionado(evento.target.value)}
                  >
                    <option value="">Selecione um álbum</option>
                    {albuns.map((album) => (
                      <option key={album.id} value={album.id}>
                        {album.titulo} — {album.artista}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  O que essa escuta significou para você?
                  <textarea
                    value={observacaoEscuta}
                    onChange={(evento) => setObservacaoEscuta(evento.target.value)}
                    placeholder="Registre seus sentimentos, lembranças ou impressões..."
                    maxLength={2000}
                  />
                </label>

                {erroEscutas && <p role="alert">{erroEscutas}</p>}
                {mensagemEscuta && <p role="status">{mensagemEscuta}</p>}

                <button type="submit" disabled={salvandoEscuta || albuns.length === 0}>
                  {salvandoEscuta ? 'Registrando...' : 'Registrar escuta'}
                </button>
              </form>

              <form className="diary-form rating-form" onSubmit={salvarAvaliacao}>
                <h2>Avalie um álbum</h2>
                <p>Que nota essa obra merece na sua história?</p>

                <label>
                  Álbum
                  <select
                    required
                    value={albumAvaliando}
                    onChange={(evento) => {
                      const id = evento.target.value
                      const existente = avaliacoes.find(
                        (avaliacao) => Number(avaliacao.album_id) === Number(id)
                      )

                      setAlbumAvaliando(id)
                      setNotaSelecionada(existente?.nota || 0)
                      setComentarioAvaliacao(existente?.comentario || '')
                      setErroAvaliacao('')
                      setMensagemAvaliacao('')
                    }}
                  >
                    <option value="">Selecione um álbum</option>
                    {albuns.map((album) => (
                      <option key={album.id} value={album.id}>
                        {album.titulo} — {album.artista}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="rating-stars" role="group" aria-label="Nota do álbum">
                  {[1, 2, 3, 4, 5].map((nota) => (
                    <button
                      key={nota}
                      type="button"
                      className={nota <= notaSelecionada ? 'star-button selected' : 'star-button'}
                      onClick={() => setNotaSelecionada(nota)}
                      aria-label={`${nota} ${nota === 1 ? 'estrela' : 'estrelas'}`}
                      aria-pressed={notaSelecionada === nota}
                    >
                      {nota <= notaSelecionada ? '★' : '☆'}
                    </button>
                  ))}
                </div>

                <label>
                  Quer contar o motivo dessa nota? (opcional)
                  <textarea
                    value={comentarioAvaliacao}
                    onChange={(evento) => setComentarioAvaliacao(evento.target.value)}
                    placeholder="O que faz esse álbum especial para você?"
                    maxLength={2000}
                  />
                </label>

                {erroAvaliacao && <p role="alert">{erroAvaliacao}</p>}
                {mensagemAvaliacao && <p role="status">{mensagemAvaliacao}</p>}

                <button
                  type="submit"
                  disabled={salvandoAvaliacao || !albumAvaliando || notaSelecionada === 0}
                >
                  {salvandoAvaliacao
                    ? 'Salvando...'
                    : avaliacoes.some(
                        (avaliacao) => Number(avaliacao.album_id) === Number(albumAvaliando)
                      )
                      ? 'Atualizar avaliação'
                      : 'Salvar avaliação'}
                </button>
              </form>

<div className="section-heading">
  <h2>Suas avaliações</h2>
</div>

{erroCarregarAvaliacoes ? (
  <p role="alert">{erroCarregarAvaliacoes}</p>
) : carregandoAvaliacoes ? (
  <p>Carregando suas avaliações...</p>
) : avaliacoes.length === 0 ? (
  <p>Você ainda não avaliou nenhum álbum.</p>
) : (
  <div className="rating-list">
    {avaliacoes.map((avaliacao) => (
      <article className="rating-entry" key={avaliacao.id}>
        {avaliacao.capa_url && (
          <img
            src={avaliacao.capa_url}
            alt={`Capa do álbum ${avaliacao.album}`}
          />
        )}

        <div className="rating-entry-content">
          <h3>{avaliacao.album}</h3>
          <p>{avaliacao.artista}</p>

          <div
            className="rating-display-stars"
            aria-label={`${avaliacao.nota} de 5 estrelas`}
          >
            {[1, 2, 3, 4, 5].map((estrela) => (
              <span key={estrela}>
                {estrela <= avaliacao.nota ? '★' : '☆'}
              </span>
            ))}
          </div>

          {avaliacao.comentario && (
            <p>{avaliacao.comentario}</p>
          )}

          <button
            type="button"
            className="rating-delete-action"
            onClick={() => excluirAvaliacao(avaliacao.album_id)}
            disabled={salvandoAvaliacao}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 5v6m4-6v6" />
            </svg>
            Remover avaliação
          </button>
        </div>
      </article>
    ))}
  </div>
)}

              <div className="section-heading">
                <h2>Suas escutas</h2>
              </div>

              {erroCarregarEscutas ? (
  <p role="alert">{erroCarregarEscutas}</p>
) : carregandoEscutas ? (
                <p>Carregando seu diário...</p>
              ) : escutas.length === 0 ? (
                <p>Seu diário ainda está vazio. Registre sua primeira escuta!</p>
              ) : (
                <div className="diary-list">
                  {escutas.map((escuta) => (
                    <article className="diary-entry" key={escuta.id}>
                      {escuta.capa_url && (
                        <img src={escuta.capa_url} alt={`Capa do álbum ${escuta.album}`} />
                      )}
                      <div className="diary-entry-content">
                        <span className="diary-date">
                          {new Date(escuta.data_escuta).toLocaleString('pt-BR', {
                            dateStyle: 'long',
                            timeStyle: 'short',
                          })}
                        </span>
                        <h3>{escuta.album}</h3>
                        <p>{escuta.artista}</p>
                        <p>{escuta.observacao || 'Você não adicionou uma observação a esta escuta.'}</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : pagina === 'Minha coleção' ? (
            <section className="albums-section collection-section">
              <div className="eyebrow">SEUS ÁLBUNS FAVORITOS</div>
              <h1>Minha coleção</h1>
              <p>Um espaço para guardar os álbuns que fazem parte da sua história.</p>

              {mensagemColecao && <p role="status">{mensagemColecao}</p>}
              {erroColecao && <p role="alert">{erroColecao}</p>}

              {carregandoColecao ? (
                <p>Carregando sua coleção...</p>
              ) : colecao.length === 0 ? (
                <p>Sua coleção ainda está vazia. Explore o catálogo e salve seus primeiros álbuns!</p>
              ) : (
                <div className="album-grid">
                  {colecao.map((album) => (
                    <article className="album-card" key={album.id}>
                      <div className="album-cover">
                        <img
                          src={album.capa_url || `https://placehold.co/500x500/e8b5a8/242323?text=${encodeURIComponent(album.titulo)}`}
                          alt={`Capa de ${album.titulo}`}
                        />
                      </div>

                      <div className="album-title">{album.titulo}</div>
                      <div className="album-artist">{album.artista}</div>

                      <span className="album-year">
                        {album.ano || 'Ano desconhecido'} · {album.genero || 'Gênero não informado'}
                      </span>

                      <button
                        className="collection-action collection-action--remove"
                        type="button"
                        onClick={() => removerAlbumColecao(album.album_id)}
                        disabled={albunsSalvando.includes(album.album_id)}
                      >
                        {albunsSalvando.includes(album.album_id) ? 'Removendo...' : 'Remover da coleção'}
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : pagina === 'Meu perfil' ? (
            <section className="profile-section">
              <div className="eyebrow">SEU ESPAÇO NO LADO B</div>
              <h1>Meu perfil</h1>
              <p>Um retrato da sua trajetória musical por aqui.</p>

              <div className="profile-account">
                <h2>{sessao.usuario.nome}</h2>
                <p>{sessao.usuario.email}</p>
                <span>
                  {sessao.usuario.papel === 'administrador'
                    ? 'Administrador'
                    : 'Ouvinte'}
                </span>
              </div>

              <div className="profile-stats">
                <article className="profile-stat">
                  <span>Álbuns adicionados</span>
                  <strong>
                    {carregandoPerfil ? '...' : totalAlbunsAdicionados}
                  </strong>
                </article>

                <article className="profile-stat">
                  <span>Escutas registradas</span>
                  <strong>
                    {carregandoEscutas ? '...' : escutas.length}
                  </strong>
                </article>

                <article className="profile-stat">
                  <span>Álbuns na coleção</span>
                  <strong>
                    {carregandoColecao ? '...' : colecao.length}
                  </strong>
                </article>
              </div>

              {erroPerfil && <p role="alert">{erroPerfil}</p>}
              {erroCarregarEscutas && <p role="alert">{erroCarregarEscutas}</p>}
              {erroColecao && <p role="alert">{erroColecao}</p>}
            </section>
          ) : (
            <>
              {pagina !== 'Explorar' && (
                <>
                  <section className="welcome">
                    <div className="eyebrow">SEU ESPAÇO, SUA TRILHA SONORA</div>
                    <h1>
                      Oi, {sessao.usuario.nome.split(' ')[0]}! <span>Que bom ter você aqui.</span>
                    </h1>
                    <p className="welcome-quote">
                      “A vida também acontece entre uma faixa e outra.”
                    </p>
                    <p>
                      Descubra álbuns, registre suas escutas e guarde as histórias
                      que a música faz parte.
                    </p>
                  </section>

                  <section className="record-banner">
                    <div>
                      <h2>Tem algum álbum na cabeça?</h2>
                      <p>Explore o catálogo e encontre sua próxima descoberta.</p>
                    </div>
                    <button
                      className="record-button"
                      onClick={() => setPagina('Explorar')}
                    >
                      Explorar álbuns →
                    </button>
                  </section>

                  <section className="home-shortcuts">
                    <button
                      className="home-shortcut"
                      onClick={() => setPagina('Meu diário')}
                    >
                      <span>✎</span>
                      <strong>Meu diário</strong>
                      <small>Suas escutas e memórias</small>
                    </button>

                    <button
                      className="home-shortcut"
                      onClick={() => setPagina('Minha coleção')}
                    >
                      <span>▤</span>
                      <strong>Minha coleção</strong>
                      <small>Álbuns que você guardou</small>
                    </button>
                  </section>
                </>
              )}

              <section className="albums-section">
                <div className="section-heading">
                  <h2>
                    {pagina === 'Explorar' ? 'Explore o catálogo' : 'Álbuns para descobrir'}
                  </h2>

                  {pagina !== 'Explorar' && (
                    <button className="section-link" onClick={() => setPagina('Explorar')}>
                      VER CATÁLOGO →
                    </button>
                  )}
                </div>

                {pagina === 'Explorar' && (
                  <>
                    <form
                      className="search-form"
                      onSubmit={(evento) => {
                        evento.preventDefault()
                        buscarAlbuns(termoBusca)
                      }}
                    >
                      <input
                        type="search"
                        placeholder="Pesquise por álbum ou artista..."
                        value={termoBusca}
                        onChange={(evento) => setTermoBusca(evento.target.value)}
                      />

                      <button type="submit" disabled={carregando}>
                        {carregando ? 'Buscando...' : 'Pesquisar'}
                      </button>
                    </form>

                    <button
                      type="button"
                      className="record-button"
                      onClick={() => {
                        setMostrarFormulario(!mostrarFormulario)
                        setErroCadastro('')
                        setMensagemCadastro('')
                      }}
                    >
                      {mostrarFormulario ? 'Cancelar cadastro' : '+ Cadastrar álbum'}
                    </button>

                    {mensagemCadastro && (
                      <p role="status">{mensagemCadastro}</p>
                    )}

                    {mostrarFormulario && (
                      <form className="diary-form" onSubmit={cadastrarAlbum}>
                        <h3>Contribua com o catálogo</h3>

                        <input
                          type="text"
                          placeholder="Nome do álbum"
                          maxLength={200}
                          required
                          value={novoAlbum.titulo}
                          onChange={(evento) =>
                            setNovoAlbum({ ...novoAlbum, titulo: evento.target.value })
                          }
                        />

                        <input
                          type="text"
                          placeholder="Nome do artista"
                          maxLength={150}
                          required
                          value={novoAlbum.artista}
                          onChange={(evento) =>
                            setNovoAlbum({ ...novoAlbum, artista: evento.target.value })
                          }
                        />

                        <input
                          type="number"
                          placeholder="Ano de lançamento (opcional)"
                          min="1900"
                          max="2100"
                          value={novoAlbum.ano}
                          onChange={(evento) =>
                            setNovoAlbum({ ...novoAlbum, ano: evento.target.value })
                          }
                        />

                        <input
                          type="text"
                          placeholder="Gênero musical (opcional)"
                          maxLength={100}
                          value={novoAlbum.genero}
                          onChange={(evento) =>
                            setNovoAlbum({ ...novoAlbum, genero: evento.target.value })
                          }
                        />

                        <input
                          type="url"
                          placeholder="URL da capa do álbum (opcional)"
                          maxLength={2048}
                          value={novoAlbum.capa_url}
                          onChange={(evento) =>
                            setNovoAlbum({ ...novoAlbum, capa_url: evento.target.value })
                          }
                        />

                        {erroCadastro && (
                          <p role="alert">{erroCadastro}</p>
                        )}

                        <button type="submit" disabled={salvando}>
                          {salvando ? 'Cadastrando...' : 'Salvar álbum'}
                        </button>
                      </form>
                    )}
                  </>
                )}

                {carregando && <p>Carregando álbuns...</p>}

                {erro && <p role="alert">{erro}</p>}

                {!carregando && !erro && (pagina === "Explorar" ? albunsExplorar.length === 0 : albuns.length === 0) && (
                  <p>
                    {termoBusca
                      ? 'Nenhum álbum encontrado para essa pesquisa.'
                      : 'O catálogo ainda não possui álbuns cadastrados.'}
                  </p>
                )}

                {pagina === 'Explorar' && mensagemColecao && (
                  <p role="status">{mensagemColecao}</p>
                )}

                {pagina === 'Explorar' && erroColecao && (
                  <p role="alert">{erroColecao}</p>
                )}

                {pagina === 'Explorar' && mensagemExclusaoAlbum && (
                  <p role="status">{mensagemExclusaoAlbum}</p>
                )}

                {pagina === 'Explorar' && erroExclusaoAlbum && (
                  <p role="alert">{erroExclusaoAlbum}</p>
                )}

                <div className="album-grid">
                  {(pagina === 'Explorar' ? albunsExplorar : (albunsDestaque || [])).map((album) => (
                    <article className="album-card" key={album.id}>
                      <div className="album-cover">
                        <img
                          src={album.capa_url || `https://placehold.co/500x500/e8b5a8/242323?text=${encodeURIComponent(album.titulo)}`}
                          alt={`Capa de ${album.titulo}`}
                        />
                      </div>

                      <div className="album-title">{album.titulo}</div>
                      <div className="album-artist">{album.artista}</div>

                      <span className="album-year">
                        {album.ano || 'Ano desconhecido'} · {album.genero || 'Gênero não informado'}
                      </span>

                      {pagina === 'Explorar' && (
                        <button
                          className="collection-action collection-action--add"
                          type="button"
                          onClick={() => adicionarAlbumColecao(album.id)}
                          disabled={albunsSalvando.includes(album.id)}
                        >
                          {albunsSalvando.includes(album.id)
                            ? 'Salvando...'
                            : 'Adicionar à minha coleção'}
                        </button>
                      )}

                      {pagina === 'Explorar' &&
                        sessao.usuario.papel === 'administrador' && (
                          <button
                            className="collection-action collection-action--remove"
                            type="button"
                            onClick={() => excluirAlbum(album)}
                            disabled={albunsSalvando.includes(album.id)}
                          >
                            {albunsSalvando.includes(album.id)
                              ? 'Excluindo...'
                              : 'Excluir álbum do catálogo'}
                          </button>
                        )}
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Navegação principal">
        {navegacao.map((item) => (
          <button
            key={item.nome}
            className={pagina === item.nome ? 'active' : ''}
            onClick={() => setPagina(item.nome)}
            aria-label={item.nome}
          >
            {item.simbolo}
          </button>
        ))}
      </nav>
    </div>
  )
}

export default App
