SHELL := bash
.SHELLFLAGS := -eu -o pipefail -c
.PHONY: help setup test lint typecheck check brain-check worktree-add worktree-remove factory-new evidence merge dashboard

help: ## List the targets
	@awk -F ':.*## ' '/^[a-z-]+:.*## / { printf "%-16s %s\n", $$1, $$2 }' Makefile

setup: ## Install dependencies and the test browser
	npm ci
	npx playwright install chromium

test: ## Run the unit tests
	npx vitest run

lint: ## Lint the code
	npx eslint .

typecheck: ## Type-check without emitting files
	npx tsc --noEmit

check: lint typecheck test tests-locked brain-check claims ## Everything CI runs
	@echo "check: all gates passed"

brain-check: ## The company brain: indexed, owned, one price list
	bash factory/bin/brain-check.sh

WT := ../devnotes-wt
BASE ?= origin/main

worktree-add: ## make worktree-add NAME=DEV-141-tags PORT=3001 [BASE=staging]
	@[ -n "$(NAME)" ] || { echo "NAME is required"; exit 1; }
	@[ -n "$(PORT)" ] || { echo "PORT is required"; exit 1; }
	git fetch origin main
	git worktree add $(WT)/$(NAME) -b $(NAME) $(BASE)
	cp .env $(WT)/$(NAME)/.env
	sed -i.bak 's/^PORT=.*/PORT=$(PORT)/' $(WT)/$(NAME)/.env && rm $(WT)/$(NAME)/.env.bak
	$(MAKE) -C $(WT)/$(NAME) setup

worktree-remove: ## make worktree-remove NAME=DEV-141-tags
	git worktree remove $(WT)/$(NAME)
	git branch -d $(NAME)

JOBS := factory/jobs

factory-new: ## make factory-new SLUG=DEV-147-export-md
	@[ -n "$(SLUG)" ] || { echo "SLUG is required"; exit 1; }
	@[ ! -e $(JOBS)/$(SLUG) ] || { echo "$(SLUG) exists"; exit 1; }
	mkdir -p $(JOBS)/$(SLUG)
	cp factory/templates/spec.template.md $(JOBS)/$(SLUG)/spec.md
	echo new > $(JOBS)/$(SLUG)/status
	@echo "created $(JOBS)/$(SLUG)"

.PHONY: stage-tests stage-build tests-locked

stage-tests: ## Unlock test/ for the test writer
	@[ ! -f factory/tests-base ] || { echo "tests are locked"; exit 1; }
	@echo tests > factory/stage

stage-build: ## Lock test/ for the implementer
	@[ ! -f factory/tests-base ] || { echo "tests are locked"; exit 1; }
	@[ -z "$$(git status --porcelain -- test/)" ] \
	  || { echo "commit the tests first"; exit 1; }
	@git rev-parse HEAD > factory/tests-base
	@echo build > factory/stage
	@$(MAKE) evidence STEP=before

tests-locked: ## Fail if test/ or evidence.json changed
	@[ ! -f factory/tests-base ] \
	  || git diff --quiet $$(cat factory/tests-base) -- \
	     test/ factory/jobs/$(JOB)/evidence.json \
	  || { echo "tests changed after they were locked"; exit 1; }

.PHONY: review fix metrics

review: ## AI review of this branch. The model follows intake's risk
	@m=$$(bash factory/bin/model.sh review $(JOB)); \
	echo "roborev review --branch --wait --model $$m"; \
	if roborev review --branch --wait --model $$m; \
	then bash factory/bin/event.sh $(JOB) review-pass; \
	else bash factory/bin/event.sh $(JOB) review-fail; exit 1; fi

fix: ## Let the agent fix review findings, 3 rounds max
	roborev refine --max-iterations 3

JOB ?= $(notdir $(CURDIR))

evidence: ## Screenshots + report: STEP=before|after
	bash factory/evidence.sh $(JOB) $(or $(STEP),after)

merge: ## Merge gate for this job's PR. Exit 3: a human decides
	bash factory/merge.sh $(JOB)

dashboard: ## The factory dashboard on localhost:4000
	node factory/dashboard.mjs

.PHONY: afk

afk: ## Run the factory AFK in a Sandcastle sandbox (Docker)
	npx tsx .sandcastle/main.ts

LEDGER ?= factory/ledger.csv

metrics: ## Cost, time and rework per job, from the ledger
	@node factory/metrics.mjs $(LEDGER)

.PHONY: sales marketing support company monday

sales: ## Sales desk: new HubSpot leads -> Gmail drafts
	mkdir -p sales/out
	bash factory/bin/run.sh sales "/sales" \
	  --allowedTools "Read,Grep,Glob,Write,WebFetch,mcp__hubspot,Bash(make draft:*)" \
	  --disallowedTools "mcp__hubspot__manage_crm_objects"

marketing: ## Marketing desk: PostHog -> drafts + approval tickets
	bash factory/bin/run.sh marketing "/marketing" \
	  --allowedTools "Read,Grep,Glob,Write,mcp__posthog,mcp__hubspot,mcp__atlassian"

support: ## Support desk: draft replies for every open ticket
	bash factory/bin/run.sh support "Use the support agent on every open ticket." \
	  --allowedTools "Read,Grep,Glob,mcp__hubspot,mcp__atlassian"

company: sales marketing support ## One pass of every desk

.PHONY: draft

draft: ## make draft LEAD=<contact id>: one Gmail draft, never sent
	@[ -n "$(LEAD)" ] || { echo "LEAD is required"; exit 1; }
	node --env-file=.env sales/gmail-draft.mjs sales/out/$(LEAD)/draft.md

.PHONY: claims

claims: ## Every number in a marketing draft has a source
	node factory/bin/claims.mjs

.PHONY: ops

ops: ## Start the HubSpot receiver: deal won -> /onboard
	npx tsx src/ops/main.ts

monday: ## The Monday one-page report: make monday [WEEK=2026-W50]
	node factory/monday.mjs $(WEEK)
