const config = require('../config');
const { logger, sendLog } = require('./logger');
const { applyMute, addWarning } = require('./utils');

// Discord davet linki regex
const INVITE_REGEX = /discord(?:\.gg|(?:app)?\.com\/invite)\/([a-zA-Z0-9-]+)/i;
// HTTP/HTTPS link regex
const LINK_REGEX = /https?:\/\/[^\s]+/g;
// Emoji regex (Unicode emojis + Discord custom emojis)
// Not: /g flag'i her .match() çağrısında yeniden kullanılacak, regex literal saklanmıyor
const EMOJI_PATTERN = /(\p{Emoji_Presentation}|\p{Extended_Pictographic}|<a?:\w+:\d+>)/gu;

/**
 * @param {import('discord.js').Message} message
 * @param {import('discord.js').Client} client
 * @returns {Promise<boolean>} ihlal tespit edildiyse true
 */
async function checkAutoMod(message, client) {
  const cfg = config.autoMod;
  if (!cfg.enabled) return false;
  if (!message.guild) return false;
  if (message.author.bot) return false;

  const content = message.content;
  if (!content) return false;

  // Kanal & rol beyaz listesi
  if (cfg.ignoredChannels.includes(message.channelId)) return false;
  const memberRoles = message.member?.roles.cache.map(r => r.id) ?? [];
  if (memberRoles.some(r => cfg.ignoredRoles.includes(r))) return false;
  if (config.modRoleIds.some(id => memberRoles.includes(id))) return false;
  // Administrator veya ModerateMembers yetkisi olanları atla
  if (message.member?.permissions.has('Administrator')) return false;
  if (message.member?.permissions.has('ModerateMembers')) return false;

  let violation = null;

  // ── 1. Davet Linki Filtresi ──────────────────────────────────────────────
  // Her seferinde yeni regex objesi oluştur — /g flag'i lastIndex biriktirmez
  if (cfg.filterInvites && new RegExp(INVITE_REGEX.source, 'i').test(content)) {
    violation = 'Sunucu daveti paylaşımı';
  }

  // ── 2. Link Filtresi ─────────────────────────────────────────────────────
  if (!violation && cfg.filterLinks) {
    const links = content.match(/https?:\/\/[^\s]+/g) || [];
    const forbidden = links.filter(link => {
      try {
        const hostname = new URL(link).hostname.replace('www.', '');
        return !cfg.allowedDomains.some(d => hostname.endsWith(d));
      } catch {
        return false;
      }
    });
    if (forbidden.length > 0) {
      violation = 'İzinsiz link paylaşımı';
    }
  }

  // ── 3. Küfür / Yasaklı Kelime Filtresi ───────────────────────────────────
  if (!violation && cfg.filterProfanity && cfg.bannedWords.length > 0) {
    const lower = content.toLowerCase();
    const found = cfg.bannedWords.find(w => lower.includes(w));
    if (found) {
      violation = 'Yasaklı kelime kullanımı';
    }
  }

  // ── 4. Caps Lock Filtresi ────────────────────────────────────────────────
  if (!violation && cfg.filterCaps) {
    const letters = content.replace(/[^a-zA-ZğüşıöçĞÜŞİÖÇ]/g, '');
    if (letters.length >= cfg.minCapsLength) {
      const upperCount = letters.split('').filter(c => c === c.toUpperCase() && c !== c.toLowerCase()).length;
      if (upperCount / letters.length >= cfg.capsThreshold) {
        violation = 'Aşırı büyük harf kullanımı (CAPS)';
      }
    }
  }

  // ── 5. Emoji Spam Filtresi ───────────────────────────────────────────────
  if (!violation && cfg.filterEmojiSpam) {
    // Her çağrıda yeni regex — /g flag lastIndex sorununu önler
    const emojis = content.match(/(\p{Emoji_Presentation}|\p{Extended_Pictographic}|<a?:\w+:\d+>)/gu) || [];
    if (emojis.length > cfg.maxEmojis) {
      violation = 'Emoji spam';
    }
  }

  if (!violation) return false;

  // ── Aksiyon ──────────────────────────────────────────────────────────────
  logger.warn(`AutoMod: ${message.author.tag} — ${violation}`);

  // Mesajı sil
  await message.delete().catch(() => null);

  // Kullanıcıyı bilgilendir
  try {
    await message.author.send(
      `⚠️ **${message.guild.name}** sunucusundaki mesajın silindi: **${violation}**`
    ).catch(() => null);
  } catch { /* DM kapalı olabilir */ }

  // Aksiyona göre işlem
  if (cfg.action === 'warn') {
    await addWarning(message.member, `AutoMod: ${violation}`, client, message.guild);
  } else if (cfg.action === 'mute') {
    await applyMute(message.member, 5 * 60 * 1000, `AutoMod: ${violation}`, client);
  }

  await sendLog(client, {
    type: 'automod',
    title: 'AutoMod İhlali',
    description: `**Kullanıcı:** ${message.author.tag} (${message.author.id})\n**Kanal:** ${message.channel.toString()}\n**Sebep:** ${violation}\n**Aksiyon:** ${cfg.action.toUpperCase()}`,
    fields: [{ name: 'Mesaj İçeriği', value: content.slice(0, 1000) || '-', inline: false }],
    guild: message.guild,
  });

  return true;
}

module.exports = { checkAutoMod };
