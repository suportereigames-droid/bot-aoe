package com.reigames.botaoe

import android.content.Context
import android.graphics.Bitmap
import android.os.Build
import android.os.Handler
import android.os.Looper
import org.opencv.android.Utils
import org.opencv.core.Mat
import org.opencv.core.Size
import org.opencv.imgproc.Imgproc
import java.io.BufferedInputStream
import java.io.ByteArrayOutputStream
import java.io.OutputStream
import java.net.Inet4Address
import java.net.NetworkInterface
import java.net.ServerSocket
import java.net.Socket
import java.net.URLDecoder

/**
 * Painel no navegador (só na rede de casa / Wi-Fi).
 * No computador: abra http://IP-DO-APARELHO:8080 e digite a senha que aparece no app.
 * Dá para dar Play/Parar, atualizar o bot, ver o registro e a tela do aparelho.
 */
object Painel {
    const val PORTA = 8080
    @Volatile private var srv: ServerSocket? = null
    // Pergunta do bot (aparece no painel; a resposta volta para o script)
    @Volatile var pergunta: String? = null     // JSON {id, texto, opcoes:[...], tipo:"botoes"|"texto"}
    @Volatile var resposta: Pair<String, String>? = null
    @Volatile var progresso: String? = null    // JSON [{nome, estado: pendente|fazendo|feito|pulado|erro, info, copiar}]
    @Volatile var codigos: String = ""        // códigos colados no painel (os bots leem com app.codigosPainel())
    private val main = Handler(Looper.getMainLooper())

    fun senha(c: Context): String {
        val p = c.getSharedPreferences("painel", 0)
        var s = p.getString("senha", "") ?: ""
        if (s.isEmpty()) { s = (1000 + java.util.Random().nextInt(9000)).toString(); p.edit().putString("senha", s).apply() }
        return s
    }
    fun mudarSenha(c: Context, s: String) { c.getSharedPreferences("painel", 0).edit().putString("senha", s.trim()).apply() }
    fun nome(c: Context): String = c.getSharedPreferences("painel", 0).getString("nome", "")?.ifEmpty { null } ?: (Build.MODEL ?: "Aparelho")
    /** Só aparece para os outros aparelhos (e aceita o painel pela rede) se ligar nas Configurações do app. */
    fun visivel(c: Context): Boolean = c.getSharedPreferences("painel", 0).getBoolean("visivel", false)
    fun mudarVisivel(c: Context, v: Boolean) { c.getSharedPreferences("painel", 0).edit().putBoolean("visivel", v).apply(); Log.i(if (v) "Acesso remoto ligado: aparece na rede como " + nome(c) else "Acesso remoto desligado: não aparece para os outros") }
    fun mudarNome(c: Context, n: String) { c.getSharedPreferences("painel", 0).edit().putString("nome", n.trim().replace("|", " ")).apply() }

    // ---------------- Achar os outros aparelhos na rede ----------------
    // Cada app avisa na rede a cada 4 s: "BOTAPP|nome|endereço|rodando|bot". Os outros escutam e mostram na lista.
    const val PORTA_AVISO = 8091
    class Outro(val nome: String, val url: String, val rodando: Boolean, val bot: String, val visto: Long)
    val outros = java.util.concurrent.ConcurrentHashMap<String, Outro>()
    @Volatile private var descobrindo = false

    fun iniciarDescoberta(c: Context) {
        if (descobrindo) return
        descobrindo = true
        val app = c.applicationContext
        // Avisar
        Thread {
            while (true) {
                if (visivel(app)) try {
                    val msg = "BOTAPP|" + nome(app) + "|" + endereco() + "|" + BotService.loopRodando + "|" + Updater.bot(Updater.botAtual(app)).nome
                    val d = msg.toByteArray(Charsets.UTF_8)
                    java.net.DatagramSocket().use { so ->
                        so.broadcast = true
                        so.send(java.net.DatagramPacket(d, d.size, java.net.InetAddress.getByName("255.255.255.255"), PORTA_AVISO))
                    }
                } catch (_: Exception) {}
                Thread.sleep(4000)
            }
        }.start()
        // Escutar (o Android precisa da "trava multicast" para receber avisos da rede)
        Thread {
            var trava: android.net.wifi.WifiManager.MulticastLock? = null
            try {
                val wm = app.getSystemService(Context.WIFI_SERVICE) as android.net.wifi.WifiManager
                trava = wm.createMulticastLock("botaoe"); trava.setReferenceCounted(false); trava.acquire()
            } catch (_: Exception) {}
            try {
                val so = java.net.DatagramSocket(null)
                so.reuseAddress = true
                so.bind(java.net.InetSocketAddress(PORTA_AVISO))
                val buf = ByteArray(1024)
                while (true) {
                    val pk = java.net.DatagramPacket(buf, buf.size)
                    so.receive(pk)
                    val t = String(pk.data, 0, pk.length, Charsets.UTF_8).split("|")
                    if (t.size < 5 || t[0] != "BOTAPP") continue
                    if (t[2] == endereco()) continue            // eu mesmo
                    outros[t[2]] = Outro(t[1], t[2], t[3] == "true", t[4], System.currentTimeMillis())
                }
            } catch (e: Exception) { Log.i("Painel: não consegui escutar a rede ($e)") }
            try { trava?.release() } catch (_: Exception) {}
        }.start()
    }
    /** Aparelhos vistos nos últimos 15 s */
    fun listaOutros(): List<Outro> = outros.values.filter { System.currentTimeMillis() - it.visto < 15000 }.sortedBy { it.nome }

    fun ip(): String {
        try {
            var achado = ""
            for (ni in NetworkInterface.getNetworkInterfaces()) {
                if (!ni.isUp || ni.isLoopback) continue
                for (a in ni.inetAddresses) {
                    if (a is Inet4Address && !a.isLoopbackAddress) {
                        val h = a.hostAddress ?: continue
                        if (ni.name.startsWith("wlan")) return h
                        if (achado.isEmpty()) achado = h
                    }
                }
            }
            return if (achado.isEmpty()) "sem Wi-Fi" else achado
        } catch (_: Exception) { return "?" }
    }

    fun endereco() = "http://" + ip() + ":" + PORTA

    fun iniciar(c: Context) {
        if (srv != null) return
        val app = c.applicationContext
        Thread {
            try {
                val s = ServerSocket(PORTA)
                srv = s
                Log.i("Painel no computador: " + endereco() + "  (senha " + senha(app) + ")")
                while (!s.isClosed) {
                    val k = try { s.accept() } catch (_: Exception) { break }
                    Thread { try { tratar(app, k) } catch (_: Exception) {} finally { try { k.close() } catch (_: Exception) {} } }.start()
                }
            } catch (e: Exception) { Log.i("Painel: não consegui abrir a porta $PORTA ($e)") }
            srv = null
        }.start()
    }

    fun parar() { try { srv?.close() } catch (_: Exception) {}; srv = null }

    // ---------------- HTTP bem simples ----------------
    private fun tratar(c: Context, k: Socket) {
        k.soTimeout = 15000
        val inp = BufferedInputStream(k.getInputStream())
        val linha = lerLinha(inp) ?: return
        val partes = linha.split(" ")
        if (partes.size < 2) return
        val metodo = partes[0]
        val alvo = partes[1]
        var tam = 0
        var cookie = ""
        while (true) {
            val h = lerLinha(inp) ?: break
            if (h.isEmpty()) break
            val i = h.indexOf(':'); if (i < 0) continue
            val nome = h.substring(0, i).trim().lowercase(); val valor = h.substring(i + 1).trim()
            if (nome == "content-length") tam = valor.toIntOrNull() ?: 0
            if (nome == "cookie") cookie = valor
        }
        val bruto = if (tam in 1..15_000_000) { val b = ByteArray(tam); var lido = 0; while (lido < tam) { val n = inp.read(b, lido, tam - lido); if (n < 0) break; lido += n }; b } else ByteArray(0)
        val corpo = if (bruto.size <= 200000) String(bruto, Charsets.UTF_8) else ""
        val caminho = alvo.substringBefore('?')
        val q = HashMap<String, String>()
        alvo.substringAfter('?', "").split('&').forEach { kv -> if (kv.contains('=')) q[dec(kv.substringBefore('='))] = dec(kv.substringAfter('=')) }
        val out = k.getOutputStream()

        if (!visivel(c)) {
            enviar(out, 403, "text/html; charset=utf-8", "<meta charset=utf-8><body style='font-family:sans-serif;background:#1e2a38;color:#fff;padding:30px'><h2>Acesso remoto desligado</h2>Ligue em Configurações → Acesso remoto, no app Bot deste aparelho.</body>".toByteArray()); return
        }
        val s = senha(c)
        val ok = q["s"] == s || cookie.split(';').any { it.trim() == "s=$s" }
        if (!ok) {
            if (caminho.startsWith("/api")) { enviar(out, 401, "application/json", "{\"erro\":\"senha\"}".toByteArray()); return }
            enviar(out, 200, "text/html; charset=utf-8", LOGIN.toByteArray()); return
        }
        when (caminho) {
            "/" -> enviar(out, 200, "text/html; charset=utf-8", PAGINA.toByteArray(), "s=$s")
            "/api/status" -> enviar(out, 200, "application/json; charset=utf-8", status(c).toByteArray())
            "/api/play" -> enviar(out, 200, "text/plain; charset=utf-8", play(c, q["bot"] ?: Updater.botAtual(c), q["ja"] == "1").toByteArray())
            "/api/parar" -> { naMain { BotService.instance?.pararBot() }; Log.i("Painel: bot parado pelo computador"); enviar(out, 200, "text/plain; charset=utf-8", "Bot parado".toByteArray()) }
            "/api/atualizar" -> {
                val id = q["bot"] ?: Updater.botAtual(c)
                val r = try { Updater.atualizarBot(c, id) } catch (e: Exception) { "Erro: ${e.message}" }
                enviar(out, 200, "text/plain; charset=utf-8", r.toByteArray())
            }
            "/api/toque" -> {
                // toque manual vindo do painel (fx, fy = posição de 0 a 1 na imagem da tela)
                val fx = q["fx"]?.toDoubleOrNull(); val fy = q["fy"]?.toDoubleOrNull()
                val acc = TapService.instance
                val r = if (fx == null || fy == null) "posição inválida" else if (acc == null) "Acessibilidade do Bot desligada" else {
                    val dm = android.util.DisplayMetrics()
                    @Suppress("DEPRECATION") (c.getSystemService(Context.WINDOW_SERVICE) as android.view.WindowManager).defaultDisplay.getRealMetrics(dm)
                    acc.tap((fx * dm.widthPixels).toFloat(), (fy * dm.heightPixels).toFloat()); "Toquei"
                }
                enviar(out, 200, "text/plain; charset=utf-8", r.toByteArray())
            }
            "/api/tecla" -> {
                val acc = TapService.instance
                val ok = when (q["k"]) { "voltar" -> acc?.voltar() == true; "inicio" -> acc?.inicio() == true; else -> false }
                enviar(out, 200, "text/plain; charset=utf-8", (if (ok) "OK" else "Não deu").toByteArray())
            }
            "/api/responder" -> {
                val id = q["id"] ?: ""
                if (pergunta?.contains("\"id\":\"$id\"") == true) { resposta = Pair(id, corpo.trim()); Log.i("Painel: resposta \"" + corpo.trim() + "\"") }
                enviar(out, 200, "text/plain; charset=utf-8", "ok".toByteArray())
            }
            "/api/codigos" -> {
                if (metodo == "POST") { codigos = corpo; Log.i("Painel: códigos de recuperação recebidos") }
                enviar(out, 200, "text/plain; charset=utf-8", codigos.toByteArray())
            }
            "/api/imagem" -> {
                // imagem anexada no painel: lê o texto (OCR no aparelho) e devolve; a página põe no campo dos códigos
                val txt = lerImagem(bruto)
                if (txt == null) enviar(out, 400, "text/plain; charset=utf-8", "Não consegui ler a imagem".toByteArray())
                else { Log.i("Painel: li a imagem (" + Regex("\\d").findAll(txt).count() + " dígitos)"); enviar(out, 200, "text/plain; charset=utf-8", txt.toByteArray()) }
            }
            "/api/historico" -> {
                val f = java.io.File(c.filesDir, "historico_boom.txt")
                val t = if (f.exists()) f.readLines().takeLast(300).joinToString("\n") else "(vazio)"
                enviar(out, 200, "text/plain; charset=utf-8", t.toByteArray())
            }
            "/api/tela.jpg" -> {
                val jpg = tela()
                if (jpg == null) enviar(out, 503, "text/plain; charset=utf-8", "sem captura (dê Play uma vez no aparelho)".toByteArray())
                else enviar(out, 200, "image/jpeg", jpg)
            }
            else -> enviar(out, 404, "text/plain", "não achei".toByteArray())
        }
    }

    private fun naMain(f: () -> Unit) { main.post { try { f() } catch (e: Exception) { Log.i("Painel: erro $e") } } }

    private fun play(c: Context, id: String, ja: Boolean): String {
        val svc = BotService.instance ?: return "O app não está pronto: abra o Bot no aparelho e dê Play uma vez"
        if (!svc.temCaptura()) return "Falta liberar a captura de tela: dê Play uma vez no próprio aparelho"
        if (!Updater.temBot(c, id)) return "Baixe o bot ${Updater.bot(id).nome} primeiro (botão Atualizar)"
        naMain {
            val trocou = Updater.botAtual(c) != id
            Updater.escolher(c, id)
            if (trocou && svc.runtime?.ativo == true) svc.pararBot()
            BotService.autoIniciar = ja
            svc.iniciarBot()
        }
        Log.i("Painel: Play em ${Updater.bot(id).nome}" + if (ja) " (iniciar já)" else " (só o menu)")
        return "OK: " + Updater.bot(id).nome + if (ja) " iniciando" else " aberto (só o menu)"
    }

    private fun esc(t: String) = t.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "").replace("\t", " ")

    private fun status(c: Context): String {
        val svc = BotService.instance
        val sb = StringBuilder("{")
        sb.append("\"aparelho\":\"").append(esc(nome(c) + " (" + Build.MODEL + ")")).append("\",")
        sb.append("\"outros\":[")
        listaOutros().forEachIndexed { i, o ->
            if (i > 0) sb.append(",")
            sb.append("{\"nome\":\"").append(esc(o.nome)).append("\",\"url\":\"").append(esc(o.url)).append("\",\"rodando\":").append(o.rodando).append("}")
        }
        sb.append("],")
        sb.append("\"atual\":\"").append(esc(Updater.botAtual(c))).append("\",")
        sb.append("\"aberto\":").append(svc?.runtime?.ativo == true).append(",")
        sb.append("\"rodando\":").append(BotService.loopRodando).append(",")
        sb.append("\"captura\":").append(svc?.temCaptura() == true).append(",")
        sb.append("\"bots\":[")
        Updater.BOTS.forEachIndexed { i, b ->
            if (i > 0) sb.append(",")
            sb.append("{\"id\":\"").append(b.id).append("\",\"nome\":\"").append(esc(b.nome)).append("\",\"versao\":\"")
              .append(esc(try { Updater.versaoDe(c, b.id) } catch (_: Exception) { "?" })).append("\",\"tem\":").append(Updater.temBot(c, b.id)).append("}")
        }
        sb.append("],\"pergunta\":").append(pergunta ?: "null")
        sb.append(",\"progresso\":").append(progresso ?: "null")
        sb.append(",\"log\":\"").append(esc(Log.text().lines().takeLast(80).joinToString("\n"))).append("\"}")
        return sb.toString()
    }

    private fun tela(): ByteArray? {
        val svc = BotService.instance ?: return null
        if (!svc.temCaptura()) return null
        var m: Mat? = null
        try {
            m = svc.capturar()
            val w = 960.0; val h = m.rows() * w / m.cols()
            val p = Mat(); Imgproc.resize(m, p, Size(w, h), 0.0, 0.0, Imgproc.INTER_AREA)
            val bmp = Bitmap.createBitmap(p.cols(), p.rows(), Bitmap.Config.ARGB_8888)
            Utils.matToBitmap(p, bmp); p.release()
            val bo = ByteArrayOutputStream(); bmp.compress(Bitmap.CompressFormat.JPEG, 70, bo); bmp.recycle()
            return bo.toByteArray()
        } catch (_: Exception) { return null } finally { m?.release() }
    }

    private val leitor by lazy { com.google.mlkit.vision.text.TextRecognition.getClient(com.google.mlkit.vision.text.latin.TextRecognizerOptions.DEFAULT_OPTIONS) }
    private fun lerImagem(b: ByteArray): String? {
        if (b.isEmpty()) return null
        return try {
            val bmp = android.graphics.BitmapFactory.decodeByteArray(b, 0, b.size) ?: return null
            val res = com.google.android.gms.tasks.Tasks.await(leitor.process(com.google.mlkit.vision.common.InputImage.fromBitmap(bmp, 0)))
            bmp.recycle()
            res.textBlocks.flatMap { it.lines }.joinToString("\n") { it.text }
        } catch (e: Exception) { Log.i("Painel: erro lendo imagem ($e)"); null }
    }

    private fun dec(t: String) = try { URLDecoder.decode(t, "UTF-8") } catch (_: Exception) { t }

    private fun lerLinha(inp: BufferedInputStream): String? {
        val b = ByteArrayOutputStream()
        while (true) {
            val x = inp.read()
            if (x < 0) return if (b.size() == 0) null else b.toString("UTF-8")
            if (x == '\n'.code) break
            if (x != '\r'.code) b.write(x)
            if (b.size() > 8000) break
        }
        return b.toString("UTF-8")
    }

    private fun enviar(out: OutputStream, cod: Int, tipo: String, dados: ByteArray, cookie: String? = null) {
        val txt = when (cod) { 200 -> "OK"; 401 -> "Unauthorized"; 404 -> "Not Found"; else -> "Error" }
        val cab = StringBuilder("HTTP/1.1 $cod $txt\r\nContent-Type: $tipo\r\nContent-Length: ${dados.size}\r\nCache-Control: no-store\r\nConnection: close\r\n")
        if (cookie != null) cab.append("Set-Cookie: $cookie; Path=/; Max-Age=31536000\r\n")
        cab.append("\r\n")
        out.write(cab.toString().toByteArray()); out.write(dados); out.flush()
    }

    private const val LOGIN = """<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bot · entrar</title>
<style>body{font-family:system-ui,sans-serif;background:#12181c;color:#eee;display:flex;align-items:center;justify-content:center;height:100vh;margin:0}
form{background:#1d262c;padding:28px;border-radius:14px;text-align:center}input{font-size:22px;padding:10px;width:150px;text-align:center;border-radius:8px;border:0}
button{display:block;margin:14px auto 0;font-size:17px;padding:10px 26px;border:0;border-radius:8px;background:#2e7d32;color:#fff}</style></head>
<body><form action="/" method="get"><h2>Bot</h2><p>Senha que aparece no app do aparelho</p><input name="s" inputmode="numeric" autofocus><button>Entrar</button></form></body></html>"""

    private const val PAGINA = """<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bot · painel</title>
<style>
body{font-family:system-ui,sans-serif;background:#12181c;color:#eee;margin:0;padding:18px}
h1{color:#f2c14e;margin:0 0 4px}small{color:#90a4ae}
.grid{display:grid;grid-template-columns:minmax(300px,420px) 1fr;gap:18px;margin-top:14px}
.card{background:#1d262c;border-radius:12px;padding:14px}
.bot{border-bottom:1px solid #2c3840;padding:10px 0}.bot:last-child{border:0}
.bot b{font-size:16px}.bot .v{color:#90a4ae;font-size:13px}
button{font-size:14px;padding:8px 12px;margin:6px 6px 0 0;border:0;border-radius:8px;color:#fff;background:#37474f;cursor:pointer}
.g{background:#2e7d32}.r{background:#c62828}.y{background:#8d6e00}
#st{font-size:15px;margin-top:6px}#msg{color:#f2c14e;min-height:20px;margin-top:8px}
pre{background:#0c1114;border-radius:8px;padding:10px;height:340px;overflow:auto;font-size:12px;white-space:pre-wrap;margin:0}
img{width:100%;border-radius:8px;background:#000;min-height:120px}
textarea{width:100%;box-sizing:border-box;height:70px;border-radius:8px;border:0;padding:8px;font-size:14px}
@media(max-width:800px){.grid{grid-template-columns:1fr}}
</style></head><body>
<h1>Bot</h1><small id="ap">…</small> <span id="outros"></span>
<div id="st">…</div>
<div class="grid">
 <div>
  <div class="card" id="cardperg" style="display:none;margin-bottom:14px;border:2px solid #f2c14e"><b>❓ O bot está perguntando</b><div id="perg"></div></div>
  <div class="card"><b>Bots</b><div id="bots"></div>
   <button class="r" onclick="cmd('/api/parar')">■ Parar o bot</button>
   <div id="msg"></div></div>
  <div class="card" id="cardprog" style="display:none;margin-top:14px"><b>Progresso do suporte</b>
   <div style="background:#0c1114;border-radius:8px;height:14px;margin:8px 0;overflow:hidden"><div id="barra" style="background:#43a047;height:100%;width:0%"></div></div>
   <div id="etapas"></div></div>
  <div class="card" id="cardcod" style="margin-top:14px;display:none"><b>Códigos (Suporte Boom Beach)</b><br><small>Cole os 3 códigos de recuperação juntos (pode vir com o texto em cima) ou anexe o print; o bot separa: 1ª linha = 1º código.</small>
   <textarea id="cod" placeholder="Cole aqui os 3 códigos (ou anexe a imagem)" oninput="mostrarCod()"></textarea>
   <div id="codrec" style="margin:6px 0;font-family:monospace"></div>
   <button onclick="enviarCod()">Enviar códigos</button>
   <label style="display:inline-block;margin-top:6px"><input type="file" id="img" accept="image/*" style="display:none" onchange="anexar(this)"><span style="background:#37474f;padding:8px 12px;border-radius:8px;cursor:pointer;display:inline-block">📎 Anexar imagem</span></label></div>
 </div>
 <div>
  <div class="card"><b>Tela do aparelho</b> <button onclick="verTela()">Atualizar</button> <label><input type="checkbox" id="auto"> ao vivo</label>
   <label style="margin-left:8px"><input type="checkbox" id="ctrl" onchange="verTela()"> controlar (tocar na imagem toca no aparelho)</label>
   <div id="teclas" style="display:none;margin:6px 0"><button onclick="cmd('/api/tecla?k=voltar')">◀ Voltar</button><button onclick="cmd('/api/tecla?k=inicio')">⌂ Início</button> <small>Dica: pare o bot antes de mexer, senão ele continua tocando junto.</small></div>
   <img id="tela" alt="" onclick="tocarTela(event)"></div>
  <div class="card" id="cardhist" style="margin-top:14px;display:none"><b>Histórico do suporte</b><pre id="hist" style="height:200px"></pre></div>
  <div class="card" style="margin-top:14px"><b>Registro</b><pre id="log"></pre></div>
 </div>
</div>
<script>
function msg(t){document.getElementById('msg').textContent=t}
async function cmd(u){try{const r=await fetch(u);msg(await r.text());setTimeout(atual,800)}catch(e){msg('Sem conexão com o aparelho')}}
// Separa os códigos de recuperação (3 grupos de 4 letras/números). Dá preferência aos que têm número.
function separarCodigos(t){t=String(t||'').toUpperCase();const todos=[];
 const re=/(?:^|[^A-Z0-9])([A-Z0-9]{4})[ \t\-]+([A-Z0-9]{4})[ \t\-]+([A-Z0-9]{4})(?![A-Z0-9])|(?:^|[^A-Z0-9])([A-Z0-9]{12})(?![A-Z0-9])/g;let m;
 while((m=re.exec(t))){const c=m[1]?m[1]+m[2]+m[3]:m[4];todos.push(c.slice(0,4)+' '+c.slice(4,8)+' '+c.slice(8))}
 const comNum=todos.filter(c=>/[0-9]/.test(c));return comNum.length>=3?comNum:todos}
function mostrarCod(){const c=separarCodigos(document.getElementById('cod').value);const D=document.getElementById('codrec');
 if(!document.getElementById('cod').value.trim()){D.innerHTML='';return c}
 D.innerHTML=c.map((x,i)=>(i+1)+'º: <b>'+x+'</b>').join('<br>')+(c.length==3?'':'<br><span style="color:#ff8a65">Achei '+c.length+' código(s); precisam ser 3.</span>');return c}
async function enviarCod(){const c=mostrarCod();if(c.length!=3&&!confirm('Achei '+c.length+' código(s), não 3. Enviar mesmo assim?'))return;const t=document.getElementById('cod').value;const r=await fetch('/api/codigos',{method:'POST',body:t});msg('Códigos enviados');}
async function anexar(el){const f=el.files[0];if(!f)return;msg('Lendo a imagem…');
 try{const r=await fetch('/api/imagem',{method:'POST',body:f});const t=await r.text();
  if(r.ok){document.getElementById('cod').value=t;mostrarCod();msg('Texto lido da imagem: confira os códigos e toque em Enviar códigos')}else msg(t)}catch(e){msg('Erro ao enviar a imagem')}
 el.value=''}
let pergId='';
function mostrarPergunta(p){const C=document.getElementById('cardperg');
 if(!p){C.style.display='none';pergId='';return}
 C.style.display='block';if(p.id==pergId)return;pergId=p.id;
 let h='<p style="font-size:16px;white-space:pre-wrap">'+p.texto.replace(/</g,'&lt;')+'</p>';
 if(p.tipo=='texto')h+='<input id="resp" style="width:70%;padding:8px;border-radius:8px;border:0;font-size:15px"> <button class="g" onclick="responder(document.getElementById(\'resp\').value)">Enviar</button>';
 else for(const o of p.opcoes)h+='<button class="g" onclick="responder(this.dataset.o)" data-o="'+o.replace(/"/g,'&quot;')+'">'+o.replace(/</g,'&lt;')+'</button>';
 document.getElementById('perg').innerHTML=h}
async function responder(r){if(!r)return;await fetch('/api/responder?id='+pergId,{method:'POST',body:r});msg('Resposta enviada: '+r);document.getElementById('cardperg').style.display='none'}
async function tocarTela(e){if(!document.getElementById('ctrl').checked)return;const r=e.target.getBoundingClientRect();
 const fx=((e.clientX-r.left)/r.width).toFixed(4),fy=((e.clientY-r.top)/r.height).toFixed(4);
 try{msg(await (await fetch('/api/toque?fx='+fx+'&fy='+fy)).text())}catch(x){msg('Sem conexão')}setTimeout(verTela,700)}
// copiar: no endereço http da rede o navigator.clipboard não existe, então usa o jeito antigo
function copiar(t){try{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();document.execCommand('copy');x.remove();msg('Copiado: '+t)}catch(e){msg('Não deu para copiar: '+t)}}
let progAnt='';
function mostrarProgresso(p){const C=document.getElementById('cardprog');
 if(!p||!p.length){C.style.display='none';progAnt='';return}
 C.style.display='block';const js=JSON.stringify(p);if(js==progAnt)return;progAnt=js;
 const ic={pendente:'⬜',fazendo:'⏳',feito:'✅',pulado:'⏭️',erro:'❌'};
 let feitos=0,total=0,h='';
 for(const e of p){if(e.estado!='pulado'){total++;if(e.estado=='feito')feitos++}
  const cor=e.estado=='fazendo'?'#f2c14e':(e.estado=='pendente'||e.estado=='pulado'?'#90a4ae':'#e0e0e0');
  h+='<div style="padding:4px 0;color:'+cor+(e.estado=='fazendo'?';font-weight:bold':'')+'">'+(ic[e.estado]||'⬜')+' '+e.nome.replace(/</g,'&lt;');
  if(e.info)h+=' — <span style="color:#81d4fa">'+String(e.info).replace(/</g,'&lt;')+'</span>';
  if(e.info&&e.copiar)h+=' <button style="padding:3px 8px" onclick="copiar(this.dataset.t)" data-t="'+String(e.info).replace(/"/g,'&quot;')+'">📋 Copiar</button>';
  h+='</div>'}
 document.getElementById('barra').style.width=(total?Math.round(feitos*100/total):0)+'%';
 document.getElementById('etapas').innerHTML='<small>'+feitos+' de '+total+' etapas</small>'+h}
function verTela(){document.getElementById('teclas').style.display=document.getElementById('ctrl').checked?'block':'none';document.getElementById('tela').src='/api/tela.jpg?t='+Date.now()}
async function atual(){
 try{const r=await fetch('/api/status');if(r.status==401){location.href='/';return}const d=await r.json();
  document.getElementById('ap').textContent=d.aparelho;
  document.getElementById('outros').innerHTML=d.outros.length?' · outros: '+d.outros.map(o=>'<a style="color:#81d4fa" href="'+o.url+'/">'+o.nome+'</a>').join(' · '):'';
  document.getElementById('st').innerHTML=(d.rodando?'🟢 Rodando':(d.aberto?'🔴 Aberto, parado':'⚪ Fechado'))+' · bot: <b>'+d.atual+'</b>'+(d.captura?'':' · <span style="color:#ff8a65">falta liberar a captura no aparelho</span>');
  let h='';for(const b of d.bots){h+='<div class="bot"><b>'+b.nome+'</b> <span class="v">'+(b.tem?b.versao:'não baixado')+'</span><br>'+
   '<button class="g" onclick="cmd(\'/api/play?bot='+b.id+'&ja=1\')">▶ Iniciar já</button>'+
   '<button onclick="cmd(\'/api/play?bot='+b.id+'&ja=0\')">Só o menu</button>'+
   '<button class="y" onclick="msg(\'Atualizando…\');cmd(\'/api/atualizar?bot='+b.id+'\')">⬇ Atualizar</button></div>'}
  document.getElementById('bots').innerHTML=h;
  mostrarPergunta(d.pergunta);
  mostrarProgresso(d.atual=='boom'?d.progresso:null);
  // os códigos só aparecem quando o bot escolhido é o do Suporte Boom Beach
  document.getElementById('cardcod').style.display=(d.atual=='boom')?'block':'none';
  document.getElementById('cardhist').style.display=(d.atual=='boom')?'block':'none';
  if(d.atual=='boom'){try{const H=document.getElementById('hist'),f2=H.scrollTop+H.clientHeight>=H.scrollHeight-20;H.textContent=await (await fetch('/api/historico')).text();if(f2)H.scrollTop=H.scrollHeight}catch(e){}}
  const L=document.getElementById('log'),fim=L.scrollTop+L.clientHeight>=L.scrollHeight-20;L.textContent=d.log;if(fim)L.scrollTop=L.scrollHeight;
 }catch(e){document.getElementById('st').textContent='Sem conexão com o aparelho'}
}
atual();setInterval(atual,2500);setInterval(()=>{if(document.getElementById('auto').checked)verTela()},3000);verTela();
</script></body></html>"""
}
