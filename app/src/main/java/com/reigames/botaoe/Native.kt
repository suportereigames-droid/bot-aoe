package com.reigames.botaoe

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.*
import android.provider.Settings
import android.util.Base64
import android.widget.Toast
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import org.json.JSONArray
import org.json.JSONObject
import org.mozilla.javascript.Function
import org.opencv.android.Utils
import org.opencv.core.*
import org.opencv.imgcodecs.Imgcodecs
import org.opencv.imgproc.Imgproc
import java.io.File
import java.util.concurrent.CopyOnWriteArrayList

/** Imagem (OpenCV, RGBA). O script chama getWidth()/getHeight()/recycle(). */
class Img(var mat: Mat) {
    fun getWidth(): Int = mat.cols()
    fun getHeight(): Int = mat.rows()
    // Cópia em RGB guardada: converte UMA vez (antes convertia a cada busca de imagem, o que deixava tudo lento)
    private var rgbCache: Mat? = null
    fun rgbMat(): Mat {
        val c = rgbCache
        if (c != null) return c
        val o = Mat()
        if (mat.channels() == 4) Imgproc.cvtColor(mat, o, Imgproc.COLOR_RGBA2RGB) else mat.copyTo(o)
        rgbCache = o
        return o
    }
    fun recycle() { rgbCache?.release(); rgbCache = null; mat.release() }
}

/** Funções que o prelude.js expõe ao script com nomes do AutoX. */
class Native(private val rt: Runtime) {
    private val c: Context get() = rt.svc
    private val janelas = CopyOnWriteArrayList<XmlUi.Janela>()
    private var wake: PowerManager.WakeLock? = null
    private val ocrEngine by lazy { TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS) }

    // ---------- básico ----------
    fun log(s: String) = Log.i(s)
    fun toast(s: String) { rt.main.post { Toast.makeText(c, s, Toast.LENGTH_SHORT).show() } }
    fun sleep(ms: Double) {
        val fim = System.currentTimeMillis() + ms.toLong()
        while (true) {
            if (!rt.ativo) throw ParadoException()
            val falta = fim - System.currentTimeMillis()
            if (falta <= 0) return
            try { Thread.sleep(minOf(falta, 500)) } catch (e: InterruptedException) { throw ParadoException() }
        }
    }
    fun exit() { Thread { rt.stop() }.start(); throw ParadoException() }
    fun onExit(fn: Function) { rt.exitFns.add(fn) }

    // ---------- tela e toques ----------
    fun hasCapture(): Boolean = rt.svc.temCaptura()
    fun capture(): Img = Img(rt.svc.capturar())
    private fun acc(): TapService = TapService.instance ?: throw IllegalStateException("a Acessibilidade do Bot está desligada")
    fun tap(x: Double, y: Double) { acc().tap(x.toFloat(), y.toFloat()) }
    // pontos como texto "x1,y1,x2,y2,..." (mais seguro para passar do JavaScript)
    fun arrastar(pts: String, hold: Double, ms: Double): Boolean {
        val v = pts.split(",").mapNotNull { it.trim().toFloatOrNull() }.toFloatArray()
        return acc().arrastar(v, hold.toLong(), ms.toLong())
    }
    fun pegar(x: Double, y: Double, hold: Double): Boolean = acc().pegar(x.toFloat(), y.toFloat(), hold.toLong())
    fun moverPara(x: Double, y: Double, ms: Double): Boolean = acc().moverPara(x.toFloat(), y.toFloat(), ms.toLong())
    fun soltar(): Boolean = acc().soltar()
    fun escrever(t: String): Boolean = acc().escrever(t)
    /** Escreve sem apertar Enter depois (ex.: caixinhas do código, que enviariam o formulário pela metade). */
    fun escreverSemEnter(t: String): Boolean = acc().escrever(t, false)
    fun apagarCampo(n: Int): Boolean = acc().apagar(n)
    fun voltar(): Boolean = acc().voltar()
    /** Códigos colados no painel do computador (para o bot do suporte). */
    fun codigosPainel(): String = Painel.codigos
    fun swipe(x1: Double, y1: Double, x2: Double, y2: Double, ms: Double) { acc().swipe(x1.toFloat(), y1.toFloat(), x2.toFloat(), y2.toFloat(), ms.toLong()) }
    fun accOn(): Boolean = TapService.instance != null
    fun marcarRodando(b: Boolean) { BotService.loopRodando = b; telaLigada(b); if (b) desbloquear() }

    /** Tira a tela de bloqueio de "deslizar" (sem senha). Com senha, não há como: só avisa. */
    fun desbloquear() {
        try {
            val km = c.getSystemService(Context.KEYGUARD_SERVICE) as android.app.KeyguardManager
            if (!km.isKeyguardLocked) return
            if (km.isDeviceSecure) { Log.i("A tela está bloqueada com senha/PIN; não dá para desbloquear sozinho"); return }
            val acc = TapService.instance ?: return
            val dm = android.util.DisplayMetrics()
            @Suppress("DEPRECATION") (c.getSystemService(Context.WINDOW_SERVICE) as android.view.WindowManager).defaultDisplay.getRealMetrics(dm)
            val x = dm.widthPixels / 2f
            // desliza de baixo para cima para abrir
            acc.swipe(x, dm.heightPixels * 0.85f, x, dm.heightPixels * 0.2f, 350)
            Thread.sleep(600)
            if ((c.getSystemService(Context.KEYGUARD_SERVICE) as android.app.KeyguardManager).isKeyguardLocked)
                acc.swipe(x, dm.heightPixels * 0.9f, x, dm.heightPixels * 0.1f, 400)
            Log.i("Tela de bloqueio: deslizei para abrir")
        } catch (e: Exception) { Log.i("Não consegui tirar a tela de bloqueio: $e") }
    }

    /** Enquanto o bot roda: liga a tela do celular se estiver apagada (ex.: usando o DeX) e não deixa apagar.
     *  (Se o celular tiver senha/bloqueio, o Android mostra a tela de bloqueio: aí precisa desbloquear.) */
    @Suppress("DEPRECATION")
    fun telaLigada(on: Boolean) {
        try {
            if (on) {
                if (BotService.trava?.isHeld == true) return
                val pm = c.getSystemService(Context.POWER_SERVICE) as android.os.PowerManager
                val w = pm.newWakeLock(android.os.PowerManager.SCREEN_BRIGHT_WAKE_LOCK or
                        android.os.PowerManager.ACQUIRE_CAUSES_WAKEUP or android.os.PowerManager.ON_AFTER_RELEASE, "botaoe:tela")
                w.acquire(6 * 60 * 60 * 1000L)
                BotService.trava = w
            } else {
                BotService.trava?.let { if (it.isHeld) it.release() }
                BotService.trava = null
            }
        } catch (e: Exception) { Log.i("Não consegui manter a tela ligada: $e") }
    }
    /** Apps que aparecem na tela de apps: "nome|pacote|atividade" (para achar o Clone App / o Boom Beach clonado). */
    fun apps(): Array<String> {
        val pm = c.packageManager
        val i = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        return pm.queryIntentActivities(i, 0).map {
            it.loadLabel(pm).toString().replace("|", "/") + "|" + it.activityInfo.packageName + "|" + it.activityInfo.name
        }.distinct().toTypedArray()
    }
    /** Histórico que fica guardado (não some quando fecha o bot); o painel mostra. */
    fun historico(s: String) {
        val l = java.text.SimpleDateFormat("dd/MM HH:mm:ss", java.util.Locale.US).format(java.util.Date()) + "  " + s
        try { File(c.filesDir, "historico_boom.txt").appendText(l + "\n") } catch (_: Exception) {}
        Log.i(s)
    }
    // ---------- perguntas no painel ----------
    fun perguntaAbrir(texto: String, opcoesJson: String, tipo: String): String {
        val id = System.currentTimeMillis().toString()
        Painel.resposta = null
        Painel.pergunta = JSONObject().put("id", id).put("texto", texto).put("opcoes", JSONArray(opcoesJson)).put("tipo", tipo).toString()
        Log.i("❓ $texto  (responda no painel)")
        return id
    }
    fun perguntaResposta(id: String): String? { val r = Painel.resposta; return if (r != null && r.first == id) { Painel.pergunta = null; Painel.resposta = null; r.second } else null }
    fun progresso(json: String) { Painel.progresso = json }
    fun perguntaFechar() { Painel.pergunta = null }
    /** Abre o app no outro usuário (ex.: o "Segundo app" / dual app da Xiaomi). Devolve "ok ..." ou "nao ..." com o que achou. */
    fun abrirClonado(p: String): String {
        val la = c.getSystemService(Context.LAUNCHER_APPS_SERVICE) as android.content.pm.LauncherApps
        val eu = android.os.Process.myUserHandle()
        val info = StringBuilder()
        try {
            val perfis = la.profiles
            info.append("perfis: ${perfis.size}")
            for (u in perfis) {
                if (u == eu) continue
                val acts = try { la.getActivityList(p, u) } catch (e: Exception) { emptyList() }
                info.append("; $u tem ${acts.size}")
                if (acts.isNotEmpty()) { la.startMainActivity(acts[0].componentName, u, null, null); return "ok $info" }
            }
        } catch (e: Exception) { info.append(" erro $e") }
        return "nao $info"
    }
    /** Abre o Clone App no perfil certo, SEM a janela "Selecionar app" (que não aparece na captura).
     *  n==1 = perfil principal (Clone 1); n==2 = o segundo espaço / app duplo (Clone 2). */
    fun abrirCloneApp(p: String, n: Int): String {
        val la = c.getSystemService(Context.LAUNCHER_APPS_SERVICE) as android.content.pm.LauncherApps
        val eu = android.os.Process.myUserHandle()
        val info = StringBuilder()
        try {
            val perfis = la.profiles
            info.append("perfis: ${perfis.size}")
            // perfil principal primeiro, depois os outros (ordem estável)
            val ordem = ArrayList<android.os.UserHandle>()
            ordem.add(eu); for (u in perfis) if (u != eu) ordem.add(u)
            val idx = if (n <= 1) 0 else 1
            if (idx >= ordem.size) return "nao (só tem ${ordem.size} perfil) $info"
            val u = ordem[idx]
            val acts = try { la.getActivityList(p, u) } catch (e: Exception) { emptyList() }
            info.append("; perfil $idx tem ${acts.size} ativ.")
            if (acts.isNotEmpty()) { la.startMainActivity(acts[0].componentName, u, null, null); return "ok $info" }
            return "nao $info"
        } catch (e: Exception) { return "nao (erro $e) $info" }
    }
    fun inicio(): Boolean = acc().inicio()
    fun autoIniciar(): Boolean { val a = BotService.autoIniciar; BotService.autoIniciar = false; return a }
    fun agendado(): Boolean { val a = BotService.agendado; BotService.agendado = false; return a }
    fun voltarBot() { rt.svc.voltarBotAnterior() }
    fun pkg(): String = TapService.instance?.pacoteAtivo() ?: TapService.lastPackage
    private fun dm() = android.util.DisplayMetrics().also {
        @Suppress("DEPRECATION") (c.getSystemService(Context.WINDOW_SERVICE) as android.view.WindowManager).defaultDisplay.getRealMetrics(it)
    }
    fun devW(): Int = dm().widthPixels
    fun devH(): Int = dm().heightPixels
    fun vibrate(ms: Double) {
        val v = c.getSystemService(Vibrator::class.java)
        v?.vibrate(VibrationEffect.createOneShot(ms.toLong(), VibrationEffect.DEFAULT_AMPLITUDE))
    }
    @Suppress("DEPRECATION")
    fun keepOn(on: Boolean) {
        try {
            if (on && wake == null) {
                wake = (c.getSystemService(Context.POWER_SERVICE) as PowerManager)
                    .newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK or PowerManager.ACQUIRE_CAUSES_WAKEUP, "botaoe:tela")
                wake?.acquire()
            } else if (!on) { wake?.let { if (it.isHeld) it.release() }; wake = null }
        } catch (_: Exception) {}
    }

    // ---------- imagens ----------
    fun imgFromB64(b64: String): Img {
        val bytes = Base64.decode(b64, Base64.DEFAULT)
        val bgr = Imgcodecs.imdecode(MatOfByte(*bytes), Imgcodecs.IMREAD_COLOR)
        val rgba = Mat(); Imgproc.cvtColor(bgr, rgba, Imgproc.COLOR_BGR2RGBA); bgr.release()
        return Img(rgba)
    }
    private fun rgb(m: Mat): Mat { val o = Mat(); Imgproc.cvtColor(m, o, Imgproc.COLOR_RGBA2RGB); return o }
    private fun regiao(img: Img, x: Double, y: Double, w: Double, h: Double): Rect {
        val W = img.getWidth(); val H = img.getHeight()
        if (w < 0 || h < 0) return Rect(0, 0, W, H)
        val x0 = x.toInt().coerceIn(0, W - 1); val y0 = y.toInt().coerceIn(0, H - 1)
        val x1 = (x + w).toInt().coerceIn(x0 + 1, W); val y1 = (y + h).toInt().coerceIn(y0 + 1, H)
        return Rect(x0, y0, x1 - x0, y1 - y0)
    }
    /** Melhor posição do template: [x, y, nota] relativo à imagem inteira, ou null. */
    private fun melhor(img: Img, tpl: Img, x: Double, y: Double, w: Double, h: Double): DoubleArray? {
        val r = regiao(img, x, y, w, h)
        if (r.width < tpl.getWidth() || r.height < tpl.getHeight()) return null
        val sub = img.rgbMat().submat(r); val t = tpl.rgbMat()
        val res = Mat()
        Imgproc.matchTemplate(sub, t, res, Imgproc.TM_CCOEFF_NORMED)
        val mm = Core.minMaxLoc(res)
        sub.release(); res.release()
        return doubleArrayOf(mm.maxLoc.x + r.x, mm.maxLoc.y + r.y, mm.maxVal)
    }
    /** Seta amarela do tutorial pelo FORMATO (rápido, feito aqui no app em vez do script).
     *  Devolve a ponta da seta [x, y] nas coordenadas de img, ou null. */
    fun setaAmarela(img: Img): DoubleArray? {
        val W = 390; val H = 180
        val small = Mat(); Imgproc.resize(img.mat, small, Size(W.toDouble(), H.toDouble()), 0.0, 0.0, Imgproc.INTER_AREA)
        val ch = small.channels()
        val buf = ByteArray(W * H * ch); small.get(0, 0, buf); small.release()
        val mb = ByteArray(W * H)
        for (i in 0 until W * H) {
            val r = buf[i * ch].toInt() and 255; val g = buf[i * ch + 1].toInt() and 255; val b = buf[i * ch + 2].toInt() and 255
            if (r > 180 && g > 0.78 * r && b < 0.72 * r) mb[i] = 1
        }
        val mask = Mat(H, W, CvType.CV_8UC1); mask.put(0, 0, mb)
        val lab = Mat(); val st = Mat(); val cen = Mat()
        val n = Imgproc.connectedComponentsWithStats(mask, lab, st, cen, 8, CvType.CV_32S)
        val la = IntArray(W * H); lab.get(0, 0, la)
        var res: DoubleArray? = null
        for (i in 1 until n) {
            val x = st.get(i, 0)[0].toInt(); val y = st.get(i, 1)[0].toInt()
            val w = st.get(i, 2)[0].toInt(); val h = st.get(i, 3)[0].toInt(); val area = st.get(i, 4)[0]
            if (w < 12 || w > 22 || h < 19 || h > 38 || y < 20) continue
            val fill = area / (w * h); if (fill < 0.45 || fill > 0.6) continue
            val linhas = IntArray(h)
            for (yy in 0 until h) for (xx in x until x + w) if (la[(y + yy) * W + xx] == i) linhas[yy]++
            var mx = 0; var mxi = 0
            for (k in 0 until h) if (linhas[k] > mx) { mx = linhas[k]; mxi = k }
            if (mxi.toDouble() / h < 0.5 || mxi.toDouble() / h > 0.75 || linhas[h - 1] >= 0.2 * mx) continue
            res = doubleArrayOf((x + w / 2.0) * img.getWidth() / W, (y + h).toDouble() * img.getHeight() / H)
        }
        mask.release(); lab.release(); st.release(); cen.release()
        return res
    }
    fun findImage(img: Img, tpl: Img, thr: Double, x: Double, y: Double, w: Double, h: Double): DoubleArray? {
        val m = melhor(img, tpl, x, y, w, h) ?: return null
        return if (m[2] >= thr) doubleArrayOf(m[0], m[1]) else null
    }
    fun matchBest(img: Img, tpl: Img, x: Double, y: Double, w: Double, h: Double): Double = melhor(img, tpl, x, y, w, h)?.get(2) ?: 0.0
    fun resize(img: Img, w: Double, h: Double): Img {
        val o = Mat(); Imgproc.resize(img.mat, o, Size(w, h), 0.0, 0.0, Imgproc.INTER_AREA); return Img(o)
    }
    fun clip(img: Img, x: Double, y: Double, w: Double, h: Double): Img {
        val o = Mat(); img.mat.submat(regiao(img, x, y, w, h)).copyTo(o); return Img(o)
    }
    fun scale(img: Img, fx: Double, fy: Double): Img {
        val o = Mat(); Imgproc.resize(img.mat, o, Size(), fx, fy, Imgproc.INTER_CUBIC); return Img(o)
    }
    /** Cor ARGB do ponto (x, y). */
    fun pixel(img: Img, x: Double, y: Double): Int {
        val xi = x.toInt(); val yi = y.toInt()
        if (xi < 0 || yi < 0 || xi >= img.getWidth() || yi >= img.getHeight()) return 0
        val p = img.mat.get(yi, xi)
        return (255 shl 24) or (p[0].toInt() shl 16) or (p[1].toInt() shl 8) or p[2].toInt()
    }
    fun save(img: Img, path: String, quality: Double) {
        val f = arquivo(path); f.parentFile?.mkdirs()
        val bgr = Mat(); Imgproc.cvtColor(img.mat, bgr, Imgproc.COLOR_RGBA2BGR)
        Imgcodecs.imwrite(f.absolutePath, bgr, MatOfInt(Imgcodecs.IMWRITE_JPEG_QUALITY, quality.toInt()))
        bgr.release()
        // Avisa a galeria do Android: sem isso o print não aparece para escolher em outros apps
        try { MediaScannerConnection.scanFile(c, arrayOf(f.absolutePath), arrayOf("image/jpeg"), null) } catch (_: Exception) {}
    }

    // ---------- OCR (ML Kit, no aparelho) ----------
    /** JSON: [{text, l, t, r, b}] */
    fun ocr(img: Img): String {
        val bmp = Bitmap.createBitmap(img.getWidth(), img.getHeight(), Bitmap.Config.ARGB_8888)
        Utils.matToBitmap(img.mat, bmp)
        val arr = JSONArray()
        try {
            val res = Tasks.await(ocrEngine.process(InputImage.fromBitmap(bmp, 0)))
            for (b in res.textBlocks) for (l in b.lines) {
                val bb = l.boundingBox ?: continue
                arr.put(JSONObject().put("text", l.text).put("l", bb.left).put("t", bb.top).put("r", bb.right).put("b", bb.bottom))
            }
        } catch (e: Exception) { Log.i("OCR falhou: $e") }
        bmp.recycle()
        return arr.toString()
    }

    // ---------- sistema ----------
    fun startActivity(action: String, data: String) {
        val i = Intent(action).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        if (data.isNotEmpty()) i.data = Uri.parse(data)
        try { c.startActivity(i) } catch (e: Exception) { Log.i("Não abriu $action: $e") }
    }
    // Zera o volume de mídia (som do jogo) antes de abrir o jogo sozinho
    // Zera o volume de mídia (é por ele que o jogo toca)
    fun mudo() {
        val am = c.getSystemService(android.content.Context.AUDIO_SERVICE) as android.media.AudioManager
        try { am.setStreamVolume(android.media.AudioManager.STREAM_MUSIC, 0, 0) } catch (e: Exception) { Log.i("Não zerei o volume: $e") }
    }
    fun openAppSetting(p: String) = startActivity(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, "package:$p")
    fun launch(p: String) {
        val i = c.packageManager.getLaunchIntentForPackage(p)
        if (i == null) { Log.i("Não achei o app $p para abrir"); return }
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)   // só traz o jogo para frente (não reinicia se já estiver aberto)
        // Abre pelo serviço de acessibilidade quando der (o Android deixa ele abrir apps com o bot em segundo plano)
        val ctx: android.content.Context = TapService.instance ?: c
        // Com o DeX ligado, manda abrir na tela do CELULAR (é ela que o bot enxerga e toca)
        val naTelaDoCelular = try {
            android.app.ActivityOptions.makeBasic().setLaunchDisplayId(android.view.Display.DEFAULT_DISPLAY).toBundle()
        } catch (_: Exception) { null }
        try { ctx.startActivity(i, naTelaDoCelular) }
        catch (e: Exception) {
            try { ctx.startActivity(i) } catch (e2: Exception) { Log.i("Não consegui abrir o jogo: $e2") }
        }
    }

    // ---------- armazenamento ----------
    fun storeGet(nome: String, k: String): String? = c.getSharedPreferences("st_$nome", 0).getString(k, null)
    fun storePut(nome: String, k: String, json: String) { c.getSharedPreferences("st_$nome", 0).edit().putString(k, json).apply() }

    /** /sdcard/Download/... continua valendo se o app tiver acesso a arquivos; senão usa a pasta do app. */
    fun arquivo(path: String): File {
        val f = File(path)
        if (path.startsWith("/sdcard") || path.startsWith("/storage")) {
            val podeExterno = Build.VERSION.SDK_INT < 30 || Environment.isExternalStorageManager()
            if (!podeExterno) return File(c.getExternalFilesDir(null), path.substringAfter("Download/", f.name))
        }
        return f
    }
    fun ensureDir(p: String) { arquivo(p).let { (if (p.endsWith("/")) it else it.parentFile)?.mkdirs() } }
    fun append(p: String, s: String) { arquivo(p).apply { parentFile?.mkdirs(); appendText(s) } }
    fun listDir(p: String): Array<String> = arquivo(p).list() ?: arrayOf()
    fun remove(p: String): Boolean = arquivo(p).delete()
    fun exists(p: String): Boolean = arquivo(p).exists()
    fun read(p: String): String = arquivo(p).readText()
    fun write(p: String, s: String) { arquivo(p).apply { parentFile?.mkdirs(); writeText(s) } }

    // ---------- threads e tempo ----------
    fun thread(fn: Function): Thread = rt.novaThread(fn)
    fun timer(fn: Function, ms: Double, repetir: Boolean): Int = rt.timer(fn, ms.toLong(), repetir)
    fun clearTimer(id: Double) = rt.cancelarTimer(id.toInt())
    fun uiRun(fn: Function) = rt.naUi(fn)

    // ---------- janelas flutuantes ----------
    /** Contexto preso à tela do CELULAR (display 0). Com o Samsung DeX ligado, sem isso as janelas
     *  flutuantes podem ir parar no monitor do DeX em vez da tela do celular. */
    private fun ctxTelaCelular(): Context {
        return try {
            val dm = c.getSystemService(android.hardware.display.DisplayManager::class.java)
            val d = dm.getDisplay(android.view.Display.DEFAULT_DISPLAY) ?: return c
            val dc = c.createDisplayContext(d)
            if (Build.VERSION.SDK_INT >= 30) dc.createWindowContext(android.view.WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY, null) else dc
        } catch (e: Exception) { Log.i("Tela do celular: usando o padrão ($e)"); c }
    }

    fun winCreate(xml: String): XmlUi.Janela {
        var j: XmlUi.Janela? = null
        val latch = java.util.concurrent.CountDownLatch(1)
        rt.main.post { try { j = XmlUi.criar(ctxTelaCelular(), xml, rt) } catch (e: Exception) { Log.i("Erro no pop-up: $e") } finally { latch.countDown() } }
        latch.await()
        val jj = j ?: throw IllegalStateException("não consegui criar o pop-up (permissão de sobrepor apps?)")
        janelas.add(jj)
        return jj
    }
    fun fecharJanelas() { janelas.forEach { it.close() }; janelas.clear() }
}
