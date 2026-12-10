package com.reigames.botaoe

import java.io.File
import java.text.SimpleDateFormat
import java.util.*

/** Registro simples: guarda as últimas linhas na memória e num arquivo. */
object Log {
    private val lines = ArrayDeque<String>()
    var file: File? = null
    var listener: (() -> Unit)? = null
    private val fmt = SimpleDateFormat("HH:mm:ss", Locale.US)

    @Synchronized fun i(msg: String) {
        val l = fmt.format(Date()) + "  " + msg
        lines.addLast(l)
        while (lines.size > 400) lines.removeFirst()
        try { file?.appendText(l + "\n") } catch (_: Exception) {}
        android.util.Log.i("BotAoE", msg)
        listener?.invoke()
    }
    @Synchronized fun text(): String = lines.joinToString("\n")
}
