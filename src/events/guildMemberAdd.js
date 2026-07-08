const { checkRaid } = require('../modules/antiRaid');
const { sendLog } = require('../modules/logger');

module.exports = {
  name: 'guildMemberAdd',
  once: false,
  async execute(member, client) {
    // Anti-Raid kontrolü
    await checkRaid(member, client);

    // Yeni üye log
    await sendLog(client, {
      type: 'info',
      title: 'Yeni Üye Katıldı',
      description: `**Kullanıcı:** ${member.user.tag} (${member.user.id})\n**Hesap Tarihi:** <t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`,
      guild: member.guild,
    });
  },
};
