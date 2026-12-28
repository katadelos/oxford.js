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
import {roadSheet} from './roads.js'
import {paintCover,installCover,primeCover,dressFields,groundPlan,planting} from './cover.js'
import {workedParcels} from './v2/husbandry.js'
import {laneCut} from './v2/lanes.js'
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
  return {atlas,cover,refresh}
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
  Lane roadRun=countryLane(landCover,p,lanes);
  vec4 laneProfile=roadRun.profile;
  // Blue is yard coverage on bare ground and a direction code on
  // stone. A rectified street edge must not spill that code onto turf.
  lanes.b*=1.-smoothstep(.008,.15,lanes.g);
  lanes.rg=laneProfile.rg;
  vec4 metal=texture(mineral,vec3(p*(.25*roadScale),roadLayer));
  float grit=metal.a-.5;
  float chips=texture(mineral,vec3(turn*p*(.104*roadScale),roadLayer)).a-.5;
  float stain=mottled(p*.28)-.5;
  float dust=bank(p*1.74)-.5;
  // The rail bed is a fixed number of courses wide through a
  // widening. Outside it the road metal takes the cart traffic.
  float tram=laneProfile.b;
  float shoulderStone=1.-smoothstep(.935,1.055,laneProfile.a+.073*dust+.044*grit);
  float groove=tram*(1.-smoothstep(.048,.096,abs(laneProfile.a-.61)));
  lanes.g=mix(lanes.g,shoulderStone,tram);
  float brokenEdge=(.058*dust+.041*chips+.052*grit+.035*stain)*(1.-.86*lanes.g);
  float margin=lanes.r+brokenEdge*smoothstep(0.,.052,lanes.r);
  float shoulder=smoothstep(.045,.186,margin);
  vec4 treatment=groundLayer(land,shoulder,paving.a,growth);
  float street=smoothstep(.115,.276,margin);
  float roadHeight;
  // The surveyed offset keeps the two
  // wheel marks a gauge apart through a widening. Narrow unmetalled
  // paths (24/255) take a single soft tread instead of a pair of ruts.
  float track=(1.-tram)*smoothstep(.027,.085,lanes.g)*(1.-smoothstep(.105,.26,lanes.g));
  // Interpolate tyre load on the same triangles as the cut. A repaired
  // wheelway is raised and binds differently from the depression beside it.
  float rut=clamp(wheelLoad*(.93+.23*stain+.15*dust),0.,1.);
  float gutter=street*(1.-smoothstep(.18,.42,margin+dust*.058));
  float banked=smoothstep(.012,.12,length(inverseTransformDirection(vNormal,viewMatrix).xz));
  // Sift the same broken aggregate into the dry yard and bound road.
  // Bare flints catch the light at an eroded edge. Rolled fines cover
  // most of the surface between them, especially in a wheel line.
  float scatter=smoothstep(.01,.39,.32*stain-dust+grit+.12*gutter);
  float chipsOut=scatter*(1.-.68*rut);
  vec3 soil=vec3(.218,.153,.09)*(1.+stain*.43+dust*.29+chips*.38);
  vec3 yard=vec3(.315,.243,.154)*(1.+stain*.24+dust*.15+chips*.17);
  float solid=street*smoothstep(.15,.41+.36*tram,lanes.g);
  vec3 binder=vec3(.179,.163,.146)*(1.+.13*chips+.13*dust-.09*tram);
  vec3 road=mix(binder,soil,track);
  roadHeight=.002*chips;
  // Contributions of loose soil, gravel and rolled road metal.
  float yardMask=smoothstep(.01,.29,lanes.b);
  vec3 dressing=vec3(0.,yardMask,0.);
  float swardMask=0.,litterMask=0.;
  vec2 size=vec2(textureSize(planting,0).xy);
  vec2 leaves=p*.48*size.x/size;
  vec2 bladeDx=dFdx(leaves),bladeDy=dFdy(leaves);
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
    float sward,exposed;
    vec3 grass=farmSurface(landCover,land,fieldPixel,vec2(stain,dust),sward,exposed);
    vec3 woods=vec3(.065,.112,.047)*(.72+.55*mottled(p*.17));
    float canopy=smoothstep(.035,.49,cover.g)*smoothstep(600.,1050.,length(p));
    vec3 pasture=mix(grass,woods,canopy);
    vec3 town=mix(vec3(.31,.26,.19),vec3(.082,.064,.052),smoothstep(.045,.38,cover.b));
    float townEdge=max(abs(land.x-300.),abs(land.y-400.));
    float distant=1.-smoothstep(2210.,2490.,townEdge);
    grassCover=1.-max(1.-sward,cover.r*distant)*fringe;
    dressing.x=exposed*fringe*(1.-cover.r*distant)*(1.-yardMask);
    turf=mix(turf,mix(pasture,town,cover.r*distant),fringe*.94);
  }

  #endif
  verge=mix(turf,yard,yardMask);
  // Authored ground replaces the generalised yard or farmland. Streets
  // keep their camber, ruts and stonework across every underlying surface.
  vec3 paint=treatment.rgb*(1.+.32*stain+.23*dust+.48*grit+.42*chips);
  float bare=(1.-growth)*smoothstep(.012,.062,treatment.r-treatment.g);
  float gravel=1.-smoothstep(.167,.237,treatment.g-treatment.b);
  vec3 screed=treatment.rgb*(1.+stain*.23+dust*.15+chips*.21);
  paint=mix(paint,screed,bare);
  dressing=mix(dressing,vec3(1.-gravel,gravel,0.)*bare,treatment.a);
  // Bare dark, warm plots are the soil under a canopy. Leave the
  // surveyed greens and clipped lawns on the grass layer.
  litterMask=treatment.a*bare*(1.-smoothstep(.07,.16,treatment.g))*(1.-shoulder);
  dressing*=1.-litterMask;
  verge=mix(verge,paint,treatment.a);
  grassCover=mix(grassCover*(1.-yardMask),growth,treatment.a);
  if(grassCover>.01 && shoulder<.99){
    // Individual blades resolve at the feet. Broader tufts and patches
    // of straw remain visible across a lawn after the blades filter out.
    float grass=grassCover*(1.-shoulder);
    swardMask=grass;
    float group=billow(mat2(.31,.12,-.14,.18)*land).x-.5;
    float remnant=billow(land*vec2(.81,.9)).x-.5;
    float hold=group+.58*remnant*(1.-smoothstep(.44,1.2,max(length(bladeDx),length(bladeDy))/.48));
    float strength=grass*(1.-smoothstep(112.,190.,distance(cameraPosition.xz,p)));
    verge*=1.+strength*hold*vec3(-.54,-.41,-.25);
    float blades=textureGrad(planting,vec3(leaves,0.),bladeDx,bladeDy).r-.5;
    float tufts=textureGrad(planting,vec3(leaves*.245,0.),bladeDx*.245,bladeDy*.245).r-.5;
    thatch=grass*(blades+.64*tufts+.42*chips);
    float dry=grass*smoothstep(.11,.48,dust+tufts+.42*stain);
    verge*=1.+thatch*.61+dry*vec3(.29,.04,-.16);
  }
  #ifdef CENTRAL_PAVING
  }
  #endif
  // Allow a ragged edge to the strip of dressed stone. Keep transitions
  // short so whole pebbles survive even on the smaller mobile road map.
  float pitched=(1.-tram)*(1.-smoothstep(.742,.831,lanes.g+.127*dust));
  vec2 roadDx=dFdx(p),roadDy=dFdy(p);
  if(solid>.005){
    vec4 blocks=vec4(0.);
    if(pitched<1.){
      vec2 uv=(roadRun.bed+.017*vec2(stain,dust))*.25;
      vec2 dir=roadRun.dir;
      mat2 across=mat2(dir.y,dir.x,-dir.x,dir.y);
      blocks=textureGrad(mineral,vec3(uv*roadScale,roadLayer+1.),across*roadDx*(.25*roadScale),across*roadDy*(.25*roadScale));
    }
    if(pitched>0.){
      vec4 pebbles=textureGrad(mineral,vec3((p+.012*vec2(dust,stain))*(.311*roadScale),roadLayer+2.),roadDx*(.311*roadScale),roadDy*(.311*roadScale));
      blocks=mix(blocks,pebbles,pitched);
    }
    roadHeight=mix(roadHeight,(blocks.a-.5)*(.026+.01*pitched),solid);
    road=mix(road,blocks.rgb*(1.+.32*grit)*(1.-.27*tram),solid);
  }
  // Dirt lodges between pitched stones and piles up in the gutter.
  // On a steep reach less of the fine material and water remain.
  float hollow=solid*(1.-smoothstep(-.004,.003,roadHeight));
  // Loose chippings collect in small patches between wheel lines,
  // and in the two seams where the bound surface meets the setts.
  float edging=tram*(1.-smoothstep(.018,.17,abs(laneProfile.a-1.+.11*stain)));
  float repair=smoothstep(.09,.32,.64*stain-dust+.35*chips)*(1.-solid)*(1.-rut);
  float wash=smoothstep(.014,.43,-dust+.46*chips-.24*stain+.17*gutter);
  float fines=(wash*(.18+.46*gutter+.42*hollow+.27*repair)+.23*edging)*(1.-.48*banked);
  float wheelPolish=rut*(1.-hollow);
  road=mix(road,soil,clamp(fines*.71,0.,1.));
  road*=.94+.078*lanes.r+.27*stain+.11*dust+.16*chips-.22*gutter-.29*groove-.2*edging-.09*repair;
  road*=1.-.19*hollow;
  roadHeight=roadHeight*(1.-.47*fines)-gutter*.003+.002*hollow*fines-.004*groove;
  diffuseColor.rgb=mix(verge,mix(yard*.81,road,street),shoulder);
  float loose=clamp(.44*gutter+.49*edging+.32*repair+.21*chipsOut,0.,1.)*(1.-rut);
  vec3 rolled=mix(vec3(track,0.,1.-track),vec3(0.,1.,0.),loose);
  dressing=mix(dressing,mix(vec3(0.,1.,0.),rolled*(1.-solid),street),shoulder);
  // The same tyre track passes from street to apron and on into a
  // loading yard. Follow its compressed faces across the paint boundary.
  diffuseColor.rgb*=1.-wheelPolish*mix(.33,-.092,solid);
  vec2 groundSlope=vec2(0.);
  vec4 scan=vec4(0.),finish=vec4(0.);
  // A long footprint along the drive still resolves individual chips
  // across it. Keep the two axes for the anisotropic mineral sampler.
  float shown=1.-smoothstep(.075,.244,max(length(roadDx),length(roadDy)));
  vec2 widthM=abs(roadDx)+abs(roadDy);
  dressing*=shown;
  // Fine earth binds the broken gravel. Its depressions survive the
  // rolling, even after the separate loose faces disappear in the mip.
  vec4 binderSoil=vec4(0.);
  if(dressing.x+dressing.y>.002)binderSoil=cutGrad(p,roadDx,roadDy,layerSoil);
  if(dressing.x>.002){
    scan+=dressing.x*binderSoil;
    finish+=dressing.x*finishSample(p,widthM,layerSoil);
  }
  if(dressing.y>.002){
    vec4 chip=cutGrad(p,roadDx,roadDy,layerGravel);
    float bed=smoothstep(-.09,.28,-binderSoil.g+.25*chip.g+.084*stain);
    scan+=dressing.y*mix(chip,binderSoil,.26*bed);
    finish+=dressing.y*finishSample(p,widthM,layerGravel);
    diffuseColor.rgb*=1.-dressing.y*(vec3(.09,.08,.046)+vec3(.22,.245,.21)*bed);
  }
  if(dressing.z>.002){
    scan+=dressing.z*cutGrad(p,roadDx,roadDy,layerMacadam);
    finish+=dressing.z*finishSample(p,widthM,layerMacadam);
  }
  // Fold grass and leaf litter into their coarser mip levels through
  // the middle distance, where individual blades disappear edge-on.
  float pastureFade=1.-smoothstep(56.,107.,distance(cameraPosition.xz,p));
  if(litterMask*pastureFade>.002){
    scan+=.84*litterMask*pastureFade*cutSample(p,widthM,layerLitter);
    finish+=.65*litterMask*pastureFade*finishSample(p,widthM,layerLitter);
  }
  if(swardMask*pastureFade>.002){
    scan+=swardMask*pastureFade*cutSample(p,widthM,layerTurf);
    finish+=swardMask*pastureFade*finishSample(p,widthM,layerTurf);
  }
  float pressed=clamp(.56*rut+.31*fines+.14*dressing.z,0.,1.);
  float pocket=smoothstep(.018,.24-.118*dressing.y,-scan.g)*(1.-pressed);
  float looseBed=dressing.y+dressing.z;
  // Small gaps between pieces still occlude skylight in full shade.
  // A rolled seam buries the low faces and presents the smooth tops.
  float planes=looseBed*clamp(.35*scan.g-.44*pocket,-.38,.13);
  groundSlope=scan.ba*(1.-.68*pressed);
  diffuseColor.rgb*=max(vec3(.25),1.+(1.-.31*pressed)*(scan.r+finish.rgb)+planes-.16*pocket);
  float groundRough=mix(.86,.69,solid)+.71*finish.a+.062*fines-.16*wheelPolish-.12*groove;
  float groundUptake=mix(.77+.11*track,.46+.21*hollow,solid);
  vec2 groundWet=vec2(max(shoulder,.44*max(yardMask,dressing.y)),.59*ponding-.52+.26*rut-19.*roadHeight
    +.17*hollow-.39*banked+.10*fines+.17*gutter+.14*groove+.16*pocket-.24*scan.g);
`
