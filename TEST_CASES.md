# Test Cases

## Status
Draft examples for planning. Convert agreed algorithms into concrete expected results before implementation.

| Area | Example | Expected behavior |
|---|---|---|
| Valid input | A short list of ordinary numeric values | Accept and calculate the selected statistic |
| Empty input | No values supplied | Explain that data is required; do not report a misleading result |
| Invalid input | Text where a number is required | Identify the invalid value and request correction |
| Single value | One numeric value | Follow the documented rule for the selected statistic |
| Repeated values | Several equal values | Handle consistently with the selected definition |
| Decimal values | Values with fractional parts | Preserve appropriate precision and explain rounding |
| Missing value | A blank item in otherwise valid data | Follow the documented missing-data policy |

For each implemented statistic, add a hand-calculated example, boundary cases, and the exact expected output. No tests have been run because no application code exists yet.