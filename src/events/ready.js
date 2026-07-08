const { logger } = require('../modules/logger');
const { startAutoBackup } = require('../modules/autoBackup');

module.exports = {
  name: 'ready',
  once: true,

  async execute(client) {
    logger.success(`${client.user.tag} olarak giriş yapıldı!`);
    logger.info(`${client.guilds.cache.size} sunucuda aktif.`);
    logger.info(`Prefix: ${require('../config').prefix}`);

    client.user.setPresence({
      activities: [{ name: `${require('../config').prefix}help | Sunucuyu Koruyor`, type: 4 }],
      status: 'online',
    });

    // Saat başı otomatik yedekleme başlat
    startAutoBackup(client);
  },
};
