#!/bin/bash
# Uygulamadan gelen talimata başlanınca: bash panolar/kod/basladi.sh <talimat no> <işin cmsg_… id'si>
# Uygulamada o talimatın altında "Yapılıyor" yazar, cevabı da aynı işe bağlanır (Hatimyeral.gs: talimatBasladi_). Dışarı yazı gitmez.
[[ "$1" =~ ^[0-9a-f]{32}$ && "$2" =~ ^cmsg_[A-Za-z0-9]+$ ]] || { echo "Kullanım: basladi.sh <no> <cmsg_…>"; exit 1; }
A=$(grep -o 'https://script.google.com[^"]*/exec' "$(dirname "$0")/../oku/talimat.js" | head -1)
for i in 1 2; do
  c=$(curl -sL -m 30 -H 'Content-Type: text/plain;charset=utf-8' -d "{\"op\":\"talepZil\",\"no\":\"$1\",\"is\":\"$2\"}" "$A")
  case "$c" in *'"ok":true'*) echo "Yapılıyor diye işaretlendi"; exit 0;; *'"ok":false'*) break;; esac
done
echo "İşaretlenemedi, işe devam edin: ${c:0:120}"
