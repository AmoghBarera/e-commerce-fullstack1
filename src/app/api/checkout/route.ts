import type Stripe from "stripe";
import { NextResponse } from "next/server";
import { getAppUrl } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { checkoutBodySchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      {
        error:
          "Payments are not configured. Set STRIPE_SECRET_KEY in your environment.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = checkoutBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { items, customerEmail } = parsed.data;
  const productIds = [...new Set(items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  for (const id of productIds) {
    if (!byId.has(id)) {
      return NextResponse.json(
        { error: `Unknown product: ${id}` },
        { status: 400 }
      );
    }
  }

  for (const line of items) {
    const p = byId.get(line.productId)!;
    if (p.stock < line.quantity) {
      return NextResponse.json(
        { error: `Insufficient stock for ${p.name}` },
        { status: 409 }
      );
    }
  }

  let totalCents = 0;
  const lineInputs: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

  for (const line of items) {
    const p = byId.get(line.productId)!;
    const subtotal = p.priceCents * line.quantity;
    totalCents += subtotal;
    const price_data: NonNullable<
      Stripe.Checkout.SessionCreateParams.LineItem["price_data"]
    > = {
      currency: "usd",
      unit_amount: p.priceCents,
      product_data: {
        name: p.name,
        images: p.imageUrl ? [p.imageUrl] : undefined,
        metadata: { productId: p.id, sku: p.sku },
      },
    };
    lineInputs.push({ price_data, quantity: line.quantity });
  }

  const base = getAppUrl();
  const stripe = getStripe();

  const order = await prisma.order.create({
    data: {
      customerEmail: customerEmail.trim().toLowerCase(),
      status: "PENDING_PAYMENT",
      totalCents,
      items: {
        create: items.map((line) => {
          const p = byId.get(line.productId)!;
          return {
            productId: p.id,
            quantity: line.quantity,
            priceCentsSnap: p.priceCents,
          };
        }),
      },
    },
  });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: customerEmail.trim().toLowerCase(),
    line_items: lineInputs,
    success_url: `${base}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/cart?cancelled=1`,
    metadata: { orderId: order.id },
    payment_intent_data: {
      metadata: { orderId: order.id },
    },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: session.id },
  });

  return NextResponse.json({ url: session.url });
}
