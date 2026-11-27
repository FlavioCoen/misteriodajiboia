// Script compartilhado por evento1.html, evento2.html, evento3.html e evento4.html
function inicializarPaginaEvento(eventoNome) {
  const scriptURL = APP_CONFIG.SCRIPT_CADASTRO_EVENTO_URL;
  let configAtual = EVENTOS_PADRAO[eventoNome] || EVENTOS_PADRAO.Evento1;

  const cpfLogin = document.getElementById("cpfLogin");
  const btnBuscar = document.getElementById("btnBuscar");
  const btnCadastro = document.getElementById("btnCadastro");
  const msgErro = document.getElementById("msgErro");
  const formEvento = document.getElementById("formEvento");
  const mensagem = document.getElementById("mensagem");
  const btnSubmit = document.getElementById("btnSubmit");
  const btnNovaInscricao = document.getElementById("btnNovaInscricao");
  const areaParticipacao = document.getElementById("areaParticipacao");
  const eventoIndisponivelBox = document.getElementById("eventoIndisponivelBox");

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val || "";
  }

  function formatarValorReais(valor) {
    const txt = (valor || "").toString().trim();
    if (!txt) return "";
    return /^r\$/i.test(txt) ? txt : `R$ ${txt}`;
  }

  function getPaginaAtual() {
    return (configAtual && configAtual.pagina) || `${eventoNome.toLowerCase()}.html`;
  }

  function irParaCadastro(cpfDigitado) {
    const retorno = encodeURIComponent(getPaginaAtual());
    const cpfLimpo = (cpfDigitado || "").replace(/\D/g, "");
    const cpfParam = cpfLimpo ? `&cpf=${encodeURIComponent(formatarCpfInput(cpfLimpo))}` : "";
    window.location.href = `cadastro.html?retorno=${retorno}${cpfParam}`;
  }

  function aplicarDadosEvento(cfg) {
    configAtual = cfg;
    const valorFormatado = formatarValorReais(cfg.valor);

    setText("eventoTitulo", cfg.titulo);
    setText("eventoDescricaoTopo", cfg.descricao);
    setText("eventoData", cfg.data || "A definir");
    setText("eventoChegada", cfg.horaChegada);
    setText("eventoInicio", cfg.horaInicio);
    setText("eventoTempo", cfg.tempoRitual);
    setText("eventoAvisoEncontro", cfg.avisoEncontro || "É necessário fazer a última refeição três horas antes do início do ritual.");
    setText("eventoValor", valorFormatado || "A definir");
    setText("eventoPix", cfg.pix);
    setText("eventoFavorecido", cfg.favorecido);
    setText("eventoObservacaoPix", cfg.observacaoPix || "(Enviar comprovante)");
    setText("eventoLocal", cfg.local);

    const lblJa = document.getElementById("labelJaConsagrei");
    if (lblJa) {
      lblJa.textContent = valorFormatado
        ? `Já consagrei a medicina da Ayahuasca (${valorFormatado})`
        : "Já consagrei a medicina da Ayahuasca";
    }

    const lblPrim = document.getElementById("labelPrimeiraVez");
    if (lblPrim) {
      lblPrim.textContent = valorFormatado
        ? `Minha primeira vez consagrando (${valorFormatado})`
        : "Minha primeira vez consagrando";
    }

    const ativo = cfg.ativo !== false;
    if (areaParticipacao) areaParticipacao.classList.toggle("hidden", !ativo);
    if (eventoIndisponivelBox) eventoIndisponivelBox.classList.toggle("hidden", ativo);
  }

  aplicarDadosEvento(configAtual);
  carregarEventosMesclados().then(mapa => {
    if (mapa && mapa[eventoNome]) aplicarDadosEvento(mapa[eventoNome]);
  });

  cpfLogin.addEventListener("input", (e) => {
    e.target.value = formatarCpfInput(e.target.value);
  });

  btnCadastro.addEventListener("click", () => {
    irParaCadastro(cpfLogin.value);
  });

  async function buscarCadastroPorCpf(ehAutoRetorno = false, tentativa = 1) {
    msgErro.classList.add("hidden");
    const cpf = cpfLogin.value.replace(/\D/g, "");

    if (!cpf || cpf.length !== 11) {
      msgErro.textContent = "Digite um CPF válido com 11 dígitos.";
      msgErro.classList.remove("hidden");
      cpfLogin.focus();
      return;
    }

    btnBuscar.disabled = true;
    btnBuscar.classList.add("btn-loading");

    try {
      const resp = await fetch(scriptURL);
      const responseText = await resp.text();
      let data;

      try {
        data = JSON.parse(responseText);
      } catch (_) {
        if (responseText === "DUPLICADO") {
          msgErro.textContent = "CPF já cadastrado! Tente buscar novamente.";
          msgErro.classList.remove("hidden");
          return;
        }
        throw new Error("Resposta em formato não reconhecido.");
      }

      if (!Array.isArray(data)) {
        throw new Error("Formato de dados inválido.");
      }

      const usuario = data.find(user => {
        if (!user.CPF) return false;
        return user.CPF.toString().replace(/\D/g, "") === cpf;
      });

      if (usuario) {
        document.getElementById("nome").value = usuario.NomeCompleto || usuario.nome || "";
        document.getElementById("cpf").value = usuario.CPF || usuario.cpf || "";
        document.getElementById("rg").value = usuario.RG || usuario.rg || "";
        document.getElementById("telefone").value = usuario.Telefone || usuario.telefone || usuario.whatsapp || "";

        document.getElementById("login").classList.add("hidden");
        formEvento.classList.remove("hidden");
        formEvento.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (ehAutoRetorno && tentativa < 2) {
        await new Promise(r => setTimeout(r, 1500));
        return await buscarCadastroPorCpf(true, tentativa + 1);
      } else {
        msgErro.innerHTML = `
          <div><strong>CPF ainda não cadastrado!</strong></div>
          <div style="font-size:0.9rem;margin:6px 0 10px;">
            Faça sua ficha rápida uma única vez e você voltará automaticamente para confirmar sua vaga.
          </div>
          <button type="button" id="btnCadastrarAgoraErro" class="btn btn-success">
            <i class="fas fa-user-plus"></i> Fazer 1º Cadastro com este CPF →
          </button>
        `;
        msgErro.classList.remove("hidden");
        document.getElementById("btnCadastrarAgoraErro").addEventListener("click", () => {
          irParaCadastro(cpfLogin.value);
        });
      }
    } catch (err) {
      msgErro.textContent = "❌ Erro ao buscar: " + err.message;
      msgErro.classList.remove("hidden");
    } finally {
      btnBuscar.disabled = false;
      btnBuscar.classList.remove("btn-loading");
    }
  }

  btnBuscar.addEventListener("click", () => buscarCadastroPorCpf(false, 1));

  formEvento.addEventListener("submit", async (e) => {
    e.preventDefault();
    mensagem.classList.add("hidden");

    const termo = document.getElementById("termoCiencia");
    const listaChk = document.getElementById("cienteListaEspera");
    const consagracao = document.querySelector('input[name="JaConsagrei"]:checked');

    if (!termo.checked || !listaChk || !listaChk.checked || !consagracao) {
      mensagem.textContent = "⚠️ Marque todas as declarações e selecione sua condição de consagração antes de enviar.";
      mensagem.className = "mensagem erro";
      mensagem.classList.remove("hidden");
      return;
    }

    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';

    const formData = new FormData();
    formData.append("acao", "evento");
    formData.append("evento", eventoNome);
    formData.append("sheetName", eventoNome);
    formData.append("NomeCompleto", document.getElementById("nome").value || "");
    formData.append("CPF", document.getElementById("cpf").value || "");
    formData.append("RG", document.getElementById("rg").value || "");
    formData.append("Telefone", document.getElementById("telefone").value || "");
    formData.append("Status", termo.checked ? termo.value : "");

    formData.append("CienteListaEspera", listaChk.checked ? listaChk.value : "Não");
    formData.append("JaConsagrei", consagracao.value);
    formData.append("PrimeiraVez", consagracao.value === "Sim" ? "Não" : "Sim");

    try {
      const resp = await fetch(scriptURL, { method: "POST", body: formData });
      const txt = await resp.text();

      if (txt && txt.toLowerCase().includes("lista de espera")) {
        mensagem.textContent = "🎯 INSCRIÇÕES ESGOTADAS — VOCÊ ENTROU NA LISTA DE ESPERA!";
      } else {
        const valorMsg = formatarValorReais(configAtual.valor) || "R$ 60,00";
        mensagem.textContent =
          `✅ TUDO CERTO! SUA INSCRIÇÃO NA CERIMÔNIA FOI CONFIRMADA!\n\n` +
          `Realize a contribuição de ${valorMsg} antecipado (Pix: ${configAtual.pix || ""}) para garantir sua vaga e não esqueça de encaminhar o comprovante.`;
      }

      mensagem.className = "mensagem sucesso";
      mensagem.classList.remove("hidden");
      btnSubmit.innerHTML = '<i class="fas fa-check"></i> Inscrição Confirmada!';
      btnNovaInscricao.classList.remove("hidden");
    } catch (err) {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = '<i class="fas fa-paper-plane"></i> Confirmar Inscrição';
      mensagem.textContent = "❌ Erro ao enviar: " + err.message;
      mensagem.className = "mensagem erro";
      mensagem.classList.remove("hidden");
    }
  });

  btnNovaInscricao.addEventListener("click", () => {
    cpfLogin.value = "";
    formEvento.classList.add("hidden");
    btnNovaInscricao.classList.add("hidden");
    document.getElementById("login").classList.remove("hidden");
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = '<i class="fas fa-paper-plane"></i> Confirmar Inscrição';
    mensagem.classList.add("hidden");
    msgErro.classList.add("hidden");
    cpfLogin.focus();
  });

  window.addEventListener("load", () => {
    const params = new URLSearchParams(window.location.search);
    const cpfUrl = (params.get("cpf") || "").replace(/\D/g, "");
    const auto = params.get("auto") === "1";

    if (cpfUrl.length === 11 && cpfLogin) {
      cpfLogin.value = formatarCpfInput(cpfUrl);
      if (configAtual.ativo !== false) {
        buscarCadastroPorCpf(auto, 1);
      }
      return;
    }

    if (cpfLogin && configAtual.ativo !== false) cpfLogin.focus();
  });
}
