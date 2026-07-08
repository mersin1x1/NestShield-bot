const { isModerator } = require('../modules/utils');
const { sendLog } = require('../modules/logger');
const config = require('../config');

module.exports = {
  name: 'foto',
  aliases: [],
  description: 'Kullanıcıya foto rolü verir/alır.',
  usage: '.foto <ID>',

  async execute(message, args, client) {
    if (!isModerator(message.member)) {
      return message.reply(`${config.emojiFail} Bu komutu kullanmak icin yetkin yok.`);
    }

    const roleId = process.env.FOTO_ROLE_ID;
    if (!roleId || roleId === 'BURAYA_FOTO_ROL_ID') {
      return message.reply(`${config.emojiFail} FOTO_ROLE_ID henuz ayarlanmamis. (.env dosyasini duzenle)`);
    }

    const id = args[0]?.replace(/\D/g, '');
    if (!id) return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);

    let member;
    try {
      member = await message.guild.members.fetch(id);
    } catch {
      return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);
    }

    const role = message.guild.roles.cache.get(roleId);
    if (!role) return message.reply(`${config.emojiFail} Foto rolu bulunamadi. Rol ID'sini kontrol et.`);

    if (member.roles.cache.has(roleId)) {
      await member.roles.remove(role, `Mod: ${message.author.tag}`);
      await message.reply(`${config.emojiSuccess} <@${member.id}> kullanıcısından <@&${roleId}> rolü başarıyla alındı.`);
      await sendLog(client, { type: 'info', title: '🎭 Rol Alındı', description: `**Kullanıcı:** ${member.user.tag} \`${member.id}\`\n**Rol:** ${role.name}\n**Moderatör:** ${message.author.tag}`, guild: message.guild });
    } else {
      await member.roles.add(role, `Mod: ${message.author.tag}`);
      await message.reply(`${config.emojiSuccess} <@${member.id}> kullanıcısına <@&${roleId}> rolü başarıyla verildi.`);
      await sendLog(client, { type: 'success', title: '🎭 Rol Verildi', description: `**Kullanıcı:** ${member.user.tag} \`${member.id}\`\n**Rol:** ${role.name}\n**Moderatör:** ${message.author.tag}`, guild: message.guild });
    }
  },
};
