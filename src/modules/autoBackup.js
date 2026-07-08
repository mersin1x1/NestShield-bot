const fs = require('fs');
const path = require('path');
const { logger } = require('./logger');

const BACKUP_DIR = path.join(__dirname, '..', '..', 'backups', 'auto');
const INTERVAL_MS = 60 * 60 * 1000; // saat başı
const MAX_BACKUPS = 24; // en fazla 24 adet (1 günlük) eski dosya tutulur

/**
 * Sunucunun tam yedeğini alır ve dosyaya kaydeder.
 * @param {import('discord.js').Guild} guild
 * @param {string} trigger - 'auto' veya 'manual'
 */
async function takeBackup(guild, trigger = 'auto') {
  try {
    await guild.fetch();

    // Rolleri yedekle
    const roles = guild.roles.cache
      .filter(r => r.id !== guild.id)
      .sort((a, b) => b.position - a.position)
      .map(r => ({
        id: r.id,
        name: r.name,
        color: r.hexColor,
        hoist: r.hoist,
        mentionable: r.mentionable,
        permissions: r.permissions.toArray(),
        position: r.position,
      }));

    // Kanalları yedekle
    const channels = guild.channels.cache.map(c => ({
      id: c.id,
      name: c.name,
      type: c.type,
      position: c.position,
      parentId: c.parentId ?? null,
      topic: c.topic ?? null,
      nsfw: c.nsfw ?? false,
      rateLimitPerUser: c.rateLimitPerUser ?? 0,
      permissionOverwrites: c.permissionOverwrites?.cache.map(o => ({
        id: o.id,
        type: o.type,
        allow: o.allow.toArray(),
        deny: o.deny.toArray(),
      })) ?? [],
    }));

    const backup = {
      trigger,
      takenAt: new Date().toISOString(),
      server: {
        id: guild.id,
        name: guild.name,
        icon: guild.iconURL({ size: 512 }) ?? null,
        description: guild.description ?? null,
        ownerId: guild.ownerId,
        memberCount: guild.memberCount,
        verificationLevel: guild.verificationLevel,
        premiumTier: guild.premiumTier,
      },
      roles,
      channels,
    };

    // Klasörü oluştur
    if (!fs.existsSync(BACKUP_DIR)) {
      fs.mkdirSync(BACKUP_DIR, { recursive: true });
    }

    const fileName = `auto_${guild.id}_${Date.now()}.json`;
    const filePath = path.join(BACKUP_DIR, fileName);
    fs.writeFileSync(filePath, JSON.stringify(backup, null, 2), 'utf-8');

    logger.success(`Otomatik yedek alındı: ${fileName} (Roller: ${roles.length}, Kanallar: ${channels.length})`);

    // Eski yedekleri temizle — MAX_BACKUPS adetten fazlasını sil
    cleanOldBackups();

    return { fileName, roles: roles.length, channels: channels.length };
  } catch (err) {
    logger.error(`Otomatik yedek hatası: ${err.message}`);
    return null;
  }
}

/**
 * Eski backup dosyalarını temizler, sadece son MAX_BACKUPS adedi tutar.
 */
function cleanOldBackups() {
  try {
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.startsWith('auto_') && f.endsWith('.json'))
      .map(f => ({ name: f, time: fs.statSync(path.join(BACKUP_DIR, f)).mtimeMs }))
      .sort((a, b) => b.time - a.time); // en yeni başta

    if (files.length > MAX_BACKUPS) {
      const toDelete = files.slice(MAX_BACKUPS);
      toDelete.forEach(f => {
        fs.unlinkSync(path.join(BACKUP_DIR, f.name));
        logger.info(`Eski yedek silindi: ${f.name}`);
      });
    }
  } catch (err) {
    logger.error(`Yedek temizleme hatası: ${err.message}`);
  }
}

/**
 * Saat başı otomatik backup zamanlayıcısını başlatır.
 * @param {import('discord.js').Client} client
 */
function startAutoBackup(client) {
  // İlk backup için bir sonraki tam saate kadar bekle
  const now = new Date();
  const msUntilNextHour = INTERVAL_MS - (now.getMinutes() * 60 * 1000 + now.getSeconds() * 1000 + now.getMilliseconds());

  logger.info(`Otomatik yedekleme başlatıldı. İlk yedek: ${Math.round(msUntilNextHour / 60000)} dakika sonra.`);

  setTimeout(() => {
    // İlk saat başı çalıştır
    runBackupForAllGuilds(client);

    // Sonra her saat başı tekrarla
    setInterval(() => {
      runBackupForAllGuilds(client);
    }, INTERVAL_MS);
  }, msUntilNextHour);
}

async function runBackupForAllGuilds(client) {
  for (const guild of client.guilds.cache.values()) {
    await takeBackup(guild, 'auto');
  }
}

module.exports = { startAutoBackup, takeBackup };
