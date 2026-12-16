# Cloudflare — domenlarni ulash qo'llanmasi

Server: `193.180.210.193` (ssh alias: `serfayz`). Origin'da nginx + Let's Encrypt.

## 0. Qanday ishlaydi (qisqacha)

```
Brauzer → Cloudflare (edge, SSL shu yerda) → origin nginx (193.180.210.193) → sayt
```

- **DNS boshqaruvi** Cloudflare'ga o'tadi → registrar'dagi NS (nameserver) yozuvlari
  Cloudflare'ning NS'lariga almashtiriladi.
- **SSL rejimi** `Full (strict)` bo'ladi — Cloudflare origin sertifikatini tekshiradi,
  shuning uchun serverda haqiqiy LE sertifikati turishi shart (bizda bor).
- Edge'da sertifikat avtomatik (Cloudflare Universal SSL) — origin'dagi certbot
  HTTP-01 yangilanishi CF orqali o'tadi, hech narsani o'zgartirish kerak emas.

---

## 1. `bmi.ozodbek.codes` — BMI ilovasi ✅

Gistologik tasvir klassifikatsiyasi ilovasi (React + Vite SPA).

| Nima | Holat |
|---|---|
| DNS | `ozodbek.codes` zonasi Cloudflare'da, `*` wildcard yozuvi → `193.180.210.193` (Proxied) |
| nginx | `/etc/nginx/sites-available/bmi.ozodbek.codes.conf` |
| Fayllar | `/var/www/bmi.ozodbek.codes/dist` |
| SSL | `ozodbek.codes` wildcard sertifikati (`*.ozodbek.codes` + `ozodbek.codes`) — **alohida cert yo'q** |

Eski manzil `https://bmi.aitizim.uz` → `https://bmi.ozodbek.codes` ga **301
redirect** qiladi (yo'l saqlanadi), sertifikati o'z LE certi bilan turadi.

Yangilash: `./deploy/deploy.sh`

---

## 2. `ozodbek.codes` va `ozodbek.tech` — Cloudflare'ga ulandi ✅

Ikkala domen ham Cloudflare orqali ishlaydi. Yakuniy holat:

| Domen | NS (Cloudflare) | Registrar | Holat |
|---|---|---|---|
| `ozodbek.codes` | `bristol.ns.cloudflare.com`, `peter.ns.cloudflare.com` | Name.com | Active ✅ |
| `ozodbek.tech` | `bristol.ns.cloudflare.com`, `peter.ns.cloudflare.com` | Namify (registrar: InterNetX/IONOS) | Active ✅ |

Har ikkala zonada sozlamalar bir xil:

| Sozlama | Qiymat |
|---|---|
| DNS | `A @` → `193.180.210.193` (🟠 Proxied) + `A www` → `193.180.210.193` (🟠 Proxied) + **`A *` → `193.180.210.193` (🟠 Proxied)** |
| SSL/TLS rejimi | `Full (strict)` |
| Always Use HTTPS | ON |
| Automatic HTTPS Rewrites | ON |
| TLS 1.3 | ON |
| Rocket Loader | OFF |
| `http://` → `https://` | 301 |

### Wildcard subdomenlar + bitta sertifikat

Har ikkala domenda **`*` wildcard yozuvi** bor — `foo.ozodbek.codes`,
`bar.ozodbek.tech` kabi ixtiyoriy subdomen Cloudflare → serverga bir xil boradi.
Origin nginx konfiguratsiyalarida `server_name` da `*.ozodbek.codes` /
`*.ozodbek.tech` turadi, shuning uchun **yangi subdomen uchun nginx'ga
qo'l tegmaydi**.

SSL esa alohida subdomen sertifikatlari emas, **har bir domen uchun bitta
wildcard sertifikat** (DNS-01 + Cloudflare API orqali olingan):

| Sertifikat | SAN | Yangilanish |
|---|---|---|
| `/etc/letsencrypt/live/ozodbek.codes/` | `ozodbek.codes`, `*.ozodbek.codes` | `dns-cloudflare`, 2027-03-16 gacha, avtomatik |
| `/etc/letsencrypt/live/ozodbek.tech/` | `ozodbek.tech`, `*.ozodbek.tech` | `dns-cloudflare`, 2027-03-16 gacha, avtomatik |

Sertifikatlar **Cloudflare DNS orqali** yangilanadi (serverning 80-portiga
bog'liq emas):

- Cloudflare API token: "Edit zone DNS" huquqi bilan, `certbot-wildcard` nomi
  ostida. Faqat serverda, `root:root 600` ruxsat bilan turadi:
  `/etc/letsencrypt/cloudflare.ini`
- `certbot-dns-cloudflare` snap plagini o'rnatilgan
- `certbot.timer` har kuni tekshiradi; `certbot renew --dry-run` ikkala domen
  uchun ham muvaffaqiyatli o'tgan

Yangi subdomen qo'shish: hech narsa qilish shart emas — DNS'dagi `*` yozuvi
tufayli u avtomatik shu domendagi saytni ko'rsatadi.

Bitta domenni yangilash:

```bash
ssh serfayz
sudo certbot certonly --dns-cloudflare \
  --dns-cloudflare-credentials /etc/letsencrypt/cloudflare.ini \
  --dns-cloudflare-propagation-seconds 30 \
  -d "*.ozodbek.codes" -d "ozodbek.codes" --cert-name ozodbek.codes --expand
sudo nginx -t && sudo systemctl reload nginx
```

> ⚠️ `*.domen` sertifikat faqat bitta daraja subdomenni qamraydi:
> `a.ozodbek.codes` ✅, `a.b.ozodbek.codes` ❌. Ikkinchisi kerak bo'lsa —
> alohida sertifikat yoki `*.*` uchun yana bir SAN qo'shiladi.

### Yangi domen uchun qadam-baqadam

1. **Cloudflare'ga sayt qo'shish**
   [dash.cloudflare.com](https://dash.cloudflare.com) → **Add a site** →
   `ozodbek.codes` → reja: **Free** → **Continue**.
   Cloudflare mavjud DNS yozuvlarini o'zi skanerlaydi (`@` va `www` → 193.180.210.193
   ko'rinishida chiqadi). Tekshirib chiqing.

   > `ozodbek.tech` uchun ham xuddi shu ishni **alohida** bajaring (har bir domen —
   > alohida "zone").

2. **Nameserverlarni ko'chirish.** Cloudflare 2 ta NS beradi
   (bizning zonada: `bristol.ns.cloudflare.com` va `peter.ns.cloudflare.com`).
   Ularni registrar panelida domenning **nameserver (NS)** bo'limiga yozib,
   eskisini o'chiring:
   - **Name.com** → *My Domains* → *Manage* → *Manage Nameservers* →
     *Clear list* → *Add nameserver* ×2 → Cloudflare NS'lari → **Save**.
   - **Namify** (get.tech) → *Manage domain* → *DNS* → *Nameservers* →
     *Custom nameservers* → 2 ta NS → **Done**.
   - Nuqta (`.`) oxiriga qo'yilmaydi.

3. **Kutish.** Odatda 5 daqiqadan 2 soatgacha (ba'zan 24 soat). Tekshirish:

   ```bash
   dig +short NS ozodbek.codes     # cloudflare.com chiqishi kerak
   dig +short A  ozodbek.codes     # Cloudflare edge IP'lari (104.x / 172.67.x)
   curl -sI https://ozodbek.codes | grep -i cf-ray   # cf-ray bo'lsa — CF orqali
   ```

   Cloudflare panelida domen "**Active**" bo'lguncha kutish kerak; shu vaqtda
   eski DNS ishlab turadi, sayt o'chib qolmaydi.

4. **DNS yozuvlarini to'g'rilash** (CF → DNS → Records):

   | Type | Name | Content | Proxy |
   |---|---|---|---|
   | A | `@` | `193.180.210.193` | 🟠 Proxied |
   | A | `www` | `193.180.210.193` | 🟠 Proxied |
   | A | `*` | `193.180.210.193` | 🟠 Proxied |

   (yoki `www` uchun `CNAME` → `ozodbek.codes`, Proxied).

5. **SSL/TLS → Overview → `Full (strict)`**.
   ⚠️ `Flexible` qo'ymang — u sababli cheksiz redirect (ERR_TOO_MANY_REDIRECTS)
   xatosi chiqadi, chunki origin `http → https` ga 301 qiladi.

6. **SSL/TLS → Edge Certificates:**
   - *Always Use HTTPS* → **ON**
   - *Automatic HTTPS Rewrites* → **ON**
   - *Minimum TLS Version* → **TLS 1.2**

7. **Speed → Optimization:** *Brotli* → **ON**.
   ⚠️ *Rocket Loader* → **OFF** (React/Vite ilovani buzadi).

8. **Tekshirish:**

   ```bash
   curl -sI https://ozodbek.codes | head -5          # 200, cf-ray bor
   curl -s -o /dev/null -w '%{http_code}\n' http://ozodbek.codes   # 301 → https
   dig +short NS ozodbek.tech | wc -l                # 2 (CF)
   ```

### Registrar boshqaruvini CF'ga berish (ixtiyoriy)

Domen nomini ham Cloudflare'dan yangilashni istasangiz: **Domain Registration →
Transfer** — `ozodbek.codes` `.codes` zonasida ko'chirish mumkin (aniq narx va
muddat CF panelida ko'rinadi).

### Muammolar

| Belgi | Sabab / yechim |
|---|---|
| `ERR_TOO_MANY_REDIRECTS` | SSL rejimi `Flexible` — `Full (strict)` qiling |
| `522` / `521` | Origin nginx o'chgan yoki CF IP'lari bloklangan (`systemctl status nginx`) |
| `525` / `526` | Origin sertifikati muddati o'tgan → `sudo certbot renew --dry-run` |
| Sayt eski ko'rinishda | CF → Caching → *Purge Everything* |
| `www` ishlamaydi | CF DNS'da `www` yozuvi yo'q yoki origin certida `www` SAN yo'q |

### Origin sertifikatini tekshirish

```bash
ssh serfayz
sudo certbot certificates | grep -E 'Certificate Name|Domains|Expiry'
sudo certbot renew --dry-run        # avtomatik yangilanish ishlayaptimi
```
