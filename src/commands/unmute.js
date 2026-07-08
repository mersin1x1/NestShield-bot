const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../modules/logger');
const { isModerator } = require('../modules/utils');
const config = require('../config');

module.exports = {
  name: 'unmute',
  aliases: ['unfreeze', 'susturmakaldır'],
  description: 'Kullanıcının susturmasını kaldırır.',
  usage: '.unmute <ID>',

  async execute(message, args, client) {
    if (!isModerator(message.member)) {
      return message.reply(`${config.emojiFail} Bu komutu kullanmak icin yetkin yok.`);
    }

    const id = args[0]?.replace(/\D/g, '');
    if (!id) return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);

    let member;
    try {
      member = await message.guild.members.fetch(id);
    } catch {
      return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);
    }

    if (!member.isCommunicationDisabled()) {
      return message.reply(`${config.emojiFail} Bu kullanici zaten susturulmamis.`);
    }

    try {
      await member.timeout(null, `Mod: ${message.author.tag}`);
    } catch (err) {
      return message.reply(`${config.emojiFail} Susturma kaldirilamadi: ${err.message}`);
    }

    await message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x57F287)
          .setAuthor({ name: `${member.user.tag} susturması kaldırıldı`, iconURL: member.user.displayAvatarURL() })
          .setThumbnail(member.user.displayAvatarURL({ size: 128 }))
          .addFields(
            { name: '👤 Kullanıcı', value: `<@${member.id}> \`${member.id}\``, inline: false },
            { name: '🛡️ Moderatör', value: `<@${message.author.id}>`, inline: true },
          )
          .setFooter({ text: '🔊 UNMUTE' })
          .setTimestamp(),
      ],
    });

    await sendLog(client, {
      type: 'success',
      title: '🔊 Mute Kaldırıldı',
      description: `**Kullanıcı:** ${member.user.tag} \`${member.id}\`\n**Moderatör:** ${message.author.tag}`,
      guild: message.guild,
    });
  },
};
