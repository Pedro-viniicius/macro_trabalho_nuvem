// Seção de abertura: apresentação da plataforma, selos de confiança e
// uma frase de destaque baseada em dados reais do indicador selecionado.
import { casasDecimais, formatarData, formatarNumero } from '../utils/format'

const SELOS = [
  'Banco Central do Brasil',
  'Dados públicos',
  'Atualização via ETL',
  'API documentada',
]

export default function Hero({ indicador, stats }) {
  const temDestaque = indicador && stats
  return (
    <section className="hero">
      <div className="hero-inner">
        <span className="eyebrow eyebrow-clara">Central de inteligência macroeconômica</span>
        <h1 className="hero-titulo">Painel Macroeconômico do Brasil</h1>
        <p className="hero-desc">
          Uma visão organizada dos principais indicadores macroeconômicos brasileiros —
          inflação, juros, câmbio, atividade econômica e mercado de trabalho — com dados
          públicos oficiais tratados por ETL e apresentados em gráficos históricos.
        </p>

        {temDestaque && (
          <div className="hero-insight">
            <span className="hero-insight-dot" aria-hidden="true" />
            <span className="hero-insight-txt">
              Em destaque: <strong>{indicador.nome}</strong> em{' '}
              <strong>
                {formatarNumero(stats.ultimoValor, casasDecimais(indicador.unidade))}{' '}
                {indicador.unidade}
              </strong>{' '}
              — dado de {formatarData(stats.ultimaData)}.
            </span>
          </div>
        )}

        <ul className="selos" aria-label="Garantias de confiabilidade dos dados">
          {SELOS.map((s) => (
            <li key={s} className="selo">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M20 6L9 17l-5-5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
