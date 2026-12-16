# Comparação: Sistema Real × Sistema Didático (Parte 5)

- **Sistema real:** Delivery Lucas Pizzas (<https://lucaspizza.com.br/>), analisado por **inferência** a partir do comportamento.
- **Sistema didático:** "Pastelaria do Zé" (`index.html`, `script.js`, `style.css` do repositório base), analisado **lendo o código**.

## Quadro comparativo

| Critério | Sistema Real | Sistema Didático |
| :-- | :-- | :-- |
| **Arquitetura** | Monólito web com renderização no servidor, painel administrativo em rota separada (`/sistema`) e catálogo hierárquico. Divisão em camadas inferida | Aplicação de uma só página no navegador, sem servidor. Um único `script.js` procedural com **estado global** (`itens`, `total`). Sem camadas |
| **Coesão** | Alta por tela (categoria, carrinho, finalização). Média na página de pizza, que reúne vários assuntos | **Baixa.** `adicionar()` lê o DOM, valida, define preço, cria o item e atualiza a tela. `finalizar()` calcula desconto, calcula taxa, exibe alerta, persiste e limpa |
| **Acoplamento** | Médio a alto: tamanho preso à categoria, regras presas à tela (inferido) | **Alto.** Todas as funções dependem das variáveis globais e do DOM. Persistência (`localStorage`) chamada direto de várias funções |
| **Organização** | Catálogo com 13 categorias, URLs previsíveis, status da loja, esgotado e promoção | Três arquivos (HTML, CSS, JS) mas **sem organização interna**: sem módulos, classes ou pastas. Preços em uma cadeia de `if` |
| **Flexibilidade** | Dono altera produtos e preços pelo painel. Para o desenvolvedor, a duplicação de sabores por tamanho atrapalha | **Baixa.** Novo produto exige mexer em `index.html` e em `script.js`; mudar desconto exige editar `finalizar()` |

## Problemas concretos do sistema didático (observados no código)

| # | Problema | Onde | Tipo |
| :-- | :-- | :-- | :-- |
| 1 | Estado global mutável (`itens`, `total`) | topo de `script.js` | Acoplamento |
| 2 | Validação sem `return`: o alerta aparece, mas o item inválido **é adicionado mesmo assim** | `adicionar()` | Bug / baixa coesão |
| 3 | Preços fixos em `if (produto == "pastel") preco = 5;` | `adicionar()` | Dados misturados com lógica; sem fábrica |
| 4 | Produto desconhecido recebe preço 0 sem aviso | `adicionar()` | Falta de validação |
| 5 | `qtd` fica como texto e a multiplicação depende de coerção implícita | `adicionar()` | Fragilidade |
| 6 | `calcularTotal()` **duplica** o cálculo de `atualizarLista()` e nunca é chamada | fim do arquivo | Duplicação / código morto |
| 7 | `salvarTotal()` é chamado por dentro de `atualizarLista()` (efeito colateral escondido) | `atualizarLista()` | Responsabilidade misturada |
| 8 | Números mágicos (100, 50, 0.2, 0.1, 0.05) nas regras de desconto e taxa | `finalizar()` | Regra de negócio escondida |
| 9 | `finalizar()` aceita pedido vazio | `finalizar()` | Falta de validação |
| 10 | `limparTudo()` repete a lógica de reiniciar a tela | `limparTudo()` | Duplicação |
| 11 | `removerUltimo()` existe, mas não há botão que a chame | `index.html` | Código inalcançável |
| 12 | Montagem de HTML por concatenação (`innerHTML`) | `atualizarLista()` | Risco de XSS se o dado vier de fora |
| 13 | Eventos presos ao HTML (`onclick="..."`) | `index.html` | Acoplamento entre HTML e JS |

## Principais diferenças

1. **Escopo.** O didático tem um fluxo único (adicionar, listar, finalizar) e quatro produtos. O real tem categorias, tamanhos, bordas, adicionais, promoções, status da loja e painel.
2. **Onde estão os problemas.** No didático, todos estão **visíveis no código**: global, `if` encadeado, duplicação. No real, aparecem só como **sintomas** (sabores repetidos por tamanho, textos copiados) e a causa precisa ser inferida.
3. **Dados × código.** No real, produtos e preços ficam em um **banco alimentado por painel**, o que permite o dono mudar sem programar. No didático, preços estão **dentro do código**.
4. **Responsabilidades.** O real separa o público do administrativo. O didático concentra tudo em `script.js`.
5. **Problemas em comum.** Os dois têm **regras de negócio presas à interface** (regras de sabores no real; desconto e taxa dentro de `finalizar()` no didático) e **duplicação** (sabor por tamanho no real; `calcularTotal` no didático).
6. **Como corrigir.** No didático, foi possível **refatorar o código** (ver `refatoracao.md`). No real, só é possível **propor** a arquitetura (ver `arquitetura.md`), já que não há acesso ao código.
