import * as T from 'three'

// Francis Frith 45181, Oxford High Street (1905), hansoms at Queen's.
// National Trust Carriage Museum, Arlington Court guide pp. 6–8, Turrill
// single brougham and early 1900s Chevening Victoria. The latter two are
// private types. Their availability for hire, trim and dimensions are
// illustrative. +X faces the horse, +Z is the coachman's right.
const sides=[-1,1],iron='#202125',leather='#30251f',gold='#d8a651',oak='#956138'
const satin='#923538',wine='#5b1f24',trim='#b77f39'

// One material code per original surface, before lights or coat colours
// are applied. Share the pedestrian slots for hair, leather and brass.
const finishes=new Map([
  [gold,25],[trim,25],['#c49042',25],['#cc9e53',25],
  [iron,32],['#242824',32],['#292a26',32],
  [leather,24],['#493127',24],['#39251d',24],['#39271d',24],['#44332d',24],
  ['#664432',24],['#773a39',24],[satin,31],
  [oak,37],['#84552e',37],['#8a572e',37],['#8b623d',37],
  [wine,30],['#223830',30],['#1c3046',30],['#ac492a',30],['#294539',30]
])
export function finish(tint,horse){
  if(tint===horse?.mane)return 2
  if(tint===horse?.coat||tint===horse?.shade)return 33
  return finishes.get(tint)??0
}

const oval=new T.SphereGeometry(1,10,7),block=new T.BoxGeometry()
export function coachParts(build){
  const pieces=[],surfaces=new Map()
  let joint=0
  const axis=new T.Vector3(0,1,0),q=new T.Quaternion()
  function shape(type,x,y,z,w,h,d,tint){
    const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d))
    surface(type.clone().applyMatrix4(matrix),tint)
    q.identity()
  }
  // Join curved coachwork by moving part. Each wheel pair or body uses
  // one instanced draw regardless of the number of trim pieces or colours.
  function surface(geometry,tint){
    if(!surfaces.has(joint))surfaces.set(joint,{vertices:[],normals:[],indices:[],colours:[],binding:[]})
    const {vertices,normals,indices,colours,binding}=surfaces.get(joint)
    const start=vertices.length/3,{position,normal,color}=geometry.attributes
    const slot=geometry.userData.finish??finish(tint),c=new T.Color(tint)
    for(let i=0;i<position.count;i++){
      vertices.push(position.getX(i),position.getY(i),position.getZ(i))
      binding.push(0,0,0,slot)
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i))
      colours.push(c.r*(color?.getX(i)??1),c.g*(color?.getY(i)??1),c.b*(color?.getZ(i)??1))
    }
    const index=geometry.index
    for(let i=0;i<(index?.count??position.count);i++)indices.push(start+(index?index.getX(i):i))
  }
  build({
    surface,
    box(x,y,z,w,h,d,tint,ry=0,rz=0,rx=0){
      q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
      shape(block,x,y,z,w,h,d,tint)
    },
    ball:(...args)=>shape(oval,...args),
    cyl(x,y,z,r,R,h,tint,n=12,rz=0,rx=0){
      q.setFromEuler(new T.Euler(rx,0,rz))
      surface(new T.CylinderGeometry(r,R,h,n).applyQuaternion(q).translate(x,y,z),tint)
      q.identity()
    },
    beam(x,y,z,u,v,w,size,tint){
      const dir=new T.Vector3(u-x,v-y,w-z),l=dir.length()
      q.setFromUnitVectors(axis,dir.normalize())
      shape(block,(x+u)/2,(y+v)/2,(z+w)/2,size,l,size,tint)
    }
  },i=>joint=i)
  for(const [joint,{vertices,normals,indices,colours,binding}] of surfaces){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    geometry.setAttribute('binding',new T.Uint8BufferAttribute(binding,4))
    geometry.setIndex(indices)
    pieces.push({geometry,joint})
  }
  return pieces
}

// Revolve an axial section about local Z. The tyre and painted felloe
// share a bearing surface but have different widths and edge bevels.
function rim(s,x,y,z,inner,outer,w,c){
  const section=[[inner,-w],[outer-.004,-w],[outer,.004-w],[outer,w-.004],
    [outer-.004,w],[inner,w],[inner,-w]].map(([a,b])=>new T.Vector2(a,b))
  const ring=new T.LatheGeometry(section,outer<.2?20:64)
  s.surface(ring.rotateX(Math.PI/2).translate(x,y,z),c)
}

export function axle(s,joint,x,r,paint){
  s.box(x,r,0,.17,.16,1.92,iron)
  joint(x===0?1:11)
  wheelPair(s,x,r,paint,.85,x===0?16:12)
  joint(0)
}

// Dished spokes draw the narrow felloe back towards the hub. The iron
// tyre runs uninterrupted over the mitred ends of each wooden segment.
export function wheelPair(s,x,r,paint,offset,count){
  for(const d of sides){
    const z=d*offset
    rim(s,x,r,z,r-.023,r,.041,iron)
    rim(s,x,r,z,r-.077,r-.023,.037,paint)
    rim(s,x,r,z+d*.037,r-.052,r-.042,.005,trim)
    for(let i=0;i<count;i++){
      const angle=i*2*Math.PI/count
      const spoke=new T.LatheGeometry([[.025,.063],[.033,.096],[.029,.126],[.025,.159],
        [.017,r-.135],[.021,r-.078],[.019,r-.068]].map(([a,b])=>new T.Vector2(a,b)),10)
      spoke.scale(1,1,.68).rotateX(-d*.052).translate(0,0,d*.052*(r-.072)).rotateZ(angle)
      s.surface(spoke.translate(x,r,z),paint)
      const u=Math.sin(angle),v=Math.cos(angle)
      s.ball(x-u*(r-.046),r+v*(r-.046),z+d*.041,.009,.009,.004,iron)
      if(i%2===0){
        const a=angle+Math.PI/count,U=Math.sin(a),V=Math.cos(a)
        s.beam(x-U*(r-.074),r+V*(r-.074),z+d*.037,
          x-U*(r-.024),r+V*(r-.024),z+d*.037,.003,iron)
      }
    }
    const hub=new T.LatheGeometry([[0,-.129],[.091,-.129],[.127,-.03],[.116,.059],
      [.089,.088],[.075,.147],[0,.147]].map(([u,v])=>new T.Vector2(u,v)),16)
    s.surface(hub.rotateX(d*Math.PI/2).translate(x,r,z),paint)
    rim(s,x,r,z+d*.049,.108,.123,.017,iron)
    rim(s,x,r,z+d*.128,.071,.084,.009,trim)
    s.cyl(x,r,z+d*.148,.071,.071,.036,paint===oak?iron:gold,12,0,Math.PI/2)
    rim(s,x,r,z+d*.166,.041,.059,.004,trim)
    s.ball(x,r,z+d*.167,.042,.042,.018,iron)
  }
}

// Cambered panels are subdivided across the bend before the normals are
// calculated. Keep the roof lining visible from the passenger's seat.
function panel(s,x,y,z,w,h,d,c,bend){
  const geo=new T.BoxGeometry(w,h,d,w>.3?10:1,h>.3?6:1,d>.3?12:1)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++)p.setXYZ(i,...bend(p.getX(i),p.getY(i),p.getZ(i)))
  geo.computeVertexNormals()
  s.surface(geo.translate(x,y,z),c)
}
function moulding(s,c,r,points){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  s.surface(new T.TubeGeometry(curve,points.length*3,r,6),c)
}

// A continuous cover stitched into longitudinal flutes. Let the seams
// die into the welt at each end, keeping the driver's seat datum.
function squab(s,x,y,depth,width,thickness,colour,flutes){
  const cover=new T.PlaneGeometry(depth,width,14,flutes*8).rotateX(-Math.PI/2)
  const p=cover.attributes.position,tones=[]
  const roll=(u,v)=>Math.min(1,Math.sqrt(Math.min((1-u*u)*2.6,(1-v*v)*4.8)))
  for(let i=0;i<p.count;i++){
    const u=T.MathUtils.clamp(2*p.getX(i)/depth,-1,1),v=T.MathUtils.clamp(2*p.getZ(i)/width,-1,1)
    const ridge=Math.abs(Math.cos(flutes*v*Math.PI/2))**.53
    const loft=roll(u,v)*(.43+.57*ridge),shade=.6+.4*loft
    p.setY(i,loft*.041)
    tones.push(shade,shade,shade)
  }
  cover.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  cover.computeVertexNormals()
  s.surface(cover.translate(x,y-.041,0),colour)
  s.box(x,y-(thickness+.041)/2,0,depth,thickness-.041,width,colour)
  for(const d of sides){
    const a=x+d*depth/2,z=d*width/2
    moulding(s,colour,.009,[[a,y-.043,-width/2],[a,y-.043,0],[a,y-.043,width/2]])
    moulding(s,colour,.009,[[x-depth/2,y-.043,z],[x,y-.043,z],[x+depth/2,y-.043,z]])
  }
}

function seat(s,colour){
  const {box,ball}=s
  box(-.194,.955,0,.492,.29,1.16,leather)
  squab(s,-.184,1.203,.497,1.158,.1295,colour,9)
  box(-.436,1.355,0,.124,.663,1.153,colour,0,.15)
  // Draw the back down to the buttons. The centre of each padded panel
  // rises while a pinched diagonal crease runs to its four neighbours.
  const cushion=new T.PlaneGeometry(1.11,.479,80,36)
  const p=cushion.attributes.position,tones=[]
  for(let i=0;i<p.count;i++){
    const z=-p.getX(i),h=p.getY(i),a=z*Math.PI/.121,b=h*Math.PI/.115
    const tuft=Math.cos(a)*Math.cos(b),pin=Math.max(0,tuft)**8
    const fold=Math.abs(Math.sin(a+b)*Math.sin(a-b))
    const loft=.023*(1-tuft)+.018*Math.sqrt(fold)-.015*pin
    p.setXYZ(i,-.343-.15*h+loft,1.435+h,z)
    const tone=.68+loft*6.4-.23*pin
    tones.push(tone,tone,tone)
  }
  cushion.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  cushion.computeVertexNormals()
  s.surface(cushion,colour)
  for(let j=-4;j<=4;j++){
    for(let k=-1;k<=1;k++)if(!((j+k)&1))
      ball(-.351-.01725*k,1.435+.115*k,j*.121,.011,.012,.012,colour)
  }
  moulding(s,colour,.021,[-.55,-.28,0,.28,.55].map(z=>[-.376,1.67,z]))
  for(const d of sides){
    moulding(s,colour,.019,[[-.3,1.205,.546*d],[-.34,1.44,.546*d],[-.376,1.664,.546*d]])
    box(-.146,1.353,d*.555,.51,.11,.087,colour)
    box(.043,1.224,d*.555,.054,.26,.072,oak)
    ball(.081,1.341,d*.552,.029,.041,.041,gold)
  }
}

function lamps(s,x,h){
  for(const d of sides){
    const z=d*.729
    s.beam(x,h-.159,d*.586,x,h-.13,z,.035,iron)
    s.cyl(x,h-.095,z,.038,.038,.143,gold)
    s.box(x,h,z,.121,.168,.126,iron)
    s.box(x+.064,h,z,.015,.122,.102,'#ffe4a2')
    s.box(x,h,z+d*.064,.095,.117,.014,'#e7bb75')
    s.box(x,h+.086,z,.156,.021,.16,gold)
    s.cyl(x,h+.121,z,.048,.048,.062,iron)
    s.ball(x,h+.164,z,.019,.023,.019,gold)
  }
}

// Enclosed compartment, open window apertures and bowed roof. The hansom
// has front half doors and the driver sits high behind the passengers.
function covered(s,body,hansom){
  const {box,beam,ball}=s
  const h=hansom?2.258:2.29
  const bow=(x,y,z)=>[x-.17*(.4-z*z),y,z]
  panel(s,-.499,1.54,0,.076,1.46,1.266,body,bow)
  panel(s,-.454,1.953,0,.035,.519,1.123,hansom?'#44392f':'#704835',bow)
  const crown=(x,y,z)=>[x*(1-1.3*Math.max(0,Math.abs(z)-.56)**2),y-.132*z*z-.052*x*x,z]
  panel(s,.126,h+.03,0,1.50,.065,1.41,iron,crown)
  panel(s,.126,h-.011,0,1.393,.032,1.28,'#805f45',crown)
  for(const d of sides){
    moulding(s,trim,.012,[-.69,-.35,0,.35,.69].map(x=>[.126+x,h-.034-.052*x*x,d*.703]))
    moulding(s,trim,.012,[-.59,-.3,0,.3,.59].map(z=>[-.538-.17*(.4-z*z),1.52,z]))
  }
  // Pelmet over the forward opening, with the leather blind rolled up.
  box(.704,h-.115,0,.068,.079,1.21,body)
  s.cyl(.651,h-.135,0,.034,.034,1.145,leather,12,0,Math.PI/2)
  box(.623,h-.164,0,.018,.021,1.117,trim)
  for(const d of sides){
    const z=d*.609
    const bevel=(x,y,v)=>[x,y,v+d*(.044-.325*y*y)]
    panel(s,.11,1.188,z,1.213,.736,.059,body,bevel)
    box(.104,1.532,z,1.227,.051,.087,oak)
    box(.104,2.179,z,1.27,.069,.097,body)
    for(const x of [-.447,.692]){
      box(x,1.863,z,.081,.692,.072,body)
      box(x+.041,1.872,z,.009,.582,.074,trim)
    }
    for(const y of [.901,1.474])box(.098,y,z+d*.049,1.09,.012,.012,gold)
    if(hansom){
      // Folding apron, windows at the sides and front step.
      box(-.34,1.845,z,.212,.671,.049,body)
      box(.705,1.153,.296*d,.058,.662,.575,body)
      box(.705,1.493,.295*d,.067,.032,.568,trim)
      box(.736,1.147,.286*d,.018,.531,.471,leather)
      ball(.67,1.416,.064*d,.028,.031,.032,gold)
      box(.67,1.421,.155*d,.026,.026,.178,trim)
      for(const y of [.974,1.32])s.cyl(.659,y,.545*d,.019,.019,.092,gold,10)
      beam(.886,.459,d*.479,.587,.851,d*.491,.042,iron)
    }else{
      // The door's fixed quarter light, raised window sash, pull and step.
      box(.108,1.486,z,.055,1.373,.088,body)
      for(const y of [.924,1.45])box(.398,y,z+d*.058,.464,.021,.012,trim)
      for(const x of [.165,.632])panel(s,x,1.187,z+d*.033,.016,.543,.012,trim,bevel)
      box(.496,1.379,z,.157,.029,.16,gold)
      ball(.496,1.384,z+d*.078,.092,.024,.019,gold)
      box(.82,.54,d*.782,.188,.057,.264,iron)
      box(.82,.572,d*.798,.164,.026,.227,oak)
      beam(.816,.514,d*.665,.513,.807,d*.46,.04,iron)
      box(.689,1.138,.309*d,.072,.667,.618,body)
      box(.641,1.486,.296*d,.085,.034,.591,oak)
      box(.603,1.457,.296*d,.016,.013,.591,trim)
    }
  }
  if(hansom){
    box(.87,.467,0,.288,.057,1.05,iron)
    box(.993,.498,0,.037,.022,1.044,trim)
    squab(s,-.968,2.1055,.428,.929,.151,leather,7)
    box(-.643,1.621,0,.243,.054,.858,iron)
    for(const k of sides){
      beam(.791,2.25,k*.347,.791,2.307,k*.347,.018,iron)
      s.surface(new T.TorusGeometry(.028,.006,6,16).rotateY(Math.PI/2).translate(.791,2.335,k*.347),gold)
      beam(-1.08,2.051,k*.409,-.448,.877,k*.417,.057,iron)
      beam(-.858,2.047,k*.411,-.51,1.959,k*.411,.057,iron)
    }
  }else{
    // Bell pull for the coachman, as in the Arlington Court brougham.
    beam(.089,2.145,.517,.104,1.846,.519,.013,trim)
    s.cyl(.104,1.826,.519,.026,.026,.062,gold,10)
    for(const d of [-1,0,1])beam(.104,1.798,.519,.11+d*.024,1.734,.519,.016,wine)
  }
  lamps(s,.722,1.713)
}

function victoria(s,body){
  const {box,beam,ball}=s
  // Folded leather head and hinged stays above the sprung seat.
  for(let i=0;i<4;i++){
    const x=-.702+i*.061,h=1.489+i*.066
    const fold=[[-.022,1.246,-.61],[x+.154,h-.046,-.635],[x,h,-.57],
      [x-.048,h+.049,0],[x,h,.57],[x+.154,h-.046,.635],[-.022,1.246,.61]]
    moulding(s,i%2?leather:'#44332d',.055,fold)
  }
  for(const d of sides){
    const z=.638*d
    // Swept cutaway at the boarding step, edged with a narrow gilt bead.
    const bodySide=new T.Shape()
    bodySide.moveTo(-.58,1.36)
    bodySide.bezierCurveTo(-.22,1.4,.12,1.4,.186,1.29)
    bodySide.bezierCurveTo(.27,1.13,.212,.90,.428,.90)
    bodySide.bezierCurveTo(.77,.90,.675,1.29,.878,1.355)
    bodySide.lineTo(.878,.789)
    bodySide.lineTo(-.426,.789)
    bodySide.quadraticCurveTo(-.59,.868,-.58,1.36)
    const cheek=new T.ExtrudeGeometry(bodySide,{depth:.052,bevelSize:.013,bevelThickness:.012,bevelSegments:2,curveSegments:7})
    s.surface(cheek.translate(0,0,z-.026),body)
    moulding(s,gold,.012,[[-.52,1.32],[-.15,1.34],[.147,1.27],[.255,.92],
      [.428,.862],[.672,.909],[.84,1.264]].map(([x,y])=>[x,y,z+d*.041]))
    beam(-.642,1.677,z,-.077,1.258,z,.026,gold)
    beam(-.44,1.701,z,-.077,1.258,z,.027,gold)
    ball(-.077,1.258,z+d*.048,.042,.042,.026,gold)
    box(.478,.658,z,.729,.066,.252,iron)
    box(.478,.696,z,.651,.022,.224,trim)
  }
  lamps(s,.93,1.562)
}

export function coachwork(s,joint,kind){
  const hansom=kind==='hansom',open=kind==='victoria'
  const body=hansom?'#223830':open?wine:'#1c3046'
  const {box,beam}=s
  axle(s,joint,0,.73,open?'#ac492a':body)
  box(.13,.792,0,1.442,.107,1.256,body)
  box(.315,.86,0,.738,.031,1.119,hansom?'#625146':'#733634')
  for(const d of sides){
    const z=d*.684
    // Graduated spring leaves and their binding clips.
    for(let i=0;i<3;i++){
      const y=.73+i*.032,l=.61-i*.078
      panel(s,.07,y,z+.028*d,l*2,.029,.074,iron,(u,v,w)=>[u,v+.36*u*u,w])
    }
    for(const x of [-.28,.28])box(.07+x,.79,z+.028*d,.037,.125,.093,trim)
    // Curled splash board over each rear wheel, with a rolled outer edge.
    const arc=[-1.14,-.82,-.42,0,.42,.68]
    if(hansom)arc.push(.93,1.14)
    const radius=.807,start=arc[0],end=arc.at(-1)
    const guard=new T.BoxGeometry(radius*(end-start),.029,.193,24,1,1)
    const p=guard.attributes.position
    for(let i=0;i<p.count;i++){
      const a=p.getX(i)/radius+(end+start)/2,r=radius+p.getY(i)
      p.setXYZ(i,r*Math.sin(a),.73+r*Math.cos(a),d*.836+p.getZ(i))
    }
    guard.computeVertexNormals()
    s.surface(guard,iron)
    moulding(s,trim,.009,arc.map(a=>[radius*Math.sin(a),.73+radius*Math.cos(a),d*.935]))
    // The Victoria's front stay lands behind the boarding cutaway.
    for(const x of [-.45,.45]){
      const foot=open&&x>0?.185:x*.76
      beam(foot,1.11,d*.649,x,.73+Math.sqrt(radius*radius-x*x),d*.773,.031,iron)
    }
  }
  seat(s,open?satin:hansom?'#664432':'#773a39')
  if(!hansom){
    axle(s,joint,1.38,.47,open?'#ac492a':body)
    panel(s,1.133,1.092,0,.589,.511,1.134,body,(x,y,z)=>[x*(1+.52*y),y,z*(1+.29*y)])
    squab(s,1.162,1.433,.506,1.158,.098,leather,9)
    box(1.516,.947,0,.429,.074,1.166,iron)
    panel(s,1.713,1.071,0,.046,.342,1.18,leather,(x,y,z)=>[x-.16*z*z-.64*y*y,y,z])
    moulding(s,gold,.019,[-.59,-.3,0,.3,.59].map(z=>[1.697-.16*z*z,1.237,z]))
    for(const d of sides){
      beam(.362,.759,.54*d,1.403,.47,.54*d,.083,iron)
      beam(1.378,.47,.54*d,1.149,.966,.54*d,.069,iron)
      box(1.133,1.276,.597*d,.53,.022,.024,trim)
    }
  }
  if(open)victoria(s,body)
  else covered(s,body,hansom)
}
