.PHONY: build dev clean

build:
	python3 tools/build.py

dev:
	python3 -m http.server 8000 --bind 127.0.0.1

clean:
	rm -rf dist/pages dist/index.html
