const config = require('../config');
const { logger, sendLog } = require('./logger');

// Katılma zamanlarını tutan liste
const joinTimestamps = [];
let raidMode = false;
let raidModeTimer = null;

/**
 * Raid modunu etkinleştir/devre dışı bırak.
 * @param {boolean} state
 * @param {import('discord.js').Client} client
 * @param {import('discord.js').Guild} guild
 */
function setRaidMode(state, client, guild) {
  raidMode = state;

  if (state) {
    logger.warn(`RAID MODU AKTİF — Sunucu: ${guild.name}`);
    sendLog(client, {
      type: 'raid',
      title: '🚨 RAID MODU AKTİF',
      description: `Sunucuya kısa sürede çok sayıda üye katıldı. Raid modu otomatik aktif edildi.\n**Aksiyon:** Yeni katılanlar otomatik olarak ${config.antiRaid.action.toUpperCase()} yapılacak.`,
      guild,
    });

    // Otomatik devre dışı bırak
    if (raidModeTimer) clearTimeout(raidModeTimer);
    raidModeTimer = setTimeout(() => {
      setRaidMode(false, client, guild);
    }, config.antiRaid.autoDisableAfter);
  } else {
    logger.info(`Raid modu devre dışı — Sunucu: ${guild.name}`);
    sendLog(client, {
      type: 'info',
      title: 'Raid Modu Devre Dışı',
      description: 'Raid modu otomatik olarak devre dışı bırakıldı.',
      guild,
    });
  }
}

/**
 * Sunucuya yeni üye katıldığında çağrılır.
 * @param {import('discord.js').GuildMember} member
 * @param {import('discord.js').Client} client
 */
async function checkRaid(member, client) {
  const cfg = config.antiRaid;
  if (!cfg.enabled) return;

  const now = Date.now();
  joinTimestamps.push(now);

  // Zaman penceresi dışındakileri temizle
  const recent = joinTimestamps.filter(t => now - t < cfg.joinWindow);
  joinTimestamps.length = 0;
  joinTimestamps.push(...recent);

  // Raid eşiği kontrolü
  if (recent.length >= cfg.joinThreshold && !raidMode) {
    setRaidMode(true, client, member.guild);
  }

  if (raidMode) {
    logger.warn(`Raid modu — yeni üye aksiyon: ${member.user.tag}`);
    try {
      if (cfg.action === 'ban') {
        await member.ban({ reason: 'Anti-Raid: Raid modu aktifken katıldı', deleteMessageSeconds: 0 });
      } else {
        await member.kick('Anti-Raid: Raid modu aktifken katıldı');
      }
    } catch (err) {
      logger.error(`Raid aksiyon hatası: ${err.message}`);
    }

    await sendLog(client, {
      type: 'raid',
      title: 'Raid Modu — Üye İşlendi',
      description: `**Üye:** ${member.user.tag} (${member.user.id})\n**Aksiyon:** ${cfg.action.toUpperCase()}`,
      guild: member.guild,
    });
  }
}

/**
 * Raid modunun aktif olup olmadığını döndürür.
 */
function isRaidMode() {
  return raidMode;
}

/**
 * Raid modunu manuel olarak değiştir (komuttan çağrılabilir).
 */
function toggleRaidMode(state, client, guild) {
  setRaidMode(state, client, guild);
}

module.exports = { checkRaid, isRaidMode, toggleRaidMode };
