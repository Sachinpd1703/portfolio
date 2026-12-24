// src/app/api/portfolio-assets/route.ts
import { NextResponse } from "next/server";
import { getPublicPortfolioAssets } from "@/lib/portfolioAssets";

export const dynamic = "force-dynamic";

export async function GET() {
  const assets = await getPublicPortfolioAssets();
  return NextResponse.json(assets);
}
