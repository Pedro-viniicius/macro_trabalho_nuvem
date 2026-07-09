// Seção "Metodologia" — como os dados são obtidos, tratados e exibidos.
const ITENS = [
  {
    titulo: 'O que é o SGS',
    texto: 'O Sistema Gerenciador de Séries Temporais (SGS) é o serviço de Dados Abertos do Banco Central que publica séries econômicas oficiais e agregadas, cada uma identificada por um código.',
  },
  {
    titulo: 'Coleta dos dados',
    texto: 'As séries são obtidas da API pública do SGS. Como algumas séries diárias têm limite de intervalo por requisição, a coleta é feita em janelas de até 9 anos e depois consolidada.',
  },
  {
    titulo: 'Tratamento (ETL)',
    texto: 'Os dados passam por extração, transformação e carga: as datas (dd/mm/aaaa) são convertidas para o formato ISO, os valores textuais viram números e observações vazias são descartadas.',
  },
  {
    titulo: 'Normalização de datas e valores',
    texto: 'Cada observação é padronizada como um par (data, valor). Chaves de data evitam duplicidades e garantem uma série ordenada cronologicamente.',
  },
  {
    titulo: 'Geração dos gráficos',
    texto: 'O gráfico histórico é construído no navegador a partir da série retornada pela API, com filtro por período. Máximos, mínimos e tendência são calculados sobre o intervalo exibido.',
  },
  {
    titulo: 'Dados ausentes e indisponíveis',
    texto: 'Quando uma série não tem dados em determinado intervalo (ex.: período anterior ao início da série), esse trecho é tratado como vazio, sem interromper os demais indicadores.',
  },
  {
    titulo: 'Cuidados na interpretação',
    texto: 'Indicadores macroeconômicos refletem médias e tendências, podem sofrer revisões e têm defasagens. Movimentos de curto prazo nem sempre indicam mudança de rumo.',
  },
]

export default function Metodologia() {
  return (
    <section className="secao" id="metodologia">
      <div className="secao-cabecalho">
        <span className="eyebrow">Metodologia</span>
        <h2 className="secao-titulo-txt">Como os dados chegam até aqui</h2>
        <p className="secao-desc">
          Transparência sobre a origem, o tratamento e a apresentação das séries — pensada
          tanto para o usuário comum quanto para avaliação técnica.
        </p>
      </div>
      <div className="metodologia-grid">
        {ITENS.map((it) => (
          <div key={it.titulo} className="metodologia-item">
            <h3>{it.titulo}</h3>
            <p>{it.texto}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
