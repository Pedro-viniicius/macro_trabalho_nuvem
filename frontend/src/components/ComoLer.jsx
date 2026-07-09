// Seção "Como ler este painel" — 3 passos simples de uso.
const PASSOS = [
  {
    n: '1',
    titulo: 'Escolha um indicador',
    texto: 'Clique em um dos cards para focar no indicador desejado. Ele passa a alimentar o gráfico e o resumo executivo.',
  },
  {
    n: '2',
    titulo: 'Selecione um período',
    texto: 'Use os controles de período (1, 5, 10 anos ou tudo) para ajustar a janela histórica analisada.',
  },
  {
    n: '3',
    titulo: 'Acompanhe a evolução',
    texto: 'O gráfico mostra a trajetória histórica e a leitura rápida destaca máximos, mínimos e o valor mais recente.',
  },
]

export default function ComoLer() {
  return (
    <section className="secao">
      <div className="secao-cabecalho">
        <span className="eyebrow">Guia de uso</span>
        <h2 className="secao-titulo-txt">Como ler este painel</h2>
      </div>
      <div className="passos-grid">
        {PASSOS.map((p) => (
          <div key={p.n} className="passo">
            <span className="passo-num">{p.n}</span>
            <h3 className="passo-titulo">{p.titulo}</h3>
            <p className="passo-texto">{p.texto}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
