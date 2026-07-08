const { EmbedBuilder } = require('discord.js');
const config = require('../config');

// Konsol renkleri
const RESET = '\x1b[0m';
const COLORS = {
  info:  '\x1b[36m',  // Cyan
  warn:  '\x1b[33m',  // Yellow
  error: '\x1b[31m',  // Red
  debug: '\x1b[35m',  // Magenta
  success: '\x1b[32m', // Green
};

function timestamp() {
  return new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' });
}

const logger = {
  info(msg)    { console.log(`${COLORS.info}[INFO]${RESET} [${timestamp()}] ${msg}`); },
  warn(msg)    { console.log(`${COLORS.warn}[WARN]${RESET} [${timestamp()}] ${msg}`); },
  error(msg)   { console.log(`${COLORS.error}[ERROR]${RESET} [${timestamp()}] ${msg}`); },
  debug(msg)   { if (process.env.DEBUG === 'true') console.log(`${COLORS.debug}[DEBUG]${RESET} [${timestamp()}] ${msg}`); },
  success(msg) { console.log(`${COLORS.success}[SUCCESS]${RESET} [${timestamp()}] ${msg}`); },
};

/**
 * Discord log kanalına embed mesaj gönderir.
 * @param {import('discord.js').Client} client
 * @param {object} options
 */
async function sendLog(client, { type = 'info', title, description, fields = [], guild }) {
  try {
    const channelId = config.logChannelId;
    if (!channelId) return;

    const channel = guild
      ? guild.channels.cache.get(channelId)
      : client.channels.cache.get(channelId);

    if (!channel) return;

    const colorMap = {
      info:    config.embedColor,
      warn:    config.warnColor,
      error:   config.errorColor,
      success: config.successColor,
      ban:     config.errorColor,
      kick:    config.warnColor,
      mute:    config.warnColor,
      raid:    0xFF0000,
      spam:    0xFF7700,
      automod: 0xFFA500,
    };

    const embed = new EmbedBuilder()
      .setColor(colorMap[type] ?? config.embedColor)
      .setTitle(`🛡️ ${title}`)
      .setDescription(description || null)
      .setTimestamp();

    if (fields.length > 0) {
      embed.addFields(fields);
    }

    await channel.send({ embeds: [embed] });
  } catch (err) {
    logger.error(`Log gönderilemedi: ${err.message}`);
  }
}

module.exports = { logger, sendLog };
