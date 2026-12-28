import {standPages} from './v2/standPages.js'
import {coverPages} from './coverPages.js'
import {nativeBuildings} from '../core/staticInstances.js'
import {groundRuns,atlasView} from './groundRuns.js'
import {roadPages} from './roadPages.js'
import {localWindrush,windrushWindow} from '../survey/windrushPlaces.js'
import {restoreEnclosures,cropAt,builtUp,fieldOverlay,landCover} from './v2/fieldMap.js'
import {mobile} from '../core/device.js'
import {preview} from '../core/inspection.js'
import {extent} from '../data/heights.js'
import * as T from 'three'
import {roadMaterials} from './sett.js'
import {roadSheet} from './roads.js'
import {paintCover,installCover,primeCover,dressFields,groundPlan,planting} from './cover.js'
import {workedParcels} from './v2/husbandry.js'
import {laneCut,surveyLanes} from './v2/lanes.js'
import {roadSurfaces} from '../survey/plan.js'
import {plainApron,churchyard} from '../survey/plainSurvey.js'
import {world} from '../survey/southRoads.js'
import {grounds} from './pitches.js'

function complete(steps){
  let result
  do result=steps.next()
  while(!result.done)
  return result.value
}

export function boundsFor(regional){
  if(preview)return new T.Vector4(-1100,-1000,2350,1700)
  const [west,north,step,cols,rows]=extent
  const [top,right,bottom]=windrushWindow
  return regional?new T.Vector4(west,top,right-west,bottom-top)
    :new T.Vector4(west,north,step*(cols-1),step*(rows-1))
}

let packed
export function restoreGround({regional,pitches,plants,habitat,worked,enclosures},view,roads,roadView){
  grounds.splice(0,grounds.length,...pitches)
  workedParcels.splice(0,workedParcels.length,...worked)
  const planting=standPages(view(habitat),regional)
  restoreEnclosures(view(enclosures))
  const runs=coverPages(plants,atlasView(view,plants.data),regional,dressFields,nativeBuildings?null:atlasView)
  const pages=roadPages(roads,boundsFor(regional),regional)
  const mask=groundRuns(roads.mask,roadView).mask
  packed={
    regional,pages,mask,
    *plants(){return {side:plants.side,stack:plants.stack,runs}}
  }
  return Promise.all([primeCover(runs),planting,pages.prime()])
}

export let landRevision=0
// The local road atlas can change extent independently of the terrain.
// Painting, plant exclusions and both lighting passes share this vector.
const roadBounds=new T.Vector4()
export const atlasUV=`
  uniform vec4 roadBounds;
  vec2 atlasUV(vec2 p){return (p-roadBounds.xy)/roadBounds.zw;}
`
let access
export function landUse(x,z,a,b){
  const lane=laneCut(x,z)
  if(lane)return 2
  const i=Math.floor((x-roadBounds.x)*access.width/roadBounds.z)
  const j=Math.floor((z-roadBounds.y)*access.height/roadBounds.w)
  if(i>=0&&j>=0&&i<access.width&&j<access.height){
    const k=j*access.width+i
    const byte=import.meta.prebuilt?access.mask(k>>2):access.mask[k>>2]
    const code=(byte>>((k&3)*2))&3
    // Keep a hard yard distinct from a farm. Detailed lawns may
    // reclaim the broad town mask, never a street or service yard.
    if(code===1||code===2&&lane===undefined)return 2
  }
  return Number(builtUp(a,b)||(cropAt(a,b)&255)>=130)
}

export function groundAtlas(renderer){
  surveyLanes(roadSurfaces,[[plainApron.map(p=>world(...p)),true],[churchyard.map(p=>world(...p)),false]])
  let regional=packed?.regional??localWindrush
  function* compileCover(restoring=false){
    const sheets=yield* (packed?packed.plants():paintCover())
    yield* installCover(restoring&&!sheets.runs?null:renderer,sheets,mobile||!!packed)
  }
  function* streets(){
    const bounds=boundsFor(regional)
    const {data,width,height,mask,pixels}=packed?
      {...packed.pages.image,mask:packed.mask}:yield* roadSheet(bounds,regional)
    roadBounds.copy(bounds)
    access={width,height,mask}
    landRevision++
    return {data,width,height,pixels}
  }
  // Upload and release the colour pages before expanding the road map.
  complete(compileCover())
  // Use the pixels already read for plant exclusions. Uploading a live
  // canvas would synchronise the 2D paint and WebGL queues a second time.
  const atlas=new T.DataTexture()
  atlas.image=complete(streets())
  atlas.generateMipmaps=true
  atlas.minFilter=T.LinearMipmapLinearFilter
  atlas.magFilter=T.LinearFilter
  atlas.needsUpdate=true
  atlas.userData.bounds=roadBounds
  atlas.flipY=false
  atlas.anisotropy=4
  if(packed)packed.pages.install(renderer,atlas)
  const ready=()=>{landRevision++}
  const cover={value:landCover(ready)}
  let generation=0
  function* refresh(restoring=false){
    const current=++generation
    if(restoring){
      cover.value.dispose()
      cover.value=landCover(ready)
    }else{
      regional=false
      fieldOverlay(cover.value)
    }
    // A context restore rebuilds the whole map. Discard any partial
    // regional upload still waiting to resume on the next frame.
    for(const pause of compileCover(restoring)){
      yield pause
      if(current!==generation)return
    }
    yield
    const image=yield* streets()
    atlas.dispose()
    atlas.image=image
    atlas.needsUpdate=true
    if(packed)packed.pages.install(renderer,atlas)
  }
  if(mobile||packed){
    // Recreate the road sheet from the packed runs after context loss.
    atlas.onUpdate=texture=>{texture.image.data=null}
    // Detach Three's disposal listeners before the replacement context
    // starts using the same atlas and uniforms.
    renderer.domElement.addEventListener('webglcontextlost',()=>{
      groundPlan.value?.dispose()
      planting.value?.dispose()
      atlas.dispose()
      cover.value.dispose()
    })
    renderer.domElement.addEventListener('webglcontextrestored',()=>complete(refresh(true)))
  }
  return {atlas,stone:roadMaterials(),cover,refresh}
}

export const groundShader=`
  vec2 p=survey.xz;
  vec2 land=surveyGrid(p);
  float growth;
  vec2 roadUV=atlasUV(p);
  vec4 paving=texture2D(roadMap,roadUV);
  float ponding=max(0.,(paving.a*255.-191.)/64.);
  paving.a=min(1.,paving.a*(255./191.));
  vec3 lanes=paving.rgb;
  if(any(lessThan(roadUV,vec2(0.)))||any(greaterThan(roadUV,vec2(1.))))lanes=vec3(0.);
  vec4 course=countryLane(landCover,p,lanes);
  // Blue is yard coverage on bare ground and a direction code on
  // stone. A rectified street edge must not spill that code onto turf.
  lanes.b*=1.-smoothstep(.008,.15,lanes.g);
  lanes.rg=course.rg;
  vec4 metal=texture(roadStone,vec3(p*.25,0.));
  float grit=metal.a-.5;
  float chips=texture(roadStone,vec3(turn*p*.104,0.)).a-.5;
  float stain=mottled(p*.28)-.5;
  float dust=bank(p*1.74)-.5;
  float brokenEdge=(.058*dust+.041*chips+.052*grit+.035*stain)*(1.-.86*lanes.g);
  float margin=lanes.r+brokenEdge*smoothstep(0.,.052,lanes.r);
  float shoulder=smoothstep(.045,.186,margin);
  vec4 treatment=groundLayer(land,shoulder,paving.a,growth);
  float street=smoothstep(.115,.276,margin);
  // Wear remains a wheel gauge apart as the street widens. Spread
  // beyond the single pair where traffic can pass abreast.
  float wheelGauge=abs(course.a+.13*stain+.041*dust-.74);
  float wheel=min(wheelGauge,abs(course.a-.19*stain-2.24)+.049);
  float rut=(1.-smoothstep(.035,.267,wheel))*(.66+.43*stain+.38*dust)*street;
  vec2 size=vec2(textureSize(planting,0).xy);
  vec2 leaves=p*.48*size.x/size;
  vec2 bladeDx=dFdx(leaves),bladeDy=dFdy(leaves);
  vec3 yard=vec3(.32,.254,.175)*(1.+grit*.83+stain*.38+dust*.25+chips*.49);
  float thatch=0.;
  vec3 verge=vec3(0.);
  // Paving completely covers the underlying ground. Derivatives above
  // the branch keep the same filtering at the carriageway edge.
  #ifdef CENTRAL_PAVING
  if(shoulder<1.){
  #endif
  vec3 turf=mix(vec3(.085,.12,.042),vec3(.30,.285,.115),.52+stain*.65+dust*.28);
  turf*=1.+grit*.63;
  float grassCover=1.;
  #ifndef CENTRAL_PAVING
  float fieldPixel=max(length(dFdx(land)),length(dFdy(land)));
  float fringe=smoothstep(280.,880.,length(p));
  // The central street atlas has no contribution from farmland.
  if(fringe>0.){
    vec3 cover=townMask(landCover,land);
    float sward;
    vec3 grass=farmSurface(landCover,land,fieldPixel,vec2(stain,dust),sward);
    vec3 woods=vec3(.065,.112,.047)*(.72+.55*mottled(p*.17));
    float canopy=smoothstep(.035,.49,cover.g)*smoothstep(600.,1050.,length(p));
    vec3 pasture=mix(grass,woods,canopy);
    vec3 town=mix(vec3(.31,.26,.19),vec3(.082,.064,.052),smoothstep(.045,.38,cover.b));
    float townEdge=max(abs(land.x-300.),abs(land.y-400.));
    float distant=1.-smoothstep(2210.,2490.,townEdge);
    grassCover=1.-max(1.-sward,cover.r*distant)*fringe;
    turf=mix(turf,mix(pasture,town,cover.r*distant),fringe*.94);
  }

  #endif
  verge=mix(turf,yard,smoothstep(.01,.29,lanes.b));
  // Authored ground replaces the generalised yard or farmland. Streets
  // keep their camber, ruts and stonework across every underlying surface.
  vec3 paint=treatment.rgb*(1.+.32*stain+.23*dust+.48*grit+.42*chips);
  verge=mix(verge,paint,treatment.a);
  grassCover=mix(grassCover*(1.-smoothstep(.01,.29,lanes.b)),growth,treatment.a);
  if(grassCover>.01 && shoulder<.99){
    // Individual blades resolve at the feet. Broader tufts and patches
    // of straw remain visible across a lawn after the blades filter out.
    float grass=grassCover*(1.-shoulder);
    float blades=textureGrad(planting,vec3(leaves,0.),bladeDx,bladeDy).r-.5;
    float tufts=textureGrad(planting,vec3(leaves*.245,0.),bladeDx*.245,bladeDy*.245).r-.5;
    thatch=grass*(blades+.64*tufts+.42*chips);
    float dry=grass*smoothstep(.11,.48,dust+tufts+.42*stain);
    verge*=1.+thatch*1.16+dry*vec3(.29,.04,-.16);
  }
  #ifdef CENTRAL_PAVING
  }
  #endif
  // Allow a ragged edge to the strip of dressed stone. Keep transitions
  // short so whole pebbles survive even on the smaller mobile road map.
  float pitched=1.-smoothstep(.742,.831,lanes.g+.127*dust);
  float solid=street*smoothstep(.08,.39,lanes.g);
  float roadHeight=.007*grit;
  vec3 road=metal.rgb*vec3(1.075,1.,.91);
  vec2 roadDx=dFdx(p),roadDy=dFdy(p);
  if(solid>.005){
    vec4 blocks=vec4(0.);
    if(pitched<1.){
      vec2 uv=(p+.024*vec2(stain,dust))*.25;
      vec2 dir=vec2(sin(course.b),cos(course.b));
      mat2 across=mat2(dir.y,dir.x,-dir.x,dir.y);
      blocks=textureGrad(roadStone,vec3(across*uv,1.),across*roadDx*.25,across*roadDy*.25);
    }
    if(pitched>0.){
      vec4 pebbles=textureGrad(roadStone,vec3((p+.064*vec2(dust,stain))*.311,2.),roadDx*.311,roadDy*.311);
      blocks=mix(blocks,pebbles,pitched);
    }
    roadHeight=mix(roadHeight,(blocks.a-.5)*(.021+.015*pitched),solid);
    road=mix(road,blocks.rgb*(1.+.32*grit),solid);
  }
  // Dust in the joints, broken patches and compacted wheel tracks are
  // independent of the repeating sample of individual stones.
  float gutter=1.-smoothstep(.18,.42,margin+dust*.058);
  float dirt=smoothstep(.04,.47,-dust+.52*chips+.14*rut-.18*stain+.19*gutter);
  float fines=dirt*(.48+.34*gutter+.18*stain);
  road=mix(road,yard,fines*(.42+.21*solid));
  road*=.78+.24*lanes.r-.13*rut+stain*.29+dust*.22+.37*chips;
  road*=1.-vec3(.12,.17,.24)*dirt;
  roadHeight=roadHeight*(1.-.47*fines)-rut*(.008-.005*solid)-gutter*.005;
  diffuseColor.rgb=mix(verge,mix(yard*.81,road,street),shoulder);
`
