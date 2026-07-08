const { EmbedBuilder } = require('discord.js');
const { addWarning, getWarnings, clearWarnings, isModerator } = require('../modules/utils');
const { sendLog } = require('../modules/logger');
const config = require('../config');

module.exports = {
  name: 'warn',
  aliases: ['uyar'],
  description: 'Kullanıcı uyarı işlemleri.',
  usage: '.warn <ekle|listele|temizle> <ID> [sebep]',

  async execute(message, args, client) {
    if (!isModerator(message.member)) {
      return message.reply(`${config.emojiFail} Bu komutu kullanmak icin yetkin yok.`);
    }

    const sub = args[0]?.toLowerCase();
    if (!['ekle', 'listele', 'temizle'].includes(sub)) {
      return message.reply(`${config.emojiFail} Alt komut belirtmelisiniz: \`ekle\` · \`listele\` · \`temizle\``);
    }

    const id = args[1]?.replace(/\D/g, '');
    if (!id) return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);

    let user;
    try {
      user = await client.users.fetch(id);
    } catch {
      return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);
    }

    // ── ekle ──────────────────────────────────────────────────────────────
    if (sub === 'ekle') {
      let member;
      try {
        member = await message.guild.members.fetch(id);
      } catch {
        return message.reply(`${config.emojiFail} Gecersiz kullanici ID'si.`);
      }

      const reason = args.slice(2).join(' ') || 'Sebep belirtilmedi';
      await addWarning(member, reason, client, message.guild);
      const warnings = getWarnings(id);

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xFEE75C)
            .setAuthor({ name: `${user.tag} uyarıldı`, iconURL: user.displayAvatarURL() })
            .setThumbnail(user.displayAvatarURL({ size: 128 }))
            .addFields(
              { name: '👤 Kullanıcı', value: `<@${user.id}> \`${user.id}\``, inline: false },
              { name: '🛡️ Moderatör', value: `<@${message.author.id}>`, inline: true },
              { name: '⚠️ Toplam Uyarı', value: `${warnings.length}`, inline: true },
              { name: '📋 Sebep', value: reason, inline: false },
            )
            .setFooter({ text: '⚠️ UYARI' })
            .setTimestamp(),
        ],
      });
    }

    // ── listele ───────────────────────────────────────────────────────────
    if (sub === 'listele') {
      const warnings = getWarnings(id);
      if (warnings.length === 0) {
        return message.reply(`${config.emojiSuccess} **${user.tag}** adlı kullanıcının hiç uyarısı yok.`);
      }

      const list = warnings
        .map((w, i) => `\`${i + 1}.\` ${w.reason} · <t:${Math.floor(w.timestamp / 1000)}:R>`)
        .join('\n');

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xFEE75C)
            .setAuthor({ name: `${user.tag} — ${warnings.length} Uyarı`, iconURL: user.displayAvatarURL() })
            .setDescription(list.slice(0, 4000))
            .setTimestamp(),
        ],
      });
    }

    // ── temizle ───────────────────────────────────────────────────────────
    if (sub === 'temizle') {
      clearWarnings(id);

      await message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x57F287)
            .setAuthor({ name: `${user.tag} uyarıları temizlendi`, iconURL: user.displayAvatarURL() })
            .setDescription(`<@${user.id}> adlı kullanıcının tüm uyarıları silindi.`)
            .setTimestamp(),
        ],
      });

      await sendLog(client, {
        type: 'info',
        title: '🗑️ Uyarılar Temizlendi',
        description: `**Kullanıcı:** ${user.tag} \`${id}\`\n**Moderatör:** ${message.author.tag}`,
        guild: message.guild,
      });
    }
  },
};
