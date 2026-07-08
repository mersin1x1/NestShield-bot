const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../modules/logger');
const { isModerator } = require('../modules/utils');
const config = require('../config');

module.exports = {
  name: 'kick',
  aliases: ['at'],
  description: 'Kullanıcıyı sunucudan atar.',
  usage: '.kick <ID> [sebep]',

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

    let member;
    try {
      member = await message.guild.members.fetch(id);
    } catch {
      return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);
    }

    const reason = args.slice(1).join(' ') || 'Sebep belirtilmedi';

    try {
      await member.kick(`${reason} | Mod: ${message.author.tag}`);
    } catch (err) {
      return message.reply(`${config.emojiFail} Kick uygulanamadi: ${err.message}`);
    }

    await message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xFEE75C)
          .setAuthor({ name: `${member.user.tag} atıldı`, iconURL: member.user.displayAvatarURL() })
          .setThumbnail(member.user.displayAvatarURL({ size: 128 }))
          .addFields(
            { name: '👤 Kullanıcı', value: `<@${member.id}> \`${member.id}\``, inline: false },
            { name: '🛡️ Moderatör', value: `<@${message.author.id}>`, inline: true },
            { name: '📋 Sebep', value: reason, inline: true },
          )
          .setFooter({ text: '👢 KICK' })
          .setTimestamp(),
      ],
    });

    await sendLog(client, {
      type: 'kick',
      title: '👢 Kick Uygulandı',
      description: `**Kullanıcı:** ${member.user.tag} \`${member.id}\`\n**Moderatör:** ${message.author.tag}\n**Sebep:** ${reason}`,
      guild: message.guild,
    });
  },
};
