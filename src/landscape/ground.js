import {nativeBuildings} from '../core/staticInstances.js'
import {groundRuns} from './groundRuns.js'
import {localWindrush,windrushWindow} from '../survey/windrushPlaces.js'
import {raster} from '../core/raster.js'
import {mobile} from '../core/device.js'
import {extent} from '../data/heights.js'
import * as T from 'three'
import {roadMaterials} from './sett.js'
import {roadSheet} from './roads.js'
import {paintCover,installCover,groundPlan,planting} from './cover.js'
import {grounds} from './pitches.js'

function complete(steps){
  let result
  do result=steps.next()
  while(!result.done)
  return result.value
}

function boundsFor(regional){
  const [west,north,step,cols,rows]=extent
  const [top,right,bottom]=windrushWindow
  return regional?new T.Vector4(west,top,right-west,bottom-top)
    :new T.Vector4(west,north,step*(cols-1),step*(rows-1))
}

// The crop rule and paint change at the same edges. Store a run once
// for both sheets. The palette key has 40 bits, preserving every RGBA
// and growth byte including the antialiased edges and page directory.
export function captureGround(regional,store){
  function pack(samples,growth){
    const runs=[],values=[],frequency=new Map()
    for(let i=0;i<samples.length;){
      const pixel=samples[i],height=growth?.[i],start=i++,end=Math.min(samples.length,start+255)
      while(i<end&&samples[i]===pixel&&(!growth||growth[i]===height))i++
      const value=growth?pixel*256+height:pixel
      runs.push(i-start)
      values.push(value)
      frequency.set(value,(frequency.get(value)??0)+1)
    }
    // Reserve the last index for literal values beyond the palette.
    const palette=[...frequency.keys()].sort((a,b)=>frequency.get(b)-frequency.get(a)).slice(0,65535)
    const lookup=new Map(palette.map((value,i)=>[value,i]))
    const codes=samples instanceof Uint8Array?new Uint8Array(runs.length):new Uint16Array(runs.length)
    for(let i=0;i<values.length;i++){
      const value=values[i],id=lookup.get(value)??65535
      codes[i]=id
      if(id===65535)palette.push(value)
    }
    const pixels=growth?Uint32Array.from(palette,x=>Math.floor(x/256)):new samples.constructor(palette)
    return {length:samples.length,runs:store(new Uint8Array(runs)),codes:store(codes),
      pixels:store(pixels),growth:growth&&store(new Uint8Array(palette))}
  }
  function streets(){
    const {data,width,height,mask}=complete(roadSheet(boundsFor(regional),regional))
    return {width,height,data:pack(new Uint32Array(data.buffer)),mask:pack(mask)}
  }
  function cover(){
    const {data,heights,...layout}=complete(paintCover())
    return {...layout,data:pack(new Uint32Array(data.buffer),heights)}
  }
  return {regional,pitches:grounds.slice(),roads:streets(),plants:cover()}
}

let packed
export function restoreGround({regional,pitches,roads,plants},view){
  grounds.splice(0,grounds.length,...pitches)
  function* expand(sheet,capacity=sheet.length,upload){
    const runs=view(sheet.runs),codes=view(sheet.codes),values=view(sheet.pixels)
    const growth=sheet.growth&&view(sheet.growth)
    const data=new values.constructor(capacity),bytes=new Uint8Array(data.buffer)
    const heights=growth&&new Uint8Array(sheet.length)
    let offset=0,literal=65535,limit=262144,base=0
    for(let i=0;i<runs.length;i++){
      const code=codes[i],id=code===65535?literal++:code
      const pixel=values[id],end=offset+runs[i]
      // A run can straddle an upload boundary. Keep its palette entry
      // until both pieces have been written into the reusable buffer.
      while(offset<end){
        const stop=Math.min(end,base+capacity)
        if(stop-offset<=8){
          const h=growth?.[id]
          for(let j=offset;j<stop;j++){
            data[j-base]=pixel
            if(heights)heights[j]=h
          }
        }else{
          if(pixel)data.fill(pixel,offset-base,stop-base)
          if(heights&&growth[id])heights.fill(growth[id],offset,stop)
        }
        offset=stop
        if(upload&&(offset===base+capacity||offset===sheet.length)){
          upload(bytes,base,offset-base)
          yield true
          base=offset
          if(offset<sheet.length)data.fill(0)
        }
      }
      if(offset>=limit||i%16384===16383){
        limit=offset+262144
        yield
      }
    }
    return {data:bytes,heights}
  }
  packed={
    regional,
    *roads(){
      if(nativeBuildings)return {width:roads.width,height:roads.height,
        pixels:groundRuns(roads.data,view),mask:groundRuns(roads.mask,view).mask}
      return {...roads,data:(yield* expand(roads.data)).data,mask:(yield* expand(roads.mask)).data}
    },
    *plants(){
      if(nativeBuildings)return {side:plants.side,runs:groundRuns(plants.data,view)}
      if(mobile){
        const {data,...layout}=plants
        return {...layout,decode:(n,upload)=>expand(data,n,upload)}
      }
      return {...plants,...yield* expand(plants.data)}
    }
  }
}

export let landRevision=0
// The local road atlas can change extent independently of the terrain.
// Painting, plant exclusions and both lighting passes share this vector.
const roadBounds=new T.Vector4()
export const atlasUV=`
  uniform vec4 roadBounds;
  vec2 atlasUV(vec2 p){return (p-roadBounds.xy)/roadBounds.zw;}
`
let access,farms,town
export function landUse(x,z,a,b){
  const i=Math.floor((x-roadBounds.x)*access.width/roadBounds.z)
  const j=Math.floor((z-roadBounds.y)*access.height/roadBounds.w)
  if(i>=0&&j>=0&&i<access.width&&j<access.height){
    const k=j*access.width+i
    const byte=nativeBuildings?access.mask(k>>2):access.mask[k>>2]
    const code=(byte>>((k&3)*2))&3
    if(code)return code
  }
  if(!farms)return 0
  const u=(a+7750)/16000,v=(b+7500)/16000
  if(u<0||u>=1||v<0||v>=1)return 0
  const tile=Math.floor(u*1024)+1024*Math.floor(v*1024)
  const byte=tile>>3,bit=1<<(tile&7)
  if((town[byte]&bit)&&Math.abs(a-300)<2450&&Math.abs(b-400)<2450)return 1
  return Number(!!(farms[byte]&bit))
}

// The crop and town atlas stays resident as the road projection expands.
function landCover(){
  const cover=new T.Texture()
  raster(document.getElementById('blend').dataset.cover,mobile?2048:0,3,4).then(image=>{
    // Keep valley sampling in the same 16 km projection as the shader.
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=1024
    const g=canvas.getContext('2d',{willReadFrequently:true})
    function channel(x,y,w,h,field){
      g.drawImage(image,x,y,w,h,0,0,1024,1024)
      const rgba=g.getImageData(0,0,1024,1024).data
      const values=new Uint8Array(1024*1024/8)
      for(let i=0;i<1024*1024;i++){
        const red=rgba[i*4],blue=rgba[i*4+2]
        if(field?blue>100&&255*red>118.5*blue:red>112)values[i>>3]|=1<<(i&7)
      }
      return values
    }
    town=channel(0,0,image.width/3,image.height/4,false)
    farms=channel(0,image.height/4,image.width,image.height*.75,true)
    canvas.width=0
    landRevision++
    if(nativeBuildings){image.close();return}
    cover.image=image
    cover.needsUpdate=true
  }).catch(error=>console.warn('Ground cover unavailable',error))
  cover.flipY=false
  if(mobile)cover.onUpdate=texture=>texture.image.close()
  return cover
}

export function groundAtlas(renderer){
  let regional=packed?.regional??localWindrush
  function* compileCover(restoring=false){
    const sheets=yield* (packed?packed.plants():paintCover())
    yield* installCover(restoring&&!sheets.decode?null:renderer,sheets,mobile||!!packed)
  }
  function* streets(){
    const bounds=boundsFor(regional)
    const {data,width,height,mask,pixels}=yield* (packed?packed.roads():roadSheet(bounds,regional))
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
  const cover={value:landCover()}
  let generation=0
  function* refresh(restoring=false){
    const current=++generation
    if(restoring){
      cover.value.dispose()
      cover.value=landCover()
    }else regional=false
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
  }
  if(mobile||packed){
    // These two sheets are immutable. Keep only their GPU copies once
    // uploaded and recreate the source pixels after context loss.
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
  vec4 metal=texture(roadStone,vec3(p*.25,0.));
  float grit=metal.a-.5;
  float chips=texture(roadStone,vec3(turn*p*.104,0.)).a-.5;
  float stain=mottled(p*.28)-.5;
  float dust=bank(p*1.74)-.5;
  float shoulder=smoothstep(.015,.06,lanes.r);
  vec4 treatment=groundLayer(land,shoulder,paving.a,growth);
  float street=smoothstep(.10,.23,lanes.r);
  float rut=1.-smoothstep(.03,.12,abs(lanes.r-.79+stain*.06));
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
  float fringe=smoothstep(280.,880.,length(p));
  // The central street atlas has no contribution from farmland.
  if(fringe>0.){
    float heath=.63*mottled(p*.003)+.37*mottled(p*.016);
    vec3 grass=mix(vec3(.14,.19,.074),vec3(.35,.315,.14),heath);
    vec3 woods=vec3(.065,.112,.047)*(.72+.55*mottled(p*.17));
    vec2 valleyUV=clamp((land+vec2(7750.,7500.))/16000.,.001,.999);
    vec3 cover=texture2D(landCover,valleyUV*vec2(1./3.,.25)).rgb;
    // The lower square holds OS enclosures. Divide out the coverage at
    // margins so filtering doesn't turn a narrow verge into a different crop.
    vec3 plot=texture2D(landCover,vec2(valleyUV.x,.25+.75*valleyUV.y)).rgb;
    // Western enclosures share the top row with the Oxford town mask.
    vec2 westUV=(land+vec2(14500.,5000.))/vec2(6750.,5000.);
    if(land.x< -7750.||land.y< -7500.){
      cover=vec3(0.);
      plot=vec3(0.);
      if(all(greaterThanEqual(westUV,vec2(0.)))&&all(lessThan(westUV,vec2(1.))))
        plot=texture2D(landCover,vec2(1./3.,0.)+clamp(westUV,.002,.998)*vec2(2./3.,.25)).rgb;
    }
    vec2 crop=plot.rg/max(plot.b,.01);
    float bearing=crop.y*3.141593;
    float across=dot(land,vec2(cos(bearing),sin(bearing)));
    float grainRows=cos(across*11.)*(1.-smoothstep(.08,.32,fwidth(across)));
    float ridges=cos(across*1.53)*(1.-smoothstep(.6,2.,fwidth(across)));
    vec3 ley=mix(vec3(.083,.155,.046),vec3(.32,.32,.105),smoothstep(0.,.47,crop.x));
    vec3 cereal=mix(vec3(.22,.275,.065),vec3(.56,.392,.132),smoothstep(.49,.75,crop.x));
    vec3 tilth=mix(vec3(.26,.151,.077),vec3(.125,.074,.043),smoothstep(.84,1.,crop.x));
    vec3 arable=mix(cereal,tilth,smoothstep(.78,.87,crop.x));
    arable*=1.+.15*grainRows+.105*ridges;
    vec3 fieldColour=mix(ley,arable,smoothstep(.42,.53,crop.x));
    fieldColour*=.78+.44*heath+stain*.32+dust*.23+grit*.29;
    float margin=smoothstep(.08,.55,plot.b)*(1.-smoothstep(.55,.96,plot.b));
    grass=mix(grass,fieldColour,smoothstep(.31,.76,plot.b));
    grass=mix(grass,woods,margin*(.68+.45*stain));
    float canopy=smoothstep(.035,.49,cover.g)*smoothstep(600.,1050.,length(p));
    vec3 pasture=mix(grass,woods,canopy);
    vec3 town=mix(vec3(.31,.26,.19),vec3(.082,.064,.052),smoothstep(.045,.38,cover.b));
    float townEdge=max(abs(land.x-300.),abs(land.y-400.));
    float distant=1.-smoothstep(2210.,2490.,townEdge);
    grassCover=1.-max(smoothstep(.43,.56,crop.x)*plot.b,cover.r*distant)*fringe;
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
    thatch=grass*(blades+.64*tufts);
    float dry=grass*smoothstep(.11,.48,dust+tufts+.42*stain);
    verge*=1.+thatch*1.02+dry*vec3(.29,.04,-.16);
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
      vec2 uv=(p+.021*vec2(stain,dust))*.25;
      vec2 dir=lanes.b<.167?vec2(0.,1.):lanes.b<.5?vec2(.707107):lanes.b<.833?vec2(1.,0.):vec2(.707107,-.707107);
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
  float dirt=smoothstep(.04,.43,-dust+.52*chips+.14*rut-.18*stain);
  road*=.73+.29*lanes.r-.16*rut+stain*.34+dust*.25+.43*chips;
  road*=1.-vec3(.13,.19,.26)*dirt;
  diffuseColor.rgb=mix(verge,mix(yard*.81,road,street),shoulder);
`
