// Camada de apresentação: único ponto que conhece o DOM.

class TelaPedido {
  lerFormulario() {
    return {
      tipoProduto: document.getElementById("produto").value,
      quantidade: Number(document.getElementById("qtd").value)
    };
  }

  mostrarItens(itens, total) {
    const lista = document.getElementById("lista");
    lista.innerHTML = "";

    itens.forEach((item) => {
      const li = document.createElement("li");
      // textContent evita injetar HTML a partir de dados.
      li.textContent =
        item.produto.nome + " | Qtd: " + item.quantidade + " | R$ " + item.subtotal.toFixed(2);
      lista.appendChild(li);
    });

    document.getElementById("total").textContent = total.toFixed(2);
  }

  limpar() {
    this.mostrarItens([], 0);
    document.getElementById("qtd").value = "";
  }

  mostrarMensagem(texto) {
    alert(texto);
  }
}
