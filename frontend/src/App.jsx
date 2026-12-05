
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
  const [erroEscutas, setErroEscutas] = useState('')
  const [albumSelecionado, setAlbumSelecionado] = useState('')
  const [observacaoEscuta, setObservacaoEscuta] = useState('')
  const [salvandoEscuta, setSalvandoEscuta] = useState(false)
  const [mensagemEscuta, setMensagemEscuta] = useState('')

  // Encerra a sessão do usuário.
  function sair() {
    setSessao(null)
    setPagina('Início')
    setTermoBusca('')
    setMostrarFormulario(false)
    setMensagemCadastro('')
    setErroCadastro('')
    setErro('')
  }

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

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível carregar os álbuns.')
      }

      setAlbuns(dados.albuns || [])
    } catch (erro) {
      setErro(erro.message || 'Erro ao conectar com o servidor.')
    } finally {
      setCarregando(false)
    }
  }, [sessao])

  // Busca as escutas do usuário autenticado.
  const buscarEscutas = useCallback(async () => {
    setCarregandoEscutas(true)
    setErroEscutas('')

    try {
      const resposta = await fetch('/api/escutas/minhas', {
        headers: {
          Authorization: `Bearer ${sessao.token}`,
        },
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível carregar seu diário.')
      }

      setEscutas(dados.escutas || [])
    } catch (erro) {
      setErroEscutas(erro.message || 'Erro ao carregar suas escutas.')
    } finally {
      setCarregandoEscutas(false)
    }
  }, [sessao])

  // Carrega o catálogo quando existe uma sessão.
  useEffect(() => {
    if (sessao?.token) {
      buscarAlbuns()
    }
  }, [sessao, buscarAlbuns])

  // Carrega o diário quando o usuário acessa a página.
  useEffect(() => {
    if (sessao?.token && pagina === 'Meu diário') {
      buscarEscutas()
    }
  }, [sessao, pagina, buscarEscutas])

  // Cadastra um novo álbum no catálogo.
  async function cadastrarAlbum(evento) {
    evento.preventDefault()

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

  if (!sessao) {
    return <Auth onLogin={setSessao} />
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setPagina('Início')}>
          lado b<span>.</span>
        </a>

        <div className="topbar-actions">
          <button className="icon-button" aria-label="Pesquisar">⌕</button>
          <button className="icon-button" aria-label="Notificações">♧</button>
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

          <div className="sidebar-note">
            <p>“A vida também acontece entre uma faixa e outra.”</p>
            <span>UM PENSAMENTO LADO B</span>
          </div>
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
                {mensagemEscuta && <p>{mensagemEscuta}</p>}

                <button type="submit" disabled={salvandoEscuta || albuns.length === 0}>
                  {salvandoEscuta ? 'Registrando...' : 'Registrar escuta'}
                </button>
              </form>

              <div className="section-heading">
                <h2>Suas escutas</h2>
              </div>

              {carregandoEscutas ? (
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
          ) : (
            <>
          <section className="welcome">
            <div className="eyebrow">SEU ESPAÇO, SUA TRILHA SONORA</div>
            <h1>
              Oi, {sessao.usuario.nome.split(' ')[0]}! <span>Que bom ter você aqui.</span>
            </h1>
            <p>Guarde os sons, sentimentos e histórias que acompanham você.</p>
          </section>

          <section className="record-banner">
            <div>
              <h2>O que você está ouvindo?</h2>
              <p>Transforme uma escuta em uma memória.</p>
            </div>
            <button className="record-button" onClick={() => setPagina('Meu diário')}>
              + Registrar escuta
            </button>
          </section>

          <section className="stats-section">
            <div className="section-heading">
              <h2>Seu universo musical</h2>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-number">00</span>
                <span className="stat-label">Álbuns ouvidos</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">00</span>
                <span className="stat-label">Escutas registradas</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">00</span>
                <span className="stat-label">Avaliações feitas</span>
              </div>
            </div>
          </section>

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

                  <button type="submit">Pesquisar</button>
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
                  <form className="search-form" onSubmit={cadastrarAlbum}>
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

            {!carregando && !erro && albuns.length === 0 && (
              <p>
                {termoBusca
                  ? 'Nenhum álbum encontrado para essa pesquisa.'
                  : 'O catálogo ainda não possui álbuns cadastrados.'}
              </p>
            )}

            <div className="album-grid">
              {albuns.map((album) => (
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
