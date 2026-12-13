/* Hatim Panoları – "Uygulama yap" düğmesi (okuma sayfaları ortak).
   "Uygulama yap": WhatsApp gibi uygulama içi tarayıcılarda yükleme seçeneği yoktur; o zaman sayfa Chrome'da açılır.
   Chrome yükleme penceresini verirse doğrudan o açılır; vermezse kısa tarif gösterilir. Yüklüyken düğme görünmez. */
window.HPYukle = function (btn, sakla) {
  var ua = navigator.userAgent || "";
  var android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var icTarayici = /WhatsApp|FBAN|FBAV|FB_IAB|Instagram|Telegram|Line\/|; wv\)/i.test(ua) || (ios && !/Safari\//.test(ua));
  /* Uygulama içi tarayıcılar (WhatsApp vb.) kendini "yüklü uygulama" gibi gösterebilir; onlarda düğme hep kalır */
  /* WhatsApp'ın tarayıcısı kendini "yüklü uygulama" gibi gösterebildiği için buna bakılmaz;
     yalnız ana ekran simgesinden açılış (?app=1, aynı sekmede sürer) ve iPhone'daki gerçek ana ekran uygulaması sayılır */
  try { if (/[?&]app=1/.test(location.search)) sessionStorage.setItem("hp_app", "1"); } catch (e) {}
  var yuklu = navigator.standalone === true; try { yuklu = yuklu || sessionStorage.getItem("hp_app") === "1"; } catch (e) {}
  if (yuklu) { if (btn) btn.style.display = "none"; return; }
  var chromeDegil = android && (/SamsungBrowser|MiuiBrowser|HeyTap|OPR\/|EdgA|Firefox|YaBrowser|HuaweiBrowser|UCBrowser/i.test(ua));
  var istem = window.__ykIstem || null;
  if (!btn) return;
  if (!document.getElementById("ykStil")) {
    var st = document.createElement("style"); st.id = "ykStil";
    st.textContent = '#ykPan{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.45);display:none;-webkit-box-align:end;align-items:flex-end;-webkit-box-pack:center;justify-content:center;z-index:9999;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '#ykPan>div{background:#fff8ee;color:#1d2a24;width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom));text-align:left}' +
      '#ykPan h2{margin:0 0 10px;font-size:1.1rem}#ykPan p{margin:0 0 8px}#ykPan ol{margin:0 0 14px;padding-left:22px}#ykPan li{margin:6px 0}' +
      '#ykPan .bt{display:block;width:100%;margin-top:8px;padding:13px;border-radius:12px;border:0;font:600 1rem system-ui,sans-serif;cursor:pointer}' +
      '#ykPan .ana{background:#0f3d2e;color:#fff}#ykPan .ikinci{background:transparent;color:#6b5b45;border:1px solid #e7cfa9}';
    document.head.appendChild(st);
  }
  var pan = document.createElement("div"); pan.id = "ykPan"; pan.setAttribute("role", "dialog"); pan.innerHTML = "<div></div>";
  document.body.appendChild(pan); var ic = pan.firstChild;
  var goster = function () { btn.style.display = ""; if (btn.id === "yukle") { btn.style.display = "block"; btn.parentNode.classList.add("ykl"); } };
  var kapat = function () { pan.style.display = "none"; };
  pan.addEventListener("click", function (e) { if (e.target === pan) kapat(); });
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); istem = e; goster(); });
  window.addEventListener("appinstalled", function () { btn.style.display = "none"; kapat(); });
  /* Uygulama içi tarayıcıdan kaçış: "intent:https://…#Intent;end" telefonun varsayılan tarayıcısında açar (dokunarak tetiklenmeli) */
  var disLinki = function () { return "intent:" + location.href.split("#")[0] + "#Intent;end"; };
  var chromeLinki = function () {
    var adres = location.host + location.pathname + location.search;
    return "intent://" + adres + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent("https://" + adres) + ";end";
  };
  var panel = function (html) { ic.innerHTML = html + '<button class="bt ikinci" type="button" id="ykKapat">Kapat</button>'; pan.style.display = "flex"; document.getElementById("ykKapat").onclick = kapat; };
  btn.onclick = function () {
   try {
    if (sakla) try { sakla(); } catch (e) {}
    if (istem) { istem.prompt(); istem.userChoice.then(function (c) { if (c && c.outcome === "accepted") btn.style.display = "none"; istem = null; }); return; }
    if (android && !chromeDegil) {
      panel('<h2>Uygulama yapmak için Chrome\'da açın</h2>' +
        '<p>WhatsApp\'ın kendi tarayıcısında uygulama yapma seçeneği yok; sayfayı Chrome\'da açmak gerekiyor:</p>' +
        '<ol><li>Sağ üstteki <b>⋮</b> (üç nokta) menüsüne dokunun.</li><li><b>“Tarayıcıda aç”</b> / <b>“Chrome\'da aç”</b> seçin.</li>' +
        '<li>Chrome\'da yine <b>📲 Uygulama yap</b> düğmesine basın.</li></ol>' +
        '<a class="bt ana" id="ykChrome" style="text-align:center;text-decoration:none" href="' + disLinki() + '">🌐 Tarayıcıda aç</a>' +
        '<a class="bt ikinci" id="ykChrome2" style="text-align:center;text-decoration:none" href="' + chromeLinki() + '">Chrome\'da aç</a>' +
        '<button class="bt ikinci" type="button" id="ykKopya">🔗 Linki kopyala</button>' +
        '<p id="ykNot" style="font-size:.85rem;color:#6b5b45;margin:8px 0 0">Menüde seçenek yoksa: linki kopyalayıp Chrome\'un adres çubuğuna yapıştırın.<br>Zaten Chrome\'daysanız: <b>⋮</b> → <b>“Uygulamayı yükle”</b> / <b>“Ana ekrana ekle”</b>.</p>');
      document.getElementById("ykKopya").onclick = function () {
        var u = location.href.split("#")[0], not = document.getElementById("ykNot"), b = this;
        var tamam = function () { b.textContent = "✓ Kopyalandı — Chrome'u açıp adres çubuğuna yapıştırın"; };
        var eski = function () { var t = document.createElement("textarea"); t.value = u; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
          var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} document.body.removeChild(t);
          if (ok) tamam(); else not.innerHTML = "Kopyalanamadı. Linki elle seçin:<br><span style=\"word-break:break-all;user-select:all\">" + u.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>"; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(tamam, eski); else eski();
      };
      return;
    }
    if (ios && icTarayici) {
      panel('<h2>Uygulama yapmak için Safari\'de açın</h2><ol><li>Sağ üstteki <b>⋯</b> (veya pusula) simgesine dokunun, <b>“Safari\'de aç”</b> seçin.</li><li>Safari\'de alttaki <b>Paylaş</b> (⬆︎) simgesine dokunun.</li><li><b>“Ana Ekrana Ekle”</b> → <b>Ekle</b>.</li></ol>');
      return;
    }
    if (ios) { panel('<h2>Ana ekrana ekleyin</h2><ol><li>Alttaki (veya adres çubuğundaki) <b>Paylaş</b> (⬆︎) simgesine dokunun.</li><li><b>“Ana Ekrana Ekle”</b> → <b>Ekle</b>.</li></ol>'); return; }
    if (chromeDegil) {
      panel('<h2>Ana ekrana ekleyin</h2><ol><li>Tarayıcı menüsünü (<b>⋮</b> veya <b>≡</b>) açın.</li><li><b>“Ana ekrana ekle”</b> / <b>“Sayfayı ekle → Ana ekran”</b> seçin.</li></ol><p>En sorunsuz yol Chrome\'dur:</p><button class="bt ana" type="button" id="ykChrome">Chrome\'da aç</button>');
      document.getElementById("ykChrome").onclick = function () { location.href = chromeLinki(); };
      return;
    }
    panel('<h2>Uygulama yapın</h2><ol><li>Sağ üstteki <b>⋮</b> menüsüne dokunun.</li><li><b>“Uygulamayı yükle”</b> veya <b>“Ana ekrana ekle”</b> seçin.</li><li>Çıkan pencerede <b>Yükle</b> / <b>Ekle</b>\'ye basın.</li></ol><p style="font-size:.85rem;color:var(--soft)">Sonra ana ekrandaki <b>Okuma</b> simgesinden açabilirsiniz; adınız ve yerleriniz hatırlanır.</p>');
   } catch (e) { if (android) location.href = chromeLinki(); }
  };
  /* Düğme her cihazda görünsün (yükleme penceresi gelmese bile tarif/Chrome'da aç işe yarar). */
  goster();
};
