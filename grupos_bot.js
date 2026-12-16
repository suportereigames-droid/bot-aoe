// ============================================================
//  Postar nos Grupos — assistente para divulgar anúncio em grupos do Facebook
//  Guarda os grupos e o anúncio no aparelho, abre um grupo por vez no app do
//  Facebook, toca no campo, coloca o texto e toca em Concluir. Quem confere e toca em Postar é a pessoa.
//  Os grupos ficam só no aparelho (não vão para o GitHub).
// ============================================================
var VERSAO_SCRIPT = "grupos-9";
console.log("Postar nos Grupos: carregando (" + VERSAO_SCRIPT + ")");
var store = storages.create("grupos_bot");
var grupos = store.get("grupos", []) || [];        // [{id, nome, url, regra, cat, feito}]
var anuncio = store.get("anuncio", "") || "";
var catAtual = store.get("catAtual", "") || "";      // "" = todas as categorias
var pulados = [], atual = null, aberto = false, janela = null, ocupado = false;
var agenda = store.get("agenda", null) || { ligado: true, hora: "06:00", cat: "Supercel", desde: 0 };   // o app lê "agenda" para abrir no horário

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
  // 1) página do grupo: "Escreva algo..." (parado no mesmo lugar em duas leituras)
  c = esperar(16, function (L) {
    if (ehPost(L) || ehTexto(L)) return null;    // tela de um post anterior ainda aberta: não mexe
    var k = acharCampo(L), ok = k && ant && Math.abs(k.y - ant.y) < 12; ant = k; return ok ? k : null;
  });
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
  toast(igual ? "Confira: parece o mesmo grupo de " + igual.nome + "." : "Pronto. Confira e toque em Postar.");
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
