/* Hatim Panoları – okuyuş raporunun sesli genel değerlendirmesi (1.1.2027, kullanıcı istedi: "Rapora tıklayınca sesli olarak genel bir değerlendirme yapsın").
   Rapor açılınca (rapor.js: goster) değerlendirme hem yazılır hem yapay sesle okunur. Telefonda ses üretilmez: her cümle önceden okutulmuş bir kayıttır, rapora göre seçilip arka arkaya çalınır.
   Cümleler: metinler() → { ad: yazı }; kayıtları okuyus/anlat/g/<ad>.mp3. Bir cümle değişirse kaydı yeniden okutulur ve SUR artırılır (araç: proje klasöründeki okuyus-raporu/arac/seslendir.py).
   Harfin nasıl çıktığını anlatan cümleler Kontrol modunun kayıtlarıdır (okuyus/anlat/200-224.mp3).
   Puan verilmez, program yanılabileceği her seferinde söylenir. hp_rapor_ses: "0" ise kendiliğinden okumaz, düğmeyle okur. */
(function () {
  "use strict";
  if (window.HPDeger) return;
  var SUR = "20270101a", KOK = document.currentScript ? new URL("okuyus/anlat/", document.currentScript.src).href : "";
  var HRF = { "ء": "hemze", "ب": "be", "ت": "te", "ث": "peltek se", "ج": "cim", "ح": "ha", "خ": "hı", "د": "dal", "ذ": "zel", "ر": "ra", "ز": "ze", "س": "sin", "ش": "şın", "ص": "sad", "ض": "dad", "ط": "tı", "ظ": "zı", "ع": "ayn", "غ": "gayn", "ف": "fe", "ق": "kaf", "ك": "kef", "ل": "lam", "م": "mim", "ن": "nun", "ه": "he", "و": "vav", "ي": "ye" };
  /* harfin çıkışı: [kayıt no, yazısı] (Kontrol modundaki cümlenin aynısı) */
  var CIK = { "ض": [200, "Dilin yan kenarı üst azı dişlerine değer, ses kalındır."], "ظ": [201, "Dil ucu, üst ön dişlerin ucuna değer. Ses kalındır."], "ذ": [202, "Dil ucu, üst ön dişlerin ucuna değer. Ses incedir."], "ث": [203, "Dil ucu, üst ön dişlerin ucuna değer. Ses ince ve üflemelidir."], "ص": [204, "Sin gibi çıkar ama kalındır, dilin arkası yükselir."], "س": [205, "İnce ve ıslıklıdır."], "ز": [206, "Sin gibi çıkar ama titreşimlidir, incedir."], "ط": [207, "Dil ucu, üst ön dişlerin köküne değer. Ses kalındır."], "ت": [208, "Dil ucu, üst ön dişlerin köküne değer. Ses incedir."], "د": [209, "Dil ucu, üst ön dişlerin köküne değer. Ses incedir."], "ع": [210, "Boğazın ortasından, sıkılarak çıkar."], "ح": [211, "Boğazın ortasından, hışırtısız ve nefesli çıkar."], "ه": [212, "Göğse yakın, boğazın dibinden hafifçe çıkar."], "ء": [213, "Boğazın dibinden, sesi kesip bırakarak çıkar."], "ق": [214, "Dilin en dibi üst damağa değer, ses kalındır."], "ك": [215, "Kaf harfinin biraz önünden çıkar, ses incedir."], "م": [216, "Dudaklar kapanarak çıkar."], "ب": [217, "Dudaklar kapanıp açılarak çıkar."], "ف": [218, "Üst ön dişler, alt dudağın içine değer."], "و": [219, "Dudaklar yuvarlanarak çıkar, birbirine değmez."], "ن": [220, "Dil ucu üst diş etine değer, ses genizden gelir."], "ل": [221, "Dil ucu, üst diş etine değer."], "ر": [222, "Dil ucu, üst diş etine değip titrer."], "غ": [223, "Boğazın ağza yakın yerinden, titreşimli ve kalın çıkar."], "خ": [224, "Boğazın ağza yakın yerinden, hırıltılı ve kalın çıkar."] };
  /* en çok takılınan cins (rapor.js: TUR adlarıyla): [kısa ad, birinci sıradaysa, ikinci sıradaysa] */
  var CINS = {
    "Harekeler": ["hareke", "En çok harekelerde takıldınız.", "Bir de harekelere dikkat edin."],
    "Yutulan harfler": ["yutharf", "En çok, harflerin yutulduğu yerlerde uyarı çıktı.", "Bir de harfleri yutmamaya dikkat edin."],
    "Yutulan harekeler": ["yuthar", "En çok, harekelerin yutulduğu yerlerde uyarı çıktı.", "Bir de harekeleri yutmamaya dikkat edin."],
    "Fazladan okunanlar": ["fazla", "En çok, fazladan okunan seslerde uyarı çıktı.", "Bir de fazladan ses eklememeye dikkat edin."],
    "Atlanan kelimeler": ["atla", "En çok, kelime atladığınız yerlerde uyarı çıktı.", "Bir de kelime atlamamaya dikkat edin."],
    "Yanlış okunan kelimeler": ["yanlis", "En çok, başka kelime okuduğunuz yerlerde uyarı çıktı.", "Bir de birbirine benzeyen kelimelere dikkat edin."],
    "Hatırlatılan yerler": ["hatir", "En çok, durup hatırlatma beklediğiniz yerler oldu.", "Bir de hatırlatma yapılan yerleri tekrar edin."],
    "Şeddeler": ["sedde", "En çok şeddelerde takıldınız.", "Bir de şeddelere dikkat edin."],
    "Kısa kalan uzatmalar": ["kisa", "En çok, kısa kalan uzatmalarda uyarı çıktı.", "Bir de uzatmaları kısa kesmemeye dikkat edin."],
    "Fazla uzatılanlar": ["uzun", "En çok, fazla uzattığınız yerlerde uyarı çıktı.", "Bir de kısa heceleri uzatmamaya dikkat edin."],
    "Gunne": ["gunne", "En çok gunnede takıldınız.", "Bir de gunneye dikkat edin."],
    "İhfa": ["ihfa", "En çok ihfada takıldınız.", "Bir de ihfaya dikkat edin."],
    "İklab": ["iklab", "En çok iklabda takıldınız.", "Bir de iklaba dikkat edin."],
    "İzhar": ["izhar", "En çok izharda takıldınız.", "Bir de izhara dikkat edin."],
    "İdgam": ["idgam", "En çok idgamda takıldınız.", "Bir de idgama dikkat edin."],
    "Kalkale": ["kalkale", "En çok kalkalede takıldınız.", "Bir de kalkaleye dikkat edin."]
  };
  var SOZ = {
    temiz: "Mâşâallah, program hiçbir yerde uyarmadı.",
    iyi: "Mâşâallah, okuyuşunuz genel olarak güzel.",
    orta: "Okuyuşunuz genel olarak iyi, biraz daha dikkatle daha da güzel olacak.",
    zor: "Bu okuyuşta zorlandığınız yerler olmuş, tekrar ettikçe kolaylaşır.",
    cok: "Kırktan fazla yerde uyarı çıktı.",
    hepdz: "Kelimelerde, harekelerde ve harflerde uyarı çıkmadı.",
    temeldz: "Kelimelerde ve harekelerde uyarı çıkmadı.",
    harfdz: "Harflerin seslerinde uyarı çıkmadı.",
    uzatdz: "Uzatmalarınız yerinde.",
    ezberdz: "Atlanan ya da değişen kelime görülmedi.",
    hatirdz: "Hiç hatırlatma gerekmedi.",
    dagi: "Uyarılar ayrı ayrı yerlerde, belli bir harfte toplanmıyor.",
    az: "Önceki okuyuşlarınıza göre daha az uyarı çıktı, ilerliyorsunuz.",
    ayni: "Önceki okuyuşlarınızla aynı seviyede.",
    fazla: "Önceki okuyuşlarınızdan biraz fazla uyarı çıktı. Yeni yerler okurken bu tabiidir.",
    "u-t": "Tertil okuyuşuna göre bakıldı.",
    "u-s": "Seri okuyuşa göre bakıldı.",
    "u-m": "Sade okuyuşa göre bakıldı.",
    duzel: "Daha önce takıldığınız bazı yerleri bu defa düzgün okudunuz.",
    son: "Program yanılabilir, imkân buldukça bir hocaya da okuyun. Allah kabul etsin."
  };
  var BIR = " bir iki üç dört beş altı yedi sekiz dokuz".split(" "), ON = " on yirmi otuz kırk".split(" ");
  function rakam(n) { var t = [ON[Math.floor(n / 10)], BIR[n % 10]].filter(Boolean).join(" "); return t.charAt(0).replace("i", "İ").toUpperCase() + t.slice(1); }
  var M = null;
  function metinler() {
    if (M) return M; M = {}; var k;
    for (k in SOZ) M[k] = SOZ[k];
    M.n1 = "Yalnız bir yerde uyarı çıktı."; for (k = 2; k <= 40; k++) M["n" + k] = rakam(k) + " yerde uyarı çıktı.";
    Object.keys(HRF).forEach(function (h, i) { M["h" + i] = "En çok " + HRF[h] + " harfinde takıldınız."; M["j" + i] = "Ayrıca " + HRF[h] + " harfine dikkat edin."; });
    for (k in CINS) { M["c-" + CINS[k][0]] = CINS[k][1]; M["d-" + CINS[k][0]] = CINS[k][2]; }
    return M;
  }
  /* b: { kel: kelime, sf: sayfa, n: uyarı çıkan yer, mod: "k"|"h"|"e", us: hangi okuyuşa göre (yalnız Kontrol modu: "t"|"s"|"m"), seri: uzatma ölçüsü gevşek mi, temel, harf, uzat, ezber, hatir: o bölümün yer sayısı, T: [{ ad, harf, n }] çoktan aza, bu, on: sayfa başına şimdi / önceki (yoksa null), dy: düzelen yer, kn: okurken dönüp düzelttiği yer } → [[kayıt, yazı]] */
  function cumleler(b) {
    var C = metinler(), L = [], ek = function (k) { if (C[k]) L.push(["g/" + k, C[k]]); }, v = b.n / Math.max(b.sf, .5), T = b.T.filter(function (t) { return t.n > 1 && (t.harf ? HRF[t.harf] : CINS[t.ad]); }), g = function (t, i) { return t.harf ? (i ? "j" : "h") + Object.keys(HRF).indexOf(t.harf) : (i ? "d-" : "c-") + CINS[t.ad][0]; };
    if (b.us) ek("u-" + b.us);
    if (!b.n) ek(b.kn ? "iyi" : "temiz");   /* yanılıp kendi düzelttiyse "hiç uyarmadı" denmez */
    else {
      ek(v <= 2 ? "iyi" : v <= 6 ? "orta" : "zor"); ek(b.n > 40 ? "cok" : "n" + b.n);
      if (b.kel >= 20) {
        if (b.mod === "k") ek(!b.temel && !b.harf ? "hepdz" : !b.temel ? "temeldz" : !b.harf ? "harfdz" : ""); else { if (!b.ezber) ek("ezberdz"); if (!b.hatir) ek("hatirdz"); }
        if (b.mod === "k" && !b.seri && !b.uzat) ek("uzatdz");
      }
      if (T[0]) { ek(g(T[0], 0)); var c = CIK[T[0].harf]; if (c) L.push([String(c[0]), c[1]]); if (T[1]) ek(g(T[1], 1)); } else if (b.n > 2) ek("dagi");
    }
    if (b.on != null && b.bu != null && (b.n || b.on > .3)) ek(b.bu < b.on * .85 ? "az" : b.bu <= b.on * 1.15 + .2 ? "ayni" : "fazla");
    if (b.dy) ek("duzel"); ek("son"); return L;
  }

  /* ---------- pencerede ---------- */
  var OYNAT = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>', DUR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
  var al = function () { try { return localStorage.getItem("hp_rapor_ses") !== "0"; } catch (e) { return true; } };
  function yazi(b) { return cumleler(b).map(function (c) { return c[1]; }).join(" "); }
  /* p: rapor penceresi, e: içine yazılacak yer. Dokunuşun içinde çağrılır; iPhone sesi ancak öyle açar, sonraki kayıtlar da aynı ses öğesinden çalar. → { dur } */
  function kur(p, e, b) {
    var L = cumleler(b), ses = null, no = 0, acik = false;
    e.innerHTML = '<h4>Genel değerlendirme</h4><div class="dgB"><button type="button" class="dgD"></button><button type="button" class="dgA" aria-controls="dgI"></button></div><div class="dgI" id="dgI"><p class="dgY">' + L.map(function (c) { return "<span>" + c[1] + "</span>"; }).join(" ") + '</p><label class="dgK"><input type="checkbox"' + (al() ? " checked" : "") + "> Rapor açılınca kendiliğinden okunsun</label></div>";
    var d = e.querySelector(".dgD"), S = e.querySelectorAll(".dgY span"), isik = function (i) { [].forEach.call(S, function (s, j) { s.className = j === i ? "su" : ""; }); };
    function ciz(t) { d.innerHTML = (acik ? DUR : OYNAT) + "<span>" + (t || (acik ? "Durdur" : "Dinle")) + "</span>"; }
    function dur(t) { no++; acik = false; isik(-1); if (ses) { ses.onended = ses.onerror = null; ses.pause(); } document.removeEventListener("visibilitychange", gizli); ciz(t); }
    function gizli() { if (document.hidden) dur(); }
    function cal(kendi) {
      dur(); var n = no, adres = function (i) { return KOK + L[i][0] + ".mp3?v=" + SUR; }, git = function (i) {
        if (n !== no) return; if (!p.isConnected || i >= L.length) return dur(); isik(i);
        ses.onended = function () { git(i + 1); }; ses.onerror = function () { if (n === no) dur("Ses açılamadı, yeniden dene"); };
        ses.src = adres(i); var s = ses.play(); if (s && s.catch) s.catch(function (h) { if (n !== no || h && h.name === "AbortError") return; dur(h && h.name === "NotAllowedError" && kendi ? "" : "Ses açılamadı, yeniden dene"); });
        if (i + 1 < L.length) fetch(adres(i + 1)).catch(function () {});   /* sıradaki kayıt önceden iner, arada boşluk olmaz */
      };
      if (!ses) { ses = new Audio(); ses.ontimeupdate = function () { if (!p.isConnected) dur(); }; } acik = true; ciz(); document.addEventListener("visibilitychange", gizli); git(0);
    }
    /* yazısı kapalı başlar, alttaki kutulara yer kalsın; açık bırakılırsa öyle hatırlanır (1.1.2027, kullanıcı istedi) */
    var yz = e.querySelector(".dgA"), yA = false; try { yA = localStorage.getItem("hp_rapor_yazi") === "1"; } catch (h) {}
    var yC = function () { e.querySelector(".dgI").hidden = !yA; yz.setAttribute("aria-expanded", yA); yz.textContent = yA ? "Yazıyı kapat ▴" : "Yazıyı göster ▾"; };
    yz.onclick = function () { yA = !yA; yC(); try { if (yA) localStorage.setItem("hp_rapor_yazi", "1"); else localStorage.removeItem("hp_rapor_yazi"); } catch (h) {} }; yC();
    d.onclick = function () { if (acik) dur(); else cal(); };
    e.querySelector("input").onchange = function () { try { if (this.checked) localStorage.removeItem("hp_rapor_ses"); else localStorage.setItem("hp_rapor_ses", "0"); } catch (h) {} };
    ciz(); if (al()) cal(1); return { dur: dur };
  }
  window.HPDeger = { metinler: metinler, cumleler: cumleler, yazi: yazi, kur: kur };
})();
