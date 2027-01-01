import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { publicClient, isMissingTable } from "@/lib/supabase-public";
import type { TablesUpdate } from "@/integrations/supabase/types";
import {
  MAX_NOTE_BODY,
  MAX_NOTE_NAME,
  MAX_NOTE_TITLE,
  isTint,
  validateNote,
  type AdminNote,
  type Note,
} from "@/lib/notes";

/** `author_email` is deliberately absent. See the same note in paint.functions.ts. */
const PUBLIC_COLUMNS = "id, created_at, author_name, title, body, tint, pinned";

export type NoteBoard = { notes: Note[]; pending: boolean };

export const listNotes = createServerFn({ method: "GET" }).handler(async (): Promise<NoteBoard> => {
  const supabase = publicClient();
  const { data, error } = await supabase
    .from("notes")
    .select(PUBLIC_COLUMNS)
    .eq("hidden", false)
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(300);

  if (error) {
    if (isMissingTable(error)) return { notes: [], pending: true };
    throw new Error(error.message);
  }
  return { notes: (data ?? []) as unknown as Note[], pending: false };
});

export const saveNote = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { name: string; email: string; title: string; body: string; tint: string }) => data,
  )
  .handler(async ({ data }) => {
    const check = validateNote(data);
    if (!check.ok) throw new Error(check.error);

    // The publishable key is enough: row-level security lets anyone add a note,
    // and nothing but a note.
    const { data: row, error } = await publicClient()
      .from("notes")
      .insert({
        author_name: data.name.trim().slice(0, MAX_NOTE_NAME),
        author_email: data.email.trim().toLowerCase().slice(0, 160),
        title: data.title.trim().slice(0, MAX_NOTE_TITLE),
        body: data.body.slice(0, MAX_NOTE_BODY),
        tint: isTint(data.tint) ? data.tint : "butter",
      })
      .select(PUBLIC_COLUMNS)
      .single();

    if (error) {
      if (isMissingTable(error)) {
        throw new Error("The board is not open yet. Please try again another day.");
      }
      throw new Error(error.message);
    }
    return row as unknown as Note;
  });

/* ---- Admin ---------------------------------------------------------------
 *
 * A server function is a public endpoint, whatever page calls it. These run as
 * the signed-in caller, and the database decides whether that caller is an
 * admin (see the guestbook_access_rules migration).
 * ------------------------------------------------------------------------ */

export const listNotesForAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ notes: AdminNote[]; pending: boolean }> => {
    const { data, error } = await context.supabase.rpc("admin_list_notes");
    if (error) {
      if (isMissingTable(error)) return { notes: [], pending: true };
      throw new Error(error.message);
    }
    return { notes: (data ?? []) as unknown as AdminNote[], pending: false };
  });

export const moderateNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { id: string; hidden?: boolean; pinned?: boolean }) => data)
  .handler(async ({ data, context }) => {
    if (!/^[0-9a-f-]{36}$/i.test(data.id)) throw new Error("Unknown note.");
    // Typed against the generated Update shape rather than Record<string,
    // unknown>: postgrest-js rejects an index signature outright, and building
    // the object this way also stops a typo becoming a silent no-op column.
    const patch: TablesUpdate<"notes"> = {};
    if (data.hidden !== undefined) patch.hidden = Boolean(data.hidden);
    if (data.pinned !== undefined) patch.pinned = Boolean(data.pinned);
    if (Object.keys(patch).length === 0) return { ok: true };

    const { error, count } = await context.supabase
      .from("notes")
      .update(patch, { count: "exact" })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    // Row-level security answers a stranger with "0 rows", not with an error.
    if (!count) throw new Error("Nothing changed. Is this account an admin?");
    return { ok: true };
  });

export const deleteNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data, context }) => {
    if (!/^[0-9a-f-]{36}$/i.test(data.id)) throw new Error("Unknown note.");
    const { error, count } = await context.supabase
      .from("notes")
      .delete({ count: "exact" })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    if (!count) throw new Error("Nothing deleted. Is this account an admin?");
    return { ok: true };
  });
