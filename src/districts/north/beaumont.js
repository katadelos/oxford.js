import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,groundLevel,pi,run,sides} from '../../architecture/range.js'
import {Color} from 'three'
import {patch} from '../../architecture/nearby.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {facingDepth} from '../../core/facade.js'
import {beaumontReturn} from './beaumontReturn.js'
import {northGardens,westReturn,backStep} from './beaumontNorthGardens.js'
import {westernGardens} from './beaumontGardens.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'

const bath=material('ashlar','#d8c6a5'),brick=material('brick','#985e49')
const stone='#cfbc99',light='#e3d4b6',iron='#343732',slate='#57575b'
const period='September 1909'
const source='OS 25-inch party walls. Picture Oxon POX0101219, looking west from Gloucester Street. Historic England 1047375 and 1185150. Street View July 2026, surviving bays and joinery.'
const inferred='Heights, colour, rear lights, dormers and iron patterns estimated. Door hand and balconies less certain east of Gloucester Street, especially the three lost Playhouse plots.'

// Each house read from outside, in west-to-east plot order. At St John
// Street the end houses turn their entrances round the corner. On the
// south side the paired pediments meet over the party line. The continuous
// run of high sashes above them belongs to separate iron balconies.
// Door position, upper bays, balcony, door surround, attic.
const rows={
  nw:[
    ['right',2],['left',2,'rail','pediment'],['right',2,'rail','pediment',true],
    ['right',3,'veranda'],['right',3,'veranda'],['right',3,'rail'],
    ['right',2],['left',2],['right',3,null,null,true],['side',2,null,null,true]
  ],
  ne:[
    ['side',3,'veranda'],['left',3,'veranda'],['right',3,'veranda'],['left',3,'rail']
  ],
  sw:[
    ['right',2,'rail'],['left',2,'guards'],['right',2,'rail','pediment'],
    ['left',2,'rail','pediment'],['right',2,'rail','pediment'],['centre',3,'rail','lintel'],
    ['left',2,'rail','pediment'],['right',2,'rail','pediment'],
    ['left',2,'rail','pediment'],['right',2,'rail','pediment']
  ],
  se:[
    ['left',2,'rail','pediment'],['right',2,'rail','pediment'],['left',2,'rail','pediment'],
    ['right',2,'rail'],['left',2,'rail'],['right',2,'rail'],
    ['left',2,'guards'],['right',2,'guards','pediment'],['left',2,'guards'],
    ['centre',3,null,'lintel'],['centre',3,null,'pediment']
  ]
}

// Carry the same section round the St John returns and across the
// shallow bends. End the stone at a change of level.
function beaumontCourses(faces){
  for(let i=0;i<faces.length;){
    const first=i++
    while(i<faces.length&&Math.abs(faces[i].datum-faces[first].datum)<.002)i++
    const f=perimeter(faces.slice(first,i),{closed:false})
    f.moulding({y:.584,colour:stone,profile:[[0,-.079],[.046,-.079],[.046,.02],[0,.042]]})
    f.moulding({y:4.29,colour:stone,profile:[
      [0,-.12],[.06,-.12],[.08,-.09],[.08,.045],[.109,.045],[.109,.085],[0,.118]]})
    f.moulding({y:10.92,colour:light,profile:[
      [0,-.245],[.07,-.245],[.07,-.19],[.122,-.159],[.145,-.09],[.29,-.09],
      [.29,.01],[.316,.01],[.316,.048],[.29,.062],[.319,.115],[.36,.144],[.36,.186],[0,.215]]})
    f.moulding({y:11.43,colour:stone,profile:[[0,-.06],[.065,-.06],[.065,.016],[0,.043]]})
  }
}

function entrance(f,x,style,paint){
  const columns=style==='pediment',round=!style
  const ground=groundLevel(f,x,.86),sill=ground+.55
  const width=round?1.32:1.14
  f.door({id:'entry',x,width,height:2.37,sill,paint,trim:light,
    z:round?-.111:-.046,fanlight:round?'round':'festoon',fanHeight:round?.72:.54})
  for(let j=0;j<3;j++){
    const d=1.01-.28*j
    f.box(x,ground+.18*j+.066,d/2,1.84-.09*j,.21,d,stone)
  }
  f.obstacle(x,.49,1.84,.98)
  if(round){
    // Carry the wall to the semicircle, ahead of the fixed timber head.
    const draw=patch(f),spring=sill+2.37+.088,r=.66
    const arch=Array.from({length:25},(_,i)=>[x-r*Math.cos(i*pi/24),spring+.62*Math.sin(i*pi/24),.003])
    const colour=new Color(bath.tint)
    draw(colour,[arch,arch.map(([u])=>[u,sill+3.09,.003])])
    draw(colour,[arch,arch.map(([u,v])=>[u,v,-.045])])
    return
  }
  const head=sill+2.91
  for(const k of sides){
    const u=x+k*.733
    if(columns){
      f.box(u,sill+.1,.17,.364,.2,.39,stone)
      f.cyl(u,sill+.237,.17,.158,.182,.075,light,12)
      f.cyl(u,sill+1.462,.17,.122,.146,2.38,light,12)
      f.cyl(u,head-.221,.17,.141,.124,.08,stone,12)
      f.cyl(u,head-.14,.17,.182,.132,.084,light,12)
      f.box(u,head-.056,.17,.37,.114,.39,stone)
    }else f.box(u,sill+1.455,.078,.215,2.91,.191,stone)
  }
  f.box(x,head+.054,.17,1.84,.11,.4,stone)
  if(columns){
    f.gable(x,head+.1,.086,.19,.33,1.93,stone,pi/2)
    for(const k of sides){
      f.beam(x+k*1.01,head+.104,.207,x,head+.481,.207,.119,light)
      f.box(x+k*.733,head+.12,.191,.498,.078,.423,light)
    }
  }else f.box(x,head+.143,.193,2.01,.077,.44,light)
}

function cellar(f,x,south,j){
  const y=groundLevel(f,x,.16)
  if(south){
    // A flush pavement grate at the pedimented doors. The cellar itself
    // is below the terrain mesh, so leave the pedestrian line continuous.
    f.box(x,y+.095,.31,1.07,.036,.56,iron)
    for(let i=-5;i<=5;i++)f.box(x+i*.09,y+.12,.31,.028,.019,.51,{ornament:'#696458'})
  }else{
    f.cut(x,y+.24,1.19,.35)
    f.part('cellar-'+j,{kind:'grille',x,y:y+.24,width:1.19,height:.35})
    f.box(x,y+.24,-.121,1.19,.35,.045,'#292924')
    for(let i=-5;i<=5;i++)f.box(x+i*.098,y+.24,.012,.028,.35,.04,{ornament:iron})
  }
}

function balcony(f,x,w,veranda){
  const z=veranda?1.23:.73,y=4.57,c={ornament:veranda?'#d8d5bf':iron}
  const draw=patch(f,80),tint=new Color(c.ornament)
  const count=Math.round(w/.61),step=w/count
  f.box(x,y-.052,z/2,w,.104,z,veranda?stone:iron)
  for(const k of sides){
    const edge=x+k*w/2
    for(const dy of [.055,.856])f.box(edge,y+dy,z/2,.045,.047,z,c)
    for(let i=0;i<5;i++)f.box(edge,y+.446,z*(i+1)/6,.024,.816,.024,c)
  }
  for(const dy of [.055,.856])f.box(x,y+dy,z,w,.047,.047,c)
  for(let i=0;i<=count;i++){
    const u=x-w/2+i*step
    f.box(u,y+.446,z,.034,.882,.035,c)
    if(i%2===0||i===count){
      f.beam(u,y-.408,0,u,y-.126,z*.77,.062,c)
      f.box(u,y-.129,z/2,.068,.07,z,c)
    }
    if(i===count)continue
    // Opposed C scrolls in each panel, tied through the centre.
    for(const k of sides){
      const loop=r=>Array.from({length:15},(_,j)=>{
        const a=j*pi/7
        return [u+step*(.5+r*Math.cos(a)),y+.45+k*(.184+.397*r*Math.sin(a)),z+.012]
      })
      draw(tint,[loop(.42),loop(.46)])
    }
    f.box(u+step/2,y+.45,z,.025,.76,.026,c)
    f.ball(u+step/2,y+.45,z,.062,.032,.033,c)
  }
  if(!veranda)return
  // Four compound standards stand on the deck, clear of the sash cases.
  for(let j=0;j<4;j++){
    const u=x+(j/3-.5)*(w-.27)
    for(const dx of [-.091,0,.091])f.box(u+dx,6.185,z-.085,.035,3.23,.046,c)
    for(const level of [4.68,5.42,6.92,7.619])f.box(u,level,z-.085,.254,.068,.099,c)
  }
  f.box(x,7.916,z*.54,w+.076,.091,z*1.09,slate,0,0,.126)
  f.box(x,7.771,z+.066,w+.083,.127,.093,c)
  const n=Math.round(w/.265)
  for(let i=0;i<n;i++)f.cyl(x+w*((i+.5)/n-.5),7.715,z+.065,w/(2*n),w/(2*n),.048,c,8,0,pi/2)
}

function attic(model,s,depth,eaves,mansard,end,bays){
  const rise=mansard?2.94:2.58,w=s.w
  // Stop the ridge short only at the street return. Cutting a hip on
  // the party side leaves the stack poised over an open valley.
  const draw=patch(s,1600),cover=new Color(slate),gable=new Color(brick.tint)
  const section=mansard?[[0,0],[.12,.72],[.5,1]]:[[0,0],[.5,1]]
  const slope=(side,k)=>section.map(([inset,lift])=>[
    k*(w/2+(k===end?-1.83*lift:.051)),eaves+rise*lift,-depth*(side===1?inset:1-inset)])
  for(const k of sides){
    const a=slope(k,-1),b=slope(k,1)
    for(let j=1;j<a.length;j++)draw(cover,[[a[j-1],b[j-1]],[a[j],b[j]]])
    draw(k===end?cover:gable,[slope(-1,k),slope(1,k)])
  }
  if(mansard)for(const k of sides){
    const x=k*(w/2-w/(2*bays))
    const f=model.elevation(k<0?'dormer-left':'dormer-right',face(s,x,-.054),
      {width:1.29,base:eaves,top:eaves+1.34,skin:true,wall:material('slate',slate)})
    s.box(x,eaves+.67,-.813,1.29,1.34,1.2,slate)
    f.opening({id:'attic',kind:'sash',x:0,y:eaves+.676,width:1.04,height:1.07,lights:2,rows:2})
    s.box(x,eaves+1.39,-.657,1.44,.106,1.355,slate)
  }
  const x=(end===1?-1:1)*(w/2-.41),y=eaves+rise
  s.box(x,y-.48,-depth/2,.796,2.5,1.68,brick)
  s.box(x,y+.717,-depth/2,.921,.166,1.83,'#8e5c47')
  for(const i of [-1,0,1])s.cyl(x,y+1.058,-depth/2+.49*i,.15,.194,.564,'#ac6847',9)
}

// POX0101219. Against the tall west corner the street name and the
// end of the string stand out from the uninterrupted pale wall. Keep
// the first flight above the neighbouring service roofs on the east.
function gloucester(model,frame,end,depth,eaves){
  const f=model.elevation('gloucester',face(frame,end*frame.w/2,-depth/2,end*pi/2),
    {width:depth,base:-1.06,top:eaves,wall:bath,skin:true})
  const u=-end*(depth/2-1.372)
  f.sign('GLOUCESTER ST.',u,4.633,.028,1.946,.294,'#e2ddcf','#41423b')
  for(const y of [.583,4.291,10.913,11.423])
    f.moulding({y,colour:stone,profile:[[0,-.077],[.107,-.077],[.107,-.022],[.141,-.022],[.141,.036],[0,.071]]})
  if(end===1){
    for(const [x,y] of [[-2.016,5.842],[1.342,4.381],[-2.016,9.124],[1.342,7.613]])
      f.opening({id:'landing-'+y,x,y,kind:'sash',width:1.126,height:1.826,lights:3,rows:4})
    f.door({id:'side',x:2.876,width:1.105,height:2.178,fanlight:'square',fanHeight:.353,paint:'#454438'})
  }
}

export function terrace(s,corners,depths,side){
  const row=(side===1?'n':'s')+(corners[0][0]<80?'w':'e')
  const fronts=[],doors=[]
  for(const [i,depth] of depths.entries()){
    const from=corners[side===1?i:i+1],to=corners[side===1?i+1:i]
    const frame=run(...from,...to),width=frame.w,eaves=11.46,base=-1.06
    const [door,bays,rail,style,mansard]=rows[row][i]
    const end=door==='side'?(row==='nw'?1:-1):0
    const id='beaumont/'+row+'-'+(i+1)
    const model=building(frame,{id,period,source,inferred,width,depth,eaves,base,wall:bath,
      roof:{kind:mansard?'mansard':'hipped',cover:slate,rise:mansard?2.94:2.58}})
    const returnHand=row==='sw'&&i===9?-1:row==='se'&&!i?1:0
    const inset=(end||returnHand)*facingDepth
    frame.box(-inset/2,(eaves+base)/2,-depth/2,width-Math.abs(inset),eaves-base,depth-2*facingDepth,brick)
    frame.block(0,-depth/2,width,depth)
    const f=model.elevation('front',frame,{skin:true})
    const rear=model.elevation('rear',face(frame,-inset/2,-depth,pi),
      {width:width-Math.abs(inset),skin:true,wall:brick})
    fronts.push(f)
    if(returnHand)gloucester(model,frame,returnHand,depth,eaves)
    if(row==='nw'&&!i)westReturn(frame,depth)
    eavesGutter(rear,rear.w,eaves-.029)
    fallPipe(rear,rear.w/2-.16,eaves-.029,groundLevel(rear,rear.w/2-.16,.2))
    if(end){
      const sideFace=beaumontReturn(model,frame,end,depth,eaves)
      if(end===1)fronts.push(sideFace)
      else fronts.unshift(sideFace)
    }
    const spacing=width/bays
    const entry=door==='side'?-1:door==='left'?0:door==='right'?bays-1:1
    // The service wing on the St John return and three mews
    // ranges leave a narrow open court beside each rear door.
    const wings=row==='ne'?[[0,1],[0],[1],[1,2]][i]:[]
    const gardenBay=row==='ne'?(i===3?0:2):Math.max(0,entry)
    for(let j=0;j<bays;j++){
      const x=spacing*(j+.5-bays/2)
      if(j===entry)entrance(f,x,style,style?'#363b40':'#284139')
      else{
        f.opening({kind:'sash',id:'ground-'+j,x,y:2.392,width:1.19,height:2.174,rows:6})
        cellar(f,x,side===-1,j)
      }
      f.opening({kind:'sash',id:'first-'+j,x,y:5.965,width:1.23,height:2.504,rows:6})
      f.opening({kind:'sash',id:'second-'+j,x,y:9.237,width:1.17,height:1.592,rows:4})
      const tight=row==='ne'&&i===2&&j===2
      const u=-x-inset/2
      const service=side>0?j===gardenBay:!(row==='se'&&[0,2].includes(i))&&
        (row==='se'&&[7,10].includes(i)?j===0:j===entry)
      for(const [floor,y] of [2.38,5.95,9.23].entries()){
        if(wings.includes(j)){
          if(!floor||!i&&floor===1)continue
          if(floor===1){
            rear.opening({kind:'sash',id:'landing-'+j,x:u,y:7.598,width:.926,height:1.112,rows:2})
            continue
          }
        }
        if(service&&!floor){
          const doorX=u-(tight?.582:0)
          if(side>0)doors.push(backStep(rear,doorX,tight))
          rear.door({id:'garden',x:doorX,width:1.074,height:2.199,fanlight:'square',fanHeight:.381,
            paint:'#394437',trim:light,sill:groundLevel(rear,doorX,.321)+.188})
          rear.box(doorX,groundLevel(rear,doorX,.321)+.027,.217,tight?1.199:1.451,.254,.551,bath)
          rear.box(doorX,2.952,.111,tight?1.242:1.498,.169,.416,bath)
        }else rear.opening({kind:'sash',id:'room-'+floor+'-'+j,x:u,y,width:.99,height:1.61})
      }
      if(rail==='guards')balcony(f,x,1.526,false)
    }
    if(rail==='rail')balcony(f,0,width-spacing+1.674,false)
    if(rail==='veranda')balcony(f,0,width-.245,true)
    attic(model,frame,depth,eaves,mansard,end,bays)
  }
  if(side>0)northGardens(s,row==='nw',doors)
  beaumontCourses(side===1?fronts:fronts.reverse())
}

export function beaumontNorthEast(s){
  terrace(s,[[85.54,-22.4],[92.27,-23.04],[99.2,-23.6],[106.71,-24.18],[116.52,-25.22]],
    [9.96,9.77,10.51,10.31],1)
}

export function beaumont(s){
  westernGardens(s)
  terrace(s,[[4,-16.9],[10.3,-17],[15.9,-17.15],[21.6,-17.38],[29.8,-17.68],[37.6,-18],[44.2,-18.23],[50.9,-18.52],[57.6,-18.92],[66.35,-19.55],[73.65,-20.16]],
    [10.1,10.3,12.22,13.29,11.8,10.41,11.1,11.03,10.4,9.84],1)
  terrace(s,[[13.8,.9],[21.5,.73],[28.4,.52],[34.6,.38],[40.45,.25],[46.7,.13],[53.1,-.19],[59.7,-.68],[65.8,-1.15],[72.3,-1.73],[79.05,-2.15]],
    [9.85,9.63,9.55,9.69,9.31,9.13,11.11,10.71,11.63,11.7],-1)
}
