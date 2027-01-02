// East side of Wheatsheaf Yard, 1913. The white lower courses,
// high plinth, green frames, opening upper leaves and long bench lights
// at the south end survive (Aug 2024 walk from No 127). The trades in
// Kelly's Oxfordshire p.261, Leicester 49318 and Oxford History 129A
// belong to the yard. The assignment of the bays to them is conjecture.
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {run,face,pi,sides,brickHead,gradedSill,stack,groundLevel} from '../../architecture/range.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {stockSection} from '../../architecture/geometry/stock.js'

const brick=material('brick','#9e543c'),tile=material('tile','#934d39')
const wash=material('brick','#f2ead6'),paint=material('paint','#214435')
const dress=material('ashlar','#b3a486'),iron=material('iron','#3d3930')
const cream=material('paint','#e6ddc0'),oak=material('wood','#724530')
const brass=material('iron','#b69354'),pine=material('wood','#b69568')
const shade=material('render','#756b55'),lining=material('wood','#6e563b')
const lip=stockSection('sheaf/workshop-sill',[[-.5,-.5],[.25,-.5],[.26,-.36],[.31,-.36],
  [.32,-.5],[.45,-.5],[.5,-.38],[.5,.151],[-.18,.43],[-.19,.5],[-.5,.5]])(dress)
const bar=stockSection('sheaf/workshop-rail',[[-.5,-.5],[.12,-.5],[.29,-.39],[.33,-.39],
  [.33,-.34],[.45,-.34],[.5,-.28],[.5,.31],[.21,.5],[-.5,.5]])(paint)

// A folded section catches light on the fore edge. Pack the smaller
// ones into piles on their own pressing boards.
function books(f,x,y,z,n,w,d,colour){
  f.box(x,y+.008,z,w+.024,.016,d+.022,pine)
  for(let j=0;j<n;j++){
    const h=y+.016+j*.037,u=x+[.004,-.002,0][j%3]
    for(const k of sides)f.box(u,h+.0185+k*.017,z,w,.003,d,colour)
    f.box(u,h+.0185,z,w-.009,.031,d-.01,'#d7c6a3')
    f.box(u-w/2+.001,h+.0185,z,.005,.034,d,colour)
    for(let i=0;i<3;i++)f.box(u,h+.011+i*.007,z+d/2-.005,w-.009,.001,.002,'#a89475')
  }
}

// Fixed bed, sliding platen, threaded screw and press pin. Proportions
// after the cast iron nipping presses at Princeton Graphic Arts (2017).
function press(f,x,y){
  const z=-.586
  for(const k of sides){
    const u=x+k*.257
    f.box(u,y+.015,z,.103,.03,.378,iron)
    for(const t of sides)f.cyl(u,y+.037,z+t*.143,.013,.013,.016,brass,6)
    f.cyl(u,y+.283,z,.025,.025,.446,iron,16)
    for(const j of [.085,.457])f.cyl(u,y+j,z,.037,.041,.059,iron,16)
    f.cyl(u,y+.562,z,.031,.031,.031,brass,6)
    f.beam(u,y+.498,z,x+k*.061,y+.565,z,.062,iron)
    f.box(u,y+.199,z,.079,.046,.094,iron)
  }
  f.box(x,y+.049,z,.59,.038,.351,iron)
  books(f,x,y+.068,z,2,.265,.205,'#633932')
  f.box(x,y+.166,z,.286,.016,.223,pine)
  f.box(x,y+.198,z,.476,.048,.336,iron)
  f.box(x,y+.496,z,.596,.054,.075,iron)
  for(const k of sides)f.box(x,y+.49,z+k*.039,.54,.008,.004,brass)
  for(const [h,r,R,l] of [[.239,.056,.083,.037],[.278,.041,.052,.042],
    [.483,.027,.027,.435],[.532,.063,.063,.098],[.584,.048,.056,.013],[.688,.046,.046,.057]])
    f.cyl(x,y+h,z,r,R,l,iron,20)
  let a=0,b=y+.292
  for(let i=1;i<=19*12;i++){
    const t=i*pi/6,h=y+.292+i*.0016
    if(h<y+.479||h>y+.59)f.beam(x+.028*Math.cos(a),b,z+.028*Math.sin(a),
      x+.028*Math.cos(t),h,z+.028*Math.sin(t),.006,brass)
    a=t
    b=h
  }
  f.cyl(x,y+.69,z,.012,.012,.72,iron,12,pi/2)
  for(const k of sides)f.ball(x+k*.353,y+.69,z,.055,.055,.055,brass)
}

function bench(f,w,y,i){
  const z=-.632
  for(let j=0;j<4;j++)f.box(0,y-.035,z+.149*(j-1.5),w,.061,.147,pine)
  if(i===1||i===4)press(f,-w*.201,y)
  else books(f,-w*.236,y,z,4+i,.288,.236,'#385045')
  books(f,w*.22,y,z+.096,3+i,.331,.278,'#773931')
  if(i===4||i===5){
    // A sewing frame with slotted table, nuts and stretched cords.
    f.box(.022,y+.019,z,.542,.038,.388,oak)
    for(const k of sides){
      const x=.022+k*.234
      f.cyl(x,y+.336,z,.016,.016,.596,pine,12)
      f.cyl(x,y+.456,z,.038,.038,.026,oak,8)
    }
    f.box(.022,y+.494,z,.542,.05,.049,pine)
    for(let j=-2;j<=2;j++)f.cyl(.022+j*.057,y+.254,z,.002,.002,.432,cream,6)
  }
  // Pigeon holes behind the bench. Distinguish packets of sheets
  // laid flat from the taller spines of the ledgers stacked on edge.
  const count=Math.ceil(w/.517)
  for(let j=0;j<=count;j++)f.box(w*(j/count-.5),y+.503,-1.384,.025,.978,.357,oak)
  for(const s of [.2,.563,.9])f.box(0,y+s,-1.386,w,.032,.367,oak)
  for(let j=0;j<count;j++){
    const x=w*((j+.5)/count-.5)
    if((i+j)%3===0)books(f,x,y+.216,-1.359,5,.312,.243,'#644138')
    else for(let q=0;q<6;q++){
      const u=x+.044*(q-2.5),h=.312-.034*Math.floor(q/2)
      f.box(u,y+.216+h/2,-1.356,.042,h,.224,['#4d3027','#673e30','#283431'][j%3])
      for(const v of [.04,h-.055])f.box(u,y+.216+v,-1.243,.038,.004,.003,brass)
    }
    if((i+j)%2)books(f,x,y+.579,-1.347,4,.244,.214,'#784634')
  }
}

// Survey the masonry cut once. The upper casements hinge along their
// outside stile, leaving the transom, rebate and sill in the wall.
function light(f,id,x,y,width,height,n,{open=-1,fill,rows=2}={}){
  const depth=f.facing.depth
  f.opening({id,x,y,width,height,kind:open<0?'fixed':'casement',lights:n,rows,trim:paint},()=>{
    const g=face(f,x,0),b=y-height/2,t=y+height/2,pitch=(width-.076)/n
    const transom=t-(rows===3?.561:.384)
    g.box(0,y,.015-depth,width,height,.029,shade)
    const d=depth-.23
    for(const k of sides){
      g.box(k*(width/2-.013),y,-.19-d/2,.026,height,d,lining)
      g.box(0,y+k*(height/2-.009),-.19-d/2,width,.021,d,lining)
      g.box(k*(width/2-.028),y,-.127,.056,height,.142,paint)
      g.box(0,y+k*(height/2-.031),-.114,width,.062,.166,bar)
    }
    if(fill)fill(g,b+.069)
    else{
      // Boards set across the loft behind the high lights.
      for(let j=0;j<2;j++){
        const h=b+.193+j*.337
        g.box(0,h,.307-depth,width,.03,.36,oak)
        if(j||open<0)for(const k of sides)
          books(g,k*width*.217,h+.015,.32-depth,2+2*j,.258,.19,'#654131')
      }
    }
    g.box(0,transom,-.108,width,.074,.147,bar)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*pitch,w=pitch-.051
      if(i){
        g.box(u-pitch/2,y,-.111,.051,height,.157,paint)
        g.box(u-pitch/2,y,-.032,.032,height-.054,.017,paint)
      }
      // Each lower light has its own putty bevel. The outer edge
      // of the glass fits under the rebate, behind the paint.
      for(const [a,c,vent] of [[b+.058,transom-.035,false],[transom+.035,t-.059,true]]){
        const v=(a+c)/2,h=c-a,isOpen=i===open
        const hinge=u-w/2,theta=isOpen?-.514:0
        const leaf=face(g,hinge+Math.cos(theta)*w/2+.071*Math.sin(theta),
          -.071-Math.sin(theta)*w/2+.071*Math.cos(theta),theta)
        for(const k of sides){
          leaf.box(k*(w/2-.018),v,-.12,.037,h,.056,paint)
          leaf.box(k*(w/2-.04),v,-.121,.012,h,.022,'#78806f')
          leaf.box(0,v+k*(h/2-.022),-.119,w,.044,.061,bar)
          if(vent||isOpen){
            leaf.box(-w/2+.015,v+k*(h/2-.081),-.081,.074,.035,.012,iron)
            leaf.cyl(-w/2,v+k*(h/2-.081),-.071,.009,.009,.061,brass,10)
          }
        }
        if(!vent&&rows===3)leaf.box(0,v,-.114,w,.027,.043,bar)
        clearPane(leaf,0,v,w-.066,h-.074)
        if(vent){
          leaf.cyl(w/2-.017,a+.028,-.157,.013,.013,.033,brass,10,0,pi/2)
          leaf.box(w/2-.051,a+.028,-.174,.081,.011,.015,brass)
        }
      }
    }
  })
  f.box(x,y-height/2-.047,.015,width+.15,.099,.302,lip)
}

export function benchWing(){
  const shop=streetRange({id:'blue-boar/inn-wing',period:1913,from:[430.56,325.62],to:[435.56,348.32],
    depth:4.1,eaves:6.67,frontDepth:1.604,rearDepth:.864,wall:brick,roof:{kind:'pitched',cover:tile,rise:1.77},
    source:'OS 1900, 1910 valuation, Oxford History 129A, Kelly’s Oxfordshire p.261, Street View Aug 2024.',
    inferred:'Joinery, workshop divisions, assignment of trades and bench equipment, back windows.'})
  const f=shop.front
  const panes=[[-10.43,1.34],[-6.82,1.6],[-4.7,1.63],[1.54,1.24],[5.92,2.61],[9.76,2.76]]
  for(const [i,[x,w]] of panes.entries()){
    const h=i>3?1.513:1.26,y=i>3?1.94:1.759
    light(f,'bench-'+i,x,y,w,h,w>2?4:2,{fill:(g,b)=>bench(g,w,b,i)})
    brickHead(f,x,y+h/2,w,wash)
  }
  for(const [i,x] of [-8.683,-2.354,3.31].entries()){
    const w=i===1?1.328:.934,sill=gradedSill(f,x,w,.101)
    f.door({id:'yard-'+i,x,width:w,sill,height:2.106,fanlight:'square',fanHeight:.473,
      kind:i===1?'boarded':'panelled',paint:paint.tint,trim:paint.tint,paired:i===1})
    brickHead(f,x,sill+2.579,w,wash)
    f.box(x,sill-.089,.043,w+.21,.177,.398,lip)
    for(const k of sides){
      f.box(x+k*(w/2+.036),sill+1.307,.009,.073,2.612,.102,paint)
      f.box(x+k*(w/2+.032),sill+.159,.043,.106,.318,.096,paint)
    }
    f.box(x,sill+2.137,.042,w+.157,.053,.074,paint)
    f.box(x,sill+2.37,-.021,.035,.43,.062,paint)
  }
  f.course({y:.214,z:-.004,height:1.35,depth:.045,material:material('brick','#57473a')})
  f.course({y:2.118,z:0,height:2.46,depth:.029,material:wash})
  f.moulding({y:.898,profile:[[-.01,-.023],[.031,-.023],[.037,-.018],[.037,.009],[.014,.023]],
    colour:material('paint','#604e3e')})
  f.course({y:3.393,z:.019,height:.101,depth:.156,material:dress})
  for(const [i,x] of [-10.16,-7.29,-4.18,-1.73,1.03,3.54,6.12,9.84].entries()){
    const w=i>5?2.18:i===3?.897:1.359
    light(f,'upper-'+i,x,4.954,w,1.674,w>2?4:2,{open:[1,5,6].includes(i)?0:-1,rows:3})
    brickHead(f,x,5.794,w)
  }
  gutter(f,{path:[[-f.w/2,6.59,.055],[f.w/2,6.59,.055]]})
  for(const x of [-8.025,.318,7.839]){
    const y=groundLevel(f,x,.17)
    downpipe(f,{head:false,radius:.045,path:[[x,6.56,.141],[x,6.29,.141],[x,6.15,.081],[x,3.6,.081],
      [x,3.46,.154],[x,3.313,.154],[x,3.211,.094],[x,y+.194,.094],[x,y+.081,.213]]})
  }
  for(const [i,x] of [-9,-5.9,-2.9,1,4.71,8.23].entries()){
    light(shop.rear,'rear-'+i,x,4.91,1.42,1.411,3,{rows:3})
    brickHead(shop.rear,x,5.62,1.42)
  }
  stack(f,2.32,8.34,-3.32,2,brick)
}

function coolingRack(f,b,w,n){
  // Batten trays drop between the stiles and rest on the projecting
  // cleats. Several slots stay empty at the working end.
  for(const k of sides)for(const z of [-.839,-.362])
    f.box(k*(w/2-.094),b+.513,z,.058,1.116,.049,pine)
  for(let i=0;i<6;i++){
    const y=b+.166*i
    for(const k of sides)f.box(k*(w/2-.139),y,-.602,.049,.044,.546,oak)
    if((n+i)%4!==0){
      for(let j=0;j<6;j++)f.box(0,y+.031,-.387-.084*j,w-.278,.018,.079,pine)
      for(const k of sides){
        f.box(0,y+.053,-.597+k*.263,w-.278,.062,.017,oak)
        f.box(k*(w/2-.15),y+.053,-.597,.019,.062,.51,oak)
      }
    }
  }
}
function barred(f,id,x,y,w,h,i){
  light(f,id,x,y,w,h,3,{fill:(g,b)=>coolingRack(g,b,w,i)})
  brickHead(f,x,y+h/2,w)
  for(let j=-3;j<=3;j++)f.cyl(x+j*.187,y,.061,.013,.013,h+.088,iron,10)
  for(const k of sides){
    const v=y+k*(h/2-.086)
    f.box(x,v,.076,w+.14,.048,.042,iron)
    for(const t of sides){
      const u=x+t*(w/2+.046)
      f.box(u,v,.036,.053,.097,.069,iron)
      f.cyl(u,v,.1,.013,.013,.018,iron,6,0,pi/2)
    }
  }
}

// On the 1910 plan the public passage makes a dogleg round the
// workshop. Set the gate back within the jambs of the private court.
function courtWall(from,to,gate){
  const f=run(...from,...to),h=2.373
  const cap=stockSection('sheaf/copings',[[-.5,-.5],[.5,-.5],[.5,.06],[.361,.236],
    [.361,.338],[0,.5],[-.361,.338],[-.361,.236],[-.5,.06]])(dress)
  f.block(0,-.145,f.w,.29)
  const span=gate?1.722:0,side=(f.w-span)/2
  for(const k of sides){
    const x=k*(span+side)/2,n=Math.ceil(side/.59)
    f.box(x,.78,-.145,side,2*h-1.56,.29,brick)
    for(let j=0;j<n;j++)f.box(x+(j-(n-1)/2)*side/n,h+.072,-.145,side/n-.004,.144,.391,cap)
    if(!gate)continue
    const u=k*(span/2+.167)
    f.box(u,.82,-.149,.334,3.411,.387,brick)
    f.box(u,2.498,-.145,.38,.071,.435,dress)
    f.box(u,2.588,-.145,.46,.159,.51,cap)
    f.box(k*(span/2-.054),1.017,-.136,.108,2.76,.176,oak)
  }
  if(!gate)return
  const width=span/2-.114,leaf=material('wood','#524738')
  f.box(0,2.376,-.137,span,.219,.213,oak)
  f.box(0,2.528,-.137,span,.165,.339,cap)
  const bottom=gradedSill(f,0,span,.071)
  f.box(0,bottom-.075,-.143,span,.131,.352,dress)
  for(const k of sides){
    const x=k*(width/2+.003)
    for(let j=0;j<6;j++){
      const u=x+width*(j-2.5)/6
      f.box(u,1.127+bottom/2,-.09,width/6-.002,2.254-bottom,.045,leaf)
      f.box(u+.004,1.127+bottom/2,-.066,width/6-.012,2.254-bottom,.009,leaf)
    }
    f.beam(k*.684,bottom+.23,-.142,k*.084,1.967,-.142,.065,oak)
    for(const y of [bottom+.225,1.98]){
      f.box(x,y,-.147,width,.126,.07,oak)
      f.box(x+k*.114,y,-.051,width-.092,.054,.021,iron)
      f.cyl(k*(width+.008),y,-.033,.028,.028,.128,iron,12)
      for(const j of [.211,.391,.681])f.cyl(k*j,y,-.036,.014,.014,.017,iron,6,0,pi/2)
    }
    f.box(k*.085,1.048,-.048,.084,.15,.031,iron)
  }
  f.cyl(0,1.043,-.027,.017,.017,.301,iron,12,pi/2)
  f.cyl(-.029,1.005,-.002,.01,.01,.09,iron,12)
}

export function bakehouse(){
  const b=streetRange({id:'blue-boar/bakery',from:[454.53,378.18],to:[462.78,374.53],period:1913,
    depth:6.03,eaves:8.14,wall:material('brick','#904c3b'),roof:{kind:'pitched',rise:2.31,cover:'#56585d'},
    source:'OS 1900, District Valuation 1910, Oxford Heritage Walks 6 p.30, Boffin bakery site.',
    inferred:'Height, openings onto passage and court, fittings, storage and colours.',
    gableEnds:sides,rearDepth:.96,endDepth:{'-1':1.01}})
  const sash=(f,id,x,y,w,h,n=2)=>f.opening({id,x,y,width:w,height:h,kind:'sash',lights:n,rows:4,trim:cream})
  for(const [i,x] of [-1.272,1.33].entries()){
    sash(b.left,'loft-'+i,x,5.81,1.27,2.04)
    brickHead(b.left,x,6.84,1.27)
    barred(b.left,'store-'+i,x,1.91,1.41,1.286,i)
  }
  for(const [i,x] of [-2.98,-.32,2.67].entries()){
    sash(b.rear,'court-'+i,x,5.72,1.35,1.76)
    brickHead(b.rear,x,6.61,1.35)
    if(i!==1)barred(b.rear,'rack-'+i,x,1.816,1.426,1.276,i)
    else{
      const sill=gradedSill(b.rear,x,1.524,.109)
      b.rear.door({id:'store-door',x,width:1.524,sill,height:2.29,kind:'boarded',paired:true,paint:paint.tint})
      brickHead(b.rear,x,sill+2.29,1.524)
      b.rear.box(x,sill-.096,.065,1.726,.187,.351,lip)
    }
  }
  const end=b.right
  for(const x of [-1.34,1.34])for(const y of [2.12,6.19])sash(end,'end-'+x+'-'+y,x,y,1.29,1.93,3)
  for(const x of [-2.94,0,2.94]){
    if(x)sash(b.front,'ground-'+x,x,1.85,1.51,2.06,3)
    else{
      const sill=gradedSill(b.front,x,1.27,.116)
      b.front.door({id:'door',x,width:1.27,height:2.26,sill,kind:'panelled',paint:'#463024',fanHeight:.55,fanlight:'square'})
      b.front.box(x,sill-.115,.106,1.51,.206,.421,dress)
    }
    sash(b.front,'first-'+x,x,5.81,1.42,2.04,3)
    brickHead(b.front,x,6.84,1.42)
  }
  for(const f of [b.front,b.rear]){
    const x=f===b.front?4.23:-4.23
    gutter(f,{path:[[-f.w/2,8.02,.07],[f.w/2,8.02,.07]]})
    downpipe(f,{path:[[x,8.02,.16],[x,7.57,.16],[x,7.46,.108],[x,.22,.108],[x,.095,.243]]})
  }
  end.cyl(0,8.72,.07,.48,.48,.17,'#494642',16,0,pi/2)
  for(let i=-1;i<=1;i++)end.box(0,8.72+i*.21,.19,.79,.067,.1,oak)
  courtWall([444.77,371.13],[446.85,369.445],false)
  courtWall([451.12,368.11],[452.09,372.66],true)
}
