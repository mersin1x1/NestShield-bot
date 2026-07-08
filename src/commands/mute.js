const { EmbedBuilder } = require('discord.js');
const ms = require('ms');
const { sendLog } = require('../modules/logger');
const { formatDuration, isModerator } = require('../modules/utils');
const config = require('../config');

module.exports = {
  name: 'mute',
  aliases: ['sustur', 'freeze'],
  description: 'Kullanıcıyı susturur (Timeout).',
  usage: '.mute <ID> <süre: 10m|1h|1d> [sebep]',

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

    const durationStr = args[1];
    if (!durationStr) return message.reply(`${config.emojiFail} Sure belirtmelisiniz. Ornek: \`10m\`, \`1h\`, \`1d\``);

    const duration = ms(durationStr);
    if (!duration || duration <= 0) return message.reply(`${config.emojiFail} Gecersiz sure formati. Ornek: \`10m\`, \`1h\`, \`2d\``);
    if (duration > 28 * 24 * 60 * 60 * 1000) return message.reply(`${config.emojiFail} Maksimum sure 28 gundur.`);

    const reason = args.slice(2).join(' ') || 'Sebep belirtilmedi';

    try {
      await member.timeout(duration, `${reason} | Mod: ${message.author.tag}`);
    } catch (err) {
      return message.reply(`${config.emojiFail} Mute uygulanamadi: ${err.message}`);
    }

    await message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xFFA500)
          .setAuthor({ name: `${member.user.tag} susturuldu`, iconURL: member.user.displayAvatarURL() })
          .setThumbnail(member.user.displayAvatarURL({ size: 128 }))
          .addFields(
            { name: '👤 Kullanıcı', value: `<@${member.id}> \`${member.id}\``, inline: false },
            { name: '🛡️ Moderatör', value: `<@${message.author.id}>`, inline: true },
            { name: '⏱️ Süre', value: formatDuration(duration), inline: true },
            { name: '📋 Sebep', value: reason, inline: false },
          )
          .setFooter({ text: '🔇 MUTE' })
          .setTimestamp(),
      ],
    });

    await sendLog(client, {
      type: 'mute',
      title: '🔇 Mute Uygulandı',
      description: `**Kullanıcı:** ${member.user.tag} \`${member.id}\`\n**Moderatör:** ${message.author.tag}\n**Süre:** ${formatDuration(duration)}\n**Sebep:** ${reason}`,
      guild: message.guild,
    });
  },
};
