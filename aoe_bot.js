// ===== Bot Age of Empires Mobile (AutoX.js) — configurações em pop-up =====
// Ao rodar, abre um pop-up flutuante por cima de qualquer app (inclusive o jogo).
// FECHAR esconde o pop-up numa bolinha "AoE" no canto esquerdo; toque nela para reabrir.
// Tropa 1 = tribos (Batalha Automática). Tropas 2 a 5 = farm, conforme o pop-up.

// ---------------- SÓ UMA CÓPIA RODANDO ----------------
// Se tiver outra versão do bot ainda rodando (de quando você importou um arquivo novo),
// ela é encerrada aqui, para não ter dois bots mexendo no jogo ao mesmo tempo.
try {
  var eu = engines.myEngine();
  engines.all().forEach(function (e) {
    if (e != eu && /aoe_bot/.test(String(e.getSource()))) {
      console.log("Encerrando outra cópia do bot: " + e.getSource());
      e.forceStop();
    }
  });
} catch (e) { console.log("Não consegui verificar outras cópias: " + e); }

// ---------------- CONFIGURAÇÕES SALVAS ----------------
var store = storages.create("aoe_bot_cfg");
var PADRAO = {
  tribos: true, energiaMin: 50, intervalo: 20, intervaloFarm: 10,
  farmar: false, madeira: 0, pedra: 0, ouro: 0, alimento: 0,   // nº de tropas em cada recurso (total até 4)
  comicios: false, comNivelMin: 8, vigiaSeg: 3, tempoCom: 5, distMax: 100,
  construir: false, intervaloConst: 10, adiarConst: 60, usarItens: false,
  treinar: false, intervaloTreino: 10, usarItensT: false, treinarMenos: true,
  prints: true, teste: false
};
function lerCfg() {
  var c = {};
  for (var k in PADRAO) c[k] = store.get(k, PADRAO[k]);
  return c;
}
var CFG = lerCfg();
var RECURSOS = ["madeira", "pedra", "ouro", "alimento"];
var TROPAS_FARM = 4;   // 5 tropas no total: 1 para tribos, 4 para farmar
RECURSOS.forEach(function (r) { CFG[r] = Number(CFG[r]) || 0; });   // (versões antigas salvavam true/false)
function totalFarm() { var t = 0; RECURSOS.forEach(function (r) { t += CFG[r]; }); return t; }


// ---------------- POP-UP DE CONFIGURAÇÕES ----------------
var painel = floaty.rawWindow(
  <frame>
    <card w="420" cardCornerRadius="14dp" cardBackgroundColor="#F7FFFFFF" cardElevation="10dp">
      <scroll>
      <vertical padding="14 10">
        <text text="Bot AoE Mobile" textSize="18sp" textStyle="bold" textColor="#222222"/>
        <text text="Liga/desliga na chave. Toque em ▾ para ver as configurações." textSize="11sp" textColor="#888888"/>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="comicios" text="Comícios (tropa 1)" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="comiciosSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="comiciosCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <text text="Vigia em tempo real. Estandarte Preto sempre tem prioridade; tribos só com o nível mínimo. Ignora reforço a jogador. Não gasta energia." textSize="11sp" textColor="#777777"/>
          <horizontal gravity="center_vertical">
            <text text="Nível mínimo da tribo" textSize="13sp" layout_weight="1"/>
            <button id="nMenos" text="−" w="44" h="40"/>
            <text id="nVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="nMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Distância máxima de quem chamou" textSize="13sp" layout_weight="1"/>
            <button id="dMenos" text="−" w="44" h="40"/>
            <text id="dVal" w="64" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="dMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Vigiar o berrante a cada" textSize="13sp" layout_weight="1"/>
            <button id="cMenos" text="−" w="44" h="40"/>
            <text id="cVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="cMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Tropa 1 fica no comício (tribos esperam)" textSize="13sp" layout_weight="1"/>
            <button id="tMenos" text="−" w="44" h="40"/>
            <text id="tVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="tMais" text="+" w="44" h="40"/>
          </horizontal>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="tribos" text="Caçada de tribos automática" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="tribosSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="tribosCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <horizontal gravity="center_vertical">
            <text text="Energia mínima" textSize="13sp" layout_weight="1"/>
            <button id="eMenos" text="−" w="44" h="40"/>
            <text id="eVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="eMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Conferir a cada" textSize="13sp" layout_weight="1"/>
            <button id="iMenos" text="−" w="44" h="40"/>
            <text id="iVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="iMais" text="+" w="44" h="40"/>
          </horizontal>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="farmar" text="Farmar recursos (tropas 2 a 5)" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="farmarSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="farmarCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <horizontal gravity="center_vertical">
            <text text="Conferir farm a cada" textSize="13sp" layout_weight="1"/>
            <button id="fMenos" text="−" w="44" h="40"/>
            <text id="fVal" w="56" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="fMais" text="+" w="44" h="40"/>
          </horizontal>
          <text id="tropasLivres" textSize="12sp" textColor="#777777"/>
          <horizontal gravity="center_vertical">
            <text text="Madeira" textSize="13sp" layout_weight="1"/>
            <button id="madeiraM" text="−" w="40" h="38"/><text id="madeiraV" w="30" gravity="center" textStyle="bold"/><button id="madeiraP" text="+" w="40" h="38"/>
            <text text="  Pedra" textSize="13sp" layout_weight="1"/>
            <button id="pedraM" text="−" w="40" h="38"/><text id="pedraV" w="30" gravity="center" textStyle="bold"/><button id="pedraP" text="+" w="40" h="38"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Ouro" textSize="13sp" layout_weight="1"/>
            <button id="ouroM" text="−" w="40" h="38"/><text id="ouroV" w="30" gravity="center" textStyle="bold"/><button id="ouroP" text="+" w="40" h="38"/>
            <text text="  Alimento" textSize="13sp" layout_weight="1"/>
            <button id="alimentoM" text="−" w="40" h="38"/><text id="alimentoV" w="30" gravity="center" textStyle="bold"/><button id="alimentoP" text="+" w="40" h="38"/>
          </horizontal>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="construir" text="Construção automática" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="construirSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="construirCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <text text="Com construtor livre (martelo 0/3, 1/3 ou 2/3; só 3/3 não): Ir → Aprimorar → Assistência da aliança." textSize="11sp" textColor="#777777"/>
          <horizontal gravity="center_vertical">
            <text text="Conferir construção a cada" textSize="13sp" layout_weight="1"/>
            <button id="kMenos" text="−" w="44" h="40"/>
            <text id="kVal" w="64" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="kMais" text="+" w="44" h="40"/>
          </horizontal>
          <horizontal gravity="center_vertical">
            <text text="Sem recursos: tentar de novo em" textSize="13sp" layout_weight="1"/>
            <button id="aMenos" text="−" w="44" h="40"/>
            <text id="aVal" w="64" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="aMais" text="+" w="44" h="40"/>
          </horizontal>
          <Switch id="usarItens" text="Usar itens de recurso (Uso rápido) se der para completar" textSize="13sp"/>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <Switch id="treinar" text="Treinamento automático" textSize="15sp" textStyle="bold" layout_weight="1"/>
          <button id="treinarSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="treinarCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <text text="Com fila de treino livre (3/4, 2/4...): Resgatar → Ir → Treinar (quantidade que o jogo sugerir)." textSize="11sp" textColor="#777777"/>
          <horizontal gravity="center_vertical">
            <text text="Conferir treino a cada" textSize="13sp" layout_weight="1"/>
            <button id="rMenos" text="−" w="44" h="40"/>
            <text id="rVal" w="64" gravity="center" textSize="14sp" textStyle="bold"/>
            <button id="rMais" text="+" w="44" h="40"/>
          </horizontal>
          <Switch id="treinarMenos" text="Sem recurso para tudo: treinar a quantidade que der" textSize="13sp"/>
          <Switch id="usarItensT" text="Usar itens de recurso (Uso rápido) se der para completar" textSize="13sp"/>
        </vertical>

        <horizontal gravity="center_vertical" marginTop="4">
          <text text="Opções gerais" textSize="15sp" textStyle="bold" textColor="#444444" layout_weight="1"/>
          <button id="geraisSeta" text="▾" w="52" h="44" textSize="18sp" style="Widget.AppCompat.Button.Borderless"/>
        </horizontal>
        <vertical id="geraisCfg" visibility="gone" padding="10 0 0 6" bg="#10000000">
          <Switch id="prints" text="Salvar print dos erros (Download/aoe_bot)" textSize="13sp"/>
          <Switch id="teste" text="Modo teste (1 conferência)" textSize="13sp"/>
        </vertical>

        <horizontal marginTop="8">
          <button id="iniciar" text="INICIAR" layout_weight="1" h="48" style="Widget.AppCompat.Button.Colored"/>
          <button id="sair" text="FECHAR" w="96" h="48"/>
        </horizontal>
        <text id="status" text="Parado" textSize="12sp" textColor="#555555"/>
        <text text="FECHAR só esconde o pop-up. Para encerrar tudo, segure a bolinha AoE." textSize="11sp" textColor="#999999"/>
      </vertical>
      </scroll>
    </card>
  </frame>
);

var bolha = floaty.rawWindow(
  <frame>
    <button id="b" text="AoE" w="58" h="58" textSize="12sp" textStyle="bold" textColor="#FFFFFF" bg="#CC2E7D32"/>
  </frame>
);

var FORA = -4000;
function telaAtual() {
  var m = context.getResources().getDisplayMetrics();
  return { w: m.widthPixels, h: m.heightPixels };
}
function esconder(w) { w.setTouchable(false); w.setSize(1, 1); w.setPosition(0, 0); }
function exibir(w) { w.setSize(-2, -2); w.setTouchable(true); }
function mostrarPainel() {
  ui.run(function () {
    esconder(bolha);
    exibir(painel);
  });
  // centraliza depois que o pop-up terminar de se desenhar
  setTimeout(function () {
    ui.run(function () {
      var t = telaAtual();
      painel.setPosition(Math.max(0, Math.round((t.w - painel.getWidth()) / 2)), Math.max(0, Math.round((t.h - painel.getHeight()) / 2)));
    });
  }, 200);
}
// A bolinha fica na borda esquerda, no meio da altura: longe da lupa, do mapa e do perfil.
function posicionarBolha() {
  ui.run(function () {
    var t = telaAtual();
    exibir(bolha);
    bolha.setPosition(0, Math.round(t.h * 0.5));
  });
}
function minimizar() {
  // O pop-up encolhe para 1 pixel e deixa de receber toques, para não
  // atrapalhar os toques do bot no jogo.
  ui.run(function () { esconder(painel); });
  posicionarBolha();
}
function atualizarBolha() {
  if (fechado) return;
  ui.run(function () {
    bolha.b.setText(rodando ? "AoE ▶" : "AoE");
    painel.iniciar.setText(rodando ? "PARAR" : "INICIAR");
  });
}

function mostrarCfg() {
  ui.run(function () {
    painel.tribos.setChecked(CFG.tribos);
    painel.eVal.setText(CFG.energiaMin + "%");
    painel.iVal.setText(CFG.intervalo + " min");
    painel.fVal.setText(CFG.intervaloFarm + " min");
    painel.comicios.setChecked(CFG.comicios);
    painel.nVal.setText("Nv." + CFG.comNivelMin + "+");
    painel.cVal.setText(CFG.vigiaSeg + " s");
    painel.dVal.setText(CFG.distMax + " km");
    painel.tVal.setText(CFG.tempoCom + " min");
    painel.farmar.setChecked(CFG.farmar);
    RECURSOS.forEach(function (r) { painel[r + "V"].setText(String(CFG[r])); });
    painel.tropasLivres.setText("Tropas para farmar: " + totalFarm() + " de " + TROPAS_FARM + " (1 tropa fica para as tribos)");
    painel.prints.setChecked(CFG.prints);
    painel.construir.setChecked(CFG.construir);
    painel.usarItens.setChecked(CFG.usarItens);
    painel.treinar.setChecked(CFG.treinar);
    painel.usarItensT.setChecked(CFG.usarItensT);
    painel.treinarMenos.setChecked(CFG.treinarMenos);
    painel.rVal.setText(CFG.intervaloTreino + " min");
    painel.kVal.setText(CFG.intervaloConst + " min");
    painel.aVal.setText(CFG.adiarConst + " min");
    painel.teste.setChecked(CFG.teste);
  });
}
function lerTela() {
  CFG.tribos = painel.tribos.isChecked();
  CFG.farmar = painel.farmar.isChecked();
  CFG.comicios = painel.comicios.isChecked();
  CFG.construir = painel.construir.isChecked();
  CFG.usarItens = painel.usarItens.isChecked();
  CFG.treinar = painel.treinar.isChecked();
  CFG.usarItensT = painel.usarItensT.isChecked();
  CFG.treinarMenos = painel.treinarMenos.isChecked();
  CFG.prints = painel.prints.isChecked();
  CFG.teste = painel.teste.isChecked();
  for (var k in CFG) store.put(k, CFG[k]);
}
function ajusta(campo, passo, min, max) {
  CFG[campo] = Math.max(min, Math.min(max, CFG[campo] + passo));
  store.put(campo, CFG[campo]);
  mostrarCfg();
}

var rodando = false, botThread = null;

// Menu sanfona: só uma seção aberta por vez
var SECOES = ["comicios", "tribos", "farmar", "construir", "treinar", "gerais"];
var secaoAberta = null;
function abrirSecao(nome) {
  secaoAberta = (secaoAberta == nome) ? null : nome;
  ui.run(function () {
    SECOES.forEach(function (n) {
      var aberta = (n == secaoAberta);
      painel[n + "Cfg"].setVisibility(aberta ? 0 : 8);    // 0 = visível, 8 = escondido
      painel[n + "Seta"].setText(aberta ? "▴" : "▾");
    });
  });
  // recentraliza, porque o tamanho do pop-up mudou
  setTimeout(function () {
    ui.run(function () {
      var t = telaAtual();
      painel.setPosition(Math.max(0, Math.round((t.w - painel.getWidth()) / 2)), Math.max(0, Math.round((t.h - painel.getHeight()) / 2)));
    });
  }, 150);
}
var fechado = false;
function status(m) {
  if (fechado) return;
  ui.run(function () { try { painel.status.setText(m); } catch (e) {} });
}

ui.run(function () {
  painel.eMenos.click(function () { ajusta("energiaMin", -5, 5, 100); });
  painel.eMais.click(function () { ajusta("energiaMin", 5, 5, 100); });
  painel.iMenos.click(function () { ajusta("intervalo", -5, 5, 240); });
  painel.iMais.click(function () { ajusta("intervalo", 5, 5, 240); });
  painel.fMenos.click(function () { ajusta("intervaloFarm", -5, 5, 240); });
  painel.fMais.click(function () { ajusta("intervaloFarm", 5, 5, 240); });
  painel.nMenos.click(function () { ajusta("comNivelMin", -1, 1, 30); });
  painel.nMais.click(function () { ajusta("comNivelMin", 1, 1, 30); });
  painel.rMenos.click(function () { ajusta("intervaloTreino", -5, 5, 240); });
  painel.rMais.click(function () { ajusta("intervaloTreino", 5, 5, 240); });
  painel.kMenos.click(function () { ajusta("intervaloConst", -5, 5, 240); });
  painel.kMais.click(function () { ajusta("intervaloConst", 5, 5, 240); });
  painel.aMenos.click(function () { ajusta("adiarConst", -15, 15, 600); });
  painel.aMais.click(function () { ajusta("adiarConst", 15, 15, 600); });
  painel.dMenos.click(function () { ajusta("distMax", -10, 10, 500); });
  painel.dMais.click(function () { ajusta("distMax", 10, 10, 500); });
  painel.cMenos.click(function () { ajusta("vigiaSeg", -1, 1, 60); });
  painel.cMais.click(function () { ajusta("vigiaSeg", 1, 1, 60); });
  painel.tMenos.click(function () { ajusta("tempoCom", -1, 1, 30); });
  painel.tMais.click(function () { ajusta("tempoCom", 1, 1, 30); });
  RECURSOS.forEach(function (r) {
    painel[r + "M"].click(function () { ajusta(r, -1, 0, 4); });
    painel[r + "P"].click(function () {
      if (totalFarm() >= TROPAS_FARM) { toast("Já usou as " + TROPAS_FARM + " tropas de farm"); return; }
      ajusta(r, 1, 0, 4);
    });
  });
  bolha.b.click(function () { mostrarPainel(); });
  SECOES.forEach(function (n) { painel[n + "Seta"].click(function () { abrirSecao(n); }); });
  // FECHAR só fecha o pop-up (vira a bolinha). O bot continua rodando.
  painel.sair.click(function () { lerTela(); minimizar(); });
  // Segurar a bolinha encerra o script inteiro (para o bot e some com a bolinha)
  bolha.b.longClick(function () {
    rodando = false;
    fechado = true;
    toast("Bot encerrado");
    try { device.cancelKeepingAwake(); } catch (e) {}
    floaty.closeAll();
    exit();
    return true;
  });
  painel.iniciar.click(function () {
    if (rodando) {
      rodando = false;
      status("Parando... (termina o que estava fazendo)");
      ui.run(function () { painel.iniciar.setText("PARANDO..."); bolha.b.setText("AoE ■"); });
      return;
    }
    lerTela();
    if (botThread && botThread.isAlive()) { toast("Espere: o bot ainda está terminando de parar"); return; }
    if (!CFG.tribos && !CFG.farmar && !CFG.comicios && !CFG.construir && !CFG.treinar) { toast("Marque pelo menos uma função"); return; }
    rodando = true;
    atualizarBolha();
    minimizar();
    botThread = threads.start(bot);
  });
  esconder(bolha);
});
mostrarCfg();
setTimeout(mostrarPainel, 300);
setInterval(function () {}, 1000);   // mantém o script vivo enquanto o pop-up estiver aberto

// ---------------- MOTOR DO BOT ----------------
var CONFIANCA = 0.8;
var MAX_FALHAS = 3;
var PASTA = "/sdcard/Download/aoe_bot/";

var T = {
  lupa: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAAfAB8DASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDxSScOAqg7M55OSx9T71qeFvC3iXxrrEWh+FtGuNRvZSMRwrwg/vMx4Ue5IrDEqlc5xX0R8FLzVdI/Zj+JuveEPMTX1vEhlmtx+/jtNiZK45xy3P1qZe4kkJe89Tl9U/Zf+M2m2FxqFz4Ytbr7IheWKz1CGeZQOv7tWJP0FeUPaOrPbXsEsTIxBjYFJI2HUc8g+ore+GfiTxbY+PtDu/CuoX39qTX8SosTszzbmG4EDqCM5r0T9rmLSrL46aqmmJEsk1pbT3ixngXLJ8+fQ9K1pzlzckjOcVbmR414Q8M+IPHfiCz8L+FdPlvtQvXCxxoOFHdmPZR3NfT194/8IfsceHv+ED8LQWfinxpqmyXX5JWJto1I5i49uMfieuK+XPBfxC8YfDTVn17wTrUmnXNzA9uZVRWJjbqCGB5965671G41C6mv725kuLm5cyyzSMWZ3JySSepzRKnKbXYn2nL6n1B/w1z4H0SN9V+HXwH0bQ/EkiEf2i8iyCMnqVUKDn8a+etf8S6r4i1m98Q61ePdahqEzT3EzHl3J5rn1uMDFDTxRQvcXMjLGpAJAycmrjRUXoKU29z/2Q=="),
  mapa: images.fromBase64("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"),
  bca:  images.fromBase64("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"),
  ba:   images.fromBase64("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"),
  auto: images.fromBase64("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"),
  jos:  images.fromBase64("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"),
  tribos: images.fromBase64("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"),
  hornb: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAcABwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDwPxRpIm1eWYySF3bHz8/QD0Fev/sG+NtY+Dn7R2heKtP8P2WqRzz/AGK8stQTdDLDKNrZHcjqPcCuQn8C+KNTtZ/GEXh+6bTYJgs155RKRljwGPbPvXU/DbTLS31SE28splEgMXkEht3bGOc1/R+XZRTzCpKE2uVp7/1+B+IV8ZWwtGM0tfI/Xm71G3b433Xwrufg74JhsYfCcOpw3L2sas0jzOhXJGAMDOOteV/Dn4l6Z8S9Ivda1b9nHwrcNaa3fWELxadG48uC4eNeWGecZ9Oa+gvgP4U8Ka18DPCl/wDEnwpbXms/8I9bx39zq1or3DFUHDswJz9TXyh+2D+0APhN8Zp/BPwY8HeG49Nt7KN7uOPT4RtumZ2YEbeu0xn8a/M6FSi686HI7x0um7NrRvfrufYUZVfZKq56PXz16HyJ4P8Aibb+CLKP4jfDGGa+8E66VGoabKgke1lx80MqN14JGOhHIr134QfEn9jnTtXHiuOy0bSrxWEnmXEoEcZ64VHPBH+7XgfibXbn4cfFLS7PwtbQQ2XiO7FtrGnPHut503AAlM8MM8MOa5f41+ENE0fxnd29pb5RZjtD4OOT7V9Nkecx4tyGnnFFOlJ2U10b7o+Wg6mS495bVtUitYt728/PzP0E+In/AAVG8EeHfB7+Hvh5dpqV1JCwj1O5uUS2gbH3jtYs3sAvPqK+B/F/xp8e+IfEd3rumajM73cxlvLq4QlrmY/ekwT8q42qq9lUVz/hzSNOYxk2q/KDgAV9h/syfsqfCP4kfCe18U+JrC7e7luZUYxXIVcKcDjbXq4PJMHGDnt382zlzjiaWXU4tx0b6H//2Q=="),
  sold: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAgACYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD4I8T+Mtf8YajHe6qSsMagQW0SbY4U7BR24r6E/wCCdX7CHif9uz4yy+HnvJ9O8L6PCJ9f1WJQWRD92NM8FmIx7Dmvk+51HVLO/aO+MkUuASkoIIGMjg1+o/8AwRC+HPxS+LX7OHjm1+Gfxo1PwHq0fiW3ez1uwsop0kPlHKSxyKRInA+UEV7Oa4ueCwEpwdnor9jxsFSWIxKjJX6nr37aX/BEn4Dat8Dzq37N+lz6H4n0DTz5eZjImqlRnEwPRz2ZcDoMV+QGo2mr6LNf6JqtjJb3VpO0Fzayrh45VbaykdiCCK/Yv9l63/bu+P3jvxlo/wASv22LoaJ4H8XNot3b+HPCdnazamURX3GTYdgOcEYP1r8r/wBv2+l039s34lWNtCLVf+EnmYxgDgnnPHGSTnPvXmZFja8qssPVnz6Xv/SOzM8PSUFVpx5TkfB3xj8X+CdNbRG06DULEv5kdnf2wkWKTpuX04z+dFcFc6hq9pEl/L5ywzMVildCFcjqATwcUV9BKMJO55CnNKx7h+zf+1H8DNR8LJ8Ff2yPhiNe8N+X5Wl+K9KQJq2iEkYZXHM0Y/utkgdBX3v+yp8Z/HH7Bfw4tdQ+DVlYfF74D3EjXkviLwbAqa1o5c7j9st87mK9z2A7HivyLsdO0p3z58hD8CNRn8q+9v8AgnV8DdY+Bvhyy/ax1/466z8NdG0mC4u/FOg3SCWTxFYKpZTDan7yNwpLD1ZTXzmcUKCouXNo38L1Tfl1T/A9nL61Rztbbqe4fsnf8FJfCuh+L/itbfs/+APEfjzxV438bS3/AId8PWGntFGsTQoonuZHwsKhsg5OeK8N/aa1v9nj4SfFK7+PX7aNt4f8bfE3VoCy/DLwdIUsbBwPkN7Mv32HAIyCccZr2Dwn+3J+zd+3PpXij9m/9ku8f4DeM/Edy8lj4ii0mKNdcULhxJLGN0BYZ6c1+d37YH7Pqfs4/GTUPAF1danfLBawuNdvWDpqbso3zwuPvxFicck+tcOW4eFTGOMk6ba26tevReh04ytKGHTj7yXXp9xyfxp+Nvi/44+MZPFXiiG0s4VHl6Zo+mwCK10+AfdijQAAADv1J5NFckz6OG/e3DsCOAB0or6+Kp048qWx89KU5u7Z/9k="),
  inat: images.fromBase64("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"),
  hTrein: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAXANkDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDA/Ys/YJ/4Im/t1ftkfGH9m/4OfA/xzP4X+GHhu51TTPGifE95U15oJ0hZooxBhIWLFkfexK4OBnA+RvioP+CUviD9lDw38e/hT8E9d0Dx1o/xUh0zxb8ONV+JT3U2raELd3aa3l8hWjUsFjMnlkow/iB5+k/+DUFUX9qv48beFHwYu+n/AF9wV+WGrEFJy7IMXzj95E3qfWvWp026ko3eljyZzSpxlbe5+pP/AAU6/ZL/AOCR3/BPKP4La/cfsk+O/FWk/FnwkviC7Z/izLa3GlQMsDeXGgtmWVwJjySoyvvXhf8AwWT/AOCZ3wD/AOCcPxU+FfxC+D/iHW/E/wAMvihoUevaboeu3KxahBChheS2eaNRgPHMm1wgKknIOMn9Lv23dd/4J4XHxR/YZ+Gv/BQD4FP4h0vxF8LLG30rxLJ4int7TSZjDYrGlzaxgLPC8pTeS42DsRmvzZ/4OLF/bH0f/goTqXgn9rHxTYXOn6TpyJ8NP7F0z7JpqaE7Ewi3iy2xgQUkBLHemMkBawpOTklc2qRSi3bsewf8FEP2QP8AglL+xH+zL+z/APtJeGv2O/GviaD426CdUl0m6+LM1s+lr9mtZvLVltZBKf8ASCOQv3B64r5V/ap0r/gmt4L/AGk/hZ4x/Z28Ca/rPwz17wfZXvjnwFd+LnGq6XqLz3EVzZyXXlny5ECxuPlwQV4G4gfph+3t+0x8Ef2XP2HP+Ce/j/47fsxeHviTpdt4WsrphrV3eRzaasNpprvJbLBKkckhGDtmV0JjAwATn8nf23rPWviH+0lrv7XGj+E9UsfAPxX+IGsan4D1bUrIwrqNul784VcnBTzEVh2J706Tk1d36hUtF6eR9Wf8F5v2JP8Agn9/wTU+N3w5+DPwI+Cnii8fVNPt/EniS/1fxxI/2vTzNLEbCNfK/cs3lk+fkleAFPNekf8ABQH/AIIa/s/zf8E9fDX7fP8AwTr0fW4pLPwlZ678RvAmp69/ad1ZWV5ZxXayqwUMGhSQMykDdGd4xtIOd/wd4gf8NyfDZmccfCK0GCP+n26qx4B/4KeeKv8Agmb+398LtT8TRz6j8M/F/wCzv4C0/wCInhxl3pNaHRYV+1pG3DSxZY4/jXcn8XBCUnFcr1K5YObUlofLfw1+GX7B+tf8Ek/G37RPiH4F+Jpfit4V8YWHhe21WLxm6afcS38VxPDetb+V8vlpbyKYskMQp3DJA4X/AIJSfsdeG/24f22fCnwa+I+qNp3gqKQ6j451T7T5ItdMiKqw8z+BpZpIIFP9+da/Qj/gsv8AsE/CL9j7/gnx4/8Ai/8AsyeJtO1H4U/Gb4veFPEvgqPT5tyWamw1YzQJ/wBMgZEaP0V9p+5Xy1+zP8Jvh98Kf+CbN/4i8d/tV+HPhL4r+Nviq3bSrzXtK1K5mufDejzGRhF9ht5mRZdSEDbm2g/YhjNUp3g2upMo8slzHin/AAVH/Ym1b/gn1+3H45/ZnuIbg6TpeoC68K3lxkm70q4XzbZ938RVG8tj/fjcdq+y/wDghH/wS5/Ym/4Knfs/fE/wx8T/AAX4g0P4geC0toNH8X23ithaXtxfR3rW+bQpgGA2wLKGO9WzxzXrH/Bcf4f+Bv8AgoT/AMEv/hT/AMFOfgz4+0nxvrnw7gj8KfErxDoVncQJdLlY3lMdxHHMipdNvAdBhbvd05r5X/YS/aX8bfsGf8E8LL9qjwGsq3p/ar0cyKjlFvrXT9HnkntWPdXW92kf7VZzqc1LfUl8lOrrs0fHN/8As9/FPSv2hpf2XdS8MzReMoPFp8NzaUVO9b8XH2cx+/7zjPpzX6Kf8F1P+CX37E//AATA/Zz+Fmj/AAs8CeIdX8d+OrI/2j4wuvFjSWMElpHbm4aO2EZV/OaU7fmARRxmvpH/AIKefs9/Cf4V/tJr/wAF8/hfeWE/gPW/hMviDwzgqDeeMrmKOz00CPrv2XIvG/utYyZ5rx3/AILI6jqHxr/4IL/sZ/Hq/uZLy7tIjpd9eStuZn+ytEck9y1ofyoVdTlHUbjGMZff8jkR+xz/AMExdC/4Ir6D/wAFPr79lTxdqmvTeJofDureGm+KE1tBLcCV4ZLlJRbOVDFNwTacbiM8Zr5f/awtP+Cbepfs9fC34x/sufDvW/C/ii58SXtr8SPhzr/jJ7+5NrGsEkE8MpiQpBKplUSBAc54O3n7u+E/xI8E/Cj/AINW9C8YfEP4IaH8QtLj+MciS+G/EV5eQW0ha9kxJvtJYpNy4OPm288g18L/APBTX4gaN+2f4+f9tL9nb4Iaj4e+F2keG/DXhe8RLPZZ6JqcenBf7PRv41XypAj/AMSqCcE4rWlCc230v3HLl5VZfgfYf7Wf/BDf9nj4sf8ABMPwx+3p/wAE6PDWu2HiO38J23ibxr8O9U8R/wBq3I02eIuxiOxW3xbHcDA8xFbA3AA/J37Ofw4/YS8Wf8Eyfi98aviP8CfE138T/h3faXp2mara+M3hsbyTVXukgne3ER2/Z/s53JkiT5Rlcmvo7wX/AMFLfiJ/wTA/aQ/Zj+JloLm+8F65+zT4YsfH3hnPyahp7XF4DKinjzosl0bucqflY16r/wAFav2Fvgd+z9+wT8Z/2wf2R/E2m3vwn+PWv+C9a8OWVgcLp91HNqDXEcajhYj56Mq8FG8xCBtGcnOcLJ6j5IS1XzPMf2QP2Rf+CM37SP7Yvwa/YT8L/DLxR4s1bxX8Pba/8dfELRviU0dlbayukPeXNvBbrC27bLGyMC67CSMHbz5Z+078IP8Agkt4e8MftLfBzwZ8NPEHgX4ofCTX307wBda58RWvoPEwh1UWs4SAwxkTeUrv5Y3ABs5+Wsj/AINpMr/wWW+FDMeBDrhJ9P8AiT3leL/8FBtSstD/AOCpfxh1zVYBLbWXxu1meeJh9+NNUlZlx7gEfj70Rk+dqTasTLlUFtue7/GH9hP9lD/gl58APh344/bu8CeIPiV8VfidpB1rTvhlpHiQ6LYeH9M+UK97cxxSTSTOWwEQKoKOCTtyd6b/AIJofsk/t9fsD+MP23f+Cbtv4k8KeK/hgpl+Ivwf8S6sNUVLcI0hnsrookjL5aSOocHd5ci8FRn1P/g7D8LTeP8A4ufBD9sDwPKNR8CeM/hbDY6Nq9r80HmxTy3IQsOFLRXSEDvtbH3TiP8A4Nndd/4Ul8EP2tP2l/iTJ9j8AaR8Mo7O+uLs7YLm+IuGSBc8M5U7Mf8ATZR3qua9PmT1HZOpyW0Py2+Efh7w34u+LHhnwp4x1RbHSNT8Q2dpql7JcLCLe2knRJJDI3CBULHccgYyc4r9a9A/4J//APBt74q0/wCKfiXw18V/jvd+HPhFZvL4n8XJqNkNJnl3mOG2tZzb5uJpnDCJVX5wpbO0Zr8dZ5lkmeVUADMSB6A9q/Wz/ggx+0T+z1+2Rouj/wDBGf8AaL/Yr8Mar4S1a31LWl8WaVPcRX8mqRxu/wBruWDY3CI+UjqV2bVABBONq0KkY8yJpRV7Ox+W/h7wLN8WfjFY/Df4QaPdyt4k8Rx6f4asbtxJOfPnEcCSMoAZ/mUMQAM5IwK9O/4KOeC/gl8Mf2ufEXwU/Z70eKPQ/A0Vp4cub+CV5P7W1Ozt0hv707mbBkulmIVflxjA5r3r9l34K+Ef2NP20v2gvj5DqS6n4b/ZgGuL4Y1C4wwvNae5k0zR1J6NIJZPPOP+fZj0FUf+CI3gT9i/x1+1Lrfxu/bp/aL8MeF4/B1n/avhqw8ZKXttZ1mR3MUky5HnRQyBZXiyDISoPG6o9rZ3JUYPTq/I9Lm/4It+Afg7/wAEYfiR+2v8e9Ruj8WNMuNJl0rw3Z6gUHhu2uZrfbFex45uJYLhZTG3MatH3JA/NTHsv6/41/Rp4S/Za/Ze+If/AASA/aA8LeLP+CqPh/xfonxA+Iya14y+Mp0Vhb6ZfNLYt5DxGUliSkajDAASKAMCvxf/AOGTP2L/APo/y1/8I5v/AJJpUakpX6mlSklbY6P9gD/gsX8ev+Cb3hrWdI/Z++DPwylv9dZ11jxNr/h2e51G9t2bK27yLcIPKU8hAoHc5NeNeMv2hrPxd8dIPj1P8FfBunpcavFqE3gvTdPmTRJCm0GIwGYuInKksgkH3iAQDRRXRGMbt9zlbfKl2PZP29f+Cwfx+/4KK+AfDnw9+Nfwz+HNh/wiM6/8I1qvhvw5PaXmnwBNpto3aeRRCwWMldvWJSCMHNz9qj/gsx+0d+2h8JPB3wu/aO+D3wx8UN4KjsU07xPfeHZTq0yQGPeslx54+WfywJVUANuOAp5ooqOSC2WxTnK17nUfGb/gvr8e/wBoL4e+G/hJ8aP2RPgH4g8N+Do0j8MaNqHgi5aLTEWMRKkOLwFF2Kq7QcEAZzivM/j1/wAFVvir+0b8SPhh438ffAf4Xx6V8I7KS18J+BdM8NSQaF5bP5hEtqJvnG4KcBlB2jOeclFTyQXQaqTe7NL9ur/gsN8dP+CiPiPwh4u/aP8Agf8AC+61PwdqEU1le6b4fuIJbu1RixsLhjct5lszHJQYPowyc8n+3B/wUQ+I/wDwUD1Tw1rHxU+Dnw98O6h4V0caXp1/4K0KSykksIo9sFrJumcNHEM7BgFQSM44ooqoRipKyKlKXKzF1X/goL+0R4h/Ybsv+CfPibV7XUvAOk+Lk8QaObyJ2u7CVY5E+zxSBgBATK77CDhmOCBxWn+2R/wUK8eftp+BvA3gHxn8E/h14Ys/h1p39m+GX8FaFLZyQ2Pa1cvM4eMNl+m7czHPJooqlGPMClLlPSf2X/8Agtj+0J+yn+yPffsT+AfgV8K9S8D6yl2PE1t4g8N3FzNrbXHyyPcsLlVZvLEcYIVdqxJjkZrjvFH/AAU6+Ifif9iG0/YFn/Z++Ftt4Osbr7dZ39n4cnXU4dQICtfic3BHnso2MxXBU7cYAooqY0qalLQd3yp/I5T4i/8ABQL9of4ofsc+Bf2F/GGu29x4E+H2vXOraLbbG86SSXeFSVt2GjjEswQADAmbrxj2L4y/8FuPj98bv2OYf2E/FP7Pnwisvh9YWC2+hWOmeGLiObSZE3Fbm2c3LeXMCzneQcl2yDuNFFNxg2vdRjeSlZM0tA/4LqfHvQP2UNN/YoP7LnwR1D4babCg/wCEc1Pwhcyxzyq283Eh+1gmZpMuXGDuJxgcV5/8fv8AgqZ8Vfj7+z34c/ZbPwC+FnhHwJ4c8ZweJk0DwT4ZlsYr69jili/0nM7GVWSVw3O48c8DBRW1LCUZq+p0c0rbmT+3F/wUf+Iv7d/h7wfoHxH+CXw48OHwNpiaX4fvfBfh+Wzmi06NSI7Ji88gaFCSyrjgknPJrD0//goF+0RafsOan/wT4v8AW7fUPh7feJrfXLS2vome4024j3EpbybsJE7EMyEEbgSNpZiSiqjh6SVrEat3ubX/AAT9/wCCj/xP/wCCcPjS8+J/wU+EfgLVvFFwDHZeI/FujTXd1psZjZJI7cpPGIw6sQxwSRxnHB5L9sn9rfxL+2v8Z7z47+OPhh4O8N69qgZ9bPg3S5LSLUblnZ2uZkeWTMrbgCwIzgZGeaKKwq0oRfMtGDvy2uei/AL/AIKxftH/AAX/AGf5P2TvGvhvwj8T/hcJ/Ps/BPxK0U39vp0mWO61kR0mg5J4R8DccAbmzg/tE/8ABSL48/Hz4PWX7Nmj6F4Y+Hvwxsb37anw++HukfYdPuLrtPclmea6kHGDLIwBAIAIBBRWEYKM7l0G3Llex4l4H8VTeBfGOl+M7bRtN1GTSr+K7Ww1mzW5tLkxuG8uaJuJI2xhlPUEivrjwR/wWj+KnwK8N61Yfshfsv8Awi+EGv8AiOwaz1bxp4M8O3DaoYWPzJDJeXEy24JwcIoAIBGCBgoq6zbjqd/sqcY3SsfPUP7U3xJi/Zx1z9mOFrX+xvE3jaDxP4g1FkZr/UbuGGSKKOWYt88SmWSQKR99y2TXnIIHCjp6896KK5FLWxzONla57/8ADz/gov8AGj4YfsE+M/8Agnl4c8P6A3g/xz4hj1fWtRubWVr9ZENuVSNxIEVd1spOVJ5NfPf/AG8R/k1FFd0KNO17HJLV6n//2Q=="),
  hConst: images.fromBase64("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"),
  trpop: images.fromBase64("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"),
  treinb: images.fromBase64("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"),
  obter: images.fromBase64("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"),
  usor: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAdALIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD7q0+JlTzHY4J4Vuwr5K1f/grP4a0f9qkfshzfsofEqXxsb7yLbS7e3sibiPaXW4VjcAeU0Q8zcf4evpX2bp2kx2u1rqEMAuNrnp71+a3jUoP+Dl7w40DAqPC0fOOh/seXiv5h4fwGCxjxH1iHNyU3Natao/Wcxxdek4ezdrysz7M/bY/ba0f9g/4f6Z8Qdf8Agl4u8SaZfziC/wBR8PxW8h02VmRY45A8i4Ls20EZGRj0qx8Zf2xvhh+z3+zvo37Q/wAdPDWv+Hn19oYLDwjJbxz6vLdzZKWixRuUMpAJPz7R3IrA/wCCstqs37FuqHqh8UaBlccD/ia21cN/wWr/AGJvj5+0x8BfC/iz9nEm88UfD3xENbsNNSVRJdp5eCItx2mVGVGVT94ZA5IBWAwOVYqGFjXXIpzkpSv0STS8rt7mNbE4mlKo4O7SWlvvNif/AIKl2nw8+JXg/wCG3x//AGQ/iN8Pl8earDpnhPV9YSxubaWeV1VEm+zzsYHJcZUgsvcYBI9g/aY/aw+C37JPgYePvjn4tNql1c+To1hY25nvdTuDgCG3gX5pWJwOwBIyRmvz/wDgN/wVz+Bn7SPjPwt+zt/wVB/Z/Phjxd4d8SWt1petXsM9taW+sQ5WKaeIlZLV9zH726ME87R0n+O3iGX41f8ABxl4O+Fnj67judA8DaVbSeHbOZg0HnHTftolVehYzSg7v+mS/wB0V6Vbhen9ctXounGnCc5WleM1Hbkl57PsYRzGXsk4T5nJpK6s1fe6PpLx/wD8FRdZ+EvhKD4i/Gf9gz4weHPBMhV28T3FjYz/AGaNukk9tFcmSAc5+bB9q+hfg58fPhp+0T8M7P4q/BLxhZ6/4fvcNa3tpkYOOUdG+ZHU8FWAIz0ro/FngzTPHPhS+8KeJ7aG8069t3g1GzuVBjnidCrIwPUEH6V+W3/BAe+1v4a/tV/H39lS2uZbnw7oepyyWETSkpBNBeyW25fQsmMnvsFeJDAYDNcnxGJoU3TqUbO121KLdurbTX4nb7eth8XThOXNGem1mn/kfeH7Yv7YOk/sXfC3/heGv/CLxL4l0SKYLrc/hpbd201MhVllEsifIWIXK5weuBzXkmif8FlbPWfgcn7T1h+w78Xrn4eeU8r+KLW206ZIoY3KySmJbveEUq2WIAGDz3rr/wDgrlYPD/wTU+LuLhCqeHM4VgePtEP5818M/s2f8FPPhP8AAP8A4JReF/2Z28B+IdQ8aeJtC1TRtCt73SHtNMu5bm4mjEn2y42QyRr5y7trHB4OOcejkOT4bH5NGtHD+0qe05H7zXu2u5eTRz43FTpYtwc+WPLfZb9j9Ov2d/2ofg/+118JLD4xfAnxN/aGj3zsrNNAYpreZCN8M0Z5R1JGRyOhBIOa5z/god8X/h98B/2PvG3xG+IfifVNOsV0QWP2nQPLF75twRCn2fzDt83L5BPTBPavLv8Agjf+xP8AEL9ir9lZfA/xT1C1Ov67rUmr6lY21yssdjvSONIQy8MwVAWIyuTwSBmof26/hRon7efxzX9iy81eNdB8L+BrrXvEUyTgKmrXcMlrpSN6mPdNc7f9mMnivMo4DL1xNOnTm3h6cm3Lf3Ytfron3OmVfERwCk1aclttqet/sL+C/gB8P/2X/A9n+zrYgeEp9BivdLclTLOZlDvLOR96UsTv9GyOgFebft0f8FS/An7B3jfTND+KPwD8cX1nrsYGi69oSWr2V1KMeZAN8ysHXKkgjncMZ614j/wb7fHnXLbwb41/YB+LMgh8U/C3XLhtOtrhwGazaYpNGufvCOfceP4Z1xwKyv8Ag5dsoLT4afBjyGT5vHdzkqc4/dRce3NenRyOk+MpYHGpzjNyd7tNprmUrre6OeeNf9kqrS0asu+2jPd/E/8AwWL+HXwS8aaD4U/am/Zt+JPwuh8SME0jxB4m0u2lsHY4+/JazyFQNwJwrFRycDmtz9uf/gpx4R/YHTRPEnxG+C/ivX/DGuwR/YfFPhwWs1k8772EJaSZWDlF3g4wVYYJwcfNn/BdT4yfB39qj4FeBP2Q/wBnjxXpPj/4mXvji0aDRPClwl9NpyxwTxTCYxFhAd0ihlYgjDEgBc1X/wCC73w81z4T/wDBKH4VfDbX7uO4vfD2saLp15Oku7fNFp00bkHuMqea7cJkOUV6+C9pScHVlKMoOUlotpK+q+bszmljsTGFXllflSadl80z7F1j/goongj9jKD9rvWP2U/H39mSIbu68Pxx2Zv7TTjGXGoSKZ9oiI2nAbeAwJUVwnwf/wCCt5+OPwdf44/Dz9g74xa34MNxKkmtaNbaXNIrRHEmyAXglfafRcV2f7RVjFD/AMEpvE4MMav/AMKRkI+cf9AwV5t/wb1WMV9/wTC8Nr5oDp4g1QoPNxn/AEg9a85YXK6eT1sXOhdwq8iXNL4Wm++67/ei5VKzxMKanZON9uv+R7r+y5+25+zN+2/4Pv8AxL8DPHEk9/oriLXNA1S0a11KwOcDzoWOeoI3KWXjGeDXKftRft3fBb9mzxFo/wANdWi1nxR431//AJAvgjwjaC61G7Xn5yhZVjj4PzOyjAOM4NfF+labF+z3/wAHKUegfD23Sz07xzoMk3iGwtyBFKZtNeaRmUcczRLJ/vc+tL/wS81Fvjz/AMFdf2lfin47jW41jQbm50zQ1uWG6ztEv3tgsYP3QI4I14/vH1Oeutw3l9Dnxqu6MaUaijfW8nZRb7X1b7DpZhWlai/jcnG/pq3Y+jda/wCCuHgj4P8AifSvDH7XH7NnxB+FFprc3k6Z4l122tbzTmk7CSW0lk8s4xxg4zzgAmvqjSNV0zWtJh17RdShvLW+t1ntby1lDxyxsAVZWHBBBBBHUGvC/wDgpf8AA7wl8Y/2D/iT4T8Y2lvIbXwteapps0mGNveWsTTRSKexymD6qzDoTXkH/Bv/APEXxd8Sv+Ce2kWnim+a4PhzxDfaTp81w+WNqhjkjXJ7J5pQegUDtXnVcDhMZkX9oYeHJKEuScbtrXZpvXodSq1KWN9hJ8yaunt+R9p+S55ErAemTxRUps7rJwq/99UV4HJM7TMs4nuZmFy7sWXKDPevzv8A2+vgL+0V+z5/wUx8B/8ABRz4SfB3W/HPhu1sIrPxPpnh+2NxeW4WKS3kIjUFiDFIrKcY3Jg4zmv0Y0cblNyCQVH3Scg10dvEhsSxXoufy5r1spzGeV4h1FFSUouMk+qenyOXGUViIKLdrO69T4t+NHxs17/goh4e8Ofs/wDwT+AfxC07S73xZpWoeM/EvjHwrNpVnpdjaXUdzIgMwBmmYxhFVMjuTiuo/wCCn/jf9sn4Y6/8IviB+zH4I8SeIvDOieJ57v4jaB4Z2yXF7ZbYQkZi+/Jx5pAUYBUZ619VSSmPyoeSJlLHJ6c4qnqF1PbKqmQuJHOAx+5j0qo5xQpVafJRXJC/utt3clZu9l8tNLGCwzknefvO2vofmL/wUd8Naf8A8FTNB8F/Db9nT9lfxtH44XxTC2peNvE/gufSLfRtP2uJY5ridV8zkodg3cpxz19C/wCCjf8AwTT+P3hj4ufDP9v39jXS18R+Nvh3YWFp4h8OySASa5b2ibFlUk/M7Rl43TOSu3HIxX6MWNw4RQ6hldclSOjA9RT55WjtfO4IViix/wAI4J/pXRT4nr4WNKnQhanTUlyybldS0ab00fSyVjKeDjUlJyfvO2u1rbHxzqf/AAVHu9e+Gktt4B/Y0+MEvxDmsvLtvB2oeBrmFLe724Alu2URCEMQS+eR2FYX/BI7/gn74z/ZM8E+KfiT8b7y2uPiX8RdR/tDxEtvMGSxTe7i3D/xNvkZnI4zgc4yfs+8sY7uxkYMYyHwTHx/+qkt4Ior9QI1JMX3sc4A6e9eZWzaKwk8LhaSpxqNOWrbdtUr2VkmddPD8lSNSpLmcdj5P/4LAv4jsf2DPF3wt8E/DLxT4t1/xtaDTtLs/DOhzXphYSxyNJL5SnykCq3J6ngV8t/Aj9kHVP2sf+CM0v7LvxB+DXiPwz4+8ArdXGhHxPoUtm327zZp4jC0qjfHIpMT46Fuegr9Y47Z2tQGuGy67icfTisHWnEkRtWRdplw2F6gf/rrbB8Q1MsyyGGowtKM1UUrvdaWt2toxSwf1jEOpJ6NWt5HwT/wSg/bF+OUX7N8nwu/ag/Z6+JVr4g+H+hTy22tyeEbt11ixgA8uJWK5e6wQgTkyBQwJOasfsK/sufCb9tJPH3x9/a8/Zj8Wad4/wBZ8bXN3dweMbC+09YtNb5LCC3O5FlSO3jUMQCQxOeCK++vDthEtkzq5y5LuW5ySR/gK3bi1L2ibJNuI1/hzVVc9hKVeph6Psp1bNuMnprdpaLRvW1yXh3CUITnzKPdH4ufHX4S+Lv2FP8Agrvovxs/Yk/ZU+IWo+DNJt7a38cWmieFb6ezm80FbpbeUhvOBhMcmd2PNBHau/8A+C/178UP2ktP+F3gr4Gfs7fETxDc6Ndf8JBqNzZ+DrtoYYp4Y/KhZwhHnfK25OqEYPPFfq/JONOVILeMZLfM56mqrwCOSNVc7ZJPmU/l/KvQjxao4zD4mdDmnRjy3cneV1a7un3ZzPLuanOmpWjJ3226nlX7KeofDP4q/Dm0+Lfg/wCBF74J1e8Jg1O08Q+Dv7L1ETqqlxJuRXkUluH5Dc818Zf8HEejfEj4sfBDw38APhN8DPHPinXv+Egg1q7uPD/hi5urG1tljuItrSxoVEhdh8nUDk9RX6cXLgwYKcRkBRn3qhGhnDx3DbhvwB0A5xXl4DN44LOY49QcuV3UXJ/nbob1aMq2EdFuyel7Hxp8bvjjqfib/gkZeponwD+Ik2va/wCBD4Vt/Co8G3R1GHUPsXkszw7NyQbgT5pG0jGM5xXiX/BIz9ozxp+yN+xZY/Ab4pfsdfGv/hKtP1q8mtrSw+Hl2Y7uOZ96bZnCoh5IIcjGM81+pFuirp7qo5D4B9KqavcNZ20M0IG6SQLz/DnuPeuuOdYX6jUwsqF4znz/ABPR9Ftsr/MweHn7aM+ezStsfA37Gv7GPxx139tnxX/wUy/az8K2/h/X9Yt2sfBHgb7QtxLo9n5awq1w6/L5vkjbtXpvcnGQB5f8WP2Zv2i/2Bf+CjF/+3x+zj8LNT8eeBvHHmp8QfCWgpv1C1MxV5pIousg8xFmUjPzFlOAQa/SPxBK094bCQkpbt3PLsepNJbaWlu8cqTOcHOCeKVPiPGPGSqyinCUFBw15eRaJd/mdLwFH2CV7SvdPzPhj9sL9rf4s/tk/AjVf2aP2Nf2evHra542tTpmra34q8Lz6TZaJZynbO0ktwBucoWQKm77xPOAD7z+wv8AsveH/wBij9m7w78B9JvxeTaXAz6nqCptF1eSMXmlCnou44UHkKor2bXt0ModG+82cenNZF9MxfKgD5AelcuJzRTwiwlCHJTvzNXu29ld9ktlZG9HDL2ntZO8rWNL+2scYSisTfJ/e/nRXB7U6+Q//9k="),
  usop: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAdALIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD7os7fc5kLNt9CMV8zfFL/AIKvfs6/CL9oCT9m7xf8PPiO3ipb4W1npth4R85tR3EhJLYeaDMj4JVgOQD6GvrDTtIjjCG8h+VR9xzjIr83P2zhAv8AwcF/ALyNpC6BbHgDg5v+K/mDh7LsFjq9WGJi2owlJWdtYq/Zn63mOLrUIxdJ7tLa+59sftWftqfCv9h/4Z6X8Ufih4L8X3em6o+yW90jQhcDS2IQqtwN4ERYvtGcgspFS+OP2t/gh8NP2cdP/at+LN7qvhXQNThRrWz17TWj1EySMfLg+zIWYyuASqDtycDOOZ/4Kw2cVz+wR453xqyMdNJQrkZOo21eYf8ABbz9k34//HX9lnwx4m/Z60SbWtW8BeI4Nc/sW0UPJcRJERmOP/lo6NghOrAtgHpTy/LcsxkMNGr7nPUlFyvpZJNLXZu9r9Dnr4nEUXOUXe0VZW+R22lf8FXPgJpfjvwx8O/iJ8IPil4Ek8YXkVl4Uv8Axt4MNraahNKyqgV45JGUsWXhgMbgTgZr3T4wfGn4Y/ALwFqHxT+N/jew0HQtP+aXUbtiFLEfKiqAWkc9AigsT0Br87fgd/wVY/Y+/b81fwd8C/29/hxceDPGnh7xTZ6hpV5Ndy21i+s27ERsZAVe3Jc8xyfLkgFqsf8ABTXxFcfGn/gsj+z/APsk+M7kS+DNMay1a40qR8295dSTTSFnGcP8sCJz0y39412VuFqcsxhQqUp0eWM5T15k4x1XLLq2vuM1mTjSc1JSu0l3Tenveh9F+I/+CuXwF8K+FoPGvjL4EfGPSPB10ytF441H4fSR6XsY8SlhIZVQ8EExjOa+h/hj8YvAPxp+H9l8R/g/4t07xDoF/GsllqenS7kcdCD3BBBBVgCDwQCMVq+KPBGk+OfB974L8TaZbXmlXtqbbUdOniVoZoGQq0ZXptIJ46V+X3/BDDUtd+Cv7anx8/Ynt7+4uvDWg391daVA05K20tvfC23Lz1eORd3qYwe1eNTy/LczyrEYnCwdOdG0mm+ZSi3brazX3eR1uvWw+JpwqvmUtO1n/kffH7Uv7XHw4/Y6+Hcfxi+J/hLxNfaN9oEOoXXhvRxefYh2km+dRGhOF3Z6sBXlGk/8Fqf2btV+GI+Ntj8FvjDN4LG7f4rXwCz6fEEbaztIsxwoYEE47Gus/wCCqGmSw/8ABOj4wKZUKp4SnO3cCQNyn+ePfivhr9in/gpb+zB8A/8Agk5pP7P3iS6vNb8barpmr6bp/g200edzqE91cTrEpkZBEUPmpkhicHGM8V6GRZJhMfkyxCoSqT9ooO0mlytXvs7W+4wxuLqUsY6fOkuW+q/A/Tr4L/tCfCP9pv4Y2fxW+BnjS21vRdRz5V9bhlKuv3o3RgGjdTwVIBHB6EVi/tq/Ezwn8Fv2V/GfxL8Z+Orjw/aWPh2SN9W0+zW4nt5Zf3cbRRMyCSTe67QWXnqQM18+f8EQP2OvjB+yN+yhdaF8abb+z9Y8TeIZNWbQ5J1Y6fE0UcSK+CQJG2biB04zzmtj/goj8Lv+G4fiTpf7A+naqYtOtfCV74p8X3MFxhY5dklrpMDEH+K6dpyvcWtedHLMDHiaVCnU5qFOV3Lf3Y6/PXRd2byxFZ4BTcffa282ekf8E/vg58B/g1+y34OsPgXfy6l4f1TTY9WGtzY+0arNcIHe5m64duhXPyBQo+7XO/tkf8FPf2e/2IfGdl4c+NvhPxxbjU7RZNL1PSPDwnsLk5IaFJTKoMi8FlxkBh618/f8G+fx312f4ceMf2E/iuGtvFfwp1udbSzuWxItm0zJJGATyI7gOOOglT2rK/4Oa9Ogsv2ffhfLFsyfH0nIkBx/oxOMdq9OGR06vGUsDjk5xm273s2mm4u/mvzMJY9xypVaVk0krWvr1R9D/wDD4v8AZZ8KeM9F8HfGHwv4++HU+vbf7J1Dx/4PmsLS5LY24mBcBfmGScAZ5Irf/bI/4KT/AAU/YXu9Huvjl4W8XSaZrcIe013Q9DF1YySHcREZvMUCQhdwXupB6V8yf8HAHjj4T/Er9jfwL8CfCfiDR/EfxG1Hxdpy+H/DuiXcV1fxEQSRykxRkvGCWEZyBljjqDjE/wCC2Xw/8XfC/wD4I2/Cn4d+PpBLrOhX/h6x1WXzg5+0xadLG4yOuGBGe+K7sNw9lOIq4NyhKHtZyg4N62W01pt0s1Y5nj8TGFWzT5Umnb8D7Ug/4KQ/B/RP2Sh+11qPwh+I6+FZZy32UeFc3qWvl7/tzQmX5bbaM+YT0wcY5rifhn/wWI/Z6+MHw9uvib8PfgL8Zda8MQ3DxXOv6T8PGuLeCRBlgWjlYnaCMgA9a6rxtpkMf/BLDVlkgUE/AmUgFxyP7Hb+navFP+DcHT1v/wDgmvFHFKQ48b6oVCzbdx/c8EeledDAZRDKcRi50W3TqqCXN9l3303Vi5Va31mEFL4o3enU+m/2cv2xf2Yv2zPC974k/Z9+K9nrU+kALqumyQyW19a5OB51vKqyJgjGcFeMA8VgftMftm/Ab9l20023+KXi2dtY1mYRaJ4c0S0e81LUnzjbDbxgs3+8cLnjNfBf7RGir+yR/wAHC/w28S/Cq1TS4PiRBb/8JLptnhYLo3PnW05ZF+U7jGsp4++u7rzV79gLWG/am/4LT/Hr4q+P41urnwPFd6T4WtbggjT7eO7NoPKB+6dkbZI5JmY/xGuqpw1gYU3jYuToKkqlvtXbso39d3bboOlj61/YyS5+blv073Pp+0/4K6/s0eH/ABZpngf44+BviH8LptYby9L1H4ieEjZWdy/AAE0ckip1Gd+0DPOK+mrW6tLuwTUbO5iuI54xJBPA4ZHUjKspHBBBBz3zXgP/AAUy/Z48I/Hb9hj4heF/GGm2zz6f4du9V0e5kwWtLy2haZHRuxO0qfVWIryP/ggJ8YPGXxf/AGBtO0zxdfy3cnhXXrrRrK4uJSWNqixyRJknkIJCg9lA7V5tTAYPFZJ/aOFi4OElGUW7rXVNOyfyOpVp08Z7CbvdXT/Q+1zHITnY3P8AtUUPa3IYgL37PRXg+zZ2aGfaGW5uSLmVzvBxk4Ga/Ov/AIKufC34ufBT9vL4N/8ABQvwZ8OdY8UeGPCyQ2nimHRbNp57NY55S7lFBwGinbaem5MEjIr9GtKj3/vyx47V0dnEklp86ghhnGOlezlGYvKsX7bl5k04td1JWZzY2gsRS5L21vfzR8Q/tF/tc/Dj/goL8IrT9mH9lLSfEniHVPGGtaWut3cnhe7tLTQrCK7hnuJ7maeNUUqkZUICSzEYruf+CoHx+/ae/Zpj+FfjX4FeDNf1jwlb+MN/xLtNB0cXkraWgj+UrtZ0yN5BXHK8mvqPzxbxhUTiYkMAcen+NQaheSwBTJ+8DHChz936Vr/amFpVKShRvTi5PlbvdyST1stklbTcw+rVJJtz9521S7H5Q/8ABUG2/Zm/4KQeGfDXh79jr4Zal4k+MF94lt4/7Z07wrdWX2KxIbzTfzyxIoAJX7xJUg44HPrf/BUj/gnN+0Nby/B/9tn9mjTJPFPj74Q6fp1pr2jx/NPrMFoVkWeMdXbf5oZB8zLIMcrg/o7pswht4mESFZly67e4xzn8asNOUtfNAwsb7RGDwc5zXTT4orYVUYYeHuU+bST5m1KyabstLLRW0OeeAVSUud6u2qVttmfHFh/wWH/Zp1X4Yf2vaeDPG58a/Ydv/CtT4PvTqn2zGPs4xFsK7/l8zdjHJx0riP8AgkD+xD8Vvg3qPj/9qf8AaQ0lNO+IXxW1SS9l0VZBv0m0aZ5vKc9nd3BK/wAIRATnIH3TPZQ6hZyzIPJkP/LSMc9BRbWdut7EDEpPlcPjnHfPrXk1s3o08LUw2DpciqW5m3zOyd1FaKyv8zrp4d80alWV3Hbp82fKP/BX7xdpHw7/AOCf3jvwxqNrqF/rHjHS5NJ0Kw0vT5bqSa4fDEYjU7VCgsWbA4x1OK+Mv2Zv2WvC37bv/BGKX4CzeEb+w+JHw4e9vtHbU9Kltpre8aeaeKNGkUbo5o/3ZxnB5OCor9iLaKVrY/v+Tn+HoB2rF1aTzIHgEaAM4Vjt61tgeIf7LyqOGowanGaqc3N1WlrW2a3FPB/W8S5zeji42sfAH/BJX/go7N43/Z6/4Vn+0xoXiTTPF/gDRbiS91W80G6ZdR061XIm3qhDTKuEZPvOVBGdxAd+w78I/g1/wUS8UfE79p74myfEPSPFeoeMmibSY9W1LRPsuixgxadHiJoxLmON3YgnazsOOM/oH4d0yG3tHkRjmVizcenygfkK6CaD/QIlV8fuwASM4FVUzvDc9erhKLpTqtO6ldRs7tJcq0k7X1G6E17OFSXMo+X3fcfiJ+0Hpvhz/gmn/wAFidA+KH7NXh7xjrnh+G3t4/iVZra3+oOouci5T7RIGM7GFopx8zYdQM8Yr0j/AIOKfizonxr+HXwv+H/ws8Pa/rmpi9TxHNHYeH7pljsZoMQs7eXhWbJ+T7w28gV+t7MumwoYUBdj8zt3OeapzxmNwQ+Q8nIIH0r0IcWUVi8NiqlByqUY8t+ZXlpZX93ocry+Tp1KUZWjJ322/E8D/Yx8JfsdfGDwdY/tKfBD4I6Jpeu3jGPUtTuvBwsdRjvNitMshkjV92X5cEhsnk5r5T/4ORPFNvrX7NPh/wCAXh7QNb1XxTe+JrbVxYaVo088UNlHHcRmRpEQqpLkALnJ64xzX6gXCoLdognEeMe/SqFsTeCdZ+QCQADjgV5eDzlYXOoY6UXNRd4py28r2/Q1qUHWwboppX62PjDxl+1X8K7n/gj1deLre31yQ33w2k8K2+mf8I7dG7OrnTTD9n8ry9wG/jeRsxzur53/AOCIf7Z3wp/ZX/Ysn+EHxo8O+NdL8TWviq9u4NMh8DajO9zDMIijRGKFlJyrLtOCCPev1nsoI1sJMA/KcDnpVbVZvsNl9pRAx3gYPTPrXZDOsCsBWws6Dcak+f4kmrbL4fNmKoVJVoTjLVK2x+cXwW/Zj+NX7Xn/AAUsT/gpH8ePhhqXgrwX4RsVs/ht4X8RRCPUr3ajolzPDkmBcyyy7W53MgwQpJ8/+LHwc+Mv/BNX/gpnqf7eHw7+GGr+Lfhd8QjKvjrT/Dto093pLzsrzSCJRllWVRMrYwQzISDg1+nniKSSaddPZztXEjNnlmPNVbTTArRzfaHJDdCetEOJsR9Zd6adFw9m4dOX13vfW50f2dS9knze9fmv5+nY+Gv2yf8AgoTof7S/7PWufs/fsQeFPEXjbxp4406TSY4rbw5dW8OkwzrsmmuZZ40SLajMACepHbmvYf8AgnD+yXb/ALDH7Lug/Bm+v47vVoxJea/d25/dS30x3SBM8lFwqAnGQgOBnA+gNcjW3bzYlVTI2ThcVkX8pchscgda48RmkfqX1LDQ5Ic3M7u7k1otbJJJbKx00cLL2vtaju7W7JGoNWix0X8qK51nfcfmPX1orzeddzq5IH//2Q=="),
  cancel: images.fromBase64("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"),
  xrec: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAgACADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD4I/4JzfAr9nr4+ftGWPhX9pP4pWeg6NGytbabcs0baxOThbcS42xjPUlgT0HWsn9un9kLxv8AsZ/HbUvAGvaZKdEu7h7jwzqgQ+Vd2jNlQD/eUEKR14z0Irx8qSwdDh1OVYdQR3r7d/ZS/a5+Gf7UvwoH7Dv7dV0Z45AI/BHjq6cm4sJtoVInc9MHhXPUfK3GDXHmv9q5Zj1mFOTqUbWnT6xX80e/mh4NYPG4f6tNKM7txl0b7P8AQ+Hmm2qFjGSxwFA5J9K+y/Df/BLLTrT/AIJ/3/7SPxn+I1j4I8XXFy174b0/X7wQR3NkI+IXVufNkOWUAEgbc8E45vwF8Jfhz/wT1/a7M37ZngG/8RaLp1nNdeErnT0DWt/OvMLsp+90xjOFYgkECvLf2vv2vPij+2V8TZvHfj66a20yBjHoHh2CQ/ZtNt8/Kiju2PvMeSfbArPE4nMc5xNKGXy5KKtOVTfm/upfm3tsXTpYXAUZvFR5qj0Ue3m/0PNZY24iiQs7MAqqMkk9setfUfwZ+A3wh/Zo+F8n7RP7XWhxanf3tsyeF/BM4VnmZlwryIe/OfRRz1wK8h/Z58WfDL4a69L8VfiDanVLnTDjQdAiwTPc4yJZCRhUXjr1J4HFZHxp+Nfjn4+eNZPG3j+/3ybfLsrOPiG0hB4jRew9T1JJJrux8MbmeI+qwvCivjls5f3V+r+4wws8NgqPtprmqP4V282e9fAf9sDwZ8aNGl/Zo/bCtIrzw1fzP/wjGvXzNPcaHIeI4hM5LiMDChskjoflJx4r+0p+zX4v/Zt8aPo2qZvtFu2Mmi61EuYrmI9MkcBwOo/Eda4CZIpFOce2K97+Gn7a9ho/7O2rfCD4seF18U3ltiPwuNSTzI4o2BGJCecRnlcc84zxWFXAYnKMSq2AjzQk0pQ6X/mV9tN0bwxFDMaDp4p2lFaS/Rn/2Q=="),
  ham: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAiACIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD4C0V5YLrzEuASf4lfkH1r6e/YI/4Ki/Hr9kP4k2FvrPj/AFTWfBU1yia3od65uisOcFod7Aq4HQAgetfHlnfyIQQ5GBjivur/AIIqfsRRftKfGh/jJ8QtOifwb4LkSa5ju7cPHe3JyUiw3BUbSx6j5cd69vM5YWGElKurpI8TA+3liIxpvU/W34hfslfse/tx+Ao/ib4z+DdhdTeK9Ehlt9ZnsFhv0R0DRsXXDqwyO/TI6V+Sn7XH/BFj9p/9m74ZeJPi495pGq+HtB1CWRhaXmZlsN3yzsp6YGMr1FdP/wAFHv8Agr/8RNR/bJsdF/Zv8d31p4J+HGppC1rpd49tDrU8TjzVYxn5ouGQdiOfSuW/4Kdf8FodT/bX+Eei/Bv4WeHNY8LabKvneLlnvB/pbDgQAofmjzyc9e9fNZZQzjDSg4/BLvrZf8MexjKmXV1JS+KPbqz4rDvgYvkHHTzqKwRdKoACk4HXNFfV80+x89aJu/Af4TeNf2gPirovwk8A2DT6nrV6kEICErGCeZGx0VRyT6V+sH7eXxx8K/8ABKT9gbQ/2Rfgj4gjj8b+IbEwSXlpGElVWH+k3jY5BJ+VT16GuK/4I6fs8fD79kr9nnWv+ChPxzvILOO60l30gyjc1tZKMmRfV5DgKBzgEd6/OL9rr9qrxp+2D+0Drfxy8ZzuEvblo9GsGPy2VmpxHEuOOFxk9zzXzlWUs5zT2a/hUt/N9vkexBLLsFzv457eSOLS6ZV+Z2dmJLuTyxPUk9+aZLd5OC34elZ5vXxhm49KuLdWK2Mcn2XOSQ5HXIr6ezseMnfcX7TD/eb/AL5oqE3mm5/49z/31RWeoro930nx545n/YC8XeFJvGerPpcHi6yjh01tRlNvGm2U7Vj3bQMgHAGOK+dowAoAGBgdPpRRXn5V8Nb/ABM78f8ADT9Batt/yC4v+ujUUV6T2OFbG1YWVk9jC72kRJiUkmMc8UUUUdSD/9k="),
  ir: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAcAFQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD9cNSlnig8ucFmAOIl55x39/aqM1pZ29oJbpj5r8FMgYHUxgenrW1Jp91bI862w2OxJLOMhh/ET2FYtro95dyNdzRq5TJRSy5Lduc+teC7HqwvYW61eWS2WOJMFmCh+BtA6Aewqhc3U8l55UkJdpZMMyMMAdyT60/UrLWxpge3to22Bgx85c5P8+ais9H1FLg3EIjOU3FRKFO4deCaVmaJHzZ8Z/8Agrb+xZ8FP2h0/Za8f6h4wXxsbpbe10KDwRfTtfMSQj2+yMiZCVbDrkcH0NfRWorcXtlbtG7S+dGGVipUhScjI7Ee/pX5m/t8I8//AAcjfsqgRfOfBl1jcw5ITVsZwcda9N/4Kg/8FPf2v/2Ef2uvhN8BvBvwU8IeJPDnxKuoo9ESG+mbVbtxLHFLb4+SGB2llRUfLjactjBrd0lJRUd2rmSquN+bufddpGkluHvt8SO527RgMAMHP4irNzpypIk41HbGOGVTgjvn3r57/wCCdnxT/bs+LWtfEvw1+3N8C9I8HXvhXxJDZeHn0JJ2tNStpIRKzxTysVuFXcimRMDcWUgEED6V1XQh5oJsl2HqCVOOPrXNKPK7M1jK6uLpbXMdlJdmZmXedr7R8h9R6iszUtBit759Ya1DJk+dGnARjyHHsR+Va9jpNxbOVdSseQWiBG3PY1Kbq6t2lt9SRXikTbujwcq2ARz3qCroyn1/R4AqXLkNtHAXP8qKydR8Pz6fdNbXULz4JMciOD8mTjp3xRTsxnYarqsSRmOYOYGyrkj7wPBH1z/Kl0/TLSwCzwOZIwg255OfXPcYqnq0TW0byRzPkRdSc960tAjjSyl2xjEMIZFPTnqPpVma0MnWjPOTDbRgF228Y4GM5xRp2jQBPtlxDJ57xjdIDxn09s1euLK3N4ZdmCkoCYPQEdPpU9xCq2kbhj+8bB9sVHM2xpn5Q/tl/s//ALdfj3/gsz8Mv2wfhj+xpq2t+CvhZatpT3MfijTIZtXjkN2slxCkk4aNQLn5VcAnZ2yK3v8Agrt+zd+3d8e/28vgJ8av2cv2L77xD4f+Cmpw6nc6lceKdNthrDPPbXDwRLJOHTZ5RQswwW5HGCf1HTTbMSkiEAiHOR1J9/WrF3BFHGm1B8qgDP1rodd05K62RlKle6uch4E1zWfE3gzSPEniHwZe+Hr++so5b7Qb6eKWawmYZaF3iZkdlPBZSQccGtu9sreOWNpgzsAOFHX3I9Pena1MbPcbdFUoy4OPWr+pQxxhWRADIvzH8M1ztuRqvhRWt7Q3UZncE5fChSMH07c1k61JaaXbPcMFkuFnxAqHHzjHT1A6n34rpCfK0+J4wFLMicdgeuK4fxczS+I4jkr/AKUYQEOAEGf8+9SxLRj9PudZsbfypNPDbmLAueeef55orTtbmSePMgXKnaCB2FFL2yXQ09nKWtz/2Q=="),
  aprp: images.fromBase64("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"),
  aprb: images.fromBase64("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"),
  assist: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAkAWYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD7S1XxPoHh/S5dW1nXrK0tIh89xc3SImfcnAzz0rE0b43fBzXdFk1/T/irocltFE8kso1OP5VHU4znAxX53eOvhfN4gkl0Px344u/C3g7wjaDTbPU9StZn/tbUWYmR1jGWcM+5i+DtjVfYVwPin9l74veE7Ma/p+j/ANs6BND5sHiDRJRNZzx4z98fdPqjYIPBFfzbDhnDONp1Xf8AA/YJZhUvdRR+sXhbxNo3jfwxZeJvBurRXunajF5ltepwsiZx+HOR+FdLDGnlBSMuw+9Xy5/wS28eXXiL4N6r4LnY+XoWqj7MJP4I5Y1bYPQBw5/4FX1Nbs27exG0HG4c5r5fHYb6li50ekT0qU3WpKRDFCYHZGkX5snBbt7U1LENErQRqodznAyOma/Mr/goN+1p8WPhZ+3t4M/aj8PTXJ+GfgPxTN4Pumglbyrq58pH1EMv3WO2RkU/3rY+ma/UHQNV07XvDllr+gXEdxZ31ulxZzRNkSxuoZWB9wRXXmeUV8uw1CtJ3VVX06NfZfnsZYXF08TVnTSs4/iu5Xi8iziJup413/dDsAcH61t2FgFRFkQNkZGOa/LD9i/xT+zP+2j+0D8VfDP7f3iCS88eP4omtfCukeIdcuLO2s7BGdBBZKsiJHKjDkDDH5SM/Ma+zf2NfgH8ef2LP2XfiH4W8V+LJfFk+majrGo+A/P1Sa8lGnrDutIm3gbGJTJjXIy3HWt8wyOngL051f3i5dGrKXN1jK7ul10RhSxzrLmUfd166q3ddPI+lILbT0KiaeJWAGxHIH5CtnS7aOEbrhwgKE7jgYr8q/8Agmv4H/ZG/wCCg3wR8T2P7R/j641P476nqV80+o634kuYb613bvsslivmKvloNo2IDgqVI24r7a+C/wCyH4qsP+CeEf7Nn7XWvy6/rNjo159t1G21q4lk3LNNLbutwdshKKYwOw2gcipzLJ6GX1HRnVfOpKLTja6f2o6+8vuIoY2VaHPGOjTe/Xs+x7VGsdzMH89WABOA4JNWUhtjKsc97HHv+6JGAP61+ef/AAbv/CvRPEvw18YfHTxFNd6h4ig1ltItbq91GWQRWphilMaozbcs+MsRngc9c1f2HpP2aP22v2g/il4f/b916S98eS+Kri08KaJruuT2dvYWUbPGLezVZERJUZcEffOM8ksSq3D8aOKxFP2jlGja7Ubt3tsr6pX3uCzVewhPls5X/DzP0stdBEMLzR4z5eA2eOe9bWheGop8sbuNQqfOcgAe9fNvwm/4J0ftI+Bf+Cf/AMVf2Urj4k2uo6t4j8SX3/CBapq+vXM62GjyLbLFE8hRmiYeXM21AyhpMg5Jr5//AOCnX/BO/wCHP7O2hfBDwd8HLjWrS81PXHtPFuszeILt31CFFgMkrhpNq8lyAoGNwA7VyYfK8FicW6DxGt2lp0Svd6q3b1PPrZ1Uqe5Ban6e+GdIsrKQ6s7xsEUiDHVj689AK+fv2nPjF+3bqXjO48G/safA3SbmXSAl1qXinxterBY3wKh/slkobdLIQdpkbaiN8uc5I0/DH/BObQPhl+134X+MnwbvP7O8G2vg280fxH4cvNZuptzOirC8CyFgMgHfll55GSTXyF+zx+yX8ItT/wCCxvxM/Z213Rr/AFDwVpGlS3OmaHc65dGO3dobWQYYSBsKZXAGeBiqy7A5c6s63OpqnDns43W9mmrrX/M8epi/aylK+v5I/Rj9nz4leJvi58LbLxj40+GeqeD9clUw6r4e1VkMttOhKuUZCQ8RIJV+Ny4OBXeWyLJEwtnjIX5tisDn1NfNP7Lf7HPw0+E/7VWu/Gn9m/xpFL4In0G50DXPD0mtXN0bPWIriNm8vzdwChFIYb+GJwME18iftL+Gfij+wh+3J4j/AGhf2abHUD4O8K3GmJ4i0U6lNPAsd/EzyRsjltsTtGcHojlMY+WsqeU0cfjJ06NXl93mSatq/svXR/ecfM56I/U65sibUma52M6fxuMnrWY+nXjmOGCVfL6tIeQ2D0r5b/b4k+Dn7Zn/AATou/2hfBWoXTSadp0eoaDf2V9JDPYzGaJJ4JFRgCQNyMrZAIyOxqL9vf496h/wT1/ZA8JfCf8AZwtjb+IfEBGleGZblzcPaqFVprjMpbfJukUDdkbpAccYrzKeVTr+zpwk1UlJxaatayu23/wDWlVnFJLc+tbmKyRPsxliSZuzuATWZd6R9ktZWuSpTJLMx4+leHfDj/glT+zoPh7BB8fLDVPHnjO8tA2u+M9d8QXkl5JdMuXaF/NzEobO0L0wM5rG/Z4/Yv8AG2ifsd+Pf2dP2qdb1jxDpz+I9Sfw7JqXiOWe4TTImVrJ0lWTfFgxiQJkYJORgkUqmHwCg3GtdxaT93e7teOutvkVSxLi9H1PcbzS7RrRUsmj2nc5VGznHWs6Tw/cxxBHK5cANgfdGM8mviv/AIN8/g74Z1XwL44+M/iKS+1HxDZ+JpNEsby81KWQW9oIIZGVULbcsz8tjPygZxX0D/wVU1Lx3P8As8TfAT4JB28Z/EMXNlp6QSFZEs4Ld7i8lBHT92giH+1MopYvKo0s6+ownfVJytZLu99ktT0qeaTpycOp69/Zsth5VvPFuXZ95OmDUsujw3P3oQQ3Q45r58/4Ix/tCy/tG/sd6Z4e8UXpuPEngbboWsG4YmWSKNcW8rZ5JMQVSx5LRsa+tbrwxbi3EaKCB2BxXDjaNbL8XPD1N4O3r6eu45Zmoys9zz5bPSrNmtxLE+5tpLMOfpzVzTtE+0Rk28MY2MORg5OK/MHW/wBkP4Py/wDBdL/hQFxol/P4K1LSH1S68Oza1deSbh7N5WIxIGA8z5tucDpjHFem/wDBR/8AZK8d/wDBPXwEP20v2B/iX4o8Ix+HNQtx4r8ISeIbm70q+tZpViDm3nd14kdFK+j5XaVzX0KyfCe3o0FX96rFSjeNlrsm76P5EzzGUump93XGiSvA10qJ50TfvCq/eGfT6ZqXwqyaVcSWc6KbW8B8yJjyQTyPoPWsb9kX4zab+0t+y54P+P8Aa6X9nPiXRIrq6t4/m8m5UmOZAfRZUcD2Ar80v2xP2wPiz8Jf+Cn3gr9si6muIfhFb6zeeA4ngmbyLiG3MY1CdkHBPnTkqf4vshx92uTAZPiMfiqmHvyzppv1kr+6vN20Jljeem4Nafkfpd4o0KbwxekhjNbSAm2nWPkj0PuOlZv2SW4s4WhRkycls/pXei1Hi7w2+kB0YmIT2ksL5DZGQQehVgfxzXJ6bZXsTtBdIcIxyoHIPQivJjiXzcslrt8z1cFXjUpOMn70fxXcxbjTz57QI6csSu4dqn0WSbSrl3tZCyKRuR+M89q/Mf8A4KfftT/Gj4Vfty+Cv2r/AAWbl/hl8L/FZ8J6gltK2y7vpII59QBXowMMqxKecPbt07/qBoNz4b8b+FrbXNGvIb3S9XsEuLW5iYMlxBKgZWBHUFWB/GvoMflU8FhaFabTjUXTo+z87am1LFxq80Lbfj5nR6R4q0e41aGWHU4lxgSLI4ytT+N/F1pPpMtppUazNkrJIw4X3H5V+NXwA/Zf+G9t/wAF3fFvwKZdUk8IeF7f+2dH0J9dujDFcLBazpnMmXRZJWIRiRwoOQMV+vU2lRXdhcWUsYeORtjr2INZZvk1DK69NKo5qcVLa1k/m7nnYeFKtV9pJW5Xa1/M4TW9M0eW+mkWWMM5yCrjknn+tY+oaFdW8K3QjBjTsBznFfnN8Jv2ZvhtZ/8ABcrxN8CoLfVH8JeHNNfWNJ0OTWbloYrhYLaROsmWRXkJCkkcAHI4r9Bv2l/inpvwK+D3iP4p6yD9n0PSZbhYs8zzY2xQj1Z5CiD1LCujH5Z9UxNGjSm5upFSWlrc1rLdn0GDxMa9CUpRty3GNaM0izJIG+Yr8o6N15pZYrO3eKecojMMAyHBr89f+CSnx7+L3w4/aw+Jv7GP7Tmozf8ACR6vqT+I9OSecsPtciLLPHGW/haJkcAcDy2wOa+oP+Cnnwn8IfEv9jLxpeeJrKcXfhzw9d6rot3Z3skEtrdRQvscFGGe4KnIIPSuvF5NLA5rDB1Z+7O1pJXupWs0r+fczo4v2+DdaMdVe6fddD2+O2aWT7QrqQR2biquqvbXCbLS6jV2OMFh1r80v+CS/wC2H8SP2afiof8Agn/+19eXFsdSRLzwHrGo3BkTdOolWFZG+9FMrb4z0D5Q4LAV7R4S/ZZ+F/hv/grtrOvafbXyxJ8OI/E9tYSapO1vFqc99LbyTrGXIGVBIX7oZiQBXZjOH3gcRVpVp6Ri5QkldTX36fjYxoZj9ZpxnCOrdmm7NP8ArY+uhHJIqzTsqbTyfX3qPzYpJwlndpMTwRG4YDnvzXwFafEXxx/wU5/4KBeLvgJd+MtY0v4PfC+Nl1bRtA1CS0fX7pJfJxPLEwYxlxJhQQNsXYnNdx+09/wTa0vw3B4S8dfsJaLqHg7xRpPjCy/tf+wPE09ol1pZci583fMFcgbT6sMrg5qJZNhcNWp4fFVuSpOPNa10rq6UndavyTsUsdUqxlUpQvFO2+r72Vj7GuPOY5YZ9GB7UVNcsuFMRTIyCSP8PpRXzspuLta52u7eiPxv8WeF/jVo/je0+HvxIg1htSO2Kysr6R5SY2YrmPJIIJBAx1r2P4Mw2Hh6407SNfuLm98D+Ii9nrUQQqdG1BCP3gX+GReD6OhYHpx6x8cPgPd2i3Hw58W3NxHd6bbvL4K8TfZgb6+vIopryeUyZJWAY2FQeGZcd61f2bPg140+MmmweKvGvhZdOs9VRrPxlZy5i+1yxjdFfW/H3iSCW6ZLdQa/TsRjqMsKptpI+fp05upZLU+hP2ffgR8MPgboUulfDqxml/tOVbm+1G4n3vdNj5W9FXHQAd+9M/ag+M9j+zv8DfE3xYlgEl3p2nMNJtd5/wBKvZCI7eEDuWlZRj613nhzQdJ8OaLbeH9MRxb2dskMW6QltigAZPc8V5X+1n+xp8L/ANsXR9I8P/FPxL4ntLDRblru2tdA1n7Kks3y7ZJRtO9k2/IeMbmr4OjOjWzJVMVJuF7t2vdLpb8D25qpDDuNJa2stbHyl8R/2Ov22fiH+wJN+yz4o+CHgSeWOI6s+vf8JlM99LqvmtczXPli22GWR3kUrvxiQjPevRP+CG/7VMvxe/ZNb4PeNbst4l+GVy2nXKTviVrEktbsQf7gDRf9shnrX1HpPgVLj4cRfCtvFWtBI9E/s9tb/tAnUSBH5YmM23/XY+Yvj73OK8n/AGZP+CVX7Mv7KPxOHxl+E+veNI9WnSaHUYdR8Redb36SKwImQRrv+Zi4yeGANe5LOMBj8sr4bE6Pn54csXv1vdu11p5djheDrYbGU6lLXS0rv7vuZ4p40/YU/Yx/4K8+AtS/ac+CH9o+BvFg1q6sLvVIEQrc3cDBd1zbhipzlWDoVchgWJ4FWv8Agj/+0b8a/hb4W+OXwU/aX8R3XiPTvgez+XqaTmd0SL7Qs1ukjkF1PkbkDHKgkHHQexaZ/wAEsvgF4O13VNX+CnxD+Inw6ttYm87VdL8F+L3trSeQ5+by5Efae2VIx2r1f4Kfsgfs8/A/4U6v8F/BPgYNoniBJz4kbULmSe41Zphtke4mY7pGYEjORjPAFViM6wMsunhXOVSm3HkUl71Oz19576aKxEMFW9uqsUoy15nfSXbQ+T/iX/wSu/Zd/wCCgXwbs/23/wBi3XLv4d6/4hspNXtLRZALKa5VnDh0Rj9ll8xGBaJtoYElSc17D/wRr/aH+MH7Qn7C/i60+OeoXOr6h4Q1HUNFtNduG3vdwR2kcgDyf8tHjMhBfOSuzPPJ1fC3/BKX4FeD9JvfB3w0+L3xT8LeFtQkd7zwloXjeSKwYOSHUKyM6q2ecMCa9p0X9lL4P6N+zc37LHw+t9U8I+F57cwyDwtqTW10ys2ZN0xDMxk53k8sCRmpxucYSvhPq8pupHmTi2vehFPVX63OdYLEQnzqKi7a2ejZ8of8G4s1tD+yr41aR+IvGhZ8noBaxZrp9e/Ys/Yp/wCCtnhDUf2mvgedW8E+L11m6sLzU4Y023VzbkLuubdWK/MNrB0KuQQSW6V63+x//wAE+PgR+xV4h1LU/gt4k8Xx22q2rQ6jo2qa/wCfZTsduJfK2KPNAG0PnIDEd6ZoP/BLf9n/AMIeItQ1n4JfEj4jfDuHWpzNquleC/F8ltazsep2Or7T15BGO2K58RmmDlmtfFYerKDk04vl0tazTXXpYzeErxw0ITirLczv+CHXxb+Pk2ofFH9lT41+LpfEMPwy1iK107VZpzMYSXljeASt8zp+6DKGyV+YcdB0f/BZfXtH0jW/g1pevXUcNtqviqe1ed5Api5tmD5P8OQAfY17v+yn+zV8H/2S/Al54K+C/hxrWG9vGvdUvby5a4u9QuG+9NPM5LSOfwA7CvPv2l/+CX/7O37Yvj7/AIWH8cfG/wAQL2eHLWGnQ+J/Ls9PBChhBEYyIw2xScckjNcSxWArZ28VU92Hkt3a23S71PFtPD4v2sVsfV0ccQgVkXkIBkfSvzB8GfCfwD8cP+C4vxZ8H+OJNT+yDRxKn9ka7dWEu9bSyH+stZEcjk/LnBI5BxX6LfC7wTp/gH4cWPwz07xdrmqDTbMwR6lrmoG4vnTkAvMQN7DOAxHYV88aP/wR5/Zs0f4mXHxn0X4nfFC18V3ksktxr8HjUpdys4w5Mgi3HI4xnoMVOXYnCYOrXbk488bJpX6p3f3annwkqXNfdnafsyeCvhn+xDFp37Lep+P/ALXqPjHxLq2o+EbaRZZbiW2UJIwmfB+ZV4LsQGPfNReBvDPg34k/tT/Hj4eeKtPttRsL7RtAttTsJQCHR7WfIPpwcjuODWl8Lv8Agn58H/hZ8a7b9oaPxp438Q+KLTTpbK3vvFXiVr4JFIMEAMgI74weMn1o+FX7B/ws+Cnxr1D9oPw18QfHd3r+rFzrP9reJjPBfAqQqyx7BvCZygz8u0Y44p4itgqblV9o+dx3tbW6fy0RKle7T3Pzr/aI0j4r/wDBNnUvHf7Kd4tzqfw1+JVoZPC907fLBKJUYHPaRQPLkXjcNrjtXvf/AAXQ8BeLJ/hD8NPjx4bsHuIfBGrP9vKpuEQuFt2jkb/Z324XPq4r65/aZ/Zi+EH7XfgKD4e/FzSJ57OG9jvLK8sphFc2kqHO6NyDt3DKkYOQa7jxD4U8H+K/Cl14I8V6Nbalpd3aG2vbG9iEkc0RGCrA8HisP7dpVK1DEcnvRb5/72iV/W34nQ62sW1qjE+B3xl8C/H74W6N8WPh3q0d3pmsWMc0Zjl3GFyPmif0dWypB5BFanivUbCfwrrKwXUcjQafOJ1RwTGfKJw2OnBzz65r5ltv+CT37NXgjVr7VfhZ8QviR4Psb12kudE8NeNpbe0fPbbtLAf8CzXoulfssfByH4K6n8AvBp1rwzpWr7X1jU9E1mVNSu5SR5jvdPvkdmC7WLE5ViOBXz+Ip5dDFKVKo2uZOzjsr3d9ehUaDcedXsfNv/BvjeWx/Zy+IAjK5HxGlJA9DaW2P5V38Xib9oT4u/tmeLvjV8Cfhz4W8SaJ4Isn8F6TceIfEMlosV1uSfUJIljhk3kuIYi3H+oYDqa6/wDZy/4JsfAL9lGy15fgt458d6ZD4j06W0v7aTxNvjVmUqLhFEYCzoD8snJFdN+yV+yB8L/2PNO1zSvhb4o8U3dhrl4t3dW/iLXDdolx82+WMbRtd93znndtXPSvVxmLwMsbXxNJ8zkkopx6O1+vkOT55SmkfBv7PWuePv8AgnD/AMFYrjwX8YtC0vw74Z+NJeRLPSNSe4sbWaeZ2gKSOkZ+SfdFgqNqzdwM1+r5kiEZdhxXyl+1X/wTP/Zt/a9+Ko+LPxl8T+N5NTtYY4dOg07xF5NtYKgA/cIYz5e4rvJzyxJ9q+hvBunW/gnwNpvhaHWr7UI9NsorZbvVbjzrmdUUKGkfA3ucctjk1jnGLw2ZKlVp/wATlSnppp1QVKU5qMran566tc2h/wCDjHToty5PhELtDZ5/s+Q/njtXtf8AwXM+K/hPwF/wT98U+Br66RtY8a3NlpGgaaDuluZvtUUr7EHLbY4m5HcqP4hmn4g/4JDfsu+IPjPc/H+7+KHxSXxlPdtdf25beNDHcROQQAjiLcihTtC54XAr0D4d/sFfs3+EfHlp8W/EVhrvjPxRpwzpuu+PPEM+rT2XfMKyny42/wBpVB969Gpi8t9vhq0ZNulGKty7uN+vY0dGpKSk+hwHwu1Xxd/wT+/4JDeHNDvtNK+NYPDCWOh6XKfnbXNTuG+zW5B6lZrldwHOEavB/wBqj9i/9sf4hf8ABPaH9l/U/gB4DVfC1pHqNlq9n4zuLi/kvIg8k0yx/ZQjSzb5gRuAJk68Cvr79rz9iv4UftmWvh9viZ4u8XWEPhy9F3pVt4c182UYuQwZLhgEbMiEfK3Vea7bxJ4Eh8b/AA0l+FqeLNchjuNNXTm1uyv/AC9RICBTKJgOJCBy+OpJxWVPNo4eUcRCzqOo5yunp2t30bNaVGVm5bdT59/4Ic/tTQ/tF/sTaXpvi2+MviTwAqaLqsksn7yW3jX/AEWU9zmIBST1aM167+1l8cvD37OfwJ8XfHPVYYi+kafJNZ2jNg3V2+Et4FHq8rIgHq1ed/s//sLfs7fsR+IZbf4Cap4liM0v/E5Goav50d6wVkVHAQbgm9mH+1z2xR+2d+x/8Lf20PD2m+Dfi34p8T2umaXefa47Tw/rX2VJ5fl2vKNrbyhGV9CSawxDyzE506quqTlzPTXzVj0MLgaiXtF9paHy98SP2P8A9tv4t/sFz/so+IvgH8PpLjULZtXn16TxtOb2TVpJWunuDH9l2eYXdk279u04zjmt/wD4IF/tUL8Wf2XLv4CeOLh18SfC+8+wSW10xEv2ByxgyDz8jLJEfQIoNfWNx4Vi0H4cf8KwtvF2uNFHo39mx65Jf51BV8ryxN5+P9cOu/HUA4r5v/Z2/wCCWf7NP7MHxgPxm+E/i7x7Br08U6ag934n82K/WYHeJl8seZ8x3jJ4dQeor2YZrg8ZltfDYr3Xzc0HGL36t66XWljtjgK8akJw2tZ6nh/wLubKT/g41+Jqu4Xf4YcKQ/f7DY/4V+g+u/tBfCfwj8YNC+AWteJQninxRbXV3o2lxwO7ywW4BkkYqCIwM8FsA4IGcV8vaF/wRm/Zksvi23xt0/4rfFSDxfdXDzXPiO38btHdu7jDnzRHuwRxgnpxXd/Cn/gnj8Dvgb8crr9o7SvG/jnX/F8+ly6Yuq+LPEzX7xQPwdu9AQRjjnAyeOa2zSrlOPcJe0leNNRty2vJLf07kUqOIptxa6t7nzJ8Kdb0ub/g4o+INu0uCng2YBRwSRa2Rr1D/goj4h+InxY+M3w+/Zf+DHhjStfvbe+Txp4q0rVtUa1tpNPsZVFtFLIqOQHumRtoU58j0yav6D/wSK/Zs8D/AB3T9o3Rvib8Sz4zS8FxPrdz4wLy3DcBklYxAujABSpOCvFdDov7C3wo8NftVX37X9j498bS+K9QaVLyK68RF7KS3cEC08nZ/qEyCiZ+Uop6jNdGIxmVfWqeIhJtwp8qTi7cyTS66LU3w+HxKpOm1a71s+n+Z+f/APwVI8PftX/Ar49+AP8AgpF4p+FPhjQLrw/qtpY6mPC/iGa9F7sZnQT74Y9geMvASCcgqOMCvuD9q/4o+D/i1/wTf8bfFbwrdRy6Tr3wyu72yn3dUktmIB9CCcEeoIrp/wBrv9jT4V/tq+ErH4ffGPX/ABHb6NZXbTmw0HV/s0d2/G0zAowfbtyvoWNcO/8AwS++ANp+zT/wydaeO/iCng2TUnvXsx4oIchlw1tv8v8A498jf5eMbyTV1Mzy3G4XCOu+SrSlraLtyXTS82rfizRYfEYevVVNXjNdX1szx39vD9gi3/bE/ZA8F/ED4ZRLbfEbwn4Vsbvw3fW8m172JbdHNqWHqcMjfwuByAxz53/wSI/ag8dftTftWatqXxY0iaHxP4U+EEHh7XZrhSrXU8GqOfNZcZVyrqHB/jVjx0r7h+AnwX8Nfs7/AA90/wCEHhHxDrupabpbsllN4i1M3U8EOAFiVyB+7UDCr27VmfDj9kP4J/Cz9oPxT+0x4K0q5sfEXjGwjtdbiiuALaUo6sZRGFysjFV3HPJycZJNRTz2gsvxGCq+8tfZStqru7Xkn27mk8DU+s0q8dNuZdHbS/qfAH7AviaH9jv/AIKw/F/4AfFmf+yf+E/vppfD95eHy0uZGuXuLYKzcHzI5pFBz95dvU8/p/IlhpYkvNSuYo4U+aWWaUKqDjkk8CvJv2wP2F/2eP2w9AE3xQ+Hy3uu6Zbv/Yur2d81pdwPgssYnQEhC2OGDAZJAzXyt/wTX/Zq8B/Fez1zw1+0xceOvEPiz4beJP7M1fRvEPjeTUtCa4C+ZE8CIQkgVcArJv2kc9eN8w+o5/hnmM5uEoRjGaSve2ia1WnfzMsP9YwE/q6Sak207263dz2X/gpd+1L8VvgPpPhnwZ+z7oS6t4w1i4mvp7FWXMWmwrseQg+s00IB780Vt/Gf/gmJ8Cvj18X7z44+MvH/AMQ7TXLyzW0U6R4tNtFa2w2kQRIIz5ce5QxUHBbnrRXRgMdw7hMJCnN3kt24S3+UjHE0cxqV5Sjoump7tqVlYzzxXtxYQSTQhvJkkiDNHuGG2k9Mjg46irltDGqpEF+VVG0dMflRRXx85Sslc9eJI7GM5UDJGScVWvVBjZvVOfeiiosmmbUifRjtmCjoR/SteHiJTn+PpRRWaSbsTP4geRjGVzgDsKmgncIuMfN14oopuMbPQtJezNrQrlozN+7U7YDjcM9q1dMlfbASfvFgR9BmiispaxMGlzCyjyZjs6l+prW0K4mRdyvyc80UVPLG+wqv8A63QL645jL5GCM4rUtR5luNx535yOtFFJJPc+axCXOy7asyXSshwVYYNb7HbJwB8qgj24ooqbK69TxsX/ERKWKxZHtVDVLqWDiMgZIooqqySRy0fjGogZ1LEkqoIOfY1DeytbLiIAZGSfU0UVypKzOmmk6hzuvyOC4DYBUEjtxSadLJEgZTknJOaKKw5Yqasj2YpewLUt7P9kjHHzbs8Vn3d5ceQB5hxtzjtRRWs/gFRjGy06kEtxLLsR2+8Rk1Lqd1NBpzSRtggDH5UUUcsUr2N5JaFW7uZoLf7RE21nQbj65qeC4lCnDdQc/lRRWlNLluOX8MrapczPYRQFsK/wB7A61cjuJdK8K3+rWTbZogsURIyEBOCR7+9FFTL+NEyqfwrea/M43fixSUKMlsnjqar3cxn8tZFHEq/wAxRRXTZOm2z2qfx/12Obv764kDTMwLbyc/jT7ORo7/AAvTB4I4ooopJOdvI9CodB4dAa8RMAAEnioZ1F3djziTmcjj8KKK64RjfY4Wl7VmdrZKTyxgnAYnmsO/mkZ0JPtRRVuMV0NI7oYZ5BGFJyATjNRNM5wD02dPzoorCCTeprEwr+VzOMnqeasWxPkoxOSx5JFFFEe/mbdB9/YWWo2E1jf2qTQ3EZjnjkXIdCMEH1GDXO+Dfhz4C+FXhyPwt8NPB2m6DpkEhaOw0mySCEMerbUAGT3PWiit4ykoON9N/wABJJzNtD8oc9W680UUVD0tYzejP//Z"),
  seta: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAUABIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDyf9jvw5+y/wCPfEerfDb9ou6vdOu9bhSHwv4gjudkFjPzw47MxxgtleoOM5rC/aU/Zh+Jn7LvjL/hGvHFr9o065JOja/bKTb30fUYP8L46qfwyK5P4Z/C/wAefGnxna/D34beHp9T1O8YBYol+WJe8jt0RR1JPpX2J8ffit4E/Zn/AGXR+x98YfEEHxS8XyW7bULfudBBA8tTL9/Mf8IzuI64HFfjmKxOIwmaQjRlzufxU+qX8yfS3VPf1P6bqVZUq3uO9+h8Q7WPOKKgRmVApfkDBor6M7PaSO6+Cf7VPxc/Zt0zxPpvwq1Czs28QWCR3N5NaB54MHAaJ8jYcE+o74ziuEuNQv8AVL2bU9TvZbi5uZDJc3E7lnlc8lmJ5JJooriw9OmsVUkkru133OCh/FmyPefQUUUV3nUf/9k="),
  hornp: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAASABIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwA+H/7H+u6LoaW+uEaFdXMDzaV4dtrFrrVtQcruDfZo/wDURk4y8hUAHgV53e2EF9aSabqlqro6lJ4ZE79CCO39MV9nf8E2/wBrr4QfD57j4b/FXTrDStT1Gfdb+Mbhcvebj/qrmZslSP4SSF45wesP7Wv/AATqtrTV9Z+Mvwi+J/hqLQLx5dQmsdW1JYRAzkuywuAVdSSdoOD25r98wOdxyzMp5Zj6fJStaGnutdlZPfzPwbGZO8yy+GY4Gpz1L3nr7yfd37eR8VQ6d4vtIltbL4lavFDGoSGIODsUcBckZOBxRXbnwr4BQlT8ZNPJBwSujXRH4HAyKKt8I8AyfM8PHXyl/mKPF3HUUksRLT/D/kcZ4YkkufDFhNcOZHa3TcznJPA7mp5J53zavM5iRXKRljtU+oHaiivfj/uOH/wx/I8R/wC/VfWX5n5/+PfG/jRPHOtIni/VABq1yABqEnH71v8Aaooor8kqfxH6n7JS/hx9F+h//9k="),
  sword: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAWABYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6c+Bnj7wj+1B8KrL9nP8AaR1BRrmm24Twr4sfHmZAwI2Y9TjAwfvAeuK8x8Sfsv8AxC8O/EL/AIVYfD7z6nLNttGiX93PGTxKGPAXHJJ6Y5qr8P8AwLrHiWxsbvwq6X09xceVJBCCJLN9x2M/opAzuHAx1FfVun/Gnw14agsfhX4h8eJP4nisGth4gNqjLayn7qMxPJHA/AZ56fzFmWPxGUY6osA7xk23DpF90uz7dz9awWEjGCa1ueQeKbf4K/sY6ZZ+GNN8Px+KPG12obxBdBwsdvHjPlqx5HzbcL3Aye1FcJ8QPhJ4pt/F17F4z1W2tHExL6rqcxEd07cgqerEjJ9qK7MNQwdaiqmIqOpN6uV3/Wm1hzwajKxh+G/ife/s66LZ6NoVml14l1Kygu9U1WZf3SQOA6wxDOef4mIBz09awNQ8c+HtR8URXpj1KPTJmSW6iDK0ylhuZVYnkZ6E84oor6F4TD3dbl9+Snd662at93Q58NWqRg4p6I3L79pnwr4ssI/D3xW8FXF3p9kwbRm0+cCa3TG3y2Zz84xzk85H5FFFedUwtChNwpqy7JtL8zf21V7s/9k="),
  estand: images.fromBase64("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"),
  handp: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAASABIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCj8KvhPZeGlPhT4eeHrvUtQuMyXIs7dpp527scZIX0HQDivcfhF/wT6+If7RF9d+Hvit4W1Dwz4Zjs2e5vdSsgryyYIRY1buG5LdgK9a+AHxi+FnwT8IQaj8Mb/TV0mxuZbTWtRTSg2oa1cRxK4ZpHK+TE5MhUt0WM8Z4rz/4xf8FDPjZ8W/DuoeD9Kg0/w7p91K8E0+kyvJPLGGIKiU44Yd1AyK/H4YfLcKo4jE1HKe6R+SexyvByWYY+s51HrZdX67qx8heKv2K/H3hzxRqXh7Sv2r9Be1sL+a3tnbcxaNHKqSdvPAHNFeirZacihDBHwMcxAmiuN5vrpQ/E2/12zfo9PQxNJnmnsNHE0zOJ9Ljkm3MT5j+Wfmb1PJ5PrXQQqq7AqgDIGAKKK8+v8R8ni/4z9f1PkHxr4u8Vx+MtWjj8T6gqrqc4VReyAAeY3HWiiiu9bH6FT+Beh//Z"),
  horn: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAcABwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwBn7YH7WXi/9p7x1L4p14RxkKIoEiQKsca8KFA9ql/YX+MN38IvjvoniG20ax1Hz5/sd1ZakMxTQy/K2fcA7h7gVxVj8O9a1HRZfESaPO9lbyKlxcpESkZboGI4Gferuj/Dpbi4jFrNOk5YeU1sxDA9ipHOa4qlHA0cG6EdEr/8OeZCWLniVVfV/wBWP1T+IvjiCy+Pl78Gr74P+BYbWHwlBqsNy9rGrs8k7IRkgDooOOteHfDH4x/8LN0O81zUv2c/C85tdbvrCF4LJCvlwTvGv3hnnGfTmvo/9m/4TfDvW/gv4Tu/i/4FsdS8RReF7WDUNR1i0865mZQf9Y8mWLYx1NfNf7XfxaT4SfGOfwR8EvBXh6LS7azja7jg06ABbpmctkbeu3yz+NeRhcRhoR5EuZ9z6Cph60kp35TxHw5qV18PNFX4rfDKCbUvBGrXBg1WweESPp9wAd1tOh7gEgZwGXBFei/Db4i/sqafcjxKtrpGmXQYOZLiYbIz1wqMeCPpXC6D4n1L4RfGvQbDwsIn0zxxqMGm+KdFvU8y0v4nYLuZOMSLnKuCCD+Nc1+2R8I/Bfwy+NGu+EPDVm/2O0umWFbhgzAZHGQBXm5VXjnkYc14uSuvTs/Tv18icVUllzdkml07ea9e3Q+jviT/AMFL/CXhjwwdD+HEo1G6khcR6nc3CLbRHB5JVizewAGfWvi3Xfix478S6xc6/balI0l3M0l3dXHL3UxPzSYOdoxhVXsqqKytO0DSBCjixQFM7cD3r0r4W/Cbwt4u8MHV9Ukull+0MmIZVVcAKehU+tfY4fLMHgY+8mzxq2Y4rGNWdj//2Q=="),
  wait: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAVABUDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzD9mn9kbxxrVpJ45m0y2NwFxqHiHUpxb6dpinrEsz8ZHfaCzenStbxJocdlfXvhvUZLe9jikeGR0jYwzr03KJFB2sDkZUZB6V9H/sC/FT4MXHxA07wP8AtKSS39vaIkfgyXVrvOmafJnOxoeE3sT8sjZ547ivU/2+v+Cf3xD+IHxEn+NvwH02DVk1WGM6no0UqRyLKq7fNiLEKwZQuRnIKk9DX79Qzylk2b/2di4qnSa91/Zb85dW/M/BK2SVc3yv+0MNJzqJ6pbr0XRfifkD8X/2QPF9p4j+3/Bm1tZNNu9zyWF1OUFo/HCHBypzwP4cfSivqnx34K8XfDa9j0vxjpK2l67SrLYfa42ntyj7CJUViYzkHGeoGRxRWuI4e4fxNeVWNTlTd7J6fIzw/EGe4eiqcqd2urtf8zxb9mz4ia14hhvvAmuH7SNHiQ297I/7x4yMhH9SOm7v6V9C6L+0F8dvC2hf8I34d+MfiWz09UKrZwaxKqKvoOflHsKKK9LI4wx+SRliUptbXSf5nnZ7KeX5tbDNwUt7Nq58AfHz4yfEH4t/EXUL3UPE17ZRWF3LBBDbXT7nYNh5JHyC7MQDk9MUUUV+OYzH4yeKm3Ue7P1TDYXD06EYxirWR//Z"),
  back: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAcACQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5Z8BeA/FHxZ8aWfw98C2jXd9qExWJSMrEv8UjH+FQOSa9X+K/xk8L/s5+EJv2eP2edQUzMhi8aeMISPN1CUjDwQuOREDxkHnBo+Ek03w1/Y68VfFT4fZufE+q6ouk6tcRA79IsyCSw7jf8o3Dj5j6Vx/7H/wz+HPxU+PekeE/ibrsNpp24zwxTucXsykEQk/7RyffHvX57icRTxE61eur0qG0erkle7/T5s+yp0pUY06cPin17LyOZ1j4cePtH+HFp8T9Y0SOx0u/nCadLc3Ajnujn/WJGfmYf7X+Nddq/wC054R+JHwcuPgT+01o97qZtrQnwj4jsY1kv7OVV+WFskF4uB3yK9d/ad+E3wK+IPxavZPiD+1/Hps+nk21rog0gmHTYF+7DGFbaAPbGeprz6X9nb9ljT7oahZ/twWkJiiKh5PD+5lUjk5LZH4Vz0M0wWNoQnXhPm0lFxhJOPazS7aF4nC4rC1GqLT73kvvPje78PnVGS7Q5BTGSuCcE8kdqK+qNN/Ze/Y2FtiD9uaGddxJkbRiMk8no1FfSLiHCpaQn/4BL/Ix+oVnr7v/AIEir8Ffire/BvxRNNf2j3nh7Wrc2fiDS2J2XEB/jx03r1B+tM+Mnwll+GGo2njf4e6sb3w1qkguvDuuWpyYiD/q2YfckVhjn0rk7mMTqFlORtIx2rvf2VPFeqXXxBsvgrqoivvDXiWbZqOl3ib0U5x5kfPyPjuK48wo/U3LG0/LnT2kv0a/E5sLW9uvYT/7dfZmV8VPizZfGHQbDU/FXhSVfGVqBFd+ILWZVhv4VGB5sePvgAfMMZrM8GfBrxF8RNG1TxUZbWy0LSLdnvtW1FSkJ9I1wDvYnjA74r0K1/Z/8Cy/tVf8Kgkmvzoi3mRD9oXftz93dt6fr71l/tXeK9UTxxP8GtLEen+GvDlyYtP0qxBSMn/no+SS78nk/hiuTD4yMpQwuCXLfXXWy0bt/VjprYZuEq2Id7aaHzNZXcmiebpkk4URTsEwuAVzwelFekr4L8OXZa5udOV3dssxNFfaxxCStY+ZdKpfc//Z"),
  part: images.fromBase64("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"),
  nv11: images.fromBase64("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"),
  nv10: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAWADYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDyH9tr9m7wd8C/HC6n8Jprq58KXV1JpswvJPMlsNTgVTLBI3cMjJIh7qT6Vznxa+BqWPxD8HfD74TeGr7UL3xF8OdJ1qSwSTzZJrqa1aecoDjjCkhR0A9q9e+KGt6L4k/bB+K/7NvjnUFt9D8c6zFHY3cx+XTNYS3i+yXQ/ugsTE/qsntXEftN+IvGfwH/AGifhl4pms3tNe8G/Dzwy93aMMFJreIpNEfrtdT7GvyHB43H/uaMpXnySkr/AGvdTjf0d0/+Cf0GpNWPGvCHgzWvHHiW18LeDvDU2oareu4tbK1gDSuVQu+B2wqsSewBzVR4Ud/38IDKSDvAyCD+tfTXifwlp37PHiv4u/H7wuMabqmjwW/wyuV4DHX4vOaSM9jb2zXCj3UetfNBs7uzsIL6aynjtpyyW9w8LCOUr94KxGGI746V7WCzB42TnHSKtbvdq7Xy0T87m9NxldW0PYrX4XfADW/2QvE3xV8HaJ4jj8TeHdY0m0u7nVb2H7M5uS4cRRRDhfkP3yTyK574I+B/h/deFPGXxh+KWjXGo6F4Qt7OG30S0uzbnU9Ru5CkELyqNyRqqu7beflGK6T4bXMJ/YJ+LDLMmF8XeHNx3DA+afrWV8MVk1/9kf4seHNNTzbrTvEGga9NFHyxs42lgkfA5IRpUye2a8v2lZUa0VNte0Ub31UXyt69Fq0DlyxaXco/Gjwl8OB8H9B/aH+E/hObRLS+1ifQ/EHh1r+S7Szvo41mjeGV/nMckRJwxJBU0Vc8UXw8KfsHaUL+33SeJPijNfaXGQMy21vYCCSVc/w+Y4XPcg+lFOhUx6Uo05NxTaTeuifcFUcPditDzvxr468U/EbxbfeO/GOrPeatqcwnvbwoqM7hQobCAAHCjoO1WfiR8T/Hvxi8SJ4x+JfiWbVtSj0+GxW7uEQOYYgQikqo3Hk8nk5oor6FUaSipKKvFWWmyHGESx4i+MPxK8XeANA+FniXxZPeaF4aLjRLCSNMW+7P8QAZsAsBuJwDgYFS+JPjR8S/Ffw40L4Sa/4nefQPDU8suj2Bt4x5DyZySwXc3U4BJxmiilLCYaNkoKyu/n3NYwhbY6+D9uH9p2302XSLT4iW0VnOytNaR+GtOEbsv3Sy+RhiOxPNcb4V+LXxF8F+P7r4m+E/FEthrV887XtxBBGI51nYtLG8O3y2jYn7hXb044oormpYLB04S5aaXNvotfUcaUNdBPiR8UPHfxb1mDXfiLr76jLaWotrKEQRwwWsWc7IoY1VI1zk4UDJooortoU6dGmoQVkuhvGlBLY//9k="),
  tent: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAbABsDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDxP4cfDjTvA2nFpGWfUJwDd3ePvH+6voo7Cvpb9lP9i3xJ+0p4E8Z+NreF4otL0po/DshJC3GoBlcgeoCqyn3epf2Pf2FfHf7U16nie+u49J8IW90Y7zUPOVprgqeY4kGcH1LYxnvX3J8RfjF8KP2Jrf4cfBTw1pVpZadq+qpYvACMwW20hp3PcmUplj1ya/BMlyWpjpvH5m7U3tfq3sfgeRZFic8xE86z2T9nLa/Vt2XyXQ/Pb9mn9lLXf2m/E/iPwM/iq18P3Wg6eZbpNVtC6M/mFGjfkbOh9a868a/8E0G0TxXfaVZ/tIeBbeOGchYbbxOBGnAJABTjknjtX6Vftf8A7Ddr8RvC/izxr8CYIbHxP4ktbb7fbpP5MN95UokJyOA7BcZ6HjPrX5k6xp8/hvVrnw/rmnm3vLK4eG6gJU7JFJDDKkg8jsaWYYeXDajSVO/Nd819GumhviqmO8P3GlhoyTnf31JpSV7rTb5n3l/wSs+Nnwi+Hf7OGvXPjn4jaPpgXXpblUu9QRHePylO5VJy2fYc18q/tcfHy9/aW+N2qfENHkTTVP2XQoWODHbITtfHYsfmP1r5o/Z1vru70zUtNuZjJBZ3KrbRuM+WDngd8e1eooBtBA7VwZ5mmKp4aGWrSMOvc8vjLMsfl1OOQ3XJR6q932v6H6XfsP8A7b/w6+IXwLtfDfxQ8dafpXifQbX7JfLql4kJu0UYSZNxAbK4BxzkH1Ffmz4yuLS68YavcxzJIsmqXDLIrghgZWIIPfIqlJFFJl3QEhTg4r5X8U+KfEd74kvri41u5LG6cfLMVAAOAABgDgCu2jiMTxVhYUaj5fZde56+UUcd4i4WGGqzVP2C+Ldy6H//2Q=="),
  dig4: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAbABEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD8tdG0nVvEOsWugaDpk95fX10lvZ2ltGXkmldtqoqjksSQABX3H+1//wAEx/ht+yX/AME2PD3xs1zUH1H4k3/i6Gz1y5tNRL2lmrpP5lkEU7WeJotrP13hx0Arpf8Agkv+wJ8RfFXwM8Qftm/D+98NP4zYT6V8MY9e1AJb6Xc58qfUpQFciWNS3lIR975j/DX0z8dv+CdHx+8a/wDBJzwr+y5f+OvDMni3QPEb6zrer32sSmznXzbyR2ExjLO584HlRkg+lfN5pnsIZlTowqKMYzSl56a/JHfgcqm8HOc4NylFuPl/wT8U/n/vmitH+xJP+grY/wDfx/8A4iivrPrFL+b+vuPnvYVP5SG01vXLG1FlZ61dww53eTFcuqZPU4Bxnivq/wCKn7fnw98Zf8EufA/7FOjWPiJfFug679u1PVJQi2hiEt0wRX8zexImT+HHB54FfJWMimnsc85qK+Aw2KnCU1rF8y9dte5dPF1qUZKL+JWfp5DPKk/uD8xRUvP94/nRXbby/Mw559/wX+R//9k="),
  mob: images.fromBase64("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"),
  col: images.fromBase64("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"),
  bus: images.fromBase64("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"),
  plus: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAAmACYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD88bZLaVMG3YuSQ28YA+lUJoDa3oRztBY4LGtCzu/3Bmi4YtjGep9KytTu7y7mLSfLgkYx0r35yaWm543KuU6Wy8PeJZtJOt23hzUZLBQTJfQ2UjQgDqd4GMDvzWXc2v2q4xaOV5++e9foF+zb8TGsf+CGXj/MuZtO1G+0tVzyfOkt8f8Ao5q/PSbVzZXIMKb1HRR2PPevmshzuvmlfF05w5fY1HBO972Sd9tNz1sxyungaVCUZ83tI82213YsJbSs7p9maXDnk0UDxBbyDLl0P93mivoednlWXY2/hRpnhPV/F+h2vje6NpotxrNtFq1x5uzy7dplEjZ/hwuTmvsT4h/s5/8ABFq1nJ039rDxJaMxOF04teKfri2P86+JFt2itkVpCenGOPrUcjRxnYo5B5HpXz2b5PisyxMKtPF1KSirWg1Z+bumetl2Oo4OhKFShGd3vK+n3M/S3wB8Nv2FNO/4Jw+PPCfhv9pHxFN8PLjxdDJrPiOTQZBcWlz+5xEsflgsp2p823vXjngf9nn/AIIuX862etftieLLlhgmO9tzZpz6k2o/nXTfAP4fzaj/AMENviXfhf3l5r91qMWQfuQPaj/2m9fnn5jSyblQEE9un5V8Lw5ktfMa+PhTx1WDhWabi46uy1emr/yPps2zGlgqeFnPDQlzU01e+iu9Fr0PRf2iPDHwh8M/HrxN4a+AOu/2p4QtLtF0O+e587zojFGSd+Bn5i3aiuJ0iaS2EiyR4bcMYHaiv1HC0ZYfDQpSk5OKSu93Zbv1Phq1WNWrKaSjd7LZF+4vZHmSHccDrVK8ugjuUXls5Joorcm7Oz0L9pb9obwz8Hbr4HeH/i7qdr4QuoJornQIxH5EiykmQHK5+Yk9682CyRSDEmSOmaKKyw+Fw2HcpUoKLk7uytd92aVa1Wsoqcm7Kyv0RetBLEWeN8gngNRRRVybuYuKP//Z"),
  tentp: images.fromBase64("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAASABIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCn+zZ+zj4y/aM+I9r8PfBmmslt5gk1fUgmIrGAt87sf7x5CjqSfrj6N/aF/Yf+Hnwq+NFh8T7nw7d6p8KJ9Mnk1uPR5SJbOWC0fOGQjAd41YHONxINelfDv44fDn9l3/gnNofjjQLXSbTxFq2hItpa2kaLLe6g6lRK4HLbfvMT6ds1k/8ABMP9pTRfHngTV/2ePi5q9tc3MBmuNPTVCpW+tZSTNEd/D7XYnHo3tX4lgsuyih7PC1p81aoufmetmtk/U/EsvybIKCp4LE1FPEVl7RydrKW6i79Hre58l3mofsUPeSvZ/Dr4jCEyMYgfEtoCFzxx5B7e5orn/irDoenfFDxJp2k6NpcNrBr95HbRQooRI1ncKq4PQAACivHljs3jJpVI/j/mfNTxGNjNx5oaf3WcF4KmmuPDdjLPKzsLdcM7ZPb1rTuiUVXQ4YMMEdRzRRXiYz/kaP1f5ni5n/yOqnr/AJnm+s6xq0esXaJqlyqrcyAATsABuPvRRRX10fhR9VH4Uf/Z")
};
var CONF = { auto: 0.75, tribos: 0.8, tent: 0.8, tentp: 0.85, plus: 0.85, dig4: 0.85, horn: 0.78, hornb: 0.8, sold: 0.85, inat: 0.8, hTrein: 0.82, hConst: 0.85, trpop: 0.85, treinb: 0.85, obter: 0.85, usor: 0.85, usop: 0.85, cancel: 0.85, xrec: 0.85, ham: 0.85, ir: 0.85, aprp: 0.85, aprb: 0.85, assist: 0.85, seta: 0.85, hornp: 0.85, handp: 0.85, sword: 0.8, estand: 0.8, wait: 0.85, back: 0.8, part: 0.85 };
// Posições na escala de trabalho (1440 x 900)
var TRIBOS = [173, 799];
var BARRA_Y = 749;
var LANCEIROS = [277, 294];
// Centro dos cards das tropas (tela de escolher tropa), na escala 1440 x 900
var TROPA = { 1: [184, 714], 2: [476, 714], 3: [767, 714] };
var CARD_PASSO = 291.5;          // distância entre um card de tropa e o próximo
var ICONE = [116, -94];          // posição do ícone de estado em relação ao centro do card
var ABA = { alimento: [443, 774], madeira: [713, 774], pedra: [982, 774], ouro: [1252, 774] };
var FECHAR_TROPAS = [1378, 386]; // X da tela de escolher tropa
var ARCO = { cx: 60.9, cy: 47.5, r: 43.6, de: 40, ate: 138 };

function log(m) { console.log(m); toast(m); status(m); }
function parar() { if (!rodando) throw "parado pelo usuário"; }
// sleep que respeita o botão PARAR
function dorme(ms) {
  var fim = Date.now() + ms;
  while (Date.now() < fim) { parar(); sleep(Math.min(1000, fim - Date.now())); }
}

// ---------------- REGISTRO DE ERROS ----------------
function agora() {
  var d = new Date();
  function z(n) { return (n < 10 ? "0" : "") + n; }
  return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "_" +
    z(d.getHours()) + "-" + z(d.getMinutes()) + "-" + z(d.getSeconds());
}
function registrarErro(msg) {
  if (!CFG.prints) return;
  try {
    files.ensureDir(PASTA);
    var ts = agora(), foto = "";
    try {
      var img = tela();
      foto = "erro_" + ts + ".jpg";
      images.save(img, PASTA + foto, "jpg", 80);
      img.recycle();
    } catch (e) { foto = "(sem print: " + e + ")"; }
    files.append(PASTA + "erros.txt", ts + " | " + msg + " | " + foto + "\n");
    // guarda só os 50 prints mais recentes
    var lista = files.listDir(PASTA, function (n) { return n.indexOf("erro_") == 0; });
    lista.sort();
    for (var i = 0; i < lista.length - 50; i++) files.remove(PASTA + lista[i]);
  } catch (e) { console.log("Não consegui salvar o erro: " + e); }
}

function espera(a, b) { dorme(random(a, b)); }

// Tamanho da tela deitada (ex.: 2880 x 1800). Os toques usam essa escala.
var LARGURA = Math.max(device.width, device.height) || 2880;
var fator = LARGURA / 1440;

// Pega a tela e devolve só o jogo, em 1440 x 900.
// No seu tablet a captura vem EM PÉ (1800 x 2880) com o jogo deitado no meio
// e faixas pretas em cima e embaixo, então recortamos o meio.
// Descobre onde o jogo está dentro da captura em pé (pula as faixas pretas)
var AREA = null;
function linhaPreta(img, y, w) {
  var xs = [0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9];
  for (var i = 0; i < xs.length; i++) {
    var c = images.pixel(img, Math.floor(w * xs[i]), y);
    if (colors.red(c) + colors.green(c) + colors.blue(c) > 40) return false;
  }
  return true;
}
function acharArea(img) {
  var w = img.getWidth(), h = img.getHeight(), top = 0, bot = h - 1;
  while (top < h - 1 && linhaPreta(img, top, w)) top += 2;
  while (bot > top && linhaPreta(img, bot, w)) bot -= 2;
  var gh = bot - top + 1;
  if (gh < w / 2) { gh = Math.round(w / 1.6); top = Math.round((h - gh) / 2); } // segurança
  AREA = { y: top, h: Math.min(gh, h - top) };
  console.log("Área do jogo na captura: y=" + AREA.y + " altura=" + AREA.h + " (largura " + w + ")");
}
function tela() {
  var img = captureScreen();
  var w = img.getWidth(), h = img.getHeight(), src = img, corte = null;
  if (h > w) {
    if (!AREA) acharArea(img);
    corte = images.clip(img, 0, AREA.y, w, AREA.h);
    src = corte;
  }
  var p = images.resize(src, [1440, 900]);
  if (corte) corte.recycle();
  return p;
}
function real(p) { return [p[0] * fator, p[1] * fator]; }
// Toca com uma pequena variação de posição
function toca(p) {
  if (!auto.service) throw "a Acessibilidade do AutoX está desligada (sem ela o bot não consegue tocar)";
  click(p[0] + random(-10, 10), p[1] + random(-7, 7)); }
// No AutoX deste tablet, images.pixel() em imagens redimensionadas lê com X e Y
// trocados. Detectamos isso uma vez e corrigimos aqui.
var PIXEL_TROCADO = null;
function px(img, x, y) {
  if (PIXEL_TROCADO === null) {
    try { images.pixel(img, img.getWidth() - 1, 5); PIXEL_TROCADO = false; }
    catch (e) { PIXEL_TROCADO = true; }
    console.log("Leitura de pixel trocada: " + PIXEL_TROCADO);
  }
  return PIXEL_TROCADO ? images.pixel(img, y, x) : images.pixel(img, x, y);
}
function verde(c) { return colors.green(c) > 120 && colors.red(c) < 100 && colors.blue(c) < 100; }

function acha(nome) {
  var img = tela();
  var p = images.findImage(img, T[nome], { threshold: CONF[nome] || CONFIANCA });
  img.recycle();
  if (!p) return null;
  return real([p.x + T[nome].getWidth() / 2, p.y + T[nome].getHeight() / 2]);
}
// Procura só dentro de uma região [x, y, w, h] (escala 1440 x 900). Devolve o centro na escala de trabalho.
function achaEmImg(img, nome, reg) {
  var o = { threshold: CONF[nome] || CONFIANCA };
  if (reg) o.region = [Math.max(0, reg[0]), Math.max(0, reg[1]), reg[2], reg[3]];
  var p = images.findImage(img, T[nome], o);
  if (!p) return null;
  return [p.x + T[nome].getWidth() / 2, p.y + T[nome].getHeight() / 2];
}
function esperaAchar(nome, seg) {
  for (var i = 0; i < seg * 2; i++) {
    var p = acha(nome);
    if (p) return p;
    sleep(500);
  }
  return null;
}

// Energia: % do arco verde embaixo do perfil (0 a 1).
// Para não depender de posição exata, ele procura o arco numa área em volta
// do perfil (deslocando o círculo alguns pixels) e usa a posição que bate melhor.
var ARCO_ACHADO = null;
// Lê 3 vezes (com intervalo) e fica com o maior valor, para não errar por
// causa de alguma animação/janela passando por cima naquele instante.
function energia() {
  var v = [];
  for (var i = 0; i < 3; i++) {
    var img = tela();
    v.push(energiaDe(img));
    img.recycle();
    if (i < 2) sleep(700);
  }
  console.log("Leituras de energia: " + v.map(function (e) { return Math.round(e * 100) + "%"; }).join(", "));
  return Math.max.apply(null, v);
}
function energiaDe(img) {
  var X0 = 0, Y0 = 10, W = 140, H = 110, mask = [];
  for (var y = 0; y < H; y++) {
    var row = [];
    for (var x = 0; x < W; x++) row.push(verde(px(img, X0 + x, Y0 + y)) ? 1 : 0);
    mask.push(row);
  }
  function g(x, y) {
    x -= X0; y -= Y0;
    if (x < 0 || y < 0 || x >= W || y >= H) return 0;
    return mask[y][x];
  }
  var best = { n: -1 }, total = 0;
  for (var dx = -15; dx <= 15; dx += 3)
    for (var dy = -15; dy <= 15; dy += 3)
      for (var dr = -6; dr <= 6; dr += 3) {
        var cx = ARCO.cx + dx, cy = ARCO.cy + dy, r = ARCO.r + dr, n = 0;
        total = 0;
        for (var a = ARCO.de; a <= ARCO.ate; a += 2) {
          total++;
          var x = Math.round(cx + r * Math.cos(a * Math.PI / 180));
          var y = Math.round(cy + r * Math.sin(a * Math.PI / 180));
          if (g(x, y) || g(x, y - 1) || g(x, y + 1)) n++;
        }
        if (n > best.n) best = { n: n, dx: dx, dy: dy, dr: dr };
      }
  ARCO_ACHADO = best;
  return best.n / total;
}

// Lanceiros marcado? (procura o "check" verde no quadradinho)
function lanceiroMarcado() {
  var img = tela(), n = 0;
  for (var y = 282; y < 306; y++)
    for (var x = 265; x < 292; x++)
      if (verde(px(img, x, y))) n++;
  img.recycle();
  return n >= 15;
}

function irProMapa() {
  var lupa = esperaAchar("lupa", 3);
  if (lupa) return lupa;
  var mapa = esperaAchar("mapa", 5);
  if (!mapa) { log("Não achei nem a lupa nem o botão do mapa"); return null; }
  log("Indo para o mapa");
  toca(mapa);
  espera(3000, 4000);
  return esperaAchar("lupa", 10);
}


function cacadaTribos() {
  if (Date.now() < tropa1LivreEm) return "tropa 1 está num comício, tribos depois";
  console.log("Procurando a lupa...");
  var lupa = irProMapa();
  console.log("Lupa: " + (lupa ? "achei" : "não achei"));
  if (!lupa) return "falhou: sem lupa";

  console.log("Procurando o Auto...");
  if (acha("auto")) return "já está fazendo as missões (Auto.)";

  var e = energia();
  log("Energia: " + Math.round(e * 100) + "%");
  if (e < CFG.energiaMin / 100) return "energia baixa (mínimo " + CFG.energiaMin + "%), esperando";
  fecharLista();   // a lista de comícios fica aberta para vigiar; fecha antes de usar a busca

  var ab = abrirBusca(lupa);
  if (ab) return ab;
  // Com a barra no começo, Tribos é sempre o primeiro card
  toca(real(TRIBOS));
  espera(1000, 1800);
  if (!esperaAchar("bca", 5)) return "falhou: não abriu a aba Tribos";

  // Lanceiros
  if (!lanceiroMarcado()) {
    log("Marcando Lanceiros");
    toca(real(LANCEIROS));
    espera(800, 1400);
    if (!lanceiroMarcado()) return "falhou: não consegui marcar Lanceiros";
  }

  // Batalha de campo automática
  var bca = esperaAchar("bca", 6);
  if (!bca) { return "falhou: não achei 'Batalha de Campo Automática'"; }
  toca(bca);
  espera(1500, 2500);

  // Tropa 1 (sempre o primeiro card, seja qual for o herói nele)
  if (!esperaAchar("ba", 6)) return "falhou: o painel da Batalha Automática não abriu";
  log("Selecionando a tropa 1");
  toca(real(TROPA[1]));
  espera(800, 1400);

  // Batalha automática
  var ba = esperaAchar("ba", 6);
  if (!ba) { return "falhou: botão 'Batalha Automática' não apareceu"; }
  log("Iniciando Batalha Automática!");
  toca(ba);
  espera(3000, 4000);

  // Confere se apareceu o "Auto."
  if (esperaAchar("auto", 15)) return "OK: missões iniciadas (Auto. apareceu)";
  return "falhou: tocou em Batalha Automática, mas o 'Auto.' não apareceu";
}



// ---------------- BUSCA (compartilhado entre tribos e farm) ----------------
// Abre a busca pela lupa e deixa a barra de baixo no começo (Tribos visível).
// Devolve null se deu certo, ou o texto do erro.
function abrirBusca(lupa) {
  log("Abrindo a busca");
  toca(lupa);
  espera(1500, 2500);
  // A lupa some quando o painel abre. Se não abriu, tenta mais uma vez.
  var lupa2 = acha("lupa");
  if (lupa2) {
    log("A busca não abriu, tocando na lupa de novo");
    toca(lupa2);
    espera(1800, 2600);
    if (acha("lupa")) return "falhou: o painel da busca não abriu (o toque não funcionou?)";
  }
  // Se Tribos não aparece, a barra está rolada: arrasta para voltar ao começo.
  var tribos = esperaAchar("tribos", 2);
  for (var k = 0; !tribos && k < 3; k++) {
    log("Rolando a barra de baixo para o começo");
    var yb = BARRA_Y * fator;
    swipe(300 * fator, yb + random(-5, 5), 1300 * fator, yb + random(-5, 5), random(450, 650));
    espera(1200, 1800);
    tribos = acha("tribos");
  }
  return null;
}

// ---------------- FARM ----------------
// Monta a lista tropa -> recurso. Ex.: madeira 3, pedra 1 => {2:madeira, 3:madeira, 4:madeira, 5:pedra}
function divisaoTropas() {
  var d = {}, t = 2;
  ["alimento", "madeira", "pedra", "ouro"].forEach(function (r) {
    for (var i = 0; i < CFG[r] && t <= 5; i++) d[t++] = r;
  });
  return d;
}

// Olha a coluna de heróis da direita na tela principal: tem barraquinha ou "+"?
// Conta quantos ícones de um tipo aparecem na coluna da direita (de cima para baixo)
function contaNaColuna(img, nome) {
  var n = 0, y0 = 90;
  for (var k = 0; k < 6; k++) {
    var p = achaEmImg(img, nome, [1200, y0, 240, 710 - y0]);
    if (!p) break;
    n++;
    y0 = Math.round(p[1]) + 20;
    if (y0 > 690) break;
  }
  return n;
}
// Olha a coluna de heróis da direita na tela principal.
// - Se já tem tantos heróis COLETANDO (mãozinha verde) quanto tropas de farm marcadas: não precisa abrir nada.
// - Senão, só abre se tiver barraquinha (herói parado) ou "+" (herói no castelo).
function temHeroiLivreNaTela() {
  // Lê duas vezes (a coluna demora um pouco para aparecer inteira depois de ir para o mapa)
  var coletando = 0, livre = null, reg = [1200, 90, 240, 620];
  for (var v = 0; v < 2; v++) {
    if (v) sleep(1500);
    var img = tela();
    coletando = Math.max(coletando, contaNaColuna(img, "handp"));
    if (!livre) livre = achaEmImg(img, "tentp", reg) || achaEmImg(img, "plus", reg);
    img.recycle();
    if (coletando >= totalFarm()) break;
  }
  console.log("Coluna da direita: " + coletando + " coletando, livre=" + !!livre);
  if (coletando >= totalFarm()) return false;
  return !!livre;
}

// Estado de um card de tropa pelo ícone no canto: "livre" (barraquinha ou sem ícone) ou "ocupado"
function estadoCard(img, centro) {
  var ix = centro[0] + ICONE[0], iy = centro[1] + ICONE[1];
  if (achaEmImg(img, "tent", [ix - 30, iy - 30, 60, 60])) return "livre";
  // Sem ícone nenhum (herói dentro do castelo) também é livre
  var cor = 0;
  for (var y = iy - 14; y <= iy + 14; y += 2)
    for (var x = ix - 14; x <= ix + 14; x += 2) {
      var c = px(img, x, y), r = colors.red(c), g = colors.green(c), b = colors.blue(c);
      if (Math.max(r, g, b) - Math.min(r, g, b) > 70) cor++;
    }
  return cor < 12 ? "livre" : "ocupado";
}

// Centros dos cards visíveis agora. Sem rolar: 1, 2, 3. Rolado: acha o "4" e calcula 4 e 5.
function centrosRolado(img) {
  var d4 = achaEmImg(img, "dig4", [0, 585, 1060, 70]);
  if (!d4) return null;
  var c4 = [d4[0] + 119, 714];
  return { 4: c4, 5: [c4[0] + CARD_PASSO, 714] };
}
function rolarCards(praEsquerda) {
  var y = 714 * fator;
  if (praEsquerda) swipe(900 * fator, y + random(-5, 5), 150 * fator, y + random(-5, 5), random(500, 700));
  else swipe(150 * fator, y + random(-5, 5), 900 * fator, y + random(-5, 5), random(500, 700));
  espera(1000, 1500);
}

// Lê o estado das tropas 2 a 5 (na tela de escolher tropa). Deixa os cards rolados para a esquerda.
function lerEstados() {
  var est = {};
  var img = tela();
  est[2] = estadoCard(img, TROPA[2]);
  est[3] = estadoCard(img, TROPA[3]);
  img.recycle();
  rolarCards(true);
  img = tela();
  var c = centrosRolado(img);
  if (c) {
    est[4] = estadoCard(img, c[4]);
    est[5] = c[5][0] + ICONE[0] < 1060 ? estadoCard(img, c[5]) : "ocupado";
  } else { est[4] = "ocupado"; est[5] = "ocupado"; }
  img.recycle();
  console.log("Tropas: 2=" + est[2] + " 3=" + est[3] + " 4=" + est[4] + " 5=" + est[5]);
  return est;
}

// Fecha a tela de escolher tropa sem mandar ninguém
function fecharTropas() {
  if (acha("mob")) { toca(real(FECHAR_TROPAS)); espera(1200, 1800); }
}

// Manda a tropa t coletar o recurso r. Devolve "ok", "ocupada" ou "falhou: ..."
function enviarTropa(t, r, est) {
  var lupa = irProMapa();
  if (!lupa) return "falhou: sem lupa";
  var ab = abrirBusca(lupa);
  if (ab) return ab;

  log("Farm: aba " + r);
  toca(real(ABA[r]));
  espera(1000, 1600);
  var img = tela(), bus = achaEmImg(img, "bus", [0, 450, 1000, 180]);
  img.recycle();
  if (!bus || bus[0] > 600) return "falhou: não abriu a aba " + r;   // (o BUSCAR das tribos fica mais à direita)
  toca(real(bus));
  espera(2500, 3500);

  var col = esperaAchar("col", 8);
  if (!col) return "falhou: não achei o botão COLETAR (" + r + ")";
  toca(col);
  espera(1500, 2500);
  if (!esperaAchar("mob", 6)) return "falhou: a tela de escolher tropa não abriu";

  if (!est.lido) {
    var e = lerEstados();
    for (var k in e) est[k] = e[k];
    est.lido = true;
  }
  if (est[t] != "livre") { fecharTropas(); return "ocupada"; }

  // Posição do card da tropa t
  var centro;
  if (t <= 3) {
    rolarCards(false);
    centro = TROPA[t];
  } else {
    rolarCards(true);
    var img2 = tela(), c = centrosRolado(img2);
    img2.recycle();
    if (!c || c[t][0] > 1000) { fecharTropas(); return "falhou: não achei o card da tropa " + t; }
    centro = c[t];
  }
  log("Farm: mandando tropa " + t + " para " + r);
  toca(real(centro));
  espera(800, 1300);
  var mob = acha("mob");
  if (!mob) return "falhou: sumiu o botão MOBILIZAR";
  toca(mob);
  espera(2000, 3000);
  if (acha("mob")) { fecharTropas(); return "falhou: o MOBILIZAR não funcionou (tropa " + t + ")"; }
  est[t] = "ocupado";
  return "ok";
}

function farm() {
  var d = divisaoTropas(), tropas = Object.keys(d);
  if (!tropas.length) return "nenhuma tropa marcada para farmar";
  var lupa = irProMapa();
  if (!lupa) return "falhou: sem lupa";
  if (!temHeroiLivreNaTela()) return "tropas de farm já coletando ou ocupadas (tela principal)";
  fecharLista();   // a lista de comícios fica aberta para vigiar; fecha antes de farmar

  var est = { lido: false }, enviadas = [];
  for (var i = 0; i < tropas.length; i++) {
    var t = Number(tropas[i]), r = d[t];
    if (est.lido && est[t] != "livre") continue;
    var res = enviarTropa(t, r, est);
    if (res == "ok") enviadas.push(t + "→" + r);
    else if (res.indexOf("falhou") == 0) return res + (enviadas.length ? " (já tinha enviado: " + enviadas.join(", ") + ")" : "");
  }
  return enviadas.length ? "OK: enviei " + enviadas.join(", ") : "nenhuma tropa de farm livre";
}

// ---------------- COMÍCIOS (agrupamentos da aliança) ----------------
// Usa a tropa 1 quando a energia não dá para as tribos. Entrar em comício não gasta energia.
var tropa1LivreEm = 0;   // até quando as TRIBOS esperam (tropa 1 no comício) — configurável no pop-up
var comicioDeNovoEm = 0; // pequena pausa para não abrir a lista sem parar

// Lê texto de um pedaço da tela com o OCR do AutoX (Paddle; se não tiver, ML Kit)
function lerTexto(img, reg, escala) {
  var txt = "";
  try {
    var c = images.clip(img, reg[0], reg[1], reg[2], reg[3]);
    var g = images.scale(c, escala || 3, escala || 3);
    try { txt = String(paddle.ocrText(g).join(" ")); } catch (e1) {
      try { txt = String(gmlkit.ocrText(g, "la")); } catch (e2) { txt = ""; }
    }
    c.recycle(); g.recycle();
  } catch (e) {}
  return txt;
}

// Lê o nível do alvo na tela "Detalhes da tropa" (canto de cima, ex.: "Nv.11")
function lerNivel() {
  var img = tela(), best = { n: 0, s: 0 };
  [[11, "nv11"], [10, "nv10"]].forEach(function (p) {
    try {
      var m = images.matchTemplate(img, T[p[1]], { threshold: 0.6, max: 1, region: [1150, 115, 160, 60] });
      var b = m.best();
      if (b && b.similarity > best.s) best = { n: p[0], s: b.similarity };
    } catch (e) {}
  });
  if (best.s >= 0.88) { img.recycle(); return best.n; }
  var txt = lerTexto(img, [1150, 115, 160, 60], 3);
  img.recycle();
  var mm = /(\d{1,2})/.exec(txt.replace(/[Oo]/g, "0").replace(/[lI]/g, "1"));
  var nivel = mm ? parseInt(mm[1], 10) : 0;
  console.log("Nível lido (OCR): '" + txt + "' -> " + nivel);
  return nivel;
}

// Comícios esperando gente (ícone azul do berrante), com o tempo que falta de cada um.
// Ordena do MENOR tempo para o maior e descarta os que têm menos de 20 segundos.
function linhasEsperando() {
  var img = tela(), lista = [], y0 = 350;
  for (var k = 0; k < 6; k++) {
    var p = achaEmImg(img, "wait", [300, y0, 140, 900 - y0]);
    if (!p) break;
    var txt = lerTexto(img, [Math.round(p[0]) + 10, Math.round(p[1]) - 17, 120, 34], 3);
    var m = /(\d{1,2})\s*[:.]\s*(\d{2})\s*[:.]\s*(\d{2})/.exec(txt.replace(/[Oo]/g, "0"));
    var seg = m ? parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10) : null;
    // Bonequinho verde do lado da foto de quem chamou = já tem tropa minha nesse comício
    var verdes = 0;
    for (var yy = -6; yy <= 6; yy++)
      for (var xx = -6; xx <= 6; xx++) {
        var c = px(img, Math.round(p[0] - 79 + xx), Math.round(p[1] - 45 + yy));
        if (colors.green(c) > 150 && colors.red(c) < 110 && colors.blue(c) < 110) verdes++;
      }
    // Espadas douradas no meio da linha = ataque a tribo/estandarte. Mãozinha azul = reforço a jogador (ignora).
    var ataque = !!achaEmImg(img, "sword", [Math.round(p[0]) + 27, Math.round(p[1]) - 52, 50, 50]);
    lista.push({ p: p, seg: seg, minha: verdes >= 8, ataque: ataque });   // (no seu print deu 19 com a tropa lá e 0 sem)
    y0 = Math.round(p[1]) + 25;
    if (y0 > 860) break;
  }
  img.recycle();
  var ok = lista.filter(function (l) { return l.ataque && !l.minha && (l.seg === null || l.seg >= 20); });
  ok.sort(function (a, b) { return (a.seg === null ? 99999 : a.seg) - (b.seg === null ? 99999 : b.seg); });
  console.log("Comícios esperando: " + lista.map(function (l) {
      return (l.ataque ? "" : "[reforço]") + (l.minha ? "[minha]" : "") + (l.seg === null ? "?" : l.seg + "s");
    }).join(", ") +
    " | dá tempo: " + ok.length);
  return { todas: lista.length, ok: ok, minha: lista.some(function (l) { return l.minha; }) };
}
// A lista de comícios está aberta? (cada linha tem a setinha ">" laranja na direita, em qualquer situação)
function listaAberta(img) {
  return !!achaEmImg(img, "seta", [520, 380, 80, 520]);
}
// Alguma linha da lista tem o bonequinho verde (tropa minha lá)? Olha TODAS as linhas,
// inclusive as que já estão caminhando ou lutando. Só olha, não toca.
function minhaNaLista(img) {
  var y0 = 380;
  for (var k = 0; k < 6; k++) {
    var s = achaEmImg(img, "seta", [520, y0, 80, 900 - y0]);
    if (!s) return false;
    var py = Math.round(s[1]) - 25, verdes = 0;
    for (var yy = -6; yy <= 6; yy++)
      for (var xx = -6; xx <= 6; xx++) {
        var c = px(img, 285 + xx, py + yy);
        if (colors.green(c) > 150 && colors.red(c) < 110 && colors.blue(c) < 110) verdes++;
      }
    if (verdes >= 8) return true;
    y0 = Math.round(s[1]) + 30;
    if (y0 > 870) return false;
  }
  return false;
}
abrirLista.fechar = function () {
  var img = tela(), h = achaHorn(img);
  img.recycle();
  if (h) { toca(real(h)); espera(1200, 1800); }
};
function abrirLista() {
  var img = tela();
  if (listaAberta(img)) { img.recycle(); return true; }   // já está aberta: não toca em nada
  var h = achaHorn(img);
  img.recycle();
  if (!h) return false;
  toca(real(h));
  espera(1500, 2200);
  return true;
}
function voltarDetalhes() {
  var b = esperaAchar("back", 3);
  if (b) { toca(b); espera(1500, 2200); }
}
function fecharLista() {
  if (acha("back")) voltarDetalhes();
  var img = tela(), aberta = listaAberta(img);
  img.recycle();
  if (aberta) abrirLista.fechar();   // tocar no berrante de novo fecha a lista
}

// Lê o alvo na tela "Detalhes da tropa": é Estandarte Preto? Qual o nível?
function lerAlvo() {
  var img = tela();
  var est = !!achaEmImg(img, "estand", [1000, 60, 320, 120]);
  if (!est) {
    var txt = lerTexto(img, [1040, 75, 250, 70], 2);
    if (/standar/i.test(txt)) est = true;
  }
  // Distância de quem chamou (ex.: "33 km", embaixo do nome)
  var km = null, tk = lerTexto(img, [765, 165, 125, 45], 3);
  var mk = /(\d[\d.,]*)\s*k/i.exec(tk) || /(\d+)/.exec(tk);
  if (mk) km = parseFloat(mk[1].replace(/\./g, "").replace(",", "."));
  img.recycle();
  return { estandarte: est, nivel: lerNivel(), km: km };
}

// Com a tela de detalhes aberta: Participar -> tropa 1 -> Mobilizar -> voltar
function entrarNoAberto(desc) {
  var part = esperaAchar("part", 4);
  if (!part) { voltarDetalhes(); return "falhou: não achei PARTICIPAR DO AGRUPAMENTO"; }
  log("Entrando no comício: " + desc);
  toca(part);
  espera(1300, 1900);
  if (!esperaAchar("mob", 6)) { voltarDetalhes(); return "falhou: a tela de escolher tropa não abriu"; }
  toca(real(TROPA[1]));
  espera(600, 1000);
  var mob = acha("mob");
  if (mob) { toca(mob); espera(2000, 3000); }
  if (acha("mob")) {
    // O jogo não deixou mandar: a tropa 1 está ocupada em outra coisa. Não é erro, só espera.
    fecharTropas(); voltarDetalhes();
    comicioDeNovoEm = Date.now() + 60000;
    return "a tropa 1 está ocupada agora, tento de novo daqui a pouco";
  }
  tropa1LivreEm = Date.now() + CFG.tempoCom * 60000;
  voltarDetalhes();   // essa tela não fecha sozinha
 
  return "OK: tropa 1 foi para o comício " + desc;
}
function abrirLinha(l) {
  toca(real([l.p[0] + 150, l.p[1] - 20]));
  espera(1300, 1900);
  return !!esperaAchar("part", 4);
}

function comicios() {
  var lupa = irProMapa();
  if (!lupa) return "falhou: sem lupa";
  // Mesmo com a Batalha Automática ("Auto.") rodando, tenta: se a tropa 1 estiver caminhando ou voltando,
  // o jogo só muda a rota dela para o comício. Se estiver no meio de uma luta e o jogo não deixar,
  // o MOBILIZAR continua na tela e o bot só desiste por 1 minuto (não conta como erro).
  if (!abrirLista()) return "nenhum comício aberto";

  // Espera a lista terminar de abrir (animação) e confere o bonequinho verde duas vezes,
  // antes de clicar em qualquer comício.
  for (var v = 0; v < 3; v++) {
    sleep(v ? 700 : 900);
    var imv = tela(), minha = listaAberta(imv) && minhaNaLista(imv);
    imv.recycle();
    if (minha) {
      tropa1LivreEm = Math.max(tropa1LivreEm, Date.now() + CFG.tempoCom * 60000);
      return "a tropa 1 já está num comício (bonequinho verde), só vigiando";
    }
  }

  var r = linhasEsperando();
  // Se algum comício já tem o bonequinho verde, a tropa 1 já está lá
  if (r.minha) {
   
    tropa1LivreEm = Math.max(tropa1LivreEm, Date.now() + CFG.tempoCom * 60000);
    return "a tropa 1 já está num comício (bonequinho verde)";
  }
  if (!r.ok.length) { return "nenhum comício de ataque esperando (com 20 s ou mais)"; }

  // Só um: abre, confere e entra se servir
  if (r.ok.length == 1) {
    if (!abrirLinha(r.ok[0])) {
      // Sem o botão PARTICIPAR = provavelmente já estamos nesse comício
      voltarDetalhes();
      tropa1LivreEm = Math.max(tropa1LivreEm, Date.now() + 60000);
      return "não apareceu PARTICIPAR (a tropa 1 já deve estar nesse comício)";
    }
    var a = lerAlvo();
    if (a.km !== null && a.km > CFG.distMax) { voltarDetalhes(); return "o comício está a " + a.km + " km (máximo " + CFG.distMax + ")"; }
    if (a.estandarte) return entrarNoAberto("Estandarte Preto");
    if (a.nivel >= CFG.comNivelMin) return entrarNoAberto("Nv." + a.nivel);
    voltarDetalhes();
    return "o único comício é Nv." + a.nivel + " (mínimo " + CFG.comNivelMin + ")";
  }

  // Vários: confere um por um, do que acaba primeiro para o último.
  // Estandarte Preto tem prioridade; senão, o primeiro (menor tempo) com o nível mínimo.
  var candidatos = [];
  for (var i = 0; i < r.ok.length && i < 4; i++) {
    if (i > 0) {
      var atual = linhasEsperando();
      if (!atual.todas) { abrirLista(); atual = linhasEsperando(); }
      if (i >= atual.ok.length) break;
      r.ok[i] = atual.ok[i];
    }
    if (!abrirLinha(r.ok[i])) { voltarDetalhes(); continue; }
    var al = lerAlvo();
    if (al.km !== null && al.km > CFG.distMax) { console.log("Comício " + (i + 1) + ": longe (" + al.km + " km)"); voltarDetalhes(); continue; }
    console.log("Comício " + (i + 1) + ": " + (al.estandarte ? "ESTANDARTE PRETO " : "") + "Nv." + al.nivel + (al.km !== null ? ", " + al.km + " km" : "") +
      (r.ok[i].seg !== null ? ", " + r.ok[i].seg + "s" : ""));
    if (al.estandarte) return entrarNoAberto("Estandarte Preto");
    if (al.nivel >= CFG.comNivelMin) candidatos.push({ i: i, nivel: al.nivel });
    voltarDetalhes();
  }
  if (!candidatos.length) { return "nenhum comício com nível " + CFG.comNivelMin + "+ ou Estandarte Preto"; }

  var c = candidatos[0];   // o de menor tempo que serve
  var lista = linhasEsperando();
  if (!lista.todas) { abrirLista(); lista = linhasEsperando(); }
  if (c.i >= lista.ok.length) { return "falhou: o comício escolhido sumiu da lista"; }
  if (!abrirLinha(lista.ok[c.i])) { voltarDetalhes(); return "falhou: o comício escolhido não abriu"; }
  return entrarNoAberto("Nv." + c.nivel);
}


// Se estiver na cidade (aparece o botão do mapa), vai para o mapa. Sem tocar em mais nada.
function garantirMapa() {
  var img = tela();
  var noMapa = achaEmImg(img, "lupa");
  var mapa = noMapa ? null : achaEmImg(img, "mapa", [0, 650, 300, 250]);
  img.recycle();
  if (mapa) { log("Estava na cidade, indo para o mapa"); toca(real(mapa)); espera(3000, 4000); }
}

// Berrante cinza (normal) ou azul (destacado)
function achaHorn(img) { return achaEmImg(img, "horn", [330, 680, 190, 150]) || achaEmImg(img, "hornb", [330, 680, 190, 150]); }

// "Selo" = recorte do berrante com o número em cima, para perceber quando muda
var selo = null;
function guardarSelo() {
  try {
    var img = tela(), h = achaHorn(img);
    if (h) {
      var x = Math.round(h[0]) - 20, y = Math.round(h[1]) - 45, w = 60, hh = 60;
      if (T.__selo) T.__selo.recycle();
      T.__selo = images.clip(img, x, y, w, hh);
      CONF.__selo = 0.93;
      selo = { x: x, y: y, w: w, h: hh };
    }
    img.recycle();
  } catch (e) { selo = null; }
}

// Vigia rápida: só tira um print e procura o berrante (sem tocar em nada).
// Se apareceu comício, entra na hora.
function vigiarComicio(rodar) {
  if (Date.now() < comicioDeNovoEm) return;
  var img = tela();
  var horn = achaHorn(img);
  var noMapa = horn || achaEmImg(img, "lupa");
  var mapa = noMapa ? null : achaEmImg(img, "mapa", [0, 650, 300, 250]);
  img.recycle();
  if (!noMapa) {
    // Está na cidade: na cidade o berrante e os heróis não aparecem. Vai para o mapa e já confere o berrante.
    if (!mapa) return;
    log("Estava na cidade, indo para o mapa");
    toca(real(mapa));
    espera(3000, 4000);
    img = tela();
    horn = achaHorn(img);
    img.recycle();
  }
  if (!horn) { selo = null; return; }   // nenhum comício aberto
  // Algum herói da coluna da direita com o berrante azul = a tropa 1 já está num comício: não abre nada.
  // Lista já aberta com bonequinho verde = idem.
  var im3 = tela();
  var jaNoComicio = achaEmImg(im3, "hornp", [1200, 90, 240, 620]) || (listaAberta(im3) && minhaNaLista(im3));
  im3.recycle();
  if (jaNoComicio) {
    tropa1LivreEm = Math.max(tropa1LivreEm, Date.now() + 60000);
    return;
  }
  // Se a tropa 1 já está num comício e o berrante não mudou (mesmo número), não abre a lista de novo
  if (selo && Date.now() < tropa1LivreEm) {
    var im2 = tela(), igual = achaEmImg(im2, "__selo", [selo.x - 10, selo.y - 10, selo.w + 20, selo.h + 20]);
    im2.recycle();
    if (igual) return;
  }
  var res = rodar("Comícios", comicios);
  comicioDeNovoEm = Date.now() + 20000;
  // Guarda como está o berrante (com o número) para saber quando aparecer comício novo
  if (Date.now() < tropa1LivreEm) guardarSelo(); else selo = null;   // não reabre a lista a cada 3 s se não tinha nenhum bom
}


// ---------------- GERENCIAR FILAS (martelo / soldado no canto) ----------------
var IR_X = 1272;   // coluna dos botões Ir/Acelerar/Resgatar na tela Gerenciar Filas
// Toca no ícone do canto (martelo ou soldado) para abrir Gerenciar Filas. Devolve {tipo, txt} ou null.
function abrirFilas() {
  var img = tela();
  var ham = achaEmImg(img, "ham", [30, 530, 140, 140]), sold = ham ? null : achaEmImg(img, "sold", [30, 530, 140, 140]);
  var ic = ham || sold;
  var txt = ic ? lerTexto(img, [Math.round(ic[0]) - 35, Math.round(ic[1]) + 14, 75, 40], 3) : "";
  img.recycle();
  if (!ic) return null;
  return { tipo: ham ? "construcao" : "treino", txt: txt, pos: ic };
}
// Todas as ocorrências de um template, de cima para baixo
function achaTodos(img, nome, reg) {
  var lista = [], y0 = reg[1], fim = reg[1] + reg[3];
  for (var k = 0; k < 8; k++) {
    var p = achaEmImg(img, nome, [reg[0], y0, reg[2], fim - y0]);
    if (!p) break;
    lista.push(p);
    y0 = Math.round(p[1]) + 20;
    if (y0 >= fim - 10) break;
  }
  return lista;
}
// Texto com posição (Paddle OCR). Devolve [{t, x, y}] em coordenadas de trabalho.
function textosComPosicao(img, reg) {
  var out = [];
  try {
    var c = images.clip(img, reg[0], reg[1], reg[2], reg[3]), g = images.scale(c, 2, 2);
    var res = paddle.ocr(g);
    for (var i = 0; i < res.length; i++) {
      var b = res[i].bounds;
      out.push({ t: String(res[i].text || res[i].words || ""), x: reg[0] + (b.left + b.right) / 4, y: reg[1] + (b.top + b.bottom) / 4 });
    }
    c.recycle(); g.recycle();
  } catch (e) {}
  return out;
}
// Na tela Gerenciar Filas: acha a seção ("hConst" ou "hTrein"), resgata o que tiver para resgatar
// e devolve a posição do Ir da linha "Inativo" dessa seção (ou null).
// Rola a lista de filas até o título da seção aparecer (primeiro para cima, depois para baixo)
function rolarAteSecao(secao) {
  var movs = [null, "cima", "cima", "baixo", "baixo", "baixo", "baixo"];
  for (var i = 0; i < movs.length; i++) {
    if (movs[i]) {
      var x = 1000 * fator, a = 250 * fator, b = 750 * fator;
      if (movs[i] == "cima") swipe(x, a, x + random(-5, 5), b, random(450, 650));   // arrasta para baixo = mostra o que está em cima
      else swipe(x, b, x + random(-5, 5), a, random(450, 650));
      espera(900, 1300);
    }
    var img = tela(), h = achaEmImg(img, secao, [300, 60, 760, 800]);
    img.recycle();
    if (h) {
      // se o título ficou muito embaixo, sobe um pouco para ver as linhas da seção
      if (h[1] > 600) { var x2 = 1000 * fator; swipe(x2, 650 * fator, x2, 250 * fator, random(450, 650)); espera(900, 1300); }
      return true;
    }
  }
  return false;
}
function irDaSecao(secao) {
  if (!rolarAteSecao(secao)) { console.log("Não achei a seção " + (secao == "hConst" ? "CONSTRUÇÃO" : "TREINAMENTO")); return null; }
  for (var tent = 0; tent < 3; tent++) {
    var img = tela();
    var h = achaEmImg(img, secao, [300, 60, 760, 800]);
    if (!h) { img.recycle(); return null; }
    var outro = achaEmImg(img, secao == "hConst" ? "hTrein" : "hConst", [300, Math.round(h[1]) + 20, 760, 860 - Math.round(h[1])]);
    var outros2 = achaTodos(img, "inat", [650, Math.round(h[1]) + 15, 380, 860 - Math.round(h[1])]);
    var fimY = outro ? outro[1] : 900;
    // outra seção qualquer (ex.: NEGOCIAR) também limita: usa o primeiro título dourado abaixo, se houver
    var inat = null;
    for (var i = 0; i < outros2.length; i++) if (outros2[i][1] < fimY) { inat = outros2[i]; break; }
    if (inat) { img.recycle(); return [IR_X, inat[1]]; }
    // Sem "Inativo": procura "Resgatar" na coluna dos botões dessa seção
    var tx = textosComPosicao(img, [1160, Math.round(h[1]) + 15, 230, Math.min(fimY, 880) - Math.round(h[1]) - 15]);
    img.recycle();
    var resg = null;
    tx.forEach(function (o) { if (!resg && /resgat/i.test(o.t)) resg = o; });
    if (!resg) return null;
    log("Resgatando");
    toca(real([resg.x, resg.y]));
    espera(1500, 2200);
  }
  return null;
}
// ---------------- CONSTRUÇÃO AUTOMÁTICA ----------------
// Martelo com qualquer número menor que o total (0/3, 1/3, 2/3) = tem construtor livre. 3/3 = todos ocupados. Toca no martelo -> "Ir" (fila inativa) -> Aprimorar ->
// confere se os recursos estão brancos (não vermelhos) -> Aprimorar -> Assistência da aliança -> voltar.
function recursosVermelhos() {
  var img = tela(), n = 0;
  for (var y = 495; y < 635; y += 2)
    for (var x = 940; x < 1400; x++) {
      var c = px(img, x, y);
      if (colors.red(c) > 170 && colors.green(c) < 100 && colors.blue(c) < 100) n++;
    }
  img.recycle();
  console.log("Construção: pontos vermelhos nos requisitos = " + n);
  return n > 85;   // testado: com recursos ~41-52 (só o ícone da carne); faltando recurso ~121
}
// Converte "6,23 Mi" / "980K" / "3.892" em número
function valorRecurso(t) {
  if (!t) return null;
  var m = /(\d+(?:[.,]\d+)*)\s*(Mi|M|K|k)?/.exec(String(t).replace(/[Oo]/g, "0"));
  if (!m) return null;
  var num = m[1], mult = 1;
  if (m[2] && /^M/i.test(m[2])) mult = 1e6; else if (m[2]) mult = 1e3;
  if (mult > 1) num = num.replace(/\./g, "").replace(",", ".");   // "6,23" -> 6.23
  else num = num.replace(/[.,]/g, "");                               // "3.892" -> 3892
  var v = parseFloat(num);
  return isNaN(v) ? null : v * mult;
}
var RECS = ["madeira", "carne", "pedra", "ouro"];
// Recursos que eu tenho (barra de cima)
function lerRecursosTopo() {
  var img = tela(), col = { madeira: 425, carne: 592, pedra: 757, ouro: 922 }, r = {};
  RECS.forEach(function (k) { r[k] = valorRecurso(lerTexto(img, [col[k], 8, 80, 34], 3)); });
  img.recycle();
  return r;
}
// Recursos que a construção pede (tela de Aprimorar, linha "Recursos")
function lerRequisitos() {
  var img = tela(), col = { ouro: 948, pedra: 1073, carne: 1204, madeira: 1329 }, r = {};
  RECS.forEach(function (k) { r[k] = valorRecurso(lerTexto(img, [col[k], 492, 68, 100], 3)); });
  img.recycle();
  return r;
}
// O que a última construção pediu e faltou + se já tentou itens. Fica salvo mesmo se parar o bot.
var CONST_PRECISA = store.get("constPrecisa", null);
var itensJaTentados = store.get("itensJaTentados", false);
var constDesde = store.get("constDesde", 0);
function salvarConst() {
  if (CONST_PRECISA && !constDesde) constDesde = Date.now();
  if (!CONST_PRECISA) constDesde = 0;
  store.put("constPrecisa", CONST_PRECISA); store.put("itensJaTentados", itensJaTentados); store.put("constDesde", constDesde);
}

// Todos os valores de recurso de um texto, na ordem ("792K 2,97 Mi" -> [792000, 2970000])
function valoresDoTexto(t) {
  var re = /(\d+(?:[.,]\d+)*)\s*(Mi|M|K|k)?/g, m, out = [];
  t = String(t || "").replace(/[Oo]/g, "0");
  while ((m = re.exec(t))) out.push(valorRecurso(m[0]));
  return out;
}
// Tela "Obter mais" -> Uso rápido -> confere se "Adicionar recursos" cobre o "Requerido".
// Devolve "usou", "nao_basta" ou "falhou: ...". Sempre termina de volta na tela de Aprimorar.
function usarItensDeRecurso() {
  var ob = acha("obter");
  if (ob) { toca(ob); espera(1500, 2200); }
  else if (!acha("usor")) return "falhou: sem botão OBTER MAIS";
  var ur = esperaAchar("usor", 5);
  if (!ur) { var x0 = acha("xrec"); if (x0) toca(x0); espera(1000, 1500); return "falhou: a tela de Recursos não abriu"; }
  toca(ur);
  espera(1500, 2200);
  var cancel = esperaAchar("cancel", 5);
  if (!cancel) {
    // Sem a janela de confirmação: provavelmente não tem itens. Fecha a tela de Recursos.
    var x1 = acha("xrec"); if (x1) { toca(x1); espera(1000, 1500); }
    return "nao_basta";
  }
  var img = tela();
  var req = valoresDoTexto(lerTexto(img, [680, 318, 385, 40], 3));
  var add = valoresDoTexto(lerTexto(img, [680, 362, 385, 40], 3));
  var usop = achaEmImg(img, "usop", [Math.round(cancel[0] / fator), Math.round(cancel[1] / fator) - 40, 700, 80]);
  img.recycle();
  console.log("Uso rápido: requerido " + JSON.stringify(req) + " / adicionar " + JSON.stringify(add));
  var basta = req.length > 0 && req.length == add.length;
  for (var i = 0; basta && i < req.length; i++) if (add[i] === null || req[i] === null || add[i] < req[i]) basta = false;
  if (!basta || !usop) {
    toca(cancel); espera(1000, 1500);
    var x2 = acha("xrec"); if (x2) { toca(x2); espera(1000, 1500); }
    return "nao_basta";
  }
  toca(real(usop));
  espera(2000, 3000);
  var x3 = acha("xrec"); if (x3) { toca(x3); espera(1000, 1500); }   // se a tela de Recursos ainda estiver aberta
  return "usou";
}

function voltarTela() {
  var b = esperaAchar("back", 3);
  if (b) { toca(b); espera(1200, 1800); }
}
function construir() {
  var lupa = irProMapa();
  if (!lupa) return "falhou: sem lupa";
  // Se da última vez faltou recurso, só tenta quando a barra de cima mostrar o suficiente (sem tocar em nada)
  // Segurança: se faz mais de 6 h que está esperando (ex.: você aprimorou na mão), confere de novo
  if (CONST_PRECISA && constDesde && Date.now() - constDesde > 6 * 3600000) {
    console.log("Construção: faz 6 h esperando, vou conferir de novo");
    CONST_PRECISA = null; salvarConst();
  }
  if (CONST_PRECISA) {
    var tem = lerRecursosTopo(), falta = [];
    RECS.forEach(function (k) {
      if (CONST_PRECISA[k] && tem[k] !== null && tem[k] < CONST_PRECISA[k]) falta.push(k);
    });
    console.log("Construção: tenho " + JSON.stringify(tem) + " / preciso " + JSON.stringify(CONST_PRECISA));
    if (falta.length) return "aguardando recursos (falta " + falta.join(", ") + ")";
  }
  var f = abrirFilas();
  if (!f) return "o ícone de filas não está na tela agora";
  console.log("Ícone do canto: " + (f.tipo == "construcao" ? "martelo" : "soldado") + " " + f.txt);
  var m = f.tipo == "construcao" ? /(\d)\s*\/\s*(\d)/.exec(f.txt) : null;
  if (m) {
    console.log("Construtores: " + m[1] + "/" + m[2]);
    if (parseInt(m[1], 10) >= parseInt(m[2], 10)) return "todos os construtores ocupados (" + m[1] + "/" + m[2] + ")";
  }
  fecharLista();
  toca(real(f.pos));
  espera(1500, 2200);
  var ir = irDaSecao("hConst");
  if (!ir) { voltarTela(); return "nenhum construtor livre (seção CONSTRUÇÃO sem linha Inativo)"; }
  toca(real(ir));
  espera(2500, 3500);
  var aprp = esperaAchar("aprp", 6);
  if (!aprp) { garantirMapa(); return "falhou: não apareceu APRIMORAR depois do Ir"; }
  toca(aprp);
  espera(1800, 2500);
  // Espera aparecer APRIMORAR (tem recurso) ou OBTER MAIS (falta recurso)
  var aprb = null, obter = null;
  for (var w = 0; w < 12 && !aprb && !obter; w++) {
    var imw = tela();
    aprb = achaEmImg(imw, "aprb"); obter = aprb ? null : achaEmImg(imw, "obter");
    imw.recycle();
    if (!aprb && !obter) sleep(500);
  }
  if (aprb) aprb = real(aprb);
  if (!aprb && !obter) { voltarTela(); garantirMapa(); return "falhou: a tela de aprimorar não abriu"; }

  if (obter || recursosVermelhos()) {
    var pede = lerRequisitos(), ok = RECS.some(function (k) { return pede[k]; });
    console.log("Construção pede: " + JSON.stringify(pede));
    aprb = null;
    // Tenta completar com itens (Uso rápido), uma vez só para essa construção
    if (obter && CFG.usarItens && !itensJaTentados) {
      itensJaTentados = true; salvarConst();
      var ru = usarItensDeRecurso();
      log("Itens de recurso: " + ru);
      if (ru == "usou") {
        aprb = esperaAchar("aprb", 5);
        if (!aprb) { CONST_PRECISA = ok ? pede : null; salvarConst(); voltarTela(); garantirMapa(); return "aguardando recursos (usei itens e ainda faltou)"; }
      }
    }
    if (!aprb) {
      CONST_PRECISA = ok ? pede : null;
      salvarConst();
      voltarTela(); garantirMapa();
      return ok ? "aguardando recursos (guardei quanto precisa)" : "sem recursos para aprimorar";
    }
  }
  CONST_PRECISA = null;
  itensJaTentados = false;
  salvarConst();
  log("Aprimorando construção");
  toca(aprb);
  espera(2000, 3000);
  var as = esperaAchar("assist", 6);
  if (as) { toca(as); espera(1200, 1800); }
  voltarTela();
  garantirMapa();
  return as ? "OK: construção iniciada e assistência pedida" : "construção iniciada (não achei o botão de assistência)";
}

// ---------------- TREINAMENTO AUTOMÁTICO ----------------
var TREINO_PRECISA = store.get("treinoPrecisa", null);
var treinoItensTentados = store.get("treinoItens", false);
function salvarTreino() { store.put("treinoPrecisa", TREINO_PRECISA); store.put("treinoItens", treinoItensTentados); }
function custoTreinoVermelho() {
  var img = tela(), n = 0;
  for (var y = 365; y < 440; y += 2)
    for (var x = 1075; x < 1395; x++) {
      var c = px(img, x, y);
      if (colors.red(c) > 170 && colors.green(c) < 100 && colors.blue(c) < 100) n++;
    }
  img.recycle();
  console.log("Treino: pontos vermelhos no custo = " + n);
  return n > 60;   // testado: com recursos 0; faltando ~240
}
function lerCustoTreino() {
  var img = tela(), pos = { carne: [1163, 393], madeira: [1316, 393], ouro: [1163, 429], pedra: [1316, 429] }, r = {};
  RECS.forEach(function (k) { r[k] = valorRecurso(lerTexto(img, [pos[k][0], pos[k][1], 95, 34], 3)); });
  img.recycle();
  return r;
}
// Barra de quantidade na tela de treinar: acha a maior quantidade cujo custo fica branco.
var BARRA_Q = { x0: 915, x1: 1300, y: 550 };
function ajustarQuantidade() {
  var lo = 0, hi = 1, achou = -1;
  for (var i = 0; i < 7; i++) {
    var meio = (lo + hi) / 2;
    toca(real([BARRA_Q.x0 + (BARRA_Q.x1 - BARRA_Q.x0) * meio, BARRA_Q.y]));
    espera(500, 800);
    if (custoTreinoVermelho()) hi = meio; else { achou = meio; lo = meio; }
  }
  if (achou < 0.02) return false;
  toca(real([BARRA_Q.x0 + (BARRA_Q.x1 - BARRA_Q.x0) * achou, BARRA_Q.y]));
  espera(500, 800);
  return !custoTreinoVermelho();
}
function treinar() {
  var lupa = irProMapa();
  if (!lupa) return "falhou: sem lupa";
  if (TREINO_PRECISA) {
    var tem = lerRecursosTopo(), falta = [];
    RECS.forEach(function (k) { if (TREINO_PRECISA[k] && tem[k] !== null && tem[k] < TREINO_PRECISA[k]) falta.push(k); });
    if (falta.length) return "aguardando recursos (falta " + falta.join(", ") + ")";
  }
  var f = abrirFilas();
  if (!f) return "o ícone de filas não está na tela agora";
  console.log("Ícone do canto: " + (f.tipo == "construcao" ? "martelo" : "soldado") + " " + f.txt);
  var m = f.tipo == "treino" ? /(\d)\s*\/\s*(\d)/.exec(f.txt) : null;
  if (m) {
    console.log("Filas de treino: " + m[1] + "/" + m[2]);
    if (parseInt(m[1], 10) >= parseInt(m[2], 10)) return "todas as filas de treino ocupadas (" + m[1] + "/" + m[2] + ")";
  }
  fecharLista();
  toca(real(f.pos));
  espera(1500, 2200);
  var ir = irDaSecao("hTrein");
  if (!ir) { voltarTela(); return "nenhuma fila de treino livre (seção TREINAMENTO sem linha Inativo)"; }
  toca(real(ir));
  espera(2500, 3500);
  var tp = esperaAchar("trpop", 6);
  if (!tp) { garantirMapa(); return "falhou: não apareceu TREINAR no quartel"; }
  toca(tp);
  espera(2000, 3000);
  var tb = esperaAchar("treinb", 6);
  if (!tb) { voltarTela(); garantirMapa(); return "falhou: a tela de treinar não abriu"; }
  if (custoTreinoVermelho()) {
    var pede = lerCustoTreino(), ok = RECS.some(function (k) { return pede[k]; });
    console.log("Treino pede: " + JSON.stringify(pede));
    var foi = false;
    if (CFG.treinarMenos) {
      log("Treino: sem recurso para tudo, procurando a quantidade que dá");
      foi = ajustarQuantidade();
      if (foi) tb = esperaAchar("treinb", 3) || tb;
    }
    if (!foi && CFG.usarItensT && !treinoItensTentados) {
      treinoItensTentados = true; salvarTreino();
      toca(tb); espera(1500, 2200);            // abre a tela de Recursos
      var ru = usarItensDeRecurso();
      log("Itens de recurso (treino): " + ru);
      if (ru == "usou") { tb = esperaAchar("treinb", 5); foi = !!tb && !custoTreinoVermelho(); }
    }
    if (!foi) {
      TREINO_PRECISA = ok ? pede : null; salvarTreino();
      voltarTela(); garantirMapa();
      return "aguardando recursos para treinar";
    }
  }
  TREINO_PRECISA = null; treinoItensTentados = false; salvarTreino();
  log("Treinando tropas");
  toca(tb);
  espera(2000, 3000);
  voltarTela();
  garantirMapa();
  return "OK: treino iniciado";
}
// ---------------- LOOP PRINCIPAL ----------------
var capturaOk = false;
function bot() {
  try {
    status("Abra o jogo: começando em 10 segundos...");
    toast("Abra o jogo: começando em 10 segundos...");
    dorme(10000);
    posicionarBolha();
    if (!auto.service) {
      log("Ative a Acessibilidade do AutoX! Abrindo as configurações...");
      try { app.startActivity({ action: "android.settings.ACCESSIBILITY_SETTINGS" }); } catch (e) {}
      throw "Acessibilidade desligada";
    }
    if (!capturaOk) {
      capturaOk = requestScreenCapture(true);
      if (!capturaOk) throw "sem permissão de captura de tela";
      sleep(1500);
    }
    device.keepScreenOn();
    var rodar = function (nome, fn) {
      var r;
      try { r = fn(); }
      catch (err) { if (!rodando) throw err; r = "falhou: erro: " + err; }
      log(nome + ": " + r);
      if (r.indexOf("falhou") == 0) { falhas++; registrarErro(nome + ": " + r); }
      else falhas = 0;
      return r;
    };
    var falhas = 0, proxTribos = 0, proxFarm = 0, proxConst = 0, proxTreino = 0;
    while (rodando) {
      var agoraMs = Date.now();
      // Ordem de importância: 1) comícios (são raros)  2) tribos (gastar energia)  3) farm
      if (CFG.comicios) vigiarComicio(rodar);
      if (rodando && CFG.tribos && Date.now() >= proxTribos) {
        rodar("Tribos", cacadaTribos);
        proxTribos = Date.now() + Math.max(3, CFG.intervalo + random(-3, 3)) * 60000;
      }
      if (rodando && CFG.farmar && Date.now() >= proxFarm) {
        rodar("Farm", farm);
        proxFarm = Date.now() + Math.max(3, CFG.intervaloFarm + random(-2, 2)) * 60000;
      }
      if (rodando && CFG.construir && Date.now() >= proxConst) {
        var rc = rodar("Construção", construir);
        // "sem recursos" sem conseguir ler os valores = espera o tempo longo.
        // "aguardando recursos" = só olha a barra de cima no intervalo normal (sem tocar em nada).
        var adia = rc.indexOf("sem recursos") == 0 ? CFG.adiarConst : CFG.intervaloConst;
        proxConst = Date.now() + Math.max(3, adia) * 60000;
        if (rc.indexOf("sem recursos") == 0) log("Construção: sem recursos, tento de novo em " + adia + " min");
      }
      if (rodando && CFG.treinar && Date.now() >= proxTreino) {
        rodar("Treino", treinar);
        proxTreino = Date.now() + Math.max(3, CFG.intervaloTreino) * 60000;
      }
      if (CFG.teste) { log("Modo teste: parando"); break; }
      if (falhas >= MAX_FALHAS) {
        log("Falhou " + falhas + " vezes seguidas. Parei por segurança.");
        device.vibrate(2000);
        break;
      }
      var prox = Math.min(CFG.tribos ? proxTribos : Infinity, CFG.farmar ? proxFarm : Infinity, CFG.construir ? proxConst : Infinity, CFG.treinar ? proxTreino : Infinity);
      if (prox === Infinity) prox = Date.now() + 60000;
      var min = Math.max(1, Math.round((prox - Date.now()) / 60000));
      status("Próxima conferência em " + min + " min" + (CFG.comicios ? " (vigiando comícios)" : ""));
      // Enquanto espera, fica vigiando o berrante em tempo real
      while (rodando && Date.now() < prox) {
        if (CFG.comicios) vigiarComicio(rodar);
        else garantirMapa();
        dorme(Math.min(CFG.comicios ? CFG.vigiaSeg * 1000 : 30000, Math.max(1000, prox - Date.now())));
      }
    }
  } catch (e) {
    if (rodando) { log("Erro: " + e); registrarErro("Erro geral: " + e); }
  } finally {
    rodando = false;
    try { device.cancelKeepingAwake(); } catch (e) {}
    status("Parado");
    atualizarBolha();
  }
}
