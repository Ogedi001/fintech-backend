import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  JWT_SECRET: z.string().min(8).default('fx_secret_key'),
  JWT_EXPIRES_IN: z.string().default('1d'),
  DATABASE_URL: z.string().optional(),
  REDIS_URL: z.string().url().default('redis://127.0.0.1:6379'),
  DB_SSL: z
    .enum(['true', 'false'])
    .optional()
    .default('false'),
});

export const validateEnv = (config: Record<string, unknown>) => {
  const parsed = envSchema.safeParse(config);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  return parsed.data;
};
