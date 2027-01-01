import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { SKILL_GROUP_COLUMNS, type SkillGroup } from "@/lib/skills";

import { skills as curatedSkills } from "@/lib/site";

function mergeCuratedSkills(rows: SkillGroup[]): SkillGroup[] {
  if (rows.length === 0) {
    return curatedSkills.map((g, i) => ({
      id: `curated-${i}`,
      name: g.group,
      items: [...g.items],
      sort_order: i,
    }));
  }

  // Merge newly added curated skills into matching DB groups (or append new group)
  const groupAliases: Record<string, string[]> = {
    "data, payments & cloud": ["tools & platforms", "data & infrastructure"],
    "ai, mobile & systems": ["concepts"],
  };

  const merged = rows.map((r) => ({ ...r, items: [...(r.items ?? [])] }));

  for (const curated of curatedSkills) {
    const key = curated.group.toLowerCase();
    const aliases = groupAliases[key] ?? [];
    const target = merged.find((r) => {
      const n = r.name.toLowerCase();
      return n === key || aliases.includes(n);
    });
    if (target) {
      const seen = new Set(target.items.map((item) => item.toLowerCase()));
      for (const item of curated.items) {
        if (!seen.has(item.toLowerCase())) {
          target.items.push(item);
          seen.add(item.toLowerCase());
        }
      }
    } else {
      merged.push({
        id: `curated-${merged.length}`,
        name: curated.group,
        items: [...curated.items],
        sort_order: merged.length,
      });
    }
  }
  return merged;
}

export const listSkillGroups = createServerFn({ method: "GET" }).handler(async () => {
  const { createPublicServerClient } = await import("@/lib/projects.server");
  const supabase = createPublicServerClient();
  const { data, error } = await supabase
    .from("skill_groups")
    .select(SKILL_GROUP_COLUMNS)
    .order("sort_order", { ascending: true });
  if (error) throw new Error(error.message);
  return mergeCuratedSkills((data ?? []) as unknown as SkillGroup[]);
});

export const saveSkillGroup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { group: SkillGroup & { id?: string } }) => data)
  .handler(async ({ data, context }) => {
    const { id, ...fields } = data.group;
    const payload = {
      name: fields.name,
      items: fields.items,
      sort_order: fields.sort_order,
    };

    if (id) {
      const { error } = await context.supabase.from("skill_groups").update(payload).eq("id", id);
      if (error) throw new Error(error.message);
      return { id };
    }

    const { data: inserted, error } = await context.supabase
      .from("skill_groups")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: inserted.id };
  });

export const deleteSkillGroup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("skill_groups").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
