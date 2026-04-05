import { NextRequest } from "next/server";
import { adminAuth, adminDb } from "@/lib/server/firebaseAdmin";

type Role = "anggota" | "koor";

export type RequestContext = {
  uid: string;
  profile: {
    uid: string;
    name: string;
    email: string;
    nrp: string;
    role: Role;
    division: string;
    photoURL?: string;
    createdAt: string;
  };
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function getRequestContext(req: NextRequest): Promise<RequestContext> {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    throw new ApiError("Unauthorized", 401);
  }

  const decoded = await adminAuth().verifyIdToken(token);
  const userSnap = await adminDb().collection("users").doc(decoded.uid).get();
  if (!userSnap.exists) {
    throw new ApiError("Profil pengguna tidak ditemukan.", 404);
  }

  const data = userSnap.data() as RequestContext["profile"];
  return {
    uid: decoded.uid,
    profile: {
      ...data,
    },
  };
}

export function assertKoor(ctx: RequestContext) {
  if (ctx.profile.role !== "koor") {
    throw new ApiError("Forbidden", 403);
  }
}

export function assertKoorDivision(ctx: RequestContext, division: string) {
  assertKoor(ctx);
  if (ctx.profile.division !== division) {
    throw new ApiError("Tidak boleh akses data divisi lain.", 403);
  }
}

export function assertWebDevKoor(ctx: RequestContext) {
  assertKoor(ctx);
  if ((ctx.profile.division || "").toLowerCase() !== "web developer") {
    throw new ApiError("Fitur ini hanya untuk koordinator divisi Web Developer.", 403);
  }
}

export function assertWebDevDivision(ctx: RequestContext) {
  if ((ctx.profile.division || "").toLowerCase() !== "web developer") {
    throw new ApiError("Fitur ini hanya untuk divisi Web Developer.", 403);
  }
}

export function toJsonError(error: unknown) {
  if (error instanceof ApiError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof Error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ error: "Terjadi kesalahan." }, { status: 500 });
}
