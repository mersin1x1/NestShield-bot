# 🛡️ Discord Guard Bot

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?style=for-the-badge&logo=node.js)
![discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?style=for-the-badge&logo=discord)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**JavaScript ile yazılmış, discord.js v14 tabanlı tam kapsamlı Discord sunucu koruma ve yönetim botu.**

</div>

---

## 🚀 Özellikler

### 🔒 Güvenlik & Koruma
- **Anti-Spam** — Belirli sürede çok mesaj atan kullanıcıyı otomatik olarak uyarır, susturur, atar ya da banlar
- **Anti-Raid** — Kısa sürede sunucuya çok sayıda üye katılırsa raid modu devreye girer, yeni katılanlar otomatik işleme alınır
- **AutoMod** — Discord davet linki, yasaklı kelime, CAPS spam, emoji spam ve izinsiz link filtresi
- **Raid Modu** — `.raidmode aç/kapat` ile manuel olarak da kontrol edilebilir

### ⚠️ Moderasyon
- Ban, Unban, Kick, Mute (Discord Timeout), Unmute
- Uyarı sistemi — uyarı biriktikçe otomatik mute → kick → ban hiyerarşisi
- Toplu mesaj silme (Purge)
- Rol verme/alma komutları (Foto, VIP, özel roller)

### 🎉 Eğlence & Sosyal
- **Giveaway** — Butonlu çekiliş sistemi, katılımcı sayısını gerçek zamanlı gösterir, süre sonunda kazananı otomatik seçer
- **Sunucu İstatistikleri** — Ses kanalındaki üye sayısı, aktif üyeler, guildli üyeler

### 💾 Yedekleme
- **Manuel Yedek** — `.32` komutu ile anında sunucu yedeği alınır
- **Otomatik Yedek** — Bot her saat başı otomatik olarak rolleri, kanalları ve sunucu bilgilerini JSON dosyasına yedekler. Son 24 yedek saklanır, eskiler otomatik silinir

### 📋 Log Sistemi
- Ban, kick, mute, uyarı, raid, spam, automod olayları belirtilen log kanalına embed olarak iletilir

---

## 📦 Kurulum

### Gereksinimler
- [Node.js](https://nodejs.org) 18 veya üstü
- Bir Discord botu ([Discord Developer Portal](https://discord.com/developers/applications))

### 1. Repoyu klonla
```bash
git clone https://github.com/kullanici_adin/discord-guard-bot.git
cd discord-guard-bot
```

### 2. Bağımlılıkları yükle
```bash
npm install
```

### 3. .env dosyasını oluştur
```bash
copy .env.example .env
```

`.env` dosyasını aç ve şu alanları doldur:

```env
BOT_TOKEN=discord_bot_tokenin
GUILD_ID=sunucu_id                  # Komutlar anlık aktif olur
LOG_CHANNEL_ID=log_kanal_id         # Moderasyon logları buraya gelir
MOD_ROLE_IDS=rol_id1,rol_id2        # Virgülle birden fazla mod rolü eklenebilir

FOTO_ROLE_ID=foto_rol_id
VIP_ROLE_ID=vip_rol_id
MERSIN_ROLE_ID=ozel_rol_id
GUILD_ROLE_ID=guild_rol_id          # .say istatistik komutu için
```

### 4. Discord Developer Portal Ayarları
[Botunun sayfasına](https://discord.com/developers/applications) gir → **Bot** sekmesi → şunları aktif et:

- ✅ Server Members Intent
- ✅ Message Content Intent
- ✅ Presence Intent

### 5. Botu sunucuna davet et
OAuth2 → URL Generator → Scope: `bot` → İzinler:
`Ban Members` `Kick Members` `Moderate Members` `Manage Roles` `Manage Messages` `View Audit Log` `Send Messages` `Embed Links`

### 6. Botu başlat
```bash
npm start
```

---

## 🎮 Komut Listesi

Prefix: `.`

### 🔨 Moderasyon

| Komut | Açıklama |
|---|---|
| `.ban <ID> [sebep]` | Kullanıcıyı banlar |
| `.unban <ID> [sebep]` | Kullanıcının banını kaldırır |
| `.kick <ID> [sebep]` | Kullanıcıyı sunucudan atar |
| `.mute <ID> <süre> [sebep]` | Kullanıcıyı susturur — `10m`, `1h`, `1d` |
| `.unmute <ID>` | Susturmayı kaldırır |
| `.warn ekle <ID> [sebep]` | Uyarı verir |
| `.warn listele <ID>` | Uyarıları listeler |
| `.warn temizle <ID>` | Uyarıları siler |
| `.purge <miktar> [ID]` | Toplu mesaj siler (maks 100) |

### 🎭 Rol

| Komut | Açıklama |
|---|---|
| `.foto <ID>` | Foto rolü verir ya da alır |
| `.vip <ID>` | VIP rolü verir ya da alır |
| `.mersin <ID>` | Özel rol verir ya da alır (sadece owner) |

### 🛡️ Güvenlik

| Komut | Açıklama |
|---|---|
| `.raidmode <aç\|kapat>` | Raid modunu manuel yönetir |
| `.32` | Sunucunun anlık yedeğini alır (sadece owner) |

### 📊 Bilgi & Diğer

| Komut | Açıklama |
|---|---|
| `.say` | Sunucu istatistiklerini gösterir |
| `.userinfo <ID>` | Kullanıcı bilgisi |
| `.serverinfo` | Sunucu bilgisi |
| `.giveaway <süre> <kazanan> <ödül>` | Çekiliş başlatır |
| `.help [komut]` | Komut listesi |

---

## 🗂️ Proje Yapısı

```
discord-guard-bot/
├── src/
│   ├── index.js               # Ana giriş noktası
│   ├── config.js              # Tüm ayarlar
│   ├── commands/              # Prefix komutları
│   │   ├── ban.js
│   │   ├── unban.js
│   │   ├── kick.js
│   │   ├── mute.js
│   │   ├── unmute.js
│   │   ├── warn.js
│   │   ├── purge.js
│   │   ├── foto.js
│   │   ├── vip.js
│   │   ├── mersin.js
│   │   ├── say.js
│   │   ├── giveaway.js
│   │   ├── userinfo.js
│   │   ├── serverinfo.js
│   │   ├── raidmode.js
│   │   ├── 32.js
│   │   └── help.js
│   ├── events/                # Discord event handler'ları
│   │   ├── ready.js
│   │   ├── messageCreate.js
│   │   ├── guildMemberAdd.js
│   │   ├── guildMemberRemove.js
│   │   └── guildBanAdd.js
│   └── modules/               # Sistem modülleri
│       ├── antiSpam.js
│       ├── antiRaid.js
│       ├── autoMod.js
│       ├── autoBackup.js
│       ├── logger.js
│       └── utils.js
├── backups/
│   └── auto/                  # Otomatik yedekler buraya kaydedilir
├── .env.example
├── .gitignore
└── package.json
```

---

## ⚙️ Yapılandırma

`src/config.js` dosyasından tüm koruma ayarlarını değiştirebilirsin:

```js
antiSpam: {
  enabled: true,
  maxMessages: 5,        // 4 saniyede bu kadar mesaj = spam
  timeWindow: 4000,      // ms
  action: 'mute',        // 'warn' | 'mute' | 'kick' | 'ban'
  muteDuration: 300000,  // 5 dakika
},

antiRaid: {
  enabled: true,
  joinThreshold: 10,     // 10 saniyede bu kadar katılım = raid
  joinWindow: 10000,
  action: 'kick',        // 'kick' | 'ban'
},

autoMod: {
  filterInvites: true,   // Discord davet linkleri
  filterProfanity: true, // Yasaklı kelimeler
  filterCaps: true,      // CAPS spam
  filterEmojiSpam: true, // Emoji spam
  bannedWords: ['...'],  // Yasaklı kelime listesi
},
```

---

## 📝 Lisans

MIT — dilediğin gibi kullanabilirsin.
