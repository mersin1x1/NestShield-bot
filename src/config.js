module.exports = {
  // ─── Bot Genel Ayarlar ────────────────────────────────────────────────────
  prefix: '.',
  embedColor: 0x5865F2,
  errorColor: 0xED4245,
  successColor: 0x57F287,
  warnColor: 0xFEE75C,

  // ─── Özel Emojiler ────────────────────────────────────────────────────────
  emojiSuccess: '<a:mersinemoji1:1524523039923114147>',  // olumlu / bilgilendirme
  emojiFail:    '<:mersinno1:1524523191312318554>',      // olumsuz / hata

  // ─── Log Kanalı ──────────────────────────────────────────────────────────
  get logChannelId() { return process.env.LOG_CHANNEL_ID || ''; },

  // ─── Yetkili Roller ───────────────────────────────────────────────────────
  // Birden fazla rol: .env'de virgülle ayır → MOD_ROLE_IDS=ID1,ID2,ID3
  get modRoleIds() {
    const raw = process.env.MOD_ROLE_IDS || process.env.MOD_ROLE_ID || '';
    return raw.split(',').map(s => s.trim()).filter(Boolean);
  },

  // ─── Anti-Spam Ayarları ──────────────────────────────────────────────────
  antiSpam: {
    enabled: true,
    maxMessages: 5,
    timeWindow: 4000,
    action: 'mute',            // 'warn' | 'mute' | 'kick' | 'ban'
    muteDuration: 5 * 60 * 1000,
    ignoredChannels: [],
    ignoredRoles: [],
  },

  // ─── Anti-Raid Ayarları ──────────────────────────────────────────────────
  antiRaid: {
    enabled: true,
    joinThreshold: 10,
    joinWindow: 10000,
    action: 'kick',            // 'kick' | 'ban'
    autoDisableAfter: 5 * 60 * 1000,
  },

  // ─── Auto-Mod Ayarları ───────────────────────────────────────────────────
  autoMod: {
    enabled: true,
    filterInvites: true,
    filterLinks: false,
    allowedDomains: ['youtube.com', 'twitch.tv', 'twitter.com', 'x.com', 'github.com'],
    filterProfanity: true,
    bannedWords: ['küfür1', 'küfür2', 'badword1', 'badword2'],
    filterCaps: true,
    capsThreshold: 0.70,
    minCapsLength: 8,
    filterEmojiSpam: true,
    maxEmojis: 10,
    action: 'warn',            // 'delete' | 'warn' | 'mute'
    ignoredChannels: [],
    ignoredRoles: [],
  },

  // ─── Uyarı Sistemi ────────────────────────────────────────────────────────
  warnings: {
    muteAt: 3,
    muteDuration: 10 * 60 * 1000,
    kickAt: 5,
    banAt: 7,
  },
};
