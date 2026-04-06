import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** Distinct facet values for filters (efficient enough for moderate catalogues; swap to OLAP/search engine at very large scale). */
export async function GET() {
  const products = await prisma.product.findMany({
    select: { brand: true, color: true, material: true },
  });
  const brands = new Set<string>();
  const colors = new Set<string>();
  const materials = new Set<string>();
  for (const p of products) {
    if (p.brand) brands.add(p.brand);
    if (p.color) colors.add(p.color);
    if (p.material) materials.add(p.material);
  }
  return NextResponse.json({
    brands: [...brands].sort(),
    colors: [...colors].sort(),
    materials: [...materials].sort(),
  });
}
