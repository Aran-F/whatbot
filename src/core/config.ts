import { config as dotenvConfig } from "dotenv";
dotenvConfig(); // explicitly load .env

function required(name: string): string {
  const v = process.env[name];
  if (!v || v.trim() === "") {
    // show what WAS loaded to make debugging obvious
    console.error(
      "Loaded env keys:",
      Object.keys(process.env).filter((k) =>
        [
          "DISCORD_TOKEN",
          "GUILD_ID",
          "ROLE_API_URL",
          "ROLE_CHANNEL_ID",
          "ROLE_MESSAGE_ID",
          "SYNC_MINUTES",
          "AUTO_CREATE_ROLES",
        ].includes(k)
      )
    );
    throw new Error(`Missing required env var: ${name}`);
  }
  return v;
}

export const config = {
  token: required("DISCORD_TOKEN"),
  guildId: required("GUILD_ID"),
  roleApiUrl: required("ROLE_API_URL"),
  roleChannelId: required("ROLE_CHANNEL_ID"),
  roleMessageId: process.env.ROLE_MESSAGE_ID || undefined,
  syncMinutes: Number(process.env.SYNC_MINUTES || 5),
  autoCreateRoles: (process.env.AUTO_CREATE_ROLES ?? "true") === "true",
};
