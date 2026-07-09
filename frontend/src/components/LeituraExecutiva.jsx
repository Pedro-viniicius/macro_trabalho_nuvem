// "Leitura executiva do cenário" — resumo automático do indicador + período.
import { conhecimentoDe } from '../data/conhecimento'
import { casasDecimais, formatarData, formatarNumero } from '../utils/format'

function calcularTendencia(serie) {
  if (!serie || serie.length < 3) return null
  const n = serie.length
  const janela = Math.min(6, n - 1)
  const atual = serie[n - 1].valor
  const base = serie[n - 1 - janela].valor
  const delta = atual - base
  const valores = serie.map((p) => p.valor)
  const amplitude = Math.max(...valores) - Math.min(...valores) || 1
  const rel = delta / amplitude
  let dir = 'estavel'
  if (rel > 0.03) dir = 'alta'
  else if (rel < -0.03) dir = 'baixa'
  return { dir, delta, janela }
}

const TEXTO_TENDENCIA = {
  alta: 'tendência de alta',
  baixa: 'tendência de queda',
  estavel: 'relativa estabilidade',
}

export default function LeituraExecutiva({ indicador, stats, serie }) {
  if (!indicador || !stats) return null
  const c = conhecimentoDe(indicador.codigo)
  const casas = casasDecimais(indicador.unidade)
  const tend = calcularTendencia(serie)

  const interpretacao =
    tend && c
      ? tend.dir === 'alta'
        ? c.alta
        : tend.dir === 'baixa'
          ? c.baixa
          : 'No período recente, o indicador tende a se manter estável.'
      : c?.significado

  return (
    <div className="painel leitura-exec">
      <div className="secao-cabecalho secao-cabecalho-compacto">
        <span className="eyebrow">Leitura executiva do cenário</span>
        <h3 className="significa-titulo">{indicador.nome}</h3>
      </div>

      <div className="le-metricas">
        <div className="le-metrica">
          <span className="le-rotulo">Último valor</span>
          <span className="le-valor">
            {formatarNumero(stats.ultimoValor, casas)} <em>{indicador.unidade}</em>
          </span>
          <span className="le-detalhe">em {formatarData(stats.ultimaData)}</span>
        </div>
        <div className="le-metrica">
          <span className="le-rotulo">Maior no período</span>
          <span className="le-valor">{formatarNumero(stats.maximo, casas)}</span>
          <span className="le-detalhe">{formatarData(stats.maximoData)}</span>
        </div>
        <div className="le-metrica">
          <span className="le-rotulo">Menor no período</span>
          <span className="le-valor">{formatarNumero(stats.minimo, casas)}</span>
          <span className="le-detalhe">{formatarData(stats.minimoData)}</span>
        </div>
        <div className="le-metrica">
          <span className="le-rotulo">Tendência recente</span>
          <span className="le-valor le-tend">
            {tend ? TEXTO_TENDENCIA[tend.dir] : '—'}
          </span>
          <span className="le-detalhe">{tend ? `últimos ${tend.janela} registros` : ''}</span>
        </div>
      </div>

      {interpretacao && (
        <div className="le-bloco">
          <h4>Interpretação em linguagem simples</h4>
          <p>{interpretacao}</p>
        </div>
      )}
      {c?.impacto && (
        <div className="le-bloco">
          <h4>Possível impacto prático</h4>
          <p>{c.impacto}</p>
        </div>
      )}
      <p className="le-aviso">
        Leitura automática de caráter informativo, gerada a partir dos dados do período
        selecionado. Não constitui recomendação financeira.
      </p>
    </div>
  )
}
