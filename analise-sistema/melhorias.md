# Problemas Identificados e Melhorias (Partes 7 e 10)

Os problemas abaixo são **inferidos** do comportamento do sistema. Sem o código, não há como confirmar a causa interna, apenas os sintomas visíveis.

## Parte 7: Problemas identificados

| # | Problema | Categoria | Evidência observada | Impacto |
| :-- | :-- | :-- | :-- | :-- |
| 1 | Mesmo sabor duplicado por tamanho | Limitação de arquitetura / dados | Pizzas P, M, G e GG são 4 categorias com 30 sabores cada | Alterar ingrediente ou foto exige 4 edições; risco de inconsistência |
| 2 | Regras de negócio presas à tela | Alto acoplamento | Regras de "até 2 sabores" e "Quatro Estações" aparecem como texto e estado da página | Difícil reutilizar a regra em outro canal (app, WhatsApp) e testá-la |
| 3 | Página de pizza concentra muitas responsabilidades | Baixa coesão | Tamanho, borda, sabores, adicionais, observação e carrinho em um formulário | Manutenção arriscada: mexer em uma parte afeta as demais |
| 4 | Conteúdo copiado entre telas | Dificuldade de manutenção | Meta description do carrinho fala de sanduíches, o título fala de pizzas; erros de grafia repetidos ("Qualho", "creme cheese", "Golçalves") | Textos inconsistentes, pior SEO e imagem profissional |
| 5 | Plataforma de terceiro ("SJ INFORMATICA") | Dependência externa | Metadados e pasta `sistema/` | Lojista depende do fornecedor para evoluir o sistema |
| 6 | Painel e site no mesmo domínio e estrutura | Limitação de arquitetura / segurança | `/sistema` público e imagens em `/sistema/painel/images/` | Superfície de ataque maior; falha no painel pode afetar o site |
| 7 | Subtotal vazio no HTML inicial | Possível dependência de script | "Subtotal: R$" sem valor na leitura da página | Se o script falhar, o cliente não vê o valor; ruim para acessibilidade |
| 8 | Adicionais em página separada por item | Experiência do usuário | `/adicionais-sanduiche-<nome>` para cada sanduíche | Mais cliques e muitas páginas quase iguais para manter |
| 9 | Adicionais da pizza como texto numerado | Interface | Na página G não ficou claro se são marcáveis | Cliente pode não perceber que pode adicionar |
| 10 | Ausência de informações antes do checkout | Experiência do usuário | Taxa e área de entrega, formas de pagamento e tempo de espera não aparecem no carrinho | Surpresa no valor final; abandono de pedido |
| 11 | Sem evidência de testes ou separação em camadas | Manutenção | Nenhum sinal observável | Regressões a cada mudança (risco, não fato) |

### Resumo por categoria pedida

- **Limitações de arquitetura:** monólito com painel acoplado; dados duplicados por tamanho; dependência de fornecedor.
- **Alto acoplamento:** regras ligadas à tela; tamanho ligado à categoria.
- **Dificuldade de manutenção:** duplicação de sabores, conteúdo copiado, muitas páginas de adicionais.

## Melhorias propostas

1. **Modelar Sabor e Tamanho separadamente**, com tabela de preços por tamanho (`PrecoSabor`). Um sabor, vários preços.
2. **Extrair as regras para uma camada de serviço** (`PedidoService`, `RegraPizza`), independente da interface.
3. **Unificar templates** (cabeçalho, rodapé, carrinho) e centralizar textos e metadados por página.
4. **Separar o painel** em um módulo ou subdomínio próprio, com autenticação forte.
5. **Renderizar o subtotal no servidor** e usar script apenas como melhoria progressiva.
6. **Mostrar taxa de entrega, pagamento e tempo estimado** já no carrinho.
7. **Tornar adicionais marcáveis na própria página** do produto.
8. **Corrigir os textos** (grafia, meta descriptions).
9. **Adicionar testes automatizados** das regras de preço e de sabores.

Detalhes técnicos em `arquitetura.md`.

---

## Parte 10: Reflexão crítica

### 1. É possível modelar um sistema sem ver o código?

Sim, **com limites**. O comportamento revela muito: URLs mostram a estrutura de recursos, os formulários mostram as entidades e os atributos, as mensagens e restrições mostram as regras de negócio (até 2 sabores, sabor exclusivo). Nesta atividade foi possível chegar a entidades, relacionamentos e uma arquitetura provável.

Mas o resultado é uma **hipótese**, não um fato. Não se vê o banco, as camadas internas, o tratamento de erro nem a segurança. O checkout, por exemplo, não pôde ser observado, e a modelagem dele é só o que se espera de um delivery. A qualidade da inferência cresce com as evidências e deve ser validada quando houver acesso ao código, ao banco ou a quem desenvolveu.

### 2. Qual a importância da modelagem?

A modelagem dá um **vocabulário comum** e uma visão compartilhada do sistema antes (ou depois) do código. Ela permite:

- entender um sistema legado ou de terceiros sem depender do código;
- encontrar problemas de acoplamento e duplicação cedo, quando custam pouco (aqui, o sabor duplicado por tamanho);
- comunicar com cliente, equipe e professor em um nível acima da linguagem de programação;
- planejar mudanças com segurança (refatorar sabendo o que depende do quê).

Sem modelo, cada pessoa entende o sistema de um jeito.

### 3. Diferença entre sistema real e didático?

O **sistema didático** tem escopo reduzido, é construído para ensinar e seus problemas são evidentes e isolados. O **sistema real** tem regras que vieram de necessidades do negócio, convive com decisões antigas e atende usuários de verdade. Por isso é mais difícil de analisar: não há código à vista, há ruído (erros de texto, restos de copiar e colar) e muitas decisões só fazem sentido pelo contexto do negócio. Em compensação, ensina a lidar com **incerteza** e a justificar cada inferência, que é o que se faz na prática profissional.

> "Se você consegue modelar um sistema sem ver o código, você realmente entendeu como ele funciona."
