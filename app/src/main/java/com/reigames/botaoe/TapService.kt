package com.reigames.botaoe

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.graphics.Path
import android.view.accessibility.AccessibilityEvent
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/** Serviço de acessibilidade: só serve para tocar/arrastar na tela. */
class TapService : AccessibilityService() {
    companion object {
        @Volatile var instance: TapService? = null
        @Volatile var lastPackage: String = ""
    }

    override fun onServiceConnected() { instance = this; Log.i("Acessibilidade ligada") }
    override fun onUnbind(intent: android.content.Intent?): Boolean { instance = null; return super.onUnbind(intent) }
    override fun onDestroy() { instance = null; super.onDestroy() }
    override fun onInterrupt() {}
    // App que está de verdade na frente (a janela ativa). Os pop-ups do bot não pegam foco, então não contam.
    /** Botão "voltar" do Android (fecha painéis do jogo que não têm X nem setinha). */
    fun inicio(): Boolean = try { performGlobalAction(GLOBAL_ACTION_HOME) } catch (_: Exception) { false }
    fun voltar(): Boolean = try { performGlobalAction(GLOBAL_ACTION_BACK) } catch (_: Exception) { false }
    fun pacoteAtivo(): String = try { rootInActiveWindow?.packageName?.toString() } catch (_: Exception) { null } ?: lastPackage
    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        event?.packageName?.let { lastPackage = it.toString() }
    }

    private fun run(g: GestureDescription, ms: Long): Boolean {
        val latch = CountDownLatch(1)
        var ok = false
        dispatchGesture(g, object : GestureResultCallback() {
            override fun onCompleted(d: GestureDescription?) { ok = true; latch.countDown() }
            override fun onCancelled(d: GestureDescription?) { latch.countDown() }
        }, null)
        latch.await(ms + 2000, TimeUnit.MILLISECONDS)
        return ok
    }

    fun tap(x: Float, y: Float): Boolean {
        val p = Path().apply { moveTo(x, y) }
        return run(GestureDescription.Builder().addStroke(GestureDescription.StrokeDescription(p, 0, 60)).build(), 60)
    }

    // ---- Arrastar segurando (ex.: pegar a foice e passar por cima da plantação) ----
    // Segura no 1º ponto por "hold" ms e depois passa por todos os pontos em "ms" ms, e solta.
    fun arrastar(pts: FloatArray, hold: Long, ms: Long): Boolean {
        if (pts.size < 4) return false
        val x0 = pts[0]; val y0 = pts[1]
        val p1 = Path().apply { moveTo(x0, y0); lineTo(x0 + 1f, y0 + 1f) }
        val s1 = GestureDescription.StrokeDescription(p1, 0, hold.coerceAtLeast(50), true)
        if (!run(GestureDescription.Builder().addStroke(s1).build(), hold)) return false
        val p2 = Path().apply { moveTo(x0 + 1f, y0 + 1f); var i = 2; while (i + 1 < pts.size) { lineTo(pts[i], pts[i + 1]); i += 2 } }
        val s2 = s1.continueStroke(p2, 0, ms.coerceAtLeast(50), false)
        return run(GestureDescription.Builder().addStroke(s2).build(), ms)
    }
    // Arrastar em partes (para colocar construção: arrasta, olha se ficou vermelho, ajusta e só depois solta)
    private var traco: GestureDescription.StrokeDescription? = null
    private var tx = 0f; private var ty = 0f
    fun pegar(x: Float, y: Float, hold: Long): Boolean {
        val p = Path().apply { moveTo(x, y); lineTo(x + 1f, y + 1f) }
        val s = GestureDescription.StrokeDescription(p, 0, hold.coerceAtLeast(50), true)
        traco = s; tx = x + 1f; ty = y + 1f
        return run(GestureDescription.Builder().addStroke(s).build(), hold)
    }
    fun moverPara(x: Float, y: Float, ms: Long): Boolean {
        val ant = traco ?: return false
        val p = Path().apply { moveTo(tx, ty); lineTo(x, y) }
        val s = ant.continueStroke(p, 0, ms.coerceAtLeast(50), true)
        traco = s; tx = x; ty = y
        return run(GestureDescription.Builder().addStroke(s).build(), ms)
    }
    fun soltar(): Boolean {
        val ant = traco ?: return false
        val p = Path().apply { moveTo(tx, ty); lineTo(tx + 1f, ty) }
        val s = ant.continueStroke(p, 0, 60, false)
        traco = null
        return run(GestureDescription.Builder().addStroke(s).build(), 60)
    }
    // ---- Escrever num campo de texto (sem usar o teclado do aparelho) ----
    fun escrever(texto: String, enter: Boolean = true): Boolean {
        val root = rootInActiveWindow ?: return false
        var alvo = root.findFocus(android.view.accessibility.AccessibilityNodeInfo.FOCUS_INPUT)
        if (alvo == null || !alvo.isEditable) alvo = acharEditavel(root)
        if (alvo == null) return false
        val args = android.os.Bundle()
        args.putCharSequence(android.view.accessibility.AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, texto)
        val ok = alvo.performAction(android.view.accessibility.AccessibilityNodeInfo.ACTION_SET_TEXT, args)
        if (enter && android.os.Build.VERSION.SDK_INT >= 30)
            try { alvo.performAction(android.view.accessibility.AccessibilityNodeInfo.AccessibilityAction.ACTION_IME_ENTER.id) } catch (_: Exception) {}
        return ok
    }
    private fun acharEditavel(n: android.view.accessibility.AccessibilityNodeInfo): android.view.accessibility.AccessibilityNodeInfo? {
        if (n.isEditable) return n
        for (i in 0 until n.childCount) { val c = n.getChild(i) ?: continue; val r = acharEditavel(c); if (r != null) return r }
        return null
    }

    fun swipe(x1: Float, y1: Float, x2: Float, y2: Float, ms: Long): Boolean {
        val p = Path().apply { moveTo(x1, y1); lineTo(x2, y2) }
        return run(GestureDescription.Builder().addStroke(GestureDescription.StrokeDescription(p, 0, ms.coerceAtLeast(50))).build(), ms)
    }
}
