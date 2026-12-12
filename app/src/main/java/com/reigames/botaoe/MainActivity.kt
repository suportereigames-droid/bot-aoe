package com.reigames.botaoe

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.media.projection.MediaProjectionManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.PowerManager
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.widget.*
import java.io.File

/** Tela principal: permissões, iniciar/parar, atualizar e importar script, registro. */
class MainActivity : Activity() {
    private val REQ_CAPTURA = 1
    private val REQ_IMPORTAR = 2
    private lateinit var status: TextView
    private lateinit var registro: TextView
    private lateinit var versoes: TextView
    private lateinit var permAcc: Button
    private lateinit var permSob: Button
    private lateinit var permBat: Button
    private lateinit var permArq: Button
    private val linhasBots = HashMap<String, TextView>()
    private var listaRede: LinearLayout? = null
    private var infoRemoto: TextView? = null
    private val relogio = android.os.Handler(android.os.Looper.getMainLooper())
    private val atualizarRede = object : Runnable {
        override fun run() {
            val l = listaRede
            if (l != null) {
                l.removeAllViews()
                val outros = Painel.listaOutros()
                if (outros.isEmpty()) l.addView(TextView(this@MainActivity).apply {
                    text = "Nenhum outro aparelho com o Bot aberto nesta rede ainda."; textSize = 13f; setTextColor(Color.parseColor("#90A4AE")) })
                for (o in outros) l.addView(botao("📱 " + o.nome, "#1565C0") {
                    // abre o painel do outro aparelho (com a minha senha: funciona se for a mesma nos dois)
                    try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(o.url + "/?s=" + Painel.senha(this@MainActivity)))) } catch (_: Exception) { msg("Não consegui abrir " + o.url) }
                })
            }
            infoRemoto?.text = if (Painel.visivel(this@MainActivity))
                "🟢 Este aparelho aparece na rede como \"" + Painel.nome(this@MainActivity) + "\" · painel: " + Painel.endereco() + " · senha " + Painel.senha(this@MainActivity)
            else "⚪ Este aparelho não aparece para os outros (ligue em Configurações)."
            relogio.postDelayed(this, 3000)
        }
    }

    override fun onPause() { super.onPause(); relogio.removeCallbacks(atualizarRede) }

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private fun botao(t: String, cor: String = "#37474F", acao: () -> Unit) = Button(this).apply {
        text = t; isAllCaps = false; textSize = 16f; setTextColor(Color.WHITE)
        background = GradientDrawable().apply { setColor(Color.parseColor(cor)); cornerRadius = dp(10).toFloat() }
        setOnClickListener { acao() }
        layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(54)).apply { topMargin = dp(8) }
    }
    private fun titulo(t: String) = TextView(this).apply {
        text = t; textSize = 15f; setTypeface(typeface, Typeface.BOLD); setTextColor(Color.parseColor("#F2C14E"))
        layoutParams = LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(18) }
    }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        org.opencv.android.OpenCVLoader.initLocal()
        Log.file = File(filesDir, "registro.txt")
        if (Build.VERSION.SDK_INT >= 33) requestPermissions(arrayOf(android.Manifest.permission.POST_NOTIFICATIONS), 9)

        val col = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(20), dp(20), dp(20), dp(20)) }
        col.addView(TextView(this).apply {
            text = "Bot"; textSize = 26f; setTypeface(typeface, Typeface.BOLD)
            setTextColor(Color.parseColor("#F2C14E")); gravity = Gravity.CENTER
        })
        versoes = TextView(this).apply { textSize = 13f; setTextColor(Color.parseColor("#B0BEC5")); gravity = Gravity.CENTER }
        col.addView(versoes)
        status = TextView(this).apply { textSize = 14f; setTextColor(Color.WHITE); gravity = Gravity.CENTER; setPadding(0, dp(10), 0, 0) }
        col.addView(status)
        Painel.iniciar(this); Painel.iniciarDescoberta(this)
        col.addView(botao("⚙  Configurações (acesso remoto)") { abrirConfig() })
        // ---- Outros aparelhos com o app Bot na mesma rede (que ligaram o acesso remoto): toque para abrir o painel deles ----
        col.addView(titulo("Aparelhos na rede"))
        listaRede = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        col.addView(listaRede)
        infoRemoto = TextView(this).apply { textSize = 12f; setTextColor(Color.parseColor("#81D4FA")); setPadding(0, dp(6), 0, 0); setTextIsSelectable(true) }
        col.addView(infoRemoto)

        // ---- Bots: escolhe qual bot baixar e qual dar o play ----
        col.addView(titulo("Bots"))
        for (b in Updater.BOTS) {
            val nomeV = TextView(this).apply { textSize = 15f; setTextColor(Color.WHITE); setPadding(0, dp(10), 0, 0) }
            linhasBots[b.id] = nomeV
            col.addView(nomeV)
            val linha = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
            val baixar = botao("⬇ Baixar / atualizar") { emSegundoPlano { Updater.atualizarBot(this, b.id) } }
            val play = botao("▶ Play", "#2E7D32") {
                if (!Updater.temBot(this, b.id)) { msg("Baixe o bot ${b.nome} primeiro"); return@botao }
                // Pergunta se já começa a jogar ou se só abre a bolinha/menu
                android.app.AlertDialog.Builder(this)
                    .setTitle(b.nome)
                    .setMessage("Quer que o bot já comece agora?\n\n• Iniciar já: abre o jogo e começa sozinho.\n• Só o menu: aparece só a bolinha; você inicia por ela.")
                    .setPositiveButton("▶ Iniciar já") { _, _ -> playBot(b.id, true) }
                    .setNegativeButton("Só o menu") { _, _ -> playBot(b.id, false) }
                    .show()
            }
            baixar.layoutParams = LinearLayout.LayoutParams(0, dp(50), 1f).apply { topMargin = dp(6); rightMargin = dp(6) }
            play.layoutParams = LinearLayout.LayoutParams(0, dp(50), 1f).apply { topMargin = dp(6) }
            linha.addView(baixar); linha.addView(play)
            col.addView(linha)
        }
        col.addView(botao("■  PARAR O BOT", "#C62828") { BotService.instance?.pararBot(); msg("Bot parado") })

        col.addView(titulo("Atualizações"))
        col.addView(botao("⬇  Atualizar o app (APK)") { emSegundoPlano { Updater.atualizarApp(this) } })
        col.addView(botao("📂  Importar script (.js do tablet)") {
            startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).apply { addCategory(Intent.CATEGORY_OPENABLE); type = "*/*" }, REQ_IMPORTAR)
        })

        col.addView(titulo("Permissões"))
        permAcc = botao("Acessibilidade") { startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)) }
        permSob = botao("Exibir sobre outros apps") {
            startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName")))
        }
        permBat = botao("Bateria sem restrições") {
            try { startActivity(Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:$packageName"))) }
            catch (_: Exception) { startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName"))) }
        }
        permArq = botao("Acesso a arquivos (prints dos erros em Download)") {
            if (Build.VERSION.SDK_INT >= 30) startActivity(Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:$packageName")))
        }
        col.addView(permAcc); col.addView(permSob); col.addView(permBat); col.addView(permArq)
        col.addView(botao("Configurações do app (início automático)") {
            startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))
        })

        col.addView(titulo("Registro"))
        registro = TextView(this).apply {
            textSize = 11f; setTextColor(Color.parseColor("#CFD8DC")); typeface = Typeface.MONOSPACE
            setBackgroundColor(Color.parseColor("#11181F")); setPadding(dp(8), dp(8), dp(8), dp(8)); setTextIsSelectable(true)
        }
        col.addView(registro)

        setContentView(ScrollView(this).apply { setBackgroundColor(Color.parseColor("#1E2A38")); addView(col) })
        Log.listener = { runOnUiThread { registro.text = Log.text().lines().takeLast(120).joinToString("\n") } }
    }

    override fun onResume() { super.onResume(); atualizarTela(); relogio.removeCallbacks(atualizarRede); relogio.post(atualizarRede) }

    private fun ok(b: Boolean) = if (b) "✔ " else "✖ "
    private fun atualizarTela() {
        val acc = TapService.instance != null
        val sob = Settings.canDrawOverlays(this)
        val bat = (getSystemService(POWER_SERVICE) as PowerManager).isIgnoringBatteryOptimizations(packageName)
        val arq = Build.VERSION.SDK_INT < 30 || Environment.isExternalStorageManager()
        permAcc.text = ok(acc) + "Acessibilidade"
        permSob.text = ok(sob) + "Exibir sobre outros apps"
        permBat.text = ok(bat) + "Bateria sem restrições"
        permArq.text = ok(arq) + "Acesso a arquivos (prints dos erros em Download)"
        versoes.text = "App ${BuildConfig.VERSION_NAME}"
        val atual = Updater.botAtual(this)
        for (b in Updater.BOTS) linhasBots[b.id]?.text = (if (b.id == atual) "● " else "○ ") + b.nome + "   (versão: " + Updater.versaoDe(this, b.id) + ")"
        status.text = when {
            BotService.instance?.runtime?.ativo == true -> "Rodando: " + Updater.bot(Updater.botAtual(this)).nome + ". Use a bolinha por cima do jogo."
            !acc -> "Ligue a Acessibilidade para começar"
            !sob -> "Libere 'Exibir sobre outros apps'"
            else -> "Pronto. Escolha o bot e toque em ▶ Play."
        }
        registro.text = Log.text().lines().takeLast(120).joinToString("\n")
    }

    /** Configurações: aparecer na rede (acesso remoto), nome e senha. */
    private fun abrirConfig() {
        val caixa = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(20), dp(10), dp(20), 0) }
        val liga = Switch(this).apply { text = "Acesso remoto (aparecer para os outros aparelhos e abrir o painel pela rede)"; isChecked = Painel.visivel(this@MainActivity) }
        val nomeE = EditText(this).apply { setText(Painel.nome(this@MainActivity)); hint = "Nome deste aparelho (ex.: Tablet)" }
        val senhaE = EditText(this).apply { setText(Painel.senha(this@MainActivity)); hint = "Senha (4 números ou mais)"; inputType = android.text.InputType.TYPE_CLASS_NUMBER }
        caixa.addView(liga)
        caixa.addView(TextView(this).apply { text = "Nome:"; setPadding(0, dp(12), 0, 0) }); caixa.addView(nomeE)
        caixa.addView(TextView(this).apply { text = "Senha (use a mesma em todos os aparelhos):"; setPadding(0, dp(8), 0, 0) }); caixa.addView(senhaE)
        android.app.AlertDialog.Builder(this)
            .setTitle("⚙ Configurações")
            .setView(caixa)
            .setPositiveButton("Salvar") { _, _ ->
                Painel.mudarNome(this, nomeE.text.toString())
                val sn = senhaE.text.toString().trim()
                if (sn.length >= 4) Painel.mudarSenha(this, sn) else if (sn.isNotEmpty()) msg("A senha precisa ter 4 números ou mais (não mudei)")
                Painel.mudarVisivel(this, liga.isChecked)
                msg(if (liga.isChecked) "Salvo: aparece na rede como " + Painel.nome(this) else "Salvo: não aparece para os outros")
                relogio.removeCallbacks(atualizarRede); relogio.post(atualizarRede)
            }
            .setNegativeButton("Cancelar", null)
            .show()
    }

    private fun msg(m: String) { runOnUiThread { Toast.makeText(this, m, Toast.LENGTH_LONG).show(); Log.i(m); atualizarTela() } }
    private fun emSegundoPlano(f: () -> String) {
        Thread { try { msg(f()) } catch (e: Exception) { msg("Erro: ${e.message}") } }.start()
    }

    private fun playBot(id: String, ja: Boolean) {
        val trocou = Updater.botAtual(this) != id
        Updater.escolher(this, id)
        if (trocou && BotService.instance?.runtime?.ativo == true) BotService.instance?.pararBot()
        BotService.autoIniciar = ja      // o script lê isso ao abrir (app.autoIniciar) e já começa
        iniciar()
    }

    private fun iniciar() {
        if (TapService.instance == null) { msg("Ligue a Acessibilidade do Bot primeiro"); startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)); return }
        if (!Settings.canDrawOverlays(this)) { msg("Libere 'Exibir sobre outros apps' primeiro"); permSob.performClick(); return }
        val svc = BotService.instance
        if (svc != null && svc.temCaptura()) { svc.iniciarBot(); moveTaskToBack(true); return }
        val mpm = getSystemService(MediaProjectionManager::class.java)
        startActivityForResult(mpm.createScreenCaptureIntent(), REQ_CAPTURA)
    }

    @Deprecated("API antiga, mas simples")
    override fun onActivityResult(req: Int, res: Int, data: Intent?) {
        super.onActivityResult(req, res, data)
        if (req == REQ_CAPTURA) {
            if (res != RESULT_OK || data == null) { msg("Sem a captura de tela o bot não enxerga o jogo"); return }
            val i = Intent(this, BotService::class.java).putExtra("code", res).putExtra("data", data).putExtra("rodar", true)
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(i) else startService(i)
            moveTaskToBack(true)
        } else if (req == REQ_IMPORTAR && res == RESULT_OK && data?.data != null) {
            try {
                val txt = contentResolver.openInputStream(data.data!!)!!.bufferedReader().readText()
                if (txt.length < 100) throw Exception("arquivo muito pequeno")
                val id = Updater.BOTS.firstOrNull { txt.contains(it.marca) }?.id ?: Updater.botAtual(this)
                Updater.escolher(this, id)
                Updater.arqBot(this, id).writeText(txt)
                Updater.arqVer(this, id).writeText("importado " + java.text.SimpleDateFormat("dd/MM HH:mm").format(java.util.Date()))
                Thread { msg("Script importado." + (BotService.instance?.reiniciarDepoisDeAtualizar() ?: "")) }.start()
            } catch (e: Exception) { msg("Não consegui importar: ${e.message}") }
        }
    }
}
