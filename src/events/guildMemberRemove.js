const { sendLog } = require('../modules/logger');

module.exports = {
  name: 'guildMemberRemove',
  once: false,
  async execute(member, client) {
    await sendLog(client, {
      type: 'warn',
      title: 'Üye Ayrıldı / Atıldı',
      description: `**Kullanıcı:** ${member.user.tag} (${member.user.id})\n**Sunucuya Katılma:** <t:${Math.floor((member.joinedTimestamp || Date.now()) / 1000)}:R>`,
      guild: member.guild,
    });
  },
};
