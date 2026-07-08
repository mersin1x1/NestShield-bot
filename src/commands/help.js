const { EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
  name: 'help',
  aliases: ['yardım', 'komutlar'],
  description: 'Tüm komutları listeler.',
  usage: '.help [komut]',

  async execute(message, args, client) {
    // Belirli komut hakkında yardım
    if (args[0]) {
      const cmd = client.commands.get(args[0].toLowerCase());
      if (!cmd) return message.reply(`${config.emojiFail} \`${args[0]}\` adında bir komut bulunamadı.`);

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setAuthor({ name: `${config.prefix}${cmd.name}` })
        .setDescription(
          `> 📋 **Açıklama** — ${cmd.description || '-'}\n` +
          `> 🔧 **Kullanım** — \`${cmd.usage || config.prefix + cmd.name}\`\n` +
          `> ⚡ **Kısayollar** — ${cmd.aliases?.length ? cmd.aliases.map(a => `\`${config.prefix}${a}\``).join(', ') : 'Yok'}`
        )
        .setTimestamp();

      return message.reply({ embeds: [embed] });
    }

    // Tekrar eden alias'ları filtrele
    const seen = new Set();
    const cmds = [...client.commands.values()].filter(c => {
      if (seen.has(c.name)) return false;
      seen.add(c.name);
      return true;
    });

    const section = (names) =>
      cmds
        .filter(c => names.includes(c.name))
        .map(c => `> \`${config.prefix}${c.name}\` — ${c.description}`)
        .join('\n');

    const embed = new EmbedBuilder()
      .setColor(config.embedColor)
      .setAuthor({ name: '🛡️ Guard Bot — Komutlar' })
      .setDescription(
        `Prefix: \`${config.prefix}\` · Detay için \`${config.prefix}help <komut>\`\n` +
        `\n` +
        `**🔨 Moderasyon**\n` +
        section(['ban', 'unban', 'kick', 'mute', 'unmute', 'warn', 'purge']) +
        `\n\n**🎭 Rol**\n` +
        section(['foto', 'vip']) +
        `\n\n**🛡️ Güvenlik**\n` +
        section(['raidmode']) +
        `\n\n**📊 Bilgi**\n` +
        section(['userinfo', 'serverinfo', 'help'])
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};
