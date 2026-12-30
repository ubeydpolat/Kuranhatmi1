/* Hatim Panoları – okuma uygulaması: günlük özet bildirimi (Gençler ve Aile takibi).
   İsteğe bağlıdır, ikisi ayrı ayrı açılır: Gençler sayfasında (yalnız yönetici) ve ☰ Menü → Aile takibi'nde (yalnız ebeveyn).
   Gençler başlangıçta açıktır (yönetici kapatabilir), Aile takibi kapalıdır.
   Saat AKSAM'dan sonra o günün, daha önce ise dünün özeti çıkar. Uygulama açılınca (ya da uygulamaya dönülünce) altta küçük bir bildirim görünür:
   dokununca içerik penceresi açılır, ✕ açmadan kapatır. İkisinde de o günün bildirimi bir daha çıkmaz; dokunulmazsa sonraki açılışta yine görünür.
   Gençler özeti ayrıca 🔔 Bildirimler'e düşer ve orada durur (yonetici.js: raporAl, gunRapor).
   İçerik: yonetici.js gencOzet, aile.js gunOzet → { alt, h, dugme, git }; gösterilecek bir şey yoksa null.
   Günlük kart, pencere ya da başka sayfa açıkken görünmez; "Yenilik uygulandı" haberi (guncel.js #hpGuncel) varsa onun üstünde durur.
   hp_gunoz: { genc: 1|0, aile: 1|0 } (yoksa başlangıç hâli) · hp_gunoz_gor: { genc: gün, aile: gün } kapatılan son özet */
(function () {
  "use strict";
  var ana = document.getElementById("liste"); if (!ana || window.HP_PANO_ONIZ || /[?&]onizleme=/.test(location.search)) return;
  var AKSAM = 21, TUR = { genc: ["🌱", "Gençler"], aile: ["👨‍👩‍👧", "Aile takibi"] };
  var LSj = function (k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
  var LSs = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ILK = { genc: 1, aile: 0 }, acik = function (t) { var v = LSj("hp_gunoz")[t]; return !!(v == null ? ILK[t] : v) && (t !== "genc" || !!localStorage.getItem("hp_key")); };
  var bugun = function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  var gunu = function () { return bugun() - (new Date().getHours() >= AKSAM ? 0 : 1); };   /* özeti gösterilecek gün */
  var kaynak = function (t) { var K = t === "genc" ? window.HPYon : window.HPAile; return K && K.gunOzet; };
  var kutu = null, B = {}, suren = {}, son = {}, dene = {};   /* B: ekrandaki bildirimler { gun, e } */

  var st = document.createElement("style");
  st.textContent = "#gunOz{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:55;width:min(420px,calc(100vw - 20px));display:flex;flex-direction:column;gap:8px}#gunOz[hidden]{display:none}" +
    "#gunOz>div{display:flex;align-items:stretch;background:#245e4a;color:#fff;border:1px solid #d9ad3f;border-radius:18px;box-shadow:0 4px 16px rgba(0,0,0,.3);font:400 14px/1.35 system-ui,sans-serif;animation:goG .3s ease-out}@keyframes goG{from{transform:translateY(16px);opacity:0}}" +
    "#gunOz button{margin:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}#gunOz .a{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:10px 4px 10px 12px}#gunOz .a>span:last-child{flex:1;min-width:0}" +
    "#gunOz .a b{display:block;font-size:15px}#gunOz .a small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13.5px;color:#f3e3b5;overflow-wrap:anywhere}#gunOz .x{flex:none;width:46px;text-align:center;font-size:16px;font-weight:600}" +
    ".goK{margin:8px 0;padding:10px 12px;border:1.5px solid #d9ad3f;border-radius:14px}.goK p{display:flex;gap:8px;margin:0 0 4px;font-size:1.05rem}.goK p b{flex:1;min-width:0;overflow-wrap:anywhere}.goK em{font-style:normal;font-weight:700;white-space:nowrap}.goK ul{list-style:none;margin:0;padding:0}.goK li{display:flex;gap:10px;padding:5px 0;font-size:.93rem;line-height:1.35}.goK li>b{flex:none}.goK li>span{flex:1;min-width:0;overflow-wrap:anywhere}.goM{display:flex;gap:8px;margin-top:8px}.goM button{flex:1;min-height:44px;padding:4px 8px;border-radius:999px;border:1.5px solid #d9ad3f;background:transparent;color:inherit;font:inherit;font-size:.93rem;font-weight:650;cursor:pointer}.goM button:first-child{background:#245e4a;border-color:#245e4a;color:#fff}.hpAyarK .goD{width:100%;margin-top:10px}";
  document.head.appendChild(st);

  function kapat(t) { var b = B[t]; if (!b) return; var G = LSj("hp_gunoz_gor"); G[t] = b.gun; LSs("hp_gunoz_gor", G); kaldir(t); }
  function kaldir(t) { if (B[t]) { B[t].e.remove(); delete B[t]; } if (kutu && !kutu.childElementCount) { kutu.remove(); kutu = null; } }
  function ad(t, gun) { return TUR[t][1] + ": " + (gun === bugun() ? "bugünün" : gun === bugun() - 1 ? "dünün" : "günün") + " özeti"; }
  function ac(t) {
    var b = B[t]; if (!b || !window.HPBild) return;
    if (t === "genc") { kapat(t); HPYon.gunRapor(b.gun); return; }   /* yönetici sayfası olarak açılır; aynı özet 🔔 Bildirimler'de de durur (yonetici.js) */
    var P = HPBild.pencere(ad(t, b.gun), 1), d = document.createElement("button"); P.ic.innerHTML = b.o.h;
    if (b.gun === bugun()) P.ic.insertAdjacentHTML("afterbegin", '<p class="not" style="text-align:center">Saat ' + b.saat + " itibarıyla</p>");
    d.type = "button"; d.className = "goD"; d.textContent = b.o.dugme; d.onclick = function () { P.kapa(); b.o.git(); }; P.ic.appendChild(d);
    kapat(t);
  }
  function koy(t, gun, o) {
    kaldir(t);
    if (!kutu) { kutu = document.createElement("div"); kutu.id = "gunOz"; kutu.setAttribute("role", "status"); kutu.hidden = true; document.body.appendChild(kutu); izle(); }
    var e = document.createElement("div"), s = new Date();
    e.innerHTML = '<button type="button" class="a">' + (window.HPSimge ? HPSimge(TUR[t][0]) : TUR[t][0]) + "<span><b>" + ad(t, gun) + "</b><small>" + esc(o.alt) + '</small></span></button><button type="button" class="x" aria-label="Açmadan kapat">✕</button>';
    e.querySelector(".a").onclick = function () { ac(t); }; e.querySelector(".x").onclick = function () { kapat(t); };
    B[t] = { gun: gun, e: e, o: o, saat: ("0" + s.getHours()).slice(-2) + "." + ("0" + s.getMinutes()).slice(-2) }; kutu.appendChild(e); yerlestir();
  }
  function mesgul() {
    var y = document.getElementById("yeral");
    return ana.getAttribute("data-ekran") === "giris" || (y && !y.hidden) || (window.HPKurAcik && HPKurAcik()) || !!document.querySelector("#gKart,.hpAyar,.hpSoru,.yonK,.yonSoru,.kpanel,dialog[open]");
  }
  function yerlestir() {
    if (!kutu) return; kutu.hidden = mesgul();
    var g = document.getElementById("hpGuncel"), r = g && g.getBoundingClientRect(); kutu.style.bottom = r && r.height ? innerHeight - r.top + 8 + "px" : "";
  }
  function izle() { var z = setInterval(function () { if (kutu) yerlestir(); else clearInterval(z); }, 500); }

  function bak(t) {
    if (!acik(t)) return kaldir(t);
    var gun = gunu(), f = kaynak(t);
    if (!f) {   /* yonetici.js sayfadan sonra yüklenir; zayıf bağlantıda geç gelebilir */
      dene[t] = (dene[t] || 0) + 1; if (dene[t] <= 60) setTimeout(function () { bak(t); }, 2000); return;
    }
    if (document.hidden || suren[t] || LSj("hp_gunoz_gor")[t] >= gun || (B[t] && B[t].gun === gun) || (son[t] && son[t].gun === gun && Date.now() - son[t].z < 6e5)) return;
    kaldir(t); suren[t] = 1; son[t] = { gun: gun, z: Date.now() };   /* boşsa 10 dakikadan önce yeniden sorulmaz; alınamazsa 20 saniye arayla en çok 5 kez daha denenir */
    f(gun).then(function (o) { if (o && acik(t) && gun === gunu() && !(LSj("hp_gunoz_gor")[t] >= gun)) koy(t, gun, o); }).catch(function () { delete son[t]; dene[t + gun] = (dene[t + gun] || 0) + 1; if (dene[t + gun] <= 5) setTimeout(function () { bak(t); }, 20000); }).then(function () { suren[t] = 0; });
  }
  function hepsi() { bak("genc"); bak("aile"); }
  window.HPGunOz = {
    AKSAM: AKSAM,
    TARIF: "Uygulamayı açtığınızda, akşam 9’dan sonra o günün, daha önce dünün özeti küçük bir bildirim olarak çıkar. Dokununca açılır, ✕ ile açmadan kapatılır.",
    acik: acik, sec: function (t, v) { var A = LSj("hp_gunoz"); A[t] = v ? 1 : 0; LSs("hp_gunoz", A); delete son[t]; bak(t); }
  };
  setTimeout(hepsi, 2500);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(hepsi, 800); });
  addEventListener("pageshow", function (e) { if (e.persisted) setTimeout(hepsi, 800); });
})();
