// Card premium de indicador: marcador, nome, valor, variação (com semântica) e fonte.
import { conhecimentoDe } from '../data/conhecimento'
import {
  casasDecimais,
  categoriaIndicador,
  classificarVariacao,
  formatarData,
  formatarNumero,
} from '../utils/format'
import Icone from './Icone'

const ROTULO_SENTIDO = {
  favoravel: 'variação favorável',
  desfavoravel: 'variação de atenção',
  neutro: 'variação',
}

export default function IndicadorCard({ indicador, resumo, ativo, onSelecionar }) {
  const unidade = indicador.unidade
  const casas = casasDecimais(unidade)
  const categoria = categoriaIndicador(indicador.codigo)
  const conhecimento = conhecimentoDe(indicador.codigo)
  // resumo === undefined → ainda carregando; resumo === null → falhou/sem dados
  const carregando = resumo === undefined
  const temDado = resumo && resumo.ultimo_valor !== null && resumo.ultimo_valor !== undefined

  const variacao =
    resumo && resumo.variacao_absoluta !== null && resumo.variacao_absoluta !== undefined
      ? Number(resumo.variacao_absoluta)
      : null
  const direcao = variacao === null ? null : variacao > 0 ? 'alta' : variacao < 0 ? 'baixa' : null
  const sentido = classificarVariacao(indicador.codigo, direcao)

  const valorFmt = temDado ? formatarNumero(resumo.ultimo_valor, casas) : carregando ? '···' : '—'
  const ariaLabel =
    `${indicador.nome}: ${valorFmt} ${unidade}.` +
    (direcao ? ` Variação de ${direcao === 'alta' ? 'alta' : 'queda'} (${ROTULO_SENTIDO[sentido]}).` : '') +
    (ativo ? ' Indicador selecionado.' : ' Clique para selecionar.')

  return (
    <button
      type="button"
      className={`card ${ativo ? 'card-ativa' : ''}`}
      onClick={() => onSelecionar(indicador.codigo)}
      aria-pressed={ativo}
      aria-label={ariaLabel}
    >
      <div className="card-topo">
        <span className={`card-icone cat-${categoria}`}>
          <Icone categoria={categoria} className="card-icone-svg" />
        </span>
        {direcao && (
          <span className={`chip chip-${sentido}`}>
            <span aria-hidden="true">{direcao === 'alta' ? '▲' : '▼'}</span>{' '}
            {formatarNumero(Math.abs(variacao), casas)}
          </span>
        )}
      </div>

      <span className="card-nome">{indicador.nome}</span>

      <div className="card-valor-linha">
        <span className="card-valor">{valorFmt}</span>
        <span className="card-unidade">{unidade}</span>
      </div>

      {conhecimento?.leituraRapida && (
        <span className="card-leitura">{conhecimento.leituraRapida}</span>
      )}

      <div className="card-rodape">
        <span className="card-fonte">BCB · SGS {indicador.codigo_sgs}</span>
        <span className="card-data">
          {temDado ? formatarData(resumo.ultima_data) : carregando ? 'carregando…' : 'sem dados'}
        </span>
      </div>
    </button>
  )
}
