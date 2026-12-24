/* Yönetici panolarının ortak görünümü: seçili renk tonunu (oku/ton.js) --t-… adıyla verir, menü ve kart simgelerini altın çerçeveli çizer. Renkler pano-tema.css'te. */
(function () {
  "use strict";
  var C = {
    kisi: '<circle cx="9" cy="8" r="3.5"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 5a3.500 3.500 0 0 1 0 6.500M18 14c2.500.8 3.500 3 3.500 6"/>',
    mesaj: '<path d="M3 4h18v12h-9l-5 4.500V16H3z"/>',
    liste: '<path d="M8 4H5v17h14V4h-3M8 2.500h8v4H8zM8.500 11h7M8.500 15h7"/>',
    not: '<path d="M5 3h14v18H5zM8.500 8h7M8.500 12h7M8.500 16h4"/>',
    gecmis: '<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4.500l3 1.800"/>',
    yenile: '<path d="M20 11a8 8 0 1 0-2 6.500M20 4v7h-7"/>',
    kitap: '<path d="M2 4.500h6.500A3.500 3.500 0 0 1 12 8v12a3 3 0 0 0-3-2.500H2zM22 4.500h-6.500A3.500 3.500 0 0 0 12 8v12a3 3 0 0 1 3-2.500h7z"/>',
    takvim: '<path d="M3.500 5h17v16h-17zM3.500 10h17M8 2.500V6M16 2.500V6"/>',
    hafta: '<path d="M3.500 5h17v16h-17zM3.500 10h17M8 2.500V6M16 2.500V6M8 15.500l2.800 2.500 5-4.800"/>',
    hilal: '<path d="M19.500 14.500A8.500 8.500 0 1 1 10 3.500a7 7 0 0 0 9.500 11z"/>',
    tesbih: '<circle cx="12" cy="9.500" r="6.500" stroke-dasharray=".1 3.700" stroke-width="3.400"/><path d="M12 16v5M10 21h4"/>',
    cami: '<path d="M5 21v-8h14v8zM6 13c0-4 3-5.500 6-8 3 2.500 6 4 6 8M12 5V2.500M10 21v-3a2 2 0 0 1 4 0v3M2.500 21V9M21.500 21V9"/>',
    telefon: '<path d="M7 2.500h10v19H7zM10.500 18.500h3M12 6v7M9 10.500l3 3 3-3"/>',
    saat: '<circle cx="12" cy="13" r="8"/><path d="M12 8.500V13l3 2M4 4 2 6M20 4l2 2"/>', kutu: '<path d="M3 13l3-8h12l3 8v7H3zM3 13h5l1.500 3h5l1.500-3h5"/>', zil: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21.500h4"/>',
    grup: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', ayar: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
  };
  var E = { "👥": "kisi", "💬": "mesaj", "📋": "liste", "📝": "not", "📜": "gecmis", "🔄": "yenile", "📖": "kitap", "🗓": "takvim", "📅": "takvim", "📆": "hafta", "🌙": "hilal", "📿": "tesbih", "🕌": "cami", "📲": "telefon", "🗂": "grup", "⚙": "ayar", "⏰": "saat", "📭": "kutu", "🔔": "zil" };
  /* yalnız simgeden oluşan öğede öğenin kendisi, "👥 Kişiler" gibi sabit yazılarda baştaki işaret değişir */
  function ciz(el) {
    var m = /^(\S+)(?:\s+(.+))?$/.exec(el.textContent.trim()), k = m && E[m[1].replace(/\uFE0F/g, "")]; if (!k) return;
    var y = m[2]; el.innerHTML = '<span class="pSg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + C[k] + "</svg></span>";
    if (y) el.append(y);
  }
  function hepsi() { document.querySelectorAll(".hwdic,a.pano span.i,header.ust .logo,.iki a,.bugun .ac,.bugunUst span,.bsat>span.b").forEach(ciz); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hepsi); else hepsi();
  if (/\/mubarek\//.test(location.pathname)) document.documentElement.classList.add("pMub");
})();
