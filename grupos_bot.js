// ============================================================
//  Postar nos Grupos — assistente para divulgar anúncio em grupos do Facebook
//  Guarda os grupos e o anúncio no aparelho, abre um grupo por vez no app do
//  Facebook, toca no campo, coloca o texto e toca em Concluir. Quem confere e toca em Postar é a pessoa.
//  Os grupos ficam só no aparelho (não vão para o GitHub).
// ============================================================
var VERSAO_SCRIPT = "grupos-15";
console.log("Postar nos Grupos: carregando (" + VERSAO_SCRIPT + ")");
var store = storages.create("grupos_bot");
var grupos = store.get("grupos", []) || [];        // [{id, nome, url, regra, cat, feito}]
var anuncio = store.get("anuncio", "") || "";

// --- ANUNCIO PADRAO (v15) ---
(function () {
  if (!store.get("anuncio_supercel_v15", false)) {
    store.put("anuncio", "🔥 COMPRA, VENDA E MEDIAÇÃO DE CONTAS SUPERCELL 🔥\n\n🎮 Clash of Clans | Clash Royale | Brawl Stars\nGaranta sua conta com segurança, agilidade e acompanhamento da equipe.\n\n✅ Contas variadas e oportunidades diárias\n🛡️ Mediação segura para comprar ou vender sem dor de cabeça\n⚡ Atendimento rápido e transparente\n\n👉 Acesse o site e confira:\n\nhttps://www.reigames.com.br");
    store.put("anuncio_supercel_v15", true);
    anuncio = store.get("anuncio", "") || "";
  }
})();


var catAtual = store.get("catAtual", "") || "";      // "" = todas as categorias
var pulados = [], atual = null, aberto = false, janela = null, ocupado = false;
var agenda = store.get("agenda", null) || { ligado: false, hora: "06:00", cat: "Supercel", desde: 0 };   // o app lê "agenda" para abrir no horário
// Auto-abrir o Facebook no horário foi DESATIVADO: o bot que você deixar no Play (ex.: AoE) roda sozinho,
// o Facebook nunca abre do nada. Para religar no futuro, é só remover estas duas linhas.
agenda.ligado = false; try { store.put("agenda", agenda); } catch (e) {}

// --- SEED INICIAL (24 GRUPOS / CATEGORIA SUPERCEL / 06:00) ---
(function () {
  var seeded = store.get("seed_supercel_v1", false);
  if (!seeded) {
    var baseTime = Date.now();
    var novos = ["https://www.facebook.com/groups/compraevendaclashofclans/","https://www.facebook.com/groups/1369838006448281","https://www.facebook.com/groups/1308190829341064/","https://www.facebook.com/groups/239219373440821/","https://www.facebook.com/groups/740252676859908/","https://www.facebook.com/groups/1118224051521502/","https://www.facebook.com/groups/1695923853959280/","https://www.facebook.com/groups/familiaarcherobrasil/","https://www.facebook.com/groups/2801882336561819/","https://www.facebook.com/groups/128904015903365/","https://www.facebook.com/groups/2215305112152586/","https://www.facebook.com/groups/281060248387570/","https://www.facebook.com/groups/803733945117619/","https://www.facebook.com/groups/3881353658650273/","https://www.facebook.com/groups/404683321954595/","https://www.facebook.com/groups/1658289774182422","https://www.facebook.com/groups/1299087836812067","https://www.facebook.com/share/g/1EokZJ3e7x/","https://www.facebook.com/groups/1820644941750016/","https://www.facebook.com/groups/1801589656804998/","https://www.facebook.com/groups/310062638839045/","https://www.facebook.com/groups/706931250003638/","https://www.facebook.com/groups/362187114137646/","https://www.facebook.com/share/g/NAeWTdKKodauDxaW/"].map(function (u, idx) {
      return {
        id: "g_seed_" + baseTime + "_" + (idx + 1),
        nome: "Grupo " + (idx + 1),
        url: u,
        regra: "",
        cat: "Supercel",
        feito: 0
      };
    });
    store.put("grupos", novos);
    store.put("catAtual", "Supercel");
    store.put("agenda", { ligado: true, hora: "06:00", cat: "Supercel", desde: baseTime });
    store.put("seed_supercel_v1", true);
    grupos = novos;
    catAtual = "Supercel";
    agenda = { ligado: true, hora: "06:00", cat: "Supercel", desde: baseTime };
  }
})();

var noHorario = false, ultimaAcao = Date.now();
try { noHorario = !!__n.agendado(); } catch (e) {}
try { if (app.autoIniciar) app.autoIniciar(); } catch (e) {}

function salvar() { store.put("grupos", grupos); }
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\n/g, "&#10;"); }
function achar(id) { for (var i = 0; i < grupos.length; i++) if (grupos[i].id === id) return grupos[i]; return null; }
function catDe(g) { return g.cat || "Sem categoria"; }
function cats() { var o = []; grupos.forEach(function (g) { if (o.indexOf(catDe(g)) < 0) o.push(catDe(g)); }); return o.sort(); }
function lista() { return grupos.filter(function (g) { return !catAtual || catDe(g) === catAtual; }); }
function usarCat(c) { catAtual = c; store.put("catAtual", c); pulados = []; atual = null; }
function feitos() { return lista().filter(function (g) { return g.feito; }).length; }
function proximo() {
  var f = lista().filter(function (g) { return !g.feito; });
  var livres = f.filter(function (g) { return pulados.indexOf(g.id) < 0; });
  if (!livres.length) { pulados = []; livres = f; }
  return livres[0] || null;
}
function tempo(ms) {
  var m = Math.floor((Date.now() - ms) / 60000);
  return m < 1 ? "agora há pouco" : m < 60 ? "há " + m + " min" : m < 1440 ? "há " + Math.floor(m / 60) + " h" : "há " + Math.floor(m / 1440) + " dia(s)";
}
function ultimo() { var u = 0; lista().forEach(function (g) { if (g.feito > u) u = g.feito; }); return u; }

// ---------------- links ----------------
function lerLinks(t) {
  var out = [];
  String(t).split(/\s+/).forEach(function (p) {
    if (!/^(https?:\/\/)?([a-z0-9-]+\.)*(facebook|fb)\.com\/\S+$/i.test(p)) return;
    p = "https://" + p.replace(/^https?:\/\//i, "");
    if (out.indexOf(p) < 0) out.push(p);
  });
  return out;
}
function nomeDoLink(u) {
  var m = /\/groups\/([^\/?#]+)/i.exec(u);
  return "Grupo " + (m ? m[1] : grupos.length + 1);
}

// ---------------- área de transferência e abrir o Facebook ----------------
function copiar(t) {
  var ok = false;
  ui.run(function () {
    try { context.getSystemService("clipboard").setPrimaryClip(Packages.android.content.ClipData.newPlainText("anuncio", t)); ok = true; }
    catch (e) { console.log("Não copiei o texto: " + e); }
  });
  return ok;
}
function lerCopiado() {       // só funciona com a janela de cadastro aberta (regra do Android)
  var t = "";
  ui.run(function () {
    try { var c = context.getSystemService("clipboard").getPrimaryClip(); if (c) t = String(c.getItemAt(0).coerceToText(context)); }
    catch (e) { console.log("Não li o texto copiado: " + e); }
  });
  return t;
}
function abrirLink(u) {
  var I = Packages.android.content.Intent, i;
  function novo() { return new I("android.intent.action.VIEW", Packages.android.net.Uri.parse(u)).addFlags(268435456); }
  try {
    i = novo(); i.setPackage("com.facebook.katana");
    // com o DeX ligado, abre na tela do celular
    context.startActivity(i, Packages.android.app.ActivityOptions.makeBasic().setLaunchDisplayId(0).toBundle());
  } catch (e) {
    console.log("App do Facebook não abriu o link, usando o padrão: " + e);
    app.startActivity({ action: "android.intent.action.VIEW", data: u });
  }
}

// ---------------- preencher o post (nunca toca em Postar) ----------------
var tarefa = 0;   // muda quando a pessoa toca na bolinha ou abre outro grupo: o preenchimento em andamento para
var PASTA = "/sdcard/Download/grupos_bot/telas/";
function norm(t) {
  return String(t).toLowerCase().replace(/[áàâã]/g, "a").replace(/[éê]/g, "e").replace(/í/g, "i").replace(/[óôõ]/g, "o").replace(/ú/g, "u").replace(/ç/g, "c").replace(/\s+/g, " ").trim();
}
var CAMPO = /^(escreva algo|no que voce esta pensando|crie (um post|uma publicacao)|criar (uma )?publicacao publica|escreva uma publicacao|write something|what's on your mind)/;
var TITULO = /^(x |. )?(criar (post|publicacao)|nova publicacao|novo post|create post|new post)$/;
var BOTAO = /^(publicar|postar|post)$/;
function lerTela() {
  var img = captureScreen();
  try {
    var H = img.getHeight();
    return paddle.ocr(img).map(function (o) { var b = o.bounds; return { t: norm(o.text), x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2, topo: b.top < H * 0.16, base: b.top > H * 0.6 }; });
  } finally { img.recycle(); }
}
function acharCampo(L) { var c = L.filter(function (o) { return CAMPO.test(o.t) || (o.t.length < 35 && /\Wescreva algo\W.{0,8}$/.test(o.t)); }); c.sort(function (a, b) { return a.y - b.y; }); return c[0] || null; }
// Tela do post: tem pelo menos 2 destes itens juntos (assim não depende de ler todos certo)
var ITENS = [/(^|\W)adicionar grupos$/, /(^|\W)programar$/, /rotulo de ia/, /sentimento\/ati/, /(^|\W)localiza[cg]ao$/];
function ehPost(L) {
  if (L.some(function (o) { return o.topo && TITULO.test(o.t); })) return true;
  var n = ITENS.filter(function (r) { return L.some(function (o) { return r.test(o.t); }); }).length;
  if (L.some(function (o) { return (o.topo || o.base) && BOTAO.test(o.t); })) n++;
  return n >= 2;
}
function acharConcluir(L) { return L.filter(function (o) { return o.topo && /^(concluir|concluido|done)$/.test(o.t); })[0] || null; }
function ehTexto(L) { return !!acharConcluir(L); }      // tela "Adicionar texto", com Concluir em cima
function noFacebook() { return currentPackage() === "com.facebook.katana"; }
function desistir(motivo) {
  console.log("Preencher: " + motivo);
  toast(motivo + " O texto está copiado: toque no campo e cole.");
  try { files.ensureDir(PASTA); var img = captureScreen(); var f = PASTA + "tela_" + Date.now() + ".jpg"; images.save(img, f, "jpg", 85); img.recycle(); console.log("Print salvo em " + f); } catch (e) { console.log("Sem print: " + e); }
}
// Depois que o post está pronto, espera a pessoa tocar em Postar. Devolve "postou", "fechou" ou null.
var GRUPO = /(^|\W)(em destaque|convidar|convidado|gerenciar|publicando|agora mesmo)(\W|$)|\d( mil| mi)? membros/;
var IMG_POSTAR = images.fromBase64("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");
function acharPostar(L) {
  try {
    if (typeof IMG_POSTAR !== "undefined" && IMG_POSTAR && typeof images.findImage === "function") {
      var telaImg = captureScreen();
      try {
        var pt = images.findImage(telaImg, IMG_POSTAR, { threshold: 0.8 });
        if (pt) {
          return {
            x: pt.x + Math.round(IMG_POSTAR.getWidth() / 2),
            y: pt.y + Math.round(IMG_POSTAR.getHeight() / 2),
            img: true
          };
        }
      } finally {
        if (telaImg && typeof telaImg.recycle === "function") telaImg.recycle();
      }
    }
  } catch (e) {
    console.log("Falha ao buscar imagem do botão Postar, usando OCR: " + e);
  }
  var listaOCR = Array.isArray(L) ? L : [];
  var b = listaOCR.filter(function (o) { return (o.topo || o.base) && BOTAO.test(o.t); });
  b.sort(function (a, c) { return c.y - a.y; });
  return b[0] || null;
}

function esperarPostar(minha) {
  sleep(5000);
  if (minha !== tarefa) return null;
  for (var tentativa = 0; tentativa < 4; tentativa++) {
    if (minha !== tarefa) return null;
    if (!noFacebook()) {
      return "fechou";
    }
    var tela = null;
    try { tela = lerTela(); } catch (e) { console.log("Erro lerTela antes de postar: " + e); }
    var btn = null;
    try { btn = acharPostar(tela || []); } catch (e) { console.log("Erro acharPostar: " + e); }
    if (btn && typeof btn.x === "number" && typeof btn.y === "number") {
      console.log("Clicando em Postar em (" + Math.round(btn.x) + ", " + Math.round(btn.y) + ")" + (btn.img ? " [imagem]" : " [ocr]"));
      try { click(Math.round(btn.x), Math.round(btn.y)); } catch (e) { console.log("Erro ao clicar em Postar: " + e); }
      sleep(3500);
      return minha === tarefa ? "postou" : null;
    }
    console.log("Botão Postar ainda não encontrado (tentativa " + (tentativa + 1) + "/4), aguardando prévia...");
    sleep(2000);
  }
  return "fechou";
}
function seguir(minha, g) {
  var x = esperarPostar(minha);
  if (minha !== tarefa) return;
  if (!x) { encerrar("Ninguém tocou em Postar por 30 minutos."); return; }
  if (x === "postou") { g.feito = Date.now(); salvar(); console.log("Postado: " + g.nome); }
  else { pulados.push(g.id); console.log("Fechado sem postar, pulei: " + g.nome); }
  toast(x === "postou" ? "Postado. Indo para o próximo." : "Fechado sem postar. Pulei este grupo.");
  sleep(8000);                                   // deixa o Facebook terminar de enviar
  if (minha !== tarefa) return;
  var p = lista().filter(function (o) { return !o.feito && pulados.indexOf(o.id) < 0; })[0];
  if (p) abrirGrupo(p); else encerrar("Terminei: " + feitos() + " de " + lista().length + " postados.");
}
// Fim da rodada. Se foi aberto pelo horário, volta para o bot que estava rodando antes.
function encerrar(motivo) {
  tarefa++; atual = null; console.log(motivo); toast(motivo);
  if (noHorario) { noHorario = false; sleep(2000); try { __n.voltarBot(); } catch (e) { if (String(e).indexOf("Parado") < 0) console.log("Não voltei para o outro bot: " + e); } }
  else painel();
}
function comecarNoHorario() {
  if (agenda.cat && cats().indexOf(agenda.cat) < 0) { encerrar("A categoria " + agenda.cat + " não existe mais."); return; }
  usarCat(agenda.cat || "");
  if (!anuncio || !lista().length) { encerrar("Hora de postar, mas falta cadastrar o anúncio ou os grupos."); return; }
  lista().forEach(function (g) { g.feito = 0; }); salvar();
  abrirGrupo(proximo());
}

function preencher(minha, g) {
  function vale() { return minha === tarefa; }
  // lê a tela até "teste" devolver algo; null = não apareceu ou a pessoa parou
  function esperar(vezes, teste) {
    for (var i = 0; i < vezes && vale(); i++) {
      if (noFacebook()) { var x = teste(lerTela()); if (x && vale() && noFacebook()) return x; }
      sleep(1000);
    }
    return null;
  }
  var ant = null, c;
  sleep(5000);                                   // deixa o Facebook trocar para o grupo novo
  // 1) página do grupo: tenta achar o campo; se não achar, já rola um pouquinho na hora
  c = null;
  for (var _tent = 0; _tent < 3; _tent++) {
    if (!vale()) return;
    var _L = null;
    try { _L = lerTela(); } catch (_eL) {}
    if (_L && Array.isArray(_L) && !ehPost(_L) && !ehTexto(_L)) {
      var _achou = acharCampo(_L);
      if (_achou) { c = _achou; break; }
    }
    if (_tent < 2) {
      try {
        var _h = (typeof device !== "undefined" && device.height) ? device.height : 1920;
        var _w = (typeof device !== "undefined" && device.width) ? Math.round(device.width * 0.5) : 540;
        if (typeof swipe === "function") swipe(_w, Math.round(_h * 0.62), _w, Math.round(_h * 0.46), 280);
        else if (typeof scrollDown === "function") scrollDown();
      } catch (_eS) {}
      sleep(900);
    }
  }
  if (!vale()) return;
  if (!c) { desistir("Não achei o campo Escreva algo."); return; }
  click(c.x, c.y); sleep(1500);
  // 2) tela do post: "Crie um post público..." (se já tiver texto, não mexe no rascunho)
  var nome = "";
  c = esperar(10, function (L) {
    if (!ehPost(L)) return null;
    nome = L.filter(function (o) { return o.topo && o.t.length > 5 && !/^grupo (publico|privado)/.test(o.t); }).map(function (o) { return o.t; }).join(" ");
    return acharCampo(L);
  });
  if (!vale()) return;
  if (!c) { desistir("A tela do post não abriu ou já tinha um texto."); return; }
  click(c.x, c.y); sleep(1200);
  // 3) tela "Adicionar texto": escreve e toca em Concluir
  c = esperar(8, function (L) { return acharConcluir(L); });
  if (!vale()) return;
  if (!c) { desistir("A tela de escrever não abriu."); return; }
  if (!escrever(anuncio, true)) { desistir("Não consegui escrever no campo."); return; }
  sleep(2000);
  c = esperar(5, function (L) { return acharConcluir(L); });
  if (!vale()) return;
  if (!c) { desistir("Não achei o Concluir."); return; }
  click(c.x, c.y); sleep(1500);
  // 4) voltou para a tela do post, agora com o texto no lugar de "Crie um post..."
  c = esperar(8, function (L) { return ehPost(L) ? (acharCampo(L) ? "vazio" : "ok") : null; });
  if (!vale()) return;
  if (c !== "ok") { desistir("O texto não apareceu no post."); return; }
  toast("Texto colocado. Esperando a prévia do link...");
  sleep(10000); if (!vale()) return;
  var igual = nome && grupos.filter(function (o) { return o !== g && o.titulo === nome; })[0];
  if (nome) { g.titulo = nome; salvar(); }
  device.vibrate(400);
  console.log("Pronto para a pessoa postar: " + g.nome);
}

// ---------------- janelas ----------------
function botao(id, t, cor, extra) {
  return '<button id="' + id + '" text="' + esc(t) + '" h="48" marginTop="8" textSize="15sp" textColor="#FFFFFF" bg="' + (cor || "#455A64") + '" ' + (extra || "") + '/>';
}
function texto(t, tam, extra) { return '<text text="' + esc(t) + '" textSize="' + (tam || 14) + 'sp" textColor="#222222" ' + (extra || "") + '/>'; }
function campo(id, t) { return '<input id="' + id + '" text="' + esc(t) + '" textSize="16sp" textColor="#222222" bg="#E3EDF3" padding="10" marginTop="4"/>'; }
function meio(a, b) { return '<horizontal>' + a + b + '</horizontal>'; }
var METADE = 'layout_weight="1" marginRight="6"';

function mostrar(corpo, acoes, digita) {
  var velha = janela;
  var w = __n.winCreate('<frame><card w="330" cardCornerRadius="14dp" cardBackgroundColor="#FFFFFFFF" cardElevation="12dp"><scroll><vertical padding="16 14">' + corpo + '</vertical></scroll></card></frame>');
  janela = w;
  Object.keys(acoes).forEach(function (id) { w.view(id).onClick(function () { umaVez(acoes[id]); }); });
  var larg = Math.round(330 * context.getResources().getDisplayMetrics().density);
  if (digita) { var lp = w.getLp(); lp.flags = lp.flags & ~8; }   // deixa o teclado abrir nesta janela
  w.setPosition(Math.max(0, Math.round((__n.devW() - larg) / 2)), Math.round(__n.devH() * 0.06));
  if (velha) velha.close();
  return w;
}
function umaVez(fn) { if (ocupado) return; ocupado = true; ultimaAcao = Date.now(); try { fn(); } finally { ocupado = false; } }

function bolinha() {
  var velha = janela;
  var w = __n.winCreate('<frame><button id="b" arrastar="true" text="' + feitos() + "/" + lista().length + '" w="60" h="60" textSize="14sp" textStyle="bold" textColor="#FFFFFF" bg="#E61565C0"/></frame>');
  janela = w;
  w.view("b").onClick(function () { tarefa++; umaVez(painel); });
  w.setPosition(0, Math.round(__n.devH() * 0.72));
  if (velha) velha.close();
}

function abrirGrupo(g) {
  if (!anuncio) { toast("Escreva o anúncio primeiro"); telaAnuncio(); return; }
  atual = g.id; aberto = true;
  var ok = copiar(anuncio);
  bolinha();
  abrirLink(g.url);
  var minha = ++tarefa; ultimaAcao = Date.now();
  toast(ok ? "Abrindo o grupo. Espere eu colocar o texto." : "Não consegui copiar o anúncio");
  threads.start(function () {
    try { preencher(minha, g); }
    catch (e) { if (String(e).indexOf("Parado") >= 0) throw e; if (minha === tarefa) desistir("Deu erro ao preencher (" + e + ")."); }
    try { seguir(minha, g); }                    // mesmo se não preencheu: a pessoa pode colar e postar
    catch (e2) { if (String(e2).indexOf("Parado") >= 0) throw e2; console.log("Parei de acompanhar o post: " + e2); if (minha === tarefa) toast("Depois de postar, toque na bolinha para continuar"); }
  });
  console.log("Abrindo o grupo: " + g.nome);
}

function painel() {
  var g = (atual && achar(atual)) || null;
  if (!g || g.feito) { g = proximo(); atual = g ? g.id : null; aberto = false; }
  if (catAtual && cats().indexOf(catAtual) < 0) usarCat("");
  var c = texto("Postar nos grupos", 18, 'textStyle="bold"') + botao("cat", "Categoria: " + (catAtual || "Todas"), "#6A1B9A"), a = { cat: telaCategorias };
  c += texto(grupos.length ? feitos() + " de " + lista().length + " postados" + (ultimo() ? " · último " + tempo(ultimo()) : "") : "Cadastre seus grupos para começar.");
  if (g) {
    c += texto(g.nome, 17, 'textStyle="bold" marginTop="12"');
    if (g.regra) c += texto("Regras: " + g.regra);
    if (aberto) {
      c += botao("feito", "✔ Já postei, abrir próximo", "#2E7D32") + botao("abrir", "Abrir e preencher de novo", "#1565C0") +
        meio(botao("feitopara", "✔ Postei e parar", "", METADE), botao("pular", "Pular", "", 'layout_weight="1"'));
      a.feito = function () { g.feito = Date.now(); salvar(); var p = proximo(); if (p) abrirGrupo(p); else encerrar("Todos os grupos postados."); };
      a.feitopara = function () { g.feito = Date.now(); salvar(); painel(); };
    } else {
      c += botao("abrir", "Abrir grupo e preencher", "#1565C0") + botao("pular", "Pular este grupo");
    }
    a.abrir = function () { abrirGrupo(g); };
    a.pular = function () { pulados.push(g.id); atual = null; painel(); };
  } else if (grupos.length) c += texto("Rodada completa.", 17, 'textStyle="bold" marginTop="12"');
  c += meio(botao("grupos", "Grupos", "", METADE), botao("anuncio", "Anúncio", "", 'layout_weight="1"'));
  a.grupos = function () { telaGrupos(); }; a.anuncio = telaAnuncio;
  if (feitos()) { c += botao("nova", "Começar nova rodada"); a.nova = function () { lista().forEach(function (x) { x.feito = 0; }); pulados = []; atual = null; salvar(); painel(); }; }
  c += botao("agenda", "Horário: " + (agenda.ligado ? "todo dia às " + agenda.hora : "desligado")); a.agenda = function () { telaAgenda(); };
  if (noHorario) { c += botao("volta", "Encerrar e voltar ao outro bot", "#6A1B9A"); a.volta = function () { encerrar("Encerrado."); }; }
  c += meio(botao("min", "Minimizar", "", METADE), botao("sair", "Fechar", "#C62828", 'layout_weight="1"'));
  a.min = bolinha; a.sair = function () { exit(); };
  mostrar(c, a);
}

function telaAgenda(rasc) {
  var d = rasc || { ligado: agenda.ligado, hora: agenda.hora, cat: agenda.cat };
  if (d.cat && cats().indexOf(d.cat) < 0) d.cat = "";
  function ler() { d.hora = String(w.view("h").getText()).trim(); }
  var w = mostrar(texto("Horário", 18, 'textStyle="bold"') + texto("Nesse horário ele para o outro bot, abre os grupos já preenchidos e você toca em Postar.") +
    botao("liga", d.ligado ? "Ligado" : "Desligado", d.ligado ? "#2E7D32" : "") +
    texto("Hora (ex.: 14:30):", 14, 'marginTop="10"') + campo("h", d.hora) +
    botao("cat", "Categoria: " + (d.cat || "Todas"), "#6A1B9A") +
    botao("salvar", "Salvar", "#2E7D32") + botao("voltar", "Voltar sem salvar"), {
    liga: function () { ler(); d.ligado = !d.ligado; telaAgenda(d); },
    cat: function () { ler(); var o = [""].concat(cats()); d.cat = o[(o.indexOf(d.cat) + 1) % o.length]; telaAgenda(d); },
    salvar: function () {
      ler(); var m = /^(\d{1,2})\s*[:hH.]\s*(\d{2})$/.exec(d.hora);
      if (!m || +m[1] > 23 || +m[2] > 59) { toast("Escreva a hora assim: 14:30"); return; }
      d.hora = ("0" + m[1]).slice(-2) + ":" + m[2]; d.desde = Date.now();
      agenda = d; store.put("agenda", agenda);
      toast(d.ligado ? "Vai abrir todo dia às " + d.hora : "Horário desligado"); painel();
    },
    voltar: painel
  }, true);
}

function telaAnuncio() {
  var w = mostrar(texto("Anúncio", 18, 'textStyle="bold"') + texto("Texto e link, do jeito que vai no post:") + campo("t", anuncio) +
    botao("colar", "Colar o que copiei") + botao("salvar", "Salvar", "#2E7D32") + botao("voltar", "Voltar sem salvar"), {
    colar: function () { var t = lerCopiado(); if (t) w.view("t").setText(t); else toast("Não achei texto copiado"); },
    salvar: function () { anuncio = String(w.view("t").getText()).trim(); store.put("anuncio", anuncio); painel(); },
    voltar: painel
  }, true);
}

function telaGrupos(confirmar) {
  var a = { novo: function () { telaGrupo(null); }, voltar: painel };
  var c = texto((catAtual || "Grupos") + " (" + lista().length + ")", 18, 'textStyle="bold"') + botao("novo", "Adicionar grupo", "#2E7D32");
  lista().forEach(function (g, i) {
    c += texto(g.nome, 15, 'textStyle="bold" marginTop="12"') + texto(catDe(g) + " · " + (g.feito ? "postado " + tempo(g.feito) : "falta postar"), 13) +
      meio(botao("e" + i, "Editar", "", METADE), botao("x" + i, confirmar === g.id ? "Confirmar" : "Excluir", confirmar === g.id ? "#C62828" : "", METADE) +
        (g.feito ? botao("d" + i, "Desfazer", "", 'layout_weight="1"') : ""));
    a["e" + i] = function () { telaGrupo(g); };
    a["x" + i] = function () {
      if (confirmar !== g.id) { telaGrupos(g.id); return; }
      grupos = grupos.filter(function (o) { return o !== g; }); if (atual === g.id) atual = null; salvar(); telaGrupos();
    };
    if (g.feito) a["d" + i] = function () { g.feito = 0; salvar(); telaGrupos(); };
  });
  mostrar(c + botao("voltar", "Voltar"), a);
}

function telaCategorias() {
  var a = { todas: function () { usarCat(""); painel(); }, nova: telaNovaCat, voltar: painel };
  var c = texto("Em qual categoria vai postar?", 18, 'textStyle="bold"') + botao("todas", "Todas (" + grupos.length + ")", catAtual ? "" : "#6A1B9A");
  cats().forEach(function (n, i) {
    c += botao("c" + i, n + " (" + grupos.filter(function (g) { return catDe(g) === n; }).length + ")", n === catAtual ? "#6A1B9A" : "");
    a["c" + i] = function () { usarCat(n); painel(); };
  });
  mostrar(c + botao("nova", "Nova categoria", "#2E7D32") + botao("voltar", "Voltar"), a);
}
function telaNovaCat() {
  var w = mostrar(texto("Nova categoria", 18, 'textStyle="bold"') + texto("Nome:") + campo("n", "") + botao("salvar", "Continuar e colar os links", "#2E7D32") + botao("voltar", "Voltar"), {
    salvar: function () { var n = umaLinha(w.view("n").getText()); if (!n) { toast("Escreva o nome da categoria"); return; } telaGrupo(null, n); },
    voltar: telaCategorias
  }, true);
}
function umaLinha(t) { return String(t).replace(/\s+/g, " ").trim(); }

function telaGrupo(g, cat) {
  var w = mostrar(texto(g ? "Editar grupo" : "Adicionar grupo", 18, 'textStyle="bold"') +
    texto(g ? "Link do grupo:" : "Link do grupo (pode colar vários, um por linha):") + campo("u", g ? g.url : "") + botao("colar", "Colar o link que copiei") +
    texto("Categoria:", 14, 'marginTop="10"') + campo("k", g ? g.cat || "" : cat || catAtual) +
    texto("Nome:", 14, 'marginTop="10"') + campo("n", g ? g.nome : "") +
    texto("Regras do grupo (opcional):", 14, 'marginTop="10"') + campo("r", g ? g.regra : "") +
    botao("salvar", "Salvar", "#2E7D32") + botao("voltar", "Voltar sem salvar"), {
    colar: function () {
      var t = lerCopiado(); if (!t) { toast("Não achei link copiado"); return; }
      var ja = g ? "" : String(w.view("u").getText()).trim();
      w.view("u").setText(ja ? ja + "\n" + t : t);
    },
    salvar: function () {
      var l = lerLinks(w.view("u").getText()), n = String(w.view("n").getText()).trim(), r = String(w.view("r").getText()).trim(), k = umaLinha(w.view("k").getText());
      if (k === "Sem categoria") k = "";
      cats().forEach(function (o) { if (o.toLowerCase() === k.toLowerCase()) k = o; });   // mesma categoria, maiúscula ou não
      if (!l.length) { toast("Use o link de um grupo do Facebook"); return; }
      if (g && l.length > 1) { toast("Na edição, deixe só um link"); return; }
      var novos = l.filter(function (u) { return !grupos.some(function (o) { return o !== g && o.url === u; }); });
      if (!novos.length) { toast("Esse grupo já está na lista"); return; }
      if (g) { g.url = novos[0]; g.nome = n || nomeDoLink(g.url); g.regra = r; g.cat = k; }
      else novos.forEach(function (u, i) {
        grupos.push({ id: "g" + Date.now() + "_" + i + "_" + random(100, 999), nome: n && novos.length === 1 ? n : nomeDoLink(u), url: u, regra: r, cat: k, feito: 0 });
      });
      salvar(); if (catAtual || cat) usarCat(k || "Sem categoria");
      toast(g ? "Grupo salvo" : novos.length + " grupo(s) adicionado(s)"); telaGrupos();
    },
    voltar: function () { telaGrupos(); }
  }, true);
}

umaVez(noHorario ? comecarNoHorario : painel);
setInterval(function () {             // (também mantém o script vivo)
  // aberto pelo horário e ninguém mexe há 40 min (ex.: menu esquecido aberto): devolve o tablet para o outro bot
  if (noHorario && Date.now() - ultimaAcao > 40 * 60000) encerrar("Ninguém respondeu.");
}, 60000);
