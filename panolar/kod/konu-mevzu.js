/* Arama çubuğundaki "Konular": başlıkta geçtiği hâlde o bölümün mevzusu olmayan kelimeler (konu.js okur, konu.json'da başlığın 9. alanı olur).
 * Mesela "… Temiz Kalbli, İhlaslı Bir Hâfız … Hâfız Hâlid'in Bir Fıkrasıdır" ihlasa dair değildir; "ihlas" aranınca çıkmamalı.
 * Başlıklar tek tek okunarak yazıldı. Kelimeler sade yazılır (şapkasız, küçük harf, ı → i, ş → s) ve kelimenin başıdır: "ihlas" → ihlaslı. */
"use strict";
/* başlığın sade hâlinde geçen parça → mevzu olmayan kelimeler */
const YAN = [
  ["temiz kalbli ihlasli bir hafiz", "hizmet temiz kalb ihlas mudakkik hoca"],
  ["hulusi beyin selefi", "selef yasinda vefat"], ["kurana buyuk hizmet edecek", "kuran hizmet"], ["hakiki ve birinci bir kardesimiz", "hakiki kardes"],
  ["mustaklarin ellerine", "mustak"], ["asrin yaralilarindan", "yarali doktor"], ["elmas kalemli", "elmas kalem arkadas"], ["uc cesedli bir ruhun", "cesed ruh"],
  ["mucizat i ahmediyeyi yaldizla", "mucizat ahmediye yaldiz"], ["ehl i dunyanin ustadimiz", "dunya"], ["ahiret hemsire", "ahiret"], ["hiddetini zannedip", "hiddet"],
  ["medar i sevki ve zevki", "sevk zevk meslek"], ["bayram munasebetiyle", "bayram"], ["ihsan sirri", "ihsan sirri"], ["bana hizmet eden kucucuk", "hizmet"], ["maddi ve manevi bir sual", "maddi manevi"],
  ["afyon hapsinden sonra", "haps"], ["leyle i kadirde ihtar", "leyle kadir"], ["kalbe farisi", "kalb"], ["birdenbire kalbe", "kalb"], ["hapishanesinin penceresinde", "hapishane pencere"],
  ["hayal libasini", "hayal libas"], ["en temiz ve en dogru din", "temiz"], ["kucuk tarihce i hayatta", "hayat cesme"], ["mustafa gul", "gul"], ["sadakatte meshur", "sadakat vazife"],
  ["sefaatcim resulullah", "yardim sefaat resul kitab burhan"], ["senin kapinda kul", "kapi kul hesab had"], ["aglayan bir kalbin", "kalb fecir"],
  ["ucublu riyakar nefsini", "riya magrur ucub serkes muftehir teslim"], ["kalem i kudrette", "kalem"], ["karinca kureden", "karinca"], ["kuran ayine ister", "ayine vekil"], ["hayat i ihtilal", "hayat mevt"],
  ["beser hayatini isterse", "hayat"], ["inadin gozu", "seytan melek"], ["efkarin aleminde bir seytandir", "seytan"], ["siyaset canavardir", "canavar"], ["cem i ezdadda", "hikmet sems zerre"], ["dallar semerati", "dal"],
  ["akillara hayret veren", "akil hayret"], ["basta lehimde", "arzu temenni insaf"], ["vukufun insafli hoca", "insaf hoca"], ["cok mustak ve onlarin", "mustak intibah"], ["nesretmek nimet i uzma", "nimet kalb"],
  ["nurun hakikatini tam anlayan", "hizmet islam"], ["bediuzzamana sekiz sene hizmet", "hizmet"], ["pakistan islam talebe", "islam"], ["eddifa gazetesinin", "isa"], ["islam kultur merkezi", "islam"], ["abdulmecidin fikrasi", "kardes"],
  ["kiymetdar hizmeti sebkat", "hizmet"], ["m sabirin", "sabir"], ["nukteli isaret", "isaret"], ["kisim hikmetleri ise", "hikmet"]
];
/* mevzu bildirmeyen umumî sözler; ana bölümler dışındaki bütün başlıklarda */
const GENEL = "mesele nukte nokta hasiye sual cevab cevap parca kisim kismi fikra zeyl zeyil ihtar tenbih hatime mukaddime mukaddeme tetimme lahika hulasa munasebet hakkinda muhim kucuk buyuk latif ehemmiyetli kiymetdar yazilan yazdigi gonderilen ifade meram hitab beyan mahrem numune suret hadise makam mebhas risale misal vecih remiz remz sebeb sebep cihet hakikat hafiz efendi binbasi haci merhum".split(" ");
/* isimler: "feyz", "zühd", "nur" aranınca Feyzi, Zühdü, Nuri çıkmasın; isim tam yazılınca çıksın */
const ISIM = "nursi hulusi zuhdu rusdu feyzi zekai hilmi nuri kamil sabri lutfi".split(" ");
/* s: başlığın sade hâli, n: sıra sözleri rakama dönmüş hâli ("19 nukte") → mevzu olmayan kelimeler; "isim=" yalnız isimden kısa aramada sayılmaz */
module.exports = (s, n) => {
  const W = s.split(" "), Y = new Set(), bas = L => W.forEach(w => L.forEach(y => { if (w.startsWith(y)) Y.add(y); }));
  YAN.forEach(y => { if (s.includes(y[0])) bas(y[1].split(" ")); });
  bas(GENEL);
  W.forEach(w => ISIM.forEach(i => { if (w.startsWith(i) && !Y.has(i)) Y.add(i + "="); }));
  if (/^\d+ \S+$/.test(n)) Y.add(W[W.length - 1]);   /* "Birinci Hikmet", "3. Işık": sıra adıdır, mevzu değil */
  if (/(risale i|risaletun|resailin) nur|\bnur(lar|un|a)? (talebe|sakird|risale|alem|ecza)/.test(s)) Y.add("nur");
  return [...Y].join(" ");
};
module.exports.YAN = YAN;
