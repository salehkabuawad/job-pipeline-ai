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

## Skill Categories

### Technologies

Examples:

* SQL
* Oracle
* PeopleSoft
* ServiceNow
* Tableau
* SharePoint

### Development Frameworks

Examples:

* React
* Angular
* Node.js
* .NET Core

### Cloud & Infrastructure

Examples:

* Oracle Cloud
* Cisco
* SQL Server

## Validation Logic

1. Extract skills from source resume.
2. Extract skills from generated resume.
3. Normalize values.
4. Compare source vs generated.
5. Report additions not found in source.

Output:

{
"addedSkills": [],
"riskLevel": "LOW"
}

