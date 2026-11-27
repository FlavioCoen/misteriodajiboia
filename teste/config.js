// Configuração centralizada do sistema Instituto Xamânico Mistério da Jibóia
const APP_CONFIG = {
  // Endpoints existentes (mantidos intactos)
  SCRIPT_CADASTRO_EVENTO_URL:
    "https://script.google.com/macros/s/AKfycbwm5qLNUC3OvkS9F6zG3uJSBI_HzZSnZ4DsSKd5YnDQ9zr-btYs7WAUG5vw6GqZc0RQvg/exec",
  SCRIPT_RELACAO_URL:
    "https://script.google.com/macros/s/AKfycbz4tBs36YSU_pi4uebjIGJbLz5BqPHvKLtsg1Pua5EeQ5HdXEG-vRFLCDx59bMWtzRy/exec",
  SCRIPT_TERMO_URL:
    "https://script.google.com/macros/s/AKfycbx90t5EYUTYcBytjN7hNaiMCipWyKQmj79D5QZcbNjt0gvhIFmdbR2nNKubTcfA0BRa/exec",
  OPENSHEET_CADASTROS_URL:
    "https://opensheet.elk.sh/1KbxCvGFkf1dgyrxx-BHkutNN8ANztGKDiCJ0GhrwCK4/P%C3%A1gina1",

  // Cole aqui a URL "/exec" do novo apps-script-admin.gs após implantar no Google
  // (Você também pode salvar direto na aba Config do App Admin sem editar este arquivo)
  ADMIN_API_URL: ""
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

function mesclarMapaEventos(base, origem) {
  if (!origem || typeof origem !== "object") return base;
  Object.keys(base).forEach(key => {
    if (origem[key]) {
      base[key] = Object.assign({}, base[key], origem[key]);
    }
  });
  return base;
}

function salvarEventosConfigLocal(configObj) {
  localStorage.setItem(LS_EVENTOS_LOCAL, JSON.stringify(configObj || {}));
}

async function carregarEventosMesclados() {
  const base = JSON.parse(JSON.stringify(EVENTOS_PADRAO));
  const apiUrl = getAdminApiUrl();

  if (!apiUrl) {
    try {
      const localRaw = localStorage.getItem(LS_EVENTOS_LOCAL);
      if (localRaw) return mesclarMapaEventos(base, JSON.parse(localRaw));
    } catch (_) {}
    return base;
  }

  try {
    const resp = await fetch(`${apiUrl}?acao=getEventosConfig`);
    const json = await resp.json();
    if (json && json.ok && json.config) {
      return mesclarMapaEventos(base, json.config);
    }
  } catch (err) {
    console.warn("Usando configuração padrão de eventos:", err.message);
  }
  return base;
}
