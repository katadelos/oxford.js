PORT ?= 8000

.PHONY: build pages survey dev clean

build:
	python3 tools/build.py

pages:
	python3 tools/build.py --pages-only

survey:
	python3 tools/build.py --survey

dev:
	python3 tools/serve.py $(PORT)

clean:
	rm -rf dist/pages dist/windrush dist/.windrush.json dist/index.html dist/heatmap.html dist/oxford-city.json dist/.viewer.json dist/.relief.bin dist/.offline.bin dist/.survey.json
