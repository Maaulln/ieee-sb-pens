import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

type PublicationPayload = {
  title?: string;
  type?: string;
  year?: string;
  href?: string;
  published?: boolean;
};

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const snap = await adminDb().collection("landingPublications").get();
    const rows = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => Number(String((b as { year?: string }).year || "0")) - Number(String((a as { year?: string }).year || "0")));
    return NextResponse.json({ rows });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const body = (await req.json()) as PublicationPayload;

    const payload = {
      title: String(body.title || "").trim(),
      type: String(body.type || "").trim(),
      year: String(body.year || "").trim(),
      href: String(body.href || "").trim() || "#",
      published: body.published !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: ctx.uid,
      createdByName: ctx.profile.name,
      createdByRole: ctx.profile.role,
      updatedBy: ctx.uid,
      updatedByName: ctx.profile.name,
      updatedByRole: ctx.profile.role,
    };

    const ref = await adminDb().collection("landingPublications").add(payload);
    return NextResponse.json({ ok: true, id: ref.id });
  } catch (error) {
    return toJsonError(error);
  }
}
