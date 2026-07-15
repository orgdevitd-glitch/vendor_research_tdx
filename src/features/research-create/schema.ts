import { z } from 'zod';
import { CreateResearchSchema } from '@shared/schemas/research';
import {
  MAX_ADDITIONAL_CONTEXT,
  MAX_BRANDS,
  MAX_CATEGORIES,
  MAX_COMPETITORS,
  MAX_PRIORITY_SOURCES,
} from '@config/research-limits';
import { normalizeUrl } from '@/lib/url';

export const stepVendorSchema = z.object({
  vendorName: z.string().trim().min(1, 'Укажите название вендора'),
  officialWebsite: z.string().trim(),
  country: z.string().trim().min(1, 'Укажите страну'),
  analysisRegion: z.string().trim().min(1, 'Укажите регион анализа'),
});

export const stepScopeSchema = z.object({
  categories: z
    .array(z.string().trim().min(1))
    .min(1, 'Укажите хотя бы одну категорию')
    .max(MAX_CATEGORIES, `Не более ${MAX_CATEGORIES} категорий`),
  knownBrands: z
    .array(z.string().trim().min(1))
    .max(MAX_BRANDS, `Не более ${MAX_BRANDS} брендов`),
  knownCompetitors: z
    .array(z.string().trim().min(1))
    .max(MAX_COMPETITORS, `Не более ${MAX_COMPETITORS} конкурентов`),
  prioritySources: z
    .array(z.string().trim().min(1))
    .max(MAX_PRIORITY_SOURCES)
    .superRefine((urls, ctx) => {
      urls.forEach((url, index) => {
        try {
          normalizeUrl(url.includes('://') ? url : `https://${url}`);
          const candidate = url.includes('://') ? url : `https://${url}`;
          const parsed = new URL(candidate);
          if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            throw new Error('bad');
          }
        } catch {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Некорректный URL',
            path: [index],
          });
        }
      });
    }),
  researchGoal: z.string(),
  additionalContext: z
    .string()
    .max(MAX_ADDITIONAL_CONTEXT, `Не более ${MAX_ADDITIONAL_CONTEXT} символов`),
});

export const stepInitiatorSchema = z.object({
  initiatorName: z.string().trim().min(1, 'Укажите имя'),
  initiatorEmail: z.string().trim().email('Укажите корректный email'),
  depth: z.literal('standard'),
});

export const researchFormSchema = CreateResearchSchema;

export type ResearchFormValues = {
  vendorName: string;
  officialWebsite: string;
  country: string;
  analysisRegion: string;
  categories: string[];
  knownBrands: string[];
  knownCompetitors: string[];
  prioritySources: string[];
  researchGoal: string;
  additionalContext: string;
  initiatorName: string;
  initiatorEmail: string;
  depth: 'standard';
};
