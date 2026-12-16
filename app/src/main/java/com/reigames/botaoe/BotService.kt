package com.reigames.botaoe

import android.app.*
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.PixelFormat
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.ImageReader
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.*
import android.util.DisplayMetrics
import android.view.WindowManager
import org.opencv.core.CvType
import org.opencv.core.Mat
import org.opencv.imgproc.Imgproc

/**
 * Serviço em primeiro plano (notificação fixa). Faz a captura de tela e roda o bot.
 * Por estar em primeiro plano, o Android/Xiaomi fecha muito menos.
 */
class BotService : Service() {
    companion object {
        @Volatile var instance: BotService? = null
        @Volatile var loopRodando = false   // o script avisa quando o bot está rodando (bolinha verde)
        @Volatile var trava: android.os.PowerManager.WakeLock? = null   // mantém a tela do celular ligada enquanto o bot roda
        @Volatile var autoIniciar = false   // depois de atualizar: o script novo já liga o bot sozinho
        @Volatile var agendado = false      // o bot dos grupos foi aberto pelo horário (o script lê isso ao abrir)
        const val CANAL = "bot"
    }

    private var projection: MediaProjection? = null
    private var display: VirtualDisplay? = null
    private var reader: ImageReader? = null
    /** Última tela capturada: se a tela não mudou, o Android não manda imagem nova, então reaproveita esta. */
    private var ultima: Mat? = null
    private var capW = 0
    private var capH = 0
    private val lock = Object()
    var runtime: Runtime? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        instance = this
        org.opencv.android.OpenCVLoader.initLocal()
        Painel.iniciar(this)   // painel no navegador (Wi-Fi de casa)
        Painel.iniciarDescoberta(this)
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel(CANAL, "Bot rodando", NotificationManager.IMPORTANCE_LOW))
        relogio.postDelayed(verAgenda, 20000)
    }

    // ---------- horário do bot "Postar nos Grupos" ----------
    private val relogio = Handler(Looper.getMainLooper())
    private val verAgenda = object : Runnable {
        override fun run() {
            try { conferirAgenda() } catch (e: Exception) { Log.i("Horário dos grupos: $e") }
            relogio.postDelayed(this, 20000)
        }
    }

    /** Deu o horário (salvo pelo script em "agenda"): para o bot que estiver rodando e abre o dos grupos. */
    private fun conferirAgenda() {
        val txt = getSharedPreferences("st_grupos_bot", 0).getString("agenda", null) ?: return
        val a = org.json.JSONObject(txt)
        if (!a.optBoolean("ligado")) return
        val p = a.optString("hora").split(":")
        if (p.size != 2) return
        val alvo = java.util.Calendar.getInstance().apply {
            set(java.util.Calendar.HOUR_OF_DAY, p[0].toInt()); set(java.util.Calendar.MINUTE, p[1].toInt())
            set(java.util.Calendar.SECOND, 0); set(java.util.Calendar.MILLISECOND, 0)
        }.timeInMillis
        val agora = System.currentTimeMillis()
        // só vale até 15 min depois do horário, e não dispara se o horário de hoje já tinha passado quando foi salvo
        if (agora < alvo || agora > alvo + 15 * 60000L || a.optLong("desde") > alvo) return
        val prefs = getSharedPreferences("bot", 0)
        if (prefs.getLong("agendaFeita", 0L) == alvo) return
        prefs.edit().putLong("agendaFeita", alvo).apply()
        if (!temCaptura()) { aviso("Hora de postar nos grupos, mas a captura de tela está desligada. Dê ▶ Play no bot."); return }
        if (!Updater.temBot(this, "grupos")) { aviso("Hora de postar, mas o bot dos grupos não foi baixado"); return }
        val atual = Updater.botAtual(this)
        val volta = if (runtime?.ativo == true && atual != "grupos") atual else ""
        val rodava = loopRodando
        Log.i("Hora de postar nos grupos" + if (volta.isEmpty()) "" else " (depois volta para: " + Updater.bot(volta).nome + ")")
        prefs.edit().putString("voltar", volta).putBoolean("voltarRodando", rodava).apply()
        trocarBot("grupos", false, true)
    }

    private fun trocarBot(id: String, ja: Boolean, horario: Boolean) {
        Thread {
            pararBot()
            try { Thread.sleep(1500) } catch (_: Exception) {}
            relogio.post {
                Updater.escolher(this, id)
                loopRodando = false; autoIniciar = ja; agendado = horario
                iniciarBot()
            }
        }.start()
    }

    /** O bot dos grupos terminou: fecha e dá play de novo no bot que estava antes. */
    fun voltarBotAnterior() {
        val prefs = getSharedPreferences("bot", 0)
        val id = prefs.getString("voltar", "") ?: ""
        val rodava = prefs.getBoolean("voltarRodando", false)
        prefs.edit().remove("voltar").apply()
        if (id.isEmpty()) { Thread { pararBot() }.start(); return }
        aviso("Voltando para o bot: " + Updater.bot(id).nome)
        trocarBot(id, rodava, false)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val pi = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        val n = Notification.Builder(this, CANAL)
            .setContentTitle("Bot rodando")
            .setContentText("Toque para abrir")
            .setSmallIcon(R.drawable.ic_bot)
            .setOngoing(true)
            .setContentIntent(pi)
            .build()
        if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION)
        else startForeground(1, n)

        val code = intent?.getIntExtra("code", 0) ?: 0
        @Suppress("DEPRECATION")
        val data: Intent? = intent?.getParcelableExtra("data")
        if (data != null && projection == null) {
            val mpm = getSystemService(MediaProjectionManager::class.java)
            projection = mpm.getMediaProjection(code, data)
            projection?.registerCallback(object : MediaProjection.Callback() {
                override fun onStop() {
                    liberar(); projection = null
                    aviso("A captura de tela foi encerrada pelo Android. Toque em ▶ Play de novo no app Bot.")
                }
            }, Handler(Looper.getMainLooper()))
            Log.i("Captura de tela liberada")
        }
        if (intent?.getBooleanExtra("rodar", false) == true) iniciarBot()
        return START_STICKY
    }

    fun temCaptura() = projection != null

    fun iniciarBot() {
        // Play de novo com o bot já aberto: fecha e abre de novo (assim a janelinha sempre aparece)
        if (runtime?.ativo == true) { Log.i("Reabrindo o bot..."); pararBot(); try { Thread.sleep(600) } catch (_: Exception) {} }
        val codigo = try { Updater.codigoBot(this) } catch (e: Exception) { aviso("Não deu para abrir: ${e.message}"); return }
        aviso("Abrindo o bot: " + Updater.bot(Updater.botAtual(this)).nome)
        runtime = Runtime(this).also { it.start(codigo) }
    }

    /** Mostra a mensagem na tela (toast) além de guardar no registro: o app fica escondido quando o bot roda. */
    fun aviso(m: String) {
        Log.i(m)
        Handler(Looper.getMainLooper()).post { try { android.widget.Toast.makeText(this, m, android.widget.Toast.LENGTH_LONG).show() } catch (_: Exception) {} }
    }

    fun pararBot() {
        runtime?.stop(); runtime = null
        Painel.pergunta = null
        try { trava?.let { if (it.isHeld) it.release() } } catch (_: Exception) {}
        trava = null
    }

    /** Depois de atualizar o script: para o antigo e abre o novo. Se o bot estava rodando, o novo já liga sozinho. */
    fun reiniciarDepoisDeAtualizar(): String {
        if (runtime?.ativo != true) return ""
        val estava = loopRodando
        pararBot()
        try { Thread.sleep(1500) } catch (_: Exception) {}
        autoIniciar = estava
        loopRodando = false
        Handler(Looper.getMainLooper()).post { iniciarBot() }
        return if (estava) " Reiniciei o bot e ele já voltou a rodar." else " Reiniciei o bot com a versão nova."
    }

    private fun metricas(): DisplayMetrics {
        val dm = DisplayMetrics()
        @Suppress("DEPRECATION")
        (getSystemService(Context.WINDOW_SERVICE) as WindowManager).defaultDisplay.getRealMetrics(dm)
        return dm
    }

    private fun liberar() {
        try { display?.release() } catch (_: Exception) {}
        try { reader?.close() } catch (_: Exception) {}
        display = null; reader = null
        ultima?.release(); ultima = null
    }

    /** Só troca o "papel" onde a tela é desenhada (o leitor), sem soltar a tela virtual. */
    private fun soltarLeitor() {
        try { reader?.close() } catch (_: Exception) {}
        reader = null
        ultima?.release(); ultima = null
    }

    /** Garante que a tela virtual tem o tamanho/orientação atuais.
     *  No Android 14+ a tela virtual só pode ser criada UMA vez por permissão de captura:
     *  quando o celular gira (o jogo abre deitado), ela é redimensionada, nunca recriada. */
    private fun prepararDisplay() {
        val p = projection ?: throw IllegalStateException("sem permissão de captura de tela")
        val dm = metricas()
        val d = display
        if (d != null && reader != null && dm.widthPixels == capW && dm.heightPixels == capH) return
        capW = dm.widthPixels; capH = dm.heightPixels
        soltarLeitor()
        reader = ImageReader.newInstance(capW, capH, PixelFormat.RGBA_8888, 2)
        if (d == null) {
            display = p.createVirtualDisplay("botaoe", capW, capH, dm.densityDpi,
                DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, reader!!.surface, null, Handler(Looper.getMainLooper()))
        } else {
            d.resize(capW, capH, dm.densityDpi)
            d.surface = reader!!.surface
        }
        Thread.sleep(400)
    }

    /** Captura a tela agora. Devolve Mat RGBA (o chamador libera). */
    fun capturar(): Mat {
        synchronized(lock) {
            prepararDisplay()
            var img: android.media.Image? = null
            for (i in 0 until 30) {
                img = reader!!.acquireLatestImage()
                if (img != null) break
                Thread.sleep(50)
            }
            if (img == null) {
                val u = ultima
                if (u != null) return u.clone()
                // Sem imagem nova e sem cópia: troca o leitor (sem recriar a tela virtual) e tenta mais uma vez
                soltarLeitor(); prepararDisplay()
                for (i in 0 until 40) {
                    img = reader!!.acquireLatestImage()
                    if (img != null) break
                    Thread.sleep(50)
                }
                if (img == null) throw IllegalStateException("a captura não devolveu imagem")
            }
            try {
                val plane = img.planes[0]
                val rowStride = plane.rowStride
                val pixStride = plane.pixelStride
                val w = img.width; val h = img.height
                val buf = plane.buffer
                val wide = Mat(h, rowStride / pixStride, CvType.CV_8UC4)
                val bytes = ByteArray(buf.remaining()); buf.get(bytes)
                wide.put(0, 0, bytes.copyOf(h * rowStride))
                val out = Mat()
                wide.submat(0, h, 0, w).copyTo(out)
                wide.release()
                ultima?.release(); ultima = out.clone()
                return out
            } finally { img.close() }
        }
    }

    override fun onDestroy() {
        relogio.removeCallbacks(verAgenda)
        pararBot()
        liberar()
        try { projection?.stop() } catch (_: Exception) {}
        instance = null
        super.onDestroy()
    }
}
