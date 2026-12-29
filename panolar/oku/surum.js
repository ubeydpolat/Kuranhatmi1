/* Hatim Panoları – telefondaki Android uygulaması (Google Play: "Okuma Yerlerim") eskiyse ana ekranın üstünde
   "Uygulamanın yeni sürümü var · Güncelle · Sonra" kutusu çıkar. Sayfaların yenilikleri bununla ilgili değildir, onlar kendiliğinden gelir.
   Yüklü sürümü Chrome söyler (getInstalledRelatedApps; uygulama manifest.webmanifest'teki related_applications'ta yazılıdır).
   Söyleyemeyen telefonda (iPhone, bazı tarayıcılar) ve uygulama yerine tarayıcıdan girende hiçbir şey çıkmaz.
   surum.json: { son: Google Play'de ONAYLANMIŞ son sürüm, play: Google Play'e çıkmış sürümler,
                 yeni: { "sürüm": ["okuyucuya sade bir cümle", …] } }
     - Yeni sürüm Play'de onaylanınca "son" değiştirilir, aynı sürüm "play" listesine de eklenir. Onaylanmadan yazılmaz.
     - "play"de olmayan sürüme kutu çıkmaz: dosyadan (APK) kurulanın imzası farklıdır, Google Play onu güncelleyemez.
       1.0.7 hem Play'e çıktı hem dosya olarak verildi; bu yüzden listeye yazılmadı.
     - "yeni": kutudaki "Neler değişecek?" düğmesinin listesi. Kişinin sürümünden sonraki, "son"a kadar olan (o dahil) satırlar
       çıkar, dosyadaki sırayla (en işe yarayanı üste yazın); sonraki sürümün satırları önceden yazılabilir. Satır yoksa düğme çıkmaz. */
(function () {
  "use strict";
  var PAKET = "io.github.ubeydpolat.okuma", K = "hp_surum_sonra", GUN = 864e5, liste = document.getElementById("liste");
  if (!liste || !navigator.getInstalledRelatedApps || (window.HPMetin && HPMetin.KISITLI) || /[?&]onizleme=/.test(location.search)) return;
  if (!["fullscreen", "standalone", "minimal-ui"].some(function (m) { return matchMedia("(display-mode: " + m + ")").matches; })) return;
  function sonra(gun) { try { localStorage.setItem(K, JSON.stringify({ v: son, t: Date.now() + gun * GUN })); } catch (e) {} }
  function bekliyor() { try { var s = JSON.parse(localStorage.getItem(K)); return !!s && s.v === son && s.t > Date.now(); } catch (e) { return false; } }
  function eski(a, b) { a = a.split("."); b = b.split("."); for (var i = 0; i < 3; i++) if ((+a[i] || 0) !== (+b[i] || 0)) return (+a[i] || 0) < (+b[i] || 0); return false; }
  var son = "", neler = [], kutu = null, suruyor = false, sonBak = 0;
  function kaldir() { if (kutu) kutu.remove(); kutu = null; }
  /* Google Play uygulaması açılır; yoksa internet sayfası */
  function guncelle() {
    var d = "details?id=" + PAKET;
    sonra(1);   /* güncellenince kutu kendiliğinden kalkar; güncellenmediyse yarın yine hatırlatılır */
    kaldir();
    location.href = "intent://" + d + "#Intent;scheme=market;package=com.android.vending;S.browser_fallback_url=" + encodeURIComponent("https://play.google.com/store/apps/" + d) + ";end";
  }
  function goster() {
    if (kutu) return;
    var st = document.getElementById("surumStil");
    if (!st) {
      st = document.createElement("style"); st.id = "surumStil";
      st.textContent = "#surum{box-sizing:border-box;max-width:488px;margin:14px auto 0;width:calc(100% - 32px);padding:12px 14px;border:2px solid #d9ad3f;border-radius:14px;background:var(--kart);color:var(--ink);text-align:center}" +
        "#surum b{display:block;margin-bottom:10px;font-size:1.02rem}#surum div{display:flex;gap:10px}" +
        "#surum button{flex:1;min-height:46px;border-radius:12px;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:700 1rem/1.2 system-ui,sans-serif;cursor:pointer}#surum button.n{display:block;width:100%;margin:0 0 10px;background:transparent;color:inherit;border:1.5px solid var(--altin)}#surum ul{margin:0 0 12px;padding:0 0 0 22px;text-align:left;line-height:1.4}#surum ul[hidden]{display:none}#surum li+li{margin-top:6px}#surum button.s{flex:0 0 32%;background:transparent;color:inherit;border:1.5px solid var(--altin)}";
      document.head.appendChild(st);
    }
    kutu = document.createElement("section"); kutu.id = "surum"; kutu.setAttribute("aria-label", "Yeni sürüm");
    kutu.innerHTML = '<b>📲 Uygulamanın yeni sürümü var</b><button type="button" class="n" aria-expanded="false" aria-controls="surumNeler">Neler değişecek? ▾</button><ul id="surumNeler" hidden></ul><div><button type="button" class="s">Sonra</button><button type="button" class="g">Güncelle</button></div>';
    var n = kutu.querySelector(".n"), ul = kutu.querySelector("ul");
    if (neler.length) {
      neler.forEach(function (y) { var li = document.createElement("li"); li.textContent = y; ul.appendChild(li); });
      n.onclick = function () { ul.hidden = !ul.hidden; n.setAttribute("aria-expanded", String(!ul.hidden)); n.textContent = "Neler değişecek? " + (ul.hidden ? "▾" : "▴"); };
    } else { n.remove(); ul.remove(); }
    kutu.querySelector(".s").onclick = function () { sonra(3); kaldir(); };
    kutu.querySelector(".g").onclick = guncelle;
    liste.parentNode.insertBefore(kutu, liste);
  }
  function bak() {
    if (suruyor || document.hidden || navigator.onLine === false || Date.now() - sonBak < 5000) return;
    suruyor = true; sonBak = Date.now();
    navigator.getInstalledRelatedApps().then(function (A) {
      var u = (A || []).filter(function (x) { return x.platform === "play" && x.id === PAKET && x.version; })[0];
      if (!u) return kaldir();
      window.HPSurum = u.version;   /* aksaklık yazısına eklenir (bildirim.js) */
      return fetch("surum.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        son = String(j.son || ""); neler = [];
        Object.keys(j.yeni || {}).filter(function (v) { return eski(u.version, v) && !eski(son, v); })
          .forEach(function (v) { neler = neler.concat(j.yeni[v]); });
        if (son && (j.play || []).indexOf(u.version) >= 0 && eski(u.version, son) && !bekliyor()) goster(); else kaldir();
      });
    }).catch(function () {}).then(function () { suruyor = false; });
  }
  setTimeout(bak, 1500);   /* açılışı ağırlaştırmasın */
  document.addEventListener("visibilitychange", function () { if (!document.hidden) bak(); });
})();
