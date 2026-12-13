/* Hatim Panoları – okuma sayfalarında sağ üstteki "🔗 Linki kopyala" düğmesi.
   WhatsApp'ın tarayıcısında uygulama yükleme olmadığından link kopyalanıp Chrome'a yapıştırılır. */
window.HPKopya = function (btn, linkVer) {
  if (!btn) return;
  var ilk = btn.innerHTML, zam = 0;
  var bildir = function (m) { btn.innerHTML = m; clearTimeout(zam); zam = setTimeout(function () { btn.innerHTML = ilk; }, 2500); };
  btn.onclick = function () {
    var u = ""; try { u = linkVer ? linkVer() : ""; } catch (e) {} if (!u) u = location.href.split("#")[0];
    var tamam = function () { bildir(btn.getAttribute("data-ok") || "✓ Kopyalandı"); };
    var eski = function () {
      var t = document.createElement("textarea"); t.value = u; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.top = "0"; t.style.opacity = "0";
      document.body.appendChild(t); t.select(); try { t.setSelectionRange(0, u.length); } catch (e) {}
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} document.body.removeChild(t);
      if (ok) tamam(); else { try { window.prompt("Linki kopyalayın:", u); } catch (e) {} }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(tamam, eski); else eski();
  };
};
