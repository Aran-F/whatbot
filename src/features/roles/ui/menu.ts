import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  StringSelectMenuBuilder,
} from "discord.js";
import { pageSlice, state, totalPages } from "../store/state";

export function buildPagedRolesMessage(
  page: number,
  memberRoleIds?: Set<string>
) {
  const tp = totalPages();
  const pageRoles = pageSlice(page);

  const options = pageRoles.map((r) => ({
    label: r.label,
    value: r.key,
    description: r.description?.slice(0, 100),
    emoji: r.emoji,
    // preselect if member already has the role
    default: memberRoleIds
      ? memberRoleIds.has(state.mapping.get(r.key)!)
      : false,
  }));

  const menu = new StringSelectMenuBuilder()
    .setCustomId(`dynamic_roles_select:${page}`)
    .setPlaceholder(`Roles page ${page + 1}/${tp}`)
    .setMinValues(0)
    .setMaxValues(options.length)
    .addOptions(options);

  const menuRow = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    menu
  );

  const prevBtn = new ButtonBuilder()
    .setCustomId(`dynamic_roles_page:${page - 1}`)
    .setLabel("Prev")
    .setStyle(ButtonStyle.Secondary)
    .setDisabled(page <= 0);

  const nextBtn = new ButtonBuilder()
    .setCustomId(`dynamic_role_page:${page + 1}`)
    .setLabel("Next")
    .setStyle(ButtonStyle.Secondary)
    .setDisabled(page >= tp - 1);

  const navRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    prevBtn,
    nextBtn
  );

  const embed = new EmbedBuilder()
    .setTitle("Choose your roles")
    .setDescription(
      `This list updates automatically from the W.A.W. role API.\n` +
        `Page **${page + 1} / ${tp}**`
    )
    .setFooter({ text: `Synced: ${new Date().toLocaleString()}` });

  return { embed, components: [menuRow, navRow] };
}
