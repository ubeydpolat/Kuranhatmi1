/* Okuma modlarının sesli tanıtımı (01.01.2027, kullanıcı istedi): seçim penceresindeki her modun köşesinde küçük "i" işareti. Dokununca o modun ne işe yaradığını ve nasıl kullanıldığını
   yapay ses anlatır, yazısı da altında açılır; yeniden dokununca durur ve kapanır. Mod başlayınca, pencere kapanınca ya da ekrandan çıkınca ses kendiliğinden susar (kayda karışmasın).
   Kutular ve düğmenin yeri ezber.js: kareler, kareBagla (mikrofona dokununca ve ayete basılı tutunca çıkan iki pencere de oradan kurulur).
   Kayıtlar okuyus/anlat/t/<ad>.mp3. Bir yazı değişirse kaydı yeniden okutulur ve SUR artırılır (araç: proje klasöründeki mod-tanitim/arac/). Modun işleyişi değişirse yazısı da değişsin.
   HPModTanit: { dugme(anahtar, modun adı) → düğmenin yazısı, bagla(pencere), metinler() } */
(function () {
  "use strict";
  if (window.HPModTanit) return;
  var SUR = "20270101a", KOK = new URL("okuyus/anlat/t/", document.currentScript.src).href;
  var UY = "Program yanılabilir, hocanın yerini tutmaz.";
  var T = {
    kontrol: ["Okuyuşu düzelt: Sayfaya bakarak okursunuz, uygulama sizi dinler.", "Başla düğmesine dokunun ve açık sayfadan okuyun. Yanlış okunan kelime renklenir ve doğrusu ekranda gösterilir. Dönüp o kelimeyi düzeltebilirsiniz.", "Okumanız bitince Bitir düğmesine dokunun. İsterseniz yanlışlarınız size sesle, tek tek anlatılır.",
      "Tertil okuyuşta tecvide de bakılır. Hızlı okuyorsanız Seri okuyuşu seçin. Tecvid bilmiyorsanız Sade okuyuşu seçin.", UY],
    hafiz: ["Ezber dinlet: Ezberlediğiniz yeri uygulamaya dinletirsiniz.", "Başlayınca sayfanın yazısı kapanır, siz okudukça açılır. Yanlış okursanız ya da kelime atlarsanız uyarı sesi çalar ve doğrusu gösterilir. Hoca kaydı varsa doğrusunu hoca okur, siz oradan devam edersiniz.", "Takılıp durursanız sıradaki iki kelime hatırlatılır. Bitirince takıldığınız yerler gösterilir.",
      "Tertil okuyuşta tecvide de bakılır. Hızlı okuyorsanız Seri okuyuşu seçin. Tecvid bilmiyorsanız Sade okuyuşu seçin.", UY],
    ezber: ["Ezber yap: Yeni bir yeri hocayla tekrar ederek ezberlersiniz.", "Önce neyin okunacağını ve kaç kere tekrar edileceğini seçersiniz. Kısa bir yeri de seçebilirsiniz, bütün sayfayı da.", "Hoca okur, sonra sıra size gelir. Yazı kapanır, aynı yeri siz okursunuz. Yanlış okursanız uyarır, durursanız hatırlatır.",
      "Mikrofonsuz da çalışabilirsiniz. O zaman hoca okur, sizin tekrar etmeniz için bekler.", UY],
    kayit: ["Ses kaydet: Okuyuşunuzu yalnız kaydeder.", "Okurken kontrol, uyarı ve hatırlatma olmaz.", "Bitirince kaydınızı dinleyebilir, istediğiniz kişiye gönderebilirsiniz. İsterseniz okuyuşunuzu sonradan kontrol ettirebilirsiniz.", "Siz göndermedikçe kayıt telefonunuzda kalır."]
  };
  var DUR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>', CAL = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M7 4.500v15l12.500-7.500z"/></svg>';
  var ses = null, P = null, D = null;   /* P: açık yazı, D: düğmesi */
  function ciz() {
    if (!P) return; var c = !ses.paused && !ses.ended; D.classList.toggle("cal", c);
    P.querySelector("button").innerHTML = (c ? DUR : CAL) + "<span>" + (c ? "Durdur" : ses.ended || !ses.currentTime ? "Yeniden dinle" : "Devam et") + "</span>";
  }
  function sus() { if (ses) ses.pause(); }
  function kapat() { sus(); if (!P) return; P.remove(); D.classList.remove("cal"); D.setAttribute("aria-expanded", "false"); P = D = null; }
  function oynat() {
    try { if (window.HPSes && HPSes.durum()) HPSes.al().pause(); if (window.koDinle) koDinle.kapat(); } catch (e) {}
    var p = P; P.querySelector(".hy").textContent = ""; if (ses.error) ses.load();
    ses.play().catch(function (e) { if (P !== p || e && e.name === "AbortError") return; P.querySelector(".hy").textContent = "Ses açılamadı. İnternetinizi kontrol edin; yazısını okuyabilirsiniz."; ciz(); });
  }
  function ac(d) {
    var k = d.dataset.tn; kapat(); D = d; d.setAttribute("aria-expanded", "true");
    if (!ses) { ses = new Audio(); ["play", "pause", "ended"].forEach(function (o) { ses.addEventListener(o, ciz); }); }
    P = document.createElement("div"); P.className = "tnP"; P.innerHTML = '<div class="tnY"></div><p class="hy" role="status"></p><button type="button"></button>';
    T[k].forEach(function (y) { var e = document.createElement("p"); e.textContent = y; P.firstChild.appendChild(e); });
    d.parentNode.insertAdjacentElement("afterend", P); ses.src = KOK + k + ".mp3?v=" + SUR; ciz(); oynat();
    P.scrollIntoView({ block: "nearest" });
  }
  window.HPModTanit = {
    metinler: function () { return T; },
    dugme: function (k, ad) { return T[k] ? '<button type="button" class="tnD" data-tn="' + k + '" aria-expanded="false" aria-label="' + ad + ': nasıl kullanılır, sesli anlat"><b aria-hidden="true">i</b></button>' : ""; },
    bagla: function (p) {
      p.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.tn) { if (D === b) kapat(); else ac(b); }
        else if (P && P.contains(b)) { if (ses.paused) oynat(); else sus(); }
      });
      /* pencere nasıl kapanırsa kapansın (✕, geri tuşu, Başla) ses o anda susar */
      var g = new MutationObserver(function () { if (!p.isConnected) { g.disconnect(); if (D && p.contains(D)) kapat(); } }); setTimeout(function () { g.observe(document.body, { childList: true }); });
    }
  };
  document.addEventListener("visibilitychange", function () { if (document.hidden) sus(); });
  var st = document.createElement("style");
  st.textContent = ".ezP .tnB{position:relative}.ezP .tnB>.an.ok{min-height:84px}.ezP .tnB>.an.ok>svg{align-self:flex-start;margin-top:5px}.ezP .tnD{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;background:none;cursor:pointer}.ezP .tnB>.tnD{position:absolute;left:3px;bottom:2px}" +
    ".ezP .tnD b{display:grid;place-items:center;width:27px;height:27px;box-sizing:border-box;border:2px solid #245e4a;border-radius:50%;background:#fff;color:#245e4a;font:italic 800 1.05rem/1 Georgia,'Times New Roman',serif}.ezP .tnD[aria-expanded=true] b{background:#245e4a;color:#fff}.ezP .tnD.cal b{box-shadow:0 0 0 4px rgba(217,173,63,.6)}:root[data-theme=dark] .ezP .tnD b{border-color:#ffd766;background:#10241d;color:#ffd766}:root[data-theme=dark] .ezP .tnD[aria-expanded=true] b{background:#ffd766;color:#12211a}" +
    ".ezP .tnK{display:flex;align-items:center;justify-content:center;gap:4px;margin:2px 0 10px}.ezP .kutu .tnK .an.kc{margin:0 0 0 48px}" +
    ".ezP .tnP{margin:0 12px 10px;padding:10px 12px;border:1.5px solid rgba(217,173,63,.8);border-radius:13px;background:#fffdf6;color:#12211a}:root[data-theme=dark] .ezP .tnP{background:#10241d;color:#fff}.ezP .tnK+.tnP{margin:0 0 10px}.ezP .tnP p{margin:0 0 7px;text-align:left;font:500 1rem/1.45 system-ui,sans-serif}.ezP .tnP .tnY p:first-child{font-weight:700}.ezP .tnP .hy:empty{display:none}.ezP .tnP .hy{display:block;min-height:0;width:auto;border:0;font-weight:700;cursor:auto}" +
    ".ezP .tnP button{display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;margin:2px 0 0;padding:0 18px;border:1.5px solid #d9ad3f;border-radius:22px;background:#fbf0d6;color:#17493a;font:700 1rem/1 system-ui,sans-serif;cursor:pointer}:root[data-theme=dark] .ezP .tnP button{background:#364a3a;color:#ffd766}";
  document.head.appendChild(st);
})();
