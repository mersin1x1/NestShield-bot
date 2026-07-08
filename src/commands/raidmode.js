const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config');
const { isRaidMode, toggleRaidMode } = require('../modules/antiRaid');
const { isModerator } = require('../modules/utils');

module.exports = {
  name: 'raidmode',
  aliases: ['raid', 'raidmodu'],
  description: 'Raid modunu manuel olarak aç veya kapat.',
  usage: '.raidmode <aç|kapat>',
  permissions: [PermissionFlagsBits.Administrator],

  async execute(message, args, client) {
    if (!isModerator(message.member)) {
      return message.reply('❌ Bu komutu kullanma yetkiniz yok.');
    }

    const sub = args[0]?.toLowerCase();

    // Durum sorgulama
    if (!sub || sub === 'durum') {
      const current = isRaidMode();
      return message.reply(`🛡️ Raid modu şu an: **${current ? '🔴 AKTİF' : '🟢 KAPALI'}**`);
    }

    if (!['aç', 'ac', 'kapat'].includes(sub)) {
      return message.reply(`❌ Geçersiz seçenek.\n**Kullanım:** \`${module.exports.usage}\``);
    }

    const state = sub === 'aç' || sub === 'ac';
    const current = isRaidMode();

    if (state === current) {
      return message.reply(`⚠️ Raid modu zaten **${state ? 'açık' : 'kapalı'}**.`);
    }

    toggleRaidMode(state, client, message.guild);

    const embed = new EmbedBuilder()
      .setColor(state ? config.errorColor : config.successColor)
      .setTitle(state ? '🚨 Raid Modu Aktif' : '✅ Raid Modu Devre Dışı')
      .setDescription(
        state
          ? 'Raid modu açıldı. Yeni katılan tüm üyeler otomatik işlenecek.'
          : 'Raid modu kapatıldı. Sunucu normal çalışıyor.'
      )
      .setFooter({ text: `Moderatör: ${message.author.tag}` })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};
