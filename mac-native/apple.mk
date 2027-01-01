.PHONY: tvos macos apple-world apple-project apple-sim prune-releases

build world apple-project: prune-releases

prune-releases:
	python3 tools/prune-releases.py

ifeq ($(OXFORD_FROZEN_BUILD),1)
apple-world: world sim-wasm
	node mac-native/tools/export.cjs dist/apple/World

apple-project: apple-sim
	xcodegen generate --spec mac-native/project.yml --use-cache --cache-path "$(CURDIR)/dist/apple/project.cache"

tvos: apple-world apple-project

macos: tvos
	xcodebuild -project mac-native/Oxford.xcodeproj -scheme OxfordMac -configuration Release -destination 'platform=macOS' -derivedDataPath dist/apple/build build

APPLE_SIM_TARGETS = $(addprefix aarch64-apple-,darwin tvos tvos-sim $(if $(filter 1,$(APPLE_ALL)),ios ios-sim visionos visionos-sim))
APPLE_SIM_BUILD = $(if $(CARGO_TARGET_DIR),$(CARGO_TARGET_DIR),.cache/oxford/cargo-target)
APPLE_SIM_LIB = "$(APPLE_SIM_BUILD)/$(1)/release/liboxford_bridge.a"

apple-sim:
	MACOSX_DEPLOYMENT_TARGET=14.0 IPHONEOS_DEPLOYMENT_TARGET=17.0 TVOS_DEPLOYMENT_TARGET=17.0 XROS_DEPLOYMENT_TARGET=1.0 \
	  tools/sim-cargo build --locked --release -p oxford-bridge --lib \
	  $(foreach target,$(APPLE_SIM_TARGETS),--target $(target))
	@mkdir -p dist/apple
	@set -eu; framework=dist/apple/OxfordSimulation.xcframework; \
	  bridge_state() { \
	    /usr/bin/stat -f '%N %z %.9Fm' mac-native/apple.mk sim/bridge/include/* \
	      $(foreach target,$(APPLE_SIM_TARGETS),$(call APPLE_SIM_LIB,$(target))) \
	      "$$framework/Info.plist" "$$framework"/*/Headers/* "$$framework"/*/liboxford_bridge.a; \
	  }; \
	  if test -f "$$framework/Info.plist" && test -f dist/apple/bridge.inputs && \
	      bridge_state | /usr/bin/cmp -s dist/apple/bridge.inputs -; then \
	    echo "Reusing OxfordSimulation.xcframework"; exit 0; \
	  fi; \
	  tmp=$$(mktemp -d dist/apple/bridge.XXXXXX); \
	  xcodebuild -create-xcframework \
	    $(foreach target,$(APPLE_SIM_TARGETS),-library $(call APPLE_SIM_LIB,$(target)) -headers sim/bridge/include) \
	    -output "$$tmp/OxfordSimulation.xcframework"; \
	  if test -d "$$framework"; then mv "$$framework" "$$tmp/previous"; fi; \
	  mv "$$tmp/OxfordSimulation.xcframework" dist/apple/; \
	  bridge_state > "$$tmp/bridge.inputs"; mv "$$tmp/bridge.inputs" dist/apple/; rm -rf "$$tmp"
else
apple-world apple-project apple-sim tvos:
	python3 tools/oxbuild.py $@

macos:
	python3 tools/oxbuild.py mac
endif
