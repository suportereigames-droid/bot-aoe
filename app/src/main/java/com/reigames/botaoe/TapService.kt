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

    fun swipe(x1: Float, y1: Float, x2: Float, y2: Float, ms: Long): Boolean {
        val p = Path().apply { moveTo(x1, y1); lineTo(x2, y2) }
        return run(GestureDescription.Builder().addStroke(GestureDescription.StrokeDescription(p, 0, ms.coerceAtLeast(50))).build(), ms)
    }
}
