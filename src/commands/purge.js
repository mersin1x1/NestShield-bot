const { EmbedBuilder } = require('discord.js');
const { isModerator } = require('../modules/utils');
const config = require('../config');

module.exports = {
  name: 'purge',
  aliases: ['temizle', 'clear'],
  description: 'Kanaldan toplu mesaj siler.',
  usage: '.purge <miktar 1-100> [ID]',

  async execute(message, args, client) {
    if (!isModerator(message.member)) {
      return message.reply(`${config.emojiFail} Bu komutu kullanmak icin yetkin yok.`);
    }

    const amount = parseInt(args[0]);
    if (isNaN(amount) || amount < 1 || amount > 100) {
      return message.reply(`${config.emojiFail} 1 ile 100 arasinda bir sayi girin.`);
    }

    const filterId = args[1]?.replace(/\D/g, '') || null;

    await message.delete().catch(() => null);

    const fetched = await message.channel.messages.fetch({ limit: 100 }).catch(() => null);
    if (!fetched) return;

    const cutoff = Date.now() - 12096e5;
    let toDelete = [...fetched.values()].filter(m => !m.pinned && m.createdTimestamp > cutoff);
    if (filterId) toDelete = toDelete.filter(m => m.author.id === filterId);
    toDelete = toDelete.slice(0, amount);

    const deleted = await message.channel.bulkDelete(toDelete, true).catch(() => new Map());

    const notice = await message.channel.send({
      embeds: [
        new EmbedBuilder()
          .setColor(0x5865F2)
          .setDescription(
            `${config.emojiSuccess} **${deleted.size}** mesaj silindi` +
            (filterId ? ` · \`${filterId}\` filtresi` : '') +
            (toDelete.length < amount ? '\n⚠️ Bazı mesajlar 14 günden eski olduğu için atlandı.' : '')
          )
          .setTimestamp(),
      ],
    });

    setTimeout(() => notice.delete().catch(() => null), 5000);
  },
};
