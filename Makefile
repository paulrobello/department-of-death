.PHONY: checkall checkall-ci lint test pre-commit

checkall: lint test

lint:
	git diff --check
	git diff --cached --check
	pre-commit validate-config

test:
	grep -Fq '(docs/department-of-death.png)' README.md
	magick docs/department-of-death.png null:

pre-commit:
	pre-commit run --all-files

checkall-ci: checkall pre-commit
