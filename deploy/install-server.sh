#!/usr/bin/env bash
#
# bmi.ozodbek.codes — serverni bir marta sozlash (root kerak).
#
# Serverda ishlatiladi (yoki local'dan: ssh -t serfayz 'bash -s' < shu_fayl):
#
#   1. /var/www/bmi.ozodbek.codes/dist papkasini yaratadi
#   2. nginx vhost'ni o'rnatib, yoqadi
#   3. Let's Encrypt sertifikatini oladi (HTTP-01, Cloudflare orqali o'tadi)
#   4. Sertifikatli yakuniy konfigni qo'yib, nginx'ni reload qiladi
#
# Qayta ishlatish xavfsiz (idempotent) — mavjud sertifikat qayta olinmaydi.
#
set -euo pipefail

DOMAIN="${DOMAIN:-bmi.ozodbek.codes}"
WEB_ROOT="/var/www/$DOMAIN/dist"
OWNER="${OWNER:-bekjuraqulov117:www-data}"
NGINX_AVAILABLE="/etc/nginx/sites-available/$DOMAIN.conf"
NGINX_ENABLED="/etc/nginx/sites-enabled/$DOMAIN.conf"
CONF_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/nginx" && pwd)"

[[ $EUID -eq 0 ]] || { echo "root kerak: sudo bash $0" >&2; exit 1; }

echo "▸ 1/4  Papka: $WEB_ROOT"
mkdir -p "$WEB_ROOT"
chown -R "$OWNER" "/var/www/$DOMAIN"
chmod 2775 "/var/www/$DOMAIN" "$WEB_ROOT"

echo "▸ 2/4  Vaqtinchalik HTTP vhost (ACME uchun)"
cat >"$NGINX_AVAILABLE" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;
    root $WEB_ROOT;
    index index.html;

    location /.well-known/acme-challenge/ { root /var/www/html; }
    location / { try_files \$uri \$uri/ /index.html; }
}
EOF
ln -sfn "$NGINX_AVAILABLE" "$NGINX_ENABLED"
nginx -t && systemctl reload nginx

echo "▸ 3/4  Sertifikat"
certbot certonly --webroot -w /var/www/html -d "$DOMAIN" \
  --non-interactive --agree-tos --keep-until-expiring

echo "▸ 4/4  Yakuniy konfig"
cp "$CONF_DIR/$DOMAIN.conf" "$NGINX_AVAILABLE"
nginx -t && systemctl reload nginx

echo "▸ Tayyor: https://$DOMAIN"
