#!/usr/bin/env python3
"""Haftalık kullanım özeti: Drive'daki "Hatim Panoları Veri" klasöründen indirilen dosyalardan isimsiz sayılar çıkarır.
Kullanım: python3 -I panolar/kod/kullanim-rapor.py <klasör> [bitiş günü YYYY-AA-GG, yazılmazsa bugün]
Klasörde aranan dosyalar (olmayan atlanır, "YOK" yazılır): kullanim.json, okuma-giris.json, okuma-kayit.json, okuma-dizini.json, hata-kayit.json
Çıktıda isim, telefon ve mesaj YOKTUR; rapora da yazılmaz. Yedekler, aile takibi, sınıf ve yazışma dosyaları bu iş için OKUNMAZ
(gizlilik sayfası onları yalnız sahibine göstermek için tutulduğunu söyler).
Okurken: 5'ten az telefonun yaptığı iş tesadüf olabilir; harici kitaptan okuyanlar uygulamada az görünür."""
import collections as C, datetime as D, json, os, sys

TZ = D.timezone(D.timedelta(hours=3))
ms = lambda t: D.datetime.fromtimestamp(t / 1000, TZ).date()
iso = lambda s: D.datetime.fromisoformat(s.replace("Z", "+00:00")).astimezone(TZ).date()


def kat(s):
    """isim karşılaştırması için (Hatimyeral.gs: okundu_ içindeki kat ile aynı)"""
    return s.replace("İ", "i").replace("I", "i").lower().translate(str.maketrans("ışçğöüâîû", "iscgouaiu"))


def oku(yer, ad):
    f = os.path.join(yer, ad)
    if not os.path.exists(f):
        print(f"\n{ad}: YOK (indirilmemiş ya da henüz kayıt gelmemiş)")
        return None
    with open(f, encoding="utf-8") as h:
        return json.load(h)


def degisim(a, b):
    return f"{a} (önceki hafta {b})"


def main():
    yer = sys.argv[1]
    son = D.date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else D.datetime.now(TZ).date()
    bu = lambda g: 0 <= (son - g).days < 7
    once = lambda g: 7 <= (son - g).days < 14
    print(f"KULLANIM ÖZETİ, {son - D.timedelta(6)} – {son}")

    k = oku(yer, "kullanim.json")
    if k is not None:
        def topla(secici):
            T, n, gun = C.defaultdict(lambda: [0, 0]), 0, 0
            for g, V in k.items():
                if secici(D.date.fromisoformat(g)):
                    gun += 1; n += V.get("_", 0)
                    for a, x in V.items():
                        if a != "_": T[a][0] += x[0]; T[a][1] += x[1]
            return T, n, gun
        (T, n, gun), (E, m, _) = topla(bu), topla(once)
        print(f"\nİSİMSİZ SAYILAR: {gun} gün, telefon-gün {degisim(n, m)}. (telefon-gün: bir telefonun bir günü; kişi sayısı değildir)")
        for bas, on in (("Sayfalar: açılış", "s."), ("Ekranda kalan dakika", "d."), ("10 saniyeden kısa açılış", "k."), ("Geç yüklenen açılış", "y."), ("Düğmeler", "b."), ("Takılma", "t.")):
            L = sorted(((a, x) for a, x in T.items() if a.startswith(on)), key=lambda z: -z[1][1])
            if L: print(f"\n{bas}")
            for a, x in L:
                ek = ""
                if on in ("k.", "y."):
                    s = T.get("s." + a[2:], [0, 0])[1]
                    ek = f", açılışların %{round(100 * x[1] / s)}'i" if s else ""
                print(f"  {a[2:]}: {round(x[1])}, telefon-gün {x[0]}{ek} (önceki hafta {round(E[a][1]) if a in E else 0})")

    g = oku(yer, "okuma-giris.json")
    if g is not None:
        V = list(g.values())
        gunler = lambda v: {D.datetime.strptime(x, "%Y%m%d").date() for x in (v.get("og") or {})} | {iso(v["son"])}
        aktif = [v for v in V if any(bu(x) for x in gunler(v))]
        yeni = [v for v in V if bu(iso(v["ilk"]))]
        print(f"\nGİRİŞ (isimle girenler; kayıtlar 28.12.2026'da baştan başladı): 7 günde giren {len(aktif)}, ilk kez görülen {len(yeni)}, bunlardan başka bir gün yine giren {sum(iso(v['son']) != iso(v['ilk']) for v in yeni)}")
        print("  günlük kişi:", ", ".join(f"{x:%d.%m} {n}" for x, n in sorted(C.Counter(x for v in aktif for x in gunler(v) if bu(x)).items())))
        y = C.Counter(next((z for z in "pat" if z in (v.get("yk") or {})), "?") for v in aktif)
        print(f"  açılış: Android uygulaması {y['p']}, ana ekran simgesi {y['a']}, tarayıcı {y['t']}, bilinmiyor {y['?']}")
        print("  Android sürümleri:", dict(C.Counter((v["yk"]["p"].get("v") or "?") for v in aktif if "p" in (v.get("yk") or {}))))

    o = oku(yer, "okuma-kayit.json")
    if o is not None:
        K = [(a.split("|")[1], x["pano"], ms(x["t"]), D.date(1970, 1, 1) + D.timedelta(x["e"])) for a, x in o.items()]
        b = [x for x in K if bu(x[2])]
        kb, ke = {x[0] for x in b}, {x[0] for x in K if once(x[2])}
        print(f"\nOKUDUM: işaret {degisim(len(b), sum(once(x[2]) for x in K))}, kişi {degisim(len(kb), len(ke))}, geçen hafta işaretleyip bu hafta işaretlemeyen {len(ke - kb)}")
        for p in sorted({x[1] for x in b}):
            P = [x for x in b if x[1] == p]
            print(f"  {p}: {len(P)} işaret, {len({x[0] for x in P})} kişi, süresi geçtikten sonra konan {sum(x[2] > x[3] for x in P)}, bunlardan 2 gün ve daha geç {sum((x[2] - x[3]).days > 1 for x in P)}")

    z = oku(yer, "okuma-dizini.json")
    if z is not None and g is not None and o is not None:
        P = C.defaultdict(set)
        for p, x in z.items():
            for v in (x.get("m") or {}).values(): P[kat(v["ad"])].add(p)
        giren, isr = {kat(a) for a in g}, {a.split("|")[1] for a in o}
        sessiz = (set(P) & giren) - isr
        print(f"\nHATİM YERİ OLANLAR (isim eşleştirmesiyle, birkaç kişi şaşabilir): {len(P)} kişi, uygulamaya giren {len(set(P) & giren)}, ne giren ne işaretleyen {len(set(P) - giren - isr)}")
        print(f"  girip hiç işaretlemeyen {len(sessiz)}; yerleri:", dict(C.Counter(p for a in sessiz for p in P[a])))

    h = oku(yer, "hata-kayit.json")
    if h is not None:
        L = [x for x in h if bu(ms(x["son"])) and x.get("s") != "deneme"]
        print(f"\nPROGRAM HATALARI (7 günde görülen {len(L)}; düzeltilmiş olabilir, hata-kontrol.md notuna bak)")
        for x in L: print(f"  {x['s']} {x['y']} · {x['v']} · {x['n']} kez, son {ms(x['son']):%d.%m} · {x['m'][:110]}")


main()
