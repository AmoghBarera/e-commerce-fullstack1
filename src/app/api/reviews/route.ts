import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sanitizePlainText } from "@/lib/sanitize";
import { reviewCreateSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = reviewCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const product = await prisma.product.findUnique({
    where: { id: d.productId },
    select: { id: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const review = await prisma.review.create({
    data: {
      productId: d.productId,
      authorName: sanitizePlainText(d.authorName, 120),
      authorEmail: d.authorEmail.trim().toLowerCase().slice(0, 254),
      rating: d.rating,
      title: sanitizePlainText(d.title, 200),
      body: sanitizePlainText(d.body, 5000),
      status: "PENDING",
    },
    select: { id: true, status: true, createdAt: true },
  });

  return NextResponse.json(
    {
      id: review.id,
      status: review.status,
      message:
        "Thanks — your review is pending moderation and will appear after approval.",
    },
    { status: 201 }
  );
}
