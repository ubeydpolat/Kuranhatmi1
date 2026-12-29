#!/usr/bin/env node
/* Sesli okuma: başı, önceki sayfanın cümlesinin devamı olan sayfalar (risale-oku/ses/surer.json: {kitap: [sayfalar]}).
 * Uzun aradan sonra dinleme sayfanın başına yakın sürerken, paragrafın önceki sayfadaki başına dönülebilsin diye (oku/ses.js: yakin).
 *   node panolar/kod/surer.js          → listeyi yeniden yazar (kitap metni değişince)
 *   node panolar/kod/surer.js --bak    → yazmadan bakar (denetim.js de bakar) */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const RIS = path.resolve(__dirname, "../risale-oku"), CIKIS = path.join(RIS, "ses/surer.json");
function yap() {
  const G = {}; G.window = G; vm.runInNewContext(fs.readFileSync(path.join(RIS, "baslik.js"), "utf8"), G);
  const O = {};
  fs.readdirSync(path.join(RIS, "veri")).filter(f => /^(?!os).*\.json$/.test(f)).sort().forEach(f => {
    const S = JSON.parse(fs.readFileSync(path.join(RIS, "veri", f), "utf8")).sayfalar;
    O[f.slice(0, -5)] = S.filter((x, i) => {
      const o = S[i - 1]; if (!o || o.kapak || !o.m.length || !x.m.length) return false;
      const son = o.m[o.m.length - 1].trim(), bas = x.m[0].trim();
      if (G.HPBaslik.bul(bas) || G.HPBaslik.hitab(bas) || G.HPBaslik.bul(son)) return false;
      if (/^[a-zçğıöşüâîû]/.test(bas)) return true;
      return !/[.!?:…*][\s"'”’»)\]]*$/.test(son) && son.length > 60;   /* kısa son satır imza ya da şiirdir */
    }).map(x => x.s);
  });
  return JSON.stringify(O).replace(/"[a-z]+":/g, "\n$&") + "\n";
}
const guncel = () => { try { return fs.readFileSync(CIKIS, "utf8") === yap(); } catch (e) { return false; } };
module.exports = { yap, guncel };
if (require.main === module) {
  if (process.argv[2] === "--bak") { const g = guncel(); console.log(g ? "surer.json güncel" : "surer.json eskimiş: node panolar/kod/surer.js"); process.exit(g ? 0 : 1); }
  fs.writeFileSync(CIKIS, yap()); console.log("surer.json yazıldı");
}
