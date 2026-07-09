// Base de conhecimento educacional dos indicadores (pt-BR).
// Conteúdo informativo e cuidadoso — NÃO é recomendação financeira.
// Usado por cards, resumo executivo, "O que isso significa?" e "Impacto por perfil".

export const CONHECIMENTO = {
  ipca: {
    leituraRapida: 'Mede a inflação oficial ao consumidor; afeta o poder de compra.',
    significado:
      'O IPCA mede, mês a mês, a variação de preços de uma cesta de bens e serviços consumida pelas famílias. É o índice oficial de inflação do Brasil.',
    importa:
      'É a referência da meta de inflação perseguida pelo Banco Central e baliza decisões de juros, reajustes e planejamento de custos.',
    alta: 'Uma alta pode indicar aceleração da inflação e perda de poder de compra; em geral pressiona por juros mais altos.',
    baixa: 'Uma queda tende a indicar inflação mais controlada, o que em geral favorece o poder de compra e abre espaço para juros menores.',
    impacto: 'Pode afetar preços no varejo, custos das empresas, reajustes salariais e o valor real do dinheiro no dia a dia.',
    atencao: 'É um índice médio nacional; a inflação sentida por cada pessoa varia conforme seu padrão de consumo.',
    perfis: {
      estudante: 'Ajuda a entender por que os preços sobem e como a inflação corrói o poder de compra ao longo do tempo.',
      empresario: 'Pode sinalizar pressão de custos e necessidade de revisar preços; útil para orçamento e formação de preço.',
      contador: 'Referência para correções, projeções de custos e orientação de clientes sobre reajustes e planejamento.',
      investidor: 'A inflação corrói o rendimento real; ajuda a comparar aplicações e a avaliar títulos indexados ao IPCA.',
      gestor: 'Insumo para políticas públicas, contratos e análise do custo de vida da população.',
    },
  },
  'ipca-12m': {
    leituraRapida: 'Inflação acumulada em 12 meses; visão anual do custo de vida.',
    significado:
      'É o IPCA somado ao longo dos últimos 12 meses, oferecendo uma visão anual da inflação corrente.',
    importa:
      'É a leitura mais comparada com a meta de inflação e a mais citada no noticiário econômico.',
    alta: 'Uma alta pode indicar que a inflação anual está se distanciando da meta, tendendo a pressionar a política de juros.',
    baixa: 'Uma queda tende a indicar convergência à meta e um ambiente de preços mais estável.',
    impacto: 'Pode influenciar reajustes anuais de contratos, salários e o custo de vida percebido pela população.',
    atencao: 'Por acumular 12 meses, reage com atraso a mudanças recentes de curto prazo.',
    perfis: {
      estudante: 'Boa métrica para acompanhar a inflação "do ano" e compará-la com a meta oficial.',
      empresario: 'Ajuda a dimensionar reajustes anuais de preços, aluguéis e contratos.',
      contador: 'Base para projeções anuais, correções contratuais e orientação a clientes.',
      investidor: 'Referência para avaliar o rendimento real de aplicações no horizonte de um ano.',
      gestor: 'Indicador central para avaliação de políticas de estabilidade de preços.',
    },
  },
  selic: {
    leituraRapida: 'Taxa básica de juros; influencia crédito, renda fixa e financiamento.',
    significado:
      'A Selic é a meta da taxa básica de juros definida pelo Copom. Serve de referência para praticamente todas as demais taxas da economia.',
    importa:
      'É o principal instrumento de política monetária: influencia inflação, custo do crédito e a rentabilidade da renda fixa.',
    alta: 'Juros mais altos tendem a encarecer o crédito e financiamentos e a aumentar a atratividade da renda fixa; em geral buscam conter a inflação.',
    baixa: 'Juros mais baixos tendem a baratear o crédito e estimular consumo e investimento, reduzindo o rendimento da renda fixa.',
    impacto: 'Pode afetar o custo de capital de giro, financiamentos, o crédito ao consumidor e as decisões de investimento.',
    atencao: 'É uma meta anualizada; seu efeito sobre a economia costuma se manifestar com defasagem.',
    perfis: {
      estudante: 'Mostra como o Banco Central tenta controlar a inflação mexendo nos juros.',
      empresario: 'Juros mais altos podem encarecer capital de giro e financiamentos; impactam planos de expansão.',
      contador: 'Pode afetar planejamento financeiro, renegociação de dívidas e orientação a clientes.',
      investidor: 'A Selic influencia diretamente a rentabilidade de aplicações de renda fixa.',
      gestor: 'Sinaliza o rumo da política monetária e o custo da dívida pública.',
    },
  },
  cdi: {
    leituraRapida: 'Acompanha a Selic; principal referência da renda fixa.',
    significado:
      'O CDI é a taxa média dos empréstimos entre bancos. Anda muito próximo da Selic e é a principal referência de rentabilidade da renda fixa.',
    importa:
      'Boa parte das aplicações de renda fixa (CDBs, fundos) é comparada a um percentual do CDI.',
    alta: 'Uma alta acompanha juros maiores e tende a elevar o rendimento nominal da renda fixa e o custo do crédito.',
    baixa: 'Uma queda acompanha juros menores e tende a reduzir o rendimento da renda fixa.',
    impacto: 'Pode afetar a remuneração de investimentos conservadores e o custo de captação das empresas.',
    atencao: 'Aqui é apresentado como acumulado no mês; para comparar aplicações, observe o percentual do CDI ofertado.',
    perfis: {
      estudante: 'Ajuda a entender por que "100% do CDI" é uma referência tão comum em investimentos.',
      empresario: 'Referência para o custo de captação e para o rendimento do caixa aplicado.',
      contador: 'Útil para avaliar rendimento de aplicações e planejamento de fluxo de caixa.',
      investidor: 'Serve de comparação direta para a maioria das aplicações de renda fixa.',
      gestor: 'Referência de mercado ligada à taxa básica de juros.',
    },
  },
  'cambio-usd': {
    leituraRapida: 'Preço do dólar em reais; afeta importações, exportações e inflação.',
    significado:
      'É a cotação de venda do dólar dos EUA em reais. Reflete o preço da moeda norte-americana e é sensível a fatores internos e externos.',
    importa:
      'Influencia preços de produtos importados, combustíveis, eletrônicos, commodities e a pressão inflacionária.',
    alta: 'Uma alta (real mais fraco) tende a encarecer importações e viagens e pode pressionar a inflação; pode favorecer exportadores.',
    baixa: 'Uma queda (real mais forte) tende a baratear importações e insumos e a aliviar pressões de preços; pode reduzir a receita de exportadores.',
    impacto: 'Pode afetar custos de importação, competitividade das exportações, preços de combustíveis e o custo de viagens.',
    atencao: 'É uma cotação diária e volátil; movimentos de curto prazo nem sempre indicam tendência.',
    perfis: {
      estudante: 'Mostra como o câmbio conecta a economia brasileira ao mundo.',
      empresario: 'Impacta custos de insumos importados, preços de venda e a competitividade de exportações.',
      contador: 'Relevante para operações em moeda estrangeira, contratos e variação cambial.',
      investidor: 'Afeta ativos ligados ao exterior e a proteção (hedge) de carteiras.',
      gestor: 'Indicador de vulnerabilidade externa e de pressão sobre preços.',
    },
  },
  'ibc-br': {
    leituraRapida: 'Prévia da atividade econômica; sinaliza o ritmo da economia.',
    significado:
      'O IBC-Br é um índice do Banco Central que estima a atividade econômica mensal, sendo considerado uma prévia do comportamento do PIB.',
    importa:
      'Ajuda a acompanhar se a economia está acelerando ou desacelerando antes da divulgação oficial do PIB.',
    alta: 'Uma alta tende a indicar aquecimento da atividade econômica e um ambiente de negócios mais favorável.',
    baixa: 'Uma queda tende a indicar desaceleração da atividade e um ambiente de negócios mais cauteloso.',
    impacto: 'Pode sinalizar demanda, geração de emprego e o ambiente para vendas e investimentos.',
    atencao: 'É uma estimativa sujeita a revisões e não substitui o PIB oficial.',
    perfis: {
      estudante: 'Boa forma de acompanhar o "termômetro" da economia mês a mês.',
      empresario: 'Pode ajudar a antecipar aquecimento ou desaceleração da demanda.',
      contador: 'Contextualiza o cenário econômico para análises e projeções de clientes.',
      investidor: 'Ajuda a avaliar o momento do ciclo econômico e o apetite por risco.',
      gestor: 'Insumo para acompanhamento conjuntural e planejamento de políticas.',
    },
  },
  desemprego: {
    leituraRapida: 'Percentual da força de trabalho sem ocupação; termômetro social.',
    significado:
      'É a taxa de desocupação (PNAD Contínua/IBGE): a parcela da força de trabalho que está sem emprego e procurando trabalho.',
    importa:
      'Reflete a saúde do mercado de trabalho, com efeitos sobre renda, consumo e demanda das empresas.',
    alta: 'Uma alta tende a indicar mercado de trabalho mais fraco, com menos renda e consumo.',
    baixa: 'Uma queda tende a indicar mercado de trabalho mais aquecido, com mais renda e consumo.',
    impacto: 'Pode afetar a massa de renda das famílias, o consumo e a demanda por produtos e serviços.',
    atencao: 'É apurada por trimestres móveis e reflete tendências, não o dia a dia do mercado.',
    perfis: {
      estudante: 'Ajuda a entender a relação entre emprego, renda e consumo.',
      empresario: 'Sinaliza disponibilidade de mão de obra e o potencial de demanda dos consumidores.',
      contador: 'Contextualiza o cenário para folha de pagamento e planejamento de clientes.',
      investidor: 'Indicador do ciclo econômico que influencia consumo e resultados de empresas.',
      gestor: 'Métrica central para políticas de emprego e renda.',
    },
  },
  igpm: {
    leituraRapida: 'Inflação do "aluguel"; usada em reajustes de contratos.',
    significado:
      'O IGP-M (FGV) mede a variação de preços em vários estágios (atacado, consumo e construção). É muito usado em reajustes de aluguéis e contratos.',
    importa:
      'É a principal referência de correção de contratos de aluguel e de alguns serviços regulados.',
    alta: 'Uma alta tende a encarecer reajustes de aluguéis e contratos indexados a ele.',
    baixa: 'Uma queda (ou deflação) tende a aliviar reajustes de contratos indexados ao IGP-M.',
    impacto: 'Pode afetar diretamente o valor de aluguéis, contratos e alguns preços administrados.',
    atencao: 'É mais volátil que o IPCA por conta do peso dos preços no atacado e do câmbio.',
    perfis: {
      estudante: 'Mostra como diferentes índices de inflação servem a finalidades distintas.',
      empresario: 'Relevante para contratos de aluguel comercial e reajustes de fornecedores.',
      contador: 'Base para correção de contratos e orientação em renegociações.',
      investidor: 'Referência de títulos e fundos imobiliários indexados ao IGP-M.',
      gestor: 'Insumo para análise de preços no atacado e contratos regulados.',
    },
  },
}

export const PERFIS = [
  { id: 'estudante', rotulo: 'Estudante' },
  { id: 'empresario', rotulo: 'Pequeno empresário' },
  { id: 'contador', rotulo: 'Contador' },
  { id: 'investidor', rotulo: 'Investidor iniciante' },
  { id: 'gestor', rotulo: 'Gestor público / pesquisador' },
]

export function conhecimentoDe(codigo) {
  return CONHECIMENTO[codigo] ?? null
}
