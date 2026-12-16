# Modelagem do Sistema (Parte 6)

Modelagem baseada em **inferência** a partir do comportamento observado em <https://lucaspizza.com.br/>. O diagrama está em `modelagem.png` (fonte em `modelagem.dot`).

## Identificação de entidades

`Loja`, `Categoria`, `Produto`, `Sabor`, `Tamanho`, `Borda`, `Adicional`, `Cliente`, `Endereco`, `Carrinho`, `ItemCarrinho`, `Pedido`, `Pagamento`, `UsuarioPainel`.

## Definição de classes

| Classe | Atributos | Métodos |
| :-- | :-- | :-- |
| **Loja** | nome, telefone, instagram, endereço, aberta | `abrir()`, `fechar()`, `estaAberta()` |
| **Categoria** | id, nome, imagem | `listarProdutos()` |
| **Produto** | id, nome, descrição, preço, foto, esgotado, emPromocao | `marcarEsgotado()`, `precoFinal()` |
| **Sabor** (especializa Produto) | ingredientes, doce, exclusivo | `podeCombinar(outro)` |
| **Tamanho** | nome (P, M, G, GG), fatias, maxSabores | `aceitaSabores(qtd)` |
| **Borda** | nome, preço | n/a |
| **Adicional** | nome, preço | n/a |
| **Cliente** | nome, telefone | `fazerPedido()` |
| **Endereco** | rua, número, bairro, referência | `formatar()` |
| **Carrinho** | subtotal, observações | `adicionar(item)`, `remover(item)`, `calcularSubtotal()`, `salvarObservacao()` |
| **ItemCarrinho** | quantidade, observação, preçoUnitário | `calcularTotal()` |
| **Pedido** | número, data, status, total, taxaEntrega, tipoEntrega | `finalizar()`, `cancelar()`, `calcularTotal()` |
| **Pagamento** | forma, troco, valor | `confirmar()` |
| **UsuarioPainel** | login, senha | `cadastrarProduto()`, `alterarPreco()`, `marcarEsgotado()` |

## Relacionamentos e multiplicidade

| Relação | Multiplicidade | Tipo |
| :-- | :-- | :-- |
| Loja possui Categorias | 1 para 1..* | Composição |
| Categoria contém Produtos | 1 para 0..* | Agregação |
| Sabor é um Produto | n/a | Generalização |
| ItemCarrinho escolhe Produto | 0..* para 1..2 (1 na maioria dos itens; até 2 sabores na pizza) | Associação |
| ItemCarrinho escolhe Tamanho | 0..* para 0..1 (só pizzas) | Associação |
| ItemCarrinho escolhe Borda | 0..* para 0..1 | Associação |
| ItemCarrinho recebe Adicionais | 0..* para 0..* | Associação |
| Carrinho contém ItemCarrinho | 1 para 0..* | Composição |
| Cliente faz Pedidos | 1 para 0..* | Associação |
| Cliente tem Endereços | 1 para 0..* | Composição |
| Pedido tem ItemCarrinho (itens copiados do carrinho ao finalizar) | 1 para 1..* | Associação |
| Pedido tem Pagamento | 1 para 1 | Composição |
| UsuarioPainel administra Produtos | 1..* para 0..* | Dependência |

## Justificativa

- **Produto/Sabor:** a página da pizza mostra sabores com ingredientes, selo e preço. Um sabor é um tipo de produto, por isso a generalização.
- **Tamanho separado do Produto:** hoje o sistema parece duplicar cada sabor por tamanho. O modelo propõe um sabor com **preço por tamanho**, como melhoria sobre o que foi inferido.
- **Borda e Adicional como classes:** têm preço próprio e são opcionais, e aparecem em todas as pizzas.
- **Carrinho e Pedido:** o carrinho é temporário (sessão) e o pedido é o registro final após "Finalizar Pedido". Ao finalizar, os itens do carrinho são copiados para o pedido (por isso é uma associação e não uma segunda composição: um item não pode pertencer a dois "todos" ao mesmo tempo).
- **Cliente, Endereço e Pagamento:** não foram observados diretamente (a página `/finalizar` não expôs o formulário). São entidades **esperadas** em qualquer delivery e estão marcadas como inferência.
- **UsuarioPainel:** o link "Painel Sistema" indica um perfil administrativo.
