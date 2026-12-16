// Camada de persistência: único ponto que conhece o localStorage.

class RepositorioPedido {
  salvarTotal(total) {
    localStorage.setItem("total", total);
  }

  salvarUltimoPedido(totalFinal) {
    localStorage.setItem("ultimoPedido", totalFinal);
  }
}
