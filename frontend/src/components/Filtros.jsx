// Filtros do gráfico: seleção de indicador e controle segmentado de período.
const PERIODOS = [
  { id: '1A', rotulo: '1 ano' },
  { id: '5A', rotulo: '5 anos' },
  { id: '10A', rotulo: '10 anos' },
  { id: 'MAX', rotulo: 'Tudo' },
]

export default function Filtros({ indicadores, selecionado, onSelecionar, periodo, onPeriodo }) {
  return (
    <div className="filtros">
      <div className="campo campo-indicador">
        <label htmlFor="sel-indicador">Indicador</label>
        <select
          id="sel-indicador"
          className="select"
          value={selecionado ?? ''}
          onChange={(e) => onSelecionar(e.target.value)}
        >
          {indicadores.map((ind) => (
            <option key={ind.codigo} value={ind.codigo}>
              {ind.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <span className="campo-label">Período</span>
        <div className="segmentado" role="group" aria-label="Período exibido no gráfico">
          {PERIODOS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`seg ${periodo === p.id ? 'seg-ativo' : ''}`}
              aria-pressed={periodo === p.id}
              onClick={() => onPeriodo(p.id)}
            >
              {p.rotulo}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
