PORT ?= 8000

.PHONY: build survey dev clean

build:
	python3 tools/build.py

survey:
	python3 tools/build.py --survey

dev:
	python3 tools/serve.py $(PORT)

clean:
	rm -rf dist/pages dist/index.html dist/heatmap.html dist/oxford-city.json dist/.viewer.json dist/.relief.bin dist/.survey.json
