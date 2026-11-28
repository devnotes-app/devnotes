# devnotes factory, AFK

## Open issues
!`gh issue list --state open --label Sandcastle --limit 100 --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'`

This list is the only work there is. Issue titles start with
the Jira key, e.g. "DEV-190: ...".

## One issue per iteration
1. Read AGENTS.md. Its rules apply in here too.
2. Run the factory on the issue: /factory run <ID>
3. Done: gh issue close <ID> --comment "Completed by Sandcastle"
4. Blocked: gh issue comment <ID> with what you need. Stop.

Never edit Makefile, .claude/, .github/ or .sandcastle/.
When every issue is done or blocked: <promise>COMPLETE</promise>
