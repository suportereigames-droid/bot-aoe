package com.reigames.botaoe

import android.content.Context
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Looper
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.*
import org.mozilla.javascript.Function
import org.xmlpull.v1.XmlPullParser
import org.xmlpull.v1.XmlPullParserFactory
import java.util.concurrent.CountDownLatch

/** Monta janelas flutuantes a partir do XML no estilo AutoX (frame, card, vertical, text, button, Switch...). */
object XmlUi {

    /** ScrollView que nunca passa de 85% da altura da tela (para o pop-up caber). */
    private val R_ARRASTAR = 0x7f0a7777
    class MaxScroll(c: Context) : ScrollView(c) {
        override fun onMeasure(w: Int, h: Int) {
            val max = (resources.displayMetrics.heightPixels * 0.85).toInt()
            super.onMeasure(w, View.MeasureSpec.makeMeasureSpec(max, View.MeasureSpec.AT_MOST))
        }
    }

    class Node(val tag: String, val attrs: Map<String, String>, val kids: MutableList<Node> = mutableListOf())

    private fun parse(xml: String): Node {
        val p = XmlPullParserFactory.newInstance().newPullParser()
        p.setInput(xml.reader())
        val pilha = ArrayDeque<Node>()
        var raiz: Node? = null
        while (p.next() != XmlPullParser.END_DOCUMENT) {
            when (p.eventType) {
                XmlPullParser.START_TAG -> {
                    val a = HashMap<String, String>()
                    for (i in 0 until p.attributeCount) a[p.getAttributeName(i)] = p.getAttributeValue(i)
                    val n = Node(p.name, a)
                    if (pilha.isEmpty()) raiz = n else pilha.last().kids.add(n)
                    pilha.addLast(n)
                }
                XmlPullParser.END_TAG -> pilha.removeLast()
            }
        }
        return raiz ?: throw IllegalArgumentException("XML vazio")
    }

    private fun dp(c: Context, v: Float) = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, c.resources.displayMetrics).toInt()
    private fun num(s: String) = s.replace(Regex("[a-z]+$"), "").trim().toFloatOrNull() ?: 0f
    private fun tam(c: Context, s: String?): Int = when {
        s == null || s == "auto" -> ViewGroup.LayoutParams.WRAP_CONTENT
        s == "*" -> ViewGroup.LayoutParams.MATCH_PARENT
        else -> dp(c, num(s))
    }
    private fun cor(s: String): Int = try { Color.parseColor(s) } catch (_: Exception) { Color.TRANSPARENT }
    private fun gravidade(s: String): Int {
        var g = 0
        s.split("|").forEach {
            g = g or when (it.trim()) {
                "center" -> Gravity.CENTER; "center_vertical" -> Gravity.CENTER_VERTICAL
                "center_horizontal" -> Gravity.CENTER_HORIZONTAL; "left", "start" -> Gravity.START
                "right", "end" -> Gravity.END; "top" -> Gravity.TOP; "bottom" -> Gravity.BOTTOM; else -> 0
            }
        }
        return g
    }
    private fun quatro(c: Context, s: String): IntArray {
        val v = s.trim().split(Regex("\\s+")).map { dp(c, num(it)) }
        return when (v.size) {
            1 -> intArrayOf(v[0], v[0], v[0], v[0])
            2 -> intArrayOf(v[0], v[1], v[0], v[1])
            3 -> intArrayOf(v[0], v[1], v[2], v[1])
            else -> intArrayOf(v[0], v[1], v[2], v[3])
        }
    }

    class Janela(val ctx: Context, val raiz: View, val ids: Map<String, View>, val rt: Runtime) {
        val wm = ctx.getSystemService(Context.WINDOW_SERVICE) as WindowManager
        val lp = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT,
            if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else @Suppress("DEPRECATION") WindowManager.LayoutParams.TYPE_PHONE,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        ).apply { gravity = Gravity.TOP or Gravity.START; x = 0; y = 0 }
        var aberta = true

        private fun <T> ui(f: () -> T): T {
            if (Looper.myLooper() == Looper.getMainLooper()) return f()
            var r: T? = null; val l = CountDownLatch(1)
            rt.main.post { try { r = f() } finally { l.countDown() } }
            l.await(); @Suppress("UNCHECKED_CAST") return r as T
        }
        private fun atualizar() { if (aberta) try { wm.updateViewLayout(raiz, lp) } catch (_: Exception) {} }

        fun ids(): Array<String> = ids.keys.toTypedArray()
        fun view(id: String): V = V(ids[id]!!, this)
        fun setPosition(x: Double, y: Double) = ui { lp.x = x.toInt(); lp.y = y.toInt(); atualizar() }
        fun setSize(w: Double, h: Double) = ui {
            lp.width = if (w < 0) w.toInt() else w.toInt().coerceAtLeast(1)
            lp.height = if (h < 0) h.toInt() else h.toInt().coerceAtLeast(1)
            raiz.visibility = if (w in 0.0..2.0) View.INVISIBLE else View.VISIBLE
            atualizar()
        }
        fun setTouchable(b: Boolean) = ui {
            lp.flags = if (b) lp.flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
            else lp.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
            atualizar()
        }
        fun getX(): Int = ui { lp.x }
        fun getY(): Int = ui { lp.y }
        // Arrastar a janela pelo view (ex.: a bolinha). Toque curto continua sendo clique.
        @android.annotation.SuppressLint("ClickableViewAccessibility")
        fun habilitarArrasto(v: View) {
            var sx = 0f; var sy = 0f; var lx = 0; var ly = 0; var moveu = false
            val limite = dp(v.context, 8f)
            v.setOnTouchListener { _, e ->
                when (e.actionMasked) {
                    android.view.MotionEvent.ACTION_DOWN -> { sx = e.rawX; sy = e.rawY; lx = lp.x; ly = lp.y; moveu = false; false }
                    android.view.MotionEvent.ACTION_MOVE -> {
                        val dx = e.rawX - sx; val dy = e.rawY - sy
                        if (!moveu && (Math.abs(dx) > limite || Math.abs(dy) > limite)) { moveu = true; v.isPressed = false; v.cancelLongPress() }
                        if (moveu) { lp.x = (lx + dx).toInt().coerceAtLeast(0); lp.y = (ly + dy).toInt().coerceAtLeast(0); atualizar() }
                        moveu
                    }
                    android.view.MotionEvent.ACTION_UP, android.view.MotionEvent.ACTION_CANCEL -> { if (moveu) { v.isPressed = false; true } else false }
                    else -> false
                }
            }
        }
        fun getWidth(): Int = ui { raiz.width }
        fun getHeight(): Int = ui { raiz.height }
        fun close() = ui { if (aberta) { aberta = false; try { wm.removeView(raiz) } catch (_: Exception) {} } }

        inner class V(val v: View, val j: Janela) {
            fun setText(t: String) = ui { (v as? TextView)?.text = t; Unit }
            fun getText(): String = ui { (v as? TextView)?.text?.toString() ?: "" }
            fun isChecked(): Boolean = ui { (v as? CompoundButton)?.isChecked ?: false }
            fun setChecked(b: Boolean) = ui { (v as? CompoundButton)?.isChecked = b; Unit }
            fun setVisibility(n: Double) = ui { v.visibility = n.toInt(); Unit }
            fun onClick(fn: Function) = ui { v.setOnClickListener { Thread { rt.chamar(fn) }.start() } }
            fun onLongClick(fn: Function) = ui { v.setOnLongClickListener { Thread { rt.chamar(fn) }.start(); true } }
        }
    }

    fun criar(c: Context, xml: String, rt: Runtime): Janela {
        val ids = LinkedHashMap<String, View>()
        val raiz = montar(c, parse(xml), ids)
        val j = Janela(c, raiz, ids, rt)
        ids.values.forEach { if (it.getTag(R_ARRASTAR) == true) j.habilitarArrasto(it) }
        j.wm.addView(raiz, j.lp)
        return j
    }

    private fun montar(c: Context, n: Node, ids: MutableMap<String, View>): View {
        val a = n.attrs
        val v: View = when (n.tag) {
            "vertical" -> LinearLayout(c).apply { orientation = LinearLayout.VERTICAL }
            "horizontal" -> LinearLayout(c).apply { orientation = LinearLayout.HORIZONTAL }
            "frame", "card" -> FrameLayout(c)
            "scroll" -> MaxScroll(c)
            "text" -> TextView(c).apply { setTextColor(Color.parseColor("#333333")) }
            "button" -> Button(c).apply { isAllCaps = false; minHeight = 0; minimumHeight = 0; setPadding(dp(c, 6f), 0, dp(c, 6f), 0) }
            "Switch", "switch" -> Switch(c)
            "checkbox" -> CheckBox(c)
            "input" -> EditText(c)
            else -> FrameLayout(c)
        }
        a["id"]?.let { ids[it] = v }
        if (a["arrastar"] == "true") v.setTag(R_ARRASTAR, true)
        if (v is TextView) {
            a["text"]?.let { v.text = it }
            a["textSize"]?.let { v.setTextSize(TypedValue.COMPLEX_UNIT_SP, num(it)) }
            a["textColor"]?.let { v.setTextColor(cor(it)) }
            if (a["textStyle"] == "bold") v.setTypeface(v.typeface, Typeface.BOLD)
            a["gravity"]?.let { v.gravity = gravidade(it) }
        } else if (v is LinearLayout) {
            a["gravity"]?.let { v.gravity = gravidade(it) }
        }
        if (n.tag == "card") {
            v.background = GradientDrawable().apply {
                setColor(cor(a["cardBackgroundColor"] ?: "#FFFFFFFF"))
                cornerRadius = dp(c, num(a["cardCornerRadius"] ?: "8")).toFloat()
            }
            v.elevation = dp(c, num(a["cardElevation"] ?: "4")).toFloat()
            v.clipToOutline = true
        }
        if (n.tag == "button") {
            val estilo = a["style"] ?: ""
            when {
                a["bg"] != null -> v.background = GradientDrawable().apply { setColor(cor(a["bg"]!!)); cornerRadius = dp(c, 10f).toFloat() }
                estilo.contains("Borderless") -> v.setBackgroundColor(Color.TRANSPARENT)
                estilo.contains("Colored") -> { v.background = GradientDrawable().apply { setColor(Color.parseColor("#2E7D32")); cornerRadius = dp(c, 6f).toFloat() }; (v as Button).setTextColor(Color.WHITE) }
            }
        } else a["bg"]?.let { v.setBackgroundColor(cor(it)) }
        a["padding"]?.let { val p = quatro(c, it); v.setPadding(p[0], p[1], p[2], p[3]) }
        when (a["visibility"]) { "gone" -> v.visibility = View.GONE; "invisible" -> v.visibility = View.INVISIBLE }

        if (v is ViewGroup) for (k in n.kids) {
            val kv = montar(c, k, ids)
            val ka = k.attrs
            val w = tam(c, ka["w"] ?: if (v is LinearLayout && v.orientation == LinearLayout.VERTICAL || v is ScrollView) "*" else null)
            val h = tam(c, ka["h"])
            val lp: ViewGroup.MarginLayoutParams = if (v is LinearLayout) LinearLayout.LayoutParams(w, h).apply {
                ka["layout_weight"]?.let { weight = num(it); if (v.orientation == LinearLayout.HORIZONTAL) width = 0 }
            } else FrameLayout.LayoutParams(w, h)
            ka["margin"]?.let { val m = quatro(c, it); lp.setMargins(m[0], m[1], m[2], m[3]) }
            ka["marginTop"]?.let { lp.topMargin = dp(c, num(it)) }
            ka["marginBottom"]?.let { lp.bottomMargin = dp(c, num(it)) }
            ka["marginLeft"]?.let { lp.leftMargin = dp(c, num(it)) }
            ka["marginRight"]?.let { lp.rightMargin = dp(c, num(it)) }
            v.addView(kv, lp)
        }
        return v
    }
}
