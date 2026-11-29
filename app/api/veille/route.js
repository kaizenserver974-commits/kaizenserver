// Petit « réveil » quotidien de la base Supabase (appelé par Vercel Cron, voir vercel.json).
// Le plan gratuit de Supabase met en pause un projet sans activité pendant 7 jours : cette lecture
// légère compte comme une activité et garde la base (comptes, pièces d'or, commandes) en marche.
import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/serveur/supabase.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  // Si CRON_SECRET est défini dans Vercel, seul Vercel Cron peut appeler cette adresse.
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  const sb = supabaseAdmin();
  if (!sb) return NextResponse.json({ ok: false, raison: "Supabase non configuré" }, { status: 503 });
  const { error } = await sb.from("kaizen_commandes").select("id", { head: true, count: "exact" }).limit(1);
  return NextResponse.json({ ok: !error, le: new Date().toISOString(), ...(error ? { erreur: error.message } : {}) }, { status: error ? 500 : 200 });
}
