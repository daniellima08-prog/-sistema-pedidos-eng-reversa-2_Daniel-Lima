// Camada de domínio: pedido e regras de cobrança.

class ItemPedido {
  constructor(produto, quantidade) {
    this.produto = produto;
    this.quantidade = quantidade;
  }

  get subtotal() {
    return this.produto.calcularSubtotal(this.quantidade);
  }
}

class Pedido {
  constructor() {
    this.itens = [];
  }

  adicionar(produto, quantidade) {
    this.itens.push(new ItemPedido(produto, quantidade));
  }

  removerUltimo() {
    this.itens.pop();
  }

  limpar() {
    this.itens = [];
  }

  estaVazio() {
    return this.itens.length === 0;
  }

  // Única fonte do cálculo do total (antes existiam duas versões).
  calcularTotal() {
    return this.itens.reduce((soma, item) => soma + item.subtotal, 0);
  }
}

// Regras de negócio com nome, em vez de números mágicos dentro de finalizar().
const REGRAS_COBRANCA = {
  taxaServico: 0.05,
  // Da maior faixa para a menor: vale a primeira em que o total ultrapassa o limite.
  faixasDesconto: [
    { acima: 100, percentual: 0.2 },
    { acima: 50, percentual: 0.1 }
  ]
};

class CalculadoraDeCobranca {
  calcular(total) {
    const faixa = REGRAS_COBRANCA.faixasDesconto.find((f) => total > f.acima);
    const desconto = faixa ? total * faixa.percentual : 0;
    const taxa = total * REGRAS_COBRANCA.taxaServico;

    return { total, desconto, taxa, totalFinal: total - desconto + taxa };
  }
}
