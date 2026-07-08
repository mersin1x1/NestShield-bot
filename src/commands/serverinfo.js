const { EmbedBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
  name: 'serverinfo',
  aliases: ['si', 'sunucu'],
  description: 'Sunucu hakkında bilgi gösterir.',
  usage: '.serverinfo',

  async execute(message, args, client) {
    const guild = message.guild;
    await guild.fetch();

    const textChannels  = guild.channels.cache.filter(c => c.type === 0).size;
    const voiceChannels = guild.channels.cache.filter(c => c.type === 2).size;
    const categories    = guild.channels.cache.filter(c => c.type === 4).size;

    const verificationLevels = ['Yok', 'Düşük', 'Orta', 'Yüksek', 'En Yüksek'];

    const embed = new EmbedBuilder()
      .setColor(config.embedColor)
      .setAuthor({
        name: `${guild.name}`,
        iconURL: guild.iconURL({ size: 64 }) ?? undefined,
      })
      .setThumbnail(guild.iconURL({ size: 256 }) ?? null)
      .setDescription(
        `> 🆔 **Sunucu ID** — \`${guild.id}\`\n` +
        `> 👑 **Sahip** — <@${guild.ownerId}>\n` +
        `> 📅 **Oluşturuldu** — <t:${Math.floor(guild.createdTimestamp / 1000)}:F>\n` +
        `\n` +
        `> 👥 **Toplam Üye** — ${guild.memberCount}\n` +
        `> 💎 **Boost** — ${guild.premiumSubscriptionCount ?? 0} (Tier ${guild.premiumTier})\n` +
        `\n` +
        `> 📢 **Kanallar** — Yazı: ${textChannels} · Ses: ${voiceChannels} · Kategori: ${categories}\n` +
        `> 🎭 **Rol Sayısı** — ${guild.roles.cache.size}\n` +
        `> 😀 **Emoji** — ${guild.emojis.cache.size}\n` +
        `> 🔒 **Doğrulama** — ${verificationLevels[guild.verificationLevel] ?? 'Bilinmiyor'}`
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};
