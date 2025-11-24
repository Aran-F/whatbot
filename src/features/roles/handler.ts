import { clampPage, state } from "./store/state";
import { buildPagedRolesMessage } from "./ui/menu";
import { log } from "../../core/logger";

// Helper: ALWAYS returns Set<string> | undefined (never Set<unknown>)
function getMemberRoleIds(member: any): Set<string> | undefined {
  if (!member || !("roles" in member)) return undefined;

  return new Set<string>(member.roles.cache.map((r: any) => r.id as string));
}

function extractPage(customId: string): number | null {
  const parts = customId.split(":");
  if (parts.length !== 2) return null;
  const p = Number(parts[1]);
  return Number.isFinite(p) ? p : null;
}

export async function handleRoleMenuInteraction(i: any) {
  const member = i.member;
  if (!member || !("roles" in member)) return;

  const chosen = new Set(i.values);

  for (const [key, roleId] of state.mapping.entries()) {
    const hasRole = member.roles.cache.has(roleId);
    const shouldHave = chosen.has(key);

    if (shouldHave && !hasRole) await member.roles.add(roleId);
    if (!shouldHave && hasRole) await member.roles.remove(roleId);
  }

  await i.reply({ content: "Roles updated!", ephemeral: true });

  // Refresh current page with correct defaults
  const page = extractPage(i.customId) ?? state.currentPage;
  const memberRoleIds = getMemberRoleIds(member);
  const { embed, components } = buildPagedRolesMessage(page, memberRoleIds);

  await i.message.edit({ embeds: [embed], components });

  log.info(`Updated roles for ${member.user?.tag ?? member.id}`);
}

export async function handlePageButtonInteraction(i: any) {
  const targetPage = extractPage(i.customId);
  if (targetPage == null) return;

  const page = clampPage(targetPage);
  state.currentPage = page;

  const memberRoleIds = getMemberRoleIds(i.member);
  const { embed, components } = buildPagedRolesMessage(page, memberRoleIds);

  await i.update({ embeds: [embed], components });
}
