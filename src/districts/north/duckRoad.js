import {site} from '../../core/site.js'
import {roadSpan,crown} from './duckRoadLevels.js'
import {standards,fieldEdge,pitCovert} from './duckCloses.js'
import {farmTrack,gateWear} from '../../landscape/v2/wear.js'
import {workedField} from '../../landscape/v2/cultivation.js'
import {parcel,path,gravel,clay} from '../../landscape/cover.js'
import {cow} from '../../activity/cattle.js'
import {run,face,groundLevel,sides,brick,trim,iron,gradedSill} from '../../architecture/range.js'
import {villageRange,cartShed,light,stack,store} from './duckRanges.js'
import {dryWall} from './duckWalls.js'

function crossing(){
  const {A,B,turn,top}=roadSpan
  const f=site(0,0,A,B,turn)
  for(let x=-72.5;x<73;x++){
    const y=crown(x)-f.height,r=Math.atan(crown(x+.5)-crown(x-.5))
    f.box(x,y-.17,0,1.023,.34,7.86,'#a49276',0,r)
    for(const k of sides){
      if(Math.abs(x)<13){
        f.box(x,y+.42,k*3.72,1.014,1.28,.42,brick,0,r)
        f.box(x,y+1.13,k*3.72,1.03,.165,.55,trim,0,r)
      }else{
        if((x+.5)%2===0)f.box(x,y+.27,k*3.76,.14,1.65,.15,'#64513c')
        for(const v of [.42,.83])f.box(x,y+v,k*3.76,1.02,.115,.073,'#7c694f',0,r)
      }
    }
  }
  for(const k of sides){
    f.box(0,top-f.height-.39,k*3.77,13.9,.69,.26,iron)
    for(const y of [-.694,-.138])f.box(0,top-f.height+y,k*3.77,13.92,.087,.36,iron)
    for(let i=-5;i<=5;i++)f.box(i*1.26,top-f.height-.41,k*3.91,.082,.57,.094,iron)
    for(const j of sides){
      const h=crown(k*12.84)-f.height
      f.box(k*12.84,h+.36,j*3.72,.66,1.47,.655,brick)
      f.box(k*12.84,h+1.19,j*3.72,.738,.183,.724,trim)
    }
    f.box(k*7.91,top-f.height-3.55,0,2.43,6.47,7.79,brick)
    f.box(k*7.88,top-f.height-.72,0,2.71,.27,8,trim)
    f.obstacle(0,3.76*k,146,.28)
  }
}

// OS orchards 55 and 271. Stagger the fruit trees within their enclosures.
// Species, gate designs, grazing stock and cultivation are interpretations.
function orchard(g,points,spacing){
  workedField({points,use:'orchard'})
  const fruit=[]
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
  let row=0
  for(let z=Math.min(...zs)+5;z<Math.max(...zs);z+=spacing,row++){
    for(let x=Math.min(...xs)+6+(row%2)*spacing/2;x<Math.max(...xs);x+=spacing){
      let inside=false
      for(let i=0;i<points.length;i++){
        const [a,b]=points[i],[u,v]=points[(i+1)%points.length]
        if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
      }
      if(inside)fruit.push([x+1.4*Math.sin(z),z+1.3*Math.cos(x),5.4+Math.sin(x+z)])
    }
  }
  standards(g,fruit,'orchard')
}
// Leave the three working tracks open. The leaf hangs on the first
// post on the field side, pulled back clear of the metalled lane.
function gate(a,b,x,z,angle=0){
  const f=run(a,b,x,z),w=f.w-.25
  const foot=groundLevel(f,-f.w/2,0)
  for(const k of sides){
    const X=k*f.w/2
    f.box(X,groundLevel(f,X,0)+.52,0,.19,1.89,.21,'#584737')
    f.obstacle(X,0,.19,.21)
  }
  const leaf=face(f,-w/2,0,angle)
  const y=Math.max(foot,groundLevel(leaf,w,0)-.07)
  for(const u of [.076,w-.076])leaf.box(u,y+.66,0,.122,1.12,.089,'#80664a')
  for(let i=0;i<5;i++)leaf.box(w/2,y+.24+i*.222,0,w,.106,.069,'#968065')
  leaf.beam(.096,y+.21,.07,w-.096,y+1.14,.07,.105,'#80664a')
  for(const h of [.23,1.11])leaf.box(.16,y+h,.069,.53,.065,.05,iron)
  leaf.obstacle(w/2,0,w,.18)
  if(angle)gateWear({from:[a,b],to:[x,z]})
}
function stooks(a,b){
  const f=site(0,0,a,b,.4)
  for(let j=-2;j<=2;j++)for(const k of sides){
    f.beam(.28*j,.08,k*.51,.28*j,1.38,-k*.07,.262,'#c4a361')
    f.box(.28*j,.86,k*.18,.275,.056,.28,'#8b693a')
  }
}
// SP3408. The two hatches at the north gate of 265 describe a
// narrow return at the road end of the deeper range. No surviving
// elevations identified. Infer a dwelling with the workroom towards
// the meadow and a barn on 271a, clear of the orchard gate.
export function roadCloses(){
  const details={source:'OS 25-inch SP3408 parcels 265–267, 271a and 55',
    inferred:'Occupancy, heights and end bays, outbuildings, stack and yard access'}
  const f=villageRange('road-close',[-16248,-3078,-16236,-3081],7.73,4.59,2.72,'#7c7164',
    {...details,gableEnds:[1]})
  const entry=1.65
  f.front.door({id:'entry',x:entry,width:.94,height:2.01,paint:'#4b5345',sill:gradedSill(f,entry,.94)})
  for(const x of [-3.87,-.77,4.12]){
    light(f.front,'upper-'+x,x,3.61,1.09,1.18,true)
    if(x!==-.77)light(f.front,'lower-'+x,x,1.51,1.26,1.29,true)
  }
  f.back.door({id:'yard',x:3.84,width:1.31,height:2.12,kind:'boarded',paint:'#57412e',sill:gradedSill(f.back,3.84,1.31)})
  light(f.back,'stair',.38,2.72,.774,1.46,false,1)
  light(f.back,'work',1.88,1.43,1.38,1.09)
  light(f.gables[1],'attic',-.66,5.16,.782,.92)
  for(const k of sides)stack(f,k*5.54,7.31,-3.86)
  const right=f.w/2
  const el=villageRange('road-close-return',[...f.point(right,-7.73),...f.point(right,-14.75)],
    4.06,2.83,1.61,'#814e37',details)
  el.front.door({id:'stall',x:1.63,width:1.68,height:2.18,sill:gradedSill(el,1.63,1.68),kind:'boarded',paired:true})
  light(el.front,'yard',-1.47,1.61,1.23,.91)
  light(el.back,'vent',1.4,1.86,.7,.61,false,1)
  // SP3408. The Witney Park hedge closes this forecourt on the
  // south. Set the wicket in the return to the road, inside the tip.
  dryWall([f.point(-right,0),f.point(-right,5.26)],.76)
  dryWall([f.point(right,0),f.point(right,.671)],.76)
  dryWall([f.point(right,2.39),f.point(right,3.18)],.76)
  path([f.point(entry,.11),f.point(entry,1.53),f.point(right,1.53),[-16230,-3080]],1.15)
  cartShed('close-cart',[-16196,-2954,-16187,-2956],4.04,2.71,details.source)
  store('dike-hut',[-15992,-2921,-15988,-2925],4.53)
  cartShed('moors-shelter',[-15969,-2546,-15961,-2551],3.76,2.75,details.source)
  const barn=villageRange('road-orchard',[-16051,-2693,-16034,-2702],5.12,3.46,2.22,'#777163',
    {...details,gableEnds:[-1,1]})
  for(const [face,x] of [[barn.front,-1.22],[barn.back,1.22]]){
    const sill=gradedSill(face,x,2.82)
    face.door({id:'cart',x,width:2.82,height:2.99-sill,sill,kind:'boarded',paired:true})
    face.box(x,3.087,.043,3.24,.226,.238,'#57412e')
    face.box(x,sill-.183,.14,3.03,.366,.49,'#a19983')
    for(const u of [-6.51,6.51])light(face,'air-'+u,u,2.22,.53,.721,false,1)
  }
  for(const k of sides){
    const g=barn.gables[k]
    g.door({id:'loft',x:0,width:1.23,sill:2.87,height:1.24,kind:'boarded',paired:true})
    g.box(0,4.22,.031,1.59,.176,.211,'#5f4432')
  }
  parcel([barn.point(-10,.08),barn.point(9,.08),barn.point(8,6),barn.point(-11,4.7)],gravel)
}

export function duckRoad(g){
  crossing()
  orchard(g,[[-16009,-3118],[-15933,-3092],[-15944,-3013],[-15907,-3006],[-15892,-2954],[-15925,-2920],[-15973,-2979]],15.2)
  orchard(g,[[-15877,-3045],[-15846,-3048],[-15836,-3007],[-15882,-2965]],13.6)
  orchard(g,[[-16026,-2668],[-15997,-2688],[-15926,-2601],[-15981,-2559]],13)
  pitCovert(g)
  // Arable strips and enclosed pasture either side of the GWR.
  workedField({use:'arable',points:[[-16210,-2948],[-16043,-3000],[-16009,-2915],[-16153,-2808],[-16205,-2878]]})
  workedField({use:'hay',points:[[-16139,-2780],[-15996,-2904],[-15913,-2800],[-16058,-2708]]})
  workedField({use:'pasture',points:[[-16044,-2696],[-15908,-2792],[-15799,-2665],[-15911,-2604]]})
  workedField({use:'arable',points:[[-15907,-2589],[-15790,-2655],[-15741,-2609],[-15877,-2513]]})
  workedField({use:'hay',points:[[-15979,-2540],[-15918,-2585],[-15836,-2389],[-15911,-2371]]})
  workedField({use:'pasture',points:[[-15877,-2506],[-15731,-2601],[-15677,-2509],[-15834,-2410]]})
  workedField({use:'arable',points:[[-15901,-2348],[-15759,-2373],[-15757,-2228],[-15855,-2180]]})
  workedField({use:'pasture',points:[[-16214,-2266],[-15931,-2341],[-15867,-2165],[-16103,-2189]]})
  workedField({use:'hay',points:[[-15841,-2070],[-15713,-2100],[-15688,-2048],[-15820,-1984]]})
  parcel([[-15926,-2271],[-15913,-2285],[-15906,-2271],[-15926,-2257]],clay)
  for(let i=0;i<6;i++){
    stooks(-16167+i*18,-2907-i*6)
    stooks(-15863+i*13,-2318-i*3)
  }
  for(let i=0;i<9;i++)cow(g,-15931+6*i,-2702+19*Math.sin(i*4),i*1.23,1911+i,i*.61)
  for(let i=0;i<6;i++)cow(g,-15989+i*7,-2241+11*Math.sin(i*7),i*2.7,1880+i,i*.74)
  for(const line of [
    [[-16213,-2940],[-16210,-2891],[-16198,-2861],[-16167,-2804]],
    [[-16231,-3058],[-16228,-2978],[-16222,-2890],[-16214,-2858],[-16184,-2807]],
    [[-16174,-2789],[-16126,-2742],[-16074,-2700],[-16060,-2684],[-16031,-2632],[-16000,-2562]],
    [[-16143,-2782],[-16085,-2731],[-16065,-2712]],
    [[-16044,-2688],[-16013,-2626],[-15987,-2561]],
    [[-15977,-2548],[-15920,-2589],[-15829,-2386]],
    [[-16026,-2670],[-15995,-2694],[-15923,-2604]],
    [[-15878,-2505],[-15840,-2518],[-15798,-2554],[-15738,-2593]],
    [[-15830,-2407],[-15693,-2498],[-15681,-2504]],
    [[-16098,-2180],[-16010,-2189],[-15872,-2176]],
    [[-15989,-2530],[-15971,-2481],[-15953,-2437]],
    [[-15979,-2536],[-15955,-2476],[-15939,-2434]],
    [[-15897,-2284],[-15876,-2220],[-15865,-2164]],
    [[-15864,-2159],[-15861,-2080]],
    [[-15878,-2279],[-15859,-2220],[-15848,-2180],[-15847,-2081]],
    [[-15845,-2073],[-15703,-2105],[-15601,-2126]],
    [[-15844,-1969],[-15884,-2014],[-15875,-2057],[-15996,-2114]],
    [[-15752,-2365],[-15741,-2276],[-15753,-2229],[-15752,-2192],[-15729,-2150]],
    [[-15748,-2229],[-15624,-2252],[-15586,-2262]],
    [[-16011,-3123],[-15918,-3100]],[[-16010,-3116],[-15981,-3014],[-15960,-2959],[-15927,-2914]],
    // The path from the Crofts cuts the orchard corner. Infer a
    // second gap through the hedge on its approach to the allotments.
    [[-15922,-2922],[-15891,-2951]],[[-15878,-2962.74],[-15837,-3001],[-15855,-3052],[-15879,-3054]],
    [[-16216,-2962],[-16179,-2972],[-16188,-3088],[-16168,-3180],[-16093,-3186]],
    [[-16167,-3096],[-16070,-3094]],[[-16132,-2767],[-15960,-2870]],
    [[-16222,-2130],[-16121,-2090],[-16004,-2071]]
  ])fieldEdge(g,line,1.37,1,'laid',.79)
  for(const p of [[-16065,-2712,-16060,-2708,2.57],[-15981,-2541,-15979,-2536,2.67],
    [-15865,-2164,-15864,-2159,-2.68],
    [-15753,-2229,-15748,-2229],[-15953,-2437,-15951,-2432]])gate(...p)
  farmTrack([[-15989,-2539],[-15981,-2538],[-15963,-2546]],2.34)
  farmTrack([[-15857,-2161],[-15865,-2161],[-15896,-2173]],2.38)
  // Leave the turnpike at its bend and work along the barn apron.
  // The old straight chord ran through 271a. Infer a tight return
  // around the east gable between the opposing cart doors.
  path([[-16064,-2704],[-16054,-2691],[-16048,-2691],[-16042,-2694],
    [-16034,-2698],[-16031,-2701],[-16031,-2706]],3,gravel)
  farmTrack([[-16064,-2704],[-16062.5,-2710],[-16053,-2717]],2.32)
  standards(g,[[-16234,-3024,11],[-16226,-2927,8],[-16221,-2891,12,'oak'],[-16190,-2844,9],
    [-16153,-2792,13,'elm'],[-16093,-2716,9],[-16072,-2702,7],[-16038,-2642,10],[-16010,-2590,8],
    [-15995,-2545,12,'oak'],[-15975,-2529,8],[-15949,-2471,12],[-15961,-2453,8],[-15881,-2223,9],
    [-15873,-2176,11],[-15845,-2134,9],[-15869,-2102,8],[-15865,-2055,12,'elm'],[-15862,-2011,7],
    [-15856,-1987,9],[-15823,-1988,8,'alder'],[-15804,-1998,9],[-15774,-2014,11,'willow']])
}
