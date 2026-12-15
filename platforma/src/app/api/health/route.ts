import { getRepo } from '@/lib/data';
export const dynamic = 'force-dynamic';
export async function GET() {
  try { const r = await getRepo(); await r.getSettings(); return Response.json({ ok: true, data: r.kind }); }
  catch { return Response.json({ ok: false }, { status: 503 }); }
}
