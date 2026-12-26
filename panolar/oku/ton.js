/* Okuma sayfalarının ortak renkleri (Evrad ve Hizbü'l-Hakaik listesi). kuran-oku ve risale-oku aynı tabloyu kendi içinde taşır; renk değişirse üçü birlikte değiştirilir */
/* Renk tonları: 🌙/☀️ düğmesine basılı tutunca gündüz ve gece için ayrı ton seçilir (hp_ton_g / hp_ton_k) */
window.HPTon = {
  on: (document.currentScript && document.currentScript.getAttribute("data-on")) || "", /* değişken adının öneki: panolar kendi --bg, --ust adlarını kullandığı için data-on="t-" ile yükler */
  g: [ { bg:"#FFF7EE", sayfa:"#FFF7EE", card:"#fffdf8", serit:"#FCE8CF", cerceve:"#E9CFA8", line:"#e8dcc2" },
       { bg:"#FFFFFF", sayfa:"#FFFFFF", card:"#FFFFFF", serit:"#F0F2EE", cerceve:"#D9DDD5", line:"#e3e6df" },
       { bg:"#EEF5EC", sayfa:"#EEF5EC", card:"#F7FBF5", serit:"#DBEAD4", cerceve:"#B7D2AE", line:"#cfe0c8" },
       { bg:"#F3E7CF", sayfa:"#F3E7CF", card:"#FAF2E3", serit:"#E8D5B0", cerceve:"#D3B784", line:"#e0cda6" },
       { bg:"#DFCAA3", sayfa:"#DFCAA3", card:"#F2E5CA", serit:"rgba(122,82,30,.13)", cerceve:"#B08C54", line:"#CBB388", kagit:1 } ],   /* eskitme kâğıt: dokusu ikon/kagit-eskitme.webp (oku/arka.js çizer) */
  k: [ { bg:"#173a31", sayfa:"#1d4538", card:"#22503f", serit:"rgba(150,210,170,.10)", cerceve:"#7a6a3a", line:"#3a6b59", ust:"#1f4a3d", ust2:"#2f6553" },
       { bg:"#1b2a40", sayfa:"#22324a", card:"#2b3d58", serit:"rgba(160,190,235,.10)", cerceve:"#7a6a3a", line:"#3c5272", ust:"#16344f", ust2:"#22466a" },
       { bg:"#121212", sayfa:"#1a1a1a", card:"#242424", serit:"rgba(255,255,255,.06)", cerceve:"#5a5040", line:"#3a3a3a", ust:"#1c1c1c", ust2:"#2a2a2a" },
       { bg:"#2a2118", sayfa:"#31271c", card:"#3a2e22", serit:"rgba(240,200,140,.09)", cerceve:"#7a6a3a", line:"#574634", ust:"#3a2c1e", ust2:"#4a3826" } ],
  sec: function (tur) { var v = tur === "k" ? 1 : 0; /* seçilmemişse gece lacivert (ana ekranla aynı) */ try { var x = localStorage.getItem(tur === "k" ? "hp_ton_k" : "hp_ton_g"); return x && this[tur][+x] ? +x : v; } catch (e) { return v; } },
  uygula: function () {
    var on = this.on, r = document.documentElement, t = r.getAttribute("data-theme"), tur = t === "dark" ? "k" : "g", o = this[tur][this.sec(tur)];
    ["bg","sayfa","card","serit","cerceve","line","ust","ust2"].forEach(function (k) { if (o[k]) r.style.setProperty("--" + on + k, o[k]); else r.style.removeProperty("--" + on + k); });
  }
};
HPTon.uygula();
/* düğmeyle ya da başka sayfada gece/gündüz değişince renkler de değişsin */
new MutationObserver(function () { HPTon.uygula(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
