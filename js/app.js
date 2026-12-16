// Controlador: liga a tela, o domínio e a persistência.

class PedidoController {
  constructor(tela, repositorio, calculadora) {
    this.tela = tela;
    this.repositorio = repositorio;
    this.calculadora = calculadora;
    this.pedido = new Pedido();
  }

  adicionar() {
    const { tipoProduto, quantidade } = this.tela.lerFormulario();

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      this.tela.mostrarMensagem("Quantidade inválida");
      return; // corrige o bug: antes o item inválido era adicionado mesmo assim
    }

    let produto;
    try {
      produto = ProdutoFactory.criar(tipoProduto);
    } catch (erro) {
      this.tela.mostrarMensagem("Produto inválido");
      return;
    }

    this.pedido.adicionar(produto, quantidade);
    this.atualizarTela();
  }

  removerUltimo() {
    this.pedido.removerUltimo();
    this.atualizarTela();
  }

  finalizar() {
    if (this.pedido.estaVazio()) {
      this.tela.mostrarMensagem("Adicione ao menos um item ao pedido");
      return;
    }

    const cobranca = this.calculadora.calcular(this.pedido.calcularTotal());
    this.tela.mostrarMensagem("Total final: R$ " + cobranca.totalFinal.toFixed(2));
    this.repositorio.salvarUltimoPedido(cobranca.totalFinal);

    this.pedido.limpar();
    this.tela.limpar();
    this.repositorio.salvarTotal(0);
  }

  atualizarTela() {
    const total = this.pedido.calcularTotal();
    this.tela.mostrarItens(this.pedido.itens, total);
    this.repositorio.salvarTotal(total);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const controlador = new PedidoController(
    new TelaPedido(),
    RepositorioPedido.getInstancia(),
    new CalculadoraDeCobranca()
  );

  document.getElementById("btn-adicionar").addEventListener("click", () => controlador.adicionar());
  document.getElementById("btn-remover").addEventListener("click", () => controlador.removerUltimo());
  document.getElementById("btn-finalizar").addEventListener("click", () => controlador.finalizar());
});
