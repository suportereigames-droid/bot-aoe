// API no estilo AutoX, para o aoe_bot.js rodar igual dentro do app Bot AoE.
var __wins = [];
function __s(v) { return v === undefined || v === null ? "" : String(v); }
var console = {
  log: function () { var a = []; for (var i = 0; i < arguments.length; i++) a.push(__s(arguments[i])); __n.log(a.join(" ")); },
  show: function () {}, hide: function () {}
};
console.info = console.log; console.warn = console.log; console.error = console.log;
function toast(m) { __n.toast(__s(m)); }
function toastLog(m) { toast(m); console.log(m); }
function sleep(ms) { __n.sleep(Number(ms) || 0); }
function random(a, b) {
  if (a === undefined) return Math.random();
  return Math.floor(Math.random() * (b - a + 1)) + a;
}
function exit() { __n.exit(); }
function setTimeout(fn, ms) { return __n.timer(fn, Number(ms) || 0, false); }
function setInterval(fn, ms) { return __n.timer(fn, Number(ms) || 0, true); }
function clearTimeout(id) { __n.clearTimer(id); }
var clearInterval = clearTimeout;

var colors = {
  red: function (c) { return (c >> 16) & 255; },
  green: function (c) { return (c >> 8) & 255; },
  blue: function (c) { return c & 255; },
  alpha: function (c) { return (c >>> 24) & 255; }
};

function __reg(o) { var r = (o && o.region) || null; return r ? [r[0], r[1], r[2] === undefined ? -1 : r[2], r[3] === undefined ? -1 : r[3]] : [0, 0, -1, -1]; }
var images = {
  fromBase64: function (b) { return __n.imgFromB64(__s(b)); },
  findImage: function (img, tpl, o) {
    o = o || {}; var r = __reg(o);
    var p = __n.findImage(img, tpl, o.threshold === undefined ? 0.9 : o.threshold, r[0], r[1], r[2], r[3]);
    return p ? { x: p[0], y: p[1] } : null;
  },
  matchTemplate: function (img, tpl, o) {
    o = o || {}; var r = __reg(o);
    var s = __n.matchBest(img, tpl, r[0], r[1], r[2], r[3]);
    var m = { similarity: s };
    return { matches: [m], best: function () { return m; } };
  },
  resize: function (img, sz) { return __n.resize(img, sz[0], sz[1]); },
  clip: function (img, x, y, w, h) { return __n.clip(img, x, y, w, h); },
  scale: function (img, fx, fy) { return __n.scale(img, fx, fy === undefined ? fx : fy); },
  pixel: function (img, x, y) { return __n.pixel(img, x, y); },
  save: function (img, path, fmt, q) { __n.save(img, __s(path), q === undefined ? 90 : q); }
};
function captureScreen() { return __n.capture(); }
function requestScreenCapture() { return __n.hasCapture(); }
function click(x, y) { __n.tap(x, y); return true; }
// Arrastar segurando por uma lista de pontos [[x,y],[x,y],...]
function arrastar(pts, hold, ms) { var f = []; for (var i = 0; i < pts.length; i++) { f.push(Math.round(pts[i][0])); f.push(Math.round(pts[i][1])); } return !!__n.arrastar(f.join(","), hold || 400, ms || 1500); }
function pegar(x, y, hold) { return !!__n.pegar(x, y, hold || 400); }
function moverPara(x, y, ms) { return !!__n.moverPara(x, y, ms || 600); }
function soltar() { return !!__n.soltar(); }
function escrever(t, semEnter) {
  if (semEnter) { try { return !!__n.escreverSemEnter(__s(t)); } catch (e) {} }
  return !!__n.escrever(__s(t));
}
function swipe(x1, y1, x2, y2, d) { __n.swipe(x1, y1, x2, y2, d || 300); return true; }
function currentPackage() { return __s(__n.pkg()); }

var device = {
  width: __n.devW(), height: __n.devH(),
  keepScreenOn: function () { __n.keepOn(true); },
  cancelKeepingAwake: function () { __n.keepOn(false); },
  vibrate: function (ms) { __n.vibrate(ms || 300); },
  mudo: function () { __n.mudo(); }
};
var auto = {};
Object.defineProperty(auto, "service", { get: function () { return __n.accOn(); } });

var app = {
  startActivity: function (o) { __n.startActivity(__s(o.action), __s(o.data)); },
  openAppSetting: function (p) { __n.openAppSetting(__s(p)); },
  launch: function (p) { __n.launch(__s(p)); },
  marcarRodando: function (b) { __n.marcarRodando(!!b); },
  autoIniciar: function () { return !!__n.autoIniciar(); },
  apps: function () { var a = __n.apps(), o = []; for (var i = 0; i < a.length; i++) { var p = __s(a[i]).split("|"); o.push({ nome: p[0], pacote: p[1], atividade: p[2] }); } return o; },
  // Pergunta no painel e espera a resposta. opcoes = ["Sim","Não"] (botões) ou null (texto livre).
  // checar(): chamada enquanto espera (o script usa para parar quando mandam parar).
  perguntar: function (texto, opcoes, checar) {
    var id = __s(__n.perguntaAbrir(__s(texto), JSON.stringify(opcoes || []), opcoes ? "botoes" : "texto"));
    try {
      while (true) {
        var r = __n.perguntaResposta(id);
        if (r !== null && r !== undefined) return __s(r);
        if (checar) checar();
        sleep(300);
      }
    } finally { try { __n.perguntaFechar(); } catch (e) {} }
  },
  progresso: function (lista) { try { __n.progresso(JSON.stringify(lista)); } catch (e) {} },
  abrirClonado: function (p) { return __s(__n.abrirClonado(__s(p))); },
  abrirCloneApp: function (p, n) { return __s(__n.abrirCloneApp(__s(p), n | 0)); },
  apagarCampo: function (n) { try { return !!__n.apagarCampo(n | 0); } catch (e) { return false; } },
  inicio: function () { try { return !!__n.inicio(); } catch (e) { return false; } },
  historico: function (s) { __n.historico(__s(s)); },
  pacoteNaFrente: function () { try { return __s(__n.pkg()); } catch (e) { return ""; } }
};

var storages = {
  create: function (nome) {
    return {
      get: function (k, d) { var v = __n.storeGet(nome, k); return v === null || v === undefined ? d : JSON.parse(__s(v)); },
      put: function (k, v) { __n.storePut(nome, k, JSON.stringify(v === undefined ? null : v)); }
    };
  }
};

var files = {
  ensureDir: function (p) { __n.ensureDir(__s(p)); },
  append: function (p, s) { __n.append(__s(p), __s(s)); },
  listDir: function (p, filtro) {
    var a = __n.listDir(__s(p)), out = [];
    for (var i = 0; i < a.length; i++) { var n = __s(a[i]); if (!filtro || filtro(n)) out.push(n); }
    return out;
  },
  remove: function (p) { return __n.remove(__s(p)); },
  exists: function (p) { return __n.exists(__s(p)); },
  read: function (p) { return __s(__n.read(__s(p))); },
  write: function (p, s) { __n.write(__s(p), __s(s)); }
};

var threads = { start: function (fn) { return __n.thread(fn); } };
var ui = { run: function (fn) { __n.uiRun(fn); } };
var events = { on: function (ev, fn) { if (ev == "exit") __n.onExit(fn); } };
var engines = { myEngine: function () { return {}; }, all: function () { return []; } };

var floaty = {
  rawWindow: function (xml) {
    var w = __n.winCreate(__s(xml));
    var o = {
      setPosition: function (x, y) { w.setPosition(x, y); },
      setSize: function (a, b) { w.setSize(a, b); },
      setTouchable: function (t) { w.setTouchable(!!t); },
      getWidth: function () { return w.getWidth(); },
      getX: function () { return w.getX(); },
      getY: function () { return w.getY(); },
      getHeight: function () { return w.getHeight(); },
      close: function () { w.close(); }
    };
    var ids = w.ids();
    for (var i = 0; i < ids.length; i++) {
      (function (id) {
        var v = w.view(id);
        o[id] = {
          setText: function (t) { v.setText(__s(t)); },
          getText: function () { return __s(v.getText()); },
          text: function () { return __s(v.getText()); },
          isChecked: function () { return !!v.isChecked(); },
          setChecked: function (b) { v.setChecked(!!b); },
          setVisibility: function (n) { v.setVisibility(n); },
          click: function (fn) { v.onClick(fn); },
          on: function (ev, fn) { if (ev == "click") v.onClick(fn); },
          longClick: function (fn) { v.onLongClick(fn); }
        };
      })(__s(ids[i]));
    }
    __wins.push(o);
    return o;
  },
  closeAll: function () { for (var i = 0; i < __wins.length; i++) __wins[i].close(); __wins = []; }
};

// Leitura de texto (ML Kit). Mantém os nomes do AutoX: paddle.* e gmlkit.*
function __ocr(img) { return JSON.parse(__s(__n.ocr(img))); }
var paddle = {
  ocrText: function (img) { return __ocr(img).map(function (o) { return o.text; }); },
  ocr: function (img) {
    return __ocr(img).map(function (o) { return { text: o.text, words: o.text, bounds: { left: o.l, top: o.t, right: o.r, bottom: o.b } }; });
  }
};
var gmlkit = {
  ocrText: function (img) { return paddle.ocrText(img).join(" "); },
  ocr: function (img) { return { text: paddle.ocrText(img).join(" ") }; }
};
// Botão "voltar" do Android (app novo). No app antigo não faz nada e devolve false.
function voltarAndroid() { try { return !!__n.voltar(); } catch (e) { return false; } }
