import { z } from 'zod';

export const LoginSchema = z.object({
  accessCode: z
    .string()
    .trim()
    .min(1, 'Введите код доступа')
    .max(256, 'Код доступа слишком длинный'),
});

export type LoginInput = z.infer<typeof LoginSchema>;
