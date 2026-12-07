/**
 * Zod validation middleware.
 * Usage: validate(schema, 'body') | validate(schema, 'query') | validate(schema, 'params')
 * On failure returns 400 with structured error details.
 */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      // Support schemas wrapped as { body, query, params } or bare Zod objects.
      const targetSchema = schema.shape?.[source] ?? schema;
      const result = targetSchema.safeParse(req[source]);
      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: result.error.flatten().fieldErrors,
        });
      }
      req[source] = result.data;
      next();
    } catch (error) {
      console.error('[validate] Error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Validation error',
      });
    }
  };
}
