import * as T from 'three'
import {placed} from '../core/placement.js'
import {masonry} from '../architecture/materials.js'

// Cockerell's University Galleries and Taylor Institution, 1841–45.
// Historic England 1047111. OS 25-inch north plate and Earth L20 plan
// for the surviving ranges. No 1930s Taylor extension up St Giles.
// 1 m EA surface profile across Beaumont Street gives ridge levels of
// 20–21 m, 16–17 m and 20–21 m. Relief and lost joinery interpreted.
const pale='#e7d4b2',warm='#cdb48c',deep='#987d5d',edge='#f0dfc3',
      grey='#706962',lead='#615e5a',glass='#485556',oak='#41352f'
const sides=[-1,1],pi=Math.PI
export function ashmolean(s){
  const p=s.level(167.66,-57.6),f=placed(p,167.66,-57.6,.239,0)
  const {box,cyl,ball,beam}=f
  function range(x,z,w,d,h,r,turn){
    masonry(f,x,(h-.85)/2,z,w,h+.85,d,warm,0,'ashlar')
    f.block(x,z,w,d)
    for(const [y,H,lip,c] of [[1.86,.41,.25,pale],[h-1.03,.32,.27,pale],[h-.29,.39,.51,deep],[h,.24,.68,edge]])
      box(x,y,z,w+lip*2,H,d+lip*2,c)
    if(turn)return pavilionRoof(placed(f,x,z,0,0),x>0)
    f.gable(x,h,z,w,r,d,pale)
    for(const k of sides)box(x,h+r/2,z+k*d/4,w+.41,.18,Math.hypot(d/2,r)+.41,lead,0,0,k*Math.atan2(2*r,d))
    box(x,h+r,z,w+.32,.24,.28,grey)
  }
  range(0,-5.25,48.1,10.5,14.58,2.22,false)
  ridgeLights(f,-14.5,-5.25,17,16.8,.423)
  ridgeLights(f,14.5,-5.25,17,16.8,.423)
  northGalleries(f)
  function wreath(g,x,y,v,r){
    g.cyl(x,y,v,r,r,.14,deep,24,0,pi/2)
    g.cyl(x,y,v+.086,r*.75,r*.75,.09,warm,16,0,pi/2)
    for(let j=0;j<14;j++){
      const a=j*pi/7
      g.box(x+.85*r*Math.sin(a),y+.85*r*Math.cos(a),v+.103,r*.47,r*.26,.17,pale,0,-a+.35)
    }
    g.box(x,y-r*.91,v+.17,r*.47,.19,.19,edge)
  }
  function opening(g,x,y,w,h,v,blind=false){
    g.box(x,y,v,w+.65,h+.68,.28,pale)
    g.box(x,y,v+.154,w+.18,h+.19,.087,deep)
    g.box(x,y,v+.216,w,h,.064,blind?warm:glass)
    g.box(x,y-h/2-.18,v+.23,w+.92,.25,.54,edge)
    g.box(x,y+h/2+.26,v+.19,w+.87,.26,.51,pale)
    if(!blind){
      for(const k of sides)g.box(x+k*w/6,y,v+.26,.072,h,.083,pale)
      for(let j=1;j<Math.ceil(h);j++)g.box(x,y-h/2+j*h/Math.ceil(h),v+.26,w,.056,.071,pale)
    }
  }
  // Blank panels east of the entrance match the glazed western bays.
  for(const k of sides){
    for(let i=0;i<4;i++){
      const x=k*(8.68+4.22*i)
      opening(f,x,6.47,2.54,1.64,.09,k>0)
      wreath(f,x,9.79,.24,.83)
      box(x,11.87,.17,4.22,.21,.46,pale)
      box(x,8.13,.17,4.22,.29,.53,pale)
    }
    for(let i=0;i<5;i++){
      const x=k*(6.57+4.22*i)
      box(x,7.04,.31,.96,9.87,.74,pale)
      for(const y of [2.29,11.92])box(x,y,.38,1.24,.39,.93,edge)
    }
  }
  for(let i=-51;i<=51;i++)box(i*.46,13.83,.42,.225,.31,.48,pale)
  // A raised terrace with an open centre stair and stone balustrades.
  // Grass panels divided by the central approach. The paths follow the
  // OS plate. Landow (Victorian Web, Oxford 33, 1977) shows the paving
  // and lawns, but their finish and edging in 1897 are uncertain.
  box(0,.23,9.77,47.9,2.24,19.54,'#ad987b')
  for(const k of sides){
    box(k*11.85,1.44,13.94,16.8,.05,10.12,'#7e874f')
    for(const j of sides){
      box(k*11.85+j*8.4,1.457,13.94,.14,.08,10.2,warm)
      box(k*11.85,1.457,13.94+j*5.06,16.8,.08,.14,warm)
    }
    for(let i=0;i<14;i++)box(k*(2.5+i*1.48),1.43,6.17,.019,.021,4.95,'#baa17d')
  }
  for(let i=0;i<12;i++)box(0,1.43,7.65+i*.98,6.7,.021,.019,'#baa17d')
  box(0,1.35,9.77,47.97,.14,19.54,pale)
  f.block(0,9.77,47.9,19.54)
  for(let j=0;j<8;j++){
    const y=1.42-j*.17
    box(0,(y-.62)/2,19.72+.34*j,9.73,y+.62,.36,pale)
  }
  for(const k of sides){
    for(const y of [1.49,2.51])box(k*14.47,y,19.29,18.89,.22,.73,pale)
    for(let j=0;j<32;j++){
      const x=k*(5.2+j*.59)
      cyl(x,1.86,19.29,.194,.122,.63,pale)
      cyl(x,2.29,19.29,.167,.098,.29,pale)
    }
    for(const x of [5.22,14.62,23.36]){
      box(k*x,2,19.29,1.39,1.33,.98,warm)
      box(k*x,2.71,19.29,1.58,.17,1.16,pale)
    }
  }
  // The portico's fluted Ionic order, including the two inner returns.
  function ionic(g,x,z){
    const {box,cyl,beam}=g
    box(x,2.23,z,1.54,1.64,1.54,pale)
    for(const [y,r,h] of [[3.08,.81,.23],[3.29,.71,.19],[12.19,.64,.24]])
      cyl(x,y,z,r,r,h,edge,24)
    cyl(x,7.78,z,.47,.615,8.86,pale,24)
    for(let j=0;j<24;j++){
      const a=j*pi/12,u=Math.sin(a),v=Math.cos(a)
      beam(x+.61*u,3.35,z+.61*v,x+.47*u,12.2,z+.47*v,.045,edge)
    }
    box(x,12.6,z,1.53,.22,1.43,edge)
    for(const k of sides){
      cyl(x+k*.55,12.34,z,.265,.265,1.28,pale,16,0,pi/2)
      for(const [r,v,c] of [[.174,.65,deep],[.115,.68,edge],[.057,.715,deep]])
        cyl(x+k*.55,12.34,z+v,r,r,.049,c,14,0,pi/2)
    }
  }
  for(const k of sides){
    ionic(f,k*5.05,.99)
    ionic(f,k*5.05,4.49)
    ionic(f,k*1.84,4.49)
    wreath(f,k*3.86,9.83,.22,.79)
    box(k*3.81,5.07,.08,1.96,3.99,.24,deep)
    cyl(k*3.81,7.03,.09,.98,.98,.23,deep,24,0,pi/2)
  }
  box(0,5.16,.16,3.84,7.54,.44,pale)
  box(0,4.82,.46,3.15,6.81,.28,oak)
  box(0,7.86,.64,2.99,.68,.13,glass)
  for(const k of sides)for(let j=0;j<3;j++){
    box(k*.754,2.49+j*1.96,.63,1.29,1.68,.15,deep)
    box(k*.754,2.49+j*1.96,.73,1.14,1.53,.11,oak)
  }
  box(0,8.86,.42,4.63,.38,.91,edge)
  for(const [y,w,h,d,c] of [[12.86,12.13,.47,5.52,pale],[13.44,12.18,.71,5.59,warm],[13.99,12.89,.38,5.99,pale],[14.34,13.47,.27,6.32,edge]])
    box(0,y,d/2,w,h,d,c)
  for(let j=-21;j<=21;j++)box(j*.297,13.81,5.83,.131,.24,.39,edge)
  f.gable(0,14.43,2.97,6.05,2.51,13.53,warm,pi/2)
  for(const k of sides){
    box(k*3.37,15.68,3.18,7.43,.29,6.48,pale,0,-k*.356)
    box(k*3.37,15.91,3.18,7.54,.17,6.59,grey,0,-k*.356)
    // Nicholl's torchbearers, university arms and foliage. Gunnis,
    // Biographical Dictionary of Sculptors in Britain, Nicholl no.35.
    // Profiles from Ashmolean, Ancient Greece around the Museum, p.1.
    const x=k*1.24
    ball(x,15.33,6.09,.22,.35,.16,pale)
    ball(x,15.79,6.12,.16,.19,.15,edge)
    beam(x,15.59,6.09,k*1.64,15.31,6.16,.128,pale)
    beam(x,15.57,6.12,k*.78,15.43,6.21,.14,edge)
    beam(x,15.11,6.08,k*.98,14.63,6.13,.16,pale)
    beam(x,15.11,6.07,k*1.57,14.67,6.14,.17,pale)
    beam(k*1.54,15.06,6.12,k*1.86,15.68,6.08,.081,edge)
    ball(k*1.88,15.75,6.07,.09,.18,.085,pale)
    for(let j=0;j<3;j++){
      const a=2.46+1.18*j,r=.49-.13*j,y=14.66+r
      for(let t=0;t<12;t++){
        const angle=t*.62,rad=r*(1-t*.051)
        const u=a+rad*Math.cos(angle),v=y+rad*Math.sin(angle)
        box(k*u,v,6.11,r*.51,rad*.88,.16,pale,0,k*angle)
      }
      ball(k*(a+.49),y-r*.68,6.08,r*.83,r*.41,.123,edge)
    }
    cyl(k*6.04,15.31,6,.28,.13,.52,pale)
    cyl(k*6.04,15.63,6,.29,.32,.14,edge)
    ball(k*6.04,15.79,6,.18,.147,.19,pale)
  }
  wreath(f,0,15.39,6.04,.84)
  ball(0,15.39,6.19,.57,.57,.18,pale)
  for(const k of sides)box(k*.16,15.39,6.38,.288,.32,.093,edge,0,k*.1)
  for(const [x,y] of [[-.21,15.72],[.21,15.72],[0,15.05]])
    cyl(x,y,6.35,.102,.068,.12,edge,7)
  // Seated Apollo above the apex with raised right hand.
  box(0,17.13,5.72,1.29,.32,1.02,grey)
  box(.14,17.68,5.65,.84,.91,.73,pale)
  for(const k of sides){
    beam(.16*k,18.18,5.77,.24*k,18.06,6.23,.31,pale)
    beam(.24*k,18.07,6.23,.19*k,17.33,6.31,.26,pale)
    ball(.19*k,17.34,6.4,.14,.082,.21,pale)
  }
  ball(0,18.53,5.78,.361,.512,.28,pale)
  ball(0,19.19,5.79,.218,.275,.219,edge)
  ball(.05,19.31,5.7,.232,.209,.227,pale)
  beam(-.31,18.82,5.78,-.72,18.99,5.78,.18,pale)
  beam(-.72,18.99,5.78,-.69,19.45,5.78,.138,pale)
  ball(-.69,19.51,5.78,.093,.142,.095,pale)
  beam(.33,18.79,5.78,.48,18.22,5.94,.17,pale)
  beam(.48,18.22,5.94,.27,18.11,6.26,.14,pale)
  // Street pavilions and the two inward-facing elevations.
  for(const k of sides){
    const x=31.57*k
    range(x,3.6,15.28,31.8,18.04,2.82,true)
    pavilionFace(placed(f,x,19.5,0,0),3)
    // The through axis intersects the long sides just south of
    // the central range. Only the five southern bays face the court.
    pavilionFace(placed(f,k*23.93,5.88,-k*pi/2,0),5,'court',k)
    pavilionFace(placed(f,k*39.21,3.6,k*pi/2,0),7,k>0?'giles':'west')
    pavilionFace(placed(f,x,-12.3,pi,0),3)
  }
  // Oxford History, 75–78 St Giles, c.1900 postcard and 2011 east
  // elevation. The detached order carries Nicholl's four languages on
  // St Giles and urns inside the court. Gardner's Oxford Directory
  // (1852) and Oxford Inscriptions, Taylorian Building, for the plinths.
  function pavilionFace(g,n,face,side=0){
    const {box,cyl}=g
    const spacing=n===3?4.65:n===5?3.89:4.32
    const width=n*spacing,entrance=face==='giles'||face==='court'
    for(let i=0;i<n;i++){
      const j=i-(n-1)/2+side,x=j*spacing
      const blind=face==='west'
      if(entrance&&!j){
        box(x,4.38,.086,3.59,5.47,.33,pale)
        box(x,4.3,.29,3.09,5.27,.11,oak)
        box(x,4.3,.37,2.75,5.09,.1,'#281e18')
        box(x,6.29,.45,2.98,.91,.09,glass)
        box(x,5.79,.49,3.46,.19,.32,edge)
        box(x,5.57,.49,3.11,.18,.29,deep)
        for(const k of sides){
          box(x+k*1.57,3.55,.57,.24,4.21,.43,pale)
          box(x+k*.67,3.55,.451,1.22,3.56,.07,'#463122')
          for(const y of [2.57,4.39])box(x+k*.67,y,.511,1.06,1.57,.082,'#30241f')
          for(let t=0;t<4;t++)g.ball(x+k*(.62+.21*t),7.23+.12*Math.sin(t),.54,.17,.17,.12,pale)
        }
        wreath(g,x,7.23,.45,.45)
        if(face==='giles'){
          box(0,.76,1.05,3.25,1.86,1.9,warm)
          for(let t=0;t<10;t++){
            const y=1.69-t*.184
            box(0,(y-.55)/2,2.13+t*.246,3.13,y+.55,.265,pale)
          }
        }
      }else opening(g,x,4.42,1.75,3.58,.09,blind)
      opening(g,x,9.81,1.99,3.59,.09,blind)
      if(Math.abs(j)<=(n===3?0:1)){
        // The attic lights are half-rounds, divided at the centre.
        cyl(x,13.57,.14,1.52,1.52,.21,deep,32,0,pi/2)
        cyl(x,13.57,.28,1.31,1.31,.13,glass,32,0,pi/2)
        box(x,12.83,.38,3.45,1.54,.13,warm)
        box(x,14.21,.39,.09,1.34,.13,pale)
        for(let t=0;t<15;t++){
          const a=(t+.5)*pi/15
          box(x+1.67*Math.cos(a),13.57+1.67*Math.sin(a),.32,.32,.37,.39,pale,0,a)
        }
      }else{
        if(n===7)box(x,14.41,.12,spacing,1.86,.19,deep)
        wreath(g,x,14.41,.25,.84)
        for(const side of sides)for(let t=0;t<4;t++)
          g.ball(x+side*(.92+t*.29),14.35+.18*Math.cos(t*1.28),.32,.21,.34,.11,pale)
      }
    }
    for(let j=0;j<=n;j++){
      const i=j-n/2+side,x=i*spacing
      if(entrance&&Math.abs(i)<2){
        ionic(g,x,1.12)
        for(const [y,w,h,c] of [[1.03,1.92,2.3,warm],[2.14,2.09,.25,edge],
          [13.27,1.66,1.1,warm],[13.9,1.96,.24,edge],[14.16,1.65,.28,pale]])
          box(x,y,1.12,w,h,w,c)
        if(face==='giles')language(g,x,i+1.5)
        else{
          cyl(x,14.59,1.12,.43,.18,.61,pale)
          cyl(x,15.01,1.12,.31,.48,.26,edge)
          cyl(x,15.23,1.12,.45,.29,.18,pale)
        }
      }else{
        box(x,7,.22,.99,9.92,.51,pale)
        for(const y of [2.26,11.91])box(x,y,.31,1.21,.32,.68,edge)
      }
    }
    if(n===3){
      for(const side of sides)ionic(g,side*2.325,.62)
      g.gable(0,6.7,.47,.34,.79,3.91,pale,pi/2)
      for(const side of sides)box(side,7.15,.65,2.24,.13,.45,pale,0,-side*.38)
    }
    for(const y of [6.88,12.2,13.38,16.47])box(side*spacing,y,.26,width+.68,.28,.66,pale)
    for(let t=0;t<width/.74;t++)box(side*spacing+(t+.5)*.74-width/2,17.05,.39,.29,.51,.63,pale)
    if(face==='giles')for(const side of sides){
      box(side*8.79,.76,.74,13.94,2.55,1.49,warm)
      for(const y of [.56,2.08])box(side*8.79,y,.8,14,.21,1.75,pale)
      for(let i=0;i<6;i++)cyl(side*(2.99+i*.41),2.53,1.4,.112,.176,.78,pale)
      box(side*4.12,2.98,1.35,2.93,.19,.58,pale)
    }
  }
}

// Stylised drapery, poses and tablets. The inscriptions give a selection
// of the writers on each base, with lettering and layout interpreted.
function language(g,x,i){
  const t=placed(g,x,1.12,0,14.27),{box,cyl,ball,beam}=t
  const k=i%2?1:-1
  box(0,.25,0,1.42,.54,1.31,warm)
  t.sign(['DANTE  •  TASSO','MOLIÈRE  •  MONTESQUIEU','GOETHE  •  SCHILLER','CERVANTES  •  MARIANA'][i],0,.26,.66,1.29,.33,warm,deep)
  cyl(0,1.17,0,.29,.53,1.48,pale)
  for(let j=-3;j<=3;j++){
    const a=j*.46
    beam(.49*Math.sin(a),.53,.49*Math.cos(a),.27*Math.sin(a)+.05*k,1.78,.26*Math.cos(a),.088,edge)
  }
  ball(.05*k,2.03,0,.39,.52,.27,pale)
  ball(.05*k,2.67,.03,.209,.28,.21,edge)
  ball(.05*k,2.74,-.04,.241,.26,.2,pale)
  beam(-k*.24,2.29,0,-k*.49,1.87,.14,.19,pale)
  beam(-k*.49,1.87,.14,-k*.27,1.74,.32,.16,pale)
  box(-k*.24,1.94,.31,.32,.54,.14,edge,0,k*.34)
  beam(k*.33,2.31,0,k*.56,1.98,.12,.19,pale)
  beam(k*.56,1.98,.12,k*.38,1.64+i*.25,.31,.16,pale)
}

// Hips and tall paired transverse stacks on the Taylorian from the
// c.1900 postcard. Spacing of the roof lights inferred from Earth.
function pavilionRoof(g,taylor){
  const {box,beam}=g
  const a=8.04,b=16.3,h=18.18,r=20.86
  const p=[-a,h,b],q=[a,h,b],u=[a,h,-b],v=[-a,h,-b]
  const l=[0,r,10],m=[0,r,-10]
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([p,q,l,q,u,m,q,m,l,u,v,m,v,p,l,v,l,m].flat(),3))
  geometry.computeVertexNormals()
  const roof=new T.Mesh(geometry,new T.MeshLambertMaterial({color:lead,side:T.DoubleSide}))
  roof.castShadow=roof.receiveShadow=true
  g.add(roof)
  for(const [A,B] of [[p,l],[q,l],[u,m],[v,m],[l,m]])beam(...A,...B,.17,grey)
  for(const k of sides){
    for(let j=-9;j<=9;j++)beam(0,r,j,k*a,h,j,.055,'#958d83')
    if(taylor){
      box(0,20.36,k*6.81,7.25,3.99,1.12,warm)
      for(const x of sides)box(x*3.56,20.36,k*6.81,.74,4.03,1.43,pale)
      for(const y of [21.77,22.37])box(0,y,k*6.81,8.02,.21,1.59,pale)
      for(let j=-4;j<=4;j++)box(j*.79,22.49,k*6.81,.58,.06,.72,oak)
    }
  }
  if(!taylor)ridgeLights(placed(g,0,0,pi/2,0),0,0,18,r,.333)
}

function ridgeLights(g,x,z,length,y,pitch){
  const half=2.46,n=Math.ceil(length/.93)
  for(const k of sides){
    const a=k*Math.atan(pitch),d=half*Math.hypot(1,pitch)
    const h=y+.23-half*pitch/2
    g.box(x,h,z+k*half/2,length,.13,d,'#698185',0,0,a)
    for(let i=0;i<=n;i++)g.box(x+(i/n-.5)*length,h+.07,z+k*half/2,.074,.14,d+.15,lead,0,0,a)
    g.box(x,y+.26-half*pitch,z+k*half,length+.17,.29,.21,grey)
  }
  g.box(x,y+.37,z,length+.2,.18,.23,grey)
}

// H. Wilkinson Moore's 1892–95 extension, before the Slade studio
// replacement (1900) and Egyptian Gallery (1908). Ashmolean Summary
// Guide, Department of Antiquities, 1931, front plans and p.14, describes
// two plain storeys with three upper galleries. Worlledge Associates,
// Pusey Lane (Dec 2022) pp.11–13: 1898 OS footprint and north gables
// with paired roof lights on EPW022533 (1928) and EAW003128 (1946).
// POX 450677 (1961) for the ridge spacing only. Omit the post-1928
// flat-roofed block. The earlier studio, brick colour, lights and height
// are interpreted from the later evidence.
function northGalleries(f){
  const brick='#a56d57',trim='#d8c39e',slate='#605d5c'
  function range(x0,x1,z0,z1,h,r,lit){
    const x=(x0+x1)/2,z=(z0+z1)/2,d=z1-z0,w=x1-x0
    f.block(x,z,w,d)
    masonry(f,x,h/2-.51,z,w,h+1.02,d,brick,0,'brick')
    for(const y of [.7,h*.48,h-.25])f.box(x,y,z,w+.29,.28,d+.29,trim)
    const g=placed(f,x,z,pi/2,0)
    for(const k of sides){
      g.gable(k*(d/2-.12),h,0,.24,r,w,brick)
      g.box(0,h+r/2,k*w/4,d+.41,.16,Math.hypot(w/2,r)+.36,slate,0,0,k*Math.atan2(2*r,w))
      g.box(0,h,k*w/2,d+.34,.18,.26,grey)
    }
    g.box(0,h+r,0,d+.45,.23,.29,deep)
    if(lit)for(const k of sides){
      const pitch=2*r/w,slope=k*Math.atan(pitch)
      const depth=w*.244*Math.hypot(1,pitch)
      const z=k*w*.227,y=h+r*.546+.18
      g.box(0,y,z,d*.57,.16,depth,'#778685',0,0,slope)
      for(let i=-6;i<=6;i++)
        g.box(i*d*.0475,y+.087,z,.068,.12,depth+.08,lead,0,0,slope)
      for(const j of sides)g.box(0,y+.08-j*r*.244,z+k*j*w*.122,d*.57,.16,.12,lead)
    }
  }
  function windows(x,z,yaw,w,n,h,door=-1,arched=false){
    const g=placed(f,x,z,yaw,0),{box}=g
    for(let j=0;j<n;j++){
      const a=((j+.5)/n-.5)*w
      for(const y of [.267*h,.72*h]){
        if(j===door&&y<h/2){
          box(a,1.62,.09,2.27,3.68,.22,oak)
          for(const k of sides)box(a+.53*k,1.82,.22,.92,2.98,.08,'#584332')
          box(a,3.56,.14,2.63,.25,.48,trim)
          continue
        }
        const height=.265*h
        box(a,y,.07,1.82,height+.25,.18,deep)
        box(a,y,.17,1.59,height,.11,glass)
        box(a,y-height/2-.09,.14,2.12,.21,.43,trim)
        if(arched&&y>h/2){
          const spring=y+height/2
          g.cyl(a,spring,.14,.9,.9,.15,deep,18,0,pi/2)
          g.cyl(a,spring,.19,.798,.798,.087,glass,18,0,pi/2)
          box(a,spring,.25,1.61,.079,.052,trim)
          for(const k of sides)box(a+k*.27,spring+.37,.25,.059,.74,.07,trim)
        }else box(a,y+height/2+.17,.12,2.03,.29,.32,trim)
        for(const k of sides)box(a+k*.27,y,.25,.052,height,.07,trim)
        for(let t=-2;t<=2;t++)box(a,y+t*height/6,.25,1.61,t===0?.09:.049,.07,trim)
      }
    }
  }
  // Five pitches across the northern block. The east end projects
  // south towards the original entrance, leaving a lower roof between.
  const gables=[
    [-39.21,-33.11,-39.79,-19.21,2,1.95],
    [-33.11,-25.49,-40.94,-19.21,3,2.36],
    [-25.49,-16.58,-42.59,-19.21,2,2.64],
    [-16.58,-7.39,-42.59,-19.21,3,2.66],
    [-7.39,7.22,-42.59,-10.5,4,3.18]
  ]
  for(const [west,east,north,south,bays,rise] of gables){
    range(west,east,north,south,12.14,rise,true)
    const centre=(west+east)/2
    windows(centre,north,pi,east-west,bays,12.14,-1,true)
    f.cyl(centre,12.73,north-.08,.43,.43,.18,trim,16,0,pi/2)
    f.cyl(centre,12.73,north-.17,.31,.31,.08,glass,16,0,pi/2)
  }
  // Lower gallery and lecture-room roofs against Cockerell's north side.
  range(-39.21,-23.93,-19.21,-12.3,8.91,1.94,false)
  range(-23.93,-7.39,-19.21,-10.5,8.91,1.95,false)
  windows(7.22,-26.55,pi/2,32.09,8,12.14,2)
  windows(-39.21,-23.19,-pi/2,7.97,2,12.14)
  windows(-39.21,-15.76,-pi/2,6.91,2,8.91,0)
  for(const x of [-33.11,-7.39]){
    f.box(x,12.95,-23.15,1.41,5.91,1.05,brick)
    f.box(x,15.81,-23.15,1.67,.28,1.34,trim)
    for(const k of sides)f.cyl(x+k*.38,16.28,-23.15,.16,.21,.82,deep)
  }
  range(-52.27,-39.21,-39.79,-27.18,8.17,2.68,true)
  windows(-45.74,-39.79,pi,13.06,4,8.17)
  windows(-52.27,-33.48,-pi/2,12.61,3,8.17,1)
  windows(-45.74,-27.18,0,13.06,4,8.17)
  masonry(f,-52.11,.57,-18.92,.32,2.92,16.51,brick,0,'brick')
  f.box(-52.11,2.09,-18.92,.46,.18,16.51,trim)
  f.block(-52.11,-18.92,.32,16.51)
}
