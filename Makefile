SHELL := bash
.SHELLFLAGS := -eu -o pipefail -c
.PHONY: help setup test lint typecheck check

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
