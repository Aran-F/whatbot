export type ApiRole = {
  key: string;
  label: string;
  colour?: string;
  emoji?: string;
  description?: string;
  autoCreate?: boolean;
  sort?: number;
};

export type RoleSnapshot = {
  mapping: Map<string, string>; // key is roleId
  roles: ApiRole[];
  hash: string;
  currentPage: number;
  pageSize: number;
};

export const state: RoleSnapshot = {
  mapping: new Map(),
  roles: [],
  hash: "",
  currentPage: 0,
  pageSize: 25, // max options Discord allows
};

export function computeHash(roles: ApiRole[]) {
  return JSON.stringify(
    roles.map((r) => ({
      key: r.key,
      label: r.label,
      colour: r.colour,
      emoji: r.emoji,
      description: r.description,
      sort: r.sort,
    }))
  );
}

export function totalPages() {
  return Math.max(1, Math.ceil(state.roles.length / state.pageSize));
}

export function clampPage(p: number) {
  const tp = totalPages();
  if (p < 0) return 0;
  if (p >= tp) return tp - 1;
  return p;
}

export function pageSlice(p: number) {
  const start = p * state.pageSize;
  return state.roles.slice(start, start + state.pageSize);
}
