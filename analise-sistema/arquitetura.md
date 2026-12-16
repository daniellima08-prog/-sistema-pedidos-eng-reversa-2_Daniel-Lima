# Proposta de Arquitetura e Aplicação de Padrões (Partes 8 e 9)

## Parte 8: Proposta de arquitetura

### Organização em camadas com MVC

Proposta: **monólito modular em camadas**, com MVC na camada de apresentação. Para uma pizzaria de bairro, microsserviços seriam custo sem benefício. O foco é separar responsabilidades dentro de um único sistema.

```
+---------------------------------------------------------+
|  APRESENTAÇÃO (View)                                    |
|  Templates: início, categoria, pizza, carrinho, checkout|
+---------------------------------------------------------+
|  CONTROLE (Controller)                                  |
|  CatalogoController | CarrinhoController |              |
|  PedidoController   | PainelController                  |
+---------------------------------------------------------+
|  APLICAÇÃO / DOMÍNIO (Service + Model)                  |
|  CatalogoService | CarrinhoService | PedidoService      |
|  RegraPizza | CalculadoraPreco | Produto, Sabor, Pedido |
+---------------------------------------------------------+
|  INFRAESTRUTURA                                         |
|  Repositórios (banco) | Notificador (WhatsApp/e-mail)   |
|  Armazenamento de imagens | Autenticação do painel      |
+---------------------------------------------------------+
```

Regra de dependência: cada camada só conhece a de baixo. A view não acessa o banco e o repositório não conhece HTML.

### Separação de responsabilidades

| Responsabilidade | Onde fica |
| :-- | :-- |
| Exibir cardápio e formulários | Views |
| Receber requisição, validar entrada, escolher a view | Controllers |
| Regras: máximo de 2 sabores, sabor exclusivo, preço (sabor + borda + adicionais) | `RegraPizza`, `CalculadoraPreco` (domínio) |
| Montar e finalizar pedido | `CarrinhoService`, `PedidoService` |
| Persistência | Repositórios |
| Avisar a loja de um novo pedido | `Notificador` |
| Cadastrar produtos, preços, esgotado | Módulo do painel, com autenticação própria |

### Componentes principais

| Componente | Função |
| :-- | :-- |
| **Catálogo** | Categorias, produtos, sabores, tamanhos, bordas, adicionais, esgotado e promoção |
| **Carrinho** | Itens da sessão, observações, subtotal |
| **Pedido** | Finalização, endereço, pagamento, taxa de entrega, status |
| **Loja** | Horário, status aberto/fechado, taxas |
| **Painel administrativo** | Gestão do catálogo e dos pedidos |
| **Notificação** | Envio do pedido à loja (WhatsApp, e-mail ou impressão) |

### Mudança principal nos dados

Trocar "sabor por tamanho" por **sabor com preço por tamanho**:

```
Sabor(id, nome, ingredientes, doce, exclusivo, esgotado)
Tamanho(id, nome, fatias, maxSabores)
PrecoSabor(saborId, tamanhoId, preco)
```

---

## Parte 9: Aplicação de padrões

### Factory

**Problema:** o carrinho recebe itens de tipos diferentes (pizza, sanduíche, bebida, esfirra), cada um com regras próprias de validação e preço. Sem Factory, o controlador acumula `if/else` por categoria.

**Aplicação:** uma `ItemPedidoFactory` cria o item certo a partir da categoria e dos dados do formulário.

```java
public interface ItemPedido {
    BigDecimal calcularPreco();
}

public class ItemPizza implements ItemPedido {
    private final List<Sabor> sabores;   // 1 a 2
    private final Tamanho tamanho;
    private final Borda borda;           // opcional
    private final List<Adicional> adicionais;

    public ItemPizza(List<Sabor> sabores, Tamanho tamanho, Borda borda, List<Adicional> adicionais) {
        if (!tamanho.aceitaSabores(sabores.size())) {
            throw new RegraViolada("Esse tamanho aceita no máximo " + tamanho.getMaxSabores() + " sabores");
        }
        if (sabores.size() > 1 && sabores.stream().anyMatch(Sabor::isExclusivo)) {
            throw new RegraViolada("Esse sabor não pode ser combinado");
        }
        this.sabores = sabores; this.tamanho = tamanho;
        this.borda = borda; this.adicionais = adicionais;
    }

    @Override
    public BigDecimal calcularPreco() { /* maior preço entre sabores + borda + adicionais */ return BigDecimal.ZERO; }
}

public class ItemPedidoFactory {
    public static ItemPedido criar(Categoria categoria, DadosItem dados) {
        switch (categoria.getTipo()) {
            case PIZZA:     return new ItemPizza(dados.sabores(), dados.tamanho(), dados.borda(), dados.adicionais());
            case SANDUICHE: return new ItemSanduiche(dados.produto(), dados.adicionais());
            case BEBIDA:    return new ItemBebida(dados.produto());
            default: throw new IllegalArgumentException("Categoria sem tipo de item");
        }
    }
}
```

**Ganho:** novo tipo de produto = nova classe e uma linha na fábrica. As regras ficam no domínio, não na tela.

### Singleton

**Problema:** várias telas precisam do mesmo estado global (loja aberta, horário, taxa padrão) e de uma única configuração de acesso ao banco.

**Aplicação:** `ConfiguracaoLoja` como instância única, carregada uma vez e consultada por todas as telas.

```java
public final class ConfiguracaoLoja {
    private static ConfiguracaoLoja instancia;
    private boolean aberta;
    private BigDecimal taxaEntrega;

    private ConfiguracaoLoja() { carregar(); }

    public static synchronized ConfiguracaoLoja getInstancia() {
        if (instancia == null) instancia = new ConfiguracaoLoja();
        return instancia;
    }

    public boolean estaAberta() { return aberta; }
    public synchronized void recarregar() { carregar(); }  // chamada pelo painel ao alterar
    private void carregar() { /* lê do banco */ }
}
```

**Ressalva importante:** Singleton cria estado global e dificulta testes. Aqui ele só se justifica para **configuração de leitura quase constante**. O painel deve chamar `recarregar()` para que a mudança de "aberto/fechado" valha para todos. Em um sistema com vários servidores, o cache deveria ser compartilhado (ex.: cache externo). **Não** usar Singleton para carrinho ou pedido, que são por cliente.

### MVC (resumo da aplicação)

- **Model:** `Produto`, `Sabor`, `Carrinho`, `Pedido`, mais serviços de domínio.
- **View:** templates das páginas (`/categoria-*`, `/carrinho`, `/finalizar`).
- **Controller:** `CatalogoController`, `CarrinhoController`, `PedidoController`, que traduzem a requisição em chamadas aos serviços e escolhem a view.
