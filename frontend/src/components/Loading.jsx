// Estados de carregamento: spinner central e esqueleto dos cards.
export function CarregandoGrafico() {
  return (
    <div className="estado" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p>Carregando dados do indicador…</p>
    </div>
  )
}

export function CardsEsqueleto({ quantidade = 8 }) {
  return (
    <div className="cards-grid" aria-hidden="true">
      {Array.from({ length: quantidade }).map((_, i) => (
        <div key={i} className="card card-esqueleto">
          <div className="skeleton sk-icone" />
          <div className="skeleton sk-linha sk-nome" />
          <div className="skeleton sk-linha sk-valor" />
          <div className="skeleton sk-linha sk-rodape" />
        </div>
      ))}
    </div>
  )
}
