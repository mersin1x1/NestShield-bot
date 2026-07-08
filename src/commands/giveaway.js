const {
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  ComponentType,
} = require('discord.js');
const ms = require('ms');
const { isModerator } = require('../modules/utils');
const { sendLog } = require('../modules/logger');
const config = require('../config');

module.exports = {
  name: 'giveaway',
  aliases: ['çekiliş', 'cekillis'],
  description: 'Çekiliş başlatır.',
  usage: '.giveaway <süre: 10m|1h|1d> <kazanan sayısı> <ödül>',

  async execute(message, args, client) {
    if (!isModerator(message.member)) {
      return message.reply(`${config.emojiFail} Bu komutu kullanmak icin yetkin yok.`);
    }

    const durationStr = args[0];
    const winnerCount = parseInt(args[1]);
    const prize = args.slice(2).join(' ');

    if (!durationStr || isNaN(winnerCount) || winnerCount < 1 || !prize) {
      return message.reply(
        `${config.emojiFail} Eksik parametre.\n` +
        `Kullanım: \`${module.exports.usage}\`\n` +
        `Örnek: \`.giveaway 1h 1 YILLIK BOOSTLU NİTRO\``
      );
    }

    const duration = ms(durationStr);
    if (!duration || duration <= 0) {
      return message.reply(`${config.emojiFail} Gecersiz sure. Ornek: \`10m\`, \`1h\`, \`1d\``);
    }

    const endsAt = Math.floor((Date.now() + duration) / 1000);

    // Katılımcı seti
    const participants = new Set();

    // Katıl butonu
    const joinButton = new ButtonBuilder()
      .setCustomId('giveaway_join')
      .setLabel('Çekilişe Katıl!')
      .setEmoji('🎉')
      .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder().addComponents(joinButton);

    const embed = buildEmbed(prize, winnerCount, endsAt, message.author, participants.size);

    await message.delete().catch(() => null);

    const giveawayMsg = await message.channel.send({
      embeds: [embed],
      components: [row],
    });

    // Buton collector — çekiliş süresince aktif
    const collector = giveawayMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: duration,
    });

    collector.on('collect', async (interaction) => {
      if (interaction.customId !== 'giveaway_join') return;

      if (participants.has(interaction.user.id)) {
        // Zaten katılmış
        await interaction.reply({
          content: `${config.emojiFail} Zaten çekilişe katıldınız!`,
          ephemeral: true,
        });
      } else {
        participants.add(interaction.user.id);
        await interaction.reply({
          content: `${config.emojiSuccess} Çekilişe başarıyla katıldınız! **${participants.size}** katılımcı.`,
          ephemeral: true,
        });

        // Embed'i güncelle (katılımcı sayısı)
        await giveawayMsg.edit({
          embeds: [buildEmbed(prize, winnerCount, endsAt, message.author, participants.size)],
          components: [row],
        }).catch(() => null);
      }
    });

    collector.on('end', async () => {
      // Butonu devre dışı bırak
      const disabledButton = new ButtonBuilder()
        .setCustomId('giveaway_join')
        .setLabel('Çekiliş Sona Erdi')
        .setEmoji('🎉')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(true);

      const disabledRow = new ActionRowBuilder().addComponents(disabledButton);

      if (participants.size === 0) {
        const noWinnerEmbed = new EmbedBuilder()
          .setColor(0x5865F2)
          .setTitle('🎉 ÇEKİLİŞ SONA ERDİ')
          .setDescription(
            `> **Ödül:** ${prize}\n` +
            `> **Kazanan:** Katılımcı olmadığı için kazanan yok.\n` +
            `> **Başlatan:** <@${message.author.id}>`
          )
          .setTimestamp();

        await giveawayMsg.edit({ embeds: [noWinnerEmbed], components: [disabledRow] }).catch(() => null);
        return;
      }

      // Kazananları seç
      const participantArray = [...participants];
      const winners = [];
      const pool = [...participantArray];

      for (let i = 0; i < Math.min(winnerCount, pool.length); i++) {
        const idx = Math.floor(Math.random() * pool.length);
        winners.push(pool.splice(idx, 1)[0]);
      }

      const winnerMentions = winners.map(id => `<@${id}>`).join(', ');

      const endEmbed = new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle('🎉 ÇEKİLİŞ SONA ERDİ')
        .setDescription(
          `> **Ödül:** ${prize}\n` +
          `> **Kazanan${winners.length > 1 ? 'lar' : ''}:** ${winnerMentions}\n` +
          `> **Katılımcı Sayısı:** ${participants.size}\n` +
          `> **Başlatan:** <@${message.author.id}>`
        )
        .setTimestamp();

      await giveawayMsg.edit({ embeds: [endEmbed], components: [disabledRow] }).catch(() => null);

      await message.channel.send(
        `🎉 Tebrikler ${winnerMentions}! **${prize}** çekilişini kazandınız!`
      );

      await sendLog(client, {
        type: 'success',
        title: '🎉 Çekiliş Tamamlandı',
        description: `**Ödül:** ${prize}\n**Kazanan:** ${winnerMentions}\n**Katılımcı:** ${participants.size}\n**Başlatan:** ${message.author.tag}`,
        guild: message.guild,
      });
    });
  },
};

// ── Embed builder yardımcısı ──────────────────────────────────────────────────
function buildEmbed(prize, winnerCount, endsAt, author, participantCount) {
  return new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle('🎉 YENİ ÇEKİLİŞ!')
    .setDescription(
      `> **Ödül:** ${prize}\n` +
      `• **Kazanan Sayısı:** ${winnerCount}\n` +
      `• **Bitiş Zamanı:** <t:${endsAt}:R> ( <t:${endsAt}:F> )\n` +
      `• **Başlatan:** <@${author.id}>\n` +
      `• **Katılımcılar:** ${participantCount}\n` +
      `\n` +
      `• Katılmak için aşağıdaki butona tıklayın!`
    )
    .setTimestamp();
}
