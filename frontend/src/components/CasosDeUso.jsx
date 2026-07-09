// Seção "Casos de uso" — como diferentes perfis podem usar o painel.
const CASOS = [
  {
    titulo: 'Como um contador pode usar',
    texto: 'Acompanhar IPCA e IGP-M para orientar reajustes de contratos, usar a Selic/CDI em renegociações de dívidas e contextualizar o cenário econômico em relatórios e no atendimento a clientes.',
  },
  {
    titulo: 'Como um pequeno empresário pode usar',
    texto: 'Observar juros (Selic/CDI) antes de tomar crédito ou capital de giro, monitorar o dólar para custos de insumos importados e acompanhar IBC-Br e desemprego para ler a demanda.',
  },
  {
    titulo: 'Como um estudante pode usar',
    texto: 'Estudar a relação entre juros, inflação, câmbio e atividade econômica com dados oficiais reais, comparando períodos e entendendo como os indicadores se movem juntos.',
  },
  {
    titulo: 'Como um investidor iniciante pode usar',
    texto: 'Entender como a Selic e o CDI influenciam a renda fixa, acompanhar a inflação (IPCA) para avaliar o ganho real e observar o câmbio para ativos ligados ao exterior.',
  },
]

export default function CasosDeUso() {
  return (
    <section className="secao" id="casos">
      <div className="secao-cabecalho">
        <span className="eyebrow">Casos de uso</span>
        <h2 className="secao-titulo-txt">Para que serve na prática</h2>
        <p className="secao-desc">
          Exemplos de como diferentes pessoas podem transformar os indicadores em leitura e decisão.
        </p>
      </div>
      <div className="conf-grid">
        {CASOS.map((c) => (
          <div key={c.titulo} className="conf-item conf-item-bloco">
            <div>
              <h3 className="conf-titulo">{c.titulo}</h3>
              <p className="conf-texto">{c.texto}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
