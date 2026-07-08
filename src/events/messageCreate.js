const config = require('../config');
const { checkSpam } = require('../modules/antiSpam');
const { checkAutoMod } = require('../modules/autoMod');
const { logger } = require('../modules/logger');

module.exports = {
  name: 'messageCreate',
  once: false,

  async execute(message, client) {
    if (message.author.bot) return;
    if (!message.guild) return;

    // ── Anti-Spam kontrolü ────────────────────────────────────────────────
    const isSpam = await checkSpam(message, client);
    if (isSpam) return;

    // ── AutoMod kontrolü ──────────────────────────────────────────────────
    const isViolation = await checkAutoMod(message, client);
    if (isViolation) return;

    // ── Prefix komut kontrolü ─────────────────────────────────────────────
    const prefix = config.prefix;
    if (!message.content.startsWith(prefix)) return;

    // Komutu ve argümanları ayrıştır
    const args = message.content.slice(prefix.length).trim().split(/\s+/);
    const commandName = args.shift().toLowerCase();

    const command = client.commands.get(commandName);
    if (!command) return; // Bilinmeyen komut — sessizce geç

    try {
      await command.execute(message, args, client);
    } catch (err) {
      logger.error(`Komut hatası (${commandName}): ${err.message}`);
      await message.reply('❌ Komut çalıştırılırken bir hata oluştu.').catch(() => null);
    }
  },
};
