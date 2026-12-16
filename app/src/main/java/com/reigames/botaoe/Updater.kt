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
    private const val RAW = "https://raw.githubusercontent.com/$REPO/main/"

    // Bots disponíveis: id, nome, arquivo no GitHub, texto que tem que existir no arquivo (para conferir)
    data class Bot(val id: String, val nome: String, val arquivo: String, val versao: String, val marca: String)
    val BOTS = listOf(
        Bot("aoe", "Age of Empires Mobile", "aoe_bot.js", "versao.txt", "Bot AoE"),
        Bot("hayday", "Hay Day (tutorial)", "hayday_bot.js", "versao_hayday.txt", "Bot Hay Day"),
        Bot("boom", "Suporte Boom Beach", "boom_bot.js", "versao_boom.txt", "Suporte Boom Beach"),
        Bot("grupos", "Postar nos Grupos (Facebook)", "grupos_bot.js", "versao_grupos.txt", "Postar nos Grupos")
    )
    fun bot(id: String) = BOTS.firstOrNull { it.id == id } ?: BOTS[0]
    fun botAtual(c: Context): String = c.getSharedPreferences("bot", 0).getString("atual", "aoe") ?: "aoe"
    fun escolher(c: Context, id: String) { c.getSharedPreferences("bot", 0).edit().putString("atual", id).apply() }

    fun arqBot(c: Context, id: String = botAtual(c)) = File(c.filesDir, bot(id).arquivo)
    fun arqVer(c: Context, id: String = botAtual(c)) = File(c.filesDir, bot(id).versao)
    fun temBot(c: Context, id: String) = arqBot(c, id).exists() || id == "aoe"
    fun versaoDe(c: Context, id: String): String {
        val f = arqVer(c, id)
        return if (f.exists()) f.readText().trim() else if (arqBot(c, id).exists()) "?" else if (id == "aoe") "do APK" else "não baixado"
    }

    fun versaoBot(c: Context): String =
        if (arqVer(c).exists()) arqVer(c).readText().trim()
        else try { c.assets.open("versao.txt").bufferedReader().readText().trim() + " (do APK)" } catch (_: Exception) { "nenhuma" }

    fun codigoBot(c: Context): String =
        if (arqBot(c).exists()) arqBot(c).readText()
        else if (botAtual(c) == "aoe") c.assets.open("aoe_bot.js").bufferedReader().readText()
        else throw Exception("baixe o bot ${bot(botAtual(c)).nome} primeiro")

    /** Lê um arquivo do repositório já na versão que acabou de ser enviada.
     *  Usa a API do GitHub (não guarda cópia antiga); se ela falhar (limite de uso), cai no link raw. */
    private fun arquivoRepo(nome: String): String =
        try { get("https://api.github.com/repos/$REPO/contents/$nome?ref=main&t=" + System.currentTimeMillis(), "application/vnd.github.raw") }
        catch (_: Exception) {
            // A API recusou (limite de 60/hora por casa). O link raw "main" fica uns 5 min com a versão antiga guardada,
            // então pega o código do último envio pelo feed de commits (não conta no limite) e baixa por ele.
            val sha = try { Regex("Commit/([0-9a-f]{40})").find(get("https://github.com/$REPO/commits/main.atom"))?.groupValues?.get(1) } catch (_: Exception) { null }
            if (sha != null) get("https://raw.githubusercontent.com/$REPO/$sha/$nome")
            else get(RAW + nome + "?t=" + System.currentTimeMillis())
        }

    private fun get(url: String, accept: String? = null): String {
        val con = URL(url).openConnection() as HttpURLConnection
        con.setRequestProperty("Cache-Control", "no-cache")
        con.setRequestProperty("User-Agent", "BotAoE")
        con.useCaches = false
        if (accept != null) con.setRequestProperty("Accept", accept)
        con.connectTimeout = 15000; con.readTimeout = 30000
        if (con.responseCode != 200) throw Exception("erro ${con.responseCode}")
        return con.inputStream.bufferedReader().readText()
    }

    /** Devolve a mensagem para mostrar. */
    fun atualizarBot(c: Context, id: String = botAtual(c)): String {
        val b = bot(id)
        val remota = try { arquivoRepo(b.versao).trim() } catch (_: Exception) { "?" }
        if (remota != "?" && arqVer(c, id).exists() && arqVer(c, id).readText().trim() == remota && arqBot(c, id).exists())
            return "O bot ${b.nome} já está na versão mais nova ($remota)"
        val codigo = arquivoRepo(b.arquivo)
        if (codigo.length < 1000 || !codigo.contains(b.marca)) throw Exception("o arquivo baixado parece inválido")
        arqBot(c, id).writeText(codigo)
        arqVer(c, id).writeText(if (remota == "?") java.text.SimpleDateFormat("dd/MM HH:mm").format(java.util.Date()) else remota)
        val reinicia = if (id == botAtual(c)) (BotService.instance?.reiniciarDepoisDeAtualizar() ?: "") else ""
        return "Bot ${b.nome} baixado/atualizado (versão ${arqVer(c, id).readText().trim()})." + reinicia
    }

    /** Baixa seguindo os redirecionamentos (o GitHub manda para outro site), com User-Agent de navegador. */
    private fun baixar(link: String, dest: File) {
        var url = link
        for (i in 0 until 6) {
            val con = URL(url).openConnection() as HttpURLConnection
            con.instanceFollowRedirects = false
            con.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) BotAoE")
            con.setRequestProperty("Accept", "application/octet-stream, */*")
            con.connectTimeout = 20000; con.readTimeout = 60000
            val code = con.responseCode
            if (code in 300..399) { url = con.getHeaderField("Location") ?: throw Exception("redirecionamento sem destino"); con.disconnect(); continue }
            if (code != 200) { con.disconnect(); throw Exception("erro $code em " + URL(url).host) }
            con.inputStream.use { inp -> dest.outputStream().use { inp.copyTo(it) } }
            if (dest.length() < 100_000) throw Exception("arquivo pequeno demais (" + dest.length() + " bytes)")
            return
        }
        throw Exception("redirecionamentos demais")
    }

    /** Procura APK novo. Se tiver, baixa e abre o instalador. */
    fun atualizarApp(c: Context): String {
        // Baixa direto o APK da última versão (link "latest/download" do GitHub: não usa a API, que tem limite e dá 403)
        // e só instala se a versão do APK baixado for mais nova que a instalada.
        val dest = File(c.cacheDir, "BotAoE.apk")
        val links = listOf(
            "https://github.com/$REPO/releases/latest/download/app-release.apk",
            null   // segunda tentativa: descobre a versão pela API e baixa pelo nome
        )
        var erro = ""
        var baixou = false
        for (l in links) {
            try {
                val link = l ?: run {
                    val tag = Regex("\"tag_name\"\\s*:\\s*\"([^\"]+)\"").find(get("https://api.github.com/repos/$REPO/releases/latest"))?.groupValues?.get(1)
                        ?: throw Exception("API sem versão")
                    "https://github.com/$REPO/releases/download/$tag/app-release.apk"
                }
                baixar(link, dest); baixou = true; break
            } catch (e: Exception) { erro += (if (erro.isEmpty()) "" else "; ") + (e.message ?: e.toString()) }
        }
        if (!baixou) throw Exception("não consegui baixar o APK novo ($erro)")
        val info = c.packageManager.getPackageArchiveInfo(dest.path, 0) ?: throw Exception("o APK baixado veio estragado")
        @Suppress("DEPRECATION") val nova = info.versionCode
        if (nova <= BuildConfig.VERSION_CODE) { dest.delete(); return "O app já está na versão mais nova (${BuildConfig.VERSION_NAME})" }
        val tag = "v$nova"
        val uri = FileProvider.getUriForFile(c, "com.reigames.botaoe.files", dest)
        c.startActivity(Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        })
        return "Instalando a versão $tag..."
    }
}
