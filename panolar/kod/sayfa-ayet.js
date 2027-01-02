/* Kur'an sayfalarının ilk ayetleri: kuran-oku/veri/sayfa-ayet.json = 604 sayfa için [sûre, ayet]. Gezinme penceresindeki ayet sırası (oku/bolumkitap.js) bundan kurulur.
 *   node panolar/kod/sayfa-ayet.js      (yalnız kuran-oku/veri/01-30.json değişirse gerekir; denetim.js guncel() ile bakar) */
"use strict";
const fs = require("fs"), path = require("path"), V = path.resolve(__dirname, "../kuran-oku/veri"), CIK = path.join(V, "sayfa-ayet.json");
function kur() {
  const S = [];
  for (let c = 1; c <= 30; c++) JSON.parse(fs.readFileSync(path.join(V, String(c).padStart(2, "0") + ".json"), "utf8")).forEach(a => { S[a[2] - 1] = S[a[2] - 1] || [a[0], a[1]]; });
  return JSON.stringify(S);
}
function guncel() { try { return fs.readFileSync(CIK, "utf8").trim() === kur(); } catch (e) { return false; } }
module.exports = { guncel };
if (require.main === module) { fs.writeFileSync(CIK, kur() + "\n"); console.log("yazıldı: " + path.relative(process.cwd(), CIK)); }
