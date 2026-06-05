import { z } from "zod";

export const portfolioItemSchema = z.object({
  id: z.string().min(1).max(200),
  title: z.string().max(500),
  icon: z.string().max(100),
  institutionIcon: z.string().max(200).optional(),
  description: z.string().max(10000),
  shortDescription: z.string().max(2000),
  image: z.string().max(2000),
  institution: z.string().max(500),
  role: z.string().max(200),
  type: z.string().max(200),
  tags: z.array(z.string().max(100)).max(50),
  learnMoreUrl: z.string().max(2000),
  openUrl: z.string().max(2000),
  sortOrder: z.number().int().min(0).optional()
});

export const reorderSchema = z.array(
  z.object({
    id: z.string().min(1),
    sortOrder: z.number().int().min(0)
  })
);

export type PortfolioItemInput = z.infer<typeof portfolioItemSchema>;
