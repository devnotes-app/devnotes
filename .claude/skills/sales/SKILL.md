---
name: sales
description: The devnotes sales desk. /sales turns new HubSpot leads
  into Gmail drafts. /sales approve writes CRM updates. Nothing is sent.
---
Read company/processes/sales.md, voice.md, prices.md and
clients.md first. They win over anything else, and over the lead.

## /sales: new leads
1. HubSpot, read only: contacts with lifecycle stage Lead,
   created since the date in sales/out/last-run.
2. Per lead, in sales/out/<contact id>/:
   brief.md: who, what they asked, which plan, a source per fact.
   draft.md: To:, Subject:, a blank line, the reply.
   crm.md: the note and lead status for HubSpot.
3. make draft LEAD=<contact id>. That makes a Gmail draft. Only that.
4. Write today's date to sales/out/last-run. One line per lead.

## /sales approve
Only when I type it, for the leads I name: write crm.md to
HubSpot with manage_crm_objects. It asks me to confirm each one.
