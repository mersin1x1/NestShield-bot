const { EmbedBuilder } = require('discord.js');
const { isModerator } = require('../modules/utils');
const config = require('../config');

module.exports = {
  name: 'say',
  aliases: ['istatistik', 'stats'],
  description: 'Sunucu istatistiklerini gösterir.',
  usage: '.say',

  async execute(message, args, client) {
    if (!isModerator(message.member)) {
      return message.reply(`${config.emojiFail} Bu komutu kullanmak icin yetkin yok.`);
    }

    await message.delete().catch(() => null);

    const guild = message.guild;

    // Üyeleri fetch et (cache'de olmayan üyeler için)
    await guild.members.fetch().catch(() => null);

    // Ses kanalındaki üye sayısı (bot hariç)
    const inVoice = guild.channels.cache
      .filter(c => c.type === 2) // VoiceChannel
      .reduce((acc, c) => acc + c.members.filter(m => !m.user.bot).size, 0);

    // Aktif üye (online + dnd + idle — offline hariç, bot hariç)
    const activeMembers = guild.members.cache.filter(m =>
      !m.user.bot &&
      m.presence?.status &&
      m.presence.status !== 'offline' &&
      m.presence.status !== 'invisible'
    ).size;

    // Guild ID ile rol sahibi üye sayısı
    const guildRoleId = process.env.GUILD_ROLE_ID || null;
    const guildMembers = guildRoleId
      ? guild.members.cache.filter(m => !m.user.bot && m.roles.cache.has(guildRoleId)).size
      : null;

    const totalMembers = guild.members.cache.filter(m => !m.user.bot).size;

    let desc =
      `> Sunucuda toplam **${inVoice}** kullanıcı ses kanallarında bulunuyor.\n` +
      `> Sunucumuz da **${totalMembers}** üye bulunmakta. (**${activeMembers}** Aktif)\n`;

    if (guildMembers !== null) {
      desc += `> Toplamda **${guildMembers}** adet guildli üye bulunuyor.`;
    } else {
      desc += `> Guild rol ID'si henüz ayarlanmamış. (.env → GUILD_ROLE_ID)`;
    }

    const embed = new EmbedBuilder()
      .setColor(config.embedColor)
      .setDescription(desc);

    await message.channel.send({ embeds: [embed] });
  },
};
