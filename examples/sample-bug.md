# Example: bug report

## Discord message

> @here the upload endpoint is timing out for files > 10mb on production. Started today after the infra change. Already 3 customer reports.

## Claude classification

```json
{
  "classification": "bug",
  "title": "Upload endpoint times out for files >10MB in production",
  "description": "The production upload endpoint times out when handling files larger than 10MB. Issue began today, correlating with a recent infrastructure change. Three customer reports received so far.",
  "severity": "critical",
  "components": ["upload", "api", "infra"],
  "suggested_next_step": "Roll back or audit today's infra change; check timeout/body-size limits at the load balancer and app layers.",
  "needs_human_review": false,
  "confidence": 0.95
}
```

## ClickUp task created

- **List:** Engineering · Inbox
- **Title:** Upload endpoint times out for files >10MB in production
- **Priority:** Urgent
- **Tags:** `upload`, `api`, `infra`, `from-discord`
- **Description:** (mirrors Claude output)
- **Discord link:** back-reference to the original message for thread context
