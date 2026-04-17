document.addEventListener("DOMContentLoaded", () => {

    const cards = document.querySelectorAll(
        ".card-pizza, .card-Bolo, .card-Pastel, .card-Brotinho"
    );

    const totalSpan = document.getElementById("total");
    const btnEnviar = document.getElementById("btnEnviar");

    // =========================
    // PREÇO DO PRODUTO
    // =========================
    function getPreco(card) {
        const spans = card.querySelectorAll("span");

        for (let s of spans) {
            if (s.classList.contains("qtd")) continue;

            const val = parseFloat(
                s.textContent.replace("R$", "").replace(",", ".").trim()
            );

            if (!isNaN(val) && val > 0) return val;
        }
        return 0;
    }

    // =========================
    // ATUALIZAR TOTAL
    // =========================
    function atualizarTotal() {
        let total = 0;

        cards.forEach(card => {
            const qtd = parseInt(card.querySelector(".qtd")?.textContent) || 0;
            const preco = getPreco(card);
            total += qtd * preco;
        });

        totalSpan.textContent = total.toFixed(2);
    }

    // =========================
    // MOSTRAR SABORES
    // =========================
    function mostrarSabores(card, show) {
        const extras = card.querySelector(".sabores-extra");
        if (extras) extras.style.display = show ? "block" : "none";
    }

    function getSabores(card) {
        return Array.from(
            card.querySelectorAll(".extra-sabor:checked")
        ).map(el => el.value.trim());
    }

    // =========================
    // CONTROLE DOS CARDS
    // =========================
    cards.forEach(card => {

        const btnMais = card.querySelector(".mais");
        const btnMenos = card.querySelector(".menos");
        const qtdSpan = card.querySelector(".qtd");
        const checkboxes = card.querySelectorAll(".extra-sabor");

        let qtd = 0;

        btnMais.addEventListener("click", () => {
            qtd++;
            qtdSpan.textContent = qtd;
            mostrarSabores(card, true);
            atualizarTotal();
        });

        btnMenos.addEventListener("click", () => {
            if (qtd > 0) qtd--;
            qtdSpan.textContent = qtd;

            if (qtd === 0) {
                mostrarSabores(card, false);
                checkboxes.forEach(cb => cb.checked = false);
            }

            atualizarTotal();
        });

        // LIMITE DE 3 SABORES
        checkboxes.forEach(cb => {
            cb.addEventListener("change", () => {
                const selecionados = card.querySelectorAll(".extra-sabor:checked");

                if (selecionados.length > 3) {
                    cb.checked = false;
                    alert("❌ Você só pode escolher até 3 sabores!");
                }
            });
        });
    });

    // =========================
    // STATUS DA LOJA (CORRIGIDO)
    // =========================
    function verificarStatus() {
        const agora = new Date();
        const hora = agora.getHours();
        const minuto = agora.getMinutes();
        const tempo = hora * 60 + minuto;
        const dia = agora.getDay();

        const status = document.getElementById("statusLoja");
        if (!status) return;

        let aberto = false;

        if ([0, 2, 6].includes(dia)) {
            aberto = tempo >= 17 * 60 + 30 && tempo <= 22 * 60 + 45;
        } else {
            aberto = tempo >= 18 * 60 && tempo <= 22 * 60 + 45;
        }

        status.textContent = aberto ? "🟢 ABERTO AGORA" : "🔴 FECHADO";

        // FORÇA VISUAL
        status.style.color = aberto ? "#00c853" : "#d50000";
        status.style.fontWeight = "bold";
    }

    verificarStatus();
    setInterval(verificarStatus, 60000);

    // =========================
    // WHATSAPP
    // =========================
    if (btnEnviar) {
        btnEnviar.addEventListener("click", () => {

            const nome = document.getElementById("nome")?.value.trim() || "";
            const endereco = document.getElementById("endereco")?.value.trim() || "";

            if (!nome) {
                alert("⚠️ Por favor, informe seu nome antes de enviar o pedido.");
                return;
            }

            const temItem = Array.from(cards).some(card => {
                const qtd = parseInt(card.querySelector(".qtd")?.textContent) || 0;
                return qtd > 0;
            });

            if (!temItem) {
                alert("🛒 Seu carrinho está vazio!");
                return;
            }

            let mensagem = `🍕 *NOVO PEDIDO*\n\n`;
            mensagem += `👤 Nome: ${nome}\n`;
            mensagem += `📍 Endereço: ${endereco}\n`;
            mensagem += `🛒 PEDIDO:\n`;

            cards.forEach(card => {
                const qtd = parseInt(card.querySelector(".qtd")?.textContent) || 0;

                if (qtd > 0) {
                    const nomeItem = card.querySelector("h3").textContent.trim();
                    const preco = getPreco(card);
                    const extras = getSabores(card);

                    mensagem += `\n🍽️ ${nomeItem}`;
                    mensagem += `\nQtd: ${qtd}`;

                    if (extras.length) {
                        mensagem += `\nSabores: ${extras.join(", ")}`;
                    }

                    mensagem += `\nPreço: R$ ${preco.toFixed(2)}\n`;
                }
            });

            mensagem += `\n💰 TOTAL: R$ ${totalSpan.textContent}`;

            const url = `https://wa.me/5571993656073?text=${encodeURIComponent(mensagem)}`;
            window.location.href = url;
        });
    }

    atualizarTotal();
});