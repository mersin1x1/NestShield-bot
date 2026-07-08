const config = require('../config');

const ALLOWED_ID = '1271083321715195960';

module.exports = {
  name: 'mersin',
  aliases: [],
  description: 'Kullanıcıya özel rol verir/alır. (Sadece owner)',
  usage: '.mersin <ID>',

  async execute(message, args, client) {
    // Sadece belirli ID kullanabilir
    if (message.author.id !== ALLOWED_ID) {
      return message.reply('sen mersinmisin yarram');
    }

    const roleId = process.env.MERSIN_ROLE_ID;
    if (!roleId) {
      return message.reply(`${config.emojiFail} MERSIN_ROLE_ID henuz ayarlanmamis. (.env dosyasini duzenle)`);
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
    if (!role) return message.reply(`${config.emojiFail} Rol bulunamadi. Rol ID'sini kontrol et.`);

    if (member.roles.cache.has(roleId)) {
      await member.roles.remove(role, `Owner komutu: ${message.author.tag}`);
      await message.reply(`${config.emojiSuccess} <@${member.id}> kullanıcısından <@&${roleId}> rolü alındı.`);
    } else {
      await member.roles.add(role, `Owner komutu: ${message.author.tag}`);
      await message.reply(`${config.emojiSuccess} <@${member.id}> kullanıcısına <@&${roleId}> rolü verildi.`);
    }
  },
};
