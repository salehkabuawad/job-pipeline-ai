function validateClaudeResponse(data) {
  const errors = [];

  // Required fields

  if (typeof data.score !== "number") {
    errors.push("score must be a number");
  }

  if (typeof data.score === "number") {
    if (data.score < 0 || data.score > 100) {
      errors.push("score must be between 0 and 100");
    }
  }

  if (typeof data.include !== "boolean") {
    errors.push("include must be boolean");
  }

  if (!data.title || typeof data.title !== "string") {
    errors.push("missing title");
  }

  if (!data.company || typeof data.company !== "string") {
    errors.push("missing company");
  }

  // Array validation

  if (!Array.isArray(data.topMatches)) {
    errors.push("topMatches must be array");
  } else if (data.topMatches.length < 3) {
    errors.push("topMatches must contain at least 3 items");
  }

  if (!Array.isArray(data.gaps)) {
    errors.push("gaps must be array");
  } else if (data.gaps.length < 1) {
    errors.push("gaps must contain at least 1 item");
  }

  // Email quality validation

  if (
    !data.emailSubject ||
    typeof data.emailSubject !== "string" ||
    data.emailSubject.trim().length < 5
  ) {
    errors.push("invalid emailSubject");
  }

  if (
    !data.emailBody ||
    typeof data.emailBody !== "string" ||
    data.emailBody.trim().length < 100
  ) {
    errors.push("invalid emailBody");
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateClaudeResponse
};
