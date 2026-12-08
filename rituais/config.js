// Configuração centralizada do sistema Instituto Xamânico Mistério da Jibóia
const APP_CONFIG = {
  // Endpoint público existente de cadastro/inscrição (mantido intacto)
  SCRIPT_CADASTRO_EVENTO_URL:
    "https://script.google.com/macros/s/AKfycbwm5qLNUC3OvkS9F6zG3uJSBI_HzZSnZ4DsSKd5YnDQ9zr-btYs7WAUG5vw6GqZc0RQvg/exec",

  // URL "/exec" do apps-script-admin.gs autenticado
  ADMIN_API_URL:
    "https://script.google.com/macros/s/AKfycbwAOj75yH7SiQ8crn9c3Bp5AkKqJ5iMC8Ht1hmUQwn7tYxwA9cW6q8Sq7MC0OtNZp7t/exec",

  // Endpoint de leitura por aba de evento (usado para checagem de duplicidade por evento)
  EVENTO_LIST_URL:
    "https://script.google.com/macros/s/AKfycbz4tBs36YSU_pi4uebjIGJbLz5BqPHvKLtsg1Pua5EeQ5HdXEG-vRFLCDx59bMWtzRy/exec"
};

// Valores padrão dos eventos (usados como fallback ou antes de personalizar no App Admin)
const EVENTOS_PADRAO = {
  Evento1: {
    id: "Evento1",
    pagina: "evento1.html",
    ativo: true,
    titulo: "Cerimônia Xamânica, Conexão",
    subtitulo: "Trabalho com a medicina sagrada Ayahuasca",
    data: "01 de Fevereiro, 2026",
    horaChegada: "15h00",
    horaInicio: "16h00",
    tempoRitual: "04h00",
    avisoEncontro: "É necessário fazer a última refeição três horas antes do início do ritual.",
    valor: "60,00",
    pix: "11 98375-5292",
    favorecido: "Flávio Martins Coen",
    observacaoPix: "(Enviar comprovante)",
    local: "R. Francisco Marengo, 745 - Tatuapé - São Paulo - SP, 03313-000",
    descricao:
      "Cerimônia especial de Xamanismo, com foco em conexão, cura e renovação. Trabalho com a medicina sagrada Ayahuasca em um ambiente seguro, acolhedor e preparado para receber você."
  },
  Evento2: {
    id: "Evento2",
    pagina: "evento2.html",
    ativo: false,
    titulo: "Cerimônia Pachamama, Mãe Terra - Gaia",
    subtitulo: "Segundo Lote",
    data: "A Definir",
    horaChegada: "15h00",
    horaInicio: "16h00",
    tempoRitual: "04h00",
    avisoEncontro: "É necessário fazer a última refeição três horas antes do início do ritual.",
    valor: "60,00",
    pix: "11 98375-5292",
    favorecido: "Flávio Martins Coen",
    observacaoPix: "(Enviar comprovante)",
    local: "R. Francisco Marengo, 745 - Tatuapé - São Paulo - SP, 03313-000",
    descricao:
      "Cerimônia especial de reconexão com a Mãe Terra. Trabalho com a medicina sagrada Ayahuasca em um ambiente seguro, acolhedor e preparado para receber você."
  },
  Evento3: {
    id: "Evento3",
    pagina: "evento3.html",
    ativo: false,
    titulo: "Workshop de Plantas Medicinais",
    subtitulo: "Curso teórico e prático",
    data: "A Definir",
    horaChegada: "15h00",
    horaInicio: "16h00",
    tempoRitual: "04h00",
    avisoEncontro: "É necessário fazer a última refeição três horas antes do início do ritual.",
    valor: "60,00",
    pix: "11 98375-5292",
    favorecido: "Flávio Martins Coen",
    observacaoPix: "(Enviar comprovante)",
    local: "R. Francisco Marengo, 745 - Tatuapé - São Paulo - SP, 03313-000",
    descricao:
      "Aguarde! Curso teórico e prático sobre plantas medicinais, seus usos tradicionais e propriedades curativas."
  },
  Evento4: {
    id: "Evento4",
    pagina: "evento4.html",
    ativo: false,
    titulo: "Estudo sobre as Medicinas Sagradas",
    subtitulo: "Módulo em desenvolvimento",
    data: "A Definir",
    horaChegada: "15h00",
    horaInicio: "16h00",
    tempoRitual: "04h00",
    avisoEncontro: "É necessário fazer a última refeição três horas antes do início do ritual.",
    valor: "60,00",
    pix: "11 98375-5292",
    favorecido: "Flávio Martins Coen",
    observacaoPix: "(Enviar comprovante)",
    local: "R. Francisco Marengo, 745 - Tatuapé - São Paulo - SP, 03313-000",
    descricao:
      "Este módulo está sendo desenvolvido, por enquanto não temos data definida."
  }
};

function getAdminApiUrl() {
  const saved = (localStorage.getItem("mj_admin_api_url") || "").trim();
  return saved || APP_CONFIG.ADMIN_API_URL || "";
}

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ---------------------------------------------------------------------------
// Texto rico da descrição dos trabalhos (negrito, itálico, parágrafos, emojis)
// ---------------------------------------------------------------------------
const TAGS_TEXTO_RICO = {
  P: "p",
  DIV: "div",
  BR: "br",
  STRONG: "strong",
  B: "strong",
  EM: "em",
  I: "em",
  U: "u",
  S: "s",
  STRIKE: "s",
  DEL: "s",
  UL: "ul",
  OL: "ol",
  LI: "li",
  A: "a"
};

// Mantém apenas formatação segura. Tags desconhecidas são desembrulhadas
// (o texto interno é preservado) e tags perigosas são descartadas por inteiro.
function sanitizeRichText(html) {
  const texto = String(html === null || html === undefined ? "" : html);
  if (!texto) return "";

  const descartar = {
    SCRIPT: 1, STYLE: 1, IFRAME: 1, OBJECT: 1, EMBED: 1, SVG: 1,
    IMG: 1, VIDEO: 1, AUDIO: 1, SOURCE: 1, CANVAS: 1, FORM: 1,
    INPUT: 1, BUTTON: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1,
    META: 1, LINK: 1, TITLE: 1, HEAD: 1, BASE: 1, NOSCRIPT: 1,
    TEMPLATE: 1, MATH: 1
  };

  const TAG_SEMANTICA = {
    B: "strong",
    STRONG: "strong",
    I: "em",
    EM: "em",
    U: "u",
    S: "s",
    STRIKE: "s",
    DEL: "s"
  };

  function estilosInline(no) {
    const estilo = (no.getAttribute("style") || "").toLowerCase();
    return {
      strong: /font-weight\s*:\s*(?:bold|bolder|[6-9]00)/.test(estilo),
      em: /font-style\s*:\s*italic/.test(estilo),
      u: /text-decoration[^;]*underline/.test(estilo),
      s: /text-decoration[^;]*line-through/.test(estilo)
    };
  }

  function envolver(tag, conteudo) {
    const el = document.createElement(tag);
    el.appendChild(conteudo);
    return el;
  }

  // Aplica negrito/itálico/sublinhado/riscado vindos de CSS inline
  // (comum ao colar textos do Word, Google Docs e WhatsApp Web).
  function aplicarEstilos(conteudo, no, tagOriginal) {
    const semantica = TAG_SEMANTICA[tagOriginal];
    const estilos = estilosInline(no);
    const temConteudo = conteudo && (conteudo.nodeType === 1 || conteudo.childNodes.length);

    if (!temConteudo) return conteudo;
    if (estilos.s && semantica !== "s") conteudo = envolver("s", conteudo);
    if (estilos.u && semantica !== "u") conteudo = envolver("u", conteudo);
    if (estilos.em && semantica !== "em") conteudo = envolver("em", conteudo);
    if (estilos.strong && semantica !== "strong") conteudo = envolver("strong", conteudo);
    return conteudo;
  }

  function limpar(no) {
    if (no.nodeType === 3) {
      return document.createTextNode(no.nodeValue);
    }
    if (no.nodeType !== 1) return null;

    const tagOriginal = no.tagName;
    if (descartar[tagOriginal]) return null;

    if (tagOriginal === "BR") return document.createElement("br");

    const tag = TAGS_TEXTO_RICO[tagOriginal];
    const conteudo = document.createDocumentFragment();
    no.childNodes.forEach(function (filho) {
      const limpo = limpar(filho);
      if (limpo) conteudo.appendChild(limpo);
    });

    // Tags desconhecidas (span, font, o:p, etc.) são desembrulhadas,
    // mas a formatação declarada em style é preservada.
    if (!tag) return aplicarEstilos(conteudo, no, tagOriginal);

    const el = document.createElement(tag);
    if (tag === "a") {
      const href = (no.getAttribute("href") || "").trim();
      if (/^(https?:|mailto:|tel:)/i.test(href)) {
        el.setAttribute("href", href);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    }

    const conteudoFormatado = aplicarEstilos(conteudo, no, tagOriginal);
    if (conteudoFormatado && (conteudoFormatado.nodeType === 1 || conteudoFormatado.childNodes.length)) {
      el.appendChild(conteudoFormatado);
    }
    return el;
  }

  const template = document.createElement("template");
  template.innerHTML = texto;

  const frag = document.createDocumentFragment();
  template.content.childNodes.forEach(function (no) {
    const limpo = limpar(no);
    if (limpo) frag.appendChild(limpo);
  });

  const saida = document.createElement("div");
  saida.appendChild(frag);

  let limpo = saida.innerHTML.trim();
  limpo = limpo.replace(/^(?:<br\s*\/?>)+/i, "").replace(/(?:<br\s*\/?>)+$/i, "").trim();
  return limpo;
}

// Converte texto simples (com quebras de linha) em parágrafos HTML.
// Linha em branco = novo parágrafo; quebra simples = <br>.
function textoSimplesParaHtml(texto) {
  const normalizado = String(texto === null || texto === undefined ? "" : texto)
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ");

  return normalizado
    .split(/\n{2,}/)
    .map(function (bloco) {
      const linhas = bloco.split("\n");
      while (linhas.length && !linhas[0].trim()) linhas.shift();
      while (linhas.length && !linhas[linhas.length - 1].trim()) linhas.pop();
      if (!linhas.length) return "";
      return "<p>" + linhas.map(function (linha) { return escapeHtml(linha); }).join("<br>") + "</p>";
    })
    .filter(Boolean)
    .join("");
}

// Aceita tanto descrições antigas (texto puro) quanto as novas (HTML rico).
function descricaoParaHtml(valor) {
  const bruto = String(valor === null || valor === undefined ? "" : valor);
  if (!bruto.trim()) return "";

  const pareceHtmlRico = /<\/?(?:p|div|br|strong|b|em|i|u|s|strike|del|ul|ol|li|a)\b[^>]*>/i.test(bruto);
  if (pareceHtmlRico) return sanitizeRichText(bruto);

  return textoSimplesParaHtml(bruto);
}

function renderizarDescricao(elemento, valor) {
  if (!elemento) return;
  elemento.innerHTML = descricaoParaHtml(valor);
}

function formatarCpfInput(valor) {
  let v = String(valor || "").replace(/\D/g, "").slice(0, 11);
  v = v.replace(/(\d{3})(\d)/, "$1.$2");
  v = v.replace(/(\d{3})(\d)/, "$1.$2");
  v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  return v;
}

function formatarTelefoneInput(valor) {
  let v = String(valor || "").replace(/\D/g, "").slice(0, 11);
  if (v.length <= 10) {
    v = v.replace(/(\d{2})(\d)/, "($1) $2");
    v = v.replace(/(\d{4})(\d)/, "$1-$2");
  } else {
    v = v.replace(/(\d{2})(\d)/, "($1) $2");
    v = v.replace(/(\d{5})(\d)/, "$1-$2");
  }
  return v;
}

function formatarDataBr(data) {
  if (!data) return "-";
  const str = String(data).trim();
  try {
    if (str.includes("T")) {
      const dt = new Date(str);
      if (!isNaN(dt.getTime())) return dt.toLocaleString("pt-BR");
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      const [ano, mes, dia] = str.split("-");
      return `${dia}/${mes}/${ano}`;
    }
    return str;
  } catch (_) {
    return str;
  }
}

const LS_EVENTOS_LOCAL = "mj_eventos_config_local_v1";

function clonarObjetoSeguro(obj) {
  if (!obj || typeof obj !== "object") return {};
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (_) {
    return Object.assign({}, obj);
  }
}

function normalizarCpfArmazenado(valor) {
  const digits = String(valor || "").replace(/\D/g, "");
  if (digits.length >= 9 && digits.length <= 11) {
    return digits.padStart(11, "0");
  }
  return digits;
}

function normalizarTelefoneWa(valor) {
  const digits = String(valor || "").replace(/\D/g, "");
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) {
    return digits;
  }
  if (digits.length === 10 || digits.length === 11) {
    return "55" + digits;
  }
  return "";
}

function normalizarTextoBusca(valor) {
  return String(valor || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function interpretarRespostaPost(resp, texto) {
  const rawText = String(texto === null || texto === undefined ? "" : texto);
  const trimmed = rawText.trim();

  if (trimmed) {
    try {
      const json = JSON.parse(trimmed);
      if (json && typeof json === "object") {
        if (json.ok === false) {
          return { ok: false, error: json.error || "Erro retornado pelo servidor." };
        }
        if (resp && !resp.ok) {
          return { ok: false, error: json.error || trimmed || ("Erro HTTP " + resp.status) };
        }
        return { ok: true, text: rawText, json };
      }
    } catch (_) {}
  }

  if (/^<!doctype|^<html/i.test(trimmed)) {
    return {
      ok: false,
      error: `Erro HTTP ${resp && resp.status ? resp.status : ""} no servidor. Tente novamente.`.trim()
    };
  }

  if (/^\s*(erro|error|falha)\b/i.test(trimmed) || /\berro\s*:/i.test(trimmed)) {
    return { ok: false, error: trimmed || "Erro ao gravar dados." };
  }

  if (!resp || !resp.ok) {
    return { ok: false, error: trimmed || ("Erro HTTP " + (resp ? resp.status : "desconhecido")) };
  }

  return { ok: true, text: rawText };
}

function isRespostaListaEspera(texto, jsonObj) {
  if (jsonObj && typeof jsonObj === "object" && jsonObj.status) {
    return /lista de espera|\bespera\b/i.test(String(jsonObj.status));
  }
  return /lista de espera|\bespera\b/i.test(String(texto || ""));
}

async function copiarTextoComFeedback(texto, btnEl) {
  const str = String(texto || "").trim();
  if (!str) return false;
  let copiado = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(str);
      copiado = true;
    }
  } catch (_) {}
  if (!copiado) {
    try {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.readOnly = true;
      ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;font-size:16px;";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, str.length);
      copiado = document.execCommand("copy");
      ta.remove();
    } catch (_) {}
  }
  if (btnEl && copiado) {
    const original = btnEl.innerHTML;
    btnEl.innerHTML = '<i class="fas fa-check"></i> Pix copiado!';
    setTimeout(() => { btnEl.innerHTML = original; }, 2200);
  }
  return copiado;
}

function formatarValorReais(valor, fallback = "") {
  const txt = String(valor || "").trim();
  if (!txt) return fallback;
  return /^r\$/i.test(txt) ? txt : `R$ ${txt}`;
}

function mesclarObjetoPorTimestamp(localObj, remotoObj) {
  const l = clonarObjetoSeguro(localObj);
  const r = clonarObjetoSeguro(remotoObj);
  const merged = Object.assign({}, r);
  Object.entries(l).forEach(([k, valL]) => {
    const valR = r[k];
    const tsL = (valL && typeof valL === "object") ? (Number(valL.ts) || 0) : (typeof valL === "number" ? valL : 0);
    const tsR = (valR && typeof valR === "object") ? (Number(valR.ts) || 0) : (typeof valR === "number" ? valR : 0);
    if (!valR || tsL > tsR) {
      merged[k] = valL;
    }
  });
  return merged;
}

function mesclarMapaEventos(base, origem) {
  if (!origem || typeof origem !== "object") return base;
  Object.keys(base).forEach(key => {
    if (!key.startsWith("_") && origem[key] && typeof origem[key] === "object") {
      base[key] = Object.assign({}, base[key], origem[key]);
    }
  });
  if (origem._waMensagens && typeof origem._waMensagens === "object") {
    const localTs = (base._waMensagens && Number(base._waMensagens._ts)) || 0;
    const origemTs = Number(origem._waMensagens._ts) || 0;
    if (!base._waMensagens || origemTs >= localTs) {
      base._waMensagens = clonarObjetoSeguro(origem._waMensagens);
    }
  }
  if (origem._excecoes && typeof origem._excecoes === "object") {
    base._excecoes = base._excecoes
      ? mesclarObjetoPorTimestamp(base._excecoes, origem._excecoes)
      : clonarObjetoSeguro(origem._excecoes);
  }
  if (origem._questionarios && typeof origem._questionarios === "object") {
    base._questionarios = base._questionarios
      ? mesclarObjetoPorTimestamp(base._questionarios, origem._questionarios)
      : clonarObjetoSeguro(origem._questionarios);
  }
  return base;
}

function salvarEventosConfigLocal(configObj) {
  localStorage.setItem(LS_EVENTOS_LOCAL, JSON.stringify(configObj || {}));
}

async function carregarEventosMesclados() {
  let resultado = JSON.parse(JSON.stringify(EVENTOS_PADRAO));
  try {
    const localRaw = localStorage.getItem(LS_EVENTOS_LOCAL);
    if (localRaw) {
      resultado = mesclarMapaEventos(resultado, JSON.parse(localRaw));
    }
    const localWa = localStorage.getItem("mj_wa_mensagens_v1");
    const localExc = localStorage.getItem("mj_excecoes_v1");
    const localQuest = localStorage.getItem("mj_questionarios_v1");
    const metaLocal = {};
    if (localWa) metaLocal._waMensagens = JSON.parse(localWa);
    if (localExc) metaLocal._excecoes = JSON.parse(localExc);
    if (localQuest) metaLocal._questionarios = JSON.parse(localQuest);
    if (Object.keys(metaLocal).length > 0) {
      resultado = mesclarMapaEventos(resultado, metaLocal);
    }
  } catch (_) {}

  const apiUrl = getAdminApiUrl();
  if (!apiUrl) {
    return resultado;
  }

  try {
    const sep = apiUrl.includes("?") ? "&" : "?";
    const resp = await fetch(`${apiUrl}${sep}acao=getEventosConfig&t=${Date.now()}`);
    if (!resp.ok) throw new Error("Erro HTTP " + resp.status);
    const json = await resp.json();
    if (json && json.ok && json.config && typeof json.config === "object") {
      const mesclado = mesclarMapaEventos(resultado, json.config);
      salvarEventosConfigLocal(mesclado);
      return mesclado;
    }
  } catch (err) {
    console.warn("Erro ao buscar eventos remotos, usando fallback:", err.message);
  }
  return resultado;
}

async function verificarInscricaoEventoPorCpf(eventoNome, cpfLimpo) {
  const cpfAlvo = normalizarCpfArmazenado(cpfLimpo);
  if (!eventoNome || cpfAlvo.length !== 11) return { jaInscrito: false };

  const apiUrl = getAdminApiUrl();
  if (apiUrl) {
    try {
      const sep = apiUrl.includes("?") ? "&" : "?";
      const resp = await fetch(
        `${apiUrl}${sep}acao=verificarInscricaoEvento&sheet=${encodeURIComponent(eventoNome)}&cpf=${encodeURIComponent(cpfAlvo)}&t=${Date.now()}`
      );
      const json = await resp.json();
      if (json && json.ok) {
        return json.jaInscrito
          ? { jaInscrito: true, status: json.status || "Confirmado" }
          : { jaInscrito: false };
      }
    } catch (_) {}
  }

  const listUrl = APP_CONFIG.EVENTO_LIST_URL;
  if (listUrl) {
    try {
      const sep = listUrl.includes("?") ? "&" : "?";
      const resp = await fetch(
        `${listUrl}${sep}sheet=${encodeURIComponent(eventoNome)}&t=${Date.now()}`
      );
      const lista = await resp.json();
      if (Array.isArray(lista)) {
        const encontrado = lista.find(item => {
          const itemCpf = normalizarCpfArmazenado(item.CPF || item.cpf || "");
          return itemCpf === cpfAlvo;
        });
        if (encontrado) {
          return {
            jaInscrito: true,
            status: encontrado.Status || encontrado.status || "Confirmado"
          };
        }
      }
    } catch (_) {}
  }

  return { jaInscrito: false };
}

/**
 * Valida matematicamente um CPF brasileiro (algoritmo Modulo 11 dos dígitos verificadores).
 */
function validarCpfMatematico(valor) {
  const cpf = String(valor || "").replace(/\D/g, "");
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
    return false;
  }
  for (const pos of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < pos; i++) {
      soma += parseInt(cpf.charAt(i), 10) * (pos + 1 - i);
    }
    const resto = (soma * 10) % 11;
    const digitoEsperado = resto === 10 ? 0 : resto;
    if (digitoEsperado !== parseInt(cpf.charAt(pos), 10)) {
      return false;
    }
  }
  return true;
}
