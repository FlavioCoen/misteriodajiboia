// Script compartilhado por evento1.html, evento2.html, evento3.html e evento4.html
function inicializarPaginaEvento(eventoNome) {
  const scriptURL = APP_CONFIG.SCRIPT_CADASTRO_EVENTO_URL;
  let configAtual = EVENTOS_PADRAO[eventoNome] || EVENTOS_PADRAO.Evento1;

  const cpfLogin = document.getElementById("cpfLogin");
  const btnBuscar = document.getElementById("btnBuscar");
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

  function setRichText(id, val) {
    const el = document.getElementById(id);
    if (el) renderizarDescricao(el, val);
  }

  function limparEstiloMsg(el) {
    if (!el) return;
    el.style.background = "";
    el.style.color = "";
    el.style.borderColor = "";
  }

  function preencherDadosUsuario(usuario) {
    const cpfNorm = normalizarCpfArmazenado(usuario.CPF || usuario.cpf || "");
    document.getElementById("nome").value = usuario.NomeCompleto || usuario.nome || "";
    document.getElementById("cpf").value = cpfNorm.length === 11
      ? formatarCpfInput(cpfNorm)
      : String(usuario.CPF || usuario.cpf || "").trim();
    document.getElementById("rg").value = usuario.RG || usuario.rg || "";
    document.getElementById("telefone").value = usuario.Telefone || usuario.telefone || usuario.whatsapp || "";
  }

  function irParaCadastro(cpfDigitado) {
    const cpfLimpo = (cpfDigitado || "").replace(/\D/g, "");
    const cpfParam = cpfLimpo ? `&cpf=${encodeURIComponent(formatarCpfInput(cpfLimpo))}` : "";
    window.location.href = `cadastro.html?evento=${encodeURIComponent(eventoNome)}${cpfParam}`;
  }

  function aplicarDadosEvento(cfg) {
    configAtual = cfg;
    const valorFormatado = formatarValorReais(cfg.valor);

    setText("eventoTitulo", cfg.titulo);
    setRichText("eventoDescricaoTopo", cfg.descricao);
    setText("eventoData", cfg.data || "A definir");
    setText("eventoChegada", cfg.horaChegada);
    setText("eventoInicio", cfg.horaInicio);
    setText("eventoTempo", cfg.tempoRitual);
    setText("eventoAvisoEncontro", cfg.avisoEncontro || "É necessário fazer a última refeição três horas antes do início do ritual.");
    setText("eventoValor", valorFormatado || "A definir");
    setText("eventoPix", cfg.pix);
    setText("eventoFavorecido", cfg.favorecido);
    setText("eventoObservacaoPix", cfg.observacaoPix || "");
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

  function mostrarPaginaPronta() {
    const carregando = document.getElementById("carregandoEvento");
    const loginDiv = document.getElementById("login");
    if (carregando) carregando.classList.add("hidden");
    if (loginDiv) loginDiv.classList.remove("hidden");
  }

  function processarEntradaInicial() {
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
  }

  carregarEventosMesclados()
    .then(mapa => {
      if (mapa && mapa[eventoNome]) {
        aplicarDadosEvento(mapa[eventoNome]);
      } else {
        aplicarDadosEvento(configAtual);
      }
    })
    .catch(() => {
      aplicarDadosEvento(configAtual);
    })
    .finally(() => {
      mostrarPaginaPronta();
      processarEntradaInicial();
    });

  cpfLogin.addEventListener("input", (e) => {
    e.target.value = formatarCpfInput(e.target.value);
    const digits = e.target.value.replace(/\D/g, "");
    limparEstiloMsg(msgErro);
    if (digits.length === 11 && !validarCpfMatematico(digits)) {
      msgErro.textContent = "❌ CPF inválido. Verifique os números digitados.";
      msgErro.className = "mensagem erro";
      msgErro.classList.remove("hidden");
    } else {
      msgErro.classList.add("hidden");
    }
  });

  cpfLogin.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!btnBuscar.disabled) {
        buscarCadastroPorCpf(false, 1);
      }
    }
  });

  async function verificarJaInscritoNoEvento(cpfLimpo) {
    return verificarInscricaoEventoPorCpf(eventoNome, cpfLimpo);
  }

  function mostrarAvisoJaInscrito(el, statusAtual) {
    el.innerHTML =
      `<div><strong>⚠️ Você já realizou sua inscrição neste ritual!</strong></div>` +
      `<div style="margin-top:6px;">Seu status atual é: <strong>${escapeHtml(statusAtual || "Confirmado")}</strong>.</div>` +
      `<div style="margin-top:6px;font-size:0.9rem;">Não é necessário se inscrever novamente. Caso precise cancelar ou tirar dúvidas, entre em contato pelo WhatsApp.</div>`;
    el.className = "mensagem erro";
    el.style.background = "#FEF3C7";
    el.style.color = "#92400E";
    el.style.borderColor = "#F59E0B";
    el.classList.remove("hidden");
  }

  async function buscarCadastroPorCpf(ehAutoRetorno = false, tentativa = 1) {
    if (tentativa === 1 && btnBuscar.disabled) return false;
    msgErro.classList.add("hidden");
    limparEstiloMsg(msgErro);
    const cpf = cpfLogin.value.replace(/\D/g, "");

    if (!cpf || cpf.length !== 11) {
      msgErro.textContent = "Digite um CPF válido com 11 dígitos.";
      msgErro.className = "mensagem erro";
      msgErro.classList.remove("hidden");
      cpfLogin.focus();
      return false;
    }

    if (!validarCpfMatematico(cpf)) {
      msgErro.textContent = "❌ CPF inválido. Verifique os números digitados.";
      msgErro.className = "mensagem erro";
      msgErro.classList.remove("hidden");
      cpfLogin.focus();
      return false;
    }

    btnBuscar.disabled = true;
    btnBuscar.classList.add("btn-loading");
    let redirecionando = false;

    try {
      const [resp, checkEv] = await Promise.all([
        fetch(scriptURL),
        verificarJaInscritoNoEvento(cpf)
      ]);

      if (checkEv.jaInscrito) {
        mostrarAvisoJaInscrito(msgErro, checkEv.status);
        return false;
      }

      const responseText = await resp.text();
      if (!resp.ok) {
        throw new Error(`Erro HTTP ${resp.status} ao consultar cadastro.`);
      }
      let data;

      try {
        data = JSON.parse(responseText);
      } catch (_) {
        if (responseText === "DUPLICADO") {
          msgErro.textContent = "CPF já cadastrado! Tente novamente.";
          msgErro.className = "mensagem erro";
          msgErro.classList.remove("hidden");
          return false;
        }
        throw new Error("Resposta em formato não reconhecido.");
      }

      if (!Array.isArray(data)) {
        throw new Error("Formato de dados inválido.");
      }

      const usuario = data.find(user => {
        const userCpf = normalizarCpfArmazenado(user.CPF || user.cpf || "");
        return userCpf === cpf;
      });

      if (usuario) {
        preencherDadosUsuario(usuario);

        document.getElementById("login").classList.add("hidden");
        formEvento.classList.remove("hidden");
        formEvento.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (ehAutoRetorno && tentativa < 2) {
        await new Promise(r => setTimeout(r, 1500));
        redirecionando = await buscarCadastroPorCpf(true, tentativa + 1);
        return redirecionando;
      } else {
        // Primeiro acesso: leva direto para a ficha de cadastro já vinculada a este evento
        redirecionando = true;
        msgErro.textContent = "Primeiro acesso identificado! Abrindo sua ficha de cadastro...";
        msgErro.className = "mensagem sucesso";
        msgErro.classList.remove("hidden");
        setTimeout(() => irParaCadastro(cpfLogin.value), 700);
      }
      return redirecionando;
    } catch (err) {
      msgErro.textContent = "❌ Erro ao buscar: " + err.message;
      msgErro.className = "mensagem erro";
      msgErro.classList.remove("hidden");
      return false;
    } finally {
      if (!redirecionando) {
        btnBuscar.disabled = false;
        btnBuscar.classList.remove("btn-loading");
      }
    }
  }

  btnBuscar.addEventListener("click", () => buscarCadastroPorCpf(false, 1));

  formEvento.addEventListener("submit", async (e) => {
    e.preventDefault();
    mensagem.classList.add("hidden");
    limparEstiloMsg(mensagem);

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
    btnSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando...';

    const cpfLimpoSubmit = normalizarCpfArmazenado(document.getElementById("cpf").value || "");
    const checkDuplicadoEv = await verificarJaInscritoNoEvento(cpfLimpoSubmit);
    if (checkDuplicadoEv.jaInscrito) {
      mostrarAvisoJaInscrito(mensagem, checkDuplicadoEv.status);
      btnSubmit.innerHTML = '<i class="fas fa-ban"></i> Já inscrito neste ritual';
      btnNovaInscricao.innerHTML = '<i class="fas fa-arrow-left"></i> Consultar outro CPF / Voltar';
      btnNovaInscricao.classList.remove("hidden");
      btnNovaInscricao.disabled = false;
      return;
    }

    btnSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';

    const params = new URLSearchParams();
    params.append("acao", "evento");
    params.append("evento", eventoNome);
    params.append("sheetName", eventoNome);
    params.append("NomeCompleto", document.getElementById("nome").value || "");
    params.append("CPF", document.getElementById("cpf").value || "");
    params.append("RG", document.getElementById("rg").value || "");
    params.append("Telefone", document.getElementById("telefone").value || "");
    params.append("Status", termo.checked ? termo.value : "");

    params.append("CienteListaEspera", listaChk.checked ? listaChk.value : "Não");
    params.append("JaConsagrei", consagracao.value);
    params.append("PrimeiraVez", consagracao.value === "Sim" ? "Não" : "Sim");

    function exibirResultadoInscricao(ehEspera, statusTexto) {
      if (ehEspera) {
        mensagem.innerHTML = [
          `<div style="font-size:1.15rem;font-weight:700;margin-bottom:10px;">🎯 Inscrição registrada na Lista de Espera!</div>`,
          `<p style="margin-bottom:8px;"><strong>Status:</strong> ${escapeHtml(statusTexto || "Lista de Espera")}</p>`,
          `<p style="margin-bottom:10px;">As vagas para <strong>${escapeHtml(configAtual.titulo || eventoNome)}</strong> estão preenchidas no momento.</p>`,
          `<p style="margin-bottom:14px;">Agradecemos muito pelo seu interesse e confiança! Caso haja desistência, avisaremos você pelo WhatsApp com antecedência. 🙏</p>`,
          `<a href="evento.html" class="btn btn-primary" style="text-decoration:none;margin-top:8px;"><i class="fas fa-arrow-left"></i> Voltar para a Página de Eventos</a>`
        ].join("");
      } else {
        const valorMsg = formatarValorReais(configAtual.valor, "A definir");
        const pixTxt = (configAtual.pix || "").trim();
        const favTxt = (configAtual.favorecido || "").trim();
        const obsPixTxt = (configAtual.observacaoPix || "").trim();
        const dadosPagamento = [
          `<strong>Contribuição:</strong> ${escapeHtml(valorMsg)}`,
          pixTxt ? `<br><strong>Pix:</strong> ${escapeHtml(pixTxt)}${obsPixTxt ? " " + escapeHtml(obsPixTxt) : ""}` : (obsPixTxt ? `<br>${escapeHtml(obsPixTxt)}` : ""),
          favTxt ? `<br><strong>Favorecido:</strong> ${escapeHtml(favTxt)}` : ""
        ].join("");

        mensagem.innerHTML = [
          `<div style="font-size:1.15rem;font-weight:700;margin-bottom:10px;">✅ Cadastro de participação realizado com sucesso!</div>`,
          `<p style="margin-bottom:8px;"><strong>Status:</strong> ${escapeHtml(statusTexto || "Confirmado")}</p>`,
          `<p style="margin-bottom:10px;">Sua inscrição em <strong>${escapeHtml(configAtual.titulo || eventoNome)}</strong> foi concluída.</p>`,
          `<p style="margin-bottom:10px;">${dadosPagamento}</p>`,
          pixTxt ? `<div style="margin-bottom:10px;"><button type="button" id="btnCopiarPixResultado" class="btn btn-outline" style="width:auto;padding:8px 14px;font-size:0.9rem;"><i class="fas fa-copy"></i> Copiar chave Pix</button></div>` : "",
          `<p style="margin-bottom:14px;">🙏 Gratidão pela confiança e por caminhar conosco! Esperamos você com alegria.</p>`,
          `<a href="evento.html" class="btn btn-primary" style="text-decoration:none;margin-top:8px;"><i class="fas fa-arrow-left"></i> Voltar para a Página de Eventos</a>`
        ].join("");

        const btnCopiar = document.getElementById("btnCopiarPixResultado");
        if (btnCopiar && pixTxt) {
          btnCopiar.addEventListener("click", () => copiarTextoComFeedback(pixTxt, btnCopiar));
        }
      }

      mensagem.className = "mensagem sucesso";
      mensagem.classList.remove("hidden");
      btnSubmit.classList.add("hidden");
      btnNovaInscricao.innerHTML = '<i class="fas fa-redo"></i> Realizar Nova Inscrição';
      btnNovaInscricao.classList.remove("hidden");
      btnNovaInscricao.disabled = false;
      mensagem.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    let erroExplicitoServidor = false;
    try {
      const resp = await fetch(scriptURL, { method: "POST", body: params });
      const txt = await resp.text();
      const resultado = interpretarRespostaPost(resp, txt);
      if (!resultado.ok) {
        erroExplicitoServidor = true;
        throw new Error(resultado.error || "Erro retornado pelo servidor.");
      }
      const ehEspera = isRespostaListaEspera(resultado.text, resultado.json);
      exibirResultadoInscricao(ehEspera, ehEspera ? "Lista de Espera" : "Confirmado");
    } catch (err) {
      if (!erroExplicitoServidor) {
        // O Apps Script pode retornar erro de leitura no redirect 302 mesmo após salvar na planilha
        await new Promise(r => setTimeout(r, 600));
        const checkPosErro = await verificarJaInscritoNoEvento(cpfLimpoSubmit);
        if (checkPosErro.jaInscrito) {
          const st = checkPosErro.status || "Confirmado";
          const ehEspera = isRespostaListaEspera(st);
          exibirResultadoInscricao(ehEspera, st);
          return;
        }
      }

      btnSubmit.classList.remove("hidden");
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = '<i class="fas fa-paper-plane"></i> Confirmar Inscrição';
      mensagem.textContent = "❌ Erro ao enviar: " + err.message;
      mensagem.className = "mensagem erro";
      mensagem.classList.remove("hidden");
    }
  });

  btnNovaInscricao.addEventListener("click", () => {
    cpfLogin.value = "";
    formEvento.reset();
    ["nome", "cpf", "rg", "telefone"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    formEvento.classList.add("hidden");
    btnNovaInscricao.classList.add("hidden");
    document.getElementById("login").classList.remove("hidden");
    btnBuscar.disabled = false;
    btnBuscar.classList.remove("btn-loading");
    btnSubmit.classList.remove("hidden");
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = '<i class="fas fa-paper-plane"></i> Confirmar Inscrição';
    mensagem.classList.add("hidden");
    limparEstiloMsg(mensagem);
    msgErro.classList.add("hidden");
    limparEstiloMsg(msgErro);
    cpfLogin.focus();
  });
}
