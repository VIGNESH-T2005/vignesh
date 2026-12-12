import { NextResponse } from "next/server";
import { getGithubStats } from "@/lib/github-stats";

export const revalidate = 3600;

export async function GET() {
  try {
    const stats = await getGithubStats();
    return NextResponse.json(stats);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
