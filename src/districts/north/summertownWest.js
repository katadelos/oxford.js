import * as T from 'three'
import {profiledStreet} from '../../survey/streetProfile.js'
import {world} from '../../survey/southRoads.js'
import {site} from '../../core/site.js'
import {parcel,path,lawn,bed,oval,gravel} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {lamp} from '../central/pavement.js'
import {run,face,shell,pitch,stack,sash,opening,door,arch,ash,trim,brick,oak,gilt,iron,slate,sides,pi} from '../central/highSouthStone.js'
import {stEdwardsSchool,schoolWalks} from './stEdwardsSchool.js'

// Summertown, c.1914. The COS:995.238 1:500 index ends south of this
// area. Follow the 25-inch plates SP 506 083 to SP 502 096, including
// the bend at the school entrance. The parallel dotted lines thin out
// beside the playing fields and at the rural end. Kerbs here and across
// inscriptions are inferred. Preserve the broad eastern tree verge.
export const woodstockNorth=profiledStreet([
  [-309,-1800,11,3.2,3.2],[-315.5,-1831,10.7,3.3,3.1],[-323,-1868,10.6,3.2,3.2],
  [-324.2,-1875,10.6,3.2,3.2],[-326.5,-1888,10.6,3.2,3.1],[-330,-1906.5,10.4,3.1,3.2],[-331.4,-1945,10.1,3.1,3.4],
  [-334.2,-1980,10.3,3.1,3.2],[-338,-2015,10.3,3.3,3.3],[-343,-2050,10.4,3.4,3.3],
  [-353.4,-2102,10.4,3.3,3.2],[-369,-2128,10.1,2.8,3],[-378,-2160,10.4,3,3.1],
  [-388,-2186,10.7,3.1,3.1],[-400,-2218,10.6,3,3.2],[-415.7,-2247,10.5,3.1,3.1],
  [-427.3,-2272,10.8,3.1,3.2],[-438,-2295,10.6,2.9,3.3],[-460.2,-2329,10.9,2.3,3.1],
  [-468.8,-2345,10.9,2.1,3.1],[-482.3,-2372,10.9,2,3.2],[-499.8,-2407.6,10.5,2,2.8],
  [-522.1,-2452.3,10.9,2,3.2],[-544,-2496,10.4,2,3.4],[-556,-2520,10.1,1.9,3.1],
  [-572.5,-2554,10.8,2,3.1],[-591,-2588,11.3,2.1,3],[-607.4,-2615,11.2,2.2,3],
  [-620.7,-2641,10.7,2.2,3.2],[-629.2,-2661,10.2,2,3.1],[-644.1,-2699,10.1,2.1,3],
  [-657,-2736,10.7,2.2,3.2],[-664.3,-2756,11.3,2.3,3.3],[-679,-2801,11.4,2.3,3.2],
  [-691.4,-2849,11.3,2.4,3.2],[-701,-2891,11,2.3,3.1],[-713.8,-2927,10.8,2.3,3],
  [-731,-2964,10.5,2.4,2.8],[-750,-2995,10.6,2.4,2.9],[-771,-3031,11,2.4,3],
  [-795,-3071,11,2.3,3],[-822,-3116,10.9,2.1,2.6],[-845,-3144,10.5,2,2.2],
  [-869,-3164,10.4,2,2.1],[-915,-3197,10,1.8,2],[-963,-3235,9.6,1.7,1.9],
  [-1013,-3272,8.2,1.2,1.4]
],true)

// George Street to the north, Stratfield Road to the south on the
// mosaic. These offset junctions remain distinct in the c.1905
// westward South Parade photograph in Oxford History, Old Oxford.
const middle=profiledStreet([
  [-364,-2595,6.4,1.77,1.88],[-374,-2613,6.1,1.82,1.79],[-386,-2639,5.9,1.8,1.74],
  [-399,-2665,5.8,1.74,1.6],[-415,-2696,5.8,1.65,1.7],[-427,-2726,5.7,1.55,1.59],
  [-440,-2761,5.6,1.43,1.48],[-454,-2789,5.4,1.42,1.58],[-475,-2831,5.6,1.5,1.66],
  [-489,-2860,5.8,1.65,1.65],[-510,-2905,5.5,1.6,1.57],[-531,-2942,5.4,1.44,1.46],
  [-552,-2977,5.6,1.45,1.6],[-565,-2995,5.5,1.33,1.44],[-585,-3033,5.3,1.3,1.37],
  [-599,-3070,5.3,1.26,1.31]
],false)
const stratfield=profiledStreet([
  [-348,-2602,7.2,1.82,1.94],[-340,-2583,7,1.9,2.1],[-326,-2546,7.2,2.1,2.2],
  [-310,-2505,7.4,2.2,2.1],[-290,-2458,7.2,2.1,2.2],[-279.5,-2423,7.1,1.98,2],
  [-272,-2389,7.1,1.93,1.97],[-264,-2357,7.1,2,2]
],false)
const parade=profiledStreet([
  [-544,-2496,8.5,1.87,1.9],[-521,-2509,8.4,1.73,1.9],[-492,-2524.7,8.4,1.78,1.85],
  [-454,-2545,8.3,1.85,1.92],[-421,-2563,8.2,1.91,1.92],[-393.5,-2577.4,8,1.93,2],
  [-364,-2595,6.1,1.65,1.67]
],false)

// The mosaic predates Osberton Road and shows Bates's nursery.
// The 1911 OS 6-inch revision (The Lodge Heritage Impact Statement,
// Jan 2022, p.10) gives the new terrace lengths and the detached
// plots across Woodstock Road. Kerbs in these streets are estimates.
const osberton=profiledStreet([
  [-644.1,-2699,6.3,1.81,1.91],[-608,-2717,6.1,1.82,1.88],[-572,-2734.5,6.2,1.88,1.82],
  [-519,-2759,6.3,1.91,1.84],[-478,-2778,6.2,1.89,1.84],[-454,-2789,6.2,1.89,1.85]
],false)
const oakthorpePlace=profiledStreet([
  [-292,-2348,5.1,1.68,1.74],[-284,-2313,5,1.57,1.68],[-277,-2280,5,1.63,1.65],[-271,-2254,5.1,1.72,1.73]
],false)

export const westRoads=[woodstockNorth,middle,stratfield,parade,osberton,oakthorpePlace,
  // The northern tracks remain between hedges and scattered villas.
  [[[-750,-2995],[-680,-3031],[-599,-3070],[-519,-3115],[-410,-3169]],5.8,false],
  [[[-795,-3071],[-761,-3095],[-716,-3122],[-669,-3153],[-637,-3179],[-589,-3191],[-537,-3201],[-494,-3239],[-454,-3266]],4.2,false],
  [[[-669,-3153],[-641,-3113],[-612,-3091],[-602,-3074],[-599,-3070]],1.52,false],
  [[[-565,-2995],[-494,-3033],[-459,-3041],[-435,-3019],[-350,-3045]],2.04,false],
  // The dotted carriage drive ends in the court at Henley House.
  [[[-701,-2891],[-673,-2905],[-651,-2919]],3.12,false],
  [[[-664.3,-2756],[-609,-2785],[-565,-2810],[-514,-2824],[-508,-2838]],2.94,false],
  [[[-620.7,-2641],[-651,-2622],[-695,-2595],[-722,-2578]],3.17,false],
  [[[-324.2,-1875],[-352,-1868],[-370,-1863],[-383,-1851]],3.01,false],
  [[[-353.4,-2102],[-391,-2089],[-418,-2076],[-440,-2045],[-450,-1998]],4.24,false],
  [[[-450,-1998],[-467,-2011],[-506,-1993],[-568,-1966],[-627,-1936]],3.8,false],
  [[[-467,-2011],[-488,-2027],[-515,-2057],[-540,-2091],[-561,-2110],[-611,-2137],[-694,-2093],[-719,-2079]],3.47,false],
  ...schoolWalks]
export const westViews=[
  ['St Edward’s School',-504,-2405.5,63,1.7,7],
  ['St Edward’s Quad',-469,-2416,39,1.7,12],
  ['St Edward’s Chapel',-451,-2449,29,1.7,21],
  ['The Red Lion, Summertown',-547,-2503,351,1.7,7],
  ['The Avenue, Summertown',-558,-2814,66,1.7,6],
  ['The Lodge, Summertown',-581,-2923,62,1.7,8],
  ['SS Gregory and Augustine',-801,-3093,71,1.7,12],
  ['South Parade shops',-345,-2604,242,1.7,4],
  ['Osberton Road',-588,-2716,73,1.7,6],
  ['Middle Way',-384,-2635,332,1.7,7],
  ['Stratfield Road',-300,-2481,202,1.7,6],
  ['Woodstock Road north',-331,-1936,357,1.7,7],
  ['Summertown Brickworks',-480,-2022,294,1.7,5],
  ['St Edward’s from above',-557,-2281,33,127,-34]
]

export function summertownWest(g){
  stEdwardsSchool(g)
  approaches(g)
  brickworks(g)
  village(g)
  northernGrounds(g)
  playingFields(g)
}

const red='#a45542',stock='#ba976a',tile='#7e4d41',paper='#e7dcc0',green='#375044'
function plant(g,p,h){tree(g,...world(...p),h)}
function hedge(p,q,h=1.43){
  const f=run(...p,...q)
  f.box(0,h/2-.5,0,f.w,h+1,.65,'#4e6037')
  f.obstacle(0,0,f.w,.65)
}

// NLS 25-inch SP 504 086, brick field between the canal and the drive
// south of the pit. London Gazette no.26276, 8 April 1892, sale of
// Summertown Brickworks (kilns, making shed, corrugated iron workshop,
// engine, house, stable, reservoir and wharf). British Brick Society
// Information 102 (2006), p.28 places closure after the Great War.
// Functions within the yard, heights and the extent of clay exposed by
// 1914 are inferred. Use the survey terrain, without cutting a new pit.
function brickworks(g){
  const dust={colour:'#ac8962',height:0},clay={colour:'#998163',height:0}
  parcel([[-726,-2094],[-530,-2205],[-512,-2182],[-514,-2069],[-447,-2031],
    [-472,-1992],[-652,-1908]],dust)
  parcel([[-524,-2198],[-495,-2223],[-462,-2231],[-439,-2206],[-435,-2146],
    [-449,-2090],[-480,-2072],[-509,-2092],[-541,-2129]],clay)
  oval(-598,-2016,21,33,.31,{colour:'#796f55',height:.08})
  oval(-598,-2016,17,29,.31,{colour:'#596456',height:0})
  path([[-732,-2107],[-702,-2055],[-677,-2002],[-643,-1939]],7.6,dust)
  path([[-730,-2093],[-689,-2115],[-641,-2145],[-532,-2200]],2.44)
  path([[-561,-2110],[-607,-2080],[-667,-2056],[-702,-2055]],3.26)
  path([[-515,-2057],[-553,-2058],[-569,-1996],[-575,-1976],[-568,-1966]],2.84)
  for(const [a,b,A,B,d,h] of [
    [-622,-1961,-597,-1974,4.3,3.1],[-568,-1979,-531,-1997,4.6,3.4],
    [-531,-2014,-511,-2024,6.2,3.7],[-484,-2030,-477,-2034,5.3,2.7],
    [-542,-2041,-527,-2048,8.1,4.2],[-538,-2160,-518,-2171,7.4,3.6],
    [-615,-2150,-599,-2159,3.3,2.9],[-648,-2126,-637,-2132,4.8,3.3],
    [-541,-2111,-544,-2128,5.2,3.6],[-655,-2160,-645,-2165,5.9,4.1],
    [-584,-1932,-591,-1947,4.4,3.4]
  ]){
    const f=run(a,b,A,B),bays=Math.max(1,Math.round(f.w/5.3))
    const back=shell(f,d,h,d*.3,h>3.8?'#77736a':brick,slate)
    for(let j=0;j<bays;j++){
      const x=f.w*((j+.5)/bays-.5)
      f.box(x,1,.08,2.62,3.07,.15,oak)
      for(const k of sides){
        f.box(x+k*1.36,1,.14,.19,3.42,.24,'#715040')
        f.beam(x+k*1.17,.23,.19,x,2.32,.19,.11,'#896149')
      }
      f.box(x,2.58,.15,3.14,.23,.31,'#715040')
      opening(back,x,1.67,1.37,1.18,3,1,oak)
    }
  }
  // The oblong with rounded ends on the west, and the two shorter
  // buildings on the east. Dark arched fireholes below battered tops.
  for(const [x,z,w,d,n] of [[-649,-2092,29,11,9],[-543,-2070,12,11,4],[-543,-2031,8,8,3]]){
    const f=site(0,0,x,z,-.47)
    f.box(0,1.1,0,w,5.3,d,'#8f513e')
    f.box(0,3.84,0,w+.23,.32,d+.25,'#693f33')
    f.box(0,4.23,0,w-.81,.74,d-.83,'#97513c')
    f.block(0,0,w,d)
    for(const k of sides){
      const side=face(f,0,k*d/2,k<0?pi:0)
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        side.box(u,.51,.08,1.18,1.56,.16,'#302521')
        side.cyl(u,1.29,.09,.59,.59,.19,'#302521',12,0,pi/2)
        arch(side,u,1.29,.69,.72,.16,.2,'#65382d')
        side.box(u+.99,1.44,.16,.48,4.41,.41,'#804336')
      }
    }
  }
  const stackBase=site(0,0,-642,-2080,-.47)
  stackBase.box(0,1.37,0,3.32,5.24,3.32,brick)
  stackBase.block(0,0,3.32,3.32)
  stackBase.cyl(0,13.72,0,.91,1.52,19.64,'#8e4c37',8)
  for(const h of [22.51,23.33])stackBase.cyl(0,h,0,1.14,1.19,.32,'#693c30',8)
  stackBase.cyl(0,23.56,0,.77,.78,.08,iron,8)
  houses(g,'cottage',[[-581,-1964,-585,-1972,7.3,1,0,0,stock]])
  for(const [a,b,n] of [[-505,-2091,4],[-632,-2112,3],[-676,-2068,4],[-536,-2007,3],[-704,-2082,3],[-568,-2158,5]]){
    const f=site(0,0,a,b,-.45)
    for(let i=0;i<n;i++){
      for(let j=0;j<6;j++)f.box(i*3.8,.12+j*.237,0,3.14-(j>3?.17*j:0),.223,1.79,j%2?brick:'#a56044')
      f.obstacle(i*3.8,0,3.14,1.79)
    }
  }
  for(const [a,b,h] of [[-621,-1930,9],[-588,-1915,12],[-453,-2095,8],[-457,-2104,6],[-445,-2157,8],
    [-466,-2211,9],[-508,-2194,6],[-612,-2175,11],[-693,-2127,12],[-699,-2124,7]])plant(g,[a,b],h)
}

// The semi-detached houses have paired recessed entries and projecting
// stone-dressed bays. Summertown and St Margaret's Neighbourhood Plan
// (March 2019), pp.77–78, 89–91. TSH DAS p.5 shows both the Stratfield
// yellow brick and tile-hung Woodstock Road types. Divisions of lights,
// rear additions and front gardens are estimates.
function bay(f,x,w,h,c,two){
  const b=face(f,x,1.21),top=two?h:3.15
  b.box(0,top/2-.45,-.61,w,top+.9,1.24,c)
  b.block(0,-.61,w,1.22,false)
  for(const y of two?[1.83,4.93]:[1.83]){
    opening(b,0,y,w-.46,y===1.83?1.88:1.59,3)
    for(const k of sides)opening(face(b,k*w/2,-.57,k*pi/2),0,y,.63,1.53,1)
  }
  b.box(0,3.02,-.49,w+.3,.19,1.57,trim)
  if(!two)b.box(0,3.36,-.57,w+.41,.15,1.81,slate,0,0,.39)
}
function gable(f,x,w,h,r,c,roof,timber){
  pitch(face(f,x,1.57,pi/2),2.56,h,0,5.14,w,r,roof,timber?paper:c)
  for(const k of sides)f.beam(x+k*w/2,h,1.68,x,h+r,1.68,.15,timber?oak:trim)
  if(timber)for(let j=-2;j<=2;j++){
    const height=r*(1-Math.abs(j)/3)
    f.box(x+j*w/6,h+height/2,1.62,.12,height,.14,oak)
  }
  if(r>2.13)opening(face(f,x,1.7),0,h+.76,1.15,1.05,2)
}
function garden(g,f,x,w,entry,length,c,key){
  const a=x-w/2,b=x+w/2
  path([f.point(entry,0),f.point(entry,length)],1.19)
  for(const [l,r] of [[a,entry-.85],[entry+.85,b]]){
    if(r<=l)continue
    const mid=(l+r)/2
    f.box(mid,.04,length,r-l,1.37,.29,c)
    f.box(mid,.79,length,r-l+.04,.14,.34,trim)
    f.obstacle(mid,length,r-l,.29)
    if(r-l>1.31)f.ball(mid,.83,length-.53,(r-l)*.46,.51+.1*(key%4),.64,'#556339')
  }
  for(const k of sides){
    f.box(entry+.84*k,.26,length,.36,1.99,.36,c)
    f.box(entry+.84*k,1.32,length,.46,.13,.46,trim)
  }
  if(length>6&&key%3!==0)plant(g,f.point(x+(entry<x?1:-1)*w*.38,length-2),6.8+key%6)
  if(length>3.6){
    const side=entry<x?1:-1
    bed(f,x+side*w*.36,length*.57,.96,length-2.53,{colour:'#73543e',height:0})
    for(let j=1.94;j<length-1.12;j+=1.23){
      f.ball(x+side*w*.36,.26,j,.49,.45,.63,'#637640')
      f.ball(x+side*w*.36,.65,j,.24,.14,.27,['#d4bc75','#993d38','#ddc9ac','#a27788'][key%4])
    }
  }
}
// Front corners, main depth, houses, front garden and back garden.
// Split each row at changes of grade, bearing, material and ridge.
function houses(g,kind,rows){
  const villa=kind==='villa',small=kind==='cottage',osbertonRow=kind==='osberton'
  for(const [a,b,A,B,d,n,set,gardenDepth,colour,feature] of rows){
    const f=run(a,b,A,B),w=f.w/n,key=Math.abs(Math.round(a*5+b))
    const h=(villa?7.21:small?5.62:6.48)+.13*(key%4)
    const r=(villa?3.86:small?2.19:3.09)+.14*(key%3)
    const c=colour??(villa?[red,brick,'#a86b46'][key%3]:key%4?stock:red)
    const roof=villa||c===red&&!small?tile:slate
    const rear=shell(f,d,h,r,c,roof)
    if(set>2)bed(f,0,set/2,f.w,set,lawn)
    if(gardenDepth>6)bed(f,0,-d-gardenDepth/2,f.w,gardenDepth,lawn)
    if(osbertonRow)f.box(0,3.49,.67,f.w+.06,.15,2.09,roof,0,0,.48)
    for(let i=0;i<n;i++){
      const k=i%2?-1:1,x=w*(i+.5-n/2)
      const entry=x+k*w*(w>8?.155:.268),bow=x-k*w*(w>8?.242:.156)
      const wide=w>8.6,lights=wide?2:1
      const colour=[green,oak,'#573932','#39484e'][(key+i)%4]
      door(f,entry,1.03,villa?2.67:2.35,colour)
      sash(f,entry,small?4.21:4.87,wide?1.33:.87,small?1.29:1.43,lights)
      if(small){
        sash(f,bow,1.71,1.34,1.59,2)
        sash(f,bow,4.24,1.2,1.39,2)
        if(feature==='porch'){
          // Minn pl. XVII A, slated pair at the Parade corner.
          pitch(face(f,entry,1.02,pi/2),.46,2.55,0,1.09,1.92,.63,tile,paper)
          for(const j of sides)f.box(entry+j*.79,1.09,.82,.12,2.87,.13,oak)
        }
        if(feature==='flowers')for(const j of sides){
          // Crappell Row's flower beds, Badcock in Minn, p.159.
          f.ball(bow+j*.51,.19,.59,.52,.41,.43,'#62713f')
          f.ball(bow+j*.51,.55,.61,.27,.15,.24,i%2?'#ceba77':'#b66461')
        }
      }else{
        const two=villa||!osbertonRow&&key%3!==0
        const span=Math.min(4.52,w*(wide?.41:.54))
        bay(f,bow,span-.41,h,c,two)
        if(!two)opening(f,bow,4.94,span-.68,1.59,2)
        if(!osbertonRow)gable(f,bow,span,h,r*.88,c,roof,villa&&key%3===0)
        if(osbertonRow){
          // Contrasting brick sill bands and covered entries under
          // the shared tile pent. Slate pediments over attic lights.
          for(const y of [.54,4.12,5.82])f.box(x,y,.055,w,.16,.17,c===stock?red:stock)
          f.box(entry+k*.74,1.42,1.13,.117,3.78,.13,trim)
          const dorm=face(f,x,-1.51)
          dorm.box(0,h+1.22,-.71,1.57,1.14,1.52,c)
          opening(dorm,0,h+1.27,1.08,.92,2)
          pitch(face(dorm,0,.09,pi/2),1.39,h+1.82,0,2.94,1.66,.86,slate,c)
        }
        if(villa){
          f.box(entry,2.97,.81,2.46,.18,2.19,tile,0,0,.33)
          for(const j of sides)f.box(entry+j*.96,1.23,1.46,.13,2.81,.13,oak)
          for(const y of [.63,3.19,5.93])f.box(x,y,.06,w,.13,.24,key%2?ash:brick)
        }
        if(wide)for(const y of [1.89,4.96])sash(f,x+k*w*.367,y,1.17,1.69,2)
      }
      const returnWidth=Math.min(w*.43,4.51),returnDepth=Math.min(d*.48,5.17)
      for(const y of [1.83,4.44])sash(rear,-bow,y,1.1,1.56,2)
      if(gardenDepth>6){
        const wing=face(rear,-x-k*(w-returnWidth)*.39,returnDepth)
        wing.w=returnWidth
        shell(wing,returnDepth,small?2.87:5.57,1.68,c,roof)
        door(wing,0,.91,2.16)
        if(!small)sash(wing,0,4.25,1,1.29,2)
        const end=-d-gardenDepth
        hedge(f.point(x-w/2,-d),f.point(x-w/2,end),1.19)
        hedge(f.point(x-w/2,end),f.point(x+w/2,end),1.32)
        if((key+i)%3!==1)plant(g,f.point(bow,end+1.73),5.2+(key+i)%6)
        if(gardenDepth>10){
          const lane=x+k*(w-returnWidth)*.39
          path([f.point(lane,-d-returnDepth),f.point(lane,end+1.4)],.88)
          if((key+i)%4!==1){
            const dBed=gardenDepth-returnDepth-3.4
            bed(f,x-k*w*.2,end+2.49+dBed/2,w*.39,dBed,{colour:'#71543f',height:.06},5)
            for(let j=2.95;j<dBed+2.3;j+=1.37)f.ball(x-k*w*.22,.14,end+j,.58,.27,.48,'#788442')
          }
        }
      }
      if(set>.5)garden(g,f,x,w,entry,set,c,key+i)
      if(i%2===0||villa)stack(f,x-k*w*.324,h+r-.41,-d/2,small?2:4,c)
    }
    if(villa)for(const k of sides){
      const end=face(f,k*f.w/2,-d/2,k*pi/2)
      sash(end,0,h+.71,1.21,1.54,2)
      for(const y of [1.98,5.24])sash(end,k*1.84,y,1.27,1.65,2)
    }
  }
}

// Woodstock Road, Earth L20 (-340,-1830) plan and from the east.
// EA DSM–DTM ridges about 11–12 m. Keep the pavilion track and the
// gap opposite the Thorncliffe Road turn towards the school fields.
function approaches(g){
  houses(g,'villa',[
    [-326,-1784,-329.8,-1805,11,2,8,14],[-331.7,-1808,-334,-1820,14,1,8.7,16],
    [-335,-1824,-339,-1845,14,2,8,14],[-340,-1849,-342,-1862,15,1,9,12],
    [-342.3,-1880,-343,-1889,9.4,1,6,13],[-343,-1891,-344.1,-1906,13.5,1,5,17],
    [-344.4,-1912,-345.4,-1929,13.1,1,5.1,17],[-346,-1931,-347.3,-1947,12,1,5.7,16],
    [-347.5,-1950,-349.1,-1965,13.6,1,6,16],[-350,-1968,-352,-1988,11,2,7,15],
    [-353,-1990,-354,-2008,12.5,1,6.4,14],[-356,-2011,-357,-2029,12.1,1,7.6,13],
    [-358,-2033,-360.5,-2050,12,1,6.8,14],[-362,-2054,-364,-2066,11,1,6.7,14],
    // Webb's house, white brick and Bath stone. Jackson's Oxford
    // Journal, 13 October 1894, 6b, via Oxon Buildings Index p.121.
    [-366,-2070,-368,-2080,12,1,7,11],[-377,-2108,-380,-2119,10,1,5.6,8,'#d4c3a0'],
    [-416,-2194,-423,-2207,9.8,1,14.4,10],[-430,-2215,-434.5,-2226,9.2,1,16,10],
    [-441,-2233,-448,-2247,10.3,1,15,10],
    [-365,-2192,-361,-2181,17,1,11,9],[-373,-2207,-368,-2195,12.4,1,10,12],
    [-414,-2297,-410,-2287,12,1,9,15],[-411,-2278,-406,-2264,14,1,6.7,14],
    [-401,-2258,-396,-2247,15.1,1,7,12],[-394,-2243,-390,-2233,14,1,6.7,11],
    [-431,-2315,-420,-2320,9.1,1,6.4,8]
  ])
  houses(g,'terrace',[
    // Stratfield Road, west. The gaps north and south of the middle
    // pairs are visible in the 25-inch survey.
    [-284,-2392,-287,-2404,11.3,2,4.8,19],[-288,-2411,-291,-2423,11.7,2,4.6,23],
    [-291,-2425,-296,-2440,10.9,2,4.1,19],[-297,-2442,-303,-2456,11.3,2,4.8,19],
    [-309,-2477,-314,-2490,10,2,3,18],[-317,-2496,-322,-2509,10,2,3.1,21],
    [-324,-2511,-328,-2523,10.6,2,3.6,20],[-330,-2526,-336,-2541,11,2,4.4,21],
    // Oakthorpe Road and Thorncliffe Road, west of the cross lane.
    [-392,-2330,-379,-2335,10.6,2,5,24],[-375,-2336,-361,-2340,10.5,2,5.8,22],
    [-357,-2341,-332,-2348,10.6,4,5.7,20],[-330,-2349,-305,-2356,10.9,4,5.3,22],
    [-302,-2357,-290,-2360,10.6,2,4.5,19],
    [-353,-2316,-367,-2312,11,2,6,23],[-338,-2321,-352,-2317,10.9,2,5.9,24],
    [-322,-2325,-336,-2321,10,2,6,22],[-303,-2331,-318,-2327,10.2,2,6,24],
    [-267,-2342,-280,-2338,10.8,2,5,23],
    [-351,-2242,-338,-2245,11.2,2,3.6,21],[-336,-2246,-322,-2250,10.4,2,3.9,22],
    [-318,-2251,-304,-2255,10.3,2,3.7,22],[-302,-2256,-288,-2260,10.3,2,4.2,21],
    [-264,-2267,-249,-2271,11.6,2,4.4,19],
    [-325,-2228,-339,-2224,10.5,2,4.1,21],[-308,-2232,-322,-2228,10.5,2,4.9,22],
    [-293,-2237,-306,-2233,10.8,2,4.2,20],[-278,-2241,-291,-2237,10.9,2,4.4,20],
    [-248,-2250,-274,-2242,10.9,4,3.7,21]
  ])
}

// C. W. Strange, no.39. Oxford History, Old Oxford, Summertown, c.1905
// looking west: shallow paired gables and horizontal bands on the
// projecting upper floors. Earth (-370,-2600), 320° and 295°, confirms
// the corner return and slate ridges. Continued tenancy in 1914,
// colours and displayed goods uncertain.
function grocery(){
  const f=run(-381.7,-2592,-372.1,-2597.4)
  const rear=shell(f,10,8.63,3.33,stock,slate)
  const end=face(f,f.w/2,-5,pi/2)
  for(const [side,w] of [[f,f.w],[end,10]]){
    for(const y of [.51,3.1,4.16,5.52,6.84,8.05])side.box(0,y,.06,w,.17,.2,red)
    for(const k of sides){
      const x=k*w*.245
      for(const y of [4.73,7.23])sash(side,x,y,1.45,1.64,2)
      const glass=face(side,x,.22)
      glass.box(0,1.52,-.075,w*.47,2.9,.22,green)
      opening(glass,0,1.61,w*.395,2.04,3,0,paper)
      for(const j of [-1,0,1]){
        glass.box(j*1.21,.78,.26,1.14,.36,.55,oak)
        for(let n=-2;n<=2;n++)glass.ball(j*1.21+n*.194,.99,.32,.106,.113,.12,
          ['#a39743','#ba783c','#957645'][j+1])
      }
      glass.box(0,2.91,.43,w*.46,.095,.96,paper,0,0,.26)
    }
    side.box(0,3.36,.34,w+.3,.65,.47,green)
    side.sign('C. W. STRANGE',0,3.36,.59,w-.34,.52,green,gilt)
    side.box(0,3.74,.35,w+.45,.13,.65,oak)
    side.obstacle(0,.23,w,.76)
  }
  for(const k of sides){
    const x=k*f.w*.247
    pitch(face(f,x,.23,pi/2),2.26,8.62,0,4.66,4.21,2.11,slate,stock)
    for(const j of sides)f.beam(x+j*2.13,8.65,.37,x,10.77,.37,.144,paper)
    for(const h of [1.64,4.72,7.2])sash(rear,x,h,1.18,1.55,2)
  }
  door(face(f,0,.5),0,1.18,2.67,oak)
  stack(f,-3.67,11.62,-5,4,brick)
  stack(f,3.64,11.62,-5,4,brick)
}

// Red Lion at 268 Woodstock Road on the inset and in the 1911 St Giles
// District 20 census transcription (Pubwiki). Kelly's Oxfordshire public
// houses, p.470, Leicester scan 49525. Two-storey courtyard building in
// Oxford North Area Committee report 6 Dec 2007, item 4c p.3. Signs,
// glazing, courtyard wings and roofline are inferred.
function redLion(){
  const f=run(-556.4,-2540.4,-549.9,-2528.03)
  const rear=shell(f,8.37,6.41,2.96,'#b58967',slate)
  const garnet='#6e2d27'
  f.box(0,.34,.05,f.w,1.19,.22,garnet)
  f.box(0,3.11,.21,f.w+.17,.58,.46,garnet)
  f.sign('THE RED LION',0,3.11,.46,f.w-.35,.52,garnet,gilt)
  f.box(0,3.47,.21,f.w+.35,.14,.53,trim)
  door(f,0,1.35,2.53,garnet)
  for(const k of sides){
    opening(f,k*3.91,1.73,3.89,1.74,4,1,oak)
    for(const u of [1.63,4.92])sash(f,k*u,4.83,1.35,1.72,2)
    stack(f,k*5.16,9.04,-4.16,3,brick)
    const wing=face(rear,k*5.31,8.24)
    wing.w=3.65
    shell(wing,8.24,4.02,1.68,brick,slate)
    door(wing,0,.97,2.2)
  }
  f.box(-6.52,4.56,1.07,.083,.13,2.23,iron)
  f.box(-6.52,3.87,1.36,.14,1.21,1.29,garnet)
  for(const k of sides)f.sign('RED LION',-6.52+k*.087,3.87,1.36,1.19,.58,garnet,gilt,k*pi/2)
}
function village(g){
  grocery()
  redLion()
  // Return at the Stratfield turn opposite Strange. The 1905 print
  // shows short brick garden walls and railings on the south side.
  // Window positions around this corner are not visible in full.
  const corner=face(run(-355.8,-2589,-370.2,-2581.2),-8.19,-5,-pi/2)
  for(const y of [.51,3.13,5.63])corner.box(0,y,.08,10,.15,.19,'#c19c78')
  for(const x of [-2.64,2.64]){
    for(const y of [1.73,4.32]){
      sash(corner,x,y,1.24,1.54,2)
      arch(corner,x,y+.86,.77,.32,.117,.15,'#be8d65')
    }
    corner.box(x,.05,2.6,4.72,1.21,.29,brick)
    corner.box(x,.72,2.6,4.84,.14,.37,trim)
    corner.obstacle(x,2.6,4.72,.29)
    corner.box(x,1.21,2.6,4.71,.077,.071,iron)
    for(let i=-9;i<=9;i++)corner.box(x+i*.24,1.05,2.6,.043,.6,.044,iron)
    for(const k of sides)corner.ball(x+k*.62,.49,1.81,.96,.82,.58,'#546b41')
  }
  corner.cyl(0,6.59,.16,.52,.52,.17,trim,16,0,pi/2)
  corner.cyl(0,6.59,.26,.37,.37,.11,iron,16,0,pi/2)
  plant(g,corner.point(-4.31,1.32),6.29)
  houses(g,'cottage',[
    // Western South Parade, first gardens and the low wall at the drive.
    [-410,-2576,-395,-2583.97,9.31,3,0,16],[-394,-2584,-383,-2590,8,2,0,13],
    [-355.8,-2589,-370.2,-2581.2,10,2,2,8],[-371.8,-2580.1,-387,-2571.8,8.6,3,1.5,9],
    [-413,-2559.86,-432,-2549.4,8.1,3,0,0],[-491.8,-2533.3,-480.8,-2539.3,9,2,0,6],
    [-524.2,-2515.3,-506.4,-2525.2,10.4,3,0,10],
    // George Street. The gardens remain open to the west where the
    // 1911 revision shows the gap between the two village roads.
    [-382.1,-2615,-387.1,-2624.9,11.1,2,0.9,9],[-387.1,-2624.9,-393.7,-2638,9.12,3,1,15],
    [-404.4,-2665,-409.3,-2674.8,12.1,2,0,11],[-421,-2696,-425.3,-2706,10.2,2,0,12],
    [-431.8,-2721,-437,-2733,6.5,2,0,9],[-437,-2733,-441.3,-2743,7.5,2,0,11],
    [-446,-2755,-450.5,-2765,8.32,2,0,9],[-450.75,-2765.5,-457.4,-2779,10.2,3,0,4],
    [-463.5,-2796,-472,-2812.3,9.1,3,0.4,11],[-496,-2859,-501,-2870,10.21,2,0,8],
    [-503,-2878,-508,-2888,10.54,2,0,7]
  ])
  // Earth plan (-542,-2738) and both ends (-461,-2769), (-632,-2700),
  // cross-checked with the 1911 OS. Summertown Plan p.61: continuous
  // pent roofs shelter the projecting bays on Osberton Road.
  houses(g,'osberton',[
    [-583,-2738,-558,-2749.6,9,5,2,15,red],[-558,-2749.6,-531.3,-2762,9.7,5,2,17,red],
    [-529,-2763,-503.1,-2775,9.4,5,2,18,brick],[-503.1,-2775,-476,-2787.5,9,5,2,13,brick],
    [-476.5,-2768,-499.4,-2757.5,9.4,4,3,18,stock],[-499.48,-2757.46,-523,-2746.6,9.55,4,3,20,stock]
  ])
  // Badcock, transcribed by H. Minn, Oxoniensia XI–XII, p.159:
  // the Rouse pair, two tenement alleys, Seal's Buildings and a brick
  // row of six. Pl.XVII A (May 1929) shows 264/266 with a projecting
  // tiled porch. Omit the garage conversion visible in that view.
  houses(g,'cottage',[
    [-546.6,-2521,-541.4,-2510.5,8.5,2,0,0,'#d9c4a4','porch'],
    [-596,-2617,-586.4,-2598,9.3,4,0,0,brick],
    [-606.9,-2639,-600.2,-2627.2,8.2,2,0,0],
    [-582.5,-2615.8,-562.9,-2626.2,5.4,4,0,0,stock],[-592.3,-2630.6,-566.9,-2643.96,5.2,6,0,0,brick],
    [-560.5,-2631,-555.9,-2622.5,5.7,2,0,0],[-611,-2646,-583,-2660.3,7.12,6,1.2,0,brick,'flowers'],
    [-608.4,-2663.5,-597.2,-2669.1,6.4,2,0,0],[-623.3,-2672.3,-617.9,-2661.1,9.3,2,0,0,red],
    [-628,-2686,-623.6,-2677,9.2,2,0,0],[-612.4,-2676.9,-592.4,-2687.4,5.44,4,0,0]
  ])
  houses(g,'villa',[
    [-464,-2587.9,-448,-2595.4,13.32,1,14,16,'#ba906b'],
    [-430,-2648,-420,-2652.2,8.62,1,5.9,14],
    [-603,-2733,-587,-2741,15.6,1,6,11,stock],
    [-630,-2737,-614,-2744.6,10.51,1,8,11],
    [-635,-2579,-644,-2596,13.84,1,12,12,ash]
  ])
  // The rear ranges of the tenement courts, the pair of sheds on the
  // west edge of the open ground, and the rear of the Parade. The
  // carriage loop west of Stratfield is dotted on the 25-inch plan.
  yards([
    [-554,-2645,-548,-2633,5.2,3.6],[-543,-2615,-548,-2625,4.2,3.1],
    [-549,-2681,-542,-2667,6.1,3.7],[-519,-2594,-503,-2602,3.4,3.1],
    [-514,-2585,-498,-2593,3.9,3.34],[-548,-2548,-542,-2551,5.8,3.7],
    [-541,-2528,-535,-2531,3.7,3.2],[-485,-2558,-479,-2544,4.76,4.2],
    [-427,-2627,-409,-2636,4.2,3.31],[-412,-2650,-416,-2659,5.4,3.74]
  ])
  path([[-603,-2620],[-576,-2633],[-565,-2638],[-554,-2615],[-568,-2608]],2.16)
  path([[-613,-2643],[-591,-2654],[-562,-2668]],2)
  path([[-442,-2551],[-447,-2564],[-442,-2570],[-428,-2578],[-430,-2586],[-439,-2591],[-458,-2574],[-453,-2562]],2.3)
  path([[-529,-2504],[-530,-2517],[-534,-2525]],2.22)
  // Field House, the Bath stone villa mentioned by Minn (p.159).
  // Service yard opens onto the lane to the north, drive to the south.
  yards([[-686,-2608,-669,-2618,5.11,4.23],[-682,-2596,-676,-2587,5.24,3.46]])
  path([[-593,-2570],[-614,-2564],[-630,-2568],[-635,-2577]],2.87)
  oval(-627,-2571,10,6,-.38,gravel,.69)
  for(const [a,b,h] of [[-674,-2579,12],[-657,-2562,15],[-634,-2546,10],[-624,-2552,12],
    [-660,-2573,9],[-609,-2593,7],[-440,-2581,9],[-431,-2583,8],[-449,-2565,8],
    [-491,-2673,10],[-510,-2663,9],[-486,-2645,6],[-488,-2620,11],[-478,-2603,8],
    [-417,-2681,9],[-433,-2702,8],[-464,-2734,10],[-483,-2716,8]])plant(g,[a,b],h)
  for(const [p,q] of [
    [[-496,-2530],[-517,-2577]],[[-517,-2577],[-490,-2590]],[[-490,-2590],[-446,-2611]],
    [[-437,-2617],[-413,-2627]],[[-447,-2604],[-469,-2652]],[[-469,-2652],[-492,-2703]],
    [[-492,-2703],[-541,-2679]],[[-534,-2658],[-496,-2578]],[[-513,-2511],[-492,-2523]],
    [[-611,-2661],[-546,-2694]],[[-545,-2694],[-570,-2730]]
  ])hedge(p,q)
  for(const [a,b,h] of [[-488,-2569,12],[-483,-2558,9],[-439,-2571,14],[-424,-2593,9],
    [-438,-2662,12],[-451,-2671,8],[-542,-2694,13],[-606,-2721,15],[-628,-2729,11],
    [-617,-2569,13],[-578,-2607,7],[-452,-2719,9]])plant(g,[a,b],h)
}

// Coach houses and stables on the 25-inch sheet. Estimated lofts,
// materials and door positions where no street view of the yard survives.
function yards(rows){
  for(const [a,b,A,B,d,h] of rows){
    const f=run(a,b,A,B),n=Math.max(1,Math.round(f.w/4.28))
    const back=shell(f,d,h,d*.31,brick,slate)
    for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(i===0||n>3&&i===n-1){
        for(const k of sides){
          f.box(x+k*.65,.92,.08,1.27,3.28,.17,green)
          f.beam(x+k*1.16,.33,.182,x+k*.16,2.31,.182,.085,'#657261')
          f.box(x+k*1.34,1.12,.16,.13,3.35,.23,oak)
        }
        f.box(x,2.65,.12,2.94,.19,.29,trim)
      }else opening(f,x,1.68,1.32,1.17,3)
      opening(back,x,1.73,1.24,.98,2,1,oak)
    }
    if(h>4)opening(face(f,f.w/2,-d/2,pi/2),0,h+.29,1.04,.87,2)
  }
}

// H. Minn, p.159 and E.A.G. Lamborn, Oxoniensia II (1937), p.206
// and pl. XXIV. The reset doorway and oculus stood in Kimber's garden
// looking back along the carriage drive. Position, scale and planting
// reconstructed from the description and both Spokes photographs.
function beaumontArch(){
  const f=site(0,0,-528,-2828,1.108),grey='#b4a688'
  const shape=new T.Shape()
  shape.moveTo(-2.22,-.5)
  shape.lineTo(-.87,-.5)
  shape.lineTo(-.87,1.69)
  shape.quadraticCurveTo(-.62,2.1,0,2.22)
  shape.quadraticCurveTo(.62,2.1,.87,1.69)
  shape.lineTo(.87,-.5)
  shape.lineTo(2.22,-.5)
  shape.lineTo(2.22,4.39)
  shape.lineTo(0,5.89)
  shape.lineTo(-2.22,4.39)
  shape.closePath()
  const ring=new T.Path()
  ring.absarc(0,3.84,.92,0,pi*2,true)
  shape.holes.push(ring)
  const rock=new T.ExtrudeGeometry(shape,{depth:.81,bevelEnabled:false}).translate(0,0,-.81)
  const stone=new T.Mesh(rock,new T.MeshLambertMaterial({color:grey}))
  stone.castShadow=stone.receiveShadow=true
  f.add(stone)
  for(const k of sides){
    f.block(k*1.55,-.41,1.36,.81)
    f.cyl(k*.95,.73,.06,.141,.175,1.63,ash,8)
    f.box(k*.95,1.59,.07,.39,.24,.41,trim)
    f.beam(0,2.34,.12,k*1.06,1.79,.12,.23,ash)
  }
  for(let i=0;i<20;i++){
    const a=i*pi/10
    f.box(1.08*Math.cos(a),3.84+1.08*Math.sin(a),.06,.34,.326,.21,i%2?ash:trim,0,a)
  }
}

function countryHouse(a,b,A,B,d,h,c,n){
  const f=run(a,b,A,B),rear=shell(f,d,h,2.87,c,slate)
  for(const k of sides){
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const x of [-d*.24,d*.24]){
      sash(end,x,1.98,1.28,2.05)
      sash(end,x,5.32,1.27,1.78)
    }
    stack(f,k*(f.w/2-1.23),h+2.47,-d/2,4,brick)
  }
  for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*f.w
    sash(f,x,h-1.85,1.47,1.91)
    if(j===Math.floor(n/2))door(f,x,1.36,2.87,green)
    else sash(f,x,1.98,1.49,2.36)
    sash(rear,x,2.04,1.36,1.89)
    sash(rear,x,h-1.86,1.36,1.79)
  }
  f.box(0,3.72,.09,f.w+.22,.19,.32,trim)
  return f
}
// Summertown Villa, renamed The Lodge. Worlledge Associates,
// Heritage Impact Statement (Jan 2022), pp.14–15. The photograph in
// Fasnacht gives the pale front, return wings, cast iron arcade, roundel
// and two pedimented upper openings. The iron lacework is simplified.
function summertownVilla(){
  const f=countryHouse(-557.4,-2952,-550.1,-2939.6,12.6,7.95,paper,2)
  f.box(0,8.38,.19,f.w+.31,1.08,.41,paper)
  f.box(0,8.03,.31,f.w+.49,.27,.55,trim)
  f.cyl(0,8.91,.19,.83,.83,.43,paper,24,0,pi/2)
  f.cyl(0,8.91,.45,.58,.58,.14,ash,24,0,pi/2)
  f.cyl(0,8.91,.54,.43,.43,.12,paper,24,0,pi/2)
  for(const k of sides){
    const wing=face(f,k*9.04,-.88)
    wing.w=3.75
    shell(wing,9.21,7.25,1.93,paper,slate)
    for(const h of [1.96,5.74])sash(wing,0,h,1.33,1.89)
    f.gable(k*3.59,7.24,.19,.61,.51,2.65,trim,pi/2)
    for(const x of [1.14,6.4])f.box(k*x,5.79,.17,.24,3.93,.31,paper)
  }
  f.box(0,3.92,.91,21.9,.24,3.86,paper)
  for(let j=0;j<=10;j++){
    const x=-10.72+j*2.144
    f.cyl(x,1.49,2.78,.055,.076,3.21,paper,8)
    f.box(x,3.06,2.78,.17,.21,.17,trim)
    if(j!==10)arch(f,x+1.072,2.93,1.072,.83,2.78,.083,paper)
  }
  for(const h of [4.15,4.54])f.box(0,h,2.78,21.6,.085,.08,paper)
  for(let x=-10.68;x<10.8;x+=.42)f.beam(x,4.17,2.78,x+.37,4.52,2.78,.044,paper)
  path([[-691.4,-2849],[-652,-2862],[-601,-2894],[-553,-2929],[-552,-2937]],3.04)
  for(const k of sides){
    const pier=site(0,0,-534+k*1.03,-2934+k*1.91,.99)
    pier.box(0,.93,0,.79,2.96,.79,ash)
    pier.box(0,2.44,0,1.13,.23,1.13,trim)
    pier.ball(0,2.85,0,.34,.36,.34,trim)
    pier.obstacle(0,0,.8,.8)
  }
}

// SP 50218 09601, HE 1230141. Taking Stock, St Gregory and St
// Augustine, dates the first use to April 1912. Earth (-782,-3101),
// north-up and 70°: gabled hall with white render, slate and a low
// octagonal cupola. Omit the 1949 extension. Heights estimated.
function mission(){
  const f=run(-788.7,-3091.2,-772.2,-3102.1)
  const back=shell(f,9.25,5.86,4.25,paper,slate)
  for(const side of [f,back])for(const x of [-2,2,5.9])opening(side,x,3.21,2.2,2.74,4)
  const end=face(f,-f.w/2,-4.63,-pi/2)
  opening(end,0,1.89,2.97,1.64,4)
  opening(end,0,4.78,4.13,2.22,6)
  arch(end,0,5.81,2.34,.48,.18,.135,tile)
  end.box(0,7.56,.05,.73,.68,.16,brick,0,pi/4)
  end.box(0,10.47,0,.14,1.38,.19,trim)
  end.box(0,10.71,0,.95,.14,.17,trim)
  f.cyl(5.61,10.18,-4.62,.69,.72,1.79,iron,8)
  f.cyl(5.61,11.73,-4.62,.038,.92,1.51,slate,8)
  for(let i=0;i<8;i++)f.cyl(5.61+.72*Math.cos(i*pi/4),10.55,-4.62+.72*Math.sin(i*pi/4),.067,.067,1.2,paper,6)
  door(f,-7,1.72,2.69,oak)
  for(const k of sides)f.box(-7+k*1.13,1.29,.52,.36,3.29,1.14,ash)
  f.box(-7,3.13,.69,3.18,.19,1.81,slate,0,0,.24)
  path([[-805,-3088],[-797,-3093],[-790,-3089]],2.29)
}

function northernGrounds(g){
  mission()
  beaumontArch()
  summertownVilla()
  // The Avenue (white), Henley House, Apsley Croft and Apsley Paddox.
  // The 25-inch plan and Minn, p.159, establish footprints and setting.
  // Lost elevations, service ranges and planting are approximate.
  countryHouse(-540,-2853,-531,-2835,12.7,7.83,paper,5)
  countryHouse(-658,-2926,-632,-2943,9.71,7.66,stock,5)
  countryHouse(-646,-2920,-634,-2928,9.55,6.93,brick,3)
  countryHouse(-750,-3046,-738,-3028,14,7.59,ash,5)
  countryHouse(-622,-3191,-601,-3201,15,7.68,trim,5)
  countryHouse(-635,-3194,-634,-3206,11,7.01,ash,3)
  // Service blocks missing from the later subdivision. SP 503 096
  // and SP 504 094, compared with the 1911 revision. Apsley Paddox,
  // Apsley Croft, Henley House, Summertown Villa and The Avenue.
  yards([
    [-657,-3171,-664,-3182,8.34,4.21],[-677,-3169,-671,-3173,4.71,3.24],
    [-669,-3158,-664,-3161,4.54,3.5],[-755,-3053,-759,-3047,4.8,3.11],
    [-671,-2956,-661,-2962,4.6,3.41],[-659,-2922,-664,-2929,4.51,3.6],
    [-637,-2910,-625,-2918,7.41,5.2],[-624,-2919,-615,-2925,4.1,3.52],
    [-569,-2944,-562,-2930,8.77,5.2],[-573,-2941,-582,-2936,4.72,3.83],
    [-512,-2866,-515,-2872,6.48,4.21],[-518,-2887,-523,-2897,3.67,3.3],
    [-538,-2831,-535,-2825,6.8,4.71],
    [-600,-3074.5,-594,-3078,4.42,3.89],[-586,-3068,-582,-3061,5.66,3.82]
  ])
  // The junction oak survived until 1924 (Minn, p.160). The plan
  // shows the belts along both carriage drives and north of the croft.
  broadleaf(g,...world(-608,-3074),19,true)
  for(const [p,q,n] of [
    [[-744,-3079],[-716,-3027],6],[[-777,-3072],[-733,-3101],6],
    [[-607,-3060],[-588,-3017],6],[[-652,-3120],[-633,-3087],4],
    [[-698,-3041],[-662,-3060],4],[[-663,-2969],[-621,-2991],5],
    [[-695,-3002],[-652,-3024],5],[[-677,-2855],[-635,-2884],5],
    [[-622,-2932],[-581,-2956],5],[[-623,-2892],[-583,-2919],5],
    [[-646,-2778],[-600,-2805],6],[[-597,-2807],[-550,-2829],6],
    [[-567,-2803],[-529,-2798],5],[[-649,-2832],[-573,-2875],6],
    [[-738,-2840],[-699,-2701],9],[[-790,-2967],[-749,-2874],7]
  ]){
    for(let i=0;i<n;i++){
      const t=(i+.25)/n
      plant(g,[p[0]+(q[0]-p[0])*t+2*Math.sin(i),p[1]+(q[1]-p[1])*t],7+(3*i+n)%8)
    }
  }
  path([[-641,-3178],[-632,-3187],[-617,-3188],[-606,-3194]],2.71)
  path([[-761,-3040],[-753,-3031],[-737,-3022],[-728,-3024]],2.32)
  path([[-514,-2824],[-520,-2833],[-526,-2836]],2.42)
  oval(-582,-2899,21,7,-.51,lawn)
  oval(-577,-2864,19,21,.41,lawn)
  houses(g,'cottage',[
    [-767,-3047,-764,-3041,5.52,1,0,0],[-708,-2940,-704,-2933,6.11,1,0,0],
    [-700,-2927,-696,-2920,8.66,1,3.9,0],[-675,-2975,-666,-2981,7.15,1,0,0],
    [-683,-2984,-674,-2990,6,1,0,0],[-666,-3184,-655,-3189,6,2,0,0]
  ])
  // The detached western plots are additions on the 1911 revision.
  // Intervals and returns on that lower scale sheet are less certain.
  houses(g,'villa',[
    [-644,-2650,-650,-2662,12.21,1,10,17],[-661,-2681,-667,-2694,10.41,1,11,17],
    [-673,-2714,-679,-2730,12.18,1,11,18],[-680,-2742,-687,-2762,12.12,2,10,17],
    [-690,-2771,-695,-2785,12.67,1,10,16],[-698,-2793,-704,-2815,13.51,2,11,18],
    [-706,-2823,-710,-2836,12.74,1,10,16],[-713,-2849,-716,-2861,12.64,1,9,18],
    [-720,-2874,-726,-2895,13.17,2,11,15],[-731,-2902,-736,-2915,11.77,1,11,18],
    [-742,-2925,-749,-2939,13.44,1,12,14],[-761,-2963,-767,-2976,11.4,1,12,14],
    [-773,-2984,-781,-2996,11.1,1,12,15],[-789,-3011,-795,-3023,11.6,1,10,16],
    [-806,-3039,-813,-3051,11.12,1,9,13],[-818,-3062,-824,-3072,12.2,1,8,12]
  ])
  for(const [p,q,n] of [
    [[-669,-2813],[-654,-2766],5],[[-653,-2767],[-602,-2795],5],[[-601,-2796],[-551,-2820],5],
    [[-678,-2841],[-631,-2865],5],[[-629,-2866],[-572,-2903],5],[[-682,-2868],[-626,-2907],5],
    [[-614,-2905],[-576,-2929],5],[[-781,-3066],[-751,-3086],4],[[-752,-3086],[-728,-3062],3],
    [[-738,-3026],[-693,-3050],4],[[-637,-3208],[-598,-3225],4],[[-588,-3226],[-548,-3238],4],
    [[-549,-3180],[-510,-3128],5],[[-560,-3002],[-519,-3030],4], [[-521,-3030],[-463,-3051],5]
  ]){
    hedge(p,q,1.5)
    for(let j=0;j<n;j++)plant(g,[p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n],9+((j*5+n)%8))
  }
}

function playingFields(g){
  // St Edward’s chronology, pp.14,97. The pavilion by the school
  // playing fields predates the 1922 replacement. Profiles, verandahs,
  // placement of wickets and fence details reconstructed.
  for(const [a,b,A,B] of [[-663,-2419,-655,-2406],[-462,-2272,-465,-2258],[-396,-1831,-381,-1839]]){
    const f=run(a,b,A,B)
    shell(f,7.12,3.41,2.35,brick,tile)
    for(const k of sides)opening(f,k*f.w*.28,1.66,2.57,1.54,3)
    door(f,0,1.22,2.35,green)
    f.box(0,3.11,1.25,f.w+.5,.22,2.99,tile,0,0,.27)
    for(let j=0;j<=5;j++)f.box(f.w*(j/5-.5),1.16,2.39,.137,3.25,.14,paper)
  }
  for(const [p,q] of [[[-615,-2594],[-642,-2587]],[[-625,-2598],[-705,-2544]],
    [[-705,-2544],[-795,-2479]],[[-487,-2361],[-561,-2311]],[[-561,-2311],[-669,-2243]]])hedge(p,q,1.19)
  parcel([[-621,-2570],[-506,-2371],[-685,-2260],[-796,-2451]],lawn)
  const pitchLine=site(0,0,-628,-2415,.43)
  parcel([[-1.7,-11.5],[1.7,-11.5],[1.7,11.5],[-1.7,11.5]].map(([x,z])=>pitchLine.point(x,z)),{colour:'#ad995b',height:.018})
  for(const k of sides){
    for(const u of [-.1,0,.1])pitchLine.cyl(u,.37,k*10.06,.021,.021,.74,paper,6)
    pitchLine.box(0,.76,k*10.06,.23,.044,.043,paper)
  }
  // Inferred lamp sites, set back from junctions and front gates.
  for(const p of [[-327.3,-1841],[-348,-2010],[-434,-2308],[-502,-2393],[-519,-2501],
    [-454,-2537],[-391,-2586.6],[-442.8,-2752],[-486.8,-2842],[-550,-2751.6]])lamp(p)
}
