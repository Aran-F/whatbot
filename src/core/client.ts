import { Client, GatewayIntentBits, Partials } from "discord.js";

export function makeClient() {
  return new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers, // needed for role add/remove
    ],
    partials: [Partials.Channel],
  });
}
