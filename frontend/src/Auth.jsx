import { useState } from 'react'

export default function Auth({ onLogin }) {
  const [modo, setModo] = useState('login')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (carregando) return

    const cadastro = modo === 'cadastro'

    if (cadastro && !nome.trim()) {
      setErro('Informe seu nome.')
      return
    }

    setErro('')
    setSucesso('')
    setCarregando(true)

    try {
      const resposta = await fetch(
        cadastro ? '/api/auth/cadastro' : '/api/auth/login',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            cadastro ? { nome, email, senha } : { email, senha }
          ),
        }
      )

      const dados = await resposta.json()

      if (!resposta.ok) {
        throw new Error(dados.message || 'Não foi possível continuar.')
      }

      if (cadastro) {
        setModo('login')
        setSenha('')
        setSucesso('Conta criada! Agora você já pode entrar.')
      } else {
        onLogin(dados)
      }
    } catch (erro) {
      setErro(erro.message || 'Erro de conexão com o servidor.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <a className="brand" href="#" onClick={(e) => e.preventDefault()}>lado b<span>.</span></a>
        <p className="eyebrow">SEU ESPAÇO, SUA TRILHA SONORA</p>
        <h1>{modo === 'login' ? 'Que bom ter você de volta.' : 'Vamos começar sua história?'}</h1>
        <p>Um lugar para guardar tudo o que a música faz você sentir.</p>

        <form onSubmit={handleSubmit}>
          {modo === 'cadastro' && (
            <label>
              Nome
              <input value={nome} onChange={(e) => setNome(e.target.value)} required />
            </label>
          )}

          <label>
            E-mail
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>

          <label>
            Senha
            <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} minLength={8} required />
          </label>

          {erro && <p className="auth-error" role="alert">{erro}</p>}
          {sucesso && <p className="auth-success" role="status">{sucesso}</p>}

          <button className="auth-submit" type="submit" disabled={carregando}>
            {carregando ? 'Aguarde...' : modo === 'login' ? 'Entrar' : 'Criar minha conta'}
          </button>
        </form>

        <p className="auth-switch">
          {modo === 'login' ? 'Ainda não tem uma conta?' : 'Já tem uma conta?'}
          {' '}
          <button type="button" onClick={() => {
            setModo(modo === 'login' ? 'cadastro' : 'login')
            setErro('')
            setSucesso('')
          }}>
            {modo === 'login' ? 'Criar conta' : 'Fazer login'}
          </button>
        </p>
      </section>
    </main>
  )
}
