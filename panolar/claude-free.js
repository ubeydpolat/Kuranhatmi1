/* Hatim Panoları – ücretsiz düzen bağlantı katmanı
 * Panoların Claude'da kullandığı claude.use("db" | "artifact" | "mcp" | "downloads" | "dictation")
 * çağrılarını Google Apps Script arka ucuna (kendi Drive'ınız) yönlendirir.
 * "sample" (Claude'a serbest soru) bu düzende yoktur: null döner, panolar bunu zaten bekler.
 */
(function () {
  "use strict";
  var API_URL = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";            // Apps Script web uygulaması adresi (…/exec). Boşsa ilk açılışta sorulur.
  var POLL_MS = 30000;         // Başka cihazdaki değişiklikleri yoklama aralığı

  var me = document.currentScript;
  var PANO = (me && me.getAttribute("data-pano")) || "";
  var LS = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  /* Gündüz / gece modu: seçim bu cihazda saklanır, tüm panolarda ve giriş sayfasında geçerli.
     Sayfa çizilmeden önce uygulanır ki açılışta renk sıçraması olmasın. */
  var THEME_KEY = "hp_tema";
  function themeNow() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t === "dark" || t === "light") return t;
    try { return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; } catch (e) { return "light"; }
  }
  function themeSet(t) {
    if (t === "dark" || t === "light") { document.documentElement.setAttribute("data-theme", t); LS.set(THEME_KEY, t); }
    else { document.documentElement.setAttribute("data-theme", "light"); LS.del(THEME_KEY); }   /* varsayılan gündüz */
    try { document.dispatchEvent(new CustomEvent("hp-tema", { detail: themeNow() })); } catch (e) {}
  }
  (function () { var t = LS.get(THEME_KEY); document.documentElement.setAttribute("data-theme", t === "dark" ? "dark" : "light"); })();
  window.addEventListener("storage", function (e) {
    if (e.key !== THEME_KEY) return;
    if (e.newValue === "dark" || e.newValue === "light") document.documentElement.setAttribute("data-theme", e.newValue);
    else document.documentElement.setAttribute("data-theme", "light");
    try { document.dispatchEvent(new CustomEvent("hp-tema", { detail: themeNow() })); } catch (x) {}
  });
  window.HPTema = { now: themeNow, set: themeSet, toggle: function () { themeSet(themeNow() === "dark" ? "light" : "dark"); } };
  function apiUrl() {
    var u = API_URL || LS.get("hp_api") || "";
    if (!u) {
      u = (window.prompt("Hatim Panoları ilk kurulum:\nApps Script web uygulaması adresini yapıştırın (…/exec ile biter):") || "").trim();
      if (u) LS.set("hp_api", u);
    }
    return u;
  }
  /* Şifre sorusunda Vazgeç (ya da boş) → bir daha sorulmaz; panolar yönetici içindir, kişi okuma uygulamasına gönderilir */
  var vazgecildi = false;
  function key(force) {
    if (vazgecildi) return "";
    var k = force ? "" : LS.get("hp_key");
    if (!k) {
      k = (window.prompt(force ? "Şifre yanlış. Panoların şifresini yeniden girin:" : "Panoların şifresini girin (bu cihazda bir kez sorulur):") || "").trim();
      if (k) LS.set("hp_key", k);
      else {
        vazgecildi = true;
        var oku = "oku/"; try { oku = new URL("oku/", me.src).href; } catch (e) {}
        setTimeout(function () { location.replace(oku); }, 0);
      }
    }
    return k;
  }
  var authFails = 0;
  function call(op, payload) {
    var body = Object.assign({ op: op, pano: PANO, k: key(false) }, payload || {});
    if (!body.k) return Promise.reject({ code: "not_granted", message: "Şifre girilmedi" });
    var tries = 0;
    function once() {
      tries++;
      // Yanıt 30 sn içinde gelmezse istek kesilir ve yeniden denenir (bağlantı takılırsa pano "Kaydediliyor…"da kalmasın)
      var ac = typeof AbortController === "function" ? new AbortController() : null;
      var to = ac ? setTimeout(function () { try { ac.abort(); } catch (x) {} }, 30000) : null;
      return fetch(apiUrl(), { method: "POST", body: JSON.stringify(body), redirect: "follow", signal: ac ? ac.signal : undefined })
        .then(function (r) { clearTimeout(to); return r; }, function (e) { clearTimeout(to); throw e; })
        .then(function (r) { if (!r.ok) throw { code: "unavailable", message: "HTTP " + r.status }; return r.text(); })
        .then(function (t) {
          var j; try { j = JSON.parse(t); } catch (e) { throw { code: "unavailable", message: "Sunucu yanıtı okunamadı" }; }
          if (j && j.error === "auth") {
            if (++authFails > 3) throw { code: "not_granted", message: "Şifre kabul edilmedi" };
            body.k = key(true); if (!body.k) throw { code: "not_granted", message: "Şifre girilmedi" }; return once();
          }
          if (j && j.error) throw { code: j.code || "unavailable", message: j.error };
          authFails = 0; return j;
        })
        .catch(function (e) {
          if (e && e.code && e.code !== "unavailable") throw e;
          // Zayıf bağlantıda hemen pes etme: 1 sn, 2,5 sn, 5 sn arayla yeniden dene (yazmalar tekrar gönderilse de sonuç aynıdır)
          if (tries < 4) return new Promise(function (res) { setTimeout(res, [0, 1000, 2500, 5000][tries]); }).then(once);
          throw (e && e.code) ? e : { code: "unavailable", message: String(e && e.message || e) };
        });
    }
    return once();
  }
  var clone = function (o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); };
  var rid = function () { var s = "", c = "abcdefghijklmnopqrstuvwxyz0123456789"; for (var i = 0; i < 20; i++) s += c[Math.floor(Math.random() * 36)]; return s; };
  var defer = function (f) { setTimeout(f, 0); };
  function segs(p) { return String(p).split("/").filter(Boolean); }
  function checkDoc(p) { var s = segs(p); if (!s.length || s.length % 2) throw new TypeError("Belge yolu çift parçalı olmalı: " + p); return s.join("/"); }
  function checkCol(p) { var s = segs(p); if (!s.length || s.length % 2 === 0) throw new TypeError("Koleksiyon yolu tek parçalı olmalı: " + p); return s.join("/"); }
  function parentOf(p) { var s = segs(p); s.pop(); return s.join("/"); }
  function merge(a, b) {
    var o = Object.assign({}, a);
    Object.keys(b).forEach(function (k) {
      var v = b[k];
      if (v && typeof v === "object" && !Array.isArray(v) && o[k] && typeof o[k] === "object" && !Array.isArray(o[k])) o[k] = merge(o[k], v);
      else o[k] = v;
    });
    return o;
  }

  /* ---------------- Durum ve yükleme ---------------- */
  var rev = null, loadP = null;
  var DOCS = {};                 // path -> data
  var listeners = [];            // {kind:'doc'|'query', path, q, next, err, last}
  var queue = [], waiters = [], flushT = null, flushing = false;
  var QKEY = "hp_kuyruk_" + PANO;
  var META = { fromCache: false, hasPendingWrites: false };

  // Hızlı açılış: son alınan veri bu cihazda saklanır, sayfa onunla hemen açılır; güncel hâli arkadan gelince yerine konur
  var CKEY = "hp_onbellek_" + PANO;
  // İkinci önbellek (tarayıcının dosya önbelleği): okuma uygulaması aynı adreste yer kapladığı için localStorage dolabilir;
  // o zaman liste buradan açılır, "Liste yüklenemedi" çıkmaz.
  var YK = "hp-pano-onbellek";
  function yedekYaz(k, v) { try { if (window.caches && v != null) caches.open(YK).then(function (c) { return c.put(new Request(location.origin + "/__hp/" + k), new Response(v)); }).catch(function () {}); } catch (e) {} }
  function yedekOku(k) { try { if (!window.caches) return Promise.resolve(null); return caches.open(YK).then(function (c) { return c.match(new Request(location.origin + "/__hp/" + k)); }).then(function (r) { return r ? r.text() : null; }).catch(function () { return null; }); } catch (e) { return Promise.resolve(null); } }
  function cacheSet(k, v) { yedekYaz(k, v); try { localStorage.setItem(k, v); } catch (e) { LS.del(k); } }
  function saveDocsCache() { if (PANO && PANO !== "kuran") cacheSet(CKEY, JSON.stringify(DOCS)); }
  function adoptServer(j) {
    rev = j.rev; DOCS = (j.docs && typeof j.docs === "object") ? j.docs : {};
    queue.forEach(applyLocal);   // henüz gönderilmemiş değişiklikler kaybolmasın
    saveDocsCache();
  }
  function load() {
    if (loadP) return loadP;
    var old = []; try { old = JSON.parse(LS.get(QKEY) || "[]") || []; } catch (e) {}
    var cached = null; if (PANO && PANO !== "kuran") { try { cached = JSON.parse(LS.get(CKEY) || "null"); } catch (e) {} }
    var server = call("load");
    if (!cached && PANO && PANO !== "kuran") {
      // localStorage'da yoksa ikinci önbelleğe bak; o da yoksa sunucu gelene kadar arka arkaya dene
      loadP = yedekOku(CKEY).then(function (t) {
        var c = null; try { c = JSON.parse(t || "null"); } catch (e) {}
        return (c && typeof c === "object") ? cachedAc(c, old, server) : israrla(server, old);
      });
      return loadP;
    }
    loadP = (cached && typeof cached === "object") ? cachedAc(cached, old, server) : israrla(server, old);
    return loadP;
  }
  // Sayfa bu cihazdaki son hâlle hemen açılır; güncel hâli arkadan gelince yerine konur
  function cachedAc(cached, old, server) {
    DOCS = cached;
    if (old.length) { queue = old.concat(queue); queue.forEach(applyLocal); }
    var tryN = 0;
    (function bg(pr) {
      pr.then(function (j) {
        adoptServer(j); notify();
        if (queue.length) scheduleFlush(10);
      }).catch(function () { setTimeout(function () { bg(call("load")); }, Math.min(30000, 5000 * ++tryN)); });
    })(server);
    return Promise.resolve({ docs: DOCS, fromCache: true });
  }
  // Sunucu (Apps Script) uyanırken ya da güncellenirken cevap vermeyebilir: pes etmeden 5–30 sn arayla yeniden dener
  function israrla(server, old) {
    var n = 0;
    function dene(pr) { return pr.catch(function (e) { if (e && e.code === "not_granted") throw e; return new Promise(function (r) { setTimeout(r, Math.min(30000, 5000 * ++n)); }).then(function () { return dene(call("load")); }); }); }
    return dene(server).then(function (j) {
      // Kapanmadan kaydedilemeyen yazmalar varsa önce onları gönder
      queue = old.concat(queue);
      adoptServer(j);
      if (old.length) scheduleFlush(10);
      return j;
    });
  }
  function snapDoc(p) {
    var d = DOCS[p];
    return { id: segs(p).pop(), exists: d !== undefined, data: function () { return clone(d); }, metadata: META, ref: makeDoc(p) };
  }
  function runQuery(q) {
    var out = Object.keys(DOCS).filter(function (p) { return parentOf(p) === q.col && segs(p).length % 2 === 0; });
    (q.where || []).forEach(function (w) {
      out = out.filter(function (p) {
        var v = DOCS[p] ? DOCS[p][w[0]] : undefined, x = w[2];
        switch (w[1]) {
          case "==": return v === x; case "!=": return v !== x;
          case "<": return v < x; case "<=": return v <= x; case ">": return v > x; case ">=": return v >= x;
          case "in": return (x || []).indexOf(v) >= 0; case "not-in": return (x || []).indexOf(v) < 0;
          case "array-contains": return Array.isArray(v) && v.indexOf(x) >= 0;
        }
        return true;
      });
    });
    if (q.order) {
      var f = q.order[0], dir = q.order[1] === "desc" ? -1 : 1;
      out.sort(function (a, b) {
        var x = DOCS[a][f], y = DOCS[b][f];
        if (x === undefined && y === undefined) return a < b ? -1 : 1;
        if (x === undefined) return 1; if (y === undefined) return -1;
        return (x < y ? -1 : x > y ? 1 : 0) * dir;
      });
    } else out.sort();
    if (q.lim) out = out.slice(0, q.lim);
    var docs = out.map(snapDoc);
    return { docs: docs, size: docs.length, empty: !docs.length, metadata: META,
      forEach: function (fn) { docs.forEach(fn); },
      docChanges: function () { return docs.map(function (d, i) { return { type: "added", doc: d, oldIndex: -1, newIndex: i }; }); } };
  }
  function fire(l) {
    var key, snap;
    if (l.kind === "doc") { key = JSON.stringify(DOCS[l.path] === undefined ? null : DOCS[l.path]); if (key === l.last) return; snap = snapDoc(l.path); }
    else { snap = runQuery(l.q); key = JSON.stringify(snap.docs.map(function (d) { return [d.id, DOCS[l.q.col + "/" + d.id]]; })); if (key === l.last) return; }
    l.last = key;
    try { l.next(snap); } catch (e) { setTimeout(function () { throw e; }); }
  }
  var notifyT = null;
  function notify() { if (notifyT) return; notifyT = setTimeout(function () { notifyT = null; listeners.slice().forEach(fire); }, 0); }

  function applyLocal(op) {
    if (op.t === "set") DOCS[op.p] = clone(op.d);
    else if (op.t === "update") DOCS[op.p] = merge(DOCS[op.p] || {}, clone(op.d));
    else if (op.t === "delete") delete DOCS[op.p];
  }
  function saveQueue() { if (queue.length) LS.set(QKEY, JSON.stringify(queue)); else LS.del(QKEY); }
  function write(op) {
    return load().then(function () {
      if (op.t === "update" && DOCS[op.p] === undefined) throw { code: "invalid_argument", message: "Belge yok: " + op.p };
      applyLocal(op); queue.push(op); saveQueue(); notify();
      return new Promise(function (res, rej) { waiters.push({ res: res, rej: rej }); scheduleFlush(250); });
    });
  }
  /* guncel.js: sunucuya gitmemiş değişiklik varken sayfa yenilenmesin */
  window.HPKayitBekliyor = function () { return !!(queue.length || flushing || window.__hpKuranBusy); };
  function scheduleFlush(ms) { clearTimeout(flushT); flushT = setTimeout(flush, ms); }
  var failCount = 0;
  function flush() {
    if (flushing || !queue.length) return;
    if (rev === null) { scheduleFlush(500); return; }   // önce güncel veri gelsin
    flushing = true;
    var ops = queue.slice(), ws = waiters.splice(0);
    call("write", { ops: ops }).then(function (j) {
      queue.splice(0, ops.length); saveQueue(); rev = j.rev; failCount = 0; saveDocsCache();
      ws.forEach(function (w) { w.res(); });
      // Bekleyen (bağlantı zayıfken gönderilemeyen) değişiklikler de kaydedildiyse panolara haber ver
      if (!queue.length) { try { document.dispatchEvent(new CustomEvent("hp-kuyruk-bos")); } catch (x) {} }
    }).catch(function (e) {
      failCount++;
      ws.forEach(function (w) { w.rej(e && e.code ? e : { code: "unavailable", message: "Kaydedilemedi" }); });
      // Yazmalar kuyrukta kalır; bağlantı gelince yeniden denenir
      scheduleFlush(Math.min(60000, 4000 * failCount));
    }).then(function () { flushing = false; if (queue.length && !failCount) scheduleFlush(50); });
  }
  window.addEventListener("pagehide", function () { saveQueue(); });

  function poll() {
    if (document.hidden || !rev || queue.length || flushing) return;
    call("rev").then(function (j) {
      if (j.rev === rev || queue.length || flushing) return;
      if (PANO === "kuran") { if (!window.__hpKuranBusy) location.reload(); return; }
      return call("load").then(function (k) { if (queue.length || flushing) return; adoptServer(k); notify(); });
    }).catch(function () {});
  }
  setInterval(poll, POLL_MS);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) poll(); });

  /* ---------------- db ---------------- */
  function makeDoc(p) {
    p = checkDoc(p);
    return {
      id: segs(p).pop(), path: p,
      get: function () { return load().then(function () { return snapDoc(p); }); },
      set: function (d) { if (!d || typeof d !== "object" || Array.isArray(d)) return Promise.reject({ code: "invalid_argument", message: "Belge nesne olmalı" }); return write({ t: "set", p: p, d: clone(d) }); },
      update: function (d) { return write({ t: "update", p: p, d: clone(d) }); },
      delete: function () { return write({ t: "delete", p: p }); },
      acquire: function () { return Promise.resolve({ acquired: true, expiresAt: new Date(Date.now() + 30000).toISOString() }); },
      onSnapshot: function (next, err) { return listen({ kind: "doc", path: p, next: next, err: err }); },
      collection: function (c) { return makeCol(p + "/" + c); }
    };
  }
  function makeQuery(col, q) {
    var Q = {
      where: function (f, o, v) { return makeQuery(col, Object.assign({}, q, { where: (q.where || []).concat([[f, o, v]]) })); },
      orderBy: function (f, d) { return makeQuery(col, Object.assign({}, q, { order: [f, d || "asc"] })); },
      limit: function (n) { return makeQuery(col, Object.assign({}, q, { lim: n })); },
      get: function () { return load().then(function () { return runQuery(Object.assign({ col: col }, q)); }); },
      onSnapshot: function (next, err) { return listen({ kind: "query", q: Object.assign({ col: col }, q), next: next, err: err }); }
    };
    return Q;
  }
  function makeCol(c) {
    c = checkCol(c);
    var C = makeQuery(c, {});
    C.path = c;
    C.doc = function (id) { return makeDoc(c + "/" + (id == null ? rid() : id)); };
    C.add = function (d) { var r = C.doc(); return r.set(d).then(function () { return r; }); };
    return C;
  }
  function listen(l) {
    listeners.push(l);
    load().then(function () { if (listeners.indexOf(l) >= 0) fire(l); }).catch(function (e) {
      var i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1);
      if (l.err) try { l.err(e && e.code ? e : { code: "unavailable", message: "Bağlanılamadı" }); } catch (x) {}
    });
    return function () { var i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); };
  }
  var DB = { doc: makeDoc, collection: makeCol };

  /* ---------------- artifact (Kur'an panosu: data/hatim.json) ---------------- */
  var fileRev = null;
  var FKEY = "hp_onbellek_kuran_dosya";
  // Dosya önbelleği: sayfa son kayıtlı listeyle hemen açılır; güncel hâli gelince "fresh" çözülür.
  // fresh = { text, changed, adopted }  (changed: önbellektekinden farklı mı; adopted: sayfa yeni hâli aldı mı)
  var fresh = null;
  function cacheFile(text) {
    if (text == null) return;
    yedekYaz(FKEY, text);
    try { localStorage.setItem(FKEY, text); return; } catch (e) {}
    // Sığmazsa yedekler hariç sakla (yalnızca hızlı görüntü için; kaydetme her zaman güncel veriyle yapılır)
    try { var o = JSON.parse(text); o.yedekler = []; localStorage.setItem(FKEY, JSON.stringify(o)); } catch (e) { LS.del(FKEY); }
  }
  var ARTIFACT = {
    publish: function (files) {
      if (typeof files === "string" || !files || !files["data/hatim.json"]) return Promise.reject({ code: "capability_disabled", message: "Bu düzende yalnızca veri dosyası kaydedilir" });
      window.__hpKuranBusy = true;
      var text = files["data/hatim.json"];
      var fp = fresh ? fresh.p.catch(function () {   // güncel hâl alınamamışsa yeniden dene
        return call("getFile").then(function (j) { fileRev = j.rev; rev = j.rev; fresh.text = j.text; fresh.changed = j.text != null && j.text !== fresh.cached; if (!fresh.changed) fresh.adopted = true; return fresh; });
      }) : Promise.resolve(null);
      return fp.then(function (f) {
        // Önbellekten açılan liste sunucuda değişmişse eski hâlin üstüne yazma
        if (f && f.changed && !f.adopted) { setTimeout(function () { location.reload(); }, 1800); throw { code: "conflict", message: "Liste başka bir cihazda değişmiş" }; }
        return call("putFile", { text: text, base: fileRev });
      }).then(function (j) {
        window.__hpKuranBusy = false;
        if (j.conflict) { setTimeout(function () { location.reload(); }, 1800); throw { code: "conflict", message: "Başka bir cihaz değiştirdi" }; }
        fileRev = j.rev; rev = j.rev; cacheFile(text);
      }, function (e) { window.__hpKuranBusy = false; throw e; });
    }
  };

  /* ---------------- fetch: veri dosyaları arka uçtan ---------------- */
  var realFetch = window.fetch.bind(window);
  var jsonRes = function (t) { return new Response(t, { status: 200, headers: { "Content-Type": "application/json" } }); };
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var path = url.split("?")[0].split("#")[0];
    if (/(^|\/)data\/hatim\.json$/.test(path)) {
      var server = call("getFile").then(function (j) { fileRev = j.rev; rev = j.rev; if (j.text != null) cacheFile(j.text); return j; });
      var cached = LS.get(FKEY);
      if (cached && !fresh) {
        var f = { text: null, changed: false, adopted: false, cached: cached };
        f.p = server.then(function (j) { f.text = j.text; f.changed = j.text != null && j.text !== cached; return f; });
        fresh = f;
        window.hatimPanolari.fresh = f.p;
        return Promise.resolve(jsonRes(cached));
      }
      // localStorage'da yoksa ikinci önbellekten hemen aç; güncel hâli arkadan gelir
      return yedekOku(FKEY).then(function (yc) {
        if (yc && !fresh) {
          var g = { text: null, changed: false, adopted: false, cached: yc };
          g.p = server.then(function (j) { g.text = j.text; g.changed = j.text != null && j.text !== yc; return g; });
          fresh = g; window.hatimPanolari.fresh = g.p;
          return jsonRes(yc);
        }
        return server.then(function (j) { return j.text == null ? new Response("not found", { status: 404 }) : jsonRes(j.text); });
      });
    }
    if (/(^|\/)data\/rehber\.json$/.test(path)) {
      var RK = "hp_onbellek_rehber", rs = call("rehber").then(function (j) { var t = JSON.stringify(j.list || []); cacheSet(RK, t); return t; });
      var rc = LS.get(RK);
      return (rc ? Promise.resolve(rc) : rs).then(jsonRes);
    }
    return realFetch(input, init);
  };

  /* ---------------- mcp: Google Drive araçları arka uçtan ---------------- */
  var MCP = {
    callTool: function (server, tool, input) {
      if (!/drive/i.test(String(server))) return Promise.reject({ code: "not_granted", message: "Yalnızca Google Drive" });
      return call("drive", { tool: tool, input: input || {} }).then(function (j) { return j.result; });
    },
    listTools: function () { return Promise.resolve([]); }
  };

  /* ---------------- downloads ---------------- */
  var DOWNLOADS = {
    save: function (o) {
      try {
        var d = o && o.data, blob = d instanceof Blob ? d : new Blob([d], { type: (o && o.mimeType) || "application/octet-stream" });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = (o && o.filename) || "dosya";
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
        return Promise.resolve({ saved: true });
      } catch (e) { return Promise.reject({ code: "unavailable", message: String(e) }); }
    }
  };

  /* ---------------- dictation (tarayıcının konuşma tanıması) ---------------- */
  function makeDictation() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    var cb = { p: [], f: [], s: [] }, rec = null, stopRes = null, userStop = false;
    function emit(a, x) { a.forEach(function (f) { try { f(x); } catch (e) {} }); }
    return {
      active: function () { return !!rec; },
      onPartial: function (f) { cb.p.push(f); }, onFinal: function (f) { cb.f.push(f); }, onState: function (f) { cb.s.push(f); },
      start: function () {
        try {
          if (rec) return Promise.resolve();
          rec = new SR(); rec.lang = "tr-TR"; rec.interimResults = true; rec.continuous = true; userStop = false;
          rec.onresult = function (ev) {
            var part = "";
            for (var i = ev.resultIndex; i < ev.results.length; i++) {
              var t = ev.results[i][0].transcript;
              if (ev.results[i].isFinal) { emit(cb.p, { text: "" }); emit(cb.f, { text: (t.charAt(0) === " " ? "" : " ") + t.trim() }); }
              else part += t;
            }
            if (part) emit(cb.p, { text: part });
          };
          rec.onerror = function (e) { if (e.error === "not-allowed" || e.error === "service-not-allowed") { rec = null; emit(cb.s, { state: "idle", reason: "not_granted" }); } };
          rec.onend = function () { rec = null; emit(cb.p, { text: "" }); emit(cb.s, { state: "idle", reason: userStop ? "viewer_stopped" : "stopped" }); if (stopRes) { stopRes(); stopRes = null; } };
          rec.start(); emit(cb.s, { state: "listening" });
          return Promise.resolve();
        } catch (e) { rec = null; return Promise.reject({ code: "unavailable", message: String(e) }); }
      },
      stop: function () { if (!rec) return Promise.resolve(); userStop = true; return new Promise(function (r) { stopRes = r; try { rec.stop(); } catch (e) { r(); } }); }
    };
  }
  var DICT = null;

  /* ---------------- Telefon güncellemeleri (panolar arası) ----------------
   * Bir panoda "İsim numara" yazılınca o numara bu cihazdaki diğer panolara da açılışta işlenir.
   * TELG_SEED: herkeste bir kez uygulanacak güncellemeler. Depo herkese açık: buraya gerçek isim/telefon yazılmaz. */
  var TELG_SEED = [];
  function telgRead(k) { try { var a = JSON.parse(LS.get(k) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  var TELG = Object.freeze({
    push: function (n, v) { var a = telgRead("hp_tel_guncel"), t = Date.now(); a.push({ n: n, v: v, t: t }); LS.set("hp_tel_guncel", JSON.stringify(a.slice(-200))); return t; },
    pending: function () {
      var done = telgRead("hp_tel_uygulanan_" + PANO);
      return TELG_SEED.concat(telgRead("hp_tel_guncel")).filter(function (x) { return x && x.n && x.v && done.indexOf(x.t) < 0; }).sort(function (a, b) { return a.t - b.t; });
    },
    done: function (ts) { var a = telgRead("hp_tel_uygulanan_" + PANO).concat(ts || []); LS.set("hp_tel_uygulanan_" + PANO, JSON.stringify(a.slice(-400))); }
  });

  /* ---------------- İsimlerin hangi panoda kayıtlı olduğu ----------------
   * Her pano açılıp çizildikçe kendi isim listesini bu cihazda saklar (giriş sayfası ve panolar aynı adreste olduğu için ortaktır).
   * Komut kutusundaki öneride, o panoda olmayan bir ismin hangi panoda kayıtlı olduğu buradan gösterilir. */
  var PADI = { kuran: "Kur'an Hatimi", ucaylar: "Üç Aylar", cevsen: "Cevşen" };
  var isimNorm = function (s) { return String(s == null ? "" : s).replace(/\s*\([2-9]\)$/, "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim(); };
  var isimSon = "", isimOku = {};
  var HPIsim = {
    kaydet: function (names) {
      if (!PADI[PANO] || !Array.isArray(names)) return;
      var l = []; names.forEach(function (n) { n = String(n == null ? "" : n).trim().slice(0, 60); if (n && l.indexOf(n) < 0) l.push(n); });
      var s = JSON.stringify(l.slice(0, 3000)); if (s === isimSon) return; isimSon = s;
      cacheSet("hp_isimler_" + PANO, s);
    },
    nerede: function (n) {
      var k = isimNorm(n); if (!k) return [];
      return Object.keys(PADI).filter(function (p) {
        if (p === PANO) return false;
        var raw = LS.get("hp_isimler_" + p) || "[]", c = isimOku[p];
        if (!c || c.raw !== raw) { var set = {}; try { (JSON.parse(raw) || []).forEach(function (x) { set[isimNorm(x)] = 1; }); } catch (e) {} c = isimOku[p] = { raw: raw, set: set }; }
        return !!c.set[k];
      }).map(function (p) { return PADI[p]; });
    },
    // Öneri satırındaki açıklama: "Kur'an Hatimi panosunda kayıtlı" / "Üç Aylar ve Cevşen panolarında kayıtlı"
    yazi: function (n) {
      var a = HPIsim.nerede(n); if (!a.length) return "Diğer panolarda kayıtlı";
      return a.length === 1 ? a[0] + " panosunda kayıtlı" : a.slice(0, -1).join(", ") + " ve " + a[a.length - 1] + " panolarında kayıtlı";
    }
  };
  /* Bütün panolardaki isimler (10. Hatim, Aylık, Haftalık, Hizbü'l-Kur'an dahil): sayfa açılınca sunucudan alınır, bu cihazda saklanır.
     birlesik(L): L'ye bunlardan eksik olanları ekler; hazir(f): liste gelince f çağrılır */
  var isimTum = [], isimHazir = [];
  try { isimTum = JSON.parse(LS.get("hp_isimler_tum") || "[]") || []; } catch (e) {}
  HPIsim.birlesik = function (L) { var g = {}, o = []; (L || []).concat(isimTum).forEach(function (n) { n = String(n == null ? "" : n).trim().slice(0, 60); var k = isimNorm(n); if (k && !g[k]) { g[k] = 1; o.push(n); } }); return o; };
  HPIsim.hazir = function (f) { isimHazir.push(f); if (isimTum.length) f(); };
  setTimeout(function () {
    var k = LS.get("hp_key"); if (!k || !(PANO || /\/mubarek\//.test(location.pathname))) return;
    fetch(OKU_APILER[0], { method: "POST", body: JSON.stringify({ op: "isimler", k: k }), redirect: "follow" }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !Array.isArray(j.liste)) return; isimTum = j.liste; cacheSet("hp_isimler_tum", JSON.stringify(isimTum));
      isimHazir.forEach(function (f) { try { f(); } catch (e) {} });
    }).catch(function () {});
  }, 2500);
  window.HPIsim = HPIsim;


  /* ---------------- Hesap: parantezli isimlerin telefonu kimin? ----------------
   * "Fatma (Veli)" gibi kayıtlarda kayıtlar arasında TEKRAR EDEN isim asıldır:
   *  - parantez dışındaki isim başka kayıtlarda da geçiyorsa kayıt onun hesabındadır,
   *  - yoksa parantez içindeki isim başka kayıtlarda geçiyorsa onun hesabındadır,
   *  - ikisi de geçiyorsa karar kullanıcıya sorulur (seçim bu cihazda saklanır), sorulana kadar kayıt ayrı kalır.
   * Aynı hesaptaki kayıtların telefonu ortaktır: hesap sahibinin telefonu kullanılır. Diğer panolardaki isimler de sayılır.
   * Üyenin kendi telefonu kaydedilmişse mesajlar ona gider; kayıt yine hesap sahibinin hesabında görünür. */
  var HS_KEY = "hp_hesap_secim";
  var hsLow = function (s) { return String(s == null ? "" : s).toLocaleLowerCase("tr").replace(/\s+/g, " ").trim(); };
  var hsTemiz = function (s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().replace(/\s*\(\d{1,2}\)$/, "").replace(/\s+\d{1,2}$/, "").trim(); };
  function hsParca(n) {
    var s = hsTemiz(n), m = s.match(/^(.+?)\s*\(([^()]+)\)$/);
    if (!m) return { tam: s, dis: s, ic: "" };
    return { tam: s, dis: hsTemiz(m[1]), ic: hsTemiz(m[2]) };
  }
  /* Parantez içi bir isim mi? "Hanım", "eşi", "kızı", "kayınpederi", "Hoca", "1", "-2-", "34" gibi yakınlık/unvan/sayı ise isim değildir:
   * o zaman çizelgelerde ve okuma uygulaması linklerinde bütün isim yazılır ("Ali Güventürk (Hanım)") ve hesap aramasında parantez içi sayılmaz. */
  var HS_DEGIL = /^(hanım|hanımı|hanımım|hanımefendi|eş|eşi|eşim|kız|kızı|kızım|kızları|oğul|oğlu|oğlum|oğulları|çocuk|çocuğu|çocukları|anne|annesi|annem|baba|babası|babam|ana|anası|kayınpeder|kayınpederi|kayınpederim|kayınvalide|kayınvalidesi|kayınvalidem|kayınço|kayınçosu|kardeş|kardeşi|kardeşim|kızkardeş|kızkardeşi|abi|abisi|ağabey|ağabeyi|abla|ablası|gelin|gelini|damat|damadı|torun|torunu|dede|dedesi|nine|ninesi|babaanne|babaannesi|anneanne|anneannesi|amca|amcası|dayı|dayısı|teyze|teyzesi|hala|halası|yeğen|yeğeni|enişte|eniştesi|yenge|yengesi|bacanak|bacanağı|baldız|baldızı|görümce|görümcesi|elti|eltisi|hoca|hocası|hocam|bey|hacı|aile|ailesi|büyük|küçük|ortanca|ve|ile|ikinci|üçüncü|birinci)$/;
  function hsIsimMi(ic) {
    var s = String(ic == null ? "" : ic).toLocaleLowerCase("tr").trim();
    if (!s || /\d/.test(s)) return false;
    var t = s.split(/[^a-zçğıöşüâîû]+/).filter(Boolean);
    return t.length > 0 && !t.every(function (w) { return HS_DEGIL.test(w); });
  }
  function hsSecimler() { try { var o = JSON.parse(LS.get(HS_KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  var hsOnb = { anahtar: null, idx: null, adlar: null };
  function hsTum(names) {
    var l = (names || []).slice();
    Object.keys(PADI).forEach(function (p) { if (p === PANO) return; try { (JSON.parse(LS.get("hp_isimler_" + p) || "[]") || []).forEach(function (x) { l.push(x); }); } catch (e) {} });
    return l;
  }
  function hsIndeks(names) {
    var l = hsTum(names), k = l.join("\u0001");
    if (hsOnb.anahtar === k) return hsOnb;
    var idx = {}, adlar = {};
    l.forEach(function (n) {
      var p = hsParca(n), kayit = hsLow(p.tam); if (!kayit) return;
      [p.dis, hsIsimMi(p.ic) ? p.ic : ""].forEach(function (x) { var q = hsLow(x); if (!q) return; (idx[q] = idx[q] || {})[kayit] = 1; });
      if (!p.ic && !adlar[hsLow(p.dis)]) adlar[hsLow(p.dis)] = p.dis; // parantezsiz kayıt: hesabın yazılışı
    });
    hsOnb = { anahtar: k, idx: idx, adlar: adlar }; return hsOnb;
  }
  var HESAP = {
    parca: hsParca,
    isimMi: hsIsimMi,
    // {sahip, belirsiz, dis, ic}: sahip null ise kayıt kendi başınadır
    durum: function (n, names) {
      var p = hsParca(n); if (!p.ic) return { sahip: null, belirsiz: false, dis: p.dis, ic: "" };
      var I = hsIndeks(names), kayit = hsLow(p.tam);
      var baska = function (x) { var o = I.idx[hsLow(x)] || {}; return Object.keys(o).some(function (r) { return r !== kayit; }); };
      var xr = baska(p.dis), yr = hsIsimMi(p.ic) && baska(p.ic), ad = function (x) { return I.adlar[hsLow(x)] || x; };
      var sc = hsSecimler()[kayit]; // kullanıcının seçimi her zaman önce gelir (otomatik kararı da değiştirebilir)
      if (sc === "dis" || sc === "ic" || sc === "ayri") return { sahip: sc === "dis" ? ad(p.dis) : sc === "ic" ? ad(p.ic) : null, belirsiz: false, secildi: sc, dis: p.dis, ic: p.ic };
      if (xr && yr) return { sahip: null, belirsiz: true, secildi: "", dis: p.dis, ic: p.ic };
      return { sahip: xr ? ad(p.dis) : yr ? ad(p.ic) : null, belirsiz: false, secildi: "", dis: p.dis, ic: p.ic };
    },
    sahip: function (n, names) { return HESAP.durum(n, names).sahip; },
    sec: function (n, ne) { var o = hsSecimler(), k = hsLow(hsParca(n).tam); if (ne) o[k] = ne; else delete o[k]; LS.set(HS_KEY, JSON.stringify(o)); hsOnb.anahtar = null; },
    // Hesap sahibi + aynı hesaptaki bu panodaki kayıtlar (telefonu birlikte kaydedilecek anahtarlar)
    grup: function (n, names, anahtar) {
      anahtar = anahtar || function (x) { return x; };
      var o = HESAP.sahip(n, names) || (names || []).some(function (x) { return HESAP.sahip(x, names) && hsLow(HESAP.sahip(x, names)) === hsLow(n); }) && n;
      if (!o) return [anahtar(n)];
      var g = [o]; (names || []).forEach(function (x) { var s = HESAP.sahip(x, names); if (s && hsLow(s) === hsLow(o)) g.push(x); });
      g.push(n); var out = []; g.forEach(function (x) { x = anahtar(x); if (x && out.indexOf(x) < 0) out.push(x); }); return out;
    },
    // Telefon listesini hesaplara göre doldurur: telefonu olmayan üyeler hesap sahibinin telefonunu kullanır.
    // Kural (2026-12-20): üyenin kendi telefonu varsa (sahibinkinden farklı) korunur; mesajlar ona gider, kayıt yine hesapta kalır.
    // Üyenin kendi telefonu hesap sahibine yazılmaz.
    doldur: function (T, names, anahtar) {
      anahtar = anahtar || function (x) { return x; };
      var t = Object.assign({}, T || {}), gs = {};
      (names || []).forEach(function (x) { var o = HESAP.sahip(x, names); if (!o) return; var k = hsLow(o); (gs[k] = gs[k] || { o: o, u: [] }).u.push(x); });
      Object.keys(gs).forEach(function (k) {
        var G = gs[k], v = t[anahtar(G.o)];
        if (!v) return; G.u.forEach(function (x) { var a = anahtar(x); if (!t[a]) t[a] = v; });
      });
      return t;
    },
    // Telefonun kendisine ait olup olmadığı (aynı numara mı): son 10 hane karşılaştırılır
    telAyni: function (a, b) { var f = function (x) { return String(x == null ? "" : x).replace(/\D/g, "").slice(-10); }; return !!f(a) && f(a) === f(b); },
    // Bir kaydın telefonu değişince hangi anahtarlara yazılacağı:
    //  - hesaba bağlı bir üye (ör. "Adnan Bozkaya (Fatma)") → yalnız kendi kaydı (kendi telefonu olur, hesapta kalır)
    //  - hesap sahibi → kendisi + telefonu boş olan ya da sahibin eski telefonunu taşıyan üyeler (kendi telefonu olan üyelere dokunulmaz)
    telHedef: function (n, names, T, anahtar) {
      anahtar = anahtar || function (x) { return x; }; T = T || {};
      if (HESAP.sahip(n, names)) return [anahtar(n)];
      var kn = anahtar(n), eski = T[kn];
      return HESAP.grup(n, names, anahtar).filter(function (x) { return x === kn || !T[x] || (eski && HESAP.telAyni(T[x], eski)); });
    },
    // Kişi kartı için: belirsizse soru, hesaba bağlıysa kısa bilgi satırı
    kutu: function (n, names, degisti) {
      var d = HESAP.durum(n, names); if (!d.ic) return null;
      var w = document.createElement("div"); w.className = "hsbox";
      w.style.cssText = "margin:0 0 8px;padding:8px 10px;border-radius:10px;font-size:.92rem;line-height:1.4;" + (d.belirsiz ? "background:#fff4d6;color:#6b4a00;border:1px solid #e8c766" : "background:rgba(127,127,127,.12)");
      var b = function (t, f) { var x = document.createElement("button"); x.type = "button"; x.textContent = t; x.style.cssText = "margin:6px 6px 0 0"; x.onclick = f; return x; };
      var bitti = function (ne) { HESAP.sec(n, ne); if (degisti) degisti(); };
      var secenek = function () { var a = [b(d.dis, function () { bitti("dis"); }), b(d.ic, function () { bitti("ic"); }), b("Ayrı kalsın", function () { bitti("ayri"); })]; if (d.secildi) a.push(b("Otomatik", function () { bitti(""); })); return a; };
      if (d.belirsiz) {
        var p = document.createElement("div"); p.textContent = "❓ Hem “" + d.dis + "” hem “" + d.ic + "” başka kayıtlarda da geçiyor. Bu kayıt kimin hesabında olsun (telefonu kimin)?";
        w.append.apply(w, [p].concat(secenek()));
      } else {
        var s = document.createElement("span"); s.textContent = (d.sahip ? "📱 " + d.sahip + " hesabında: kendi telefonu yoksa " + d.sahip + "’in telefonu kullanılır." : "📱 Bu kayıt ayrı tutuluyor (kendi telefonu).") + (d.secildi ? " (senin seçimin)" : "");
        var deg = b("Değiştir", function () { deg.remove(); var q = document.createElement("div"); q.textContent = "Kimin hesabında olsun?"; w.append.apply(w, [q].concat(secenek())); });
        w.append(s, document.createElement("br"), deg);
      }
      return w;
    }
  };
  /* Başkası hesabına yer dağıtan kişinin (hesap sahibinin) dağıttığı kişiler: bu panodaki, hesabı ona bağlı kayıtlar */
  HESAP.uyeler = function (n, names) {
    var k = hsLow(hsTemiz(n)); if (!k) return [];
    var out = []; (names || []).forEach(function (x) { if (hsLow(x) === hsLow(n)) return; var s = HESAP.sahip(x, names); if (s && hsLow(hsTemiz(s)) === k && out.indexOf(x) < 0) out.push(x); });
    return out.sort(function (a, b) { return a.localeCompare(b, "tr"); });
  };
  /* Kimlik kartı için düğme: “👥 Dağıttığı kişiler (3)”; dokununca isimler açılır, isme dokununca o kişinin kimliği açılır.
   * Kart hesaba bağlı bir kaydınsa aynı hesaptaki öteki kişiler (ve hesap sahibi) gösterilir. */
  HESAP.dagitim = function (n, names, ac) {
    var u = HESAP.uyeler(n, names), sahip = null, bas;
    if (u.length) bas = "👥 Dağıttığı kişiler (" + u.length + ")";
    else {
      sahip = HESAP.sahip(n, names); if (!sahip) return null;
      var sk = hsLow(hsTemiz(sahip)), sa = (names || []).filter(function (x) { return hsLow(hsTemiz(x)) === sk && !HESAP.parca(x).ic; })[0];
      u = HESAP.uyeler(sahip, names).filter(function (x) { return hsLow(x) !== hsLow(n); });
      if (sa && hsLow(sa) !== hsLow(n)) u.unshift(sa);
      if (!u.length) return null;
      bas = "👥 " + sahip + " hesabındaki öteki kişiler (" + u.length + ")";
    }
    var w = document.createElement("div"); w.className = "hsdag"; w.style.cssText = "margin:0 0 8px";
    var t = document.createElement("button"); t.type = "button"; t.textContent = bas + " ▾"; t.style.cssText = "margin:0";
    var l = document.createElement("div"); l.hidden = true; l.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:8px";
    u.forEach(function (x) { var b = document.createElement("button"); b.type = "button"; b.className = "small"; b.textContent = "🪪 " + x; b.setAttribute("aria-label", x + ": kimlik kartını aç"); b.onclick = function () { ac(x); }; l.append(b); });
    var ip = document.createElement("small"); ip.className = "muted"; ip.style.cssText = "flex-basis:100%"; ip.textContent = "İsme dokununca o kişinin kimliği açılır; oradan yerlerini ve mesajını gönderebilirsiniz.";
    l.append(ip);
    t.onclick = function () { l.hidden = !l.hidden; t.textContent = bas + (l.hidden ? " ▾" : " ▴"); };
    w.append(t, l); return w;
  };
  window.HPHesap = HESAP;

  /* ---------------- Okuma uygulaması linki: yer verilen kişiye kendi adına verilmiş bütün yerleri açan link ----------------
   * Parantezli isimlerde ("Adnan Bozkaya (Fatma)") asıl okuyucu parantez içindeki kişidir, baştaki isim aracıdır:
   * mesaj aracıya (hesap sahibine) gider ve onun hesabındaki her okuyucunun linki ayrı satırda yazılır.
   * Link okuma sayfasını "okuyucu" düzeninde açar (?y=1): pano, isimler ve telefonlar görünmez. */
  var OKU_TABAN = (function () {
    try { return new URL("kuran-oku/", me && me.src ? me.src : location.href).href; }
    catch (e) { return "https://ubeydpolat.github.io/kuranhatmi1/panolar/kuran-oku/"; }
  })();
  /* Okuma dizini: aynı projenin dağıtımlarından güncel olana yazılır (biri eski sürümde kalsa da çalışsın) */
  var OKU_APILER = ["https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec"];
  function okuDizinGonder(dz) {
    var i = 0, body = JSON.stringify({ op: "okuDizin", pano: PANO, k: LS.get("hp_key") || "", m: dz });
    // Son çalışan adres önce denenir; sayfa kapansa da istek tamamlansın diye keepalive (64 KB'a kadar)
    var L = OKU_APILER.slice(), iyi = LS.get("hp_api_oku");
    if (iyi && L.indexOf(iyi) > 0) { L.splice(L.indexOf(iyi), 1); L.unshift(iyi); }
    var dene = function () {
      if (i >= L.length) return Promise.reject(0);
      var u = L[i++];
      return fetch(u, { method: "POST", body: body, redirect: "follow", keepalive: body.length < 60000 })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { if (j && j.ok) { LS.set("hp_api_oku", u); return j; } return dene(); }, function () { return dene(); });
    };
    return dene();
  }
  /* İki kaydın yerleri: Üç Aylar tek kartta Kur'an sırasıyla birleşir, diğerlerinde yerler alt alta eklenir */
  function okuBirlestir(E, L) {
    if (!E) return L;
    if (PANO !== "ucaylar") return E.concat(L);
    var P = [], al = function (q) { var m = /(?:^|&)p=([^&]*)/.exec(q); if (m) m[1].split(",").forEach(function (x) { if (x && P.indexOf(x) < 0) P.push(x); }); };
    E.concat(L).forEach(function (y) { al(y.q); });
    var no = function (x) { var s = String(x.split("_")[2] || "0.0").split("."); return +s[0] * 1000 + +s[1]; };
    P.sort(function (a, b) { return no(a) - no(b); });
    return [{ ek: "", q: E[0].q.replace(/(^|&)p=[^&]*/, "$1p=" + P.join(",")) }];
  }
  var OKU_PANO = { kuran: "Kur'an Hatmi", ucaylar: "Üç Aylar Hatmi", cevsen: "Cevşen Hatmi" }, okuZam = 0;
  var HPOKU = {
    taban: OKU_TABAN,
    url: function (q) { return OKU_TABAN + "?" + String(q || "").replace(/^\?/, "").replace(/&geri=[^&]*/g, "") + "&y=1"; },
    okuyucu: function (n) { var p = hsParca(n); return p.ic && hsIsimMi(p.ic) ? p.ic : p.tam; },
    // Mesajın gideceği kişinin (hesap sahibinin) hesabındaki kayıtlar: önce kendi adı, sonra aracı olduğu kayıtlar
    uyeler: function (n, names) {
      names = (names || []).slice(); if (names.map(hsLow).indexOf(hsLow(n)) < 0) names.push(n);
      var o = HESAP.sahip(n, names) || n, k = hsLow(o), out = [], gor = {};
      var ekle = function (x) { var q = hsLow(x); if (!q || gor[q]) return; gor[q] = 1; out.push(x); };
      names.forEach(function (x) { if (hsLow(x) === k) ekle(x); });
      names.forEach(function (x) { var s = HESAP.sahip(x, names); if (s && hsLow(s) === k) ekle(x); });
      ekle(n);
      return out;
    },
    sorgu: function (u) { return String(u || "").split("?")[1] ? String(u).split("?")[1].replace(/&y=1$/, "") : ""; },
    // Birden çok okuma (Kur'an + Üç Aylar + Cevşen …) tek linkte: ../oku/ sayfası seçenekleri gösterir
    /* Kişiye özel link (?t=kod): kod kişinin panoda kayıtlı telefon numarasından üretilir (numara geri çözülemez).
       Okuma uygulaması bu kodla kişiyi tanır, isim sormadan onun güncel yerlerini açar. Telefonu kayıtlı değilse
       link eskisi gibi isimli gider; grup linkiyle gelen kişiye isim ekranı açılır. Her pano HPOku.tel(isim) verir. */
    tel: null,
    telKod: function (tel) {
      var d = String(tel || "").replace(/\D/g, ""); if (d.length < 10) return ""; d = d.slice(-10);
      var s = "hp1:" + d, h1 = 0xdeadbeef ^ 7, h2 = 0x41c6ce57 ^ 7;
      for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
    },
    kod: function (x) { try { return HPOKU.tel ? HPOKU.telKod(HPOKU.tel(x)) : ""; } catch (e) { return ""; } },
    toplu: function (ad, E, t) {
      return OKU_TABAN.replace(/kuran-oku\/$/, "oku/") + (t ? "?t=" + t : "?ad=" + encodeURIComponent(ad)) +
        E.map(function (e) { return "&l=" + encodeURIComponent((OKU_PANO[e.pano] || "Okuma") + (e.ek ? " – " + e.ek : "") + "|" + e.q); }).join("");
    },
    // Bu panodaki herkesin okuma yerleri bu cihazda saklanır; diğer panolar mesaja bunları da ekler
    kaydet: function (names, urlOf) {
      if (!OKU_PANO[PANO]) return;
      clearTimeout(okuZam); okuZam = setTimeout(function () {
        var o = {}, dz = {};
        (names || []).forEach(function (x) {
          var u = null; try { u = urlOf(x); } catch (e) {} if (!u) return; if (!Array.isArray(u)) u = [{ ek: "", u: u }];
          var L = u.filter(function (y) { return y && y.u; }).map(function (y) { return { ek: y.ek || "", q: HPOKU.sorgu(y.u) }; });
          if (!L.length) return;
          /* sonundaki numara atılınca aynı isme düşen kayıtlar (Ahmet 1, Ahmet 2) tek kişide toplanır: hiçbir yer kaybolmaz */
          var k = hsLow(hsTemiz(x)), pr = hsParca(x), tk = HPOKU.kod(x);
          L = okuBirlestir(o[k], L); o[k] = L;
          if (!dz[k]) dz[k] = { ad: HPOKU.okuyucu(x), a: pr.ic && hsIsimMi(pr.ic) ? pr.dis : "", L: L }; else dz[k].L = L;
          if (tk && !dz[k].t) dz[k].t = tk;
        });
        LS.set("hp_oku_" + PANO, JSON.stringify({ t: Date.now(), m: o }));
        /* Tek grup linki için: okuma yerleri sunucudaki okuma dizinine de yazılır (yalnız değiştiyse) */
        var dj = JSON.stringify(dz);
        if (dj !== LS.get("hp_okudz_" + PANO) && LS.get("hp_key")) {
          okuDizinGonder(dz).then(function (r) { if (r && r.ok) LS.set("hp_okudz_" + PANO, dj); }, function () {});
        }
      }, 1500);
    },
    digerleri: function (x) {
      var out = [], k = hsLow(hsTemiz(x));
      Object.keys(OKU_PANO).forEach(function (p) {
        if (p === PANO) return;
        try { var d = JSON.parse(LS.get("hp_oku_" + p) || "null"), L = d && d.m && d.m[k]; if (L) L.forEach(function (e) { out.push({ pano: p, ek: e.ek, q: e.q }); }); } catch (e) {}
      });
      return out;
    },
    // urlOf(kayıt) → "url" | [{ek:"3. Hatim", u:"url"}, …] | null — diğer panolardaki yerler de eklenir; her okuyucuya tek link
    blok: function (n, names, urlOf, secili) {
      var L = [], sk = null;
      // secili: mesajda bilgisi yer alacak kişiler (hesaptaki isimlerin yanındaki tıklar); verilmezse hepsi
      // Seçim verilmezse (kimlik kartı, toplu gönderim): herkese yalnız kendi linki; kendi yeri hiç yoksa hesabındakilerin linki
      if (!Array.isArray(secili)) { var kendi = HPOKU.blok(n, names, urlOf, [n]); if (kendi) return kendi; }
      if (Array.isArray(secili)) { sk = {}; secili.forEach(function (x) { sk[hsLow(x)] = 1; }); }
      HPOKU.uyeler(n, names).forEach(function (x) {
        if (sk && !sk[hsLow(x)]) return;
        var E = [], u = null; try { u = urlOf(x); } catch (e) {}
        if (u) { if (!Array.isArray(u)) u = [{ ek: "", u: u }]; u.forEach(function (y) { if (y && y.u) E.push({ pano: PANO, ek: y.ek || "", q: HPOKU.sorgu(y.u) }); }); }
        E = E.concat(HPOKU.digerleri(x));
        // Hesap sahibiyse: kendi hesabından yer verdiği kişilerin (maiyetindekilerin) yerleri de "d=1" etiketiyle
        // aynı linke eklenir; okuma uygulamasında yalnız Ayarlar'daki Takvime ekle / Senelik çizelge listesinde
        // isimleriyle gösterilip paylaşılır, kendi okuma/"Okudum" akışına karışmaz.
        HESAP.uyeler(x, names).forEach(function (m) {
          if (hsLow(m) === hsLow(x)) return;
          var Em = [], um = null; try { um = urlOf(m); } catch (e) {}
          if (um) { if (!Array.isArray(um)) um = [{ ek: "", u: um }]; um.forEach(function (y) { if (y && y.u) Em.push({ pano: PANO, ek: y.ek || "", q: HPOKU.sorgu(y.u) }); }); }
          Em = Em.concat(HPOKU.digerleri(m));
          var mad = HPOKU.okuyucu(m);
          Em.forEach(function (e) { E.push({ pano: e.pano, ek: e.ek, q: e.q + "&d=1&ad=" + encodeURIComponent(mad) }); });
        });
        if (!E.length) return;
        var ad = HPOKU.okuyucu(x);
        L.push({ ad: ad, ic: hsIsimMi(hsParca(x).ic), u: HPOKU.toplu(ad, E, HPOKU.kod(x)) });
      });
      if (!L.length) return "";
      // Parantezli isimlerde mesaj aracıya gider, o da okuyucuya iletir; cümle okuyucuya hitap eder
      var cum = function (e) { return (e.ic ? e.ad + ", size" : "Size") + " verilen yerleri bu linkten açıp okuyabilirsiniz:\n" + e.u; };
      if (L.length === 1) return cum(L[0]);
      return L.map(function (e) { return cum({ ic: true, ad: e.ad, u: e.u }); }).join("\n\n");
    },
    // Link cümlesi yer bilgisinin altına, "Allah kabul etsin" satırının üstüne girer; o satır yoksa sona eklenir
    ekle: function (msg, blok) {
      msg = String(msg || ""); if (!blok || msg.indexOf(blok) >= 0) return msg;
      var L = msg.replace(/\s+$/, "").split("\n"), i = -1;
      for (var j = L.length - 1; j >= 0; j--) if (/^\s*Allah kabul etsin/i.test(L[j])) { i = j; break; }
      if (i > 0) { L.splice(i, 0, blok); return L.join("\n"); }
      return msg.replace(/\s+$/, "") + "\n\n" + blok;
    },
    // Taslaktaki {okuma} yerine okuma uygulaması linki (tarif cümlesiyle) yazılır; link yoksa o satır çıkar
    yerlestir: function (msg, blok) {
      msg = String(msg || ""); if (msg.indexOf("{okuma}") < 0) return msg;
      if (blok) return msg.split("{okuma}").join(blok);
      return msg.split("\n").filter(function (l) { return l.trim() !== "{okuma}"; }).join("\n").split("{okuma}").join("");
    },
    cikar: function (msg, blok) {
      msg = String(msg || ""); if (!blok) return msg;
      return msg.split("\n\n" + blok).join("").split(blok + "\n").join("").split("\n" + blok).join("").split(blok).join("").replace(/\s+$/, "");
    }
  };
  window.HPOku = HPOKU;

  /* ---------------- Panolar arası yer bilgisi ----------------
   * Her pano çizildikçe kişilerin kısa yer yazısını bu cihazda saklar ("hp_yerler_<pano>").
   * Bir kişinin bu panoda yeri yoksa kimlik kartında öteki panolardaki yerleri gösterilir; dokununca o pano kişinin kartıyla açılır. */
  var PYOL = { kuran: "kuran", ucaylar: "ucaylar", cevsen: "cevsen" }, PIC = { kuran: "📖", ucaylar: "🌙", cevsen: "📿" }, yerZam = 0, yerOku = {};
  var GOMULU = /[?&]gomulu=1/.test(location.search), tazeleP = null, ESKI = 10 * 60000;
  var yerT = function (p) { return +(LS.get("hp_yerler_t_" + p) || 0); };
  var HPYER = {
    kaydet: function (fn) {
      if (!PADI[PANO]) return;
      clearTimeout(yerZam); yerZam = setTimeout(function () {
        var L = null; try { L = fn(); } catch (e) {} if (!Array.isArray(L)) return;
        var o = {}; L.forEach(function (x) { if (!x || !x[0]) return; var k = isimNorm(x[0]); if (!k) return; var y = String(x[1] || "").slice(0, 300); if (o[k]) { if (y && o[k][1].indexOf(y) < 0) o[k][1] = (o[k][1] ? o[k][1] + " · " : "") + y; } else o[k] = [String(x[0]).slice(0, 60), y]; });
        cacheSet("hp_yerler_" + PANO, JSON.stringify(o)); cacheSet("hp_yerler_t_" + PANO, String(Date.now()));
      }, 1200);
    },
    /* Öteki panoların yer bilgisi bu telefonda yoksa ya da eskiyse o panolar gizli çerçevede açılıp yenilenir (kimlik kartı açılınca) */
    tazele: function () {
      if (GOMULU || !PADI[PANO]) return Promise.resolve(false);
      if (tazeleP) return tazeleP;
      var eski = Object.keys(PADI).filter(function (p) { return p !== PANO && Date.now() - yerT(p) > ESKI; });
      if (!eski.length) return Promise.resolve(false);
      tazeleP = Promise.all(eski.map(function (p) {
        return new Promise(function (res) {
          var t0 = yerT(p), son = 0, bas = Date.now(), f = document.createElement("iframe");
          f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); f.title = PADI[p];
          f.style.cssText = "position:fixed;left:-9999px;top:0;width:360px;height:600px;border:0;opacity:0;pointer-events:none";
          try { f.src = new URL("../" + PYOL[p] + "/?gomulu=1", location.href).href; } catch (e) { f.src = "../" + PYOL[p] + "/?gomulu=1"; }
          var iv = setInterval(function () {
            var t = yerT(p); if (t > t0 && t !== son) { son = t; bas = Date.now() - 22000; }   // ilk yazmadan sonra 8 sn daha (sunucudan gelen hâl de yazılsın)
            if (Date.now() - bas > 30000) { clearInterval(iv); try { f.remove(); } catch (e) {} res(son > t0); }
          }, 500);
          document.body.append(f);
        });
      })).then(function (R) { tazeleP = null; return R.some(Boolean); });
      return tazeleP;
    },
    diger: function (n) {
      var k = isimNorm(n), out = []; if (!k) return out;
      Object.keys(PADI).forEach(function (p) {
        if (p === PANO) return;
        var raw = LS.get("hp_yerler_" + p) || "", c = yerOku[p];
        if (!c || c.raw !== raw) { var m = {}; try { m = JSON.parse(raw || "{}") || {}; } catch (e) {} c = yerOku[p] = { raw: raw, m: m }; }
        var e = c.m[k];
        if (e && e[1]) out.push({ pano: p, ad: PADI[p], isim: e[0], yer: e[1] });
        else if (HPIsim.nerede(n).indexOf(PADI[p]) >= 0 || e) out.push({ pano: p, ad: PADI[p], isim: e ? e[0] : String(n), yer: "" });
      });
      return out;
    },
    link: function (p, isim) {
      var q = "/?kisi=" + encodeURIComponent(isim) + (HPYER.ana ? "&ana=1" : "");
      try { return new URL("../" + PYOL[p] + q, location.href).href; } catch (e) { return "../" + PYOL[p] + q; }
    },
    // Kimlik kartı kutusu: kişinin öteki panolardaki yerleri (Kişiler sayfasındaki gibi), dokununca o pano kişinin kartıyla açılır (yoksa null)
    kutu: function (n, burada) {
      var w = document.createElement("div"); w.className = "hpyer";
      w.style.cssText = "margin:0 0 10px;padding:10px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:rgba(127,127,127,.08);display:flex;flex-direction:column;gap:8px";
      function doldur(bekle) {
        var L = HPYER.diger(n); w.replaceChildren();
        if (!L.length) {
          if (!bekle) { w.style.display = "none"; return; }
          var y = document.createElement("small"); y.style.opacity = ".75"; y.textContent = "⏳ Öteki panolardaki yerleri yükleniyor…"; w.append(y); w.style.display = "flex"; return;
        }
        w.style.display = "flex";
        var h = document.createElement("b"); h.textContent = burada ? "Öteki panolardaki yerleri:" : "Bu panoda yeri yok. Öteki panolardaki yerleri:"; w.append(h);
        L.forEach(function (e) {
          var a = document.createElement("a"); a.href = HPYER.link(e.pano, e.isim);
          a.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid rgba(127,127,127,.45);text-decoration:none;color:inherit;min-height:44px;box-sizing:border-box";
          var i = document.createElement("span"); i.textContent = PIC[e.pano] || "•"; i.style.fontSize = "1.2rem";
          var s = document.createElement("span"); s.style.cssText = "flex:1;display:flex;flex-direction:column;gap:2px;min-width:0";
          var t = document.createElement("b"); t.textContent = e.ad; s.append(t);
          var m = document.createElement("small"); m.style.cssText = "opacity:.8"; m.textContent = e.yer || (bekle ? "⏳ yükleniyor…" : "Bu hatimde yeri yok"); s.append(m);
          var g = document.createElement("b"); g.textContent = "›"; g.style.cssText = "font-size:1.3rem;opacity:.7";
          a.append(i, s, g); a.setAttribute("aria-label", e.ad + " panosunu " + e.isim + " kişisinin kartıyla aç"); w.append(a);
        });
      }
      var pr = HPYER.tazele(), bek = !!tazeleP;
      doldur(bek);
      if (bek) pr.then(function () { doldur(false); }, function () { doldur(false); });
      return w.style.display === "none" ? null : w;
    },
    // Pano "?kisi=İsim" ile açıldıysa veri gelince o kişinin kartı açılır
    acilis: function (hazir, ac) {
      var n = "", ana = false; try { var sp = new URLSearchParams(location.search); n = sp.get("kisi") || ""; ana = sp.get("ana") === "1"; } catch (e) {}
      if (!n) return;
      try { var u = new URL(location.href); u.searchParams.delete("kisi"); u.searchParams.delete("ana"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (e) {}
      if (ana) HPYER.ana = true;
      var k = 0, iv = setInterval(function () { var ok = false; try { ok = hazir(); } catch (e) {} if (!ok && ++k < 60) return; clearInterval(iv); if (ok) setTimeout(function () { try { ac(n); } catch (e) {} if (ana) HPYER.anaDonus(); }, 300); }, 500);
    },
    /* Ana ekrandan açılan kişi kartı kapanınca (✕, Kapat, geri tuşu) ana ekrana dönülür.
       "Listede/Panoda göster" ya da "↑ Pano başına dön" seçilirse panoda kalınır. */
    anaDonus: function () {
      var acik = false, kapaT = 0, dur = false, perde = null;
      function perdeKoy() {
        if (perde) return; perde = document.createElement("div"); perde.setAttribute("aria-hidden", "true");
        perde.style.cssText = "position:fixed;inset:0;z-index:2147481000;background:var(--bg,#f6f3ec)"; document.body.append(perde);
      }
      // Sayfaya ileri/geri ile dönülürse (önbellekten) perde kalmasın
      window.addEventListener("pageshow", function (e) { if (e.persisted && perde) { perde.remove(); perde = null; } });
      document.addEventListener("click", function (e) { if (e.target instanceof Element && e.target.closest(".hwback")) dur = true; }, true);
      var iv = setInterval(function () {
        var cb = document.getElementById("cardBack");
        if (dur || (cb && !cb.hidden && getComputedStyle(cb).display !== "none")) { clearInterval(iv); if (perde) { perde.remove(); perde = null; } return; }
        if (document.querySelector(".hwwin")) { acik = true; kapaT = 0; if (perde) { perde.remove(); perde = null; } return; }
        if (!acik) return;
        /* Pencere kapanır kapanmaz Kişiler listesi bir perdeyle örtülür (ana ekrana dönerken Kişiler görünmesin) */
        if (!kapaT) { kapaT = Date.now(); perdeKoy(); return; }
        if (Date.now() - kapaT < 300) return;
        clearInterval(iv);
        anayaDon();
      }, 150);
    }
  };
  window.HPYer = HPYER;

  /* ---------------- Ana ekrana dönüş ----------------
   * 🏠 / "‹ Panolar" gibi ana ekran bağlantıları yeni bir geçmiş adımı eklemez: ana ekrandan gelindiyse
   * geçmişte geri gidilir, gelinmediyse bu sayfanın yerine ana ekran açılır. Böylece telefonun geri tuşu
   * "ana ekran → Kişiler → ana ekran → Kişiler…" diye dönüp durmaz. */
  var ANA_U = (function () { try { return new URL(".", (me && me.src) || location.href).href.split(/[?#]/)[0]; } catch (e) { return ""; } })();
  function anaMi(u) { try { var x = new URL(u, location.href); return (x.origin + x.pathname).replace(/index\.html$/, "") === ANA_U; } catch (e) { return false; } }
  function anayaDon() {
    /* okuma uygulamasının yönetici bölümünde (çerçeve içinde) açıldıysa: çerçeve kapanır, uygulamaya dönülür */
    try { if (window.parent !== window && window.parent.HPYon) { window.parent.HPYon.kapat(); return; } } catch (e) {}
    var st = history.state, n = st == null ? 0 : (typeof st.hw === "number" ? st.hw : -1);
    if (n >= 0 && document.referrer && anaMi(document.referrer) && history.length > n + 1) history.go(-(n + 1));
    else location.replace(ANA_U);
  }
  window.HPAnaya = anayaDon;
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target instanceof Element && e.target.closest("a[href]");
    if (!a || a.target === "_blank" || anaMi(location.href) || !anaMi(a.href)) return;
    e.preventDefault(); anayaDon();
  });

  /* ---------------- Tam sayfa isim seçme (Kişiler arama kutusu) ----------------
   * Kutuya dokununca ayrı sayfa açılır: yazma kutusu en üstte, klavye altta, isimler yazılan harflere göre sıralı.
   * İsimler kaydırılınca klavye gizlenir; kutuya dokununca yeniden açılır. İsme dokununca seçilir, sayfa ve klavye kapanır.
   * o = { names(), others(), info(n), pick(n), kal() } — kal() doğruysa (ör. grup düzenleme) seçimden sonra sayfa açık kalır. */
  var HPSEC = (function () {
    var S = { el: null, inp: null, list: null, info: null, o: null, hedef: null, sec: false, gecmis: false };
    var low = function (s) { return String(s == null ? "" : s).toLocaleLowerCase("tr").replace(/\s+/g, " ").trim(); };
    var fit = function (n, q) { var k = low(n); return k.indexOf(q) === 0 || k.split(" ").some(function (w) { return w.indexOf(q) === 0; }); };
    function mk(t, x, c) { var e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; }
    function boy() {
      if (!S.el || S.el.hidden) return; var v = window.visualViewport;
      S.el.style.height = (v ? v.height : window.innerHeight) + "px"; S.el.style.top = (v ? v.offsetTop : 0) + "px";
    }
    function kur() {
      if (S.el) return;
      var st = document.createElement("style");
      st.textContent = "#hpSecici{position:fixed;left:0;right:0;top:0;height:100vh;z-index:2147482000;display:flex;flex-direction:column;gap:8px;padding:max(10px,env(safe-area-inset-top,0px)) 12px 8px;background:var(--bg,var(--surface,#fffaf0));color:var(--fg,var(--ink,inherit));box-sizing:border-box;font:inherit}" +
        "#hpSecici[hidden]{display:none}" +
        "#hpSecici .hpst{display:flex;gap:8px;align-items:center;flex:0 0 auto}" +
        "#hpSecici .hpst input{flex:1 1 auto;min-width:0;font:inherit;font-size:1.1rem;min-height:50px;padding:8px 12px;border-radius:12px;border:2px solid var(--accent,#0F6E56);background:var(--card,#fff);color:inherit;box-sizing:border-box}" +
        "#hpSecici .hpsx{flex:0 0 48px;height:48px;border-radius:50%;border:1px solid var(--line,#ccc);background:var(--card,#fff);color:inherit;font-size:1.2rem;font-weight:700;cursor:pointer;padding:0}" +
        "#hpSecici .hpsi{flex:0 0 auto;font-size:.88rem;opacity:.8;margin:0}" +
        "#hpSecici .hpsl{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;border:1px solid var(--line,#ccc);border-radius:12px;background:var(--card,#fff)}" +
        "#hpSecici .hpsl button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;min-height:50px;padding:10px 14px;border:0;border-bottom:1px solid var(--line,#ddd);background:transparent;color:inherit;font:inherit;font-weight:600;text-align:left;cursor:pointer;border-radius:0}" +
        "#hpSecici .hpsl button:last-child{border-bottom:0}#hpSecici .hpsl button:active{background:rgba(127,127,127,.15)}" +
        "#hpSecici .hpsl small{font-weight:400;opacity:.75}#hpSecici .hpsl p{margin:12px 14px;opacity:.75}" +
        "#hpSecici .hpsh{padding:6px 14px;font-size:.8rem;font-weight:700;opacity:.7;background:rgba(127,127,127,.08)}";
      document.head.append(st);
      var el = mk("section"); el.id = "hpSecici"; el.hidden = true; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "İsim seç");
      var top = mk("div", null, "hpst"), inp = mk("input"); inp.type = "search"; inp.autocomplete = "off"; inp.spellcheck = false;
      inp.setAttribute("autocorrect", "off"); inp.setAttribute("autocapitalize", "words"); inp.setAttribute("aria-label", "İsim yazın"); inp.placeholder = "İsim yazın"; inp.name = "hp-sec-" + Date.now();
      var x = mk("button", "✕", "hpsx"); x.type = "button"; x.title = "Kapat"; x.setAttribute("aria-label", "İsim seçme sayfasını kapat");
      x.onclick = function () { kapat(true); };
      top.append(inp, x);
      var info = mk("p", null, "hpsi"), list = mk("div", null, "hpsl");
      el.append(top, info, list); document.body.append(el);
      inp.addEventListener("input", function () { list.scrollTop = 0; ciz(); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } if (e.key === "Escape") { e.preventDefault(); kapat(true); } });
      ["touchmove", "wheel"].forEach(function (t) { list.addEventListener(t, function () { if (document.activeElement === inp) inp.blur(); }, { passive: true }); });
      if (window.visualViewport) { visualViewport.addEventListener("resize", boy); visualViewport.addEventListener("scroll", boy); }
      window.addEventListener("resize", boy);
      S.el = el; S.inp = inp; S.list = list; S.info = info;
    }
    function ciz() {
      var o = S.o; if (!o) return;
      var q = low(S.inp.value), own = [], oth = [];
      try { own = (o.names() || []).slice(); } catch (e) {}
      try { oth = o.others ? (o.others() || []).slice() : []; } catch (e) {}
      var seen = {}; own.forEach(function (n) { seen[low(n)] = 1; });
      oth = oth.filter(function (n) { return !seen[low(n)]; });
      var srt = function (A) {
        if (!q) return A.sort(function (a, b) { return String(a).localeCompare(String(b), "tr"); });
        var bas = [], ic = [];
        A.forEach(function (n) { if (fit(n, q)) bas.push(n); else if (q.length >= 3 && low(n).indexOf(q) >= 0) ic.push(n); });
        var c = function (a, b) { return String(a).localeCompare(String(b), "tr"); };
        return bas.sort(c).concat(ic.sort(c));
      };
      own = srt(own).slice(0, 400); oth = q ? srt(oth).slice(0, 60) : [];
      S.info.textContent = o.kal && o.kal() ? "Dokunduğunuz isim gruba eklenir ya da çıkarılır; bitince ✕ ile kapatın." : "İsme dokununca seçilir. Kaydırınca klavye gizlenir, kutuya dokununca yeniden açılır.";
      var satir = function (n, oteki) {
        var b = mk("button"); b.type = "button"; b.append(mk("span", n));
        var t = ""; try { t = (o.info && o.info(n)) || ""; } catch (e) {}
        if (/^[✓+]/.test(t)) b.append(mk("small", t)); else if (oteki) b.append(mk("small", "Öteki panoda kayıtlı"));
        b.onclick = function () {
          try { S.inp.blur(); } catch (e) {}
          var kal = false; try { kal = !!(o.kal && o.kal()); } catch (e) {}
          if (kal) { var st = S.list.scrollTop; try { o.pick(n); } catch (e) {} setTimeout(function () { ciz(); S.list.scrollTop = st; }, 60); return; }
          S.sec = true; var f = o.pick; kapat(false); setTimeout(function () { try { f(n); } catch (e) {} }, 30);
        };
        return b;
      };
      var R = own.map(function (n) { return satir(n, false); });
      if (oth.length) { R.push(mk("div", "Öteki panolardaki isimler", "hpsh")); oth.forEach(function (n) { R.push(satir(n, true)); }); }
      if (!R.length) R.push(mk("p", q ? "Bu harflerle başlayan isim yok." : "Henüz isim yok."));
      S.list.replaceChildren.apply(S.list, R);
    }
    // yaziKalsin: ✕ ile kapanınca yazılan harfler arama kutusuna geçer (liste ona göre süzülür)
    function kapat(yaziKalsin, geriden) {
      if (!S.el || S.el.hidden) return;
      var q = S.inp.value, h = S.hedef, o = S.o;
      S.el.hidden = true; S.o = null; S.hedef = null; try { S.inp.blur(); } catch (e) {}
      document.documentElement.style.overflow = S.ovf || "";
      if (S.gecmis && !geriden) { S.gecmis = false; S.yut = true; try { history.back(); } catch (e) {} }
      if (yaziKalsin && h && !S.sec && h.value !== q) {
        h.value = q;
        try { h.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) {}
        setTimeout(function () { var bx = h.nextElementSibling; if (bx && bx.classList && bx.classList.contains("hwio")) { bx.hidden = true; bx.replaceChildren(); } }, 20);
      }
      if (o && o.kapandi) try { o.kapandi(); } catch (e) {}
    }
    function ac(o, hedef) {
      kur(); S.o = o; S.hedef = hedef || null; S.sec = false;
      S.inp.value = hedef ? hedef.value : (o.q || "");
      S.el.hidden = false; boy(); S.list.scrollTop = 0; ciz();
      S.ovf = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
      try { history.pushState({ hpSec: 1 }, ""); S.gecmis = true; } catch (e) {}
      try { S.inp.focus(); var L = S.inp.value.length; S.inp.setSelectionRange(L, L); } catch (e) {}
    }
    // Bir arama kutusuna bağla: dokununca tam sayfa seçme açılır
    function bagla(inp, o) {
      if (!inp || inp.dataset.hpsec) return; inp.dataset.hpsec = "1";
      var a = function (e) { if (S.o) return; try { inp.blur(); } catch (x) {} ac(o, inp); };
      inp.addEventListener("focus", a); inp.addEventListener("click", a);
      inp.setAttribute("inputmode", "none");
    }
    // geri tuşuyla açılan adım, kapatırken history.back() ile geri alınınca oluşan popstate'i yut
    // Telefonun geri tuşu yalnızca bu sayfayı kapatır (alttaki pencere açık kalır). Panoların kendi geri tuşu
    // dinleyicisinden önce çalışması için sayfa yüklenirken kurulur.
    window.addEventListener("popstate", function (e) {
      if (S.yut) { S.yut = false; e.stopImmediatePropagation(); return; }
      if (S.gecmis) { S.gecmis = false; e.stopImmediatePropagation(); if (S.el && !S.el.hidden) kapat(true, true); }
    });
    return { ac: ac, bagla: bagla, kapat: kapat };
  })();
  window.HPSecici = HPSEC;

  /* ---------------- Komut kutusu: dokununca ekranın üstüne kayar (altında önerilen isimlere yer kalır) ---------------- */
  (function () {
    function ustPay() {
      var m = 0;
      try {
        var x = Math.round(window.innerWidth / 2);
        for (var y = 2; y < 120; y += 20) {
          var e = document.elementFromPoint(x, y);
          for (; e && e !== document.body; e = e.parentElement) { var p = getComputedStyle(e).position; if (p === "fixed" || p === "sticky") { var r = e.getBoundingClientRect(); if (r.top <= 4 && r.bottom < window.innerHeight / 3) m = Math.max(m, r.bottom); break; } }
        }
      } catch (e) {}
      return m;
    }
    function kaydir(el) {
      if (!el || !el.isConnected || document.activeElement !== el) return;
      if (el.closest && el.closest("[role=dialog], .hwwin")) return;
      var r = el.getBoundingClientRect(), hedef = r.top + window.scrollY - ustPay() - 8;
      if (Math.abs(r.top - ustPay() - 8) < 6) return;
      try { window.scrollTo({ top: Math.max(0, hedef), behavior: "smooth" }); } catch (e) { window.scrollTo(0, Math.max(0, hedef)); }
    }
    function kur() {
      var el = document.getElementById("cmdInput") || document.getElementById("cmd");
      if (!el || el.dataset.hpust) return; el.dataset.hpust = "1";
      var t = 0;
      el.addEventListener("focus", function () {
        // Sayfa sonunda boşluk bırak ki kutu en üste kayabilsin
        if (!document.getElementById("hpUstPay")) { var d = document.createElement("div"); d.id = "hpUstPay"; d.setAttribute("aria-hidden", "true"); d.style.cssText = "height:70vh;pointer-events:none"; document.body.append(d); }
        clearTimeout(t); t = setTimeout(function () { kaydir(el); }, 120); setTimeout(function () { kaydir(el); }, 450);
      });
      el.addEventListener("blur", function () { setTimeout(function () { var d = document.getElementById("hpUstPay"); if (d && document.activeElement !== el) d.remove(); }, 400); });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kur); else kur();
    setTimeout(kur, 1500);
  })();

  /* ---------------- Yazı kutularında temizleme işareti (✕) ----------------
   * Komut, isim ve mesaj yazma kutularında (yazı varken ve kutu seçiliyken) sağ üstte ✕ çıkar; dokununca kutu boşalır. */
  (function () {
    var cur = null, b = null, padOrj = new WeakMap();
    var uygun = function (e) {
      if (!e || !e.tagName || e.disabled || e.readOnly) return false;
      if (e.closest && e.closest("[data-noclear]")) return false;
      if (e.tagName === "TEXTAREA") return true;
      return e.tagName === "INPUT" && /^(text|search)$/.test(e.type || "text");
    };
    function yap() {
      if (b) return b;
      var st = document.createElement("style");
      st.textContent = "#hpTemizle{position:absolute;z-index:2147483000;width:34px;height:34px;padding:0;margin:0;border:0;border-radius:50%;background:rgba(120,120,120,.28);color:inherit;font:700 17px/34px system-ui,sans-serif;text-align:center;cursor:pointer;display:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}" +
        "#hpTemizle:active{background:rgba(120,120,120,.5)}input[type=search]::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none;display:none}";
      document.head.append(st);
      b = document.createElement("button"); b.type = "button"; b.id = "hpTemizle"; b.textContent = "✕"; b.tabIndex = -1;
      b.setAttribute("aria-label", "Yazıyı temizle"); b.title = "Temizle";
      var sil = function (ev) {
        if (ev) { ev.preventDefault(); ev.stopPropagation(); }
        var e = cur; if (!e) return;
        e.value = ""; try { e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); } catch (x) {}
        try { e.focus(); } catch (x) {} yer();
      };
      b.addEventListener("touchstart", sil, { passive: false });
      b.addEventListener("mousedown", sil);
      b.addEventListener("click", function (ev) { ev.preventDefault(); });
      document.body.append(b);
      return b;
    }
    function yer() {
      var e = cur;
      if (!e || !e.isConnected || document.activeElement !== e || !e.value) { if (b) b.style.display = "none"; return; }
      var r = e.getBoundingClientRect(); if (!r.width || r.width < 90) { if (b) b.style.display = "none"; return; }
      yap();
      var bx = 0, by = 0, bs = getComputedStyle(document.body);
      if (bs.position !== "static") { var br = document.body.getBoundingClientRect(); bx = br.left + scrollX; by = br.top + scrollY; }
      var top = e.tagName === "TEXTAREA" ? r.top + 4 : r.top + (r.height - 34) / 2;
      b.style.left = (r.right - 38 + scrollX - bx) + "px"; b.style.top = (top + scrollY - by) + "px"; b.style.display = "block";
    }
    document.addEventListener("focusin", function (ev) {
      var e = ev.target; if (e === b) return;
      if (!uygun(e)) { cur = null; yer(); return; }
      cur = e;
      if (!padOrj.has(e)) { padOrj.set(e, 1); var pr = parseFloat(getComputedStyle(e).paddingRight) || 0; if (pr < 38) e.style.paddingRight = "40px"; }
      yer();
    });
    document.addEventListener("focusout", function () { setTimeout(yer, 60); });
    document.addEventListener("input", function (ev) {
      var e = ev.target;
      // Mesaj kutuları yazıya göre uzar: eklenen okuma/takvim linki kutuda görünür kalır
      if (e && e.tagName === "TEXTAREA" && e.closest && e.closest(".hwmsg, .hpm")) { try { e.style.height = "auto"; e.style.height = Math.min(Math.max(e.scrollHeight + 4, 110), 900) + "px"; } catch (x) {} }
      if (e === cur) yer();
    }, true);
    window.addEventListener("scroll", function () { if (cur) yer(); }, true);
    window.addEventListener("resize", function () { if (cur) yer(); });
    if (window.visualViewport) visualViewport.addEventListener("resize", function () { if (cur) yer(); });
  })();

  /* ---------------- window.claude ---------------- */
  var cache = {};
  /* ---------------- Okuma özeti: okuma uygulaması linkinden "✓ Okudum" diyenler ----------------
   * Okuyucular okuma sayfasında "Okudum" deyince sunucuya yazılır (okundu). Bu pencere seçilen gün için bu panodaki
   * okuyuculardan kimin okudum dediğini, kimin henüz demediğini gösterir. Kur'an hatminde o haftanın cüzü sayılır. */
  var HPOZET = (function () {
    var norm = function (t) { return String(t || "").replace(/I/g, "ı").replace(/İ/g, "i").toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ü/g, "u").replace(/[âàá]/g, "a").replace(/[îí]/g, "i").replace(/û/g, "u").replace(/[.,;:'"()\-_/]+/g, " ").replace(/\s+/g, " ").trim(); };
    var esc = function (x) { return String(x == null ? "" : x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var bugun = function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
    var tarih = function (g) { var x = new Date(g * 864e5); return ("0" + x.getUTCDate()).slice(-2) + "." + ("0" + (x.getUTCMonth() + 1)).slice(-2) + "." + x.getUTCFullYear(); };
    function okuyucular() {
      var o = {}, dz = null; try { dz = JSON.parse(LS.get("hp_okudz_" + PANO) || "null"); } catch (e) {}
      if (dz) Object.keys(dz).forEach(function (k) { var e = dz[k]; if (e && e.ad) o[norm(e.ad)] = { ad: e.ad, a: e.a || "" }; });
      return o;
    }
    var css = "#hpOzet{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}" +
      "#hpOzet .k{background:var(--card,#fff);color:var(--ink,#1d2a24);width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom));font:15px/1.45 system-ui,sans-serif}" +
      "#hpOzet h2{margin:0 0 8px;font-size:1.15rem;text-align:center}#hpOzet .gun{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:10px}" +
      "#hpOzet .gun button{border:1.5px solid rgba(0,0,0,.15);background:transparent;color:inherit;border-radius:999px;padding:6px 12px;font:inherit;font-weight:700;cursor:pointer}" +
      "#hpOzet .gun button.on{background:#0f3d2e;color:#fff;border-color:#0f3d2e}#hpOzet h3{margin:12px 0 6px;font-size:1rem}" +
      "#hpOzet ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}#hpOzet li{display:flex;gap:8px;align-items:baseline;padding:6px 10px;border-radius:10px;background:rgba(0,0,0,.04)}" +
      "#hpOzet li.ok{background:rgba(31,140,80,.12)}#hpOzet li b{flex:1}#hpOzet li small{opacity:.7;font-size:.8rem;text-align:right}" +
      "#hpOzet .not{opacity:.75;font-size:.85rem;margin:8px 0}#hpOzet .x{display:block;width:100%;margin-top:14px;padding:12px;border-radius:12px;border:0;background:#0f3d2e;color:#fff;font:inherit;font-weight:700}" +
      "#hpOzet .ort .sif{display:block;width:100%;margin-top:8px;padding:9px;border-radius:10px;border:1.5px solid #a3341f;background:transparent;color:#a3341f;font:inherit;font-weight:700;cursor:pointer}#hpOzet .ort .sif.on{background:#a3341f;color:#fff}" +
      "#hpOzet .ort{border:1.5px solid #c9a24a;background:rgba(201,162,74,.12);border-radius:12px;padding:10px 12px;margin:0 0 10px;font-weight:600}#hpOzet .ort small{display:block;opacity:.75;font-weight:500;font-size:.8rem;margin-top:4px}" +
      "#hpOzet .say{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0}#hpOzet .say div{text-align:center;border-radius:12px;padding:8px;background:rgba(0,0,0,.05)}#hpOzet .say b{display:block;font-size:1.5rem}";
    function ac(gun) {
      gun = gun || bugun();
      var w = document.getElementById("hpOzet"); if (!w) {
        if (!document.getElementById("hpOzetCss")) { var st = document.createElement("style"); st.id = "hpOzetCss"; st.textContent = css; document.head.appendChild(st); }
        w = document.createElement("div"); w.id = "hpOzet"; document.body.appendChild(w);
        w.addEventListener("click", function (e) { if (e.target === w) w.remove(); });
      }
      var B = bugun(), gunler = [B, B - 1, B - 2, B - 3, B - 4, B - 5, B - 6];
      w.innerHTML = '<div class="k"><h2>📊 Okuma özeti</h2><div class="gun">' + gunler.map(function (g, i) {
        return '<button type="button" data-g="' + g + '"' + (g === gun ? ' class="on"' : "") + ">" + (i === 0 ? "Bugün" : i === 1 ? "Dün" : tarih(g).slice(0, 5)) + "</button>";
      }).join("") + '</div><div class="ic"><p class="not" style="text-align:center">Yükleniyor…</p></div><button type="button" class="x">Kapat</button></div>';
      w.querySelector(".x").onclick = function () { w.remove(); };
      [].forEach.call(w.querySelectorAll("[data-g]"), function (b) { b.onclick = function () { ac(+b.dataset.g); }; });
      var ic = w.querySelector(".ic");
      /* Tefriciye ortak sayacı (herkesin okuma sayfasında dokunduğu Salât-ı Tefriciye'lerin toplamı) */
      var ort = document.createElement("div"); ort.className = "ort"; ort.innerHTML = "👥 Tefriciye ortak sayacı: …";
      ic.parentNode.insertBefore(ort, ic);
      call("sayac", { id: "tefriciye" }).then(function (j) {
        if (!j || j.say == null) { ort.remove(); return; }
        ort.innerHTML = "👥 Tefriciye ortak sayacı: <b>" + j.say.toLocaleString("tr") + "</b> / 4444" + (j.tur ? " · <b>" + j.tur + "</b> tur tamamlandı" : "") +
          '<small>Okuma sayfasında Tefriciye tekrar moduyla okuyan herkesin sayısı burada toplanır; 4444 olunca bir tur tamamlanır.</small>' +
          '<button type="button" class="sif">↺ Ortak sayacı sıfırla</button>';
        /* Sıfırlama yalnız panolardan (pano şifresiyle), iki dokunuşla */
        var sb = ort.querySelector(".sif"), sz = 0;
        sb.onclick = function () {
          if (!sb.classList.contains("on")) { sb.classList.add("on"); sb.textContent = "Sayı ve turlar sıfırlansın mı? Onaylamak için yeniden dokunun"; sz = setTimeout(function () { sb.classList.remove("on"); sb.textContent = "↺ Ortak sayacı sıfırla"; }, 5000); return; }
          clearTimeout(sz); sb.disabled = true; sb.textContent = "Sıfırlanıyor…";
          call("sayacSifirla", { id: "tefriciye" }).then(function () { ac(gun); }, function (e) { sb.disabled = false; sb.textContent = "⚠ Sıfırlanamadı" + (e && /Bilinmeyen/.test(e.message || "") ? " (Apps Script güncellenmeli)" : ""); });
        };
      }, function () { ort.remove(); });
      call("okumaOzet", { gun: gun }).then(function (j) {
        var O = okuyucular(), oku = {}, L = (j && j.L) || [];
        L.forEach(function (r) { var k = norm(r.ad); if (!oku[k] || r.t > oku[k].t) oku[k] = r; if (!O[k]) O[k] = { ad: r.ad, a: "" }; });
        var ad = Object.keys(O).sort(function (a, b) { return O[a].ad.localeCompare(O[b].ad, "tr"); });
        var var_ = ad.filter(function (k) { return oku[k]; }), yok = ad.filter(function (k) { return !oku[k]; });
        var saat = function (t) { var d = new Date(t); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + (bugun() !== Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) ? " · " + ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2) : ""); };
        ic.innerHTML = '<p class="not" style="text-align:center">' + tarih(gun) + (PANO === "kuran" ? " · o haftanın cüzü" : "") + '</p><div class="say"><div><b>' + var_.length + "</b>✓ Okudum dedi</div><div><b>" + yok.length + "</b>Henüz demedi</div></div>" +
          "<h3>✓ Okudum diyenler</h3>" + (var_.length ? "<ul>" + var_.map(function (k) { var r = oku[k]; return '<li class="ok"><b>' + esc(O[k].ad) + "</b><small>" + esc(r.yer || "") + "<br>" + saat(r.t) + "</small></li>"; }).join("") + "</ul>" : '<p class="not">Henüz kimse “Okudum” demedi.</p>') +
          "<h3>• Henüz “Okudum” demeyenler</h3>" + (yok.length ? "<ul>" + yok.map(function (k) { return "<li><b>" + esc(O[k].ad) + "</b>" + (O[k].a ? "<small>" + esc(O[k].a) + " aracılığıyla</small>" : "") + "</li>"; }).join("") + "</ul>" : '<p class="not">Herkes okudum dedi. Allah kabul etsin. 🌹</p>') +
          '<p class="not">Yalnız okuma uygulaması linkinden okuyup “✓ Okudum” diyenler görünür. Kitaptan ya da başka yerden okuyanlar “demeyenler” listesinde kalır.</p>';
      }).catch(function (e) {
        ic.innerHTML = '<p class="not" style="text-align:center">⚠ Özet alınamadı' + (e && /Bilinmeyen/.test(e.message || "") ? ": Apps Script'teki Hatimpsnolari dosyasının güncellenmesi gerekiyor." : ". İnternet bağlantısını kontrol edin.") + "</p>";
      });
    }
    return { ac: ac };
  })();
  window.HPOzet = HPOZET;

  window.claude = Object.freeze({
    use: function (name) {
      if (cache[name]) return cache[name];
      var v = null;
      if (name === "db") v = PANO && PANO !== "kuran" ? load().then(function () { return DB; }) : null;
      else if (name === "artifact") v = PANO === "kuran" ? ARTIFACT : null;
      else if (name === "mcp") v = MCP;
      else if (name === "downloads") v = DOWNLOADS;
      else if (name === "dictation") v = DICT || (DICT = makeDictation());
      cache[name] = Promise.resolve(v).catch(function () { return null; });
      return cache[name];
    }
  });
  window.hatimPanolari = Object.assign(window.hatimPanolari || {}, { call: call, pano: PANO, telg: TELG, hesap: HESAP, sifreDegistir: function () { LS.del("hp_key"); key(false); }, adresDegistir: function () { LS.del("hp_api"); apiUrl(); } });
})();
