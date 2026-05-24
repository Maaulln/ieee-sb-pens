import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { getCloudinaryConfig } from "@/lib/server/cloudinary";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";

export const runtime = "nodejs";

function signUpload(params: Record<string, string>, apiSecret: string): string {
  const data = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(`${data}${apiSecret}`).digest("hex");
}

export async function POST(req: Request) {
  const config = getCloudinaryConfig();
  if (!config) {
    return NextResponse.json({ error: "Cloudinary belum dikonfigurasi di server." }, { status: 500 });
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const uid = String(form.get("uid") || "").trim();

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
  }
  if (!uid) {
    return NextResponse.json({ error: "UID tidak valid." }, { status: 400 });
  }
  if (user.id !== uid) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File harus berupa gambar." }, { status: 400 });
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "Ukuran maksimal 5MB." }, { status: 400 });
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const folder = `ieee-sb-pens/profiles/${uid}`;
  const publicId = `${uid}-${Date.now()}`;
  const paramsToSign = { folder, public_id: publicId, timestamp };
  const signature = signUpload(paramsToSign, config.apiSecret);

  const cloudinaryForm = new FormData();
  cloudinaryForm.append("file", file, file.name);
  cloudinaryForm.append("api_key", config.apiKey);
  cloudinaryForm.append("timestamp", timestamp);
  cloudinaryForm.append("folder", folder);
  cloudinaryForm.append("public_id", publicId);
  cloudinaryForm.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`, {
    method: "POST",
    body: cloudinaryForm,
  });

  if (!res.ok) {
    const detail = await res.text();
    return NextResponse.json({ error: "Upload Cloudinary gagal.", detail }, { status: 502 });
  }

  const json = (await res.json()) as { secure_url?: string };
  if (!json.secure_url) {
    return NextResponse.json({ error: "URL Cloudinary tidak ditemukan." }, { status: 502 });
  }

  return NextResponse.json({ secureUrl: json.secure_url });
}
