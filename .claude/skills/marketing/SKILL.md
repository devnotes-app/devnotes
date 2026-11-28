---
name: marketing
description: Weekly marketing. /marketing week drafts next
  week's content. /marketing sync reads approvals from Jira.
---
## /marketing week
Use the marketer agent. In order:
1. PostHog, last 28 days: pageviews and newsletter_signup
   per post, pageviews per referring domain.
2. Save the results to marketing/insights/<YYYY>-W<ww>.json.
3. HubSpot: read the segments, pick one for the newsletter.
4. Draft one newsletter (HubSpot draft), posts and one ad.
5. Run make claims until it passes.
6. Add calendar rows, then one Jira ticket per draft.
7. Report the drafts, tickets and any claim you left out.

## /marketing sync
For each open marketing-approval ticket, copy its status
into calendar.md and the draft. Changes requested: revise
the draft from the comments, run make claims, reply on the
ticket. Never transition a ticket. A human does.
