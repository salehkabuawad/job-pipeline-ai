# Validation Improvements Roadmap

## Current State

Branch:
feature/resume-validation

Current Validator:
resume-validator.js

Status:
Prototype complete.

The validator successfully compares the original resume against the generated resume but currently relies on line-based matching, which creates false positives.

Example:

```json
{
  "addedCertifications": [
    "**Certifications**"
  ]
}
```

This is a formatting difference rather than a hallucination.

---

# Goal

Move from line comparison to entity comparison.

The validator should detect genuine resume hallucinations while ignoring formatting changes.

---

# Phase 1 - Entity Extraction

## Certifications

Extract:

* Google Certified AI Professional
* Active Secret Security Clearance

Do NOT extract:

* Section headers
* Formatting markers
* Generic references to certifications

### Success Criteria

```json
{
  "addedCertifications": []
}
```

---

## Degrees

Extract:

* Master of Science
* MSIS
* Bachelor of Science
* PhD

Normalize degree names before comparison.

### Success Criteria

```json
{
  "addedDegrees": []
}
```

---

## Employers

Extract employer names from both resumes.

Examples:

* Lexes Associates Inc.
* New York State ITS
* Department of Defense

Detect:

* Added employers
* Modified employers
* Missing employers

### Success Criteria

```json
{
  "addedEmployers": []
}
```

---

# Phase 2 - Skill Validation

Extract skills from:

* Core Competencies
* Technical Skills
* Experience Sections

Detect:

* Added skills
* Added tools
* Added platforms

Examples:

* JIRA
* Confluence
* Tableau
* Oracle

### Success Criteria

```json
{
  "addedSkills": []
}
```

---

# Phase 3 - Metric Validation

Extract numeric claims.

Examples:

* $10M annual contracts
* $500M vendor portfolio
* 220 regression scripts
* 400 annual test scenarios

Detect:

* New percentages
* New dollar values
* New counts
* New metrics

### Success Criteria

```json
{
  "addedMetrics": []
}
```

---

# Phase 4 - Risk Scoring

Generate overall hallucination risk.

Example:

```json
{
  "riskLevel": "LOW"
}
```

Rules:

LOW

* No new employers
* No new certifications
* No new degrees

MEDIUM

* New tools or skills detected

HIGH

* New employers
* New certifications
* New degrees
* New metrics

---

# Phase 5 - Confidence Scoring

Generate confidence score.

Example:

```json
{
  "confidenceScore": 95
}
```

Scoring Factors:

* Employer accuracy
* Degree accuracy
* Certification accuracy
* Skill accuracy
* Metric accuracy

---

# Future Integration

Resume Pipeline

resume-parser.js
↓
resume-tailor.js
↓
resume-validator.js
↓
validation-report.json
↓
Human Review
↓
DOCX Export
↓
Application Package

---

# Design Principles

1. Prefer false positives over missed hallucinations.
2. Never trust generated content without validation.
3. Validate before DOCX export.
4. Keep validator deterministic.
5. Use AI review only as a secondary validation layer.

