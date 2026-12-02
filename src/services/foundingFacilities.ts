import { supabase } from "@/integrations/supabase/client";
import {
  FOUNDING_CAP,
  sortFoundingWall,
  type FoundingWallData,
  type FoundingWallEntry,
} from "@/lib/founding";

/**
 * Founding 10 data access (migration 20261206_founding_facilities.sql).
 *
 * All reads/writes go through SECURITY DEFINER RPCs — the
 * founding_facilities table is never read directly from the client.
 * get_founding_wall() is the only public surface and exposes just the
 * display name, wall sequence and month signed for facilities that
 * signed AND consented to be named.
 */

export interface FoundingFacilityRow {
  institution_id: string;
  institution_name: string;
  sequence: number;
  display_name: string;
  public_consent: boolean;
  signed_at: string;
}

export interface InstitutionFounding {
  sequence: number;
  display_name: string;
  signed_at: string;
}

/**
 * The public wall + counter. Returns null on any error: callers must
 * show the counter as unavailable rather than a guessed figure — the
 * programme's honesty rule is that the number is real or absent.
 */
export async function fetchFoundingWall(): Promise<FoundingWallData | null> {
  try {
    const { data, error } = await (supabase.rpc as any)("get_founding_wall");
    if (error || !data) return null;
    const wall = sortFoundingWall(
      (Array.isArray(data.wall) ? data.wall : []) as FoundingWallEntry[]
    );
    const claimed = Number(data.claimed);
    if (!Number.isFinite(claimed)) return null;
    return {
      cap: Number(data.cap) || FOUNDING_CAP,
      claimed,
      wall,
    };
  } catch {
    return null;
  }
}

/** Superadmin-only programme list (includes non-consented rows). */
export async function listFoundingFacilities(): Promise<FoundingFacilityRow[]> {
  const { data, error } = await (supabase.rpc as any)("list_founding_facilities");
  if (error) throw error;
  return (data as FoundingFacilityRow[]) || [];
}

/**
 * Superadmin-only: record that an institution has SIGNED. Assigns the
 * lowest free wall sequence, refuses past the cap of 10, and sets the
 * Commercial Terms founding-cohort flag in the same transaction.
 */
export async function markFoundingFacility(
  institutionId: string,
  displayName: string,
  publicConsent: boolean
): Promise<void> {
  const { error } = await (supabase.rpc as any)("mark_founding_facility", {
    p_institution_id: institutionId,
    p_display_name: displayName,
    p_public_consent: publicConsent,
  });
  if (error) throw error;
}

/** Superadmin-only: remove an institution's founding record. */
export async function unmarkFoundingFacility(institutionId: string): Promise<void> {
  const { error } = await (supabase.rpc as any)("unmark_founding_facility", {
    p_institution_id: institutionId,
  });
  if (error) throw error;
}

/**
 * The institution's own founding row (for the in-app badge), or null.
 * The RPC returns rows only to the institution's admin/staff or a
 * platform super admin; everyone else gets an empty result.
 */
export async function fetchInstitutionFounding(
  institutionId: string
): Promise<InstitutionFounding | null> {
  try {
    const { data, error } = await (supabase.rpc as any)("get_institution_founding", {
      p_institution_id: institutionId,
    });
    if (error) return null;
    const row = Array.isArray(data) ? data[0] : data;
    return (row as InstitutionFounding) ?? null;
  } catch {
    return null;
  }
}
