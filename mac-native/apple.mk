.PHONY: tvos macos apple-world apple-project

apple-world: $(if $(SITE),,build)
	node mac-native/tools/export.cjs dist/apple/World $(if $(SITE),--site "$(SITE)")

apple-project: apple-sim
	xcodegen generate --spec mac-native/project.yml

tvos: apple-world
	$(MAKE) apple-project

macos: tvos
	xcodebuild -project mac-native/Oxford.xcodeproj -scheme OxfordMac -configuration Release -destination 'platform=macOS' -derivedDataPath dist/apple/build build

.PHONY: apple-sim
APPLE_SIM_TARGETS = $(addprefix aarch64-apple-,darwin ios ios-sim tvos tvos-sim visionos visionos-sim)
APPLE_SIM_BUILD = $(if $(CARGO_TARGET_DIR),$(CARGO_TARGET_DIR),.cache/oxford/cargo-target)

apple-sim:
	MACOSX_DEPLOYMENT_TARGET=14.0 IPHONEOS_DEPLOYMENT_TARGET=17.0 TVOS_DEPLOYMENT_TARGET=17.0 XROS_DEPLOYMENT_TARGET=1.0 \
	  tools/sim-cargo build --locked --release -p oxford-bridge --lib \
	  $(foreach target,$(APPLE_SIM_TARGETS),--target $(target))
	@mkdir -p dist/apple
	@set -eu; tmp=$$(mktemp -d dist/apple/bridge.XXXXXX); \
	  xcodebuild -create-xcframework \
	    $(foreach target,$(APPLE_SIM_TARGETS),-library "$(APPLE_SIM_BUILD)/$(target)/release/liboxford_bridge.a" -headers sim/bridge/include) \
	    -output "$$tmp/OxfordSimulation.xcframework"; \
	  if test -d dist/apple/OxfordSimulation.xcframework; then mv dist/apple/OxfordSimulation.xcframework "$$tmp/previous"; fi; \
	  mv "$$tmp/OxfordSimulation.xcframework" dist/apple/; rm -rf "$$tmp"
