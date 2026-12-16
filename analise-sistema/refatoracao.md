# Refatoração do Sistema Didático

Registro do que foi feito no código da "Pastelaria do Zé" (`index.html`, `script.js`, `style.css`), seguindo o desafio do README do repositório: identificar problemas, refatorar e aplicar **Factory** e **Singleton**. Os problemas estão listados em `comparacao.md`.

## Estrutura antes e depois

```
Antes                     Depois
index.html                index.html
style.css                 style.css
script.js  (tudo)         js/
                            produto.js      domínio: Produto, subclasses, ProdutoFactory
                            pedido.js       domínio: ItemPedido, Pedido, CalculadoraDeCobranca
                            repositorio.js  persistência: RepositorioPedido (Singleton)
                            ui.js           apresentação: TelaPedido (único que usa o DOM)
                            app.js          controlador: PedidoController
```

Os scripts são clássicos (sem `import`), carregados em ordem no `index.html`, para que o sistema continue abrindo direto do disco, como pede o README.

## Responsabilidades

| Classe | Responsabilidade | Conhece |
| :-- | :-- | :-- |
| `Produto` e subclasses | Nome, preço e subtotal de um produto | nada além de si |
| `Pedido` / `ItemPedido` | Itens e total do pedido | `Produto` |
| `CalculadoraDeCobranca` | Desconto e taxa (`REGRAS_COBRANCA`) | só números |
| `RepositorioPedido` | Gravar no `localStorage` | `localStorage` |
| `TelaPedido` | Ler e atualizar a tela | DOM |
| `PedidoController` | Coordenar o fluxo | todas as anteriores |

Só `TelaPedido` toca o DOM e só `RepositorioPedido` toca o `localStorage`. O domínio não depende de nenhum dos dois, então pode ser testado sem navegador.

## Padrões aplicados

### Factory: `ProdutoFactory`

- **Antes:** `if (produto == "pastel") preco = 5;` repetido por tipo. Tipo desconhecido virava preço 0 sem aviso.
- **Depois:** `ProdutoFactory.criar("pastel")` devolve um `Pastel`. O controlador não conhece as classes concretas. Tipo inválido lança erro, tratado na tela.
- **Ganho:** novo produto = uma classe e uma linha em `CRIADORES_PRODUTO`, sem mexer na lógica do pedido.

### Singleton: `RepositorioPedido`

- **Antes:** `localStorage.setItem` espalhado em `salvarTotal()` e `finalizar()`.
- **Depois:** uma única instância via `RepositorioPedido.getInstancia()`. O construtor lança erro se alguém tentar `new` de novo.
- **Por que aqui:** a persistência é um recurso compartilhado, e as chaves (`total`, `ultimoPedido`) devem ser gravadas em um só lugar.
- **Cuidado:** Singleton cria estado global e dificulta testes. Por isso foi usado só na persistência, e não no pedido em andamento.

## Problemas corrigidos

| Problema original | Correção |
| :-- | :-- |
| Estado global `itens` e `total` | Estado dentro de `Pedido`, dono do cálculo |
| `calcularTotal()` duplicada e sem uso | Existe uma só, em `Pedido.calcularTotal()` |
| Validação sem `return` (item inválido era adicionado) | `adicionar()` interrompe em quantidade inválida |
| Preços em cadeia de `if` | Subclasses de `Produto` + `ProdutoFactory` |
| Números mágicos em `finalizar()` | `REGRAS_COBRANCA` com nomes |
| `salvarTotal()` escondido em `atualizarLista()` | Persistência chamada explicitamente pelo controlador |
| `limparTudo()` duplicando a limpeza da tela | `TelaPedido.limpar()` |
| `innerHTML` com concatenação | `textContent` |
| `onclick` no HTML | `addEventListener` |
| `removerUltimo()` sem botão | Botão "Remover último" |

## Mudanças de comportamento (intencionais)

1. Quantidade inválida (vazia, zero, negativa ou fracionada) agora **não é adicionada**. Antes o alerta aparecia, mas o item entrava mesmo assim.
2. **Finalizar com pedido vazio** passou a ser bloqueado, com aviso.
3. Valores são exibidos com 2 casas decimais (`R$ 10.50`).
4. Novo botão "Remover último".

Desconto (20% acima de R$ 100, 10% acima de R$ 50) e taxa (5% sobre o total antes do desconto) foram **mantidos exatamente** como no original.

## Verificação

A lógica foi testada fora do navegador (Node, com `localStorage` simulado), com 20 verificações:

- faixas de desconto e taxa (limites 0, 50, 60, 100 e 120);
- total, remoção do último item e pedido vazio;
- rejeição de quantidade zero, negativa e fracionada, e de produto desconhecido;
- bloqueio de pedido vazio e persistência de `ultimoPedido` e `total`;
- `ProdutoFactory` cria o produto certo e rejeita tipo inválido;
- `getInstancia()` devolve sempre o mesmo objeto, e `new` é bloqueado.

A interface (cliques e alertas) não foi exercitada em navegador real, então vale abrir `index.html` e fazer um pedido.
