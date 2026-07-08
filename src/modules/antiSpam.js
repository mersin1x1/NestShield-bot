const { Collection } = require('discord.js');
const config = require('../config');
const { logger, sendLog } = require('./logger');
const { applyMute } = require('./utils');

// userId => [{ timestamp }]
const spamTracker = new Collection();

/**
 * Mesajı spam açısından kontrol eder.
 * @param {import('discord.js').Message} message
 * @param {import('discord.js').Client} client
 * @returns {Promise<boolean>} spam tespit edildiyse true
 */
async function checkSpam(message, client) {
  const cfg = config.antiSpam;
  if (!cfg.enabled) return false;
  if (!message.guild) return false;
  if (message.author.bot) return false;

  // Kanal beyaz listesi
  if (cfg.ignoredChannels.includes(message.channelId)) return false;

  // Rol beyaz listesi
  const memberRoles = message.member?.roles.cache.map(r => r.id) ?? [];
  if (memberRoles.some(r => cfg.ignoredRoles.includes(r))) return false;

  // Moderatör kontrolü — mod rolü varsa atla
  const modRoles = config.modRoleIds;
  if (modRoles.some(id => memberRoles.includes(id))) return false;
  // Administrator veya ModerateMembers yetkisi olanları atla
  if (message.member?.permissions.has('Administrator')) return false;
  if (message.member?.permissions.has('ModerateMembers')) return false;

  const now = Date.now();
  const userId = message.author.id;

  if (!spamTracker.has(userId)) {
    spamTracker.set(userId, []);
  }

  const timestamps = spamTracker.get(userId);
  // Zaman penceresini geçenleri temizle
  const filtered = timestamps.filter(t => now - t < cfg.timeWindow);
  filtered.push(now);
  spamTracker.set(userId, filtered);

  if (filtered.length < cfg.maxMessages) return false;

  // SPAM TESPİT EDİLDİ
  logger.warn(`Spam tespit: ${message.author.tag} (${message.guild.name})`);

  // Son gelen mesajları sil (son 100 mesajdan taranan)
  try {
    const messages = await message.channel.messages.fetch({ limit: 20 });
    const spamMessages = messages.filter(
      m => m.author.id === userId && now - m.createdTimestamp < cfg.timeWindow + 1000
    );
    await message.channel.bulkDelete(spamMessages, true).catch(() => null);
  } catch { /* bulkDelete 14 günden eski mesajlarda başarısız olabilir */ }

  // Aksiyon uygula
  try {
    if (cfg.action === 'mute') {
      await applyMute(message.member, cfg.muteDuration, 'Anti-Spam: Spam tespit edildi', client);
    } else if (cfg.action === 'kick') {
      await message.member.kick('Anti-Spam: Spam tespit edildi');
    } else if (cfg.action === 'ban') {
      await message.member.ban({ reason: 'Anti-Spam: Spam tespit edildi', deleteMessageSeconds: 60 });
    } else {
      // warn: sadece log
    }
  } catch (err) {
    logger.error(`Spam aksiyon hatası: ${err.message}`);
  }

  // Tracker'ı sıfırla
  spamTracker.set(userId, []);

  await sendLog(client, {
    type: 'spam',
    title: 'Spam Tespit Edildi',
    description: `**Kullanıcı:** ${message.author.tag} (${message.author.id})\n**Kanal:** ${message.channel.toString()}\n**Aksiyon:** ${cfg.action.toUpperCase()}`,
    guild: message.guild,
  });

  return true;
}

module.exports = { checkSpam };
