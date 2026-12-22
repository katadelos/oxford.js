import * as T from 'three'
import {posedBody} from '../src/activity/people/posedBody.js'
import {sculpt} from '../src/activity/people/wardrobe.js'

// Burne-Jones, Latin Chapel east window, Christ Church, Oxford.
// Bottom right panel. Whole composition and close view of the chamber:
// https://entertablementabroad.com/2023/03/entertablement-abroad-christ-church-cathedral-oxford/
// https://theoxfordsausage.com/of-saints-and-sanitary-ware-2/
// Coordinates are on a 900 × 840 cartoon. Depth, hidden limbs, the outer
// mourners and details of the furnishings are interpretive.
export function chamber(turn,lean,cloak,mood){
  const parts=[]
  function place(geometry,dye,matrix){
    const position=geometry.attributes.position.clone().applyMatrix4(matrix)
    parts.push({dye,geometry:{attributes:{position,color:geometry.attributes.color},index:geometry.index}})
  }
  const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16)
  function solid(shape,dye,x,y,z,w,h,d,angle=0){
    const m=new T.Matrix4().makeRotationZ(angle).scale(new T.Vector3(w,h,d))
    place(shape,dye,m.setPosition(x,-y,z))
  }
  const box=(...args)=>solid(cube,...args),oval=(...args)=>solid(ball,...args)
  box('night',450,420,-440,900,840,10)
  // Coffered ceiling and receding tiled floor.
  for(let i=-7;i<=7;i++){
    box('honey',450+i*72,13,-400,66,85,10,i*.052)
    box('timber',450+i*74,23,-380,8,95,12,i*.052)
  }
  for(let j=2;j<10;j++)for(let i=0;i<13;i++)
    box((i+j)%2?'ruby':'wine',i*76,485+j*39,105,75,38,8)
  for(let i=0;i<6;i++)box('timber',22+i*34,206,-370,32,300,10)
  for(let i=0;i<4;i++)box('night',32+i*9,137,-342,7,19,4)
  box('night',110,230,-350,75,178,8)
  box('brick',94,247,-331,49,153,8)
  box('gold',94,206,-312,49,6,8)
  // Green quarry glazing, transom and deep pink tiled sill.
  for(let j=0;j<9;j++)for(let i=0;i<18;i++){
    const dye=j<2?(i%2?'rose':'ivory'):['leaf','lime','jade','leaf','lime'][(i*3+j*j)%5]
    box(dye,272+18*i,88+21*j,-367,17,20,6)
  }
  for(const x of [259,338,447,485,587])box('night',x,172,-350,10,215,15)
  for(const y of [69,120,269])box('night',424,y,-345,341,9,18)
  box('night',393,172,-327,103,91,9)
  for(let i=0;i<45;i++)oval(i%3?'jade':'green',354+i*37%78,140+i*23%67,-313+i,6,12,3,Math.sin(i))
  for(let j=0;j<3;j++)for(let i=0;i<15;i++)
    box((i+j)%3?'rose':'brick',267+24*i-j*10,281+j*17,-316,23,16,8)
  // Dresser with two shelves of chargers and a row of stem cups.
  box('timber',686,200,-359,165,278,14)
  for(const y of [79,136,195,256])box('honey',684,y,-333,158,8,14)
  for(let j=0;j<2;j++)for(let i=0;i<4-j;i++){
    const x=628+6*j+i*(37+j*15),y=109+56*j,r=17+j*6
    oval('ivory',x,y,-318,r,r,5)
    oval('gold',x,y,-310,r*.68,r*.68,4)
    oval('ivory',x,y,-305,r*.48,r*.48,3)
  }
  for(let i=0;i<5;i++){
    const x=625+i*30
    oval('honey',x,218,-315,11,13,8)
    box('ivory',x,237,-316,5,19,8)
    oval('gold',x,249,-312,11,4,6)
  }
  for(const x of [202,854]){
    for(let i=-2;i<=2;i++)oval(i%2?'wine':'ruby',x+i*16,89,-245+i*4,17,142-Math.abs(i)*13,11,.04*i)
    box('gold',x,59,-209,96,10,8)
  }
  // Pose about the head, then lean the whole torso towards the bed.
  function person(x,y,z,yaw,tilt,dress,veil,scale=398,look=0,expression=[.35,.65,0],incline=0,embroidered=false){
    const reclining=tilt>1.3
    const hands=[[-.087,1.086,.344],[.088,1.117,.353]]
    const body=posedBody(true,hands,look,0).filter(p=>reclining?p.joint===3:Math.abs(p.joint)!==8)
    for(const p of body){
      if(p.dye==='top')p.dye=dress
      else if(p.joint===3&&p.dye!=='skin')p.dye=p.dye==='hair'?'umber':'ink'
      else p.dye='skin'
    }
    const {joint,loft,line,finish}=sculpt(0)
    joint(0,dress)
    loft([[.05,.35,.22],[.26,.31,.2],[.55,.26,.18],[.81,.184,.158],[.98,.16,.15],[1.07,.151,.14],
      [1.33,.207,.122],[1.39,.167,.105],[1.46,.069,.068]],'white',96,(p,t,j)=>{
      p[2]+=.025*Math.cos(9*t+.3*j)
      p[0]+=.013*Math.sin(9*t+.3*j)
    })
    joint(1,veil)
    loft([[1.31,.16,.136,-.093],[1.42,.15,.158,-.079],[1.56,.127,.149,-.038],
      [1.66,.108,.119,.014],[1.715,.066,.086,.013],[1.735,.009,.01]],'white',64)
    joint(2,'honey')
    for(const k of [-1,1])line('white',.009,[[k*.146,1.31,-.016],[k*.129,1.38,.021],
      [k*.103,1.579,.049],[k*.082,1.668,.082],[0,1.713,.081]],0,7,30)
    // Two bands of woven gold across the back of each veil.
    for(const y of [1.337,1.374])line('white',.007,Array.from({length:17},(_,i)=>{
      const a=i*Math.PI/16
      return [.161*Math.cos(a),y+.016*Math.cos(4*a),-.091-.153*Math.sin(a)]
    }),0,6,32)
    const m=new T.Matrix4().makeRotationZ(-tilt).multiply(new T.Matrix4().makeRotationY(yaw))
      .scale(new T.Vector3(scale,scale,scale)).multiply(new T.Matrix4().makeTranslation(0,-1.58,0))
    m.premultiply(new T.Matrix4().makeTranslation(x,-y,z))
    if(embroidered){
      const brooch=new T.Matrix4().makeScale(.037,.042,.043).setPosition(-.105,1.598,.05)
      place(ball,'ruby',m.clone().multiply(brooch))
    }
    const costume=reclining?[]:finish(()=>{})
    for(const p of body.concat(costume)){
      const head=p.joint===3
      const matrix=head?m.clone().multiply(new T.Matrix4().makeTranslation(0,1.58,0))
        .multiply(new T.Matrix4().makeRotationX(incline))
        .multiply(new T.Matrix4().makeTranslation(0,-1.58,0)):m
      place(p.geometry,p.dye,matrix)
      const part=parts.at(-1)
      if(head){
        part.local=p.rest
        part.expression=expression
        part.surface=p.dye==='umber'?'hair':'face'
      }else if(p===costume[0]||p===costume[1]||p.dye===dress){
        part.local=p.geometry.attributes.position
        if(p===costume[1])part.surface=embroidered?'cap':'veil'
        else part.surface=embroidered?'brocade':'gown'
      }
      if(z<200||p!==costume[0])continue
      // From the waist down, turn the fabric back over the shins.
      // Keep each hem just above the tiled floor.
      const position=parts.at(-1).geometry.attributes.position
      const waist=y+.51*scale*Math.cos(tilt),hem=796-(x%41)
      const centre=x-.51*scale*Math.sin(tilt)
      for(let i=0;i<position.count;i++){
        const px=position.getX(i)
        const height=p.geometry.attributes.position.getY(i)
        if(height>=1.07)continue
        const t=(1.07-height)/1.02
        const across=px-centre+t*1.02*scale*Math.sin(tilt)
        const trail=x>730?48:-52
        const dx=across*(1-.19*t)+trail*t*t
        const edge=hem-14*(dx/120)**2+4*Math.sin(dx*.19)
        position.setXYZ(i,centre+dx,-T.MathUtils.lerp(waist,edge,t),position.getZ(i))
      }
    }
  }
  // Eyelid opening, inner brow lift and lateral gaze.
  const moods={watchful:[.92,.38,4],grieving:[.3,1,-2],closed:[0,.58,0]}
  person(507,250,-130,1.01,lean,cloak,'honey',423,turn,moods[mood],-.31,true)
  person(714,267,-135,.39,.55,'ruby','ivory',378,0,[.44,.85,5],-.12)
  // The bed lies across the room. The recumbent figure faces upwards.
  // A dish at the central attendant's hands.
  oval('ivory',526,367,24,72,17,13,.12)
  for(let i=0;i<6;i++)oval(i%2?'ruby':'brick',470+i*21,349-i*2-8*(i%2),42+i,13,12,10)
  box('timber',514,526,5,758,148,140)
  box('honey',514,493,88,758,69,12)
  oval('ivory',799,414,41,107,68,74,.26)
  person(826,354,49,-1.04,1.43,'ivory','umber',366,0,[0,0,0])
  oval('ivory',760,368,92,57,31,39,.24)
  oval('plum',449,427,148,310,47,38,.071)
  oval('plum',670,400,151,101,59,41,.21)
  for(const part of parts.slice(-2)){
    part.surface='blanket'
    part.local=part.geometry.attributes.position
  }
  // The front row turns away from the viewer, overlapping the bed rail.
  person(30,357,235,1.93,.31,'ivory','ivory',353)
  person(154,400,307,1.05,.37,'wine','umber',408,0,[.75,.88,3],-.46)
  person(276,477,354,2.51,.23,'honey','night',405)
  person(515,471,391,2.23,.68,'blue','night',420)
  person(667,464,450,2.64,.49,'rose','brick',417)
  person(785,531,520,3.56,.06,'teal','umber',393)
  // Gilt rosettes pinned to the dark veils.
  for(const [x,y,z] of [[487,476,474],[272,455,437]]){
    for(let i=0;i<9;i++){
      const a=i*2*Math.PI/9
      oval('gold',x+14*Math.sin(a),y+14*Math.cos(a),z,6,11,3,a)
    }
    oval('ruby',x,y,z+6,11,11,4)
  }
  for(const y of [548,808])box('night',450,y,745,900,11,8)
  for(const x of [5,895])box('night',x,420,740,10,840,6)
  return parts
}
