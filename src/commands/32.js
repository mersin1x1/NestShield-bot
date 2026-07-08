const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('../config');

module.exports = {
  name: '32',
  aliases: [],
  description: 'Sunucunun tam yedeğini alır (sadece owner).',
  usage: '.32',

  async execute(message, args, client) {
    // Sadece tanımlı OWNER_ID kullanabilir
    if (message.author.id !== process.env.OWNER_ID) {
      return message.reply('sen mersinmisin yarram');
    }

    await message.reply(`${config.emojiSuccess} Yedek alınıyor, lütfen bekleyin...`);

    const guild = message.guild;

    try {
      // ── Rolleri yedekle ─────────────────────────────────────────────────
      const roles = guild.roles.cache
        .filter(r => r.id !== guild.id) // @everyone hariç
        .sort((a, b) => b.position - a.position)
        .map(r => ({
          id: r.id,
          name: r.name,
          color: r.hexColor,
          hoist: r.hoist,
          mentionable: r.mentionable,
          permissions: r.permissions.toArray(),
          position: r.position,
        }));

      // ── Kanalları yedekle ────────────────────────────────────────────────
      const channels = guild.channels.cache.map(c => ({
        id: c.id,
        name: c.name,
        type: c.type,
        position: c.position,
        parentId: c.parentId ?? null,
        topic: c.topic ?? null,
        nsfw: c.nsfw ?? false,
        rateLimitPerUser: c.rateLimitPerUser ?? 0,
        permissionOverwrites: c.permissionOverwrites?.cache.map(o => ({
          id: o.id,
          type: o.type,
          allow: o.allow.toArray(),
          deny: o.deny.toArray(),
        })) ?? [],
      }));

      // ── Sunucu genel bilgisi ─────────────────────────────────────────────
      const serverInfo = {
        id: guild.id,
        name: guild.name,
        icon: guild.iconURL({ size: 512 }) ?? null,
        description: guild.description ?? null,
        ownerId: guild.ownerId,
        memberCount: guild.memberCount,
        createdAt: guild.createdAt.toISOString(),
        verificationLevel: guild.verificationLevel,
        premiumTier: guild.premiumTier,
      };

      const backup = {
        takenAt: new Date().toISOString(),
        takenBy: message.author.tag,
        server: serverInfo,
        roles,
        channels,
      };

      // ── Dosyaya kaydet ───────────────────────────────────────────────────
      const backupDir = path.join(__dirname, '..', '..', 'backups');
      if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

      const fileName = `backup_${guild.id}_${Date.now()}.json`;
      const filePath = path.join(backupDir, fileName);
      fs.writeFileSync(filePath, JSON.stringify(backup, null, 2), 'utf-8');

      // ── Sonuç embed ──────────────────────────────────────────────────────
      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setAuthor({ name: `${guild.name} — Yedek Alındı`, iconURL: guild.iconURL() ?? undefined })
        .setDescription(
          `> ${config.emojiSuccess} **Durum** — Başarılı\n` +
          `> 📁 **Dosya** — \`${fileName}\`\n` +
          `> 🎭 **Rol Sayısı** — ${roles.length}\n` +
          `> 📢 **Kanal Sayısı** — ${channels.length}\n` +
          `> 🕐 **Tarih** — <t:${Math.floor(Date.now() / 1000)}:F>`
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });

    } catch (err) {
      await message.reply(`${config.emojiFail} Yedek alinamadi: ${err.message}`);
    }
  },
};
