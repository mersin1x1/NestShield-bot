const { Collection } = require('discord.js');
const config = require('../config');
const { logger, sendLog } = require('./logger');

// userId => [{ reason, moderator, timestamp }]
const warningsDB = new Collection();

/**
 * Kullanıcıya mute uygular (Discord timeout özelliği).
 * @param {import('discord.js').GuildMember} member
 * @param {number} duration - ms cinsinden süre
 * @param {string} reason
 * @param {import('discord.js').Client} client
 */
async function applyMute(member, duration, reason, client) {
  try {
    if (!member.moderatable) {
      logger.warn(`${member.user.tag} mute edilemiyor (yetersiz yetki).`);
      return false;
    }
    await member.timeout(duration, reason);
    logger.info(`Mute uygulandı: ${member.user.tag} — ${duration}ms`);
    return true;
  } catch (err) {
    logger.error(`Mute hatası: ${err.message}`);
    return false;
  }
}

/**
 * Uyarı ekler ve gerekirse otomatik aksiyon uygular.
 * @param {import('discord.js').GuildMember} member
 * @param {string} reason
 * @param {import('discord.js').Client} client
 * @param {import('discord.js').Guild} guild
 */
async function addWarning(member, reason, client, guild) {
  // member.id veya member doğrudan string olabilir
  const userId = typeof member === 'string' ? member : member.id;
  if (!warningsDB.has(userId)) warningsDB.set(userId, []);

  const userWarnings = warningsDB.get(userId);
  userWarnings.push({ reason, moderator: 'AutoMod', timestamp: Date.now() });
  warningsDB.set(userId, userWarnings);

  const count = userWarnings.length;
  const warnCfg = config.warnings;
  const displayTag = typeof member === 'string' ? userId : (member.user?.tag ?? userId);

  logger.info(`Uyarı #${count} — ${displayTag}: ${reason}`);

  await sendLog(client, {
    type: 'warn',
    title: `Uyarı #${count}`,
    description: `**Kullanıcı:** ${displayTag} (${userId})\n**Sebep:** ${reason}\n**Toplam Uyarı:** ${count}`,
    guild,
  });

  // Otomatik aksiyon eşikleri — sadece GuildMember ise uygulanabilir
  if (typeof member !== 'string' && member.guild) {
    if (count >= warnCfg.banAt) {
      await member.ban({ reason: `Çok fazla uyarı (${count})` }).catch(() => null);
      await sendLog(client, { type: 'ban', title: 'Otomatik Ban', description: `${displayTag} — ${count} uyarı birikti.`, guild });
    } else if (count >= warnCfg.kickAt) {
      await member.kick(`Çok fazla uyarı (${count})`).catch(() => null);
      await sendLog(client, { type: 'kick', title: 'Otomatik Kick', description: `${displayTag} — ${count} uyarı birikti.`, guild });
    } else if (count >= warnCfg.muteAt) {
      await applyMute(member, warnCfg.muteDuration, `Çok fazla uyarı (${count})`, client);
    }
  }
}

/**
 * Kullanıcının uyarılarını döndürür.
 * @param {string} userId
 * @returns {{ reason: string, moderator: string, timestamp: number }[]}
 */
function getWarnings(userId) {
  return warningsDB.get(userId) ?? [];
}

/**
 * Kullanıcının uyarılarını temizler.
 * @param {string} userId
 */
function clearWarnings(userId) {
  warningsDB.delete(userId);
}

/**
 * Süreyi okunabilir formata çevirir.
 * @param {number} ms
 * @returns {string}
 */
function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds} saniye`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} dakika`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} saat`;
  const days = Math.floor(hours / 24);
  return `${days} gün`;
}

/**
 * Kullanıcının moderatör yetkisine sahip olup olmadığını kontrol eder.
 * @param {import('discord.js').GuildMember} member
 * @returns {boolean}
 */
function isModerator(member) {
  if (member.permissions.has('Administrator')) return true;
  if (member.permissions.has('ModerateMembers')) return true;
  const modRoles = require('../config').modRoleIds;
  if (modRoles.some(id => member.roles.cache.has(id))) return true;
  return false;
}

module.exports = { applyMute, addWarning, getWarnings, clearWarnings, formatDuration, isModerator };
