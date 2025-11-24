import { Events } from "discord.js";
import { makeClient } from "./core/client";
import { config } from "./core/config";
import { log } from "./core/logger";

import { syncRoles } from "./features/roles/sync/sync";
import {
  handleRoleMenuInteraction,
  handlePageButtonInteraction,
} from "./features/roles/handler";

const client = makeClient();

/*
  fired once when the bot is connected and ready
*/
client.once(Events.ClientReady, async (c) => {
  log.info(`Logged in as ${c.user.tag}`);

  // fetch guild once and reuse for sync jobs
  const guild = await client.guilds.fetch(config.guildId);

  // initial sync on start
  try {
    await syncRoles(guild);
  } catch (e) {
    log.error("Initial role sync failed", e);
  }

  // periodic polling sync
  setInterval(async () => {
    try {
      await syncRoles(guild);
    } catch (e) {
      log.error("Periodic role sync failed", e);
    }
  }, config.syncMinutes * 60_000);
});

/*
  handles all interactions
*/
client.on(Events.InteractionCreate, async (i) => {
  try {
    // role select menu per page
    // customId format: "dynamic_roles_select:<page>"
    if (
      i.isStringSelectMenu() &&
      i.customId.startsWith("dynamic_roles_select:")
    ) {
      await handleRoleMenuInteraction(i);
      return;
    }

    // paging buttons
    // customId format: "dynamic_roles_page:<page>"
    if (i.isButton() && i.customId.startsWith("dynamic_roles_page:")) {
      await handlePageButtonInteraction(i);
      return;
    }
  } catch (e) {
    log.error("Interaction handler crashed", e);

    // send an ephemeral error on no respond
    if (i.isRepliable()) {
      if (!i.replied && !i.deferred) {
        try {
          await i.reply({
            content: "Something went wrong. Please try again.",
            ephemeral: true,
          });
        } catch {
          // ignore double-reply
        }
      }
    }
  }
});

/*
  process safety nets so the bot doesn't die silently
*/
process.on("unhandledRejection", (reason) => {
  log.error("Unhandled promise rejection", reason);
});

process.on("uncaughtException", (err) => {
  log.error("Uncaught exception", err);
});

// log in
client.login(config.token);
