# Validation Report Architecture

## Goal

Persist validator results to disk.

## Input

* Original Resume
* Generated Resume

## Output

output/reports/validation-report.json

Example:

{
"candidate": "Saleh Abuawad",
"job": "Synechron Senior Business Analyst",
"timestamp": "2026-06-08T00:00:00Z",
"riskLevel": "LOW",
"addedCertifications": [],
"addedDegrees": [],
"addedEmployers": []
}

## Future Enhancements

* Skills validation
* Tool validation
* Metrics validation
* Confidence score
* ATS score
* Dashboard integration

