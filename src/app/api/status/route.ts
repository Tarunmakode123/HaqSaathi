import { NextRequest, NextResponse } from "next/server";
import { findApplicationById, listApplications } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const appId = req.nextUrl.searchParams.get("id");
  if (!appId) {
    const all = await listApplications();
    return NextResponse.json({ applications: all });
  }

  const record = await findApplicationById(appId);
  if (!record) {
    return NextResponse.json(
      {
        error: "Application ID not found",
        hint: "Try sample IDs: HS-1042, HS-2088, HS-3190",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ application: record });
}
