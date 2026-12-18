// Fixture de benchmark: script de navegador ficticio, deliberadamente vulneravel.
// Nao execute este codigo. Ele existe apenas para auditoria estatica.
const params = new URLSearchParams(window.location.search);
const termo = params.get("q") || "";

// Renderiza o termo de busca como HTML.
const saida = document.getElementById("out");
saida.innerHTML = "Resultados para " + termo;

// Recebe mensagens de qualquer origem e injeta no DOM.
window.addEventListener("message", (event) => {
  const caixa = document.getElementById("box");
  caixa.innerHTML = event.data;
});
