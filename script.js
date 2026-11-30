const SUPABASE_URL = "https://buvlwwbdylfkhfeccgth.supabase.co";
const SUPABASE_KEY = "sb_publishable_iPtaKnJ2W_WZuNV9BrkR5A_TCyhCgK3";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const $ = (id) => document.getElementById(id);

/* MENU MOBILE */
const menuButton = $("menuButton");
const navMenu = $("navMenu");

if (menuButton && navMenu) {
  menuButton.addEventListener("click", () => {
    navMenu.classList.toggle("active");
    menuButton.classList.toggle("active");
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("active");
      menuButton.classList.remove("active");
    });
  });
}

/* FAQ */
document.querySelectorAll(".faq-question").forEach((button) => {
  button.addEventListener("click", () => {
    const item = button.closest(".faq-item");
    if (!item) return;

    item.classList.toggle("active");

    const answer = item.querySelector(".faq-answer");
    if (answer) {
      answer.style.maxHeight = item.classList.contains("active")
        ? answer.scrollHeight + "px"
        : "0px";
    }
  });
});

/* BOTÕES DOS PLANOS */
document.querySelectorAll("[data-plan]").forEach((button) => {
  button.addEventListener("click", () => {
    const plan = button.dataset.plan;
    const investment = button.dataset.value;

    const planField = $("tipo");
    const investmentField = $("investimento");

    if (planField) planField.value = plan || "";
    if (investmentField) investmentField.value = investment || "";

    const quoteSection = $("orcamento");
    if (quoteSection) {
      quoteSection.scrollIntoView({ behavior: "smooth" });
    }
  });
});

/* PORTFÓLIO */
async function carregarPortfolio() {
  const container = $("portfolioGrid");
  if (!container) return;

  container.innerHTML = "<p>Carregando projetos...</p>";

  const { data, error } = await supabaseClient
    .from("portfolio")
    .select("id,title,description,image_url,project_url")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(9);

  if (error) {
    console.error("Erro ao carregar portfólio:", error);
    container.innerHTML = "<p>Não foi possível carregar os projetos.</p>";
    return;
  }

  if (!data || data.length === 0) {
    container.innerHTML = "<p>Em breve, novos projetos por aqui.</p>";
    return;
  }

  container.innerHTML = data.map((project) => `
    <article class="portfolio-card">
      <img
        src="${project.image_url || ""}"
        alt="${project.title || "Projeto WEBSPIDER"}"
        loading="lazy"
      >
      <div class="portfolio-info">
        <h3>${project.title || "Projeto"}</h3>
        <p>${project.description || ""}</p>
        ${
          project.project_url
            ? `<a href="${project.project_url}" target="_blank" rel="noopener noreferrer">Ver projeto</a>`
            : ""
        }
      </div>
    </article>
  `).join("");
}

/* FORMULÁRIO DE ORÇAMENTO */
const quoteForm = $("quoteForm");

if (quoteForm) {
  quoteForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = quoteForm.querySelector('[type="submit"]');
    const message = $("formMessage");

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Enviando...";
    }

    if (message) message.textContent = "";

    const formData = new FormData(quoteForm);

    const nome = String(formData.get("nome") || "").trim();
    const sobrenome = String(formData.get("sobrenome") || "").trim();
    const telefone = String(formData.get("telefone") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const tipo = String(formData.get("tipo") || "").trim();
    let ideia = String(formData.get("ideia") || "").trim();
    const recursos = formData.getAll("recursos").join(", ");
    const investimentoSelecionado = String(
      formData.get("investimento") || ""
    ).trim();
    const prazo = String(formData.get("prazo") || "").trim();

    const investimento =
      investimentoSelecionado === "Valor a combinar"
        ? null
        : Number(investimentoSelecionado.replace(/[^\d]/g, ""));

    if (investimentoSelecionado === "Valor a combinar") {
      ideia = "[Investimento: Valor a combinar]\n\n" + ideia;
    }

    if (!nome || !telefone || !email || !tipo || !ideia) {
      if (message) {
        message.textContent = "Preencha os campos obrigatórios.";
      }

      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Solicitar orçamento";
      }
      return;
    }

    const { error } = await supabaseClient
      .from("orders")
      .insert([{
        nome,
        sobrenome,
        telefone,
        email,
        tipo,
        ideia,
        recursos,
        investimento,
        prazo,
        status: "Pendente"
      }]);

    if (error) {
      console.error("Erro ao enviar orçamento:", error);

      if (message) {
        message.textContent =
          "Não foi possível enviar. Tente novamente.";
      }

      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Solicitar orçamento";
      }
      return;
    }

    if (message) {
      message.textContent =
        "Solicitação enviada com sucesso! Entraremos em contato.";
    }

    quoteForm.reset();

    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Solicitar orçamento";
    }
  });
}

/* BOTÃO VOLTAR AO TOPO */
const backToTop = $("backToTop");

if (backToTop) {
  window.addEventListener("scroll", () => {
    backToTop.classList.toggle("visible", window.scrollY > 400);
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

/* INICIALIZAÇÃO */
carregarPortfolio();
<script src="script.js"></script>
</body>
</html>
