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

// Cada tipo de produto conhece o próprio nome e preço.
class Pastel extends Produto {
  constructor() {
    super("pastel", "Pastel", 5);
  }
}

class Caldo extends Produto {
  constructor() {
    super("caldo", "Caldo", 7);
  }
}

class Refrigerante extends Produto {
  constructor() {
    super("refrigerante", "Refrigerante", 4);
  }
}

class Suco extends Produto {
  constructor() {
    super("suco", "Suco", 6);
  }
}

const CRIADORES_PRODUTO = {
  pastel: () => new Pastel(),
  caldo: () => new Caldo(),
  refrigerante: () => new Refrigerante(),
  suco: () => new Suco()
};

// Padrão Factory: quem precisa de um produto pede pelo tipo e não conhece as classes concretas.
// Para criar um novo produto basta uma classe e uma linha em CRIADORES_PRODUTO.
class ProdutoFactory {
  static criar(tipo) {
    const criador = CRIADORES_PRODUTO[tipo];

    if (!criador) {
      throw new Error("Tipo de produto desconhecido: " + tipo);
    }

    return criador();
  }

  static tipos() {
    return Object.keys(CRIADORES_PRODUTO);
  }
}
