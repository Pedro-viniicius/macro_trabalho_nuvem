// Estado vazio / de erro — mensagem calma e útil, com ação opcional (ex.: ETL).
export default function EstadoVazio({ titulo, mensagem, acaoLabel, onAcao, carregando }) {
  return (
    <div className="estado" role="status">
      <span className="estado-icone" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none">
          <path
            d="M3 3v18h18"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 14l3-3 3 2 4-6"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="3 3"
          />
        </svg>
      </span>
      <h3>{titulo}</h3>
      <p>{mensagem}</p>
      {acaoLabel && (
        <button className="botao" onClick={onAcao} disabled={carregando}>
          {carregando ? 'Executando ETL…' : acaoLabel}
        </button>
      )}
    </div>
  )
}
