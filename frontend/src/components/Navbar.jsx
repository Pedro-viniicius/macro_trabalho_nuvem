// Barra superior institucional: faixa de credibilidade + marca + navegação.
export default function Navbar() {
  return (
    <header className="topbar" id="topo">
      <div className="topbar-faixa">
        <div className="topbar-faixa-inner">
          <span>Dados públicos oficiais · Banco Central do Brasil</span>
          <span className="topbar-faixa-fonte">
            Sistema Gerenciador de Séries Temporais (SGS)
          </span>
        </div>
      </div>

      <div className="topbar-main">
        <div className="topbar-inner">
          <a className="marca" href="#topo" aria-label="Início — Macro-Finanças BCB">
            <span className="marca-icone" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 15l4-5 4 3 4-7 4 4"
                  stroke="#d4af37"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M3 20h18" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </span>
            <span className="marca-texto">
              <strong>Macro-Finanças BCB</strong>
              <span>Painel de Indicadores Macroeconômicos</span>
            </span>
          </a>

          <nav className="topbar-nav" aria-label="Navegação principal">
            <a href="#indicadores">Indicadores</a>
            <a href="#analise">Análise</a>
            <a href="#impacto">Impacto por perfil</a>
            <a href="#metodologia">Metodologia</a>
            <a href="#confiabilidade">Confiabilidade</a>
          </nav>
        </div>
      </div>
    </header>
  )
}
