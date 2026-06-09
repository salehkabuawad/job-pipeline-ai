# Skills Validation Architecture

## Goal

Detect skills and technologies that appear in the tailored resume but do not appear in the source resume.

## Examples

Valid:

* SQL
* Oracle
* PeopleSoft
* ServiceNow
* Tableau
* SharePoint

Potential Hallucinations:

* Snowflake
* Databricks
* Power BI
* Kubernetes
* AWS
* Azure

if not present in source resume.

## Validation Output

{
"addedSkills": [],
"addedTools": [],
"riskLevel": "LOW"
}

## Future Expansion

* Metrics validation
* ATS keyword analysis
* Confidence scoring
* Resume approval workflow

