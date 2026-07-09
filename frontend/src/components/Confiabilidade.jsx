// Seção "Confiabilidade dos dados" — origem, fluxo, atualização, limitações e disclaimer.
const ITENS = [
  {
    titulo: 'Fonte dos dados',
    texto: 'Dados obtidos via Banco Central do Brasil — Sistema Gerenciador de Séries Temporais (SGS), incluindo séries oficiais próprias e séries agregadas de instituições públicas.',
  },
  {
    titulo: 'Processo de coleta',
    texto: 'As séries são requisitadas da API pública do SGS; séries diárias longas são coletadas em janelas e consolidadas, com repetição automática em caso de falha momentânea.',
  },
  {
    titulo: 'Tratamento por ETL',
    texto: 'Um pipeline de ETL normaliza datas e valores e organiza as observações de forma consistente e sem duplicidades.',
  },
  {
    titulo: 'Atualização',
    texto: 'Os valores acompanham a divulgação de cada série pelo Banco Central. Não se trata de atualização em tempo real: cada indicador tem sua própria periodicidade (diária ou mensal).',
  },
  {
    titulo: 'Limitações',
    texto: 'Indicadores macroeconômicos podem sofrer revisões, têm defasagens e representam médias e tendências — não capturam a situação individual de cada pessoa ou empresa.',
  },
  {
    titulo: 'API documentada',
    texto: 'Todos os endpoints são documentados em Swagger/OpenAPI, disponíveis publicamente na rota /docs.',
  },
]

export default function Confiabilidade() {
  return (
    <section className="secao confiabilidade" id="confiabilidade">
      <div className="secao-cabecalho">
        <span className="eyebrow">Transparência</span>
        <h2 className="secao-titulo-txt">Confiabilidade dos dados</h2>
        <p className="secao-desc">
          Do dado público oficial ao gráfico: um fluxo rastreável e documentado. As informações
          exibidas possuem caráter informativo e educacional.
        </p>
      </div>

      <div className="conf-grid">
        {ITENS.map((it) => (
          <div key={it.titulo} className="conf-item conf-item-bloco">
            <div>
              <h3 className="conf-titulo">{it.titulo}</h3>
              <p className="conf-texto">{it.texto}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="disclaimer">
        ⚠️ Este painel não constitui recomendação financeira, contábil, jurídica ou de
        investimento. Os dados têm caráter informativo e educacional.
      </p>
    </section>
  )
}
