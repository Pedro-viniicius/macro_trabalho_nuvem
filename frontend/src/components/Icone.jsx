// Ícone (traço) por categoria de indicador — marcador visual sutil dos cards.
export default function Icone({ categoria, className }) {
  const p = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }
  let conteudo
  switch (categoria) {
    case 'inflacao':
      conteudo = (
        <>
          <path d="M3 17l6-6 4 4 8-8" {...p} />
          <path d="M17 7h4v4" {...p} />
        </>
      )
      break
    case 'juros':
      conteudo = (
        <>
          <path d="M19 5L5 19" {...p} />
          <circle cx="7" cy="7" r="2.4" {...p} />
          <circle cx="17" cy="17" r="2.4" {...p} />
        </>
      )
      break
    case 'cambio':
      conteudo = (
        <>
          <path d="M12 3v18" {...p} />
          <path d="M16.5 7c0-1.7-2-2.8-4.5-2.8S7.5 5.3 7.5 7s2 2.5 4.5 3 4.5 1.4 4.5 3.2-2 2.8-4.5 2.8S7.5 18 7.5 16.3" {...p} />
        </>
      )
      break
    case 'atividade':
      conteudo = (
        <>
          <path d="M3 20h18" {...p} />
          <path d="M6.5 20v-6M12 20V6M17.5 20v-9" {...p} />
        </>
      )
      break
    case 'emprego':
      conteudo = (
        <>
          <rect x="3" y="8" width="18" height="12" rx="1.6" {...p} />
          <path d="M8 8V6.2A2.2 2.2 0 0110.2 4h3.6A2.2 2.2 0 0116 6.2V8" {...p} />
          <path d="M3 13h18" {...p} />
        </>
      )
      break
    default:
      conteudo = <circle cx="12" cy="12" r="8" {...p} />
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {conteudo}
    </svg>
  )
}
