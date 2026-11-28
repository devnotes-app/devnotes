SHELL := bash
.SHELLFLAGS := -eu -o pipefail -c
.PHONY: help setup test lint typecheck check worktree-add worktree-remove factory-new

help: ## List the targets
	@awk -F ':.*## ' '/^[a-z-]+:.*## / { printf "%-16s %s\n", $$1, $$2 }' Makefile

setup: ## Install dependencies
	npm ci

test: ## Run the unit tests
	npx vitest run

lint: ## Lint the code
	npx eslint .

typecheck: ## Type-check without emitting files
	npx tsc --noEmit

check: lint typecheck test ## Everything CI runs
	@echo "check: all gates passed"

WT := ../devnotes-wt

worktree-add: ## make worktree-add NAME=DEV-141-tags PORT=3001
	@[ -n "$(NAME)" ] || { echo "NAME is required"; exit 1; }
	@[ -n "$(PORT)" ] || { echo "PORT is required"; exit 1; }
	git fetch origin main
	git worktree add $(WT)/$(NAME) -b $(NAME) origin/main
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
