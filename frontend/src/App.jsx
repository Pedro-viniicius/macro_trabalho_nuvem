import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'

export default function App() {
  return (
    <>
      <Navbar />
      <Dashboard />
      <footer className="rodape">
        <div className="rodape-inner">
          <div className="rodape-marca">
            <strong>Macro-Finanças BCB</strong>
            <span>Painel de Indicadores Macroeconômicos do Brasil</span>
          </div>
          <p className="rodape-texto">
            Dados obtidos via{' '}
            <a href="https://dadosabertos.bcb.gov.br" target="_blank" rel="noreferrer">
              Banco Central do Brasil — Sistema Gerenciador de Séries Temporais (SGS)
            </a>
            , incluindo séries oficiais próprias e séries agregadas de instituições públicas.
            As informações possuem caráter informativo e educacional. Projeto acadêmico da
            disciplina Fundamentos de Computação em Nuvem.
          </p>
          <p className="rodape-disclaimer">
            Este painel não constitui recomendação financeira, contábil, jurídica ou de
            investimento.
          </p>
        </div>
      </footer>
    </>
  )
}
