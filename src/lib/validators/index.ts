import z from 'zod';
export const PaginationValidator= z.object({
    page:z.number().min(1).default(1),
    limit:z.number().min(1).max(100).default(10),
})

export type PaginationValidatorType = z.infer<typeof PaginationValidator>;