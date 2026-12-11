import { z } from 'zod';
export const productInput = z.object({
  id: z.string().uuid().optional(), slot: z.number().int().positive(),
  name: z.string().trim().min(1).max(160), category: z.enum(['Clothes','Watches','Perfumes','Jewelry']),
  subcategory: z.string().trim().max(100).default(''), price: z.number().int().nonnegative().max(2000000000),
  stock: z.number().int().nonnegative().max(1000000), unit_cost: z.number().int().nonnegative().max(2000000000).nullable(),
  image: z.string().max(2000).nullable(), description: z.string().trim().max(2000).default(''),
});
export type ProductInput = z.infer<typeof productInput>;
