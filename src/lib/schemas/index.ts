import { z } from 'zod'

// Request validation schemas
export const CreateUrlRequestSchema = z.object({
  url: z.string().url(),
  userNote: z.string().optional(),
})

export const CreateImageRequestSchema = z.object({
  image: z.array(z.instanceof(File)),
  context: z.string().optional(),
})

export const SearchRequestSchema = z.object({
  q: z.string().min(1, 'Search query is required'),
  type: z.enum(['image', 'webpage', 'youtube', 'all']).default('all'),
  limit: z.number().min(1).max(100).default(20),
})

export const RetryRequestSchema = z.object({
  id: z.string().min(1, 'Content ID is required'),
})