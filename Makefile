PORT ?= 8000
LAN_IP ?= $(shell ipconfig getifaddr en0)
LAN_CERT = .cache/oxford/https/lan

.PHONY: build world survey dev lan clean dead-code

build:
	python3 tools/build.py

world:
	python3 tools/build.py --world

# Report candidates without editing. Native exports and workshop recipes
# also have consumers outside the Rust and JavaScript import graphs.
KNIP_VERSION = 6.59.0
KNIP = .cache/oxford/knip-$(KNIP_VERSION)
$(KNIP)/node_modules/.bin/knip:
	npm install --prefix $(KNIP) --no-package-lock --no-save --ignore-scripts knip@$(KNIP_VERSION)

dead-code: $(KNIP)/node_modules/.bin/knip
	RUSTFLAGS="$(RUSTFLAGS) -Wdead-code -Wunused-crate-dependencies" tools/sim-cargo check --locked --workspace --all-targets --message-format short
	rustc --edition=2021 --emit=metadata --out-dir .cache/oxford -Wdead-code tools/world.rs
	rustc --edition=2021 --emit=metadata --out-dir .cache/oxford -Wdead-code tools/landscape/compile.rs
	$< --reporter compact --no-exit-code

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
	rm -rf dist/pages dist/world dist/.world.json dist/heatmap.html dist/oxford-city.json dist/.viewer.json dist/.survey.json

include mac-native/apple.mk

.PHONY: sim-world sim-native sim-wasm sim-protocol

sim-protocol:
	python3 tools/sim-protocol.py

ifeq ($(OXFORD_FROZEN_BUILD),1)
sim-native:
	tools/sim-cargo build --locked --release -p oxford-bake -p oxford-run

sim-wasm:
	tools/sim-cargo build --locked --release -p oxford-bridge --lib --target wasm32-unknown-unknown
else
sim-native:
	python3 tools/oxbuild.py simulation

sim-wasm:
	python3 tools/oxbuild.py presentation
endif

sim-world:
ifdef SCENE
	python3 tools/sim-pinned.py "$(SCENE)"
else
	$(MAKE) world
endif
