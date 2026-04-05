import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    const prestasiQuery =
      ctx.profile.role === "koor"
        ? adminDb().collection("prestasi").where("division", "==", ctx.profile.division || "")
        : adminDb().collection("prestasi");
    const prestasiSnap = await prestasiQuery.get();
    const items = prestasiSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    if (ctx.profile.role === "koor") {
      const usersSnap = await adminDb().collection("users").where("division", "==", ctx.profile.division || "").get();
      const users = usersSnap.docs.map((d) => ({ uid: d.id, ...d.data() }));
      return NextResponse.json({ items, users });
    }

    return NextResponse.json({ items, users: [] });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const body = (await req.json()) as {
      title: string;
      description: string;
      type: "individual" | "tim";
      members: string[];
      date: string;
      attachment?: string;
    };

    const payload = {
      title: String(body.title || "").trim(),
      description: String(body.description || "").trim(),
      type: body.type === "tim" ? "tim" : "individual",
      members: Array.isArray(body.members) ? body.members : [],
      division: ctx.profile.division || "",
      date: String(body.date || ""),
      attachment: String(body.attachment || ""),
      createdAt: new Date().toISOString(),
    };
    const ref = await adminDb().collection("prestasi").add(payload);
    return NextResponse.json({ ok: true, id: ref.id });
  } catch (error) {
    return toJsonError(error);
  }
}
