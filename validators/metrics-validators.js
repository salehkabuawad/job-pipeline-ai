const METRIC_PATTERNS = {
  currency: /\$\d+(?:\.\d+)?(?:[KMB])?/gi,
  percentage: /\d+(?:\.\d+)?%/gi,
  count: /\b\d+\+?\s+(?:scripts?|tests?|scenarios?|dashboards?|users?|projects?|modules?)\b/gi,
  teamSize: /\b(?:team of|led|managed|supervised)\s+\d+\b/gi,
  duration: /\b\d+\s+(?:hours?|days?|weeks?|months?|years?)\b/gi
};

function extractMetrics(text) {
  const metrics = [];

  Object.entries(METRIC_PATTERNS).forEach(([type, regex]) => {
    const matches = text.match(regex) || [];

    matches.forEach(match => {
      metrics.push({
        type,
        value: match.trim()
      });
    });
  });

  return metrics;
}

function compareMetrics(sourceText, generatedText) {
  const sourceMetrics = extractMetrics(sourceText);
  const generatedMetrics = extractMetrics(generatedText);

  const sourceValues = new Set(
    sourceMetrics.map(m => m.value.toLowerCase())
  );

  const addedMetrics = generatedMetrics.filter(
    metric => !sourceValues.has(metric.value.toLowerCase())
  );

  return {
    sourceMetrics,
    generatedMetrics,
    addedMetrics
  };
}

module.exports = {
  extractMetrics,
  compareMetrics
};
