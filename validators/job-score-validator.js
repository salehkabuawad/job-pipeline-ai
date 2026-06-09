function validateClaudeResponse(data) {
  const errors = [];

  if (typeof data.score !== "number") {
    errors.push("score must be a number");
  }

  if (data.score < 0 || data.score > 100) {
    errors.push("score must be between 0 and 100");
  }

  if (typeof data.include !== "boolean") {
    errors.push("include must be boolean");
  }

  if (!data.title) {
    errors.push("missing title");
  }

  if (!data.company) {
    errors.push("missing company");
  }

  if (!Array.isArray(data.topMatches)) {
    errors.push("topMatches must be array");
  }

  if (!Array.isArray(data.gaps)) {
    errors.push("gaps must be array");
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateClaudeResponse
};

