# Análise do Sistema Real: Delivery Lucas Pizzas

Fonte: <https://lucaspizza.com.br/>. Análise por inferência a partir do comportamento observável (Partes 1 a 4).

---

## Parte 1: Análise do Sistema Real

### 1. Qual é o objetivo do sistema?

É um **sistema de delivery online** de uma pizzaria e lanchonete de Boa Viagem (CE). Permite que o cliente consulte o cardápio, monte um pedido em um carrinho e o finalize sem ligar para a loja. Para a loja, reduz o atendimento manual e organiza o cardápio, os preços e o status de funcionamento ("ABERTO").

### 2. Quais funcionalidades ele oferece?

| Funcionalidade | Evidência observada |
| :-- | :-- |
| Indicação de loja aberta/fechada | Selo "ABERTO" no topo |
| Navegação por categorias | 13 categorias, cada uma com URL própria (`/categoria-...`) |
| Cardápio com promoções e combos | Âncoras "Categorias Produtos", "Combos Diversos", "Promoções Ofertas" |
| Montagem de pizza | Página com tamanho, até 2 sabores, borda e adicionais |
| Itens esgotados e em promoção | Cada sabor tem selo de "esgotado" e de "promoção" |
| Adicionais por produto | Sanduíches apontam para `/adicionais-sanduiche-<nome>` |
| Observações do pedido | Campo "OBSERVAÇÕES" no item e no carrinho (com botão "Salvar") |
| Carrinho com subtotal | `/carrinho`, "RESUMO DO PEDIDO", "SUB TOTAL" |
| Finalização | Botão "Finalizar Pedido" leva a `/finalizar` |
| Contato direto | WhatsApp e Instagram no rodapé |
| Instalação como app (PWA, inferido) | Botão "Instalar App" |
| Área administrativa | Link "Painel Sistema" (`/sistema`) |

### 3. Como o usuário interage com o sistema?

Fluxo inferido a partir das páginas e dos botões:

1. Abre a página inicial e vê o status da loja e as categorias.
2. Escolhe uma categoria (ex.: Pizzas G, Sanduíche).
3. **Pizza:** escolhe a borda, marca até 2 sabores, opcionalmente adicionais e observações, e clica em "Adicionar ao Carrinho".
4. **Sanduíche:** escolhe o item e é levado à página de adicionais daquele item.
5. Clica em "Ver Carrinho", confere o resumo e o subtotal, escreve observações e salva.
6. Escolhe entre "Comprar Mais?" (volta ao início) ou "Finalizar Pedido" (`/finalizar`).
7. A etapa final (dados do cliente, endereço, pagamento, envio) **não foi observada**.

A navegação é por **páginas separadas, com URLs legíveis**. O subtotal aparece vazio no HTML capturado, o que indica que o valor vem de sessão no servidor ou de script no navegador (inferência).

### 4. Como os produtos estão organizados?

Hierarquia observada: **Categoria → Produto (item) → Opções (tamanho, borda, adicionais)**.

| Categoria | Itens |
| :-- | :-- |
| Pizzas P, M, G e GG | 30 sabores em cada tamanho |
| Esfirras salgadas / doces | 13 / 5 |
| Fogazzas | 13 |
| Salgados de forno / fritos | 15 / 3 |
| Pastéis | 12 |
| Porções (guarnições / petiscos) | 5 / 9 |
| Sanduíche | 12 |
| Bebidas / Sucos / Cervejas | 15 / 6 / 7 |

Regras de negócio visíveis na página da pizza G:

- Tamanho "(G) Grande / 8 fatias / até 2 sabores", o que implica pizza meio a meio.
- **Bordas:** sem borda (R$ 0), recheadas a R$ 12 (cheddar, chocolate, chocolate branco, doce de leite, catupiry) e a R$ 15 (chocolate com avelã, cream cheese, pistache).
- **Adicionais:** cream cheese, catupiry e cheddar, R$ 18 cada.
- 30 sabores: 25 salgados (R$ 38 a R$ 62) e 5 doces (R$ 40 a R$ 44).
- **Exclusividade:** "Quatro Estações" e "Quatro Estações Especiais" não podem ser combinadas com outro sabor.
- Cada sabor tem foto, ingredientes, preço, selo de esgotado e selo de promoção.

Os sanduíches variam de R$ 7 a R$ 17 e cada item tem página própria de adicionais.

**Observação de modelagem:** as pizzas P, M, G e GG aparecem como **quatro categorias separadas**, cada uma com os mesmos 30 sabores. Isso sugere que o mesmo sabor está **duplicado por tamanho** no banco, em vez de um sabor com uma tabela de preços por tamanho.

---

## Parte 2: Análise de Arquitetura

### Tipo de arquitetura

**Monólito web cliente-servidor, com renderização no servidor e painel administrativo no mesmo sistema.**

Justificativas (todas inferências):

- O site é produto de uma empresa de software terceirizada ("SJ INFORMATICA", palavra-chave "delivery interativo"). A mesma plataforma serve vários estabelecimentos.
- As páginas são separadas (`/index`, `/categoria-*`, `/carrinho`, `/finalizar`) e não uma SPA. O conteúdo das listas já vem no HTML.
- O painel (`/sistema`) e as imagens de produtos (`/sistema/painel/images/produtos/`) ficam sob o **mesmo domínio e a mesma estrutura de pastas** que o site público. Há um único deploy, ou seja, um monólito.
- As URLs sem extensão (`/carrinho`) indicam reescrita de URL no servidor.
- Não há evidência de API pública separada nem de microsserviços.

### Possível divisão em camadas (inferida)

| Camada | O que se observa |
| :-- | :-- |
| **Apresentação** | HTML responsivo (viewport), Open Graph, páginas de categoria, pizza, carrinho e finalização |
| **Lógica de aplicação** | Regras de até 2 sabores, sabor exclusivo, esgotado/promoção, cálculo de subtotal, status aberto/fechado |
| **Persistência** | Catálogo, preços e imagens com data e hora no nome do arquivo (upload pelo painel), provavelmente banco relacional |
| **Administração** | Painel `/sistema` para cadastrar produtos, preços e disponibilidade |

### Separação de responsabilidades

- **Há separação funcional entre público e administrativo:** o painel é uma área distinta (`/sistema`).
- **Não há evidência de separação técnica** entre regra de negócio e apresentação. Em sistemas desse tipo é comum misturar consulta, regra e HTML no mesmo script (inferência de risco, não observação).
- Erros de texto idênticos em vários pontos ("Qualho", "creme cheese") e a meta description do carrinho falando em sanduíches enquanto o título fala em pizzas sugerem **conteúdo copiado entre telas e templates**, o que aponta para pouca reutilização de componentes.

---

## Parte 3: Análise de Design

### Coesão

- **Alta no nível funcional:** cada URL tem um propósito claro (categoria, carrinho, finalização).
- **Média/baixa no nível interno (inferido):** a página da pizza concentra seleção de sabores, borda, adicionais, observação e carrinho em um único formulário, ou seja, várias responsabilidades em um ponto.

### Acoplamento

- **Alto entre catálogo e tamanho:** o tamanho é embutido na categoria (`/categoria-sabores-pizzas-g`). Alterar um sabor exige mexer em quatro cadastros.
- **Alto entre página e regra:** as regras (máx. 2 sabores, exclusividade de Quatro Estações) aparecem como texto e estados da página, o que sugere que estão acopladas à tela e não a um serviço de domínio.
- **Médio entre site e painel:** compartilham pasta de imagens e domínio.

### Separação de responsabilidades

| Aspecto | Avaliação |
| :-- | :-- |
| Público × administrativo | Separado por rota |
| Catálogo × pedido | Separados por tela (categoria × carrinho) |
| Regra de negócio × apresentação | Sem evidência de separação |
| Dados × interface | Sem evidência de separação clara |

---

## Parte 4: Padrões de Projeto

### 1. O sistema aparenta utilizar padrões?

- **MVC/Front Controller (provável, inferido):** rotas limpas para controladores e páginas por recurso.
- **Template View:** páginas com o mesmo cabeçalho e carrinho repetidos em todas as telas.
- **Session/State no servidor (inferido):** o carrinho persiste entre páginas.
- **Repository/Active Record (inferido):** catálogo lido de banco por categoria.

Nenhum padrão é comprovável sem o código. São hipóteses coerentes com o comportamento.

### 2. Onde poderiam existir Factory, Singleton e MVC?

| Padrão | Onde poderia existir |
| :-- | :-- |
| **Factory** | Criação de itens do carrinho conforme o tipo (pizza, sanduíche, bebida) |
| **Singleton** | Configuração da loja (aberto/fechado, taxa, horário) e conexão com o banco |
| **MVC** | Model: Produto, Pedido. View: páginas de categoria e carrinho. Controller: rotas `/carrinho` e `/finalizar` |

### 3. Onde poderiam ser aplicados?

- **Factory:** `ItemPedidoFactory.criar(categoria, dados)` devolve `ItemPizza`, `ItemSanduiche` ou `ItemBebida`, cada um com sua regra de preço e validação. Elimina `if/else` por categoria.
- **Singleton:** `ConfiguracaoLoja` com o status e as regras gerais, lido em todas as telas sem consultar o banco repetidamente.
- **MVC:** separar `CatalogoController`, `CarrinhoController` e `PedidoController` das views e dos modelos. Detalhes em `arquitetura.md`.
