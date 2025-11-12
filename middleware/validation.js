const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      const messages = error.details.map((d) => d.message).join(", ");
      return res.status(400).json({ error: messages });
    }
    req.validatedData = value;
    next();
  };
};

module.exports = { validate };
