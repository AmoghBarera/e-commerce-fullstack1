import { z } from "zod";

export const sortKeySchema = z.enum([
  "newest",
  "price_asc",
  "price_desc",
  "name",
]);

export const productListQuerySchema = z.object({
  q: z.string().max(200).optional(),
  category: z.string().max(80).optional(),
  minPrice: z.coerce.number().min(0).max(1_000_000).optional(),
  maxPrice: z.coerce.number().min(0).max(1_000_000).optional(),
  brand: z.string().max(80).optional(),
  color: z.string().max(80).optional(),
  material: z.string().max(80).optional(),
  sort: sortKeySchema.optional(),
  page: z.coerce.number().int().min(1).max(10_000).optional(),
  pageSize: z.coerce.number().int().min(1).max(48).optional(),
});

export const reviewCreateSchema = z.object({
  productId: z.string().cuid(),
  authorName: z.string().min(1).max(120),
  authorEmail: z.string().email().max(254),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().min(1).max(200),
  body: z.string().min(1).max(5000),
});

export const checkoutItemSchema = z.object({
  productId: z.string().cuid(),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const checkoutBodySchema = z.object({
  items: z.array(checkoutItemSchema).min(1).max(50),
  customerEmail: z.string().email().max(254),
});

export const adminLoginSchema = z.object({
  password: z.string().min(1).max(200),
});

export const reviewModerationSchema = z.object({
  reviewId: z.string().cuid(),
  status: z.enum(["APPROVED", "REJECTED"]),
});
