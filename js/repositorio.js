// Camada de persistência: único ponto que conhece o localStorage.

let instanciaRepositorio = null;

// Padrão Singleton: existe um único repositório em toda a aplicação,
// então todo o código grava no mesmo lugar e com as mesmas chaves.
class RepositorioPedido {
  constructor() {
    if (instanciaRepositorio) {
      throw new Error("Use RepositorioPedido.getInstancia() em vez de new");
    }
  }

  static getInstancia() {
    if (!instanciaRepositorio) {
      instanciaRepositorio = new RepositorioPedido();
    }
    return instanciaRepositorio;
  }

  salvarTotal(total) {
    localStorage.setItem("total", total);
  }

  salvarUltimoPedido(totalFinal) {
    localStorage.setItem("ultimoPedido", totalFinal);
  }
}
