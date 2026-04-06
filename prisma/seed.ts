import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=800&q=80`;

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  const catElectronics = await prisma.category.create({
    data: { slug: "electronics", name: "Electronics" },
  });
  const catApparel = await prisma.category.create({
    data: { slug: "apparel", name: "Apparel" },
  });

  const products = [
    {
      slug: "pulse-noise-headphones",
      name: "Pulse Noise Headphones",
      description:
        "Wireless over-ear headphones with hybrid ANC, 32h battery, and USB-C fast charge. Tuned for clarity across genres.",
      priceCents: 24900,
      compareAtCents: 29900,
      sku: "EL-HP-001",
      stock: 120,
      imageUrl: unsplash("1505740420920-5e560c06d30e"),
      brand: "Northline Audio",
      color: "Black",
      material: "Aluminum",
      featured: true,
      categoryId: catElectronics.id,
    },
    {
      slug: "vertex-smartwatch",
      name: "Vertex Smartwatch",
      description:
        "AMOLED display, SpO2, sleep stages, and 5ATM water resistance. Pairs with iOS and Android.",
      priceCents: 18900,
      compareAtCents: null,
      sku: "EL-SW-002",
      stock: 85,
      imageUrl: unsplash("1523275335684-37898b6baf30"),
      brand: "Vertex",
      color: "Silver",
      material: "Titanium",
      featured: true,
      categoryId: catElectronics.id,
    },
    {
      slug: "lumen-portable-speaker",
      name: "Lumen Portable Speaker",
      description:
        "360° sound, IP67 rating, and stereo pairing. Up to 14 hours playback.",
      priceCents: 7900,
      compareAtCents: 9900,
      sku: "EL-SP-003",
      stock: 200,
      imageUrl: unsplash("1608043152269-423db2dabb0e"),
      brand: "Lumen",
      color: "Blue",
      material: "Silicone",
      featured: true,
      categoryId: catElectronics.id,
    },
    {
      slug: "rail-mechanical-keyboard",
      name: "Rail Mechanical Keyboard",
      description:
        "Hot-swap switches, gasket mount, and double-shot PBT keycaps. Tactile switches pre-installed.",
      priceCents: 15900,
      compareAtCents: null,
      sku: "EL-KB-004",
      stock: 45,
      imageUrl: unsplash("1587829741301-dc798b83add3"),
      brand: "Rail",
      color: "Graphite",
      material: "PBT",
      featured: true,
      categoryId: catElectronics.id,
    },
    {
      slug: "drift-running-jacket",
      name: "Drift Running Jacket",
      description:
        "Wind-resistant shell with breathable panels. Packable hood and reflective details.",
      priceCents: 9800,
      compareAtCents: 12800,
      sku: "AP-JK-101",
      stock: 60,
      imageUrl: unsplash("1551028719-00167b16eac5"),
      brand: "Drift",
      color: "Olive",
      material: "Nylon",
      featured: false,
      categoryId: catApparel.id,
    },
    {
      slug: "loom-merino-tee",
      name: "Loom Merino Tee",
      description:
        "Ultra-fine merino wool blend. Temperature regulating and odor resistant.",
      priceCents: 5800,
      compareAtCents: null,
      sku: "AP-TS-102",
      stock: 140,
      imageUrl: unsplash("1521572163474-6864f9cf17ab"),
      brand: "Loom",
      color: "Heather",
      material: "Merino",
      featured: false,
      categoryId: catApparel.id,
    },
    {
      slug: "atlas-daypack",
      name: "Atlas Daypack 22L",
      description:
        "Laptop sleeve, luggage pass-through, and recycled ripstop body.",
      priceCents: 11200,
      compareAtCents: null,
      sku: "AP-BP-103",
      stock: 75,
      imageUrl: unsplash("1553062407-98eeb64c6a62"),
      brand: "Atlas",
      color: "Black",
      material: "Ripstop",
      featured: false,
      categoryId: catApparel.id,
    },
    {
      slug: "signal-usb-c-hub",
      name: "Signal USB-C Hub",
      description:
        "HDMI 4K60, SD/microSD, two USB-A, and 100W power pass-through.",
      priceCents: 6900,
      compareAtCents: 7900,
      sku: "EL-HB-005",
      stock: 300,
      imageUrl: unsplash("1625842268584-8f3296236271"),
      brand: "Signal",
      color: "Space Gray",
      material: "Aluminum",
      featured: false,
      categoryId: catElectronics.id,
    },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }

  const headphone = await prisma.product.findUniqueOrThrow({
    where: { slug: "pulse-noise-headphones" },
  });

  await prisma.review.createMany({
    data: [
      {
        productId: headphone.id,
        authorName: "Jordan K.",
        authorEmail: "jordan@example.com",
        rating: 5,
        title: "Best ANC under $300",
        body: "Comfortable for long flights and the sound stage is surprisingly wide.",
        status: "APPROVED",
      },
      {
        productId: headphone.id,
        authorName: "Sam T.",
        authorEmail: "sam@example.com",
        rating: 4,
        title: "Solid, minor app quirks",
        body: "Great hardware; companion app could use a dark mode.",
        status: "APPROVED",
      },
      {
        productId: headphone.id,
        authorName: "Pending User",
        authorEmail: "pending@example.com",
        rating: 3,
        title: "Waiting moderation",
        body: "This review should appear only after admin approval.",
        status: "PENDING",
      },
    ],
  });

  console.log("Seed complete:", products.length, "products");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
