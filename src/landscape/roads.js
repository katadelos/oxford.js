import {raster} from '../core/raster.js'
import {mobile} from '../core/device.js'
import {plainApron,churchyard,clements} from '../survey/plainSurvey.js'
import {projectAtlas} from './terrain.js'
import {outlines,roads} from '../survey/plan.js'
import * as T from 'three'
import {world,C,S} from '../survey/southRoads.js'
import {setts} from './sett.js'

// Atlas in projected survey coordinates. Red is carriageway profile,
// green selects setts and blue records course direction or yard coverage.
function roadSheet(){
  const canvas=document.createElement('canvas')
  canvas.width=mobile?2024:2944
  canvas.height=mobile?1760:2560
  const g=canvas.getContext('2d')
  g.fillStyle='black'
  g.fillRect(0,0,canvas.width,canvas.height)
  projectAtlas(g)
  function yard(x,z,w,d){
    g.fillStyle='#000064'
    g.fillRect(x,z,w,d)
  }
  yard(-285,-38,180,195)
  yard(-110,-164,223,266)
  yard(-82,-123,153,92)
  yard(-171,56,85,34)
  g.fillStyle='black'
  for(const [x,z,w,d] of [[-60,-107,42,51],[-3,-108,43,58],[-284,15,40,35]])g.fillRect(x,z,w,d)
  g.beginPath()
  for(const p of [[180,184],[217,168],[228,197],[217,212],[187,216]])g.lineTo(...world(...p))
  g.fill()
  function paint(ctx,margin){
    ctx.lineWidth=margin
    ctx.lineJoin='round'
    for(const poly of outlines){
      ctx.beginPath()
      for(const [x,z] of poly)ctx.lineTo(x,z)
      ctx.closePath()
      ctx.fill()
      if(margin)ctx.stroke()
    }
  }
  g.fillStyle=g.strokeStyle='#000064'
  paint(g,5)
  // Gravel and setts between kerbs and irregular plot edges.
  for(const points of [
    // Museum service courts and the Dyson Perrins building site, 1914.
    [[425,-441],[410,-474],[486,-514],[537,-526],[554,-471],[462,-432]],
    [[456,-395],[547,-431],[563,-403],[546,-381],[515,-363],[490,-353],[480,-381]],
    [[567,-391],[618,-420],[630,-408],[577,-380]],
    // Coal delivery and maintenance yards, either side of the Isis.
    [[-221,944],[-195,919],[-168,913],[-153,957],[-115,994],[-149,1013],[-201,992]],
    [[-218,1025],[-153,1038],[-72,1018],[-7,1036],[9,1087],[-116,1114],[-185,1110]],
    [[-11,918],[72,875],[98,862],[142,863],[76,898],[33,927],[9,948]],
    [[380,965],[430,961],[432,981],[398,977],[377,976]],
    [[442,962],[472,965],[476,982],[443,983]],
    [[447,1010],[480,1010],[524,1032],[512,1045],[448,1045]],
    // Boat hauling aprons and the waterworks, outside the filter beds.
    [[897,1384],[907,1378],[922,1397],[912,1406]],
    [[389,1773],[411,1744],[453,1742],[446,1766],[406,1792]],
    // Brewery courts, baking and preserving works, school and railway yards.
    [[-218,417],[-208,360],[-183,365],[-162,366],[-142,362],[-124,429],[-191,429]],
    [[-219,429],[-124,429],[-119,454],[-177,466],[-215,450]],
    [[-309,259],[-189,246],[-178,300],[-241,303],[-243,339],[-309,338]],
    [[-425,268],[-351,260],[-347,293],[-422,296]],
    [[-262,434],[-225,427],[-218,463],[-253,469]],
    [[-422,406],[-378,405],[-374,444],[-419,453]],
    [[-474,269],[-443,265],[-435,454],[-484,463]],
    [[-477,83],[-411,52],[-350,60],[-295,86],[-241,134],[-316,155],[-426,116]],
    // Osney Mill loading court, station cab road and timber yards.
    [[-595,565],[-619,567],[-630,578],[-623,600],[-609,594],[-588,587]],
    [[-581,249],[-550,241],[-550,172],[-576,172]],
    [[-673,314],[-624,305],[-613,347],[-669,356]],
    [[-673,382],[-645,380],[-643,447],[-659,453]],
    [[-681,177],[-662,171],[-652,235],[-677,238]],
    // Rewley station forecourt, coal sidings and the Fisher Row yards
    [[-472,244],[-486,150],[-512,28],[-493,22],[-422,83],[-320,115],[-270,136],[-289,151],[-348,165],[-339,244]],
    [[-338,205],[-343,163],[-270,146],[-293,99],[-263,105],[-198,159],[-181,174],[-210,199],[-284,211],[-316,222]],
    [[-557,-338],[-536,-359],[-505,-314],[-534,-297],[-548,-307]],
    [[-532,-254],[-504,-260],[-475,-229],[-514,-216]],
    [[-585,-744],[-521,-771],[-508,-731],[-551,-706],[-572,-673],[-582,-680]],
    [[-575,-488],[-555,-500],[-534,-432],[-569,-418]],
    [[205,-87],[245,-98],[216,-245],[201,-308],[186,-372],[177,-412],[125,-412],[144,-310],[158,-228],[191,-120]],
    [[262,84],[284,67],[386,43],[457,32],[508,15],[542,-1],[571,10],[506,46],[460,62],[405,78],[350,80],[295,83],[269,91]],
    // Old Schools and the forecourts between the Sheldonian and Clarendon.
    [[541,69],[580,59],[590,101],[551,111]],
    [[498,53],[533,34],[567,25],[583,57],[511,75]],
    [[500,72],[544,61],[550,90],[507,101]],
    [[-57,47],[19,46],[90,53],[88,115],[34,125],[-30,123],[-55,119]],
    [[86,83],[103,80],[115,84],[129,84],[159,69],[164,79],[121,99],[138,125],[126,134],[106,98],[98,89]],
    [[84,114],[123,104],[132,125],[157,120],[189,113],[195,129],[95,151]],
    [[195,110],[245,89],[253,97],[195,124]],
    [[-61,134],[10,146],[37,144],[75,137],[86,152],[28,166],[-62,153]],
    [[-49,-12],[9,-16],[74,-20],[85,-16],[94,-4],[18,2],[-45,4]],
    [[87,-19],[206,-44],[222,-31],[214,-23],[146,-9],[89,-2]]
  ]){
    g.beginPath()
    for(const p of points)g.lineTo(...world(...p))
    g.fill()
  }
  function fillParcel(points,color){
    g.fillStyle=color
    g.beginPath()
    for(const p of points)g.lineTo(...world(...p))
    g.fill()
  }
  g.lineWidth=18
  g.beginPath()
  for(const p of clements[0])g.lineTo(...world(...p))
  g.stroke()
  g.lineCap=g.lineJoin='round'
  for(let band=0;band<14;band++){
    for(const [points,width,stone] of roads){
      const [x,z]=points[0],[u,v]=points.at(-1)
      g.strokeStyle='rgb('+(band?48+band*15:15)+','+(stone?255:0)+','+(Math.abs(u-x)>Math.abs(v-z)?255:0)+')'
      g.lineWidth=band?width*(1-(band-1)/14):width+2.7
      g.beginPath()
      for(const [a,b] of points)g.lineTo(a,b)
      g.stroke()
    }
  }
  fillParcel(plainApron,'#9affff')
  fillParcel(churchyard,'black')
  // Store contact shade in road alpha so the lamp depth map and all
  // survey plates fit within sixteen fragment texture units.
  g.globalCompositeOperation='destination-out'
  g.fillStyle='rgba(0,0,0,.57)'
  paint(g,0)
  return canvas
}

function landCover(){
  const cover=new T.Texture()
  raster(document.getElementById('blend').dataset.cover,mobile?2048:0,3,4).then(image=>{
    cover.image=image
    cover.needsUpdate=true
  }).catch(error=>console.warn('Ground cover unavailable',error))
  cover.flipY=false
  if(mobile)cover.onUpdate=texture=>texture.image.close()
  return cover
}

export function streetAtlas(renderer){
  const atlas=new T.CanvasTexture(roadSheet())
  atlas.flipY=false
  atlas.anisotropy=4
  const cover={value:landCover()}
  function refresh(){
    atlas.image=roadSheet()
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

export const pavingShader=`
  vec2 p=survey.xz;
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
  float fringe=smoothstep(280.,880.,length(p));
  // The central street atlas has no contribution from farmland.
  if(fringe>0.){
    float heath=.63*mottled(p*.003)+.37*mottled(p*.016);
    vec3 grass=mix(vec3(.14,.19,.074),vec3(.35,.315,.14),heath);
    vec3 woods=vec3(.065,.112,.047)*(.72+.55*mottled(p*.17));
    vec2 land=vec2(336.,326.)+mat2(${C},-${S},${S},${C})*(p-vec2(-83.,58.));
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
    turf=mix(turf,mix(pasture,town,cover.r*distant),fringe*.94);
  }

  vec3 yard=vec3(.32,.254,.175)*(1.+grit*.83+stain*.38+dust*.25);
  vec3 verge=mix(turf,yard,smoothstep(.01,.29,lanes.b));
  vec3 gravel=vec3(.37,.305,.227)*(1.+grit*.98+stain*.35+dust*.19);
  vec3 road=mix(gravel,setts.rgb*vec3(1.01,.95,.89),lanes.g);
  road*=.77+.26*lanes.r-.16*rut+stain*.28;
  diffuseColor.rgb=mix(verge,mix(yard*.81,road,street),shoulder);
`
