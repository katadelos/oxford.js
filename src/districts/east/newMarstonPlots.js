import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {run,face,pi,gradedSill,groundLevel,brickHead,iron,slate,sides,stack,oak,trim} from '../../architecture/range.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {facingDepth} from '../../core/facade.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {gardenTree} from '../../landscape/trees.js'
import {azurea,roundHead,attic} from './newMarstonJoinery.js'
import {frontGarden} from './newMarstonEdges.js'
import {plantRows} from './newMarstonFlora.js'

const red=material('brick','#a35b41'),rust=material('brick','#884637')
const stock=material('brick','#be9b6e'),buff=material('brick','#ae855d')
const blue=material('brick','#624b41'),stone=material('ashlar','#cfbe99')
const paints=['#36524a','#64322c','#354955','#514234','#34423d']
const yardEarth={colour:'#a7906c',height:0,priority:8},loam={colour:'#72543b',height:0,priority:6}
const flags={colour:'#b3a483',height:0,priority:12}

const plan='OS 25-inch Headington and Cherwell SP525–531 070–072. POX0081075, 1910–12 district valuation. '
const william=plan+'Kelly’s 1913 New Marston. Headington History census 1901. Street View Dec 2020, May 2022 and Mar 2026.'
const ferry=plan+'Ferry Road and Edgeway Road, Street View March 2026. POX0027704 (1890–1910) local detail analogue.'
const inferred='Completion of marginal plots by 1913, joinery and colour under later alterations, kitchen use, fences, garden planting and yard fittings.'

// The rear kitchens project along one boundary. Their gable is a
// different elevation from the yard-facing cheek. A high wing cuts
// the main roof, a low one ends against the back wall under its eaves.
function scullery(model,rear,wings,id,station,hand,span,length,wall,h,depth,slope,paint){
  const width=Math.min(span*.555,3.09),x=station-hand*(span-width)/2
  const g=face(rear,x,length),door=hand*(width*.5-.674),sill=gradedSill(g,door,.879)
  const height=length>3.44?h-.496:Math.max(2.697,sill+2.374),rise=.377*width
  const base=Math.min(-1.2,sill-.47)
  g.box(-hand*facingDepth/2,(height+base)/2,-(length+facingDepth)/2,
    width-facingDepth,height-base,length-facingDepth,wall)
  g.block(0,-length/2,width,length)
  gableFace(g,{width,base,eaves:height,rise,wall})
  const end=model.elevation(id+'-kitchen',g,{width,base,top:height+rise,wall})
  const cheek=model.elevation(id+'-return',face(g,hand*width/2,-(length+facingDepth)/2,hand*pi/2),
    {width:length-facingDepth,base,top:height,wall,skin:true})
  end.door({id:'yard',x:door,width:.879,height:1.986,sill,kind:'boarded',paint})
  if(length>1.81)sash(cheek,'sink',0,1.488,Math.min(1.156,length-.73),1.114,2)
  if(length>3.44)sash(end,'bedroom',0,height-1.083,1.032,1.232)
  if(length>5.25)sash(cheek,'stair',-hand*length*.261,3.126,.716,1.126)
  for(const k of sides)g.beam(k*width/2,height+.009,.066,0,height+rise+.017,.066,.087,trim)
  const lap=Math.max(0,(height+rise-h)/slope+.056)
  wings.push({x:-x,z:-depth-(length+.099-lap)/2,y:height+.041,
    width:length+.099+lap,depth:width,rise,yaw:pi/2})
  return x+door
}

function sash(f,id,x,y,width,height,lights=1){
  f.opening({id,kind:'sash',x,y,width,height,lights,rows:2})
}

function head(f,x,y,w,wall){
  if(wall===stock||wall===buff)brickHead(f,x,y,w,rust.tint)
  else f.box(x,y+.098,.026,w+.246,.196,.156,stone)
}

function frontage(f,style,id,x,w,hand,h,wall,paint){
  const arch=style==='round'||style==='attics'
  const bay=['bay','attics','double','square','round-bay'].includes(style)
  const lined=arch||style==='round-bay'
  const broad=w>7.47
  const gate=broad?x:x+hand*(w/2-(lined?.778:1.026))
  const light=x-hand*w*(broad?.269:.169)
  const sill=gradedSill(f,gate,.967,.117)
  f.door({id:id+'-door',x:gate,sill,width:.967,height:1.994,paint,z:lined?-.088:-.064,
    fanlight:lined?'round':'square',fanHeight:lined?.557:.297})
  if(lined)roundHead(f,gate,sill+2.071,.967)
  else head(f,gate,sill+2.344,1.024,wall)

  if(bay){
    const width=Math.min(2.433,w*.489),projection=style==='square'?.719:.833
    const tiers=[{y:1.497,height:1.483}]
    if(style==='double')tiers.push({y:h-1.216,height:1.454})
    const top=style==='double'?h-.34:2.477
    const frontWidth=style==='square'?width:width*.527
    f.bay({id:id+'-bay',x:light,width,projection,frontWidth,lights:style==='square'?2:1,
      base:-.61,top,tiers,plinth:wall.tint,surround:stone,courses:style==='double'?[2.616]:[],
      roof:style==='double'?null:{colour:slate,out:.094,y:top+.087,thickness:.046,
        ridge:[[-frontWidth*.313,top+.552,0],[frontWidth*.313,top+.552,0]]}})
    f.block(light,projection/2,width,projection)
  }else{
    const width=style==='veranda'?1.481:Math.min(1.315,w*.277)
    sash(f,id+'-parlour',light,1.437,width,1.451,width>1.226?2:1)
    head(f,light,2.164,width,wall)
  }
  if(broad){
    const second=2*x-light
    sash(f,id+'-study',second,1.437,1.402,1.451,2)
    head(f,second,2.164,1.402,wall)
    sash(f,id+'-east',second,h-1.171,1.029,1.384)
    head(f,second,h-.479,1.029,wall)
  }
  const twin=style!=='plain'&&style!=='veranda'&&w>4.504
  if(style!=='double'){
    const u=twin?light:x-hand*Math.min(.525,w*.112)
    sash(f,id+'-chamber',u,h-1.171,1.029,1.384)
    head(f,u,h-.479,1.029,wall)
  }
  if(twin){
    const v=gate-hand*(lined?.286:.052)
    sash(f,id+'-boxroom',v,h-1.171,.894,1.384)
    head(f,v,h-.479,.894,wall)
  }
  return gate
}

function porch(f,houses){
  const w=f.w
  f.box(0,2.642,.521,w+.088,.103,1.224,slate,0,0,.25)
  f.box(0,2.453,1.113,w+.109,.137,.108,trim)
  for(let j=0;j<=houses;j++){
    const x=(j/houses-.5)*w+(j===0?.12:j===houses?-.12:0)
    const low=groundLevel(f,x,1.053)
    f.box(x,(2.44+low)*.5,1.053,.091,2.51-low,.091,trim)
    for(const k of sides)if(j+k>=0&&j+k<=houses)
      f.beam(x,2.031,1.053,x+k*.457,2.43,1.053,.073,trim)
    f.beam(x,2.034,1.053,x,2.62,.454,.071,trim)
    f.obstacle(x,1.053,.101,.101)
  }
}

// Keep the stone paving by the house, then close board, then a lighter
// fence along the kitchen beds. Break at the terrain, not at a fixed y.
function partition(a,b,solid){
  const f=run(...a,...b),n=Math.ceil(f.w/2.37),step=f.w/n
  for(let j=0;j<n;j++){
    const u=j*step-f.w/2,v=u+step
    const low=groundLevel(f,u,0),high=groundLevel(f,v,0)
    f.box(u,low+.562,0,.111,1.425,.117,oak)
    if(solid){
      f.box((u+v)/2,(low+high)/2+.469,0,step,1.474,.082,'#765c44')
      f.box((u+v)/2,(low+high)/2+1.234,0,step,.067,.131,'#967451')
    }else{
      for(const y of [.451,1.017])f.beam(u,low+y,0,v,high+y,0,.066,'#806449')
    }
  }
  f.obstacle(0,0,f.w,.113)
}

function garden(s,f,x,w,depth,back,length,door,seed,first,last,broad,enclosed){
  const lo=x-w/2,hi=x+w/2
  const yard=Math.max(length+1.833,Math.min(4.85,back*.457))
  const p=(u,d)=>f.survey(u,-depth-d)
  const strip=(u,v,d,e)=>[p(u,d),p(v,d),p(v,e),p(u,e)]
  parcel(strip(lo,hi,.01,yard),yardEarth)
  parcel(strip(lo,hi,yard,back),lawn)
  const walk=x+Math.sign(door-x)*.381
  path([p(door,length+.045),p(door,length+.897),p(walk,yard),p(walk,back-.824)],.756,flags)
  for(const u of last?[lo,hi]:[lo]){
    if(first&&u===lo)continue
    partition(p(u,0),p(u,yard),true)
    partition(p(u,yard),p(u,back),false)
  }
  if(enclosed)partition(p(lo,back),p(hi,back),false)
  // Open, low coal shelter against the boarded end. Leave the yard
  // door, the step into the paths and the narrowest side light clear.
  if(seed%3===0&&back>yard+3.84){
    const u=x-Math.sign(walk-x)*(w/2-.743),z=-depth-yard+.614
    const y=groundLevel(f,u,z)
    for(const k of sides)f.box(u+k*.603,y+.499,z,.077,1.387,1.14,'#604b39')
    f.box(u,y+.53,z-.554,1.24,1.494,.085,oak)
    f.box(u,y+1.228,z,1.418,.094,1.255,slate,0,0,.154)
    f.box(u,y+.133,z+.511,1.207,.386,.069,'#85684e')
    f.ball(u,y+.268,z,.556,.267,.461,'#423f3c')
    f.obstacle(u,z,1.274,1.107)
  }
  const edge=walk>x?lo+.363:hi-.363,k=walk>x?1:-1
  if(back-yard>4.25){
    const end=back>15?back-5.47:back-.743
    const beds=Math.max(1,Math.round((end-yard)/4.62))
    const step=(end-yard)/beds
    for(let j=0;j<beds;j++){
      const a=yard+step*j+.38,b=yard+step*(j+1)-.206
      parcel(strip(edge,walk-k*.594,a,b),loam)
      if((j+seed)%3===1)continue
      const drills=Math.max(1,Math.floor((Math.abs(walk-edge)-.59)/.57))
      for(let i=0;i<drills;i++){
        const X=edge+k*(i+.5)*.578
        for(let d=a+.336+i*.096;d<b-.145;d+=.647){
          const z=-depth-d
          broad.push({x:X,z,y:groundLevel(f,X,z),yaw:X*.53+d*1.93})
        }
      }
    }
  }
  if(back>15&&seed%3!==0)
    gardenTree(s,...p(edge+k*.83,back-3.133),3.59+seed%4*.54,0x6d793d)
}

// OS front in survey metres, dwellings, depth, ridge, individually
// stepped kitchen projections, forecourt and rear strip, stock and face.
// When two rows abut only one fence occupies the shared boundary.
// Handedness refers to the first entrance as seen from the street.
function ranges(s,prefix,source,rows){
  for(const row of rows){
    const [name,a,b,A,B,houses,depth,ridge,returns,z,back,wall,style,firstHand=1]=row
    const f=run(a,b,A,B),w=f.w/houses
    const rise=Math.min(ridge*.309,depth*.342),h=ridge-rise,slope=2*rise/depth
    const cover=style==='villa'?'#996342':slate
    const id=prefix+name
    const left=rows.some(r=>r!==row&&Math.hypot(r[3]-a,r[4]-b)<.12)
    const right=rows.some(r=>r!==row&&Math.hypot(r[1]-A,r[2]-B)<.12)
    const wings=[],openings=[],broad=[]
    // The short plots open on to shared ground. Keep a low fence
    // there. The other gardens already end against mapped hedges.
    const enclosed=source===ferry&&!name.startsWith('north')
    const {model,front,rear,ends}=streetRange({id,period:1913,source,inferred,depth,eaves:h,from:[a,b],to:[A,B],
      wall,roof:{kind:'pitched',rise,cover},gableEnds:sides},f,(g,{eaves})=>{
        wings.push({y:eaves+.02-slope*.115,width:g.w+.092,depth:depth+.23,z:-depth/2,rise:rise+slope*.115})
      })
    for(const k of sides){
      const end=ends[k]
      if(k===-1?left:right)continue
      for(const j of sides)end.beam(j*(depth/2+.069),h,.097,0,ridge+.021,.097,.109,trim)
      if(w>5.43&&style!=='villa'){
        sash(end,'landing',-k*depth*.166,3.267,.782,1.242)
        sash(end,'pantry',k*.184*depth,1.446,.814,1.027,2)
      }
      end.box(0,h+.641,.024,.345,.518,.038,oak)
      for(let j=-2;j<=2;j++)end.box(0,h+.657+j*.099,.054,.376,.036,.061,wall.tint)
    }
    for(const p of [front,rear]){
      p.box(0,h-.078,.133,p.w,.131,.126,iron)
      if(style!=='villa'){
        const x=p.w/2-.127
        p.cyl(x,h/2,.092,.049,.049,h,iron,7)
        p.beam(x,.178,.093,x,.054,.291,.087,iron)
        p.course({y:.267,height:.167,z:.019,depth:.095,material:blue})
      }
    }
    if(style==='veranda')porch(front,houses)
    if(['attics','round','round-bay'].includes(style)){
      front.course({y:h-1.96,z:.014,height:.163,depth:.059,material:rust})
      front.course({y:h-.275,z:.018,height:.116,depth:.062,material:rust})
    }
    for(let j=0;j<houses;j++){
      const hand=firstHand*(j%2?-1:1),x=(j+.5)*w-f.w/2
      const seed=Math.round(a+3*Math.abs(b))+j,paint=paints[seed%paints.length],key='house-'+(j+1)
      const gate=style==='villa'?azurea(front,h,depth,ridge):frontage(front,style,key,x,w,hand,h,wall,paint)
      model.part(key,{kind:'house',x,y:h*.5,width:w,height:h,door:gate})
      if(style==='attics')openings.push(attic(model,f,key+'-attic',x-hand*w*.174,h+.02,slope))
      if(j%2===0){
        const paired=j+1<houses,centre=x+(paired?w/2:-hand*(w*.5-.592))
        stack(f,centre,ridge-.473,-depth/2,paired?4:2,wall===stock?buff:rust)
      }
      const shared=firstHand===1&&['attics','round','round-bay'].includes(style)
      if(!shared)frontGarden(s,f,x,w,gate,z,seed)
      else{
        const centre=x+hand*w/2
        if(j%2===0)frontGarden(s,f,centre,2*w,centre,z,seed)
        path([f.survey(centre,1.245),f.survey(gate,.417),f.survey(gate,.056)],.822,flags)
      }
      const length=returns[j]
      let door
      if(length){
        door=-scullery(model,rear,wings,key,-x,hand,w,length,wall,h,depth,slope,paint)
        const light=-x+hand*w*.276
        sash(rear,key+'-dining',light,1.448,1.023,1.275,2)
        sash(rear,key+'-bedroom',light,h-1.176,.936,1.246)
        if(length<=3.44)sash(rear,key+'-back',-x-hand*w*.222,h-1.176,.852,1.246)
      }else{
        door=x+hand*w*.249
        rear.door({id:key+'-yard',x:-door,sill:gradedSill(rear,-door,.925),width:.925,height:2.014,
          kind:'boarded',paint})
        for(const [k,y] of [1.446,h-1.17].entries())
          sash(rear,key+'-back-'+k,-x+hand*w*.193,y,1.161,1.345,2)
      }
      garden(s,f,x,w,depth,back,length,door,seed,j===0&&left,j===houses-1,broad,enclosed)
    }
    plantRows(f,broad,[],[])
    roofPlanes(f,{wings,openings,colour:cover,thickness:.083})
  }
}

// SP 528–531 070. Headington History, 1901 census (48 occupied in
// William Street) and Kelly's 1913 entries 44–47 establish a lived-in
// street, not a numbering scheme. Labels below describe ranges. Modern
// dormers, roof lights, garages and 20th-century infill omitted.
// Earth SP52970 07008, 0:90 / 175:35, fixes the tile break and two
// transverse roofs beside Azurea, and separates the red pair uphill.
// EA DSM minus DTM in the earlier survey gave the south ridge c.7.2 m.
export function newMarstonPlots(s,street){
  ranges(s,street.william,william,[
    ['north-1',1879.8,-519.1,1893.44,-520.54,3,8.91,7.81,[1.94,2.08,1.52],2.81,27,stock,'bay'],
    ['north-2',1893.44,-520.54,1902.5,-521.5,2,8.76,7.75,[2.14,1.76],2.81,28,buff,'bay',-1],
    ['north-3',1904.3,-521.6,1908.7,-522.1,1,6.75,7.64,[0],2.74,29,buff,'plain'],
    ['north-4',1915.1,-522.2,1922.8,-522.94,1,6.91,7.56,[0],2.97,31,rust,'square'],
    ['north-5',1940.8,-524.4,1949.8,-525.3,2,6.48,7.68,[4.65,5.731],2.64,31,buff,'plain',-1],
    ['north-6',1949.8,-525.3,1958.9,-526.21,2,6.48,7.68,[4.56,4.41],2.64,31,stock,'plain'],
    ['north-7',1958.9,-526.21,1967.44,-527,2,6.5,7.86,[3,3.13],2.7,29,red,'veranda'],
    ['north-8',1967.84,-527.2,1977.95,-528.26,2,7.84,8.11,[5.54,4.866],2.52,27,stock,'bay',-1],
    ['north-9',1995.6,-533.47,2006.9,-534.79,2,9.11,8.66,[4.18,3.979],5.87,29,stock,'square',-1],
    ['north-10',2017.66,-534.96,2030.3,-536.28,2,9.32,8.32,[2.75,2.78],4.08,28,stock,'round'],
    ['north-11',2030.3,-536.28,2049.91,-538.3,4,9.29,8.13,[3.68,3.48,3.6,4.012],4.08,28,stock,'round'],
    ['north-12',2071.79,-544.03,2089.65,-545.96,3,6.46,7.71,[2.7,3.5,2.514],4.28,28,stock,'bay',-1],
    ['north-13',2089.65,-545.96,2099.43,-547.11,2,7.1,7.92,[2.85,2.31],4.17,30,buff,'round-bay'],
    ['north-14',2102.04,-548.03,2115.81,-549.59,2,6.79,8.26,[4.611,6.87],3.98,29,rust,'square'],
    ['south-1',1887.43,-503.84,1875.85,-502.53,2,7.2,7.51,[5.94,5.64],2.63,27,red,'bay'],
    ['south-2',1898.1,-504.93,1888.71,-503.95,2,8.49,7.65,[5.28,4.776],2.61,26,stock,'bay',-1],
    ['south-3',1906.72,-505.87,1898.46,-504.96,2,9.35,7.26,[2.97,2.812],2.84,27,buff,'plain'],
    ['south-4',1919.53,-507.11,1906.72,-505.87,3,8.69,7.56,[4.33,4.17,2.396],2.71,27,red,'plain'],
    ['south-5',1940.3,-509.7,1924.22,-507.84,3,7.83,7.74,[3.49,4.11,3.72],2.48,28,stock,'bay'],
    ['south-6',1950.36,-510.8,1940.3,-509.7,2,5.88,7.33,[4.82,4.67],2.41,29,stock,'bay',-1],
    ['dormers',1969.56,-513.01,1960.4,-512,2,7.52,8.413,[4.72,4.26],2.621,27,stock,'attics'],
    ['azurea',1974.52,-513.51,1969.56,-513.01,1,7.62,8.51,[4.93],2.64,30,red,'villa'],
    ['red-pair',1985.03,-514.6,1975.1,-513.567,2,7.21,7.68,[5.546,6.23],2.64,29,rust,'square'],
    ['south-10',2014.86,-519.18,2005.2,-518.04,1,8.45,8.12,[3.69],2.05,29,stock,'double',-1],
    ['south-11',2023.1,-519.62,2017.37,-519.1,1,7.86,7.98,[9.72],2.02,30,red,'bay'],
    ['south-12',2045.9,-522.3,2034.88,-521.07,2,7.5,7.31,[4.54,5.23],2.25,30,stock,'double'],
    ['south-13',2056.92,-523.4,2045.9,-522.3,2,7.24,7.83,[4.14,4.23],2.51,30,buff,'double',-1],
    ['south-14',2089.76,-526.58,2072.11,-524.73,3,8.21,8.29,[3.14,2.3,3.439],3.1,30,stock,'square'],
    ['south-15',2110.21,-529.39,2096.68,-527.85,2,8.65,8.33,[2.91,3.2],2.14,30,stock,'bay',-1],
    ['south-16',2121.34,-532.98,2116.29,-532.38,1,9.56,8.19,[5.37],1.48,30,buff,'plain']
  ])

  // POX0081075 (DSCF4043). Distinguish the sold strips from actual
  // roofs. Omit the long hipped pairs now towards the river, and
  // leave 117 and 255 on the south, 272 across the way, in grass.
  // Pecked lines on the later Cherwell plate are especially faint
  // west of the mission. Kitchen returns there are less certain.
  ranges(s,street.ferry,ferry,[
    ['north-1',1585.5,-665.18,1593.78,-658.92,1,8.33,7.75,[5.67],2.44,10,rust,'bay'],
    ['north-2',1596.4,-655.09,1605.46,-648.08,2,8.92,7.91,[1.4,1.176],2.17,10.57,stock,'plain'],
    ['north-3',1632.87,-624.64,1638.31,-620.42,1,10.63,8.15,[0],2.8,10,rust,'bay',-1],
    ['north-4',1639.45,-618.45,1655.54,-606.44,4,9.47,8,[2.23,2,2.3,2.51],2.43,10.25,stock,'plain'],
    ['north-5',1667.12,-597.06,1678.65,-588.34,3,8.62,7.41,[3.74,3.45,3.49],2.5,9.47,buff,'veranda'],
    ['north-6',1704.84,-575.38,1713.11,-570.46,2,9.84,8.46,[2.73,1.54],2,9.45,red,'plain'],
    ['north-7',1736.89,-557.65,1742.33,-554.71,1,8.19,7.93,[1.96],2.3,9.41,stock,'bay',-1],
    ['north-8',1744.24,-553.9,1762.49,-544.58,4,8.92,7.92,[3.17,2.09,3.2,2.8],2.34,9.16,buff,'bay'],
    ['north-9',1764.3,-543.99,1774.49,-539.56,2,9.31,8.31,[2.76,2.29],2.36,8.74,stock,'round-bay'],
    ['south-1',1597.5,-635.68,1593.71,-638.62,1,8.64,7.59,[1.74],2.23,9,rust,'plain'],
    ['south-2',1644.6,-600,1621.55,-617.43,6,8.17,7.92,[2.95,2.95,2.61,2.61,2.79,2.79],2.28,8.21,stock,'plain'],
    ['south-3',1651.38,-594.24,1646.17,-598.27,1,8.43,7.98,[1.18],2.07,8,red,'bay',-1],
    ['south-4',1666.24,-581.82,1657,-588.52,2,8.81,8.07,[4.18,2.1],2.47,7.52,stock,'bay'],
    ['south-5',1690.2,-565.17,1669.25,-579.61,5,8.58,8.07,[2.97,2.97,2.7,2.7,2.9],2.36,8.06,red,'plain',-1],
    ['south-6',1703.91,-556.74,1696.26,-561.41,2,10.35,7.95,[2.47,2.35],2.08,10.08,buff,'plain'],
    ['south-7',1723.51,-546.69,1715.53,-551.14,2,7.69,7.89,[5.09,4.34],2.34,9,red,'bay'],
    ['south-8',1737.82,-539.68,1724.78,-546.21,2,8.27,8.16,[4.85,3.596],2.17,9.34,red,'double'],
    ['south-9',1745.31,-531.27,1740.16,-533.85,1,9.37,8.15,[1.46],2.28,10,stock,'bay']
  ])
  ranges(s,street.edgeway,ferry,[
    ['west',1588.15,-709.27,1572.7,-721.24,4,7.91,7.51,[2.86,2.75,2.31,2.16],2.23,8,stock,'veranda'],
    ['detached',1614.31,-692.14,1609.03,-696.08,1,10.47,8.22,[1.32],2.09,9,rust,'bay'],
    ['cottages',1679.21,-644.41,1669.65,-651.16,2,9.07,7.94,[2.59,2.21],2.12,8.88,stock,'bay'],
    ['middle',1688.2,-637.91,1679.39,-644.21,2,9.68,8.08,[1.69,1.59],2.29,8.32,red,'plain'],
    ['mission-west',1719.32,-615.53,1702.16,-627.43,5,7.64,7.79,[2.64,2.34,2.74,2.39,2.67],2.44,8.43,stock,'plain'],
    ['mission-east',1738.26,-600.18,1729.85,-605.87,2,10.41,8.19,[1.77,1.62],2.08,7.1,stock,'square'],
    ['east',1801.13,-578.69,1774.1,-584.16,6,9.78,7.81,[2.75,2.36,2.82,2.12,2.7,2.77],1.55,10.67,buff,'plain'],
    ['end',1808.64,-576.99,1801.56,-578.44,2,9.37,7.73,[0,0],1.6,10.83,rust,'plain']
  ])
}
