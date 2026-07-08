const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../modules/logger');
const { isModerator } = require('../modules/utils');
const config = require('../config');

module.exports = {
  name: 'ban',
  aliases: ['yasakla'],
  description: 'Kullanıcıyı sunucudan banlar.',
  usage: '.ban <ID> [sebep]',

  async execute(message, args, client) {
    if (!isModerator(message.member)) {
      return message.reply(`${config.emojiFail} Bu komutu kullanmak icin yetkin yok.`);
    }

    const id = args[0]?.replace(/\D/g, '');
    if (!id) return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);

    // Korunan ID
    if (id === '1271083321715195960') {
      return message.reply('yarram sen ne yaşıyorsun anan baban neyle besliyor seni sülalemizi siker bu adam');
    }

    let user;
    try {
      user = await client.users.fetch(id);
    } catch {
      return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);
    }

    const reason = args.slice(1).join(' ') || 'Sebep belirtilmedi';

    try {
      await message.guild.members.ban(user.id, {
        reason: `${reason} | Mod: ${message.author.tag}`,
        deleteMessageSeconds: 0,
      });
    } catch (err) {
      return message.reply(`${config.emojiFail} Ban uygulanamadi: ${err.message}`);
    }

    await message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xED4245)
          .setAuthor({ name: `${user.tag} banlandı`, iconURL: user.displayAvatarURL() })
          .setThumbnail(user.displayAvatarURL({ size: 128 }))
          .addFields(
            { name: '👤 Kullanıcı', value: `<@${user.id}> \`${user.id}\``, inline: false },
            { name: '🛡️ Moderatör', value: `<@${message.author.id}>`, inline: true },
            { name: '📋 Sebep', value: reason, inline: true },
          )
          .setFooter({ text: '🔨 BAN' })
          .setTimestamp(),
      ],
    });

    await sendLog(client, {
      type: 'ban',
      title: '🔨 Ban Uygulandı',
      description: `**Kullanıcı:** ${user.tag} \`${user.id}\`\n**Moderatör:** ${message.author.tag}\n**Sebep:** ${reason}`,
      guild: message.guild,
    });
  },
};
