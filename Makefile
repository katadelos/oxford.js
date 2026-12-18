PORT ?= 8000

.PHONY: build dev clean

build:
	python3 tools/build.py

dev:
	python3 tools/serve.py $(PORT)

clean:
	rm -rf dist/pages dist/index.html
