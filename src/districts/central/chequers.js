// 131A High Street. 1911. NHLE 1186736 and RCHM 76 for the three
// storeys of Kent's Hall, Venetian light, old stone and southern range.
// 52/02279/A_H sheet 67/C/6/2 (Hall's Oxford Brewery, April 1952):
// read the black walls, not the proposed kitchen/lavatory work in red.
// Keep the separate outside doors and the club room before 72/24755/A_H.
// Door leaves, glazing bars, roof pitches and the upper stair are inferred.
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,pi,pitch,sides,groundLevel} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {hearthStack} from '../../architecture/roofs/hearthStack.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {loft,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {point,origin,rise,first,second,doors} from '../../survey/chequers.js'
import {household,publicRooms,boards} from './chequersRooms.js'
import {chequersBar} from './chequersBar.js'
import {stairs} from './chequersStairs.js'
import {paving,porch} from './chequersWay.js'

const oak=material('wood','#523824'),frame=material('paint','#302b25'),stone=material('weatheredAshlar','#b89e79')
const ivory=material('paint','#ece0c7'),chalk=material('render','#f2e5c9'),red=material('brick','#8f4736')
const lime=material('render','#dbcba9'),wash=material('render','#dfd3bd'),tile=material('tile','#85503e')
const brass=material('brass','#bd9556')
const pitchLine=8.794

function pane(p,w,b,t,n,rows,z,paint,diamond){
  const h=t-b,y=(t+b)/2
  for(const k of sides){
    clearPane(face(p,0,z+k*.13,k<0?pi:0),0,y,w-.057,h-.058)
    p.box(k*(w/2-.022),y,z,.044,h,.058,paint)
    p.box(0,y+k*(h/2-.026),z,w,.052,.061,paint)
    p.box(k*(w/2-.048),y,z+.016,.012,h-.099,.02,paint)
    p.box(0,y+k*(h/2-.056),z+.015,w-.084,.012,.023,paint)
  }
  for(let i=1;i<n;i++){
    const x=w*(i/n-.5)
    p.box(x,y,z,.024,h-.101,.041,paint)
    p.box(x,y,z-.023,.013,h-.101,.009,paint)
  }
  if(diamond){
    for(let j=0;j<n;j++){
      const a=w*(j/n-.5)+.031,c=a+w/n-.062,H=h-.098
      for(const k of sides)for(let i=-2;i<Math.ceil(H/.246)+1;i++){
        const step=i*.246,dy=(c-a)*1.39
        const l=Math.max(0,-step/dy),r=Math.min(1,(H-step)/dy)
        const end=t=>[k>0?a+(c-a)*t:c-(c-a)*t,b+.049+step+dy*t,z+.005*k]
        if(l<r)p.beam(...end(l),...end(r),.009,'#494542')
      }
    }
  }else for(let i=1;i<rows;i++){
    p.box(0,b+i*h/rows,z,w-.089,.022,.042,paint)
    p.box(0,b+i*h/rows+.004,z-.023,w-.089,.011,.009,paint)
  }
}

function light(f,id,x,b,t,w,n=3,kind='sash'){
  const h=t-b,y=(b+t)/2
  f.opening({id,x,y,width:w,height:h,lights:n,kind,rows:kind==='sash'?4:3},()=>{
    const p=face(f,x,0)
    for(const k of sides){
      p.box(k*(w/2-.031),y,-.109,.062,h,.237,frame)
      p.box(k*(w/2+.023),y,-.244,.09,h+.102,.043,oak)
      p.box(k*(w/2+.025),y,.02,.086,h+.12,.048,frame)
      p.box(k*(w/2+.058),y,.05,.014,h+.118,.017,frame)
      p.box(0,y+k*(h/2-.028),-.113,w,.056,.234,frame)
    }
    if(kind==='sash'){
      pane(p,w-.115,b+.052,y+.026,n,2,-.157,ivory)
      pane(p,w-.115,y-.026,t-.052,n,2,-.091,ivory)
      p.box(0,y+.031,-.179,.102,.014,.061,brass)
      p.cyl(0,y+.049,-.173,.018,.018,.026,brass,14)
      p.beam(0,y+.057,-.17,.053,y+.066,-.192,.009,brass)
    }else pane(p,w-.112,b+.052,t-.052,n,3,-.122,frame,id.startsWith('club'))
    p.box(0,t+.046,-.108,w+.189,.093,.335,frame)
    p.box(0,t+.102,.054,w+.237,.027,.108,oak)
    p.box(0,b-.045,-.06,w+.178,.09,.413,stone)
    p.box(0,b-.015,.079,w+.147,.038,.143,frame,0,0,.094)
    p.box(0,b-.018,-.257,w+.184,.054,.159,oak)
    p.box(0,b-.038,-.338,w+.197,.024,.018,oak)
  })
}

// The centre light rises through the line of the two flat heads. Cut
// the lunette in the plaster and carry its soffit back to the room.
function venetian(f,x){
  const b=second+.692,t=b+1.181,r=.537,p=face(f,x,0)
  for(const k of sides)light(f,'flank-'+k,x+k*.91,b,t,.545,1,'casement')
  f.aperture({x,base:b,top:t+r,width:r*2,part:'venetian'})
  const arc=(i,a=r,z=0)=>[a*Math.cos(i*pi),t+a*Math.sin(i*pi),z]
  for(const k of sides){
    const rim=(i)=>{
      const [u,v]=arc(i)
      return [[u,v,0],[u,t+r+.001,0],[u,t+r+.001,-.23],[u,v,-.23]]
    }
    if(k===1)loft(p,reliefColour(lime),samples(42,rim),{smooth:false,closed:true})
    sweep(p,reliefColour(frame),samples(44,i=>arc(i,r,-.107+k*.123)),
      [[-.051,-.027],[.035,-.027],[.045,-.017],[.045,.017],[.032,.021],[.027,.037],[-.051,.037]],
      {closed:true,up:[0,0,1],caps:true})
    p.box(r*k,t-.578,-.117,.086,1.261,.31,frame)
    p.box(r*k,t,-.11,.153,.071,.34,ivory)
  }
  pane(p,2*r-.083,b,t,3,3,-.126,ivory)
  p.box(0,t,-.112,2*r,.077,.217,frame)
  p.box(0,b-.05,-.075,2*r+.19,.103,.434,stone)
  const rib=i=>arc(i,r-.038,-.126)
  for(let j=1;j<6;j++)p.beam(0,t,-.126,...rib(j/6),.023,ivory)
  p.cyl(0,t,-.13,.082,.082,.074,ivory,20,0,pi/2)
}

function entry(f,id,x,width){
  f.door({id,x,width,sill:0,height:2.113,paint:frame.tint,trim:frame.tint,kind:'clear',
    paired:true,walkThrough:'both',fanlight:'square',fanHeight:.346})
  for(const k of sides){
    const a=x+k*(width/2+.039)
    f.box(a,1.237,-.106,.079,2.474,.252,frame)
    f.box(a,1.249,-.246,.114,2.498,.055,oak)
    f.box(a,.146,.049,.157,.292,.164,stone)
    const leaf=face(f,x+k*(width/2-.006),-.046-width/4,-k*pi/2)
    for(const j of sides)clearPane(face(leaf,0,j*.13,j<0?pi:0),0,1.55,width*.309,.806)
    f.obstacle(x+k*width/2,-.303,.05,width/2)
  }
  f.box(x,2.521,-.041,width+.283,.141,.393,oak)
  f.box(x,2.593,.108,width+.324,.032,.145,frame)
  f.box(x,-.246,-.037,width+.18,.49,.40,stone)
  f.box(x,-.044,.175,width+.19,.084,.189,stone)
  if(id==='hall'||id==='club'){
    f.box(x,-.352,.402,width+.222,.32,.313,stone)
    f.box(x,-.164,.412,width+.244,.056,.353,stone)
    f.box(x,-.183,.581,width+.224,.021,.027,stone)
  }
  f.box(x,.001,-.011,width+.015,.004,.087,brass)
}

function rain(f,h,stations){
  gutter(f,{path:[[-f.w/2,h-.105,.09],[f.w/2,h-.105,.09]]})
  f.box(0,h-.073,.024,f.w,.167,.066,frame)
  for(const x of stations){
    const y=groundLevel(f,x,.14)
    downpipe(f,{head:false,path:[[x,h-.119,.112],[x,h-.379,.112],[x,h-.46,.083],
      [x,y+.156,.083],[x,y+.069,.205]]})
    for(const v of [1.03,2.882,5.34]){
      f.box(x,v,.021,.177,.049,.053,frame)
      for(const k of sides)f.ball(x+k*.074,v,.051,.009,.009,.006,'#493f32')
    }
  }
}

function shell(p){
  const outline=[[0,0],[-7.7,0],[-7.7,-2.54],[-15.8,-2.54],[-15.8,-2.84],[-22.15,-2.84],
    [-22.15,-7.4],[-15.8,-7.4],[-15.8,-6.81],[-7.7,-6.81],[-7.7,-6.45],[0,-6.45]].map(a=>point(...a))
  p.footprintPolygon(outline)
  const model=building(p,{id:'high-street/131a',period:1911,width:22.15,depth:7.4,outline,eaves:pitchLine,wall:lime,
    source:'NHLE 1186736. Hall’s 67/C/6/2 and /3 in 52/02279/A_H. OS city inset. ARC 1869/P01 A and internal photographs, 2014.',
    inferred:'1911 room uses, ironwork, stair returns and height, attic plan, lights and paint.'})
  function skin(id,x,z,a,w,h,base=-1.12,wall=lime){
    const g=model.elevation(id,face(p,x,z,a),{width:w,base,top:h,skin:true,wall})
    lineWall(g,{base,top:h,width:w,depth:.23-g.cut.leaf,material:chalk})
    return g
  }
  const front=skin('tap',-3.85,0,0,7.7,pitchLine)
  for(const [i,x] of [-6.396,-2.815,-1.103].entries())
    light(front,'tap-'+i,x+3.85,.918,2.393,i===2?1.443:i===1?.727:1.19,i===1?2:3,'fixed')
  // The stair wing over the entry ends at x=-4.87. The north
  // end named by the listing is the exposed bay beside its return.
  light(front,'room',-2.396,first+.83,first+2.32,1.104)
  venetian(front,-2.396)
  const lounge=skin('lounge',-11.75,-2.54,0,8.1,6.41,-1.12,wash)
  light(lounge,'east',1.063,.956,2.409,1.343)
  light(lounge,'privy',-1.037,1.785,2.424,.6,1,'fixed')
  light(lounge,'closet',-2.23,1.785,2.424,.602,1,'fixed')
  // 67/C/6/2 upper plan, the gallery landing is on the High Street
  // side of the spindle. Keep its opening north of the partition.
  lounge.door({id:'gallery',x:-.19,width:.887,sill:first,height:2.074,paint:frame.tint,trim:oak.tint,kind:'panelled'})
  for(const x of [-2.934,1.1,2.392])light(lounge,'upper-'+x,x,first+.848,first+2.37,1.1)
  const club=skin('club',-18.975,-2.84,0,6.35,5.02,-1.12,wash)
  for(const x of [-1.517,.69])light(club,'club-'+x,x,1.089,3.121,1.283,3,'casement')
  for(const [id,x,z,w] of doors){
    const [g,a]=z===0?[front,3.85]:z===-2.54?[lounge,11.75]:[club,18.975]
    entry(g,id,x+a,w)
  }
  for(const g of [front,lounge,club])wallPiers(g,.23)
  // The hall and its lower continuation step back twice. Return the
  // tall end above the leaner range and stop each wall at the next roof.
  const cheek=skin('return',-7.7,-1.27,-pi/2,2.54,pitchLine)
  light(cheek,'stair',0,first+.849,first+2.277,1.115)
  light(cheek,'garret',0,second+.718,second+2.013,.984,2)
  wallPiers(cheek,.23)
  const blank=(x,z,w,d,h,y=-1.12,c=wash)=>{
    p.box(x,(h+y)/2,z,w,h-y,d,c)
    if(y<0)p.obstacle(x,z,w,d)
  }
  blank(-.115,-3.225,.23,5.99,pitchLine)
  blank(-.696,-5.435,.938,1.57,first)
  blank(-7.585,-4.495,.23,3.91,pitchLine,second-.21)
  blank(-7.815,-6.63,.23,.36,6.41)
  blank(-15.685,-4.675,.23,4.27,6.41,first-.213)
  blank(-15.685,-2.69,.23,.30,first)
  blank(-15.915,-7.105,.23,.59,5.02)
  blank(-22.035,-5.12,.23,4.10,5.02)
  // Gather each fireplace into its stack. The three lower centres
  // and widths follow the grate positions, the offsets are inferred.
  const stacks=[
    {x:-.23,z:-3,yaw:-pi/2,start:2.837,shoulder:9.63,level:11.98,flues:3},
    {x:-8.95,z:-6.58,start:2.837,shoulder:6.10,level:8.794,flues:2},
    {x:-21.92,z:-5.15,yaw:pi/2,start:4.75,shoulder:6.12,level:7.29,flues:2}
  ].map(place=>hearthStack(p,{...place,breastWidth:1.662,breastDepth:.609,projection:.379,
    plaster:chalk,brick:red,offset:.15}))
  for(const [a,b,z,d,h,r,cover] of [[-7.7,0,0,6.45,pitchLine,3.112,tile],[-15.8,-7.7,-2.54,4.27,6.41,2.514,tile],
    [-22.15,-15.8,-2.84,4.56,5.02,2.135,material('slate','#605d5b')]]){
    const x=(a+b)/2,w=b-a
    const back=skin('rear-'+a,x,z-d,pi,w,h)
    if(z===0){
      light(back,'chamber',-2.236,first+.861,first+2.288,1.124)
      light(back,'landing',-1.853,second+.907,second+2.241,.884,2)
      light(back,'attic',1.831,second+.859,second+2.113,.868,2)
    }
    wallPiers(back,.23)
    pitch(p,x,h,z-d/2,w,d,r,cover,washed(a),sides,sides,[],[stacks.shift()])
    rain(back,h,[])
  }
  function washed(x){return x===-7.7?lime:wash}
  rain(front,pitchLine,[-3.647])
  rain(lounge,6.41,[-3.866,3.86])
  rain(club,5.02,[-2.948])
  return {front,lounge}

}

export function chequers(){
  const f=site(-3.82,0,...origin,Math.atan2(-6,-1))
  const p=placed(f,0,0,0,rise)
  const hosts=shell(p)
  boards(p)
  publicRooms(p)
  chequersBar(p)
  stairs(p)
  household(p)
  porch(p,hosts)
  paving(p)
}
