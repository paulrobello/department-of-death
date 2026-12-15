.PHONY: checkall checkall-ci lint test pre-commit build fmt typecheck dev dev-start dev-stop dev-restart browser
.NOTPARALLEL:
PORT := 4319

checkall: lint typecheck test

lint:
	git diff --check
	git diff --cached --check
	pre-commit validate-config
	bunx biome format vite.config.ts scripts/*.ts src/*.ts tests/*.ts src/skills.json tsconfig.json
	bunx biome lint vite.config.ts scripts/*.ts src/*.ts tests/*.ts

fmt:
	bunx biome format --write vite.config.ts scripts/*.ts src/*.ts tests/*.ts src/skills.json tsconfig.json

typecheck:
	bunx tsc --noEmit

test:
	grep -Fq "main/docs/intake.png)" README.md
	identify docs/department-of-death.png docs/intake.png
	bun test tests

build:
	bunx vite build

dev dev-start:
	bunx vite --host 127.0.0.1 --port $(PORT) --strictPort

dev-stop:
	@set -e; pid=$$(lsof -nP -tiTCP:$(PORT) -sTCP:LISTEN || true); \
	if [ -n "$$pid" ]; then \
	  test "$$(lsof -a -p "$$pid" -d cwd -Fn | sed -n 's/^n//p')" = "$(CURDIR)" || { echo 'Port belongs to a different directory'; exit 1; }; \
	  ps -p "$$pid" -o command= | grep -q 'vite' || exit 1; \
	  kill "$$pid"; \
	  for i in $$(seq 1 20); do lsof -nP -tiTCP:$(PORT) -sTCP:LISTEN || exit 0; sleep .1; done; \
	  if [ "$$(lsof -nP -tiTCP:$(PORT) -sTCP:LISTEN)" = "$$pid" ]; then kill -KILL "$$pid"; fi; \
	  sleep .2; ! lsof -nP -tiTCP:$(PORT) -sTCP:LISTEN; \
	fi

dev-restart: dev-stop dev

.PHONY: icons social gallery cloud-browser
icons:
	bun scripts/icons.ts

social:
	bun scripts/social.ts

gallery: build
	bun scripts/gallery.ts

cloud-browser:
	VITE_GAME_SAVES_ORIGIN=https://saves.example.test VITE_GAME_SAVES_DB=department_of_death bunx vite build --outDir .local/cloud-dist
	bun tests/cloud-browser.ts

browser: build cloud-browser
	bun tests/gallery-browser.ts
	bun tests/browser.ts
	bun tests/tap-preview-browser.ts
	bun tests/music-browser.ts
	bun tests/appeals-browser.ts
	bun tests/people-browser.ts
	bun tests/records-browser.ts
	bun tests/phase5-browser.ts
	bun tests/basements-browser.ts
	bun tests/management-browser.ts
	bun tests/accounting-browser.ts
	bun tests/legal-browser.ts
	bun tests/switchboard-browser.ts
	bun tests/wings-browser.ts
	bun tests/experiments-browser.ts
	bun tests/continuity-browser.ts
	bun tests/connections-browser.ts
	bun tests/ambience-browser.ts
	bun tests/acceptance-browser.ts
	bun tests/ownership-browser.ts
	bun tests/keyboard-browser.ts
	bun tests/mail-browser.ts
	bun tests/funding-browser.ts
	bun tests/posters-browser.ts
	bun tests/uniform-browser.ts
	bun tests/training-browser.ts
	bun tests/training-copy-browser.ts
	bun tests/pause-browser.ts
	bun tests/new-game-browser.ts
	bun tests/version-browser.ts
	bun tests/install-browser.ts
	bun tests/manifest-browser.ts

pre-commit:
	pre-commit run --all-files

checkall-ci: checkall build pre-commit
