require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { logger } = require('./modules/logger');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

// Prefix komutlarını yükle
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if (command.name && command.execute) {
    // Aliases desteği
    const names = [command.name, ...(command.aliases || [])];
    names.forEach(n => client.commands.set(n, command));
    logger.info(`Komut yüklendi: ${command.name}${command.aliases ? ' (aliases: ' + command.aliases.join(', ') + ')' : ''}`);
  }
}

// Event handler'larını yükle
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'));

for (const file of eventFiles) {
  const event = require(path.join(eventsPath, file));
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
  logger.info(`Event yüklendi: ${event.name}`);
}

// Hata yakalama
process.on('unhandledRejection', (error) => {
  logger.error(`Yakalanmamış Promise Reddi: ${error.message}`);
  console.error(error);
});

process.on('uncaughtException', (error) => {
  logger.error(`Yakalanmamış Hata: ${error.message}`);
  console.error(error);
});

client.login(process.env.BOT_TOKEN);
