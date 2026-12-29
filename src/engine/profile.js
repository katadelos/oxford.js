import {viewerCapacity} from './capacity.js'

// The compiler writes two raster resolutions around a single set of
// buildings. The survey pass also supplies the compact landscape.
const settings=import.meta.profile??{}
const compact=import.meta.worldCompiler?!!import.meta.surveyCompiler:
  (settings.capacity??viewerCapacity())==='compact'
const MiB=1024*1024
export const profile=Object.freeze({
  compact,capacity:compact?'compact':'full',quality:compact?'Performance':'High',
  // Leave space for the map, light volumes and both ends of a visit on
  // iOS. The mandatory streets and landing radii take priority over caches.
  residentBytes:(compact?56:352)*MiB,skylineBytes:compact?34*MiB:0,
  preloadBytes:(compact?6:24)*MiB,groundBytes:(compact?6:48)*MiB,
  chunkBytes:(compact?10:48)*MiB,coverBytes:(compact?32:384)*MiB,
  entryRadius:compact?40:90,buildingRadius:compact?120:480,retention:compact?64:32,
  terrainPages:compact?48:64,instanceBatch:compact?4096:8192,
  crowdRadius:settings.crowdRadius??(compact?145:240),
  interactionRange:settings.interactionRange??(compact?72:90),
  auroraWidth:compact?1536:3072,auroraHz:compact?15:30,webgpuCacheMB:compact?48:160,
  shadowNear:compact?2048:4096,shadowFar:compact?768:1536,mineralSize:compact?512:1024,
  nightLights:compact?48:72,actorShadowRadius:compact?21:34
})

export function rasterPath(name){
  return profile.capacity+'/'+name
}

// Distance and adaptive resolution vary independently. A slow frame
// shouldn't strip the windows from the opposite side of a street.
export const qualityModes={
  'Performance (fast)':{pixels:compact?480000:850000,ratio:compact?1:1.25,floor:.67,minRatio:0,range:compact?.36:.46,shadow:compact?512:1024,street:74,town:0,samples:0},
  // Resizing the compact surface pass replaces four half-float attachments
  // and a depth texture at once. Keep them stable across slow frames.
  Performance:{pixels:compact?850000:2073600,ratio:compact?1:1.5,floor:compact?1:.65,minRatio:0,range:1,shadow:compact?1024:2048,street:compact?76:95,town:0,samples:0},
  High:{pixels:compact?1350000:3686400,ratio:2,floor:.8,minRatio:1,range:1.6,shadow:compact?2048:4096,street:119,town:460,samples:6},
  Ultra:{pixels:compact?2073600:8294400,ratio:2.5,floor:1,minRatio:1.25,range:2.25,shadow:compact?2048:4096,street:96,town:660,samples:10}
}
