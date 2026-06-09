# Resume Validation Design

## Goal

Prevent AI-generated resume hallucinations before resumes are used for applications.

## Inputs

1. Original Resume Text
2. Generated Resume Text

## Checks

### Skills Validation

Detect:

* Added skills
* Added technologies
* Added methodologies

### Certification Validation

Detect:

* Added certifications
* Added security clearances
* Added training

### Employer Validation

Detect:

* New employers
* Modified employers

### Education Validation

Detect:

* New degrees
* Modified degrees

### Metrics Validation

Detect:

* New percentages
* New dollar values
* New employee counts
* New project counts

### Risk Score

LOW
MEDIUM
HIGH

### Confidence Score

0-100

## Output

JSON report

{
"riskLevel": "LOW",
"confidenceScore": 92,
"addedSkills": [],
"addedCertifications": [],
"addedEmployers": [],
"addedMetrics": []
}

## Future Integration

resume-tailor.js
↓
resume-validator.js
↓
validation-report.json
↓
Human Review

