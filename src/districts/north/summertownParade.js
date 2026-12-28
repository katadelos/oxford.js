import {houseWalls} from './summertownSouthVillas.js'
import {plateGlass} from '../../architecture/plateGlass.js'
import {goods} from '../../architecture/shopStock.js'
import {Color} from 'three'
import {run,face,stack,sides,trim,slate,brick,oak,pi,brickHead} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {rain,shopCase,backRooms} from './summertownBanbury.js'

const green='#2f493f',blue='#374858',cream='#eadcbd',wine='#632e27'
const clay=material('brick','#a6533a'),dress='#cebc99'

// Minn, Oxoniensia XI–XII p.158, nos. 3 and 4. POX0106825 (1904–14):
// separate double doors under OXFORD, narrow case, recessed entrance
// and one much broader case. The Dutch gable survives in April 2026
// at (-291.71,-2627.13), but the shop and side lights have changed.
export function cooperative(){
  const d=10.26,h=6.94
  const {front:f,rear,model}=streetRange({id:'summertown/south-parade/co-operative',
    from:[-300.8,-2630.65],to:[-291.5,-2634.94],wall:clay,depth:d,eaves:h,frontDepth:.75,
    roof:{cover:slate,rise:3.07},period:'February 1914',source:'POX0106825, Minn p.158',
    inferred:'Rear store, paint and left party line within the OS group'})
  const l=-f.w/2+.16,r=f.w/2-.16,p=l+2.38,tint='#483229'
  f.door({id:'delivery',x:(p+l)/2,width:1.91,height:2.31,sill:.104,
    paired:true,kind:'boarded',paint:tint,trim:tint,fanlight:'square',fanHeight:.46})
  f.box((p+l)/2,3.26,.134,p-l,.73,.55,tint)
  f.sign('OXFORD',(p+l)/2,3.26,.42,p-l-.31,.49,tint,cream)
  const shop=shopCase(f,'grocer',(p+r)/2,r-p,.31,{tint,trade:'grocer',entry:-.52,
    spacing:.456,shelves:3,return:'splay',name:'CO-OPERATIVE SOCIETY',font:'grotesque'})
  for(const x of [l,p,r]){
    f.box(x,1.32,.238,.39,3.27,.51,clay)
    for(const y of [.61,2.78,2.89])f.box(x,y,.264,.46,.109,.553,dress)
    f.box(x,3.26,.336,.37,.72,.67,oak)
    f.box(x,3.64,.36,.486,.104,.83,dress)
  }
  for(let i=0;i<17;i++)shop.box((i-8)*(r-p-.6)/16,2.733,.661,.041,.293,.094,tint)
  f.box(0,3.716,.239,f.w+.04,.145,.911,dress)
  f.box(0,3.839,.11,f.w+.03,.1,.44,trim)
  for(const k of sides){
    const x=k*f.w*.365
    f.opening({id:'side-'+k,x,y:5.25,width:1.14,height:1.88,kind:'sash',lights:1,rows:2})
    brickHead(f,x,6.19,1.14)
    f.box(k*2.12,6.03,.075,.394,4.28,.258,clay)
    for(const y of [4.28,5.99,7.42,8.13])f.box(k*2.12,y,.102,.41,.19,.29,dress)
    f.box(k*2.12,8.27,.078,.53,.116,.39,dress)
    f.ball(k*2.12,8.52,.076,.178,.201,.178,dress)
    f.box(k*(f.w/4+1.1),4.19,.042,f.w/2-2.21,.169,.153,dress)
  }
  const arch=u=>6.79-.76*u*u
  for(let i=-1;i<=1;i++){
    f.opening({id:'centre-'+(i+2),x:i*1.13,y:5.482,width:1.056,height:2.54,
      kind:'fixed',lights:1,rows:1,sill:false})
    f.box(i*1.13,5.643,.015,1.11,.078,.15,cream)
    for(let j=-1;j<=1;j++){
      const x=i*1.13+j*.266,y=arch(x/1.68)
      f.box(x,(5.68+y)/2,.013,.035,y-5.68,.06,cream)
    }
  }
  f.box(0,4.17,.056,3.74,.156,.31,dress)
  // Follow the intrados back to the flanking lights. The central top
  // light is higher than its neighbours under the common segment.
  const draw=mouldings(f,640),red=new Color('#95432f'),key=new Color(dress)
  for(let j=-10;j<=10;j++){
    const u=(j-.5)/10.5,v=(j+.5)/10.5
    const a=[1.72*u,arch(u),.119],b=[1.72*v,arch(v),.119]
    draw(red,a,b,[b[0],6.94,.119],[a[0],6.94,.119])
    draw(j?red:key,a,b,[1.85*v,arch(v)+.34,.161],[1.85*u,arch(u)+.34,.161])
  }
  const shoulder=samples(6,t=>[2.11-.97*Math.sin(t*pi/2),8.14+.89*(1-Math.cos(t*pi/2))])
  const outline=[[-2.11,6.78],...shoulder.map(([x,y])=>[-x,y]),
    ...samples(14,t=>[-1.13*Math.cos(pi*t),9.07+.96*Math.sin(pi*t)]),
    ...shoulder.reverse(),[2.11,6.78]]
  loft(f,red,[-.39,.105].map(z=>outline.map(([x,y])=>[x,y,z])),{caps:true,smooth:false})
  for(let i=2;i<outline.length-1;i++){
    const [x,y]=outline[i-1],[X,Y]=outline[i]
    f.beam(x,y,.134,X,Y,.134,.123,dress)
  }
  f.box(0,9.04,.118,2.48,.144,.39,dress)
  f.box(0,7.837,.119,.995,.541,.137,trim)
  f.box(0,7.837,.19,.861,.422,.043,dress)
  for(const x of [-3,0,3])rear.opening({id:'loft-'+x,kind:'sash',x,y:5.29,width:1.26,height:1.65,lights:2,rows:2})
  backRooms(model,rear,'store',-2.42,4.28,5.62,3.56,clay,1)
  rear.door({id:'office',x:2.7,width:1.17,height:2.35,paint:green})
  stack(f,-3.83,9.71,-d/2,3,brick)
  rain(rear,h,[-4.86])
}

// POX0591153, before 1904, and POX0070115, c.1900–10. Long pale
// roller blind below two dormers. Early plate used for the rhythm.
export function paradeShops(rows){
  // Unlettered fronts. The grouping of the stock is conjectural.
  const fronts=[
    [[1,blue,'paper',2]], [[-1,green,'tea',2],[1,green,'bread',1]],
    [[0,wine,'parcels',1],[-1,oak,'china',2]],
    [[-1,green,'cloth',2],[1,green,'jars',2]], [[0,blue,'stationer',1]]
  ]
  for(const [index,[a,b,A,B,d,n,h,c,,extension]] of rows.entries()){
    const wall=material('brick',c),rise=d*.33
    const {front:f,rear,model}=streetRange({id:'summertown/south-parade/north-'+(index+1),
      from:[a,b],to:[A,B],depth:d,eaves:h,wall,frontDepth:.76,roof:{rise,cover:slate},
      period:'February 1914',source:'POX0591153, POX0070115, OS 25-inch SP 506 091',
      inferred:'Case splits and workshop roofs'})
    const w=f.w/n
    for(const [i,[entry,tint,trade,shelves]] of fronts[index].entries()){
      const x=w*(i+.5-n/2),id='shop-'+i
      shopCase(f,id,x,w-.084,.565,{tint,entry,lights:entry?3:1,return:'splay',
        awning:index===1||index===3,shelves,trade})
      for(const k of sides){
        const width=w>6?1.29:1.055
        f.opening({id:id+'-'+k,x:x+k*w*.224,y:4.94,kind:'sash',width,height:1.536,lights:1,rows:2})
        brickHead(f,x+k*w*.224,5.708,width)
      }
      if(index===1||index===4){
        const dorm=crossGable(f,id+'-dormer',{x,width:1.71,z:-.42,eaves:h+1.69,
          base:h+.16,rise:.71,depth:3.22,wall,cover:slate})
        dorm.box(0,h+.938,-1.228,1.71,1.499,2.14,wall)
        dorm.opening({id:'attic',x:0,y:h+.934,width:1.07,height:1.15,kind:'sash',lights:2,rows:2})
      }
      rear.opening({id:id+'-rear',x:-x-w*.21,y:4.87,width:1.21,height:1.47,kind:'sash',lights:2,rows:4})
      backRooms(model,rear,id+'-store',-x+w*.192,w*.544,extension,3.31,wall,-1)
    }
    stack(f,n===1?-w*.35:0,h+rise-.23,-d/2,4,brick)
    rain(f,h,[-f.w/2+.094])
    rain(rear,h,[-f.w/2+.13])
  }
}

// C. W. Strange, no.39. Oxford History, Old Oxford, Summertown, c.1905
// looking west: shallow paired gables and horizontal bands on the
// projecting upper floors. Earth (-370,-2600), 320° and 295°, confirms
// the corner return and slate ridges. Continued tenancy in 1914,
// colours and displayed goods uncertain.
// The lettered fascia and red bands turn into George Street. Keep
// just the Parade entrance, with a fixed display round the corner.
export function strange(){
  const wall=material('brick','#bc976c')
  const line=run(-381.7,-2592,-372.1,-2597.4)
  const {front:f,rear,ends}=streetRange({...houseWalls(line,[1]),
    id:'summertown/south-parade/39',period:'February 1914',depth:10,eaves:8.63,
    roof:{kind:'pitched',rise:3.33,cover:slate},wall,source:'POX0591153, Oxford History c.1905',
    inferred:'Continued tenancy, shop paint, groceries and back rooms'},line)
  const end=ends[1]
  shopCase(f,'strange',0,f.w-.17,.221,{name:'C. W. STRANGE',tint:green,
    entry:0,lights:3,shelves:2,trade:'jars',awning:true,return:'splay'})
  for(const k of sides){
    const x=k*2.39
    end.box(x,.117,.182,4.78,1.047,.69,green)
    end.obstacle(x,.182,4.78,.66)
    end.box(x,1.721,.04,4.78,2.403,.115,{inset:'#322519'})
    plateGlass(end,x,4.78,{tint:green},false,false)
    for(const y of [.629,1.247]){
      end.box(x,y,.339,4.69,.065,.436,oak)
      for(let j=-3;j<=3;j++)goods(end,x+j*.59,y+.033,j+3,0,{trade:y===.629?'bread':'jars'})
    }
    for(const j of [-1.5,-.5,.5,1.5])end.box(x+j*1.56,1.711,.609,.095,2.336,.126,green)
    for(const y of [.605,2.423,2.865])end.box(x,y,.612,4.83,.102,.159,green)
    end.box(k*4.851,1.27,.266,.303,3.18,.751,green)
  }
  end.box(0,3.249,.309,10.18,.782,.817,green)
  end.sign('C. W. STRANGE',0,3.252,.724,9.62,.454,green,'#d6b36f')
  end.box(0,3.685,.376,10.28,.134,.941,cream)
  for(const side of [f,end]){
    for(const y of [3.914,5.786,6.264,8.171])side.moulding({y,colour:'#a45542',
      mitres:side===f?[0,1]:[1,0],profile:[[0,-.069],[.102,-.069],[.102,.041],[.063,.069],[0,.069]]})
    for(const k of sides)for(const y of [4.86,7.22])side.opening({id:'sash-'+y+'-'+k,
      x:k*side.w*.245,y,width:1.45,height:1.64,kind:'sash',lights:2,rows:2})
  }
  for(const k of sides){
    const x=k*f.w*.247
    crossGable(f,'head-'+k,{x,z:.139,width:4.21,eaves:8.62,rise:2.11,depth:3.49,wall,cover:slate})
    for(const y of [1.64,4.72,7.2])rear.opening({id:'room-'+y+'-'+k,x,y,
      width:1.18,height:1.55,kind:'sash',lights:2,rows:4})
    stack(f,k*3.67,11.62,-5,4,brick)
  }
  rear.door({id:'yard',x:0,width:1.162,height:2.237,paint:green})
  rain(rear,8.63,[4.97])
}

// Main ridge runs away from the tram stop. Cutting the long range
// from its north flank gives a real gable wall behind the shop.
export function twiningCase(){
  const line=run(-209.47,-2655.85,-206.26,-2646.89),s=face(line,-line.w/2,-12,-pi/2)
  s.w=24
  const {ends,front,rear}=streetRange({id:'summertown/banbury/twining',from:s.survey(-12,0),
    to:s.survey(12,0),depth:line.w,eaves:6.42,wall:clay,gableEnds:sides,
    roof:{rise:4.92,cover:'#8a4a3e'},period:'February 1914',
    source:'Oxford History, 294 Banbury Road and Kelly p.301',inferred:'Stock and side window dates'},s)
  const f=ends[1]
  f.shop({id:'shop',width:9.26,name:'TWINING BROTHERS',trade:'jars',entry:0,
    tint:blue,lights:4,spacing:.511,return:'splay',shelves:3})
  for(const k of sides){
    f.beam(k*f.w*.5,6.42,.168,0,11.45,.168,.19,trim)
    for(let i=0;i<3;i++){
      const x=k*(1.48+i*.922)
      f.opening({id:'upper-'+k+'-'+i,x,y:4.698,width:.793,height:1.853,kind:'fixed',lights:1,rows:2})
      for(const j of sides)f.beam(x+j*.256,5.29,.082,x,5.017,.082,.057,trim)
    }
    for(let i=0;i<4;i++){
      const x=k*(1.274+i*.94)
      for(const j of sides)f.beam(x+j*.36,2.83,.695,x-j*.36,2.571,.695,.039,trim)
    }
  }
  for(const [x,y] of [[1.44,5.61],[8.71,4.94]])
    rear.opening({id:'high-'+x,x,y,width:.83,height:.62,kind:'fixed',lights:1,rows:1})
  ends[-1].door({id:'delivery',x:0,width:2.19,height:2.86,paint:blue,kind:'boarded',paired:true})
  for(const side of [front,rear])rain(side,6.42,[-11.7,11.7])
  return f
}
