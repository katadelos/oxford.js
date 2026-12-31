// 1899, before the 1903 change of use. Oxford Lifelong Learning,
// “Acquisition of Rewley House”, OldRewley.jpg. The return on St John
// Street has its own bay beyond the cone, and the two close doors
// halfway along the run share a pier. Compare the four peaks and the
// school’s 2/1/2 window rhythm from Wellington Square (Street View,
// June 2008, 27.99,-284.25 and 43.27,-299.89). The school yard
// follows the OS north sheet, without the subsequent infill.
import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {face,sides,pi,stack,brickHead,groundLevel} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {joinedGable} from '../../architecture/gable.js'
import {cantedPlan,projection} from '../../architecture/masonry/facetedBay.js'
import {samples,sweep} from '../../architecture/geometry/surfaces.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {fallPipe} from '../../architecture/roofs/eavesIron.js'
import {frontage,lobby,light,gutter,ledge,iron,old,grey,putty,red,tiles,dress} from '../../union/streetFabric.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {path,parcel,lawn,gravel} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {spray} from '../../architecture/beddingPlants.js'

const stock=material('brick','#a1896b'),buff=material('brick','#b99a71')
const bands=material('ashlar','#c6a783'),lintel=material('brick','#8c6044')
const source='OGT Wellington Square (2023), OS north inset. OldRewley.jpg, Oxford Lifelong Learning. Street View June 2008.'
const inferred='Rear fenestration, returns of mouldings, ironwork, roof pitch, school hood and garden detail.'
const blue='#273844',earth={priority:15,height:0,colour:'#97806a'}

function range(f,id,d,h,r,wall,gables=[],ends=sides){
  const spec={id:'wellington/'+id,depth:d,eaves:h,wall,period:1899,source,inferred,
    frontDepth:.547,rearDepth:.421,gableEnds:ends,endDepth:{'-1':.461,1:.461},
    roof:{rise:r,cover:wall===red?tiles:grey}}
  const peaks=gables.map(([x,width,rise],i)=>joinedGable(spec,{id:'peak-'+i,x,width,rise,coping:bands}))
  if(peaks.length)spec.roof.crossings=peaks.map(p=>p.wing)
  const shell=streetRange(spec,f)
  for(const [i,p] of peaks.entries()){
    const g=p.build(shell.front),w=gables[i][1]
    for(const k of sides){
      g.box(k*(w/2-.101),h+.053,.065,.241,.238,.213,dress)
      g.beam(k*(w/2-.023),h+.041,.113,0,h+gables[i][2]+.109,.113,.048,old)
    }
  }
  gutter(shell.rear,h)
  for(const x of [-1,1])fallPipe(shell.front,x*(f.w/2-.127),h-.068,groundLevel(f,x*(f.w/2-.127)))
  return shell
}

function sash(g,id,x,y,w,h,n=2,blind=.19){
  light(g,id,x,y,w,h,n,'sash',2,putty,{blind,drape:w>1.29?'#d8cab6':null})
  const b=y-h/2,t=y+h/2
  g.box(x,b-.079,.035,w+.31,.133,.286,bands)
  ledge(g,x,b-.062,w+.351)
  brickHead(g,x,t,w,lintel,w+.397)
  for(const k of sides){
    for(const [v,u] of [[b+.118,.227],[t-.117,.235]])
      g.box(x+k*(w/2+.064),v,.016,.124,u,.079,bands)
  }
}

const roll=[[-.041,-.103],[.098,-.103],[.112,-.067],[.157,-.051],[.164,-.019],
  [.15,.009],[.103,.021],[.104,.048],[.176,.071],[.172,.123],[-.031,.147]]
function bay(g,x,id,returning=false){
  const w=3.286,d=.818
  const bay=projection(face(g,x,0),cantedPlan({width:w,frontWidth:1.712,projection:d}))
  const {leaves}=bay.storey(g,{id,base:-.508,top:7.779,wall:stock})
  for(const [i,f] of leaves.entries()){
    const w=i===1?1.337:.721
    for(const [j,y] of [2.196,5.957].entries()){
      light(f,'sash-'+j,0,y,w,2.169,i===1?2:1,'sash',2,putty,
        {blind:i===1?.193:.028,drape:j?null:'#d7c8b2'})
      const r=y+1.0845
      for(let m=-3;m<=3;m++)f.box(m*w/7,r+.096,.039,w/7-.005,.189,.098,lintel,0,-m*.032)
      for(const k of sides){
        f.box(k*(w/2+.068),y+.014,.021,.123,2.234,.091,bands)
        f.box(k*(w/2+.063),r-.028,.057,.166,.122,.136,dress)
      }
    }
    const n=i===1?5:3
    for(let j=0;j<n;j++){
      const u=f.w*((j+.5)/n-.5)
      f.box(u,7.444,.084,.168,.277,.194,old)
      f.box(u,7.562,.131,.238,.079,.212,bands)
      f.cyl(u,7.396,.167,.057,.057,.039,dress,12,0,pi/2)
    }
  }
  for(const y of [.449,1.013,3.887,4.782,7.286,7.688])bay.band(y,y===3.887?bands:old,roll)
  bay.weather({y:7.812,rise:.311,out:.194,thickness:.065,colour:'#655d55'})
  g.obstacle(x,d/2,1.712,d)
  for(const k of sides)g.obstacle(x+k*1.249,d/2,1.131,.089,k*Math.atan2(d,.787))
  if(returning)sash(g,'return-attic',x,9.127,1.366,1.627)
}

function head(f,x,y,w,h,paint){
  const pitch=samples(16,t=>[x+w*(t-.5),y+h*(1-Math.abs(2*t-1))**.72,0])
  runMoulding(f,{plane:'elevation',path:pitch,section:roll,colour:paint})
}

// The transom contains an open circular eye between the two spandrels.
// The tangent changes at the point above the meeting stiles.
function entry(g,x,id){
  const y=lobby(g,x,1.046,2.332,{step:.331,paint:blue,fan:.476,setback:.324,id})
  const f=retain(g,'pointed-door')
  head(f,x,y,1.311,.427,dress)
  const c=y+.864
  f.box(x,c,-.004,1.291,.779,.067,'#282a2b')
  const path=samples(34,t=>[x+.387*Math.cos(2*pi*t),c+.341*Math.sin(2*pi*t),.056],true)
  sweep(f,new Color(old.tint),path,[[-.058,-.026],[-.058,.033],[-.038,.06],[.038,.06],[.056,.033],[.056,-.046]],
    {up:[0,0,1],closed:true,loop:true})
  for(const k of sides){
    f.box(x+k*.719,(y+.277)/2,.065,.185,y-.107,.213,old)
    f.box(x+k*.719,y-.025,.08,.226,.179,.266,bands)
    f.box(x+k*.719,y+.589,.048,.167,1.076,.166,bands)
    for(let j=-1;j<=1;j++)f.ball(x+k*.719+j*.064,y-.027,.209,.032,.047,.018,dress)
    f.beam(x+.652*k,y+.321,.058,x+.384*k,c,.071,.079,bands)
  }
  f.box(x,y+1.307,.052,1.759,.213,.216,bands)
  pavedApron(f,x-.715,.317,1.43,.523,2,1,.137,.123)
}

function guard(g,a,b){
  const n=Math.ceil((b-a)/.138),f=retain(g,'cellar-guard'),x=(a+b)/2
  const y=groundLevel(g,x,1.01)
  f.box(x,y+.16,.995,b-a,.415,.17,old)
  for(const v of [.482,1.069])f.box(x,y+v,.985,b-a,.038,.042,iron)
  for(let i=0;i<=n;i++){
    const u=a+(b-a)*i/n,w=i&&i<n?.019:.043
    f.box(u,y+.773,.985,w,.854,w,iron)
    f.cyl(u,y+1.205,.985,.008,.026,.112,iron,7)
    f.cyl(u,y+1.136,.985,.03,.03,.031,iron,8)
  }
  for(const u of [a,b]){
    f.box(u,y+.16,.461,.125,.414,.922,old)
    for(const v of [.482,1.069])f.box(u,y+v,.477,.042,.038,.973,iron)
    for(let i=0;i<7;i++)f.box(u,y+.761,.13*i,.019,.824,.019,iron)
  }
  f.obstacle(x,.543,b-a,1.075)
}

function houses(s){
  const f=frontage(s,[40.5,-280.7],[17.54,-269.53]),w=f.w/4,d=10.49
  const axes=[-1.696,-.692,.692,1.692].map(a=>a*w)
  const {front:g,rear,ends}=range(f,'four-houses',d,10.39,4.18,buff,axes.map(x=>[x,3.812,2.83]))
  for(const v of [3.872,7.676])g.box(0,v,.046,f.w,.183,.144,bands)
  for(const x of [-w,0,w]){
    fallPipe(g,x,10.284,groundLevel(g,x))
    stack(f,x,14.35,-d/2,3,buff)
  }
  for(const [i,x] of axes.entries()){
    bay(g,x,'oriel-'+i)
    if(i===1||i===2)for(const k of sides)sash(g,'loft-'+i+'-'+k,x+.499*k,9.092,.801,1.491,1)
    else sash(g,'attic-'+i,x,9.092,1.398,1.531)
    if(i===3){
      const hood=face(g,x,.833)
      for(const y of [2.209,5.966]){
        head(hood,0,y+1.045,1.783,.519,bands)
        for(const k of sides){
          hood.box(k*.876,y+.774,-.061,.167,.511,.248,bands)
          hood.box(k*.876,y+.577,-.056,.224,.108,.291,dress)
        }
      }
    }
    const u=[-1.186,-.182,.182,1.186][i]*w
    entry(g,u,'door-'+i)
    sash(g,'stairs-'+i,u,5.852,.857,1.852,1)
    sash(g,'closet-'+i,u,9.127,.769,1.189,1)
    guard(g,x-1.707,x+1.707)
    const m=(1.5-i)*w
    for(let j=0;j<3;j++)for(const k of sides){
      if(!j&&k===1)continue
      sash(rear,'rear-'+i+'-'+j+'-'+k,m+k*1.275,[1.95,5.607,8.86][j],1.207,1.751)
    }
    lobby(rear,m+1.275,.924,2.165,{id:'service-'+i,paint:'#495242',kind:'boarded',setback:.237})
    pavedApron(rear,m+.616,.033,1.318,.846,2,1,.099,.025)
  }
  const street=ends[1]
  bay(street,1.93,'street-bay',true)
  entry(street,-1.427,'end-door')
  for(let j=0;j<2;j++)sash(street,'landing-'+j,-1.427,5.827+3.305*j,.901,1.613,1)
  street.sign('WELLINGTON SQUARE',-3.53,3.791,.17,2.312,.371,dress.tint,iron.tint)
  // A little pointed roof marks the entrance in the return.
  const x=-1.427
  // The tower breaks the belt above the doorway. Its two engaged
  // piers carry the splayed underside of the slate cap. Return the
  // sill courses against them instead of cantilevering over the bay.
  for(const k of sides){
    const u=x+k*1.041
    street.box(u,5.102,.197,.281,10.298,.417,stock)
    street.box(u,.272,.254,.381,.819,.541,bands)
    street.box(u,10.106,.341,.477,.334,.722,bands)
    street.beam(u,9.377,.361,u,10.078,.96,.223,old)
    for(const y of [3.872,7.676]){
      street.box(u,y,.262,.342,.183,.58,bands)
      street.box(u,y+.121,.244,.372,.071,.607,dress)
    }
  }
  for(const y of [3.872,7.676]){
    street.box(x,y,.209,1.911,.18,.461,bands)
    street.box(x,y+.116,.226,1.929,.059,.488,dress)
  }
  street.box(x,10.337,.427,2.414,.271,.851,old)
  street.box(x,10.159,.328,2.329,.119,.662,stock)
  street.cyl(x,10.233,-.459,1.402,1.016,.374,bands,8,0,0,pi/8)
  street.cyl(x,10.307,-.459,1.594,1.413,.327,bands,8,0,0,pi/8)
  street.cyl(x,11.962,-.459,.054,1.953,3.189,grey,8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/4
    street.beam(x+1.953*Math.sin(a),10.373,-.459+1.953*Math.cos(a),x,13.594,-.459,.044,iron)
  }
  street.cyl(x,13.84,-.459,.021,.037,.635,iron,8)
  street.ball(x,13.723,-.459,.091,.091,.093,bands)
  for(const y of [3.872,7.676])street.box(0,y,.04,d,.183,.118,bands)
  for(const y of [2.477,5.868,9.127]){
    for(let i=0;i<7;i++){
      const u=Math.abs(y-2.477)<.01?1.791:1.439
      g.box(w*2-.143,y-u+i*.377,.032,i%2?.352:.221,.365,.09,bands)
      street.box(-d/2+.174,y-u+i*.377,.032,i%2?.221:.352,.365,.09,bands)
    }
  }
  const corner=retain(street,'roundel')
  corner.cyl(-3.613,8.937,.058,.367,.367,.119,bands,24,0,pi/2)
  corner.cyl(-3.613,8.937,.114,.284,.284,.037,iron,24,0,pi/2)
  for(let j=-2;j<=2;j++)corner.box(-3.613,8.937+j*.094,.143,2*Math.sqrt(.284**2-(j*.094)**2),.037,.039,old)
  for(const [i,y] of [1.914,5.693,8.903].entries())sash(ends[-1],'side-'+i,.345,y,.934,1.542)
  gardens(s,rear,w)
}

// Long partitions terminate on a cross wall. The public alley stays
// outside all four gardens, turning beneath the school return.
function gardens(s,g,w){
  const plot=10.16
  for(let i=0;i<=4;i++){
    const x=w*(i-2),y=groundLevel(g,x,5)+1.53
    g.box(x,y-1.125,plot/2,.237,2.25,plot,red)
    g.box(x,y,plot/2,.321,.14,plot,bands)
    g.obstacle(x,plot/2,.237,plot)
    if(!i)continue
    const c=x-w/2
    const at=(u,v)=>g.survey(c+u,v)
    g.box(c,y-1.125,plot,w,2.25,.237,stock)
    g.box(c,y,plot,w,.139,.314,bands)
    g.obstacle(c,plot,w,.237)
    parcel([at(-w/2,0),at(w/2,0),at(w/2,plot),at(-w/2,plot)],lawn)
    path([at(1.275,.216),at(1.291,1.732),at(1.585,3.265),at(1.623,8.362),at(-1.68,8.382)],.876)
    parcel([at(-2.86,1.47),at(-1.71,1.47),at(-1.71,8.22),at(-2.86,8.22)],earth)
    standard(s,...at(-.967,6.695),i%2?5.119:5.86,i%2?'orchard':'maple',{spread:.693})
    for(let j=0;j<13;j++){
      const a=c-2.372,b=1.65+.468*j
      shrub(s,...g.survey(a,b),.733+.26*Math.cos(j))
      spray(g,a+.537,groundLevel(g,a+.537,b),b,i*17+j,['#d2ae82','#a14436','#e4d4b2'][j%3])
    }
  }
  for(const x of [-2*w,2*w]){
    const y=groundLevel(g,x,plot)
    g.box(x,y+.733,plot,.39,1.817,.397,red)
    g.box(x,y+1.656,plot,.457,.123,.455,bands)
    g.box(x,y+1.744,plot,.391,.056,.397,dress)
  }
  const street=face(g,-2*w,5.002,-pi/2)
  ivy(street,[[2.34,.726,.15,1.108,.743],[-1.411,.808,.143,1.472,.567]])
}

function school(s){
  const f=frontage(s,[60,-290.35],[42,-281.28])
  const {front:g,rear,ends}=range(f,'rewley',7.28,12.19,3.89,stock,
    [[-4.081,4.942,3.028],[.851,2.957,1.911],[5.868,4.977,3.117]])
  const axes=[-8.246,-5.046,-3.12,.557,4.734,6.759]
  for(const [i,x] of axes.entries()){
    for(let j=0;j<3;j++)sash(g,'class-'+i+'-'+j,x,2.617+3.675*j,1.153,j===1?2.278:1.926)
    if(i===1||i===2||i===4||i===5)sash(g,'upper-'+i,x,11.613,1.033,.925)
  }
  sash(g,'centre',.865,11.523,1.106,1.021)
  for(const x of [-6.792,-1.79,3.661,8.342]){
    g.box(x,5.967,.079,.313,12.247,.218,buff)
    fallPipe(g,x+.144,12.082,groundLevel(g,x))
  }
  for(const y of [4.618,8.296])g.box(0,y,.032,g.w,.137,.131,bands)
  for(const k of sides){
    const edge=2.318+k*.931
    g.box((edge+k*f.w/2)/2,1.344,.042,f.w/2-edge*k,.137,.133,bands)
  }
  for(const x of [-6.462,-1.542,7.864])stack(f,x,15.831,-3.64,3,buff)
  const x=2.318
  const H=lobby(g,x,1.387,2.512,{step:.729,paint:'#233244',paired:true,fan:.373,setback:.361,id:'entrance'})
  for(let j=1;j<=3;j++)g.box(x,H-2.582-j*.168,.113+.259*j,1.794,.191,.284,old)
  for(const k of sides){
    g.box(x+k*.859,2.114,.121,.178,3.012,.236,blue)
    g.beam(x+k*1.243,H+.374,.236,x,H+1.109,.236,.147,blue)
    g.beam(x+k*1.253,H+.421,.337,x,H+1.156,.337,.046,putty)
    g.box(x+k*.879,H+.288,.316,.139,.112,.621,blue)
    g.beam(x+k*.879,H+.258,.552,x+k*.879,H-.404,.184,.068,iron)
    const cap=face(g,x+k*.879,.157)
    cap.box(0,H-.383,.021,.133,.181,.046,iron)
    for(const v of [.063,-.063])cap.ball(0,H-.383+v,.056,.012,.012,.013,old)
    g.box(x+k*.615,H+.865,.332,1.463,.077,.736,grey,0,-k*.538)
    for(const d of [.414,.461])g.beam(x+k*1.246,H+d,.697,x,H+.735+d,.697,.044,putty)
  }
  g.box(x,H+.412,.122,2.39,.161,.414,blue)
  g.gable(x,H+.493,.091,.176,.597,2.081,blue,pi/2)
  g.cyl(x,H+.613,.214,.211,.211,.06,bands,17,0,pi/2)
  g.cyl(x,H+.613,.256,.147,.147,.041,blue,17,0,pi/2)
  guard(g,-9.439,1.112)
  guard(g,3.481,8.326)
  for(let j=0;j<3;j++){
    sash(ends[1],'side-'+j,-.618,2.477+3.71*j,1.075,1.902)
    for(const [i,x] of [-8.38,2.079,4.845,7.847].entries())sash(rear,'quad-'+i+'-'+j,x,2.318+3.652*j,1.234,1.904)
  }
  const side=face(f,6.69,-10.435,pi/2)
  side.w=6.31
  const link=range(side,'school-link',6.91,10.26,3.5,stock,[],[])
  for(const p of [link.front,link.rear]){
    for(const x of [-1.54,1.54])for(let j=0;j<3;j++){
      if(x===1.54&&!j){
        lobby(p,x,1.092,2.33,{paint:blue,kind:'boarded',id:'yard-entrance',setback:.276})
        pavedApron(p,x-.756,.104,1.512,.814,2,1,.083,.021)
      }else sash(p,'link-'+x+'-'+j,x,1.925+j*3.271,1.194,1.712)
    }
  }
  const q=face(f,-.61,-20.77,pi)
  q.w=18.86
  const block=range(q,'school-back',7.18,8.85,4.09,red,[[-3.49,3.212,2.533],[3.49,3.212,2.533]])
  for(let j=-2;j<=2;j++)for(const [i,y] of [2.203,6.39].entries()){
    sash(block.front,'hall-'+j+'-'+i,j*3.49,y,1.624,2.398)
    if(j<0)sash(block.rear,'hall-court-'+j+'-'+i,j*3.49,y,1.624,2.398)
  }
  for(const k of sides)for(const j of [0,1])for(const i of sides)
    sash(block.ends[k],'end-'+i+'-'+j,i*1.356,2.224+3.981*j,1.16,2.1)
  parcel([[41.964,-281.28],[40.5,-280.69],[49.537,-262.132],[52.47,-263.298],[49.24,-269.71],
    [51.141,-270.668],[48.302,-276.303],[45.274,-274.778]],earth)
  const alley=[[41.214,-281.047],[42.963,-277.45],[44.604,-274.078],[45.912,-271.389],
    [47.776,-267.559],[50.248,-262.927],[51.275,-260.365]]
  path(alley,1.273,gravel)
  path([alley[3],[47.571,-272.24],link.front.survey(1.54,.382)],1.267)
  parcel([f.survey(-10.02,-7.28),f.survey(-.22,-7.28),f.survey(-.22,-13.59),f.survey(-10.02,-13.59)],earth)
  path([f.survey(-10.81,-10.6),link.rear.survey(1.54,.417)],1.496)
  for(let i=0;i<9;i++)shrub(s,...f.survey(-9.267+i*.895,-12.971),.745+.209*Math.cos(i))
  for(const x of [8.891,9.614])shrub(s,...f.survey(x,-8.098),1.146)
  ivy(ends[1],[[2.916,1.94,.034,.531,2.379],[2.498,3.625,.039,.384,1.022]])
  const margin=block.ends[-1]
  for(const x of [-2.467,-.127,2.677]){
    const u=x===-.127?.127:.337
    shrub(s,...margin.survey(x,.413),.533+u)
    for(let i=0;i<4;i++){
      const a=x+.191*(i-1.5)
      spray(margin,a,groundLevel(margin,a,.696),.696,i+2,'#ebe4ce')
    }
  }
}

export function south(s){
  houses(s)
  school(s)
}
