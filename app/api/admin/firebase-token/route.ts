import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";

const ADMIN_ACCESS_COOKIE = "admin_access";
const ADMIN_UID_COOKIE = "admin_uid";
const ADMIN_NEGOCIO_ID_COOKIE = "admin_negocio_id";

export async function GET() {
  const cookieStore = await cookies();
  const hasAdminAccess = cookieStore.get(ADMIN_ACCESS_COOKIE)?.value === "ok";
  const uid = cookieStore.get(ADMIN_UID_COOKIE)?.value ?? "";
  const negocioId = cookieStore.get(ADMIN_NEGOCIO_ID_COOKIE)?.value ?? "";

  if (!hasAdminAccess || !uid || !negocioId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const db = getAdminDb();
  const businessUserSnap = await db.collection("businessUsers").doc(uid).get();

  if (!businessUserSnap.exists) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const businessUserData = businessUserSnap.data() as {
    negocioId?: unknown;
    isActive?: unknown;
  };

  const userNegocioId =
    typeof businessUserData.negocioId === "string"
      ? businessUserData.negocioId.trim()
      : "";

  if (userNegocioId !== negocioId || businessUserData.isActive !== true) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const token = await getAdminAuth().createCustomToken(uid, {
    negocioId,
    role: "owner",
  });

  return NextResponse.json({ token });
}
