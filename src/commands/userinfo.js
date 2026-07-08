const { EmbedBuilder } = require('discord.js');
const config = require('../config');
const { getWarnings } = require('../modules/utils');

module.exports = {
  name: 'userinfo',
  aliases: ['ui', 'whois'],
  description: 'Kullanıcı hakkında bilgi gösterir.',
  usage: '.userinfo <ID>',

  async execute(message, args, client) {
    const id = args[0]?.replace(/\D/g, '') || message.author.id;

    let user;
    try {
      user = await client.users.fetch(id);
    } catch {
      return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);
    }

    const member = await message.guild.members.fetch(id).catch(() => null);
    const warnings = getWarnings(id);

    const roles = member
      ? member.roles.cache
          .filter(r => r.id !== message.guild.id)
          .sort((a, b) => b.position - a.position)
          .map(r => `<@&${r.id}>`)
          .slice(0, 10)
          .join(' ') || 'Yok'
      : 'Sunucuda değil';

    const embed = new EmbedBuilder()
      .setColor(config.embedColor)
      .setAuthor({
        name: user.tag,
        iconURL: user.displayAvatarURL(),
      })
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .setDescription(
        `> 🆔 **ID** — \`${user.id}\`\n` +
        `> 🤖 **Bot** — ${user.bot ? 'Evet' : 'Hayır'}\n` +
        `> 📅 **Hesap Tarihi** — <t:${Math.floor(user.createdTimestamp / 1000)}:R>\n` +
        (member ? (
          `> 📥 **Katılma** — <t:${Math.floor(member.joinedTimestamp / 1000)}:R>\n` +
          `> ⚠️ **Uyarı** — ${warnings.length}\n` +
          `> 🔇 **Timeout** — ${member.isCommunicationDisabled() ? `<t:${Math.floor(member.communicationDisabledUntilTimestamp / 1000)}:R>` : 'Yok'}\n` +
          `\n` +
          `> 🎭 **Roller** — ${roles}`
        ) : '')
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};
