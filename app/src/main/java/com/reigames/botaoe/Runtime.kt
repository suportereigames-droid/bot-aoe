package com.reigames.botaoe

import android.content.Context as AContext
import android.os.Handler
import android.os.Looper
import org.mozilla.javascript.Context
import org.mozilla.javascript.ContextFactory
import org.mozilla.javascript.Function
import org.mozilla.javascript.RhinoException
import org.mozilla.javascript.ScriptableObject
import org.mozilla.javascript.WrappedException
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CopyOnWriteArrayList
import java.util.concurrent.CountDownLatch
import java.util.concurrent.atomic.AtomicInteger

/** Sinal interno para parar o script. */
class ParadoException : RuntimeException("parado")

/** Fábrica de contextos Rhino já configurados para Android (modo interpretado). */
class BotContextFactory(private val rt: Runtime) : ContextFactory() {
    override fun makeContext(): Context {
        val cx = super.makeContext()
        cx.optimizationLevel = -1
        cx.languageVersion = Context.VERSION_ES6
        cx.instructionObserverThreshold = 20000
        cx.wrapFactory.isJavaPrimitiveWrap = false
        return cx
    }
    override fun observeInstructionCount(cx: Context, instructionCount: Int) {
        if (!rt.ativo) throw ParadoException()
    }
    override fun hasFeature(cx: Context, featureIndex: Int): Boolean {
        if (featureIndex == Context.FEATURE_ENHANCED_JAVA_ACCESS) return true
        return super.hasFeature(cx, featureIndex)
    }
}

/**
 * Motor de scripts: roda o aoe_bot.js com uma API parecida com a do AutoX
 * (images, click, swipe, floaty, storages...). Assim o mesmo script funciona aqui.
 */
class Runtime(val svc: BotService) {
    @Volatile var ativo = false
    val factory = BotContextFactory(this)
    lateinit var scope: ScriptableObject
    val main = Handler(Looper.getMainLooper())
    val threads = CopyOnWriteArrayList<Thread>()
    val exitFns = CopyOnWriteArrayList<Function>()
    val timers = ConcurrentHashMap<Int, Runnable>()
    val timerIds = AtomicInteger(1)
    val timerHandler: Handler by lazy {
        val t = android.os.HandlerThread("timers").apply { start() }
        Handler(t.looper)
    }
    val native = Native(this)

    /** Converte o XML do AutoX (<frame>...</frame>) em texto, que o Rhino entende. */
    private fun preparar(codigo: String): String {
        var c = codigo.replaceFirst(Regex("^\\s*\"ui\";"), "")
        c = Regex("floaty\\.rawWindow\\(\\s*(<frame>[\\s\\S]*?</frame>)\\s*\\)").replace(c) { m ->
            "floaty.rawWindow(" + org.json.JSONObject.quote(m.groupValues[1]) + ")"
        }
        return c
    }

    fun start(codigo: String) {
        ativo = true
        val prelude = svc.assets.open("prelude.js").bufferedReader().readText()
        val corpo = preparar(codigo)
        val t = Thread {
            try {
                factory.call { cx ->
                    scope = cx.initStandardObjects()
                    ScriptableObject.putProperty(scope, "__n", Context.javaToJS(native, scope))
                    ScriptableObject.putProperty(scope, "context", Context.javaToJS(svc as AContext, scope))
                    cx.evaluateString(scope, prelude, "prelude.js", 1, null)
                    Log.i("Bot iniciado")
                    cx.evaluateString(scope, corpo, "aoe_bot.js", 1, null)
                    null
                }
            } catch (e: Throwable) {
                if (ativo && causaNaoParado(e)) { svc.aviso("Erro no script: " + msgErro(e)); }
            }
        }
        threads.add(t)
        t.start()
    }

    private fun causaNaoParado(e: Throwable): Boolean {
        var x: Throwable? = e
        while (x != null) {
            if (x is ParadoException) return false
            x = if (x is WrappedException) x.wrappedException else x.cause
        }
        return true
    }
    fun msgErro(e: Throwable): String = when (e) {
        is RhinoException -> e.details() + " (linha " + e.lineNumber() + ")"
        else -> e.toString()
    }

    /** Chama uma função JS em qualquer thread. */
    fun chamar(fn: Function, vararg args: Any?): Any? {
        if (!ativo) return null
        return try {
            factory.call { cx -> fn.call(cx, scope, scope, args.map { Context.javaToJS(it, scope) }.toTypedArray()) }
        } catch (e: Throwable) {
            if (ativo && causaNaoParado(e)) svc.aviso("Erro no script: " + msgErro(e))
            null
        }
    }

    fun novaThread(fn: Function): Thread {
        val t = Thread { chamar(fn) }
        threads.add(t); t.start(); return t
    }

    fun naUi(fn: Function) {
        if (Looper.myLooper() == Looper.getMainLooper()) { chamar(fn); return }
        val latch = CountDownLatch(1)
        main.post { try { chamar(fn) } finally { latch.countDown() } }
        latch.await()
    }

    fun timer(fn: Function, ms: Long, repetir: Boolean): Int {
        val id = timerIds.getAndIncrement()
        val r = object : Runnable {
            override fun run() {
                if (!ativo || !timers.containsKey(id)) return
                chamar(fn)
                if (repetir && ativo && timers.containsKey(id)) timerHandler.postDelayed(this, ms.coerceAtLeast(10)) else timers.remove(id)
            }
        }
        timers[id] = r
        timerHandler.postDelayed(r, ms.coerceAtLeast(0))
        return id
    }
    fun cancelarTimer(id: Int) { timers.remove(id)?.let { timerHandler.removeCallbacks(it) } }

    fun stop() {
        if (!ativo) return
        for (f in exitFns) try { factory.call { cx -> f.call(cx, scope, scope, arrayOf()) } } catch (_: Throwable) {}
        ativo = false
        timers.values.forEach { timerHandler.removeCallbacks(it) }; timers.clear()
        native.fecharJanelas()
        native.keepOn(false)
        val eu = Thread.currentThread()
        threads.forEach { if (it != eu) it.interrupt() }
        threads.clear()
        Log.i("Bot parado")
    }
}
