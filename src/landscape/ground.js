import {raster} from '../core/raster.js'
import {mobile} from '../core/device.js'
import {extent} from '../data/heights.js'
import * as T from 'three'
import {setts} from './sett.js'
import {roadSheet} from './roads.js'
import {compileCover} from './cover.js'

export let landRevision=0
const [west,north,step,cols,rows]=extent
let access,farms,town
export function landUse(x,z,a,b){
  const i=Math.floor((x-west)*access.width/(step*(cols-1)))
  const j=Math.floor((z-north)*access.height/(step*(rows-1)))
  if(i>=0&&j>=0&&i<access.width&&j<access.height){
    const code=access.mask[j*access.width+i]
    if(code)return code
  }
  if(!farms)return 0
  const u=(a+7750)/16000,v=(b+7500)/16000
  const tile=Math.floor(u*1024)+1024*Math.floor(v*1024)
  if(town[tile]>112&&Math.abs(a-300)<2450&&Math.abs(b-400)<2450)return 1
  return farms[tile]>118?1:0
}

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
      const values=new Uint8ClampedArray(1024*1024)
      for(let i=0;i<values.length;i++)
        values[i]=field?(rgba[i*4+2]>100?255*rgba[i*4]/rgba[i*4+2]:0):rgba[i*4]
      return values
    }
    town=channel(0,0,image.width/3,image.height/4,false)
    farms=channel(0,image.height/4,image.width,image.height*.75,true)
    landRevision++
    cover.image=image
    cover.needsUpdate=true
  }).catch(error=>console.warn('Ground cover unavailable',error))
  cover.flipY=false
  if(mobile)cover.onUpdate=texture=>texture.image.close()
  return cover
}

export function groundAtlas(renderer){
  function streets(){
    const {canvas,mask}=roadSheet()
    access={width:canvas.width,height:canvas.height,mask}
    landRevision++
    return canvas
  }
  compileCover()
  const atlas=new T.CanvasTexture(streets())
  atlas.flipY=false
  atlas.anisotropy=4
  const cover={value:landCover()}
  function refresh(){
    compileCover()
    atlas.image=streets()
    atlas.needsUpdate=true
  }
  if(mobile){
    // These two sheets are immutable. Keep only their GPU copies once
    // uploaded and recreate the source pixels after context loss.
    atlas.onUpdate=texture=>{texture.image.width=0}
    renderer.domElement.addEventListener('webglcontextrestored',()=>{
      refresh()
      cover.value=landCover()
    })
  }
  return {atlas,stone:setts(),cover,refresh}
}

export const groundShader=`
  vec2 p=survey.xz;
  vec2 land=surveyGrid(p);
  float growth;
  vec4 treatment=groundLayer(land,growth);
  vec2 roadUV=atlasUV(p);
  vec4 paving=texture2D(roadMap,roadUV);
  vec3 lanes=paving.rgb;
  if(any(lessThan(roadUV,vec2(0.)))||any(greaterThan(roadUV,vec2(1.))))lanes=vec3(0.);
  vec2 uv=mix(p,p.yx,step(.5,lanes.b))*.25;
  vec4 setts=texture2D(roadStone,uv);
  float grit=setts.a-.5;
  float stain=mottled(p*.28)-.5;
  float dust=mottled(p*2.)-.5;
  float shoulder=smoothstep(.015,.06,lanes.r);
  float street=smoothstep(.10,.23,lanes.r);
  float rut=1.-smoothstep(.03,.12,abs(lanes.r-.79+stain*.06));
  vec3 turf=mix(vec3(.085,.12,.042),vec3(.30,.285,.115),.52+stain*.65+dust*.28);
  turf*=1.+grit*.63;
  float grassCover=1.;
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

  vec3 yard=vec3(.32,.254,.175)*(1.+grit*.83+stain*.38+dust*.25);
  vec3 verge=mix(turf,yard,smoothstep(.01,.29,lanes.b));
  // Authored ground replaces the generalised yard or farmland. Streets
  // keep their camber, ruts and stonework across every underlying surface.
  vec3 paint=treatment.rgb*(1.+.32*stain+.23*dust+.29*grit);
  verge=mix(verge,paint,treatment.a);
  grassCover=mix(grassCover*(1.-smoothstep(.01,.29,lanes.b)),growth,treatment.a);
  float thatch=0.;
  vec2 size=vec2(textureSize(planting,0).xy);
  vec2 leaves=p*.48*size.x/size;
  vec2 bladeDx=dFdx(leaves),bladeDy=dFdy(leaves);
  if(grassCover>.01 && shoulder<.99){
    thatch=grassCover*(1.-shoulder)*(textureGrad(planting,vec3(leaves,0.),bladeDx,bladeDy).r-.5);
    verge*=1.+thatch*.87;
  }
  vec3 gravel=vec3(.37,.305,.227)*(1.+grit*.98+stain*.35+dust*.19);
  vec3 road=mix(gravel,setts.rgb*vec3(1.01,.95,.89),lanes.g);
  road*=.77+.26*lanes.r-.16*rut+stain*.28;
  diffuseColor.rgb=mix(verge,mix(yard*.81,road,street),shoulder);
`
