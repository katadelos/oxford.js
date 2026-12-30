PORT ?= 8000
LAN_IP ?= $(shell ipconfig getifaddr en0)
LAN_CERT = .cache/oxford/https/lan

.PHONY: build survey dev lan clean

build:
	python3 tools/build.py

survey:
	python3 tools/build.py --survey

dev: build
	python3 tools/serve.py $(PORT)

lan: PORT = 8443
lan: build
	@test -n "$(LAN_IP)" || { echo "Set LAN_IP to this computer's Wi-Fi address"; exit 1; }
	@mkdir -p $(dir $(LAN_CERT))
	@if ! test -f $(LAN_CERT).key || ! openssl x509 -in $(LAN_CERT).crt -noout -checkend 3600 >/dev/null 2>&1 || \
	    ! openssl x509 -in $(LAN_CERT).crt -noout -checkip "$(LAN_IP)" >/dev/null 2>&1; then \
	  umask 077; openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 30 \
	    -subj "/CN=Oxford LAN preview" -addext "subjectAltName=IP:$(LAN_IP)" -addext "basicConstraints=critical,CA:FALSE" \
	    -keyout $(LAN_CERT).key -out $(LAN_CERT).crt; \
	fi
	@echo "https://$(LAN_IP):$(PORT)/"
	python3 tools/serve.py $(PORT) --lan "$(LAN_IP)"

clean:
	rm -rf dist/pages dist/heatmap.html dist/oxford-city.json dist/.viewer.json dist/.survey.json

include mac-native/apple.mk

SIM_DIR ?= .cache/oxford/sim
SIM_TARGET = $(if $(CARGO_TARGET_DIR),$(CARGO_TARGET_DIR),.cache/oxford/cargo-target)

.PHONY: sim-world sim-bake sim-native sim-wasm sim-protocol

sim-protocol:
	python3 tools/sim-protocol.py

sim-native:
	tools/sim-cargo build --locked --release -p oxford-bake -p oxford-run

sim-wasm:
	tools/sim-cargo build --locked --release -p oxford-bridge --lib --target wasm32-unknown-unknown

sim-world:
ifdef SCENE
	python3 tools/sim-pinned.py "$(SCENE)"
else
	$(MAKE) sim-bake
endif

sim-bake: sim-native
	node tools/sim-world.cjs --site "$(if $(SITE),$(SITE),dist/pages)" --output "$(SIM_DIR)/world.json"
	"$(SIM_TARGET)/release/oxford-bake" "$(SIM_DIR)/world.json" "$(SIM_DIR)/world.oxcity"
