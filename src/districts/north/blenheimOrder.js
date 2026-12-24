import {plinthRadius} from '../../architecture/classical/orders.js'
import {palaceOculus,palaceWindow} from './blenheimWindows.js'
import {face,pi,sides} from '../../architecture/range.js'
import {columnRow,classicalOrder} from '../../architecture/classical/completeOrder.js'
import {coffers,pediment} from '../../architecture/classical/portico.js'
import {portraitBust} from '../../architecture/ornament/figureRelief.js'
import {carving} from '../../architecture/ornament/relief.js'
import {settingOut,divide} from '../../architecture/geometry/settingOut.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {northArms} from './blenheimArms.js'

const stone='#cab48d',trim='#ddc9a6',bed='#b49c76'
const belt=profile(-.01,0).projection(.19).fillet(.069).ovolo(.077,.081)
  .projection(.048).fillet(.099).weather(.24,.061).points
const crown=profile(-.01,0,.008).projection(.18).fillet(.12).cavetto(.17,.13)
  .fillet(.075).ovolo(.12,.126).projection(.15).fillet(.166).cymaRecta(.095,.128)
  .fillet(.065).weather(.56,.085).points

export function ledge(f,y,options={}){
  f.moulding({profile:belt,colour:trim,y,...options})
}
export function cornice(f,y,options={}){
  f.moulding({profile:crown,colour:trim,y:y-.63,range:1200,...options})
}

// Each set of like shafts shares a single geometry per detail distance.
// The distant order keeps the silhouette of the bell without leafwork.
export function order(f,places,y,top,radius,pilaster=false,flutes=0,engaged=0){
  columnRow(f,places,{base:y,bearing:top,radius,pilaster,flutes,engaged,entasis:flutes?0:.028,
    order:'corinthian',colour:stone,trim})
}

// WGA blenhei4, blenhei41 and Commons south facade October 2016.
// Two superposed silhouettes. The tall rear screen and paired chimney
// breasts stand behind the forward inscription and spoils of war.
// The reverse and the figures in the trophy are interpretive.
function gardenAttic(f,w){
  const tablet=w-5.57
  f.box(0,19.789,-2.49,w-2.68,2.198,4.91,stone)
  f.box(0,19.803,-.008,tablet,1.59,.085,'#e0cfaf')
  for(const k of sides){
    f.box(k*(tablet/2+.143),19.84,.048,.218,1.821,.144,trim)
    f.box(k*(w/2-1.78),19.812,.025,.79,2.092,.29,stone)
  }
  for(const y of [18.963,20.642])f.box(0,y,.04,tablet+.499,.115,.186,trim)
  f.box(0,20.93,-2.429,w-1.97,.294,5.379,trim)
  f.box(0,20.39,-8.97,w-1.25,5.08,6.53,stone)
  f.box(0,22.99,-8.97,w-1.02,.249,6.89,trim)
  f.box(0,21.219,-5.563,w-1.3,.184,.443,trim)
  for(const k of sides){
    const x=k*(w/2-2.187)
    f.box(x,21.251,-8.97,2.853,6.682,6.417,stone)
    f.box(x,24.628,-8.97,3.048,.248,6.612,trim)
    f.box(x,23.022,-8.97,3.181,.264,6.874,trim)
    for(const v of [22.182,23.847])f.box(x,v,-5.694,.192,1.428,.338,trim)
    f.box(x,21.994,-5.588,2.888,1.56,.47,stone)
  }

  const g=carving(f,{y:21.077,z:-.59,colour:trim,range:640})
  g.block(0,.17,-.55,2.36,.34,1.39,.049)
  const scale=3.31
  portraitBust(f,{x:0,y:21.417+scale*(1.58-1.012),z:-.59,scale,look:.109,bow:.044,
    colour:trim,detail:0,range:640,dress({joint,surface,line,oval}){
      // The mantle is anchored at the outer shoulder and drawn diagonally
      // across the chest. The curled peruke follows the head's nod.
      joint(0,.94)
      surface(20,12,(u,v)=>{
        const a=(u-.5)*2.39,r=.159+.016*Math.cos(6*pi*v+.7*Math.sin(a))
        return [.233*Math.sin(a),1.353-.154*v+.058*Math.sin(a),r*Math.cos(a),'white']
      })
      for(const k of sides)line('white',.026,[[.18*k,1.355,.088],[.127*k,1.282,.147],
        [.031*k,1.214,.169],[-.086*k,1.157,.117]],.41)
      joint(3,.89)
      for(const k of sides)for(let i=0;i<6;i++)
        oval('white',k*(.074+.011*i),1.664-.049*i,.022+.024*Math.sin(i*1.902),
          .034,.053,.061,14,10,[.217,0,k*.19])
    }})
  for(const k of sides){
    const side=g.child(0,0,0,1,0,.89)
    // Lean the standards away from centre. Their folded edges pass
    // behind the raised rim and boss of the sloping oval shield.
    for(let i=0;i<5;i++){
      const x=k*(.86+i*.18),u=k*(1.96+i*.61),h=1.72-i*.29
      side.tube([[x,.04,.03],[u,h,.02],[u+.146*k,h+.183,.02]],.058,{steps:5,caps:true})
      side.slab([[u,h],[u+k*.11,h-.56],[u-k*.79,h-.75],[u-k*.49,h-.29]],.03,.14,.024)
      g.oval(k*(1.36+i*.49),.243,.13,.36,.39-i*.034,.24,7)
    }
    const shield=g.child(k*1.76,.697,.416,1,-k*.561)
    shield.oval(0,0,0,.465,.691,.154)
    shield.tube(Array.from({length:16},(_,i)=>[.453*Math.cos(i*pi/8),
      .666*Math.sin(i*pi/8),.041]),.039,{loop:true,steps:5})
    shield.oval(0,0,.176,.113,.154,.083,7)
  }
}

// North portico, Commons Blenheim Palace (portico).jpg. The outer
// support pairs are square. The smooth round shafts straddle the door.
// The terrace edge, axial stair and soffit share the same bearing.
export function portico(f,north,stair,wallZ){
  const roundRadius=.78,squareRadius=.715,edge=plinthRadius(squareRadius)+.04
  const a=settingOut({
    landing:2.65,soffit:16.56,cap:['soffit',2.16],
    projection:Math.abs(stair.z-wallZ),width:north?16.66:18.53,
    end:get=>get('width')/2-edge,inner:get=>get('end')-2*edge,
    shaft:2.22,front:-plinthRadius(roundRadius)-.04,back:get=>edge-get('projection')
  },{},{'shaft clearance':s=>s.inner-s.shaft>edge+plinthRadius(roundRadius)})
  const {width:w,projection:d,landing:y,soffit:top}=a
  f.part('portico',{kind:'portico',x:0,y:top/2,z:d/2,width:w,height:top,depth:d})
  const front=face(f,0,d)
  const z=d+a.front
  const round=sides.map(k=>({x:k*a.shaft,z}))
  const square=sides.flatMap(k=>[
    {x:k*(a.inner+a.end)/2,z,pair:a.end-a.inner},
    {x:k*a.end,z:d+a.back}
  ])
  classicalOrder(f,{id:'portico',ground:-.29,base:y,bearing:top,order:'corinthian',
    colour:stone,trim,flutes:north?0:24,entasis:north?.028:0,
    podium:{width:w,depth:d,colour:bed,obstacle:1.5},
    rows:[{places:round,radius:roundRadius},{places:square,radius:squareRadius,pilaster:true}],
    entablature:{height:a.cap-top,depth:1.02,dentils:.255,modillions:.64}})
  // WGA blenhei31. The two short returns have a roundel between
  // stacked rectangular lights, recessed between the square responds.
  if(north)for(const k of sides){
    const x=w/2-.2,length=d+a.front-edge
    const leaf=f.elevation(k<0?'left-return':'right-return',face(f,k*x,length/2,k*pi/2),
      {width:length,skin:true,base:y,top})
    leaf.box(0,(y+top)/2,-.61,length,top-y,.9,stone)
    palaceWindow(leaf,0,5.31,.92,2.19,false,'lower')
    palaceOculus(leaf,0,8.11,.463,'roundel')
    palaceWindow(leaf,0,11.81,.92,2.18,false,'upper')
    ledge(leaf,9.02)
    ledge(leaf,9.65)
    leaf.obstacle(0,-.53,length,1.06)
  }
  // Keep the backing above the sunk coffers.
  f.box(0,top+1.18,d/2-.16,w-.49,1.82,d-.28,stone)
  coffers(f,{width:w-1.46,depth:d-.76,rows:3,columns:7,y:top,colour:trim})
  if(north)ceilingEye(f,d,w,top)
  if(!north){
    f.part('trophy',{kind:'sculpture',x:0,y:22.39,z:d-.59,width:9.21,height:2.627,depth:1.6})
    return gardenAttic(front,w)
  }
  const width=w+.46,rise=4.72
  f.part('pediment',{kind:'pediment',x:0,y:a.cap+rise/2,z:d,width,height:rise})
  const {rake}=pediment(front,{width,y:a.cap,rise,depth:d,colour:trim,stonework:stone})
  // The two raking ranks die into the apex above the shield.
  for(const k of sides){
    const rake=divide([k*(width/2-.39),a.cap+.215],[0,a.cap+rise],14)
    for(const [x,h] of rake.slice(0,-1))
      front.box(x,h-.24,.071,.302,.239,.35,trim,0,-k*Math.atan2(2*rise,width))
  }
  northArms(front,a.cap,rise,rake)
}

// Seen from beneath the north portico (Fold Gently, The Main Portico).
// The painted panel sits at the depth of the central coffer.
function ceilingEye(f,depth,width,y){
  const size=(width-1.46)/7
  const boxDepth=(depth-.76)/3
  const h=y+Math.min(size,boxDepth)*.13-.012
  const z=(depth-.76)/2
  f.box(0,h,z,size*.62,.013,boxDepth*.61,'#a68d5e')
  const eye=(colour)=>carving(f,{y:h-.01,z,ceiling:true,colour,range:185})
  eye('#ebdbbd').slab([[-.58,0],[-.31,.147],[.06,.195],[.36,.139],[.57,0],
    [.33,-.088],[0,-.135],[-.33,-.092]],0,.008)
  eye('#506572').oval(0,.04,.016,.161,.146,.009)
  eye('#222020').oval(0,.04,.026,.081,.085,.008)
  eye('#312621').tube([[-.59,0,.022],[-.33,.162,.022],[.07,.222,.022],[.36,.15,.022],[.58,0,.022]],.028)
  eye('#faf1d6').oval(.061,.089,.037,.029,.023,.008)
}
