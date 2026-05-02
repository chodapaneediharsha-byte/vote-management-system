/**
 * Middleware factory for Zod schema validation.
 * Validates req.body against the provided Zod schema.
 * @param {import('zod').ZodSchema} schema - The Zod schema to validate against
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message
    }));
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }
  req.body = result.data; // Use the parsed (and potentially transformed) data
  next();
};

module.exports = validate;
