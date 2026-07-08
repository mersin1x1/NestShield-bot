const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../modules/logger');
const { isModerator } = require('../modules/utils');
const config = require('../config');

module.exports = {
  name: 'unban',
  aliases: ['bankaldır'],
  description: 'Kullanıcının banını kaldırır.',
  usage: '.unban <ID> [sebep]',

  async execute(message, args, client) {
    if (!isModerator(message.member)) {
      return message.reply(`${config.emojiFail} Bu komutu kullanmak icin yetkin yok.`);
    }

    const id = args[0]?.replace(/\D/g, '');
    if (!id) return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);

    let user;
    try {
      user = await client.users.fetch(id);
    } catch {
      return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);
    }

    const reason = args.slice(1).join(' ') || 'Sebep belirtilmedi';

    try {
      await message.guild.members.unban(user.id, `${reason} | Mod: ${message.author.tag}`);
    } catch {
      return message.reply(`${config.emojiFail} Bu kullanici banli degil ya da bulunamadi.`);
    }

    await message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x57F287)
          .setAuthor({ name: `${user.tag} banı kaldırıldı`, iconURL: user.displayAvatarURL() })
          .setThumbnail(user.displayAvatarURL({ size: 128 }))
          .addFields(
            { name: '👤 Kullanıcı', value: `<@${user.id}> \`${user.id}\``, inline: false },
            { name: '🛡️ Moderatör', value: `<@${message.author.id}>`, inline: true },
            { name: '📋 Sebep', value: reason, inline: true },
          )
          .setFooter({ text: '✅ UNBAN' })
          .setTimestamp(),
      ],
    });

    await sendLog(client, {
      type: 'success',
      title: '✅ Ban Kaldırıldı',
      description: `**Kullanıcı:** ${user.tag} \`${user.id}\`\n**Moderatör:** ${message.author.tag}\n**Sebep:** ${reason}`,
      guild: message.guild,
    });
  },
};
