package com.reigames.botaoe

import android.content.Context
import android.content.Intent
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

/**
 * Atualizações:
 *  - Bot (aoe_bot.js): baixa do GitHub e guarda no app. Não precisa reinstalar nada.
 *  - App (APK): pega o APK mais novo do GitHub Releases e abre o instalador.
 */
object Updater {
    const val REPO = "suportereigames-droid/bot-aoe"
    private const val RAW = "https://api.github.com/repos/$REPO/contents/"

    fun arqBot(c: Context) = File(c.filesDir, "aoe_bot.js")
    fun arqVer(c: Context) = File(c.filesDir, "versao.txt")

    fun versaoBot(c: Context): String =
        if (arqVer(c).exists()) arqVer(c).readText().trim()
        else try { c.assets.open("versao.txt").bufferedReader().readText().trim() + " (do APK)" } catch (_: Exception) { "nenhuma" }

    fun codigoBot(c: Context): String =
        if (arqBot(c).exists()) arqBot(c).readText()
        else c.assets.open("aoe_bot.js").bufferedReader().readText()

    private fun get(url: String): String {
        val con = URL(url).openConnection() as HttpURLConnection
        con.setRequestProperty("Cache-Control", "no-cache")
        con.setRequestProperty("User-Agent", "BotAoE")
        if (url.contains("/contents/")) con.setRequestProperty("Accept", "application/vnd.github.raw")
        con.connectTimeout = 15000; con.readTimeout = 30000
        if (con.responseCode != 200) throw Exception("erro ${con.responseCode}")
        return con.inputStream.bufferedReader().readText()
    }

    /** Devolve a mensagem para mostrar. */
    fun atualizarBot(c: Context): String {
        val remota = get(RAW + "versao.txt?t=" + System.currentTimeMillis()).trim()
        if (arqVer(c).exists() && arqVer(c).readText().trim() == remota) return "O bot já está na versão mais nova ($remota)"
        val codigo = get(RAW + "aoe_bot.js?t=" + System.currentTimeMillis())
        if (codigo.length < 1000 || !codigo.contains("Bot AoE")) throw Exception("o arquivo baixado parece inválido")
        arqBot(c).writeText(codigo)
        arqVer(c).writeText(remota)
        return "Bot atualizado para a versão $remota. Pare e inicie o bot de novo."
    }

    /** Procura APK novo. Se tiver, baixa e abre o instalador. */
    fun atualizarApp(c: Context): String {
        val js = JSONObject(get("https://api.github.com/repos/$REPO/releases/latest"))
        val tag = js.getString("tag_name")             // ex.: v12
        val num = tag.trimStart('v').toIntOrNull() ?: 0
        if (num <= BuildConfig.VERSION_CODE) return "O app já está na versão mais nova (${BuildConfig.VERSION_NAME})"
        val assets = js.getJSONArray("assets")
        var link: String? = null
        for (i in 0 until assets.length()) {
            val a = assets.getJSONObject(i)
            if (a.getString("name").endsWith(".apk")) link = a.getString("browser_download_url")
        }
        if (link == null) return "A versão $tag não tem APK"
        val dest = File(c.cacheDir, "BotAoE.apk")
        val con = URL(link).openConnection() as HttpURLConnection
        con.instanceFollowRedirects = true
        con.inputStream.use { inp -> dest.outputStream().use { inp.copyTo(it) } }
        val uri = FileProvider.getUriForFile(c, "com.reigames.botaoe.files", dest)
        c.startActivity(Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        })
        return "Instalando a versão $tag..."
    }
}
