// Camada de domínio: produtos do cardápio.

class Produto {
  constructor(id, nome, preco) {
    this.id = id;
    this.nome = nome;
    this.preco = preco;
  }

  calcularSubtotal(quantidade) {
    return this.preco * quantidade;
  }
}

// Cardápio: os preços ficam aqui, em um só lugar, e não mais espalhados em ifs.
const CATALOGO = {
  pastel: new Produto("pastel", "Pastel", 5),
  caldo: new Produto("caldo", "Caldo", 7),
  refrigerante: new Produto("refrigerante", "Refrigerante", 4),
  suco: new Produto("suco", "Suco", 6)
};
