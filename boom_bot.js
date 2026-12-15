// ============================================================
//  Suporte Boom Beach — bot do suporte (roda no tablet, no Clone App)
//  Por enquanto: pergunta o clone (1 = Clone App normal, 2 = Clone App do "segundo app" da Xiaomi),
//  pergunta se usa o mesmo Boom Beach ou um novo (novo = exclui o atual e clona outro) e abre o jogo.
//  Lê os textos da tela (OCR); prints do tablet 2880x1800, trabalho em 1440x900.
//  Os próximos passos (chegar na página do número, códigos, e-mail) entram
//  conforme você for ensinando.
// ============================================================
var VERSAO_SCRIPT = "boom-51";
console.log("Suporte Boom Beach: carregando (" + VERSAO_SCRIPT + ")");
var PACOTE_ORIGINAL = "com.supercell.boombeach";   // o Boom Beach normal (fora do clone)
var store = storages.create("boom_bot");
var rodando = false, botThread = null;

function log(m) { console.log(m); }
function hist(m) { try { if (app.historico) { app.historico(m); return; } } catch (e) {} console.log(m); }

// ---------------- telas desconhecidas (igual ao AoE) ----------------
// Se o bot ficar parado na mesma tela por muito tempo, salva um print em Download/boom_bot/telas
// e anota em telas.txt. Depois você me manda os prints e eu ensino o que fazer em cada tela.
var PASTA_BOOM = "/sdcard/Download/boom_bot/telas/";
var LIMITE_TRAVA = 30000;   // 30 s parado na mesma tela
var travaInfo = { ass: "", desde: 0, salvou: false };
function salvarTelaDesconhecida(tag, L) {
  try {
    files.ensureDir(PASTA_BOOM);
    var n = (store.get("telaNumBoom", 0) || 0) + 1; store.put("telaNumBoom", n);
    var num = ("00" + n).slice(-3);
    var foto = "tela_" + num + ".jpg";
    try { var img = tela(); images.save(img, PASTA_BOOM + foto, "jpg", 85); img.recycle(); }
    catch (e) { foto = "(sem print: " + e + ")"; }
    var txt = "Tela nº " + num + "  [" + tag + "]\n  Textos: " +
      L.slice(0, 16).map(function (o) { return o.t; }).join(" | ") + "\n  Print: " + foto + "\n\n";
    try { files.append(PASTA_BOOM + "telas.txt", txt); } catch (e) {}
    hist("⚠ Tela desconhecida nº " + num + " (" + tag + "): print salvo em Download/boom_bot/telas");
    // guarda as 100 mais recentes
    try { var lista = files.listDir(PASTA_BOOM, function (x) { return x.indexOf("tela_") == 0; }); lista.sort(); for (var i = 0; i < lista.length - 100; i++) files.remove(PASTA_BOOM + lista[i]); } catch (e) {}
  } catch (e) { hist("Não consegui salvar a tela desconhecida: " + e); }
}
// Chamar no "esperando" dos loops: se a tela não mudar por LIMITE_TRAVA, salva uma vez.
function checarTravado(tag, L) {
  var ass = tag + "|" + L.slice(0, 8).map(function (o) { return o.t; }).join("|");
  if (travaInfo.ass !== ass) { travaInfo.ass = ass; travaInfo.desde = Date.now(); travaInfo.salvou = false; return; }
  if (!travaInfo.salvou && Date.now() - travaInfo.desde > LIMITE_TRAVA) { travaInfo.salvou = true; salvarTelaDesconhecida(tag, L); }
}
function pararAgora() {
  if (rodando) return;
  try { if (botThread && java.lang.Thread.currentThread().equals(botThread)) throw "parado"; } catch (e) { if (e === "parado") throw e; }
}
function dorme(ms) { var fim = Date.now() + ms; while (Date.now() < fim) { pararAgora(); checarPend(); sleep(Math.min(250, fim - Date.now())); } }

// ---------------- códigos de recuperação (vêm do painel: texto colado ou print) ----------------
// 3 códigos de 12 letras/números (ex.: 9WAK 5P78 C5J8); 1ª linha = 1º código.
function separarCodigos(t) {
  t = String(t || "").toUpperCase();
  var todos = [], re = /(?:^|[^A-Z0-9])([A-Z0-9]{4})[ \t\-]+([A-Z0-9]{4})[ \t\-]+([A-Z0-9]{4})(?![A-Z0-9])|(?:^|[^A-Z0-9])([A-Z0-9]{12})(?![A-Z0-9])/g, m;
  while ((m = re.exec(t))) todos.push(m[1] ? m[1] + m[2] + m[3] : m[4]);
  var comNum = todos.filter(function (c) { return /[0-9]/.test(c); });
  return comNum.length >= 3 ? comNum : todos;
}
function codigosDoPainel() { try { return separarCodigos(String(__n.codigosPainel())); } catch (e) { return []; } }

// ---------------- perguntas adiantadas (e-mail e código) ----------------
// Ficam abertas no painel enquanto o bot trabalha; você responde quando quiser.
// Depois do e-mail, já abre a do código.
var PEND = null, RESP = { email: "", codigo: "", ultimos4: "" };
function abrirPend(tipo, texto) {
  try { PEND = { tipo: tipo, texto: texto, id: String(__n.perguntaAbrir(texto, "[]", "texto")) }; } catch (e) { PEND = null; log("Painel antigo: não deu para perguntar adiantado (" + e + ")"); }
}
function checarPend() {
  if (!PEND) return;
  var r = null;
  try { r = __n.perguntaResposta(PEND.id); } catch (e) { return; }
  if (r === null || r === undefined) return;
  r = String(r).trim();
  var p = PEND; PEND = null;
  if (p.tipo == "email") {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r)) { log("Isso não parece um e-mail: " + r); abrirPend("email", p.texto); return; }
    RESP.email = r; hist("E-mail recebido: " + r);
    try { for (var i = 0; i < ETAPAS.length; i++) if (ETAPAS[i].id == "login") { ETAPAS[i].info = r; mandarEtapas(); } } catch (e) {}
  } else if (p.tipo == "codigo") {
    var c = r.replace(/\D/g, "");
    if (c.length != 6) { log("O código precisa ter 6 números (veio " + c.length + ")"); abrirPend("codigo", p.texto); return; }
    RESP.codigo = c; hist("Código recebido: " + c);
  }
}
// espera a resposta adiantada chegar (enquanto isso, a pergunta fica no painel)
function esperarResp(campo) {
  status("Esperando o " + (campo == "email" ? "e-mail" : "código") + " no painel...");
  while (rodando && !RESP[campo]) dorme(250);
  return RESP[campo];
}

// ---------------- tela, textos, toques ----------------
var PACOTE_CLONE = "com.pengyou.cloneapp";
var MW = 1440, MH = 900;            // tamanho de trabalho (metade do tablet 2880x1800)
var T = {"mais": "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", "verde": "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"};
for (var k in T) T[k] = images.fromBase64(T[k]);
var SX = 2, SY = 2;
// As páginas do suporte abrem EM PÉ (o jogo é deitado). Só no suporte, a tela em pé é lida em 900x1440, sem achatar.
var ACEITA_EM_PE = false, LADO_MAIOR = MW, LADO_MENOR = MH;
function tela() {
  pararAgora();
  // A captura às vezes volta vazia (troca de app, Clone App abrindo, troca de bot): tenta de novo algumas vezes.
  var img = null;
  for (var tn = 0; tn < 8; tn++) {
    try { img = captureScreen(); } catch (e) { img = null; }
    if (img) { try { if (img.getWidth() > 0 && img.getHeight() > 0) break; } catch (e2) { img = null; } }
    img = null;
    pararAgora(); sleep(400);
  }
  if (!img) throw "a captura não devolveu imagem (tentei várias vezes)";
  var w = img.getWidth(), h = img.getHeight();
  var emPe = ACEITA_EM_PE && h > w;
  MW = emPe ? LADO_MENOR : LADO_MAIOR; MH = emPe ? LADO_MAIOR : LADO_MENOR;
  SX = w / MW; SY = h / MH;
  var r = images.resize(img, [MW, MH]); img.recycle();
  return r;
}
function toca(x, y) { pararAgora(); click(x * SX + random(-3, 3), y * SY + random(-3, 3)); }
// Lê os textos da tela: [{t, x, y}] (x, y = centro, em 1440x900)
function textos(img) {
  var o = [];
  try {
    var L = paddle.ocr(img);
    for (var i = 0; i < L.length; i++) {
      var b = L[i].bounds;
      o.push({ t: String(L[i].text).trim(), x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2, l: b.left, r: b.right });
    }
  } catch (e) { log("Erro lendo os textos: " + e); }
  return o;
}
// Toca numa palavra dentro de uma linha (o leitor junta botões lado a lado, ex.: "Cancelar Excluir")
function tocaPalavra(o, palavra) {
  var i = o.t.toLowerCase().indexOf(palavra.toLowerCase());
  if (i < 0 || o.t.length == 0) { toca(o.x, o.y); return; }
  var meio = (i + palavra.length / 2) / o.t.length;
  toca(o.l + (o.r - o.l) * meio, o.y);
}
function achaTexto(L, re) { for (var i = 0; i < L.length; i++) if (re.test(L[i].t)) return L[i]; return null; }
function achaImg(img, nome, reg, conf) {
  var o = { threshold: conf || 0.8 };
  if (reg) o.region = [Math.max(0, Math.round(reg[0])), Math.max(0, Math.round(reg[1])), Math.round(reg[2]), Math.round(reg[3])];
  try { var p = images.findImage(img, T[nome], o); } catch (e) { return null; }
  if (!p) return null;
  return [p.x + T[nome].getWidth() / 2, p.y + T[nome].getHeight() / 2];
}

// ---------------- progresso (aparece no painel) ----------------
// estado: pendente | fazendo | feito | pulado | erro. info = detalhe (ex.: o código); copiar = mostra botão Copiar
var ETAPAS = [
  { id: "clone", nome: "Abrir o clone" },
  { id: "boom", nome: "Boom Beach (mesmo ou novo)" },
  { id: "jogo", nome: "Abrir o jogo" },
  { id: "inicio", nome: "Começo do jogo (idade, avisos, nome)" },
  { id: "login", nome: "Logar na conta" },
  { id: "protecao", nome: "Ver códigos restantes e número" },
  { id: "cod1", nome: "Queimar o 1º código" },
  { id: "cod2", nome: "Queimar o 2º código" },
  { id: "cod3", nome: "Queimar o 3º código" },
  { id: "suporte", nome: "Entrar em contato com o suporte" },
  { id: "meuemail", nome: "Trocar para o meu e-mail" },
  { id: "codtroca", nome: "Gerar o código de troca" },
  { id: "cliente", nome: "Entregar para o e-mail do cliente" },
  { id: "concluir", nome: "Concluir" }
];
function zerarEtapas() { for (var i = 0; i < ETAPAS.length; i++) { ETAPAS[i].estado = "pendente"; ETAPAS[i].info = ""; ETAPAS[i].copiar = false; } mandarEtapas(); }
function mandarEtapas() { try { if (app.progresso) app.progresso(ETAPAS); } catch (e) {} }
function etapa(id, estado, info, copiar) {
  for (var i = 0; i < ETAPAS.length; i++) if (ETAPAS[i].id == id) {
    ETAPAS[i].estado = estado;
    if (info !== undefined) ETAPAS[i].info = String(info);
    if (copiar !== undefined) ETAPAS[i].copiar = !!copiar;
    if (estado == "fazendo") status(ETAPAS[i].nome + "...");
    if (estado == "feito") hist("✅ " + ETAPAS[i].nome + (ETAPAS[i].info ? " — " + ETAPAS[i].info : ""));
  }
  mandarEtapas();
}
// marca como erro a etapa que estava em andamento (quando algo falha ou o bot para)
function errarAtual(msg) { for (var i = 0; i < ETAPAS.length; i++) if (ETAPAS[i].estado == "fazendo") { ETAPAS[i].estado = "erro"; if (msg) ETAPAS[i].info = msg; } mandarEtapas(); }

// ---------------- Clone App ----------------
// Cada clone tem só 1 Boom Beach por vez. Guardado por clone: quantas vezes o Boom Beach atual foi usado.
// Um uso só conta quando você toca em "Concluído" no painel no fim do suporte.
var MAX_USOS = 3, cloneAtual = 0;
function usosClone(n) { var d = store.get("clone" + n, null); return d ? (d.usos || 0) : 0; }
function salvarUsos(n, u) { store.put("clone" + n, { usos: u }); }
function perguntar(texto, opcoes) {
  status("Esperando sua resposta no painel...");
  var guardada = PEND; PEND = null;          // a pergunta adiantada sai do painel enquanto esta é respondida...
  try { return app.perguntar(texto, opcoes, pararAgora); }
  finally { if (guardada) abrirPend(guardada.tipo, guardada.texto); }   // ...e volta depois
}
// pergunta de texto livre (ex.: os 4 últimos dígitos do número)
function perguntarTexto(texto) {
  status("Esperando sua resposta no painel...");
  var guardada = PEND; PEND = null;
  try {
    var id = String(__n.perguntaAbrir(texto, "[]", "texto")), r = null;
    while (rodando) {
      try { r = __n.perguntaResposta(id); } catch (e) {}
      if (r !== null && r !== undefined) { try { __n.perguntaFechar(); } catch (e) {} return String(r).trim(); }
      dorme(250);
    }
    return "";
  } finally { if (guardada) abrirPend(guardada.tipo, guardada.texto); }
}

// Conta os pontos amarelos (a bolinha do "segundo app" da Xiaomi) no canto de baixo à esquerda do ícone, acima do nome
function amarelos(img, o) {
  var c = 0;
  for (var y = Math.round(o.y - 55); y < o.y - 12; y += 2) for (var x = Math.round(o.x - 40); x < o.x; x += 2) {
    if (x < 0 || y < 0 || x >= MW || y >= MH) continue;
    var p = images.pixel(img, x, y), R = colors.red(p), G = colors.green(p), B = colors.blue(p);
    if (R > 210 && G > 140 && G < 215 && B < 90) c++;
  }
  return c;
}
// A Xiaomi pergunta "Selecionar app" com os dois Clone App. Escolhe pelo ícone (não pela posição, que pode mudar):
// Clone 2 = o que tem a bolinha amarela; Clone 1 = o sem bolinha.
// Devolve true se a janela apareceu e tocou no certo.
function escolherNaJanela(n) {
  for (var i = 0; i < 8; i++) {
    var img = tela(), L = textos(img), ops = [], abriu = false;
    try {
      abriu = achaTexto(L, /^Clone App$/i) && achaImg(img, "mais", [MW / 2, MH / 2, MW / 2, MH / 2], 0.75);
      var tit = achaTexto(L, /Selecionar app/i);
      if (tit) {
        var cancelar = achaTexto(L, /^Cancelar$/i);
        for (var j = 0; j < L.length; j++)
          if (/^Clone App$/i.test(L[j].t) && L[j].y > tit.y && (!cancelar || L[j].y < cancelar.y)) { L[j].am = amarelos(img, L[j]); ops.push(L[j]); }
      }
    } finally { img.recycle(); }
    if (ops.length >= 2) {
      // ordena pelos pontos amarelos (desempate pela posição x: o da direita costuma ser o do app duplo)
      ops.sort(function (a, b) { return (a.am - b.am) || (a.x - b.x); });
      var o = n == 2 ? ops[ops.length - 1] : ops[0];   // Clone 2 = mais amarelo (ou mais à direita); Clone 1 = menos
      hist("Janela \"Selecionar app\": " + ops.map(function (q) { return Math.round(q.x) + "(" + q.am + "pts)"; }).join(" , ") + " → escolhi o Clone " + n + (n == 2 ? " (com bolinha)" : " (sem bolinha)"));
      toca(o.x, o.y - 45);   // toca no ícone (acima do nome)
      dorme(2500);
      return true;
    }
    if (abriu) return false;   // já abriu direto, sem a janela
    dorme(500);
  }
  return false;
}

function abrirClone(n) {
  status("Abrindo o Clone " + n + "...");
  hist("Abrindo o Clone " + n + (n == 1 ? " (Clone App normal)" : " (Clone App do segundo app da Xiaomi)"));
  app.launch(PACOTE_CLONE);
  dorme(1500);
  // A Xiaomi mostra a janela "Selecionar app": toca no Clone App certo (sem bolinha = 1, com bolinha = 2)
  if (escolherNaJanela(n)) return true;
  // Reserva: se não apareceu a janela, tenta abrir direto pelo perfil (app novo)
  if (app.abrirCloneApp) {
    var r0 = app.abrirCloneApp(PACOTE_CLONE, n);
    log("(abrir Clone " + n + " direto: " + r0 + ")");
    if (r0.indexOf("ok") == 0) { dorme(2500); return true; }
    hist("Não consegui abrir o Clone " + n + ": " + r0);
  }
  if (n == 1) return true;
  // Clone 2 sem a janela: tenta abrir direto no segundo app
  var r = app.abrirClonado ? app.abrirClonado(PACOTE_CLONE) : "nao (app antigo)";
  log("(abrir clone 2 direto: " + r + ")");
  if (r.indexOf("ok") == 0) { dorme(2500); return true; }
  hist("Não consegui abrir o Clone 2 (não apareceu a janela \"Selecionar app\").");
  return false;
}

// Espera a tela inicial do Clone App. Devolve o nome "Boom Beach" (com posição) ou null se não tiver; false se não abriu.
function telaClone() {
  for (var i = 0; i < 20; i++) {
    var img = tela(), L = textos(img);
    var temClone = achaTexto(L, /Clone App/i) && !achaTexto(L, /Escolher APP/i);
    var bb = achaTexto(L, /Boom Beach/i);
    var temMais = achaImg(img, "mais", [MW / 2, MH / 2, MW / 2, MH / 2], 0.62);
    var temVip = achaTexto(L, /OBTER VIP/i) || achaTexto(L, /GRATUITO/i);
    img.recycle();
    // é a tela inicial do Clone App (não a tela de apps do Android): "Clone App" + (+ azul, "OBTER VIP" ou Boom Beach)
    if (temClone && (temMais || temVip || bb)) {
      if (!bb) log("(tela do Clone App sem Boom Beach. Textos: " + L.slice(0, 15).map(function (o) { return o.t; }).join(" | ") + ")");
      return bb || null;
    }
    if (i == 10) log("(ainda não vi a tela do Clone App. Textos: " + L.slice(0, 12).map(function (o) { return o.t; }).join(" | ") + ")");
    dorme(800);
  }
  hist("O Clone App não apareceu na tela.");
  return false;
}

// Segura no Boom Beach → Excluir (e confirma se pedir)
function excluirBoomBeach(bb) {
  hist("Excluindo o Boom Beach atual");
  swipe(bb.x * SX, (bb.y - 45) * SY, bb.x * SX + 2, (bb.y - 45) * SY + 2, 1300);   // segurar
  dorme(1200);
  var fim = Date.now() + 25000, tocouMenu = false;
  while (Date.now() < fim) {
    var img = tela(), L = textos(img); img.recycle();
    // o menu às vezes abre cortado na borda ("Relat", "Modi", "Exclu"), então basta o começo das palavras
    var menu = achaTexto(L, /Modificar nome/i) || achaTexto(L, /Relat.rio de erro/i) ||
      (achaTexto(L, /^\W*Relat/i) && achaTexto(L, /^\W*Exclu/i)) || (achaTexto(L, /^\W*Modi/i) && achaTexto(L, /^\W*Exclu/i));
    if (menu) {
      // o leitor às vezes junta o ícone da lixeira com o texto ("回 Excluir"), então procura "Excluir" em qualquer parte
      var ex = achaTexto(L, /Excluir/i) || achaTexto(L, /^\W*Exclu/i);
      if (ex) { log("Menu: tocando em " + ex.t); toca(ex.x, ex.y); tocouMenu = true; dorme(1500); continue; }
      log("Menu aberto mas não achei o Excluir. Textos: " + L.slice(0, 14).map(function (o) { return o.t; }).join(" | "));
    }
    if (tocouMenu) {
      if (achaTexto(L, /^Clone App$/i) && !achaTexto(L, /Boom Beach/i)) { hist("Boom Beach excluído ✔"); return true; }
      // janela "Aviso: Isso excluirá todos os dados...": toca no Excluir vermelho (pode vir junto com o Cancelar na mesma linha)
      if (achaTexto(L, /Isso exclui/i) || achaTexto(L, /^Aviso$/i)) {
        var bt = null;
        for (var k = 0; k < L.length; k++) if (/\bExcluir\b/i.test(L[k].t) && !/exclui(r|rá)\s+todos/i.test(L[k].t) && (!bt || L[k].y > bt.y)) bt = L[k];
        if (bt) { hist("Confirmando: Excluir (" + bt.t + ")"); tocaPalavra(bt, "Excluir"); dorme(2000); continue; }
        log("Janela de aviso sem o botão Excluir. Textos: " + L.slice(0, 12).map(function (o) { return o.t; }).join(" | "));
      }
      // outra janela de confirmação: toca no botão de confirmar (o mais embaixo)
      var conf = null;
      for (var i = 0; i < L.length; i++) if (/^\W*(excluir|ok|confirmar|sim|apagar|deletar|remover|delete)\W*$/i.test(L[i].t) && (!conf || L[i].y > conf.y)) conf = L[i];
      if (conf) { hist("Confirmando: " + conf.t); toca(conf.x, conf.y); dorme(1500); continue; }
      log("Tela depois do Excluir: " + L.slice(0, 12).map(function (o) { return o.t; }).join(" | "));
    }
    dorme(700);
  }
  hist("Não consegui excluir o Boom Beach (me mande um print dessa parte).");
  return false;
}

// Na tela inicial do Clone App: + → (lista) Boom Beach → Clonar → volta com o Boom Beach na tela
function clonarBoomBeach() {
  var clonou = false, rolagens = 0, fim = Date.now() + 120000, ultimoAviso = 0;
  while (rodando && Date.now() < fim) {
    var img = tela(), L = textos(img), feito = false;
    try {
      if (achaTexto(L, /Modificar nome/i)) {
        var c = achaTexto(L, /^Clonar$/i);
        if (c) { hist("Tocando em Clonar"); toca(c.x, c.y); clonou = true; feito = true; dorme(3000); }
      } else if (achaTexto(L, /Escolher APP/i)) {
        var bb = achaTexto(L, /^Boom Beach$/i);
        if (bb && bb.y < MH - 35) {
          var g = achaImg(img, "verde", [bb.r, bb.y - 30, MW - bb.r, 60], 0.75);   // o + verde fica na mesma linha
          if (g) toca(g[0], g[1]); else toca(bb.x, bb.y);
          hist("Lista de apps: escolhi o Boom Beach" + (g ? "" : " (toquei no nome; não achei o + verde)"));
          feito = true; dorme(2500);
        } else {
          if (rolagens++ >= 25) { hist("Não achei o Boom Beach na lista de apps"); return false; }
          var tit = achaTexto(L, /Escolher APP/i), x = (tit.x + 200) * SX;
          swipe(x, 700 * SY, x, 380 * SY, 450);   // rola a lista
          feito = true; dorme(900);
        }
      } else if (achaTexto(L, /^Clone App$/i)) {
        if (achaTexto(L, /Boom Beach/i)) { if (clonou) { hist("Boom Beach clonado ✔"); return true; } }
        else {
          var p = achaImg(img, "mais", [MW / 2, MH / 2, MW / 2, MH / 2], 0.75);
          if (p) { hist("Tocando no + para clonar"); toca(p[0], p[1]); feito = true; dorme(2000); }
        }
      }
      if (!feito && Date.now() - ultimoAviso > 10000) {
        ultimoAviso = Date.now();
        log("Não reconheci esta tela. Textos: " + L.slice(0, 12).map(function (o) { return o.t; }).join(" | "));
      }
    } finally { img.recycle(); }
    if (!feito) dorme(700);
  }
  if (rodando) hist("Demorou demais para clonar (2 min). Parei.");
  return false;
}

function prepararBoomBeach() {
  // 1) qual clone (sugere revezar: o contrário da última vez)
  var ultimo = store.get("ultimoClone", 0), sugere = ultimo == 1 ? 2 : 1;
  var r = perguntar("Abrir em qual clone?" + (ultimo ? "\n(da última vez foi o Clone " + ultimo + "; para revezar, agora seria o Clone " + sugere + ")" : ""), ["Clone 1", "Clone 2"]);
  var n = /2/.test(r) ? 2 : 1;
  store.put("ultimoClone", n);
  etapa("clone", "fazendo", "Clone " + n);
  if (!abrirClone(n)) return false;
  var bb = telaClone();
  if (bb === false) return false;
  etapa("clone", "feito", "Clone " + n);
  etapa("boom", "fazendo");
  var usos = usosClone(n), novo;
  if (!bb) { hist("Clone " + n + ": não tem Boom Beach, vou criar um novo"); novo = true; }
  else if (usos >= MAX_USOS) { hist("Clone " + n + ": o Boom Beach já foi usado " + usos + " de " + MAX_USOS + " vezes, vou criar um novo"); novo = true; }
  else {
    var r2 = perguntar("Clone " + n + ": o Boom Beach já foi usado " + usos + " de " + MAX_USOS + " vezes.\nUsar o mesmo ou criar um novo?", ["O mesmo", "Novo"]);
    novo = /novo/i.test(r2);
  }
  RESP = { email: "", codigo: "", ultimos4: "" };
  abrirPend("email", "E-mail para logar na conta (Supercell ID):\n(pode responder já; o bot continua trabalhando)");
  if (novo) {
    if (bb && !excluirBoomBeach(bb)) return false;
    if (!clonarBoomBeach()) return false;
    usos = 0; salvarUsos(n, 0);
    bb = telaClone();
    if (!bb) { hist("Clonei mas não achei o Boom Beach na tela"); return false; }
  }
  etapa("boom", "feito", (novo ? "novo" : "o mesmo") + ", " + usos + " de " + MAX_USOS + " usos");
  cloneAtual = n;
  etapa("jogo", "fazendo");
  toca(bb.x, bb.y - 45);
  dorme(3000);
  etapa("jogo", "feito");
  return true;
}

// ---------------- começo do jogo ----------------
// Idade 22 → ✓ · Aviso Importante → OK · Privacidade → Aceitar todos · balões → toca na tela ·
// nome GG → Pronto → OK · balões. Coordenadas no jogo (tela cheia), em 1440x900.
var IDADE = { d2: [730, 321], ok: [846, 683], campo: [726, 236] };
var NOME_CAMPO = [719, 296], NOME = "GG";
function creme(img, x, y) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= MW || y >= MH) return false;
  var p = images.pixel(img, x, y);
  return colors.red(p) > 232 && colors.green(p) > 225 && colors.blue(p) > 205;
}
// Balão de conversa: pelo menos 2 linhas de texto com o fundo creme do balão dos dois lados
function eBalao(img, L) {
  var n = 0;
  for (var i = 0; i < L.length; i++) {
    var o = L[i];
    if (o.t.length < 6) continue;
    if (creme(img, o.l - 6, o.y) && creme(img, o.r + 6, o.y)) n++;
  }
  return n >= 2;
}
function comecoDoJogo() {
  etapa("inicio", "fazendo");
  var nomeFeito = false, ultimaAcao = Date.now(), inicio = Date.now(), ultimoAviso = 0, idadeVezes = 0, fezAlgo = false, estavelDesde = 0;
  while (rodando) {
    var img = tela(), L = textos(img), feito = "", balao = false;
    try { balao = eBalao(img, L); } finally { img.recycle(); }
    var t;
    if (achaTexto(L, /estou vendo isto/i) || achaTexto(L, /jogou antes/i)) {
      if (idadeVezes++ < 3) {
        toca(IDADE.d2[0], IDADE.d2[1]); dorme(350); toca(IDADE.d2[0], IDADE.d2[1]); dorme(500);
        toca(IDADE.ok[0], IDADE.ok[1]); feito = "idade 22"; dorme(2000);
      }
    } else if (achaTexto(L, /Aviso Importante/i) && (t = achaTexto(L, /^OK$/i))) {
      toca(t.x, t.y); feito = "Aviso Importante: OK"; dorme(1500);
    } else if (achaTexto(L, /Informa..es de Privacidade/i) && (t = achaTexto(L, /Aceitar/i))) {
      toca(t.x, t.y); feito = "Privacidade: Aceitar todos"; dorme(2000);
    } else if (achaTexto(L, /Seu nome ser/i) && (t = achaTexto(L, /^OK$/i))) {
      toca(t.x, t.y); feito = "Confirmar nome: OK"; nomeFeito = true; dorme(2500);
    } else if (achaTexto(L, /inapropriados/i) || achaTexto(L, /INDICATIVO/i)) {
      toca(NOME_CAMPO[0], NOME_CAMPO[1]); dorme(1200);
      var ok = escrever(NOME);
      log("Nome: escrevi " + NOME + (ok ? "" : " (não consegui escrever no campo)"));
      dorme(1200);
      var i2 = tela(), L2 = textos(i2); i2.recycle();
      var pr = achaTexto(L2, /Pronto/i);
      if (!pr && !achaTexto(L2, /inapropriados/i)) { voltarAndroid(); dorme(1000); i2 = tela(); L2 = textos(i2); i2.recycle(); pr = achaTexto(L2, /Pronto/i); }   // fecha o teclado
      if (pr) { toca(pr.x, pr.y); feito = "Nome " + NOME + ": Pronto"; dorme(2000); }
      else feito = "Nome " + NOME + " (não achei o Pronto)";
    } else if (balao) {
      toca(1100, 150); feito = "balão: toquei na tela"; dorme(1100);   // toca num canto vazio (em cima, à direita)
    }
    if (feito) { log("Começo do jogo: " + feito); ultimaAcao = Date.now(); fezAlgo = true; estavelDesde = 0; continue; }
    var carregando = achaTexto(L, /CARREGANDO/i) || L.length == 0;
    if (carregando) { ultimaAcao = Math.max(ultimaAcao, Date.now() - 30000); estavelDesde = 0; }   // carregando: espera mais
    // Conta "o mesmo" já pronta: se cair direto no jogo (tela deitada, sem telas do tutorial), segue em frente
    else if (!nomeFeito && !fezAlgo) {
      if (!estavelDesde) estavelDesde = Date.now();
      else if (Date.now() - estavelDesde > 6000) { hist("Começo do jogo: a conta já estava pronta (pulei o tutorial)"); etapa("inicio", "feito", "já pronta"); return true; }
    } else estavelDesde = 0;
    // Depois do nome, quando os balões acabam (8 s sem nada), terminou esta parte
    if (nomeFeito && Date.now() - ultimaAcao > 8000) { etapa("inicio", "feito", "nome " + NOME); return true; }
    if (Date.now() - ultimaAcao > 60000) {
      hist("Começo do jogo: 1 min sem reconhecer a tela. Textos: " + L.slice(0, 12).map(function (o) { return o.t; }).join(" | "));
      return false;
    }
    if (Date.now() - ultimoAviso > 15000 && Date.now() - ultimaAcao > 10000) { ultimoAviso = Date.now(); log("(esperando... textos: " + L.slice(0, 8).map(function (o) { return o.t; }).join(" | ") + ")"); }
    checarTravado("começo do jogo", L);
    dorme(350);
  }
  return false;
}

// ---------------- logar na conta (Supercell ID) ----------------
// engrenagem → Supercell ID "Não" → INICIAR SESSÃO → e-mail (do painel) → ENVIAR MENSAGEM →
// código de 6 dígitos (do painel) → ENVIAR
var ENGRENAGEM = [58, 176];
// caixinhas do código, em relação ao botão VOLTAR (1440x900)
var CAIXAS_DX = [-63, 8, 79, 157, 228, 299], CAIXAS_DY = -93;
function lerTela() { var img = tela(), L = textos(img); img.recycle(); return L; }
function esperarTexto(re, ms) {
  var fim = Date.now() + (ms || 15000);
  while (Date.now() < fim) { var L = lerTela(), t = achaTexto(L, re); if (t) return { t: t, L: L }; dorme(300); }
  return null;
}
function logar() {
  etapa("login", "fazendo");
  var email = RESP.email, fim = Date.now() + 600000, ultimo = "", tentGear = 0;
  while (rodando && Date.now() < fim) {
    var _im = tela(), L = textos(_im), _bal = false;
    try { _bal = eBalao(_im, L); } finally { _im.recycle(); }
    var t, feito = "";
    // Balão de conversa aparece no mapa e cobre a engrenagem: fecha tocando num canto vazio e segue.
    if (_bal && !achaTexto(L, /Insira o c.digo/i) && !achaTexto(L, /Inicie sess/i) && !achaTexto(L, /INICIAR SESS/i) && !achaTexto(L, /MEUS JOGOS/i) && !achaTexto(L, /Efeitos sonoros/i)) {
      toca(1100, 150); feito = "balão: fechei para ver a engrenagem"; tentGear = 0; dorme(900);
    } else if ((t = achaTexto(L, /Insira o c.digo de verifica/i))) {
      if (!RESP.codigo) abrirPend("codigo", "Chegou na tela do código. Digite o código de 6 números que chegou em " + email + ":");
      var cod = esperarResp("codigo");
      if (!cod) return false;
      var v = achaTexto(L, /^VOLTAR$/i);
      if (!v) { var r0 = esperarTexto(/^VOLTAR$/i, 5000); v = r0 && r0.t; }
      if (!v) { hist("Login: não achei as caixinhas do código"); return false; }
      // Tenta o código até 5 vezes. Se der erro (código errado/incompleto), limpa e pede outro, sem reiniciar.
      for (var tentCod = 0; tentCod < 5; tentCod++) {
        hist("Código: digitando " + cod);
        for (var i = 0; i < 6; i++) {
          toca(v.x + CAIXAS_DX[i], v.y + CAIXAS_DY); dorme(600);
          var okd = escrever(cod.charAt(i), false);
          if (!okd) { dorme(400); toca(v.x + CAIXAS_DX[i], v.y + CAIXAS_DY); dorme(500); escrever(cod.charAt(i), false); }
          dorme(300);
        }
        dorme(1000);
        // toca em ENVIAR (nunca no VOLTAR)
        var env = null;
        for (var tn = 0; tn < 6 && !env; tn++) {
          var Le = lerTela();
          for (var e = 0; e < Le.length; e++) if (/^\W*ENVIAR\W*$/i.test(Le[e].t) && !/MENSAGEM/i.test(Le[e].t)) env = Le[e];
          if (!env) dorme(500);
        }
        if (env) { hist("Código: tocando em ENVIAR"); toca(env.x, env.y); }
        else { hist("Código: não achei o ENVIAR; toquei à direita do VOLTAR"); toca(v.x + 360, v.y); }
        dorme(3500);
        // Confere o resultado
        var Lr = lerTela();
        var erro = achaTexto(Lr, /Preencha todos/i) || achaTexto(Lr, /^Ops/i) || achaTexto(Lr, /incorret/i) || achaTexto(Lr, /inv.lid/i) || achaTexto(Lr, /n.o confere/i) || achaTexto(Lr, /errad/i);
        var aindaCod = achaTexto(Lr, /Insira o c.digo de verifica/i);
        if (!erro && !aindaCod) { etapa("login", "feito", email); return true; }   // saiu da tela do código = deu certo
        if (erro) {
          hist("Código recusado pelo jogo (" + erro.t + "). Vou limpar e pedir outro.");
          var okbt = achaTexto(Lr, /^OK$/i); if (okbt) { toca(okbt.x, okbt.y); dorme(1200); }
          // limpa as caixinhas
          toca(v.x + CAIXAS_DX[5], v.y + CAIXAS_DY); dorme(400);
          if (!app.apagarCampo || !app.apagarCampo(8)) { for (var c2 = 5; c2 >= 0; c2--) { toca(v.x + CAIXAS_DX[c2], v.y + CAIXAS_DY); dorme(250); if (app.apagarCampo) app.apagarCampo(2); } }
          dorme(600);
          RESP.codigo = "";
          abrirPend("codigo", "O código não foi aceito. Confira e digite o código de 6 números de novo (ou mande outro dos 3):");
          cod = esperarResp("codigo");
          if (!cod) return false;
          continue;
        }
        // ainda na tela do código sem erro: o ENVIAR pode não ter pego; tenta de novo digitando por cima
        hist("Código: ainda na tela, tento de novo");
        if (app.apagarCampo) { toca(v.x + CAIXAS_DX[5], v.y + CAIXAS_DY); dorme(300); app.apagarCampo(8); dorme(400); }
      }
      hist("Login: não consegui confirmar o código depois de várias tentativas. Parei.");
      return false;
    } else if (achaTexto(L, /Inicie sess.o com o seu Supercell/i) || achaTexto(L, /endere.o de e-mail\.?$/i)) {
      if (!RESP.email && !PEND) abrirPend("email", "E-mail para logar na conta (Supercell ID):");
      email = esperarResp("email");
      if (!email) return false;
      etapa("login", "fazendo", email);
      var campo = achaTexto(L, /Insira o seu endere/i) || achaTexto(L, /@/);
      if (campo) toca(campo.x, campo.y);
      else { var en0 = achaTexto(L, /ENVIAR MENSAGEM/i); if (en0) toca(en0.x - 120, en0.y - 100); }
      dorme(1000);
      var ok = escrever(email, false); dorme(1000);
      // só pede ajuda se o e-mail claramente NÃO entrou no campo (procura um pedaço bem distinto)
      if (!ok) {
        var chave = (email.split("@")[0].replace(/[^a-z0-9]/gi, "").toLowerCase()).slice(0, 6);
        var Lc = lerTela(), apareceu = false;
        for (var q = 0; q < Lc.length; q++) if (Lc[q].t.replace(/[^a-z0-9]/gi, "").toLowerCase().indexOf(chave) >= 0) apareceu = true;
        if (!apareceu) {
          hist("Login: não consegui escrever o e-mail no campo");
          perguntar("Não consegui escrever o e-mail. Digite " + email + " no campo do tablet (na mão ou pelo \"controlar\" do painel) e depois toque em Pronto.", ["Pronto"]);
        }
      }
      var r2 = esperarTexto(/ENVIAR MENSAGEM/i, 3000);
      if (!r2) { voltarAndroid(); dorme(1000); r2 = esperarTexto(/ENVIAR MENSAGEM/i, 4000); }   // fecha o teclado
      if (r2) { toca(r2.t.x, r2.t.y); feito = "e-mail " + email + ": ENVIAR MENSAGEM"; dorme(3000); }
      else feito = "escrevi o e-mail mas não achei o ENVIAR MENSAGEM";
    } else if ((t = achaTexto(L, /INICIAR SESS/i))) {
      toca(t.x, t.y); feito = "INICIAR SESSÃO COM O SUPERCELL ID"; dorme(2500);
    } else if (achaTexto(L, /Alternar conta/i) || achaTexto(L, /MEUS JOGOS/i)) {
      // painel da conta aberto = já está logado
      hist("Login: já estava logado (painel da conta aberto)");
      etapa("login", "feito", email || "já logado");
      return true;
    } else if (achaTexto(L, /Supercell ID/i) && (achaTexto(L, /Efeitos sonoros/i) || achaTexto(L, /Idioma/i))) {
      var sid = achaTexto(L, /^Supercell ID$/i);
      var botao = null;   // o botão logo abaixo do "Supercell ID" (diz "Sim" se logado, "Não" se não)
      for (var j = 0; j < L.length; j++) if (/^(ID\s*)?(Sim|N.o)$/i.test(L[j].t) && sid && L[j].y > sid.y && L[j].y < sid.y + 70) botao = L[j];
      if (botao && /sim/i.test(botao.t)) {
        hist("Login: a conta já está logada (Supercell ID: Sim)");
        etapa("login", "feito", email || "já logado");
        return true;
      }
      if (botao) { toca(botao.x, botao.y); feito = "Configurações: Supercell ID (Não)"; }
      else if (sid) { toca(sid.x, sid.y + 40); feito = "Configurações: botão abaixo de Supercell ID"; }
      dorme(2500);
    } else if (tentGear < 10) {
      tentGear++; toca(ENGRENAGEM[0], ENGRENAGEM[1]); feito = "engrenagem"; dorme(2000);
    }
    if (feito) { log("Login: " + feito); continue; }
    var tx = L.slice(0, 10).map(function (o) { return o.t; }).join(" | ");
    if (tx != ultimo) { ultimo = tx; log("(login: esperando... textos: " + tx + ")"); }
    checarTravado("login", L);
    dorme(350);
  }
  if (rodando) hist("Login: demorou demais (10 min). Parei.");
  return false;
}

// ---------------- depois do login: confirmar, abrir proteção, ler códigos restantes ----------------
var GEAR_JOGO = [58, 176];       // engrenagem do jogo (abaixo do perfil)
var GEAR_PAINEL = [983, 74];     // engrenagem do painel do Supercell ID (canto de cima à esquerda) - medido no print
// Lê "Códigos de recuperação restantes: N" e "Número: +1332777****"
function lerProtecao(L) {
  var rest = null, num = null;
  for (var i = 0; i < L.length; i++) {
    var t = L[i].t;
    var m = t.match(/restantes?\s*:?\s*(\d+)/i); if (m) rest = parseInt(m[1]);
    var n = t.match(/N.mero\s*:?\s*([+\d*]{4,})/i); if (n) num = n[1];
  }
  return { rest: rest, num: num };
}
function proteçao() {
  etapa("protecao", "fazendo");
  // fase: "jogo" (chegar até o Supercell ID) → "painel" (toquei no Sim, esperando o painel da conta) → "config" (toquei na engrenagem do painel, procurando a Proteção)
  // As Configurações do jogo podem continuar visíveis atrás do painel: por isso, nas fases painel/config, não toca em mais nada do jogo.
  var fase = "jogo", desde = 0, fim = 0, ultimo = "";
  var confirmou = false, nSim = 0, nGear = 0, nJogo = 0, nBalao = 0, rolou = 0, rolouProt = 0, voltas = 0, bestRest = null, bestNum = null;
  function zerar() { fase = "jogo"; nSim = nGear = nJogo = nBalao = rolou = rolouProt = voltas = 0; bestRest = null; bestNum = null; fim = Date.now() + 120000; }
  function resumo(L) { return L.slice(0, 25).map(function (o) { return o.t; }).join(" | "); }
  function rolar() { swipe(1100 * SX, 650 * SY, 1100 * SX, 470 * SY, 700); dorme(1000); }   // curtinho, para não passar da Proteção
  // travou: salva o print e pergunta no painel, em vez de ficar repetindo toque
  function ajuda(motivo, L) {
    hist("Proteção: travei (" + motivo + "). Textos: " + resumo(L));
    salvarTelaDesconhecida("proteção: " + motivo, L);
    var r = perguntar("Travei na proteção (" + motivo + ").\nDeixe o tablet na tela \"Proteção da conta\" (na mão ou pelo \"controlar\") e toque em Pronto, que eu continuo daí.", ["Pronto", "Parar"]);
    if (!/Pronto/i.test(String(r))) return false;
    zerar(); return true;
  }
  zerar();
  while (rodando) {
    var img = tela(), L = textos(img), balao = false, t;
    try { balao = eBalao(img, L); } finally { img.recycle(); }
    if (Date.now() > fim) { if (ajuda("demorou demais", L)) continue; return null; }

    // 1) já estamos na tela de proteção?
    if (achaTexto(L, /Prote..o da conta/i) || achaTexto(L, /recupera..o restantes/i) || achaTexto(L, /restantes?\s*:?\s*\d/i)) {
      var p = lerProtecao(L);
      if (p.rest !== null) bestRest = p.rest;
      if (p.num !== null) bestNum = p.num;
      // o "Número: +...****" costuma ficar cortado embaixo: rola um pouco para lê-lo também
      if ((bestRest === null || bestNum === null) && rolouProt < 6) {
        rolouProt++; log("Proteção: rolando para ler restantes/número (" + rolouProt + ")"); rolar(); continue;
      }
      if (bestRest === null) { if (ajuda("não achei os códigos restantes", L)) continue; return null; }
      var pf = { rest: bestRest, num: bestNum };
      hist("Proteção: códigos restantes = " + pf.rest + (pf.num ? ", número " + pf.num : " (número não lido)"));
      etapa("protecao", "feito", pf.rest + " código(s)" + (pf.num ? " · " + pf.num : ""));
      store.put("protecao", pf);
      return pf;
    }
    // 2) confirmação do login
    if (!confirmou && (t = achaTexto(L, /SIM,?\s*INICIAR/i))) {
      confirmou = true; log("Proteção: SIM, INICIAR SESSÃO"); toca(t.x, t.y); dorme(3000); continue;
    }
    // 3) painel da conta aberto: toca na engrenagem dele (quantas vezes precisar, não só uma)
    if (achaTexto(L, /MEUS JOGOS/i)) {
      if (++nGear > 4) { if (ajuda("a engrenagem do painel do ID não abriu", L)) continue; return null; }
      log("Proteção: engrenagem do painel do ID (" + nGear + ")");
      toca(GEAR_PAINEL[0], GEAR_PAINEL[1]); fase = "config"; rolou = 0; dorme(2500); continue;
    }
    // 4) dentro das configurações do ID: só rola procurando a Proteção
    if (fase == "config" || achaTexto(L, /Alternar conta/i)) {
      // se caí nas Configurações do JOGO (Música/Efeitos/Jogabilidade) e não nas do ID, a engrenagem não pegou: reabre pelo Supercell ID
      var ehConfigJogo = (achaTexto(L, /Efeitos sonoros/i) || achaTexto(L, /M.sica/i) || achaTexto(L, /Op..es de jogabilidade/i))
                         && !achaTexto(L, /Alternar conta/i) && !achaTexto(L, /Prote..o da conta/i);
      if (ehConfigJogo) {
        if (++voltas >= 3) { if (ajuda("a engrenagem não abriu o painel do ID", L)) continue; return null; }
        hist("Proteção: caí nas Configurações do jogo (a engrenagem não pegou). Reabrindo pelo Supercell ID.");
        fase = "jogo"; rolou = 0; nGear = 0; continue;
      }
      fase = "config";
      if (rolou == 0) hist("Proteção: abri as configurações do ID. Textos: " + resumo(L));
      if (++rolou <= 8) { log("Proteção: procurando \"Proteção da conta\" (" + rolou + ")"); rolar(); continue; }
      if (++voltas >= 2) { if (ajuda("não achei \"Proteção da conta\"", L)) continue; return null; }
      salvarTelaDesconhecida("proteção: configurações do ID", L);
      fase = "jogo"; rolou = 0; continue;
    }
    // 5) toquei no Sim: espera o painel da conta aparecer, sem tocar em nada
    if (fase == "painel") {
      if (Date.now() - desde < 8000) { dorme(500); continue; }
      hist("Proteção: o painel do ID não apareceu. Textos: " + resumo(L));
      fase = "jogo";
    }
    var conf = achaTexto(L, /Supercell ID/i) && (achaTexto(L, /Efeitos sonoros/i) || achaTexto(L, /Idioma/i));
    if (conf) {
      // 6) Configurações do jogo: Supercell ID "Sim" (verde) → abre o painel do ID
      if (++nSim > 3) { if (ajuda("toquei no Supercell ID e o painel não abriu", L)) continue; return null; }
      var sid = achaTexto(L, /^Supercell ID$/i) || achaTexto(L, /Supercell ID/i), sim = null;
      for (var j = 0; j < L.length; j++) if (/^(ID\s*)?Sim$/i.test(L[j].t) && L[j].y > sid.y && L[j].y < sid.y + 70) sim = L[j];
      log("Proteção: " + (sim ? "Supercell ID (Sim)" : "abaixo de Supercell ID") + " (" + nSim + ")");
      if (sim) toca(sim.x, sim.y); else toca(sid.x, sid.y + 40);
      fase = "painel"; desde = Date.now(); dorme(2000); continue;
    }
    // 7) balão de conversa (AMIGOS, Idioma etc. são painéis claros, não balões)
    if (balao && !achaTexto(L, /AMIGOS|Efeitos sonoros|Idioma|Supercell ID/i)) {
      if (++nBalao > 8) { if (ajuda("parece balão, mas não fecha", L)) continue; return null; }
      log("Proteção: balão: toquei na tela (" + nBalao + ")"); toca(1100, 150); dorme(1100);
    } else {
      // 8) jogo
      if (++nJogo > 6) { if (ajuda("a engrenagem do jogo não abriu as Configurações", L)) continue; return null; }
      log("Proteção: engrenagem do jogo (" + nJogo + ")"); toca(GEAR_JOGO[0], GEAR_JOGO[1]); dorme(2000);
    }
    var tx = resumo(L);
    if (tx != ultimo) { ultimo = tx; log("(proteção: textos que eu via: " + tx + ")"); }
  }
  return null;
}

// ---------------- suporte: proteção → X → Ajuda → 3 tracinhos → Deixe sua mensagem → opções ----------------
var X_PAINEL = [[1394, 74], [1394, 74], [925, 73]];     // X do painel do ID (medido no print); o último é logo fora do painel, que também fecha
// Acha o botão de 3 tracinhos: 3 barras horizontais iguais e igualmente espaçadas, com fundo liso em volta.
// yTit = altura do título "Boom Beach Suporte" (avisos em cima empurram o cabeçalho para baixo).
function acharTracinhos(img, yTit) {
  var PASSO = 4, cands = [];
  function perto(a, b) { return Math.abs(a - b) <= 22; }
  function varrer(x0, x1, y0, y1) {
    y0 = Math.max(0, Math.round(y0)); y1 = Math.min(MH, Math.round(y1));
    var cols = [], n = y1 - y0, x, y, c;
    for (x = x0; x < x1; x += PASSO) {
      var v = [];
      for (y = y0; y < y1; y++) { var p = images.pixel(img, x, y); v.push((colors.red(p) * 3 + colors.green(p) * 6 + colors.blue(p)) / 10); }
      cols.push(v);
    }
    // na coluna c, centrado em y: barra em y-d, y, y+d e fundo no meio e por fora
    function barra(v, y, d) {
      var m = Math.round(d / 2), f = Math.round(d * 1.5);
      if (y - f < 0 || y + f >= n) return false;
      var b = v[y], g = v[y - m];
      return Math.abs(b - g) >= 30 && perto(v[y - d], b) && perto(v[y + d], b) && perto(v[y + m], g) && perto(v[y - f], g) && perto(v[y + f], g);
    }
    function fundo(v, y, d) { var g = v[y]; return perto(v[y - d], g) && perto(v[y + d], g) && perto(v[y - Math.round(d / 2)], g) && perto(v[y + Math.round(d / 2)], g); }
    for (var d = 5; d <= 20; d++) for (y = Math.ceil(d * 1.5); y < n - d * 1.5; y++) {
      for (c = 0; c < cols.length; c++) {
        if (!barra(cols[c], y, d)) continue;
        var a = c; while (c + 1 < cols.length && barra(cols[c + 1], y, d)) c++;
        var larg = (c - a + 1) * PASSO;
        if (larg < 14 || larg > 72 || larg < d * 1.6 || a < 2 || c + 2 >= cols.length) continue;
        if (!fundo(cols[a - 2], y, d) || !fundo(cols[c + 2], y, d)) continue;   // letras como "E" têm haste do lado: não servem
        cands.push([x0 + (a + c) / 2 * PASSO, y0 + y, larg]);
      }
    }
  }
  varrer(0, MW, 0, 200);                                     // cabeçalho no topo
  if (!cands.length && yTit) varrer(0, MW, yTit - 90, yTit + 90);   // cabeçalho na altura do título
  if (!cands.length) { varrer(0, 200, 170, MH); varrer(MW - 200, MW, 170, MH); }   // cantos
  if (!cands.length) return null;
  cands.sort(function (p, q) { return q[2] - p[2]; });        // o mais largo
  return [cands[0][0], cands[0][1]];
}
// o texto mais de baixo (na conversa, a opção já escolhida pode ficar repetida mais em cima)
function achaUltimo(L, re) { var m = null; for (var i = 0; i < L.length; i++) if (re.test(L[i].t) && (!m || L[i].y > m.y)) m = L[i]; return m; }
// O leitor às vezes gruda palavras ou troca acento ("Acessoà conta"): compara sem espaços, acentos e pontuação
function compacto(t) {
  return String(t).toLowerCase().replace(/[àáâãäā]/g, "a").replace(/[èéêëē]/g, "e").replace(/[ìíîï]/g, "i").replace(/[òóôõö]/g, "o").replace(/[ùúûü]/g, "u").replace(/ç/g, "c").replace(/[^a-z0-9]/g, "");
}
function junto(re) {
  return {
    test: function (t) { return re.test(compacto(t)); },
    // em que ponto da linha (0 a 1) fica o meio da frase: o leitor pode juntar duas opções lado a lado numa linha só
    meio: function (t) {
      var ini = [], c = "", i, k;
      t = String(t);
      for (i = 0; i < t.length; i++) { var q = compacto(t.charAt(i)); for (k = 0; k < q.length; k++) { c += q.charAt(k); ini.push(i); } }
      var m = re.exec(c); if (!m) return 0.5;
      return ((ini[m.index] + ini[m.index + m[0].length - 1] + 1) / 2) / t.length;
    }
  };
}
// o começo das frases é opcional porque a bolinha "BB" pode cobrir a ponta esquerda da lista
var RE_SUP = {
  mensagem: junto(/deixea?(sua|uma)mensagem/),
  acesso: junto(/esso.{0,2}contae?supercell/),
  usei: junto(/(conta)?que(eu)?useipara/),
  continuar: junto(/^(bb)?(con)?tinuar(?=.{0,2}(voltar)?$)/),
  ativei: junto(/(ti)?veiporconta/)
};
var RE_LISTA = junto(/selecioneumaresposta/);
// Na conversa, as opções ficam embaixo de "Selecione uma resposta"; o que está acima é conversa antiga
function opcoes(L) {
  var cab = achaTexto(L, RE_LISTA);
  return cab ? L.filter(function (o) { return o.y > cab.y + 10; }) : L;
}
function esperarOpcao(re, ms) {
  var fim = Date.now() + ms;
  while (Date.now() < fim) { if (achaTexto(opcoes(lerTela()), re)) return true; dorme(300); }
  return false;
}
// Só devolve a opção quando ela fica no MESMO lugar por pelo menos 4 segundos (a lista pode estar subindo/descendo)
function opcaoParada(re, ms) {
  var fim = Date.now() + ms, antes = null, desde = 0;
  while (Date.now() < fim) {
    var o = achaUltimo(opcoes(lerTela()), re);
    var igual = o && antes && Math.abs(o.y - antes.y) <= 4 && Math.abs(o.x - antes.x) <= 6;
    if (!igual) desde = Date.now();
    else if (Date.now() - desde >= 4000) return o;
    antes = o; dorme(400);
  }
  return null;
}
// Toca em cima das palavras da própria opção, fugindo da bolinha "BB" (ponta esquerda)
function tocaOpcao(o, re, nome) {
  var x = o.l + (o.r - o.l) * re.meio(o.t);
  x = Math.max(x, Math.min(o.r - 4, 110));
  hist("Suporte: " + nome + " (toquei em " + Math.round(x) + "," + Math.round(o.y) + ", li \"" + o.t + "\")");
  toca(x, o.y);
}
function suporte(avisoCod) {
  ACEITA_EM_PE = true;
  try { return suportePassos(avisoCod); }
  finally { ACEITA_EM_PE = false; MW = LADO_MAIOR; MH = LADO_MENOR; }
}
// guarda o print da tela logo antes de cada toque na conversa (suporte_1.jpg, suporte_2.jpg...)
var nAntes = 0;
function salvarAntes(nome) {
  try { files.ensureDir(PASTA_BOOM); var im = tela(), f = "suporte_" + (++nAntes) + ".jpg"; images.save(im, PASTA_BOOM + f, "jpg", 85); im.recycle(); log("(print antes de \"" + nome + "\": " + f + ")"); } catch (e) { log("(sem print: " + e + ")"); }
}
function suportePassos(avisoCod) {
  nAntes = 0;
  etapa("suporte", "fazendo");
  function resumo(L) { return L.slice(0, 25).map(function (o) { return o.t; }).join(" | "); }
  function travei(motivo, oQue) {
    var L = lerTela();
    hist("Suporte: travei (" + motivo + "). Textos: " + resumo(L));
    salvarTelaDesconhecida("suporte: " + motivo, L);
    var r = perguntar("Travei no suporte (" + motivo + ").\n" + oQue + " (na mão ou pelo \"controlar\") e toque em Pronto, que eu continuo daí.", ["Pronto", "Parar"]);
    return /Pronto/i.test(String(r));
  }
  var nX = 0, nAjuda = 0, nMenu = 0, nJogo = 0, desdeAjuda = 0, fim = Date.now() + 120000;
  function zerar() { nX = nAjuda = nMenu = nJogo = 0; fim = Date.now() + 120000; }
  // Parte 1: até aparecer "Deixe sua mensagem" (ou já as opções da conversa)
  while (rodando) {
    var img = tela(), L = textos(img), tr = null, t;
    var noPainel = achaTexto(L, /MEUS JOGOS/i);
    var naProtecao = achaTexto(L, /Prote..o da conta|recupera..o restantes|Alternar conta/i);
    var configJogo = achaTexto(L, /Efeitos sonoros|Op..es de jogabilidade/i);
    if (!desdeAjuda && achaTexto(L, /Beach\s+Suporte/i)) desdeAjuda = Date.now();   // já começou na página do suporte
    var chegou = achaTexto(L, RE_SUP.mensagem) || achaTexto(L, RE_LISTA) || achaTexto(L, RE_SUP.acesso) || achaTexto(L, RE_SUP.usei) || achaTexto(L, RE_SUP.ativei);
    try { if (!chegou && desdeAjuda && !noPainel && !naProtecao && !configJogo) { var tit = achaTexto(L, /Beach\s+Suporte/i); tr = acharTracinhos(img, tit ? tit.y : 0);
      // não viu o desenho, mas o título está na tela em pé: o botão fica na mesma altura, no canto direito (medido no print)
      if (!tr && tit && MH > MW && Date.now() - desdeAjuda > 8000) tr = [869, tit.y]; } } finally { img.recycle(); }
    if (chegou) break;
    var erro = null, manda = "";
    if (Date.now() > fim) { erro = "demorou demais"; manda = "Deixe na tela com o botão azul \"Deixe sua mensagem\""; }
    else if (noPainel || naProtecao) {   // o X fecha tudo direto, sem precisar da setinha de voltar
      if (nX >= X_PAINEL.length) { erro = "o X do painel não fechou"; manda = "Feche o painel do Supercell ID"; }
      else { var q = X_PAINEL[nX++]; log("Suporte: X do painel (" + nX + ")"); toca(q[0], q[1]); dorme(2000); continue; }
    } else if (configJogo) {
      t = achaTexto(L, /^Ajuda$/i);
      if (!t || ++nAjuda > 3) { erro = t ? "o botão Ajuda não abriu" : "não achei o botão Ajuda"; manda = "Toque no botão azul Ajuda"; desdeAjuda = Date.now(); }
      else { log("Suporte: Ajuda (" + nAjuda + ")"); toca(t.x, t.y); desdeAjuda = Date.now(); dorme(3500); continue; }
    } else if (desdeAjuda) {
      if (tr && nMenu < 3) { nMenu++; log("Suporte: 3 tracinhos em " + Math.round(tr[0]) + "," + Math.round(tr[1]) + " (" + nMenu + ")"); toca(tr[0], tr[1]); dorme(2500); continue; }
      if (nMenu < 3 && Date.now() - desdeAjuda < 25000) { dorme(700); continue; }   // ainda carregando
      erro = nMenu ? "toquei nos 3 tracinhos e o menu não abriu" : "não achei os 3 tracinhos"; manda = "Abra o menu dos 3 tracinhos";
    } else {
      if (++nJogo > 3) { erro = "não reconheci a tela"; manda = "Toque no botão azul Ajuda"; desdeAjuda = Date.now(); }
      else { log("Suporte: engrenagem do jogo (" + nJogo + ")"); toca(GEAR_JOGO[0], GEAR_JOGO[1]); dorme(2500); continue; }
    }
    if (!travei(erro, manda)) return false;
    if (desdeAjuda) desdeAjuda = Date.now();
    zerar();
  }
  // Parte 2: toca em cada opção e só segue quando a próxima aparecer
  var passos = [
    { re: RE_SUP.mensagem, nome: "Deixe sua mensagem", prox: RE_SUP.acesso, espera: 45000 },
    { re: RE_SUP.acesso, nome: "Acesso à conta Supercell ID", prox: RE_SUP.usei, espera: 25000 },
    { re: RE_SUP.usei, nome: "A conta que usei para entrar em contato", prox: RE_SUP.continuar, espera: 25000 },
    { re: RE_SUP.continuar, nome: "Continuar", prox: RE_SUP.ativei, espera: 25000 }
  ];
  var k = 0, L2 = opcoes(lerTela());
  if (!achaTexto(L2, RE_SUP.mensagem)) for (var j = passos.length - 1; j >= 0; j--) if (achaTexto(L2, passos[j].prox)) { k = j + 1; break; }   // já está mais adiante
  for (; k < passos.length && rodando; k++) {
    var ps = passos[k], ok = false;
    while (rodando && !ok) {
      var alvo = null, ate = Date.now() + 15000;
      while (rodando && Date.now() < ate) { var La = opcoes(lerTela()); if (!(k == 0 && achaTexto(La, ps.re)) && achaTexto(La, ps.prox)) { ok = true; break; } alvo = achaUltimo(La, ps.re); if (alvo) break; dorme(500); }
      if (ok) break;
      if (alvo) {
        salvarAntes(ps.nome);
        alvo = opcaoParada(ps.re, 30000);
        if (!alvo) { if (!travei("\"" + ps.nome + "\" não parou no lugar", "Toque em \"" + ps.nome + "\"")) return false; continue; }
        tocaOpcao(alvo, ps.re, ps.nome); dorme(1500);
        if (esperarOpcao(ps.prox, ps.espera)) { ok = true; break; }
      }
      if (alvo && ps.re === RE_SUP.usei && achaTexto(lerTela(), junto(/^umaoutraconta$|baseperdida/))) {
        hist("Suporte: ⚠ entrou em \"Uma outra conta\" em vez de \"A conta que usei para entrar em contato\". Parei para não seguir no caminho errado.");
        salvarTelaDesconhecida("suporte: entrou em Uma outra conta", lerTela());
        return false;
      }
      // não repete o toque sozinho: na conversa, um toque a mais pode escolher outra opção
      if (!travei(alvo ? "toquei em \"" + ps.nome + "\" e a próxima opção não apareceu" : "não achei \"" + ps.nome + "\"", "Toque em \"" + ps.nome + "\"")) return false;
    }
  }
  if (!rodando) return false;
  // Esta é uma declaração ao suporte e não dá para desfazer: confirma no painel, conta por conta
  var r = perguntar((avisoCod ? avisoCod + "\n\n" : "") + "O suporte quer saber quem ativou a proteção desta conta.\nFoi você mesmo que ativou?", ["Sim, eu ativei", "Não fui eu"]);
  hist("Quem ativou a proteção: " + r);
  if (!/^Sim/i.test(String(r))) { hist("Suporte: parei nas opções, sem responder."); return false; }
  while (rodando) {
    salvarAntes("Eu ativei");
    var at = opcaoParada(RE_SUP.ativei, 30000);
    if (at) { tocaOpcao(at, RE_SUP.ativei, "Eu ativei por conta própria"); dorme(3000); break; }
    if (!travei("não achei \"Eu ativei por conta própria\"", "Deixe essa opção aparecendo na tela, sem tocar nela,")) return false;
  }
  hist("Suporte: textos depois da última opção: " + resumo(lerTela()));
  etapa("suporte", "feito");
  return true;
}

// No fim: só conta 1 uso se você confirmar no painel que o suporte deu certo
function concluir() {
  if (!cloneAtual) return;
  PEND = null;
  etapa("concluir", "fazendo");
  var r = perguntar("Clone " + cloneAtual + ": o suporte deu certo?\n\"Concluído\" conta 1 uso neste Boom Beach (agora " + usosClone(cloneAtual) + " de " + MAX_USOS + ").", ["Concluído", "Não deu certo (não conta)"]);
  if (/^Conclu/i.test(r)) {
    var u = usosClone(cloneAtual) + 1; salvarUsos(cloneAtual, u);
    etapa("concluir", "feito", "uso " + u + " de " + MAX_USOS);
  } else {
    etapa("concluir", "erro", "não contou uso");
    hist("Suporte não concluído · Clone " + cloneAtual + ": não contei uso (continua " + usosClone(cloneAtual) + " de " + MAX_USOS + ")");
  }
}

// ---------------- loop ----------------
function bot() {
  try {
    hist("===== Suporte Boom Beach iniciado (" + VERSAO_SCRIPT + ") =====");
    cloneAtual = 0; zerarEtapas();
    // De onde começar? (para testar sem refazer login toda vez numa conta já logada)
    var de = perguntar("De onde começar?", ["Do começo (abrir clone + login)", "Já está logado: ir direto para a proteção/códigos", "Só o suporte (já passei dos códigos)"]);
    var soProtecao = /proteç|proteÇ|logado|direto/i.test(de);
    var p = null;
    if (/^Só o suporte/i.test(de)) {
      hist("Começando direto no suporte.");
      cloneAtual = store.get("ultimoClone", 1) || 1;
      for (var e0 = 0; e0 < ETAPAS.length && ETAPAS[e0].id != "suporte"; e0++) etapa(ETAPAS[e0].id, "pulado");
      if (!suporte()) errarAtual("não deu (veja o histórico)");
      else hist("Parei aqui: me ensine o que fazer depois de \"Eu ativei por conta própria\".");
    } else if (soProtecao) {
      hist("Começando direto na proteção (conta já logada, jogo já aberto).");
      cloneAtual = store.get("ultimoClone", 1) || 1;
      etapa("clone", "pulado"); etapa("boom", "pulado"); etapa("jogo", "pulado"); etapa("inicio", "pulado"); etapa("login", "pulado");
      p = proteçao();
      if (!p) errarAtual("não deu (veja o histórico)");
    } else if (!prepararBoomBeach()) {
      errarAtual("não deu (veja o histórico)");
    } else {
      if (!comecoDoJogo()) errarAtual("não deu (veja o histórico)");
      else if (!logar()) errarAtual("não deu (veja o histórico)");
      else { p = proteçao(); if (!p) errarAtual("não deu (veja o histórico)"); }
    }
    if (p) {
      var numTxt = p.num ? p.num : "(não consegui ler)";
      var r = perguntar("Proteção da conta:\n• Códigos restantes: " + p.rest + "\n• Número: " + numTxt + "\n\nExcluir os 3 códigos?", ["Sim, excluir os 3", "Não"]);
      hist("Você escolheu: " + r);
      // sempre pede os 4 últimos dígitos do número (vão ser necessários mais pra frente)
      var d4 = "";
      while (rodando) {
        var resp = perguntarTexto("Número da conta: " + numTxt + "\nDigite os 4 ÚLTIMOS dígitos desse número (os que aparecem como ****):");
        var so = String(resp).replace(/\D/g, "");
        if (so.length == 4) { d4 = so; break; }
        if (!rodando) break;
        toast("Preciso de 4 números");
      }
      if (d4) {
        RESP.ultimos4 = d4; store.put("ultimos4", d4);
        var completo = p.num ? p.num.replace(/\*+/g, d4) : "****" + d4;
        hist("4 últimos dígitos: " + d4 + "  ·  número completo: " + completo);
      }
      var avisoCod = "";
      if (/^Sim/i.test(String(r))) {
        // o passo a passo de excluir os códigos ainda não foi ensinado: segue para o suporte e avisa antes da última resposta
        etapa("cod1", "pulado", "falta ensinar"); etapa("cod2", "pulado", "falta ensinar"); etapa("cod3", "pulado", "falta ensinar");
        hist("⚠ Os 3 códigos NÃO foram excluídos: essa parte ainda falta me ensinar. Seguindo para o suporte.");
        avisoCod = "⚠ ATENÇÃO: os 3 códigos ainda NÃO foram excluídos.";
      } else { etapa("cod1", "pulado"); etapa("cod2", "pulado"); etapa("cod3", "pulado"); }
      if (!suporte(avisoCod)) errarAtual("não deu (veja o histórico)");
      else hist("Parei aqui: me ensine o que fazer depois de \"Eu ativei por conta própria\".");
    }
    // "O suporte deu certo?" (concluir) só volta quando o passo a passo estiver completo até o fim
  } catch (e) {
    if (String(e).indexOf("parado") < 0) { hist("Erro: " + e); errarAtual("erro"); }
    else { hist("Parado por você"); errarAtual("parado"); }
  } finally {
    PEND = null; try { __n.perguntaFechar(); } catch (e) {}
    rodando = false;
    status("Parado");
    atualizarBolha();
  }
}

// ---------------- janela (bolinha + painel) ----------------
// Fecha qualquer bolha/janela de uma execução anterior que tenha ficado na tela (evita 2 bolhas)
try { floaty.closeAll(); } catch (e) {}
var bolha = floaty.rawWindow('<frame><button id="b" text="BB ▶" w="58" h="58" textSize="12sp" textStyle="bold" textColor="#FFFFFF" bg="#CC1565C0" visibility="gone"/><button id="bR" text="BB ■" w="58" h="58" textSize="12sp" textStyle="bold" textColor="#FFFFFF" bg="#CCC62828"/></frame>');
var painel = floaty.rawWindow('<frame><card id="cartao" w="420" cardCornerRadius="14dp" cardBackgroundColor="#F7FFFFFF" cardElevation="12dp"><vertical padding="14 8">' +
  '<text text="Suporte Boom Beach · responda as perguntas no painel" textSize="14sp" textStyle="bold" textColor="#1565C0"/>' +
  '<text id="st" text="Parado" textSize="12sp" textColor="#333333" marginTop="4"/>' +
  '<horizontal marginTop="6">' +
  '<button id="iniciar" text="▶ INICIAR" w="190" h="44" textSize="15sp" textColor="#FFFFFF" bg="#1565C0"/>' +
  '<button id="fechar" text="Minimizar" w="190" h="44" marginLeft="10" textSize="14sp"/>' +
  '</horizontal>' +
  '</vertical></card></frame>');
function status(m) { ui.run(function () { try { painel.st.setText(String(m)); } catch (e) {} }); }
function exibir(w) { w.setSize(-2, -2); w.setTouchable(true); }
function esconder(w) { w.setTouchable(false); w.setSize(1, 1); w.setPosition(0, 0); }
function telaAtual() { try { return { w: __n.devW(), h: __n.devH() }; } catch (e) { var d = context.getResources().getDisplayMetrics(); return { w: d.widthPixels, h: d.heightPixels }; } }
function atualizarBolha() {
  ui.run(function () {
    try { if (app.marcarRodando) app.marcarRodando(rodando); } catch (e) {}
    bolha.b.setVisibility(rodando ? 0 : 8);
    bolha.bR.setVisibility(rodando ? 8 : 0);
    painel.iniciar.setText(rodando ? "■ PARAR" : "▶ INICIAR");
  });
}
function mostrarPainel() {
  ui.run(function () { esconder(bolha); bolhaVisivel = false; painel.cartao.setVisibility(4); exibir(painel); });
  setTimeout(function () {
    ui.run(function () {
      var t = telaAtual(), w = painel.getWidth(), h = painel.getHeight();
      painel.setPosition(Math.max(0, Math.round((t.w - w) / 2)), Math.max(0, Math.min(Math.round((t.h - h) / 2), t.h - h - 10)));
    });
    setTimeout(function () { ui.run(function () { painel.cartao.setVisibility(0); }); }, 60);
  }, 200);
}
var bolhaVisivel = false, telaBolha = "";
function posicionarBolha() {
  var t = telaAtual();
  telaBolha = t.w + "x" + t.h;
  var h = 0; try { h = bolha.getHeight(); } catch (e) {}
  bolha.setPosition(0, Math.max(0, Math.round(t.h * 0.5 - h / 2)));
}
function minimizar() { ui.run(function () { esconder(painel); exibir(bolha); bolhaVisivel = true; posicionarBolha(); }); }
function tentarIniciar() {
  if (botThread && botThread.isAlive()) { toast("Ainda parando, tente de novo"); return; }
  rodando = true; atualizarBolha(); minimizar();
  botThread = threads.start(bot);
}
ui.run(function () {
  esconder(bolha);
  bolha.b.click(function () { mostrarPainel(); });
  bolha.bR.click(function () { mostrarPainel(); });
  painel.fechar.click(function () { minimizar(); });
  painel.iniciar.click(function () {
    if (rodando) { rodando = false; status("Parado"); atualizarBolha(); return; }
    tentarIniciar();
  });
});
var AUTO = false;
try { AUTO = app.autoIniciar ? app.autoIniciar() : false; } catch (e) {}
if (AUTO) setTimeout(function () { ui.run(function () { tentarIniciar(); }); }, 800);
else setTimeout(function () { minimizar(); toast("Suporte Boom Beach pronto: toque na bolinha e em INICIAR"); }, 500);
setInterval(function () {
  ui.run(function () {
    try { var t = telaAtual(); if (bolhaVisivel && (t.w + "x" + t.h) != telaBolha) posicionarBolha(); } catch (e) {}
  });
}, 1000);   // (também mantém o script vivo)
