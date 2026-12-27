import {Color} from 'three'
import {retain} from '../core/placement.js'
import {face,pi,sides} from '../architecture/range.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,sweep} from '../architecture/geometry/surfaces.js'
import {patch,repeatRelief} from '../architecture/nearby.js'
import {galleryLevel} from './libraryPlan.js'

const oak='#68422c',walnut='#482e21',edge='#935d38',rubbed='#ad7647'
const recess='#271913',leather='#5e3024',paper='#dbbf87',brass='#b6904c'
const right=pi/2

// c.1905. A. Clark, A Bodleian Guide for Visitors (1906), pp.36–7, 47–9.
// Unchained in 1757–61. The folios show their backs. Detached chains were
// exhibited in Arts End. Colour and tooling after D. Iliff, Interior 1 & 2
// (2014), sets and individual bindings conjectural.
const calf=['#884928','#ac7643','#603628','#805038','#512c22','#ab865c',
  '#97552d','#654031','#45332a','#ae7853','#713e28','#c6ab76']
const widths=[[21,19,14,28,18,28],[19,27,26,17,21,18],[28,19,28,31,22],
  [13,18,15,15,18,17,16,16],[32,24,24,24,24],[18,22,19,23,17,29],
  [22,21,22,15,23,25],[15,15,15,15,14,18,22,14]]
const strip=t=>widths[(t*5+Math.floor(t/8))%8]
const binding=(t,j)=>t*13+(t%5===2&&j<4?0:j*7)
const bookHeight=mark=>99+((mark*13+mark*mark)%23)

// Four courses of eight complete strips in the lower half of the heraldry
// atlas. Each strip ends at a board joint, even on the narrow aisle ends.
export function paintBooks(g){
  function fill(c,x,y,w,h){
    g.fillStyle=c
    g.fillRect(x,y,w,h)
  }
  for(let t=0;t<32;t++){
    let x=t%8*128
    for(const [j,w] of strip(t).entries()){
      const mark=binding(t,j),h=bookHeight(mark),y=638+128*Math.floor(t/8)-h
      fill(calf[(mark+Math.floor(t/4))%calf.length],x+1,y,w-1,h)
      const roll=g.createLinearGradient(x,y,x+w,y)
      for(const [p,c] of [[0,'#1a0f0aaf'],[.14,'#f1c99844'],[.51,'#edbc840d'],[1,'#170e0cc0']])
        roll.addColorStop(p,c)
      fill(roll,x,y,w,h)
      // Raised cords, paired fillets, leather label and occasional paper ticket.
      const gilt=mark%3?'#d6a652':'#a5774a',label=['#60231b','#2f3125','#402218'][mark%3]
      const pitch=(h-16)/5
      for(let k=0;k<=5;k++){
        const line=y+6+Math.round(k*pitch)
        fill('#25150f9c',x+1,line,w-1,4)
        fill(gilt,x+2,line-1,w-4,1)
        fill('#f0c4788a',x+2,line+1,w-4,1)
        if(w>20&&k>1&&k<5&&mark%2){
          fill(gilt,x+w/2-1,line+pitch/2-1,2,5)
          fill(gilt,x+w/2-3,line+pitch/2+1,6,1)
        }
      }
      if(mark%4||t%5===2){
        fill(label,x+2,y+10+pitch,w-3,pitch-5)
        for(let k=0;k<3;k++)fill(gilt,x+4+k,y+13+pitch+3*k,w-8-k*2,1)
      }
      if(mark%7===0||mark%11===0)fill('#d5bd8b',x+3,y+h-23,w-6,11)
      x+=w
    }
  }
}

// Recess each group behind the arris. All the bindings, including the
// smaller reference books on the aisle, share one mesh with the paintings.
function shelf(f,art,x,y,z,w,h,seed,near=false){
  const count=Math.max(1,Math.round(w/h)),span=w/count
  for(let i=0;i<count;i++){
    const t=(seed+11*i)%32,u=128*(t%8),v=512+128*Math.floor(t/8)
    const l=x-w/2+span*i,front=z-.004*(t%4)
    if(!near||i){
      art.books(f,l+span/2,y,front,span,h,u,v,128,126)
      continue
    }
    // A proud back at the end of the reader's desk. Turn the cover at
    // the two joints, keeping the painted bands continuous over the roll.
    const [a,b,c]=strip(t),width=span*c/128,beg=l+span*(a+b)/128
    const cut=126-bookHeight(binding(t,2)),height=h*(1-cut/126)
    const angle=Math.atan2(.024,width*.21),bend=Math.hypot(.024,width*.21)
    art.books(f,(l+beg)/2,y,front,beg-l,h,u,v,a+b,126)
    for(const k of sides){
      const side=face(f,beg+width*(.5+k*.395),front+.012,k*angle)
      art.books(side,0,y,0,bend,height,u+a+b+c*(.395+k*.395),v+cut,c*.21,126-cut)
    }
    art.books(f,beg+width/2,y,front+.024,width*.58,height,u+a+b+c*.21,v+cut,c*.58,126-cut)
    const end=beg+width,top=y+height
    art.wood(f,[[beg,top,front],[beg+.21*width,top,front+.024],
      [end-.21*width,top,front+.024],[end,top,front]],true)
    art.books(f,(end+l+span)/2,y,front,l+span-end,h,u+a+b+c,v,128-a-b-c,126)
  }
}

// Arts and Selden End. Larger folios below the gallery, shallower
// quartos above it. Keep the wall at -.27 and the projecting cap at .22.
export function press(f,art,w,base,h,rows){
  const n=Math.max(1,Math.round(w/1.09)),pitch=(w-.046)/n
  const [x,z]=f.survey(0,0),start=Math.abs(Math.round(x*9+z*4+base*13))
  const floor=base>=galleryLevel?galleryLevel:0,depth=floor?.328:.454,front=depth-.27
  f.box(0,base+h/2,-.236,w,h,.068,recess)
  f.box(0,(base+floor)/2,front-depth/2,w,base-floor,depth,walnut)
  for(let i=0;i<=n;i++)f.box((i-n*.5)*pitch,base+h/2,front-depth/2,.046,h,depth,oak)
  for(let j=0;j<rows;j++){
    // A little more headroom for the lower, heavier ranks.
    const height=i=>base+h*i/rows*(1+.085*(1-i/rows))
    const y=height(j)
    f.box(0,y,front-depth*.5+.007,w,.034,depth,oak)
    for(let i=0;i<n;i++){
      shelf(f,art,(i+.5-n*.5)*pitch,y+.017,front-.012,
        pitch-.045,height(j+1)-y-.034,start+7*i+13*j)
    }
  }
  f.box(0,base+h+.028,front-depth/2,w,.104,depth+.036,walnut)
  f.box(0,base+h+.103,front-depth/2,w,.052,depth+.067,edge)
}

// The two halves spring gently up from the gutter of an open folio.
// Desks are otherwise left clear for the library's readers and copyists.
function folio(frame,y,open){
  const f=retain(frame,'copy-volume')
  if(!open){
    f.box(.002,y+.031,0,.22,.046,.323,paper)
    for(const a of [.005,.057])f.box(0,y+a,0,.241,.01,.342,leather)
    f.box(-.114,y+.031,0,.024,.057,.336,walnut)
    for(const z of [-.128,-.074,.071,.128])f.box(-.119,y+.031,z,.022,.061,.009,edge)
    return
  }
  f.box(0,y+.009,0,.502,.018,.345,leather)
  for(const k of sides){
    f.box(k*.122,y+.033,0,.245,.048,.329,'#b6905f',0,k*.071)
    f.box(k*.122,y+.063,0,.245,.013,.329,paper,0,k*.071)
  }
  f.box(0,y+.061,0,.008,.006,.329,'#84623d')
  f.box(.051,y+.066,0,.011,.003,.351,'#82432d')
}

export function chair(frame){
  // Light splayed chair, back clear of the edge when drawn up to a table.
  const f=retain(frame,'reading-chair')
  f.obstacle(0,0,.45,.48)
  f.box(0,.449,0,.44,.05,.42,oak)
  for(const k of sides){
    for(const j of sides)f.beam(k*.192,.004,j*.202,k*.153,.435,j*.149,.039,walnut)
    f.box(k*.179,.196,0,.024,.026,.362,edge)
    f.beam(k*.166,.456,-.169,k*.192,.897,-.208,.04,walnut)
    f.beam(k*.067,.458,-.169,k*.074,.849,-.203,.021,oak)
  }
  f.box(0,.197,0,.361,.026,.024,walnut)
  f.box(0,.868,-.207,.422,.093,.045,oak)
  f.box(0,.907,-.208,.434,.018,.048,edge)
}

// Two donation registers on the librarian's table (Clark pp.43–4).
// W.S. Brassington, Historic Bindings (1891), pl. XX, pp.46–9: black
// morocco, four silver-gilt corners, two clasps and Bodley's enamel.
// The later brass copy has an engraved centre. Sizes estimated.
function registers(f,art){
  for(const k of sides){
    const g=retain(face(f,-.124,k*.254,-right),'donation-register')
    const cover=k<0?'#302622':'#593128',metal=k<0?'#d6ad63':'#b38a4d'
    g.box(0,.873,0,.342,.108,.434,paper)
    for(const y of [.821,.925])g.box(0,y,0,.356,.018,.458,cover)
    g.box(-.165,.873,0,.041,.114,.449,cover)
    for(const a of sides){
      g.box(.175,.875,.103*a,.013,.126,.024,metal)
      g.box(.149,.936,.103*a,.064,.007,.038,metal)
      for(let j=-1;j<=1;j++)g.box(-.185,.874,a*.121+j*.057,.008,.111,.012,cover)
    }
    const surface=patch(g,48)
    function fitting(x,z,r){
      const ring=(size,y)=>Array.from({length:16},(_,i)=>{
        const a=i*pi/8,u=r*size*(i%2?.57:1)
        return [x+u*Math.sin(a),y,z+u*Math.cos(a)]
      })
      surface(new Color(metal),[ring(1,.934),ring(.53,.942),ring(.04,.945)],{wrap:true})
    }
    for(const a of sides)for(const b of sides)fitting(.128*a,.179*b,.052)
    fitting(0,0,.074)
    g.cyl(0,.943,0,.032,.032,.009,k<0?'#455544':'#bbad8c',8)
    if(k<0)art.boss(g,[[-.018,.948,.022],[.018,.948,.022],[.018,.948,-.022],[-.018,.948,-.022]])
  }
}

// The pasted-slip catalogue occupied both sides of the long floor case
// (Clark, pp.38–9). The twin slopes and upstands follow Oxford and Her
// Colleges (G. Smith, 1895), Duke Humfrey's Library, looking down Arts End.
export function table(f,w,d,option=0,art){
  f.obstacle(0,0,w,d)
  if(option==='desk'){
    const pitch=Math.atan(.23),rise=w*.115,n=Math.ceil(d/1.16)
    f.box(0,.48,0,.088,.96,d-.04,walnut)
    f.box(0,.869+rise*.5,0,.154,.067+rise,d,oak)
    f.box(0,.918+rise,0,.168,.037,d,edge)
    for(const k of sides){
      const g=face(f,0,0,k*right)
      for(let i=0;i<=n;i++)g.box((d-.046)*(i/n-.5),.442,w*.244,
        .046,.884,w*.47,oak)
      for(let j=0;j<2;j++){
        const y=.07+j*.392
        g.box(0,y,w*.237,d,.044,w*.491,walnut)
        for(let i=0;i<n;i++)shelf(g,art,(d-.046)*((i+.5)/n-.5),y+.022,
          w*.423,(d-.046)/n-.046,.354,17*i+j+7*(k+1))
      }
      g.box(0,.861+rise*.5,w*.25,d,.064,w*.5/Math.cos(pitch),edge,0,0,pitch)
      g.box(0,.89,w*.5-.018,d,.066,.036,rubbed)
    }
    for(const k of sides)f.gable(0,.842,k*(d*.5-.028),w-.026,rise,.054,oak,pi/2)
    // Short slip trays leave both sloping surfaces available for use.
    for(const z of [-d*.285,d*.153]){
      const tray=retain(face(f,0,z),'catalogue-slips')
      const y=.9365+rise
      tray.box(0,y+.016,0,.151,.032,.313,walnut)
      tray.box(0,y+.054,-.027,.127,.044,.22,paper)
      for(const k of sides)tray.box(0,y+.043,k*.149,.154,.081,.013,edge)
    }
    return
  }
  f.box(0,.783,0,w,.058,d,edge)
  f.box(0,.731,0,w-.044,.064,d-.043,walnut)
  for(const k of sides){
    f.box(k*(w*.5-.083),.693,0,.055,.12,d-.137,oak)
    for(const j of sides){
      const x=k*(w*.5-.083),z=j*(d*.5-.084)
      f.box(x,.363,z,.091,.726,.094,walnut)
      f.box(x,.541,z,.113,.099,.116,oak)
      f.box(x,.071,z,.106,.142,.111,oak)
    }
  }
  if(option==='registers')registers(f,art)
  else if(option)folio(face(f,0,Math.min(d*.26,d*.5-.28),right),.812,option===1)
}

// RCHME first floor, plate looking east. Nine presses each side, with
// a narrow bookcase added to each aisle end by 1906 (guide, pl. IX).
// Keep the counters on the same section as the shelf in the angle.
const aisle=1.445,depth=4.75-aisle,centre=aisle+depth*.5
const top=2.298,caseHalf=.302,desk=.782,reach=.788
const levels=[.077,.449,desk-.022,1.305,1.81,top]

function caseHead(f){
  const cap=profile(-.012,0).projection(.029).ovolo(.022,.028)
    .fillet(.066).cavetto(.042,.042).fillet(.031)
  course(f,new Color(oak),[[-caseHalf,top,-depth],[-caseHalf,top,0],
    [caseHalf,top,0],[caseHalf,top,-depth]],cap.points,{range:48})
}

// A shaped cheek runs down to the floor at the end of the hinged leaf.
// Carry the worn edge back round the free arris to the hook mortise.
function counterJoinery(f){
  const path=[[.27,0],[.36,0],[.36,.309],[.397,.45],
    [.498,.567],[.69,.632],[.742,.674],[.742,.748],[.27,.748]]
  for(const x of [-1.507,1.507])loft(f,new Color(oak),
    sides.map(k=>path.map(([z,y])=>[x+k*.033,y,z])),
    {caps:true,smooth:false,range:48})
  const lip=profile(-.006,0).line(.023,.013).fillet(.015).weather(.02,.009)
  sweep(f,new Color(rubbed),[[-1.567,desk-.037,caseHalf],[-1.567,desk-.037,reach-.017],
    [1.567,desk-.037,reach-.017],[1.567,desk-.037,caseHalf]],lip.points,{range:48})
}

function bookcase(g,art,seed){
  // Both faces share their boards, standards and plinth. Three stacks of
  // folios above the flap. The bench looks either way across the recess.
  g.box(0,top/2,-depth/2,.048,top,depth,recess)
  g.box(0,.04,-depth/2,.603,.08,depth,walnut)
  for(let j=0;j<=3;j++){
    const z=-.03-j*(depth-.06)/3
    g.box(0,top/2,z,caseHalf*2,top,.06,oak)
  }
  for(let l=0;l<levels.length;l++){
    const y=levels[l]
    g.box(0,y,-depth/2,.584,.043,depth,walnut)
    if(!l)continue
    for(const k of sides){
      const side=face(g,0,-depth/2,k*right)
      const span=(depth-.06)/3
      for(let i=-1;i<=1;i++)shelf(side,art,i*span,levels[l-1]+.021,.274,
        span-.058,y-levels[l-1]-.042,seed+l*7+i*3+k,l===3&&i===-k)
    }
  }
  // Short bibliographical shelves below the little pedimented frame.
  for(const k of sides)g.box(k*.274,.808,.111,.046,1.616,.222,walnut)
  for(let i=0;i<=5;i++){
    const y=.062+i*.309
    g.box(0,y,.113,.576,.036,.23,oak)
    if(i<5)shelf(g,art,0,y+.018,.196,.504,.273,seed+13*i,i===4)
  }
  g.box(0,1.862,.028,.498,.468,.056,walnut)
  g.box(0,1.866,.062,.417,.401,.019,oak)
  g.box(0,1.886,.083,.327,.244,.028,'#85502b')
  g.box(0,1.886,.099,.299,.217,.012,'#b39a72')
  const frame=retain(g,'press-end')
  for(const k of sides)frame.beam(k*.259,2.103,.058,0,2.244,.058,.035,edge)
  g.box(0,2.094,.054,.539,.041,.077,edge)
}

function counter(g,folded,copy){
  // J.W. Clark, The Care of Books (1901), fig.79. The hook comes out
  // through a slot in the standard and enters the edge of the lifted leaf.
  if(folded){
    g.box(0,1.033,.325,3.136,.502,.054,edge)
    const hook=retain(g,'desk-hook')
    for(const x of [-.541,.541]){
      hook.box(x,1.361,.31,.037,.129,.021,recess)
      hook.beam(x,1.376,.312,x,1.314,.373,.018,'#3f3830')
      hook.beam(x,1.314,.373,x,1.279,.344,.018,'#3f3830')
    }
    return
  }
  g.box(0,desk-.024,(reach+.284)/2-.008,3.137,.048,reach-.284-.016,edge)
  g.box(0,.713,reach-.089,3.088,.059,.055,walnut)
  if(copy){
    folio(face(g,.704,.535),desk,copy===1)
    if(copy===1){
      g.box(.251,desk+.006,.584,.207,.012,.287,'#cfb987',-.075)
      g.box(.242,desk+.017,.534,.162,.009,.012,walnut,.28)
    }
  }
}

function bench(g){
  g.obstacle(0,0,.298,1.873)
  g.box(0,.429,0,.298,.067,1.873,edge)
  g.box(0,.35,0,.104,.11,1.785,walnut)
  for(const k of sides){
    g.box(0,.21,k*.777,.23,.42,.067,oak)
    g.box(0,.034,k*.777,.293,.068,.112,walnut)
  }
  g.box(0,.132,0,.049,.065,1.665,walnut)
}

// The archives either side of the eastern swing gate. The pierced doors
// are still dark against the light from Arts End in Gibson's pl. III
// (Some Oxford Libraries, 1914). Metal lattice pitch and locks estimated.
function grille(frame,w){
  const g=retain(frame,'archive-grille')
  const metal='#282726'
  for(const k of sides){
    const u=k*w*.25,b=w*.5
    g.box(u,.283,0,b-.012,.553,.068,oak)
    g.box(u,.287,.039,b-.147,.386,.033,walnut)
    g.box(u,.287,.063,b-.196,.318,.027,oak)
    for(const j of sides)g.box(u+j*(b*.5-.039),1.414,.006,.066,1.736,.09,walnut)
    for(const y of [.558,1.394,2.236])g.box(u,y,.015,b-.007,.071,.103,oak)
    for(let i=1;i<=8;i++)g.box(u+(b-.104)*(i/9-.5),1.4,.009,.017,1.664,.023,metal)
    for(let i=1;i<12;i++){
      if(i!==6)g.box(u,.558+i*.14,.029,b-.12,.024,.022,walnut)
    }
    g.box(k*.044,1.135,.064,.057,.126,.028,brass)
    const x=k*(w*.5-.036)
    g.cyl(x,1.404,.077,.036,.036,1.642,oak,8)
    for(const h of [.599,2.208])g.box(x,h,.081,.118,.054,.118,edge)
  }
  g.box(0,2.331,0,w+.033,.13,.18,walnut)
  g.box(0,2.431,0,w+.056,.074,.219,edge)
}

function archives(f,art,k){
  const side=k<0?0:pi
  const g=face(f,-7.545,k*1.386,side)
  grille(g,1.706)
  g.obstacle(0,-.071,1.731,.24)
  const end=face(f,-6.373,k*1.986,right)
  end.obstacle(0,-.118,1.282,.338)
  end.box(0,1.147,-.322,1.302,2.294,.054,walnut)
  for(let i=0;i<=5;i++){
    end.box(0,.118+.423*i,-.191,1.247,.043,.247,oak)
    if(i<5)shelf(end,art,0,.139+i*.423,-.11,1.206,.38,7*i+14)
  }
  for(const a of sides)end.box(a*.607,1.14,-.155,.066,2.28,.293,oak)
  grille(end,1.271)
  // The second staff recess has a pair of doors of its own.
  const doors=face(f,-10,k*1.394,side)
  grille(doors,1.993)
  doors.obstacle(0,0,1.98,.167)
}

export function stalls(f,art){
  const caps=[],leaves=[]
  for(const k of sides){
    const yaw=k<0?0:pi
    for(let i=0;i<9;i++){
      const x=-29.5+2.6*i,z=k*aisle
      const seed=16+i*19+7*k
      bookcase(face(f,x,z,yaw),art,seed)
      caps.push({x,z,yaw})
      f.obstacle(x,k*(aisle-.113),.602,.226,0)
      for(const j of sides){
        // Raise the outer west flap for access to the Selden steps.
        const folded=i===0&&j<0
        const position={x,z:k*centre,yaw:j*right}
        const side=face(f,x,k*centre,j*right)
        const copy=i===6&&j<0&&k>0||i===3&&j>0&&k<0?1:
          i===2&&j>0||i===7&&j<0||i===4&&j===k?2:0
        counter(side,folded,copy)
        if(!folded)leaves.push(position)
      }
      const west=i===0?.356:reach
      f.obstacle(x+(reach-west)/2,k*centre,reach+west,depth,0)
    }
    // Two recesses at each end were reserved for staff. Slide the loose
    // backless benches towards one leaf to leave the other approach clear.
    for(let i=0;i<10;i++){
      const x=-30.8+2.6*i
      if(i>=2&&i<=7)bench(face(f,x+(i%2?-.237:.237),k*3.542))
      else if(i===1)chair(face(f,x,k*3.757,-right))
      // Clark p.49 puts a founder over each window. Hang the small frame
      // in the spandrel between the head and brace. Exact positions lost.
      const wall=face(f,x,k*4.75,yaw)
      wall.box(.998,5.356,.032,.309,.436,.066,walnut)
      art.portrait(wall,.998,5.149,.067,.288,.414,i+(k>0?1:0))
    }
    archives(f,art,k)
  }
  repeatRelief(f,caps,caseHead)
  repeatRelief(f,leaves,counterJoinery)
}
