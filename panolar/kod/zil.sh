#!/bin/bash
# Drive'a bildirim-kuyruk ya da yenilik-karar dosyası bırakınca çalıştırın: sunucu dosyayı sırasını beklemeden alır (Hatimyeral.gs: zil_).
# Yeni dosya Drive aramasında birkaç saniye geç görünebildiği için birkaç kez çalar. Şifre gerekmez, dışarı yazı gitmez.
A=$(grep -o 'https://script.google.com[^"]*/exec' "$(dirname "$0")/../oku/talimat.js" | head -1)
for i in 1 2 3 4 5; do
  c=$(curl -sL -m 40 -H 'Content-Type: text/plain;charset=utf-8' -d '{"op":"talepZil"}' "$A")
  case "$c" in *'"al":0'*) ;; *'"al":'*) echo "Alındı: $c"; exit 0;; esac
  sleep 6
done
echo "Yeni dosya görülmedi (uygulama önce almış olabilir). Son cevap: ${c:0:120}"
