const { AuditLogEvent } = require('discord.js');
const { sendLog } = require('../modules/logger');

module.exports = {
  name: 'guildBanAdd',
  once: false,
  async execute(ban, client) {
    let reason = ban.reason || 'Belirtilmedi';
    let moderator = 'Bilinmiyor';

    try {
      const auditLogs = await ban.guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanAdd, limit: 1 });
      const entry = auditLogs.entries.first();
      if (entry && entry.target?.id === ban.user.id) {
        reason = entry.reason || reason;
        moderator = entry.executor?.tag || moderator;
      }
    } catch { /* yetki yoksa atla */ }

    await sendLog(client, {
      type: 'ban',
      title: 'Üye Banlandı',
      description: `**Kullanıcı:** ${ban.user.tag} (${ban.user.id})\n**Moderatör:** ${moderator}\n**Sebep:** ${reason}`,
      guild: ban.guild,
    });
  },
};
