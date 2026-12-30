import {retain} from '../../core/placement.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {carving} from '../../architecture/ornament/relief.js'
import {gaugedHead} from '../../architecture/masonry/gaugedHead.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {ivy} from '../../landscape/shoots.js'
import {material} from '../../architecture/materials.js'
import {hippedRange} from '../../architecture/hipped.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {face,stack,slate,iron,sides,brick,arch,brickHead,groundLevel} from '../../architecture/range.js'
import {shopOverPassage} from './broadPassage.js'

// OS 25-inch street line. Oxford History, Broad Street north 48–51:
// aerial_blackwells.jpg and blackwells_shoredup.jpg distinguish the
// shuttered left half from the two houses lost in 1936. Blackwell took
// No. 51 in 1887, but did not take Chaundy's until 1919.
// Street View p-NB6fhiNSZft9CpDpxZAQ (April 2026), looking NNW, and
// the EA surface section N206474.5 for the surviving pair only.
const chalk='#e8e1ce',plaster=material('render','#dfd4b9')
const blue='#1d3240',sash={kind:'sash',lights:3,rows:4,trim:material('paint',chalk)}
// Shared bearing through the shops keeps the two sides of Bliss Court parallel.
const pub=[465.16,31.82],books=[469.35,30.96],court=[479.21,28.38],end=[490.24,25.49]
function premises(no,from,to,wall,depth,eaves,rise,source,inferred){
  return {id:'broad-street/'+no,period:1905,from,to,depth,eaves,wall,
    roof:{kind:no==='50-51'?'hipped':'pitched',rise,cover:slate},
    source:'Oxford History, Broad Street north '+no+', occupier tables. '+source,
    inferred:inferred+' Heights, rear windows, colours, lettering and stock estimated.'}
}

// POX0136238 (1910) and the 1936 shoring photograph. Street View
// at 356° resolves about 30 blades per upper leaf. The blades pitch
// outwards. A bevel on the toe and an overlap at the heel keep the
// reflected line distinct from the dark slit below it.
const blade=stockSection('blackwell-louvre',[[-.5,.443],[-.446,.5],[.45,-.303],
  [.5,-.393],[.5,-.462],[.457,-.5],[.349,-.5],[-.5,.269]])('#38554c')
const leaf=material('paint','#263e38')
const weather=stockSection('blackwell-weather',[[-.5,-.5],[.212,-.5],[.241,-.399],
  [.272,-.4],[.282,-.5],[.463,-.5],[.5,-.442],[.5,.215],[-.241,.5],[-.5,.5]])
function shutters(f,x,y,h){
  const p=retain(f,'shutters'),w=.491,count=Math.round((h-.09)/.062),pitch=(h-.092)/count
  for(const k of sides){
    const u=x+k*.856,hinge=x+k*.609
    for(const side of sides){
      p.box(u+side*(w/2-.017),y,.076,.034,h,.11,leaf)
      p.box(u,y+side*(h/2-.024),.076,w-.06,.048,.11,leaf)
      const b=y+side*(h/2-.118)
      p.cyl(hinge,b,.147,.014,.014,.115,iron,10)
      p.box(hinge+.081*k,b,.134,.172,.034,.007,iron)
      f.box(hinge,b,.077,.019,.065,.154,iron)
      for(const d of [.035,.122])f.cyl(hinge+k*d,b,.14,.005,.006,.006,'#554d40',8,0,Math.PI/2)
      f.ball(hinge,b+.061*side,.147,.016,.013,.016,iron)
    }
    for(let i=0;i<count;i++)
      p.box(u,y+pitch*(i+.5-count/2),.079,w-.064,pitch+.016,.096,blade)
    const catchX=u+.164*k,base=y-h/2
    f.box(catchX,base-.034,.079,.019,.021,.174,iron)
    f.box(catchX,base,.158,.022,.111,.019,iron)
    f.ball(catchX,base+.057,.158,.023,.022,.013,iron)
  }
}

// The sign bridges the central pair of upstairs windows. The gilded
// returns curl round on a narrow ground over the two roller boxes.
// POX0101368, 1904. Scrolls and shutter hardware inferred from 1910.
function bookBoard(f){
  const h=3.989,ink='#212f36',gilt='#dbbf85'
  f.box(0,h,.107,5.074,.512,.229,ink)
  f.sign('51 · BLACKWELL · 50',0,h,.23,4.927,.468,ink,gilt)
  for(const k of sides){
    f.box(0,h+k*.244,.222,5.097,.024,.022,gilt)
    const g=carving(f,{x:k*2.533,y:h,z:.207,colour:ink})
    const edge=[[0,-.24,0],[0,.231,0],[.164,.236,0],[.266,.191,0],[.461,-.041,0],
      [.604,-.118,0],[.683,-.107,0],[.743,-.069,0],[.811,.045,0],[.866,.017,0],
      [.868,-.251,0]]
    g.slab(edge.map(([x,y])=>[k*x,y]),-.156,.165,.008)
    const scroll=carving(f,{x:k*2.533,y:h,z:.222,colour:gilt})
    const turn=[[.838,-.04,0],[.744,-.143,0],[.654,-.179,0],[.557,-.17,0],[.464,-.121,0],
      [.374,-.034,0],[.26,.122,0],[.164,.168,0],[.08,.141,0],[.046,.056,0],[.076,-.042,0],
      [.178,-.086,0],[.239,-.034,0],[.234,.014,0],[.177,.052,0]].map(([x,y])=>[x*k,y,0])
    scroll.tube(turn,.032,{steps:8,caps:true})
    for(let i=0;i<2;i++){
      const a=k*(1.14+2.27*i)
      f.box(a,4.294,.159,1.291,.124,.337,weather(chalk))
      for(const d of sides)f.beam(a+d*.49,4.233,.245,a+d*.49,4.047,.003,.038,iron)
    }
    shopBlind(f,{id:'blind-'+k,x:k*2.456,width:4.888,head:[3.486,.836],
      rail:[3.144,1.716],pivot:[2.156,.704],drop:.149})
  }
}

function bookseller(){
  const h=10.21
  const {front:f,rear}=hippedRange(premises('50-51',books,court,plaster,9.1,h,3.44,
    'Aerial before 1936 and 1936 shoring photograph. Surviving upper windows, quoins and shutters in April 2026 Street View.',
    'Outer entrances and divided cases based on the aerial.'))
  f.shop({entry:'both',tint:blue,trade:'books',lights:4,spacing:.65})
  for(let i=-37;i<=37;i++)f.box(i*.135,3.541,.818,.069,.094,.082,blue)
  bookBoard(f)
  for(const [i,x] of [-3.41,-1.14,1.14,3.41].entries()){
    for(const [j,y] of [5.43,8.69].entries()){
      const id='light-'+i+'-'+j,height=j?1.84:2.12
      f.opening({...sash,id,x,y,width:1.19,height})
      rear.opening({...sash,id,x:-x,y,width:1.1,height:height*.85})
      if(!j){
        f.box(x,6.65,.108,1.59,.121,.328,chalk)
        f.box(x,6.74,.126,1.7,.067,.391,'#b6ab91')
      }
      shutters(f,x,y,height)
    }
  }
  for(const k of sides){
    for(let i=0;i<14;i++){
      const w=i%2?.45:.59
      f.box(k*(f.w-w)/2,3.94+i*.428,.032,w,.396,.113,chalk)
    }
    const d=crossGable(f,'attic-'+k,{x:k*2.04,width:1.73,eaves:11.52,rise:.708,base:h,
      z:-.06,depth:2.62,wall:plaster,cover:slate,coping:chalk})
    d.opening({...sash,id:'attic',x:0,y:10.934,width:1.24,height:1.065,rows:3})
    d.box(0,11.526,.074,1.81,.115,.264,weather(chalk))
    for(const side of sides){
      d.box(side*.714,10.9,.028,.148,1.246,.125,leaf)
      d.beam(side*.805,11.582,.12,0,12.219,.12,.084,leaf)
      d.beam(side*.679,11.595,.013,0,12.101,.013,.032,chalk)
    }
    for(const side of sides)d.box(side*.794,10.906,-1.22,.148,1.414,2.5,plaster)
  }
  for(const [y,d] of [[9.91,.328],[10.068,.487],[10.21,.649]])f.box(0,y,.11,f.w+.22,.13,d,weather(chalk))
  stack(f,.48,13.15,-4.71,3,brick)
}

// The front was rebuilt in 1951. Keep the low public bar, decreasing
// lights and plain parapet as a reconstruction, without later signage.
function whiteHorse(){
  const wall=material('render','#dec39e'),oak='#432e24'
  const {front:f,rear}=streetRange(premises('52',pub,books,wall,9,9.19,1.47,
    'Jessie Harper, 1901–08. Oxford History 52_whitehorse_2022.jpg, pre-1936 aerial at 48–51.',
    'Oriel, public bar joinery and upper divisions extrapolated from the rebuilt front.'))
  const {box,w}=f
  f.door({id:'bar',x:-1.313,width:.928,sill:.05,height:2.11,kind:'glazed',paint:oak,trim:oak})
  const bar=material('paint',oak)
  for(const [x,width,lights] of [[-.484,.532,2],[.463,1.175,4],[1.412,.532,2]])
    f.opening({id:'bar-'+x,kind:'fixed',x,y:1.507,width,height:1.305,rows:4,lights,trim:bar,sill:false})
  box(.453,.37,.025,2.521,.827,.134,material('ashlar','#b9a486'))
  for(const x of [-.812,-.166,1.094,1.739])box(x,1.499,.048,.097,1.519,.149,oak)
  for(const k of sides)box(k*(w/2-.2),1.152,.056,.228,2.49,.219,oak)
  box(.453,.796,.072,2.63,.11,.21,oak)
  box(0,2.274,.05,w,.176,.38,oak)
  box(0,2.395,.09,w+.09,.086,.522,'#605749')
  f.sign('WHITE HORSE',0,2.724,.087,3.345,.539,'#6e312b',chalk)
  f.bay({id:'oriel',width:2.19,frontWidth:1.084,projection:.4,lights:1,columns:3,returnColumns:2,
    rows:4,y:3.954,height:1.543,base:3.024,top:4.887,surround:chalk,trim:chalk})
  arch(f,0,4.164,.457,.47,.432,.044,chalk)
  for(const k of sides)f.beam(0,4.17,.432,k*.28,4.52,.432,.022,chalk)
  for(const k of [-1,0,1])f.opening({...sash,id:'second-'+k,x:k*.77,y:6.25,width:k?.436:.943,height:1.546,lights:k?1:3})
  f.opening({...sash,id:'attic',x:0,y:8.408,width:.942,height:1.094,rows:3})
  for(const [i,y] of [3.95,6.25,8.4].entries())
    rear.opening({...sash,id:'yard-'+i,x:0,y,width:1.17,height:i===2?1.06:1.56})
  box(0,9.34,0,w,.557,.38,wall)
  box(0,9.624,0,w,.092,.431,'#84735f')
  box(0,9.081,.101,w,.126,.346,'#b9a88c')
  f.cyl(-1.93,5.743,.163,.049,.049,6.621,'#887760',8)
  stack(f,1.33,10.567,-4.53,2,brick)
}

// The recessed tympana are elliptical in 1910 (POX0136238). A pale
// rubbed edge with a deeper red ring just behind it.
const bow=gaugedHead('chaundy-bow',31,t=>{
  const a=t*Math.PI/2
  return [[.421*Math.sin(a),-.5+.761*Math.cos(a)],[.5*Math.sin(a),-.5+Math.cos(a)]]
})
function pictureRail(f,x){
  const g=carving(f,{x,colour:iron,range:185}),p=retain(f,'picture-guard')
  const rivet=g.tint('#655c50')
  p.box(x,3.808,.297,2.26,.102,.745,iron)
  p.box(x,3.863,.639,2.254,.036,.081,'#594f45')
  for(const y of [3.91,4.586,4.664])p.box(x,y,.634,2.208,.034,.046,iron)
  for(const k of sides){
    const u=x+k*1.086
    p.box(u,4.257,.634,.043,.861,.043,iron)
    p.ball(u,4.719,.634,.039,.058,.039,iron)
    for(const y of [3.91,4.586,4.664]){
      p.box(u,y,.316,.044,.034,.647,iron)
      p.box(u,y,.007,.086,.078,.034,iron)
      rivet.oval(k*1.086,y,.657,.012,.012,.008,8)
    }
    for(let i=0;i<2;i++){
      const z=.156+i*.307
      p.beam(u,3.917,z+k*.15,u,4.593,z-k*.15,.021,iron)
    }
    for(let i=-3;i<=3;i++){
      const a=i*.307
      p.beam(x+a+k*.15,3.911,.634+k*.009,x+a-k*.15,4.587,.634+k*.009,.021,iron)
      if(k>0)rivet.oval(a,4.249,.658,.019,.019,.007,8)
    }
    // Turn the brackets back into the brick behind the signboard.
    const a=k*.897
    p.box(x+a,3.724,.325,.058,.077,.711,iron)
    g.tube([[a,3.429,.01],[a,3.439,.231],[a,3.484,.393],[a,3.595,.523],
      [a,3.699,.565]],.024,{section:[[-1,-1],[1,-1],[1,1],[-1,1]]})
  }
}

// The 1904 northward run of brick paviours (POX0101391). Position
// under the house inferred. Let the floor follow the grade to the yard.
function courtEntry(f,x,gap){
  const edge=x-gap/2
  const paver=material('tile','#98735a')
  for(let i=0;i<44;i++){
    const z=-(i+.5)*10/44
    f.box(x,groundLevel(f,x,z)-.104,z,gap,.174,10/44,'#584e40')
    for(let j=0;j<7;j++){
      const u=edge+(j+.5)*gap/7
      const y=groundLevel(f,u,z)
      if(j===2)f.box(u,y-.029,z,gap/7-.006,.102,10/44-.006,'#736253')
      else for(const k of sides)f.box(u+k*gap/28,y-.019,z,gap/14-.006,.102,10/44-.006,paver)
    }
  }
  for(let i=0;i<8;i++){
    const z=-.192-i*1.368
    f.box(x,2.96,z,gap,.119,.162,material('wood','#615448'))
    for(const k of sides){
      const u=x+k*(gap/2-.036)
      f.box(u,2.871,z,.082,.101,.135,weather('#9e866f'))
      f.box(u,2.787,z,.081,.069,.128,weather('#ae997d'))
    }
  }
}

// The aerial shows only two first-floor windows across both premises,
// each with a relieving arch, and two low dormers behind one parapet.
// In Sue Chaundy's detail the iron guard has diagonal lattices and
// the signboard bridges the brickwork above the French window.
function blissCourt(){
  const gap=1.57,wall=material('brick','#966047')
  const {front:f,rear,model,shopFace,centre}=shopOverPassage(premises('48-49',court,end,wall,10,9.864,2.48,
    'Oxford History 48–51, Sue Chaundy photographs 49_chaundy.jpg, aerial_blackwells.jpg and blackwells_shoredup.jpg.',
    'London’s case, court length and shop division inferred. Date of the picture-shop board uncertain.'),gap)
  const {w,box}=f
  const prints=4.785,post=shopFace.w-prints
  shopFace.shop({id:'chaundy',x:-post/2,width:prints,entry:1,name:'CHAUNDY',number:49,trade:'prints',tint:'#36332c',lights:4})
  shopFace.shop({id:'london',x:prints/2,width:post,entry:-1,name:'W. B. LONDON',number:48,trade:'paper',tint:'#572e25'})
  f.sign('BLISS COURT',centre,3.348,.076,1.46,.226,chalk,iron)
  courtEntry(f,centre,gap)
  box(0,10.23,0,w,.85,.33,wall)
  for(let i=0;i<14;i++)
    box(w*((i+.5)/14-.5),10.694,0,w/14-.006,.112,.409,weather('#a5957c'))
  for(const k of sides){
    const x=k*2.811
    f.opening({...sash,id:'lower-'+k,x,y:4.935,width:1.562,height:2.202,lights:2,rows:3})
    box(x,6.421,.042,1.858,.741,.154,bow('#a86750'))
    arch(f,x,6.051,.792,.581,.08,.037,'#bf9672')
    f.opening({...sash,id:'upper-'+k,x,y:8.389,width:1.591,height:2.018})
    brickHead(f,x,9.398,1.591,'#b77453')
    box(x,7.327,.058,1.762,.123,.241,weather('#c7b796'))
    for(const [j,y] of [4.93,8.39].entries())rear.opening({...sash,id:'rear-'+j+'-'+k,x,y,width:1.374,height:1.84})
    const d=model.elevation('dormer-'+k,face(f,x,-1.09),{width:1.92,base:10.19,top:11.49,skin:true})
    d.opening({...sash,id:'attic',x:0,y:10.881,width:1.546,height:.968,rows:2})
    box(x,10.89,-2.45,1.92,1.204,2.4,wall)
    box(x,11.53,-2.422,2.051,.133,2.913,slate,0,0,.08)
    box(x,11.577,-1.006,2.067,.078,.126,weather('#8a8378'))
    for(let j=-2;j<=2;j++)box(x+.437*j,11.601,-2.422,.026,.024,2.913,'#716e65',0,0,.08)
  }
  stack(f,0,12.41,-4.852,3,brick)
  const a=-2.811
  pictureRail(f,a)
  f.sign('Ye Olde Picture Shoppe',a,6.953,.143,3.962,.574,'#3c3027',chalk)
  ivy(f,[[a-1.47,5.952,.045,.435,.38],[a+1.72,5.098,.045,.414,.549]])
}

export function blackwells(){
  whiteHorse()
  bookseller()
  blissCourt()
}
