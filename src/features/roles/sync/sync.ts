import { TextChannel } from "discord.js";
import { config } from "../../../core/config";
import { log } from "../../../core/logger";
import { sleep } from "../../../utils/sleep";
import { buildPagedRolesMessage } from "../ui/menu";
import { ApiRole, state, computeHash, clampPage } from "../store/state";

let lastEtag = "";

export async function syncRoles(guild: any) {
  const apiRoles = await fetchApiRoles();
  const hash = computeHash(apiRoles);

  if (hash === state.hash) return; // no changes

  log.info(`Role API changed. Syncing ${apiRoles.length} roles...`);
  state.hash = hash;
  state.roles = apiRoles;
  state.currentPage = clampPage(state.currentPage);

  await ensureGuildRoles(guild, apiRoles);
  await upsertMenuMessage(guild, apiRoles);

  log.info("Role sync complete.");
}

async function fetchApiRoles(): Promise<ApiRole[]> {
  // node-fetch v3 is ESM-only; our NodeNext TS setup is correct. :contentReference[oaicite:1]{index=1}
  const res = await fetch(config.roleApiUrl, {
    headers: {
      "x-what-key": process.env.WHAT_API_KEY || "",
      ...(lastEtag ? { "if-none-match": lastEtag } : {}),
    },
  });

  if (res.status === 304) {
    return state.roles;
  }

  if (!res.ok) throw new Error(`Role API error ${res.status}`);

  const etag = res.headers.get("etag");
  if (etag) lastEtag = etag;

  const roles = (await res.json()) as ApiRole[];
  return roles.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
}

async function ensureGuildRoles(guild: any, apiRoles: ApiRole[]) {
  const guildRoles = guild.roles.cache;
  const mapping = new Map<string, string>();

  for (const ar of apiRoles) {
    let role = guildRoles.find((r: any) => r.name === ar.label);

    const shouldCreate = ar.autoCreate ?? config.autoCreateRoles;
    if (!role && shouldCreate) {
      log.info(`Creating role "${ar.label}"`);
      role = await guild.roles.create({
        name: ar.label,
        colour: ar.colour ?? undefined,
        reason: "Synced from external role API",
      });

      await sleep(250);
    }

    if (role) mapping.set(ar.key, role.id);
  }

  state.mapping = mapping;
}

async function upsertMenuMessage(guild: any, apiRoles: ApiRole[]) {
  const channel = (await guild.channels.fetch(
    config.roleChannelId
  )) as TextChannel;
  const { embed, components } = buildPagedRolesMessage(state.currentPage);

  if (config.roleMessageId) {
    const msg = await channel.messages.fetch(config.roleMessageId);
    await msg.edit({ embeds: [embed], components });
  } else {
    const msg = await channel.send({ embeds: [embed], components });
    log.warn(`ROLE_MESSAGE_ID not set. Created menu message: ${msg.id}`);
  }
}
