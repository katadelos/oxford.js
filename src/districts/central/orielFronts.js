import * as T from 'three'
import {face,sides,pi,cream,trim,gilt,oak,shadow,pane} from '../../architecture/range.js'

// The High between Oriel Street and King Edward Street, c.1901.
// Oxford History, The High, 102–108: 1901 census, Boffin's advert at
// 107, elevations photographed in 2018 and 2025. The shop colours,
// moulding sections, blinds, fittings and stock are interpretations.
const brass={ornament:'#a38657'},paint={ornament:cream},pipe='#605e54'
const moulding=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const glass=new T.MeshPhongMaterial({color:'#a2b6ca',specular:'#fff4ea',opacity:.18,shininess:53,transparent:true,depthWrite:false})
const panel=new T.PlaneGeometry()

// Keep the lower half of the opening clear when the front door swings in.
const halfRound=new T.CircleGeometry(.593,24,0,pi)
const darkGlass=new T.MeshLambertMaterial({color:pane})
export function fanlight(f,x){
  const light=new T.Mesh(halfRound,darkGlass)
  light.position.set(x,2.54,.16)
  f.add(light)
}

// HE 1369389: the three-storey bay of 104. The twin first-floor bays
// of 107 have shallower returns. Carry each section through both mitres
// so the lead, painted fascia and soffit meet even at street level.
export function orielBay(s,x,y,w,h,shallow){
  const f=face(s,x,0),half=h/2
  const depth=shallow?.414:.763,front=w*(shallow?.293:.215),cut=w/2-front
  const span=Math.hypot(cut,depth),mitre=depth/(cut+span)
  const vertices=[],colours=[],indices=[]
  function course(tint,profile){
    const colour=new T.Color(tint)
    for(const [j,[offset,height]] of profile.entries()){
      const r=front+offset*mitre,d=depth+offset,end=w/2+offset*span/depth
      const base=vertices.length/3
      for(const [u,v] of [[-end,0],[-r,d],[r,d],[end,0]]){
        vertices.push(u,y+height,v)
        colour.toArray(colours,colours.length)
      }
      if(j)for(let i=base;i<base+3;i++)indices.push(i-4,i-3,i,i-3,i+1,i)
    }
  }
  for(const k of sides){
    course(cream,[[-depth,k*half],[.032,k*half],[.064,k*(half+.067)]])
    course(trim,[[.064,k*(half+.067)],[.071,k*(half+.125)],[.106,k*(half+.125)],[.106,k*(half+.164)]])
    course(k>0?'#615e54':'#bdab8f',[[.106,k*(half+.164)],[.106,k*(half+.19)],[-depth,k*(half+.217)]])
  }
  course(cream,[[-.02,-.036],[.04,-.036],[.04,.036],[-.02,.036]])
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  const rim=new T.Mesh(shape,moulding)
  rim.castShadow=rim.receiveShadow=true
  f.add(rim)
  function lights(b,width,n){
    b.box(0,y,-.045,width,h,.05,{inset:pane})
    for(let i=0;i<=n;i++){
      const u=width*(i/n-.5),jamb=i===0||i===n
      b.box(u,y,0,jamb?.085:.032,h,.096,paint)
      if(jamb)b.box(u,y,.049,.043,h,.028,trim)
    }
    for(const k of sides)b.box(0,y+k*h/4,.005,width,.025,.056,paint)
  }
  lights(face(f,0,depth),2*front,3)
  for(const k of sides){
    lights(face(f,k*(front+cut/2),depth/2,k*Math.atan2(depth,cut)),span,2)
    if(!shallow&&y-half>5){
      const u=k*w*.204
      f.box(u,y-half-.262,.275,.163,.112,.55,trim)
      f.box(u,y-half-.36,.182,.119,.164,.364,{ornament:'#c7b89a'})
      f.cyl(u,y-half-.39,.34,.087,.087,.158,paint,16,pi/2)
      f.box(u,y-half-.48,.103,.11,.095,.206,{ornament:trim})
    }
  }
}

export function sashTrim(f,x,y,w,h){
  // The box, sash leaves and cill belong to the common joinery.
  f.box(x,y+h/2+.063,.012,w+.207,.106,.134,'#ded4bd')
  f.box(x,y+h/2+.125,.033,w+.249,.032,.153,'#c8bca9')
}

export function cornice(f,h,parapet,dentils){
  const w=f.w,u=w/2-.149
  f.cyl(u,h/2,.176,.052,.052,h,pipe,10)
  for(let y=.4;y<h-.45;y+=1.77)f.cyl(u,y,.176,.067,.072,.093,pipe,10)
  f.cyl(u,h-.32,.176,.145,.06,.255,pipe,8)
  f.cyl(0,h-.075,.193,.093,.093,w,pipe,12,pi/2)
  for(const [v,z,d,t] of [[-.32,.061,.264,.073],[-.247,.08,.331,.045],[-.176,.091,.364,.115],[.035,.101,.43,.059]])
    f.box(0,h+v,z,w,t,d,cream)
  if(dentils){
    const n=Math.floor(w/.38)
    for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),h-.381,.128,.167,.159,.202,trim)
  }
  if(parapet)f.box(0,h+.788,.018,w+.206,.07,.514,'#736857')
}

export function fascia(f,w,tint,name,stock){
  const numbered=stock===confectioner
  f.sign(name,0,3.276,.749,w-(numbered?2.86:.474),.504,tint,gilt)
  for(const [y,z,h,d,c] of [[2.955,.738,.1,.09,tint],[3.005,.754,.024,.048,gilt],
    [3.54,.776,.026,.058,gilt],[3.571,.82,.044,.146,tint],[3.733,.894,.066,.125,tint],[3.771,.928,.022,.137,'#55534c']])
    f.box(0,y,z,w+.016,h,d,c)
  for(const k of sides){
    const u=k*(w/2-.119)
    if(numbered)f.sign('107',k*(w/2-.83),3.276,.749,1.157,.504,tint,gilt)
    f.box(u,3.204,.747,.23,.595,.102,tint)
    for(let i=-1;i<=1;i++)f.box(u+i*.054,1.487,.68,.023,2.589,.036,brass)
    f.cyl(u,3.26,.812,.073,.073,.045,{ornament:gilt},16,0,pi/2)
    f.cyl(u,3.26,.842,.055,.055,.031,{ornament:tint},16,0,pi/2)
  }
}

// Boffin's Oxford Restaurant advert (undated, Oxford History, 107).
// Three pale arched lights either side of the central entrance.
function archedLights(f,x,w,tint){
  const r=w/2
  const shape=new T.Shape()
  shape.moveTo(-r,0)
  shape.quadraticCurveTo(-r*.81,.39,0,.56)
  shape.quadraticCurveTo(r*.81,.39,r,0)
  shape.lineTo(r,.682)
  shape.lineTo(-r,.682)
  shape.closePath()
  const geometry=new T.ExtrudeGeometry(shape,{depth:.064,bevelThickness:.013,bevelSize:.015,bevelSegments:2,curveSegments:6})
  const hood=new T.Mesh(geometry,new T.MeshLambertMaterial({color:tint}))
  hood.position.set(x,2.31,.613)
  f.add(hood)
  f.box(x,2.622,.562,w-.052,.571,.033,'#d0c29d')
  f.box(x,2.318,.626,w,.074,.095,tint)
  f.box(x,2.34,.68,w,.021,.023,brass)
}

// Show cases have a dark rear lining and a single sheet of glass inside
// the posts. The shelves and their contents lie between the two planes.
export function glazedCase(f,x,w,tint,stock,n){
  const glassFront=new T.Mesh(panel,glass)
  glassFront.position.set(x,1.755,.609)
  glassFront.scale.set(w-.08,2.247,1)
  f.add(glassFront)
  const width=w/n
  for(const k of sides){
    const u=x+k*(w/2-.044)
    f.box(u,1.755,.452,.071,2.247,.3,tint)
    f.cyl(u,1.69,.639,.038,.051,2.228,tint,12)
    for(const y of [.606,2.55,2.624])f.cyl(u,y,.639,.063,.074,.052,brass,12)
  }
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    f.box(u,.312,.624,width-.132,.387,.054,tint)
    for(const k of sides){
      f.box(u,.312+k*.142,.66,width-.209,.019,.022,brass)
      f.box(u+k*(width-.21)/2,.312,.662,.018,.29,.024,brass)
    }
    f.box(u,.628,.68,width,.023,.038,brass)
    if(stock===confectioner)archedLights(f,u,width,tint)
    else{
      for(let j=1;j<5;j++)f.box(u+width*(j/5-.5),2.753,.605,.02,.32,.043,brass)
      f.box(u,2.575,.68,width,.023,.038,brass)
    }
  }
  const count=Math.max(2,Math.floor((w-.287)/(stock===tailor?.42:.371)))
  for(let j=0;j<2;j++){
    const y=.653+j*.684
    f.box(x,y,.451,w-.195,.043,.249,oak)
    f.box(x,y,.583,w-.172,.019,.028,gilt)
    const start=x<0?0:4
    for(let i=0;i<count;i++)stock(f,x+(w-.331)*((i+.5)/count-.5),y+.022,i+start,j)
  }
}

// Retain the silhouettes of stock on the compact street tiles.
const cloth=['#635346','#393939','#ad8265','#423d41','#6e6158','#a8a396','#433e39']
export function tailor(f,x,y,i,j){
  const suit={ornament:cloth[(3*i+3)%7]}
  if(!j){
    for(let v=0;v<2+i*3%5;v++)
      f.box(x+.012*Math.sin(7*i+v),y+.031+v*.062,.456,.271-.015*v,.062,.227,{ornament:cloth[(i+v)%7]},.07*Math.sin(i+v))
  }else if(i%3===1){
    f.cyl(x,y+.17,.45,.023,.048,.34,brass,12)
    f.cyl(x,y+.428,.45,.15,.108,.453,suit,14)
    f.ball(x,y+.624,.45,.199,.094,.099,suit)
    f.cyl(x,y+.695,.457,.067,.081,.078,paint,12)
    for(const k of sides)f.beam(x+k*.064,y+.674,.557,x,y+.476,.592,.025,paint)
  }else{
    f.cyl(x,y+.126,.442,.02,.023,.252,brass,12)
    f.cyl(x,y+.266,.442,.147,.157,.028,suit,16)
    f.cyl(x,y+.345,.442,.098,.104,i%2?.17:.13,suit,16)
    f.cyl(x,y+.31,.442,.104,.105,.028,'#312927',16)
  }
}

export function confectioner(f,x,y,i,j){
  if(j&&i%7===2){
    // Tiered cake on a footed stand.
    f.cyl(x,y+.064,.45,.039,.098,.128,brass,12)
    f.cyl(x,y+.149,.45,.149,.081,.043,paint,18)
    for(let k=0;k<3;k++){
      const r=.13-k*.032,level=y+.17+.112*k
      f.cyl(x,level+.056,.45,r,r,.112,paint,18)
      f.cyl(x,level+.023,.45,r+.003,r+.003,.023,{ornament:'#b37f71'},18)
    }
  }else if((i+2*j)%5===1){
    for(let k=0;k<2+i%3;k++)
      f.box(x,y+.042+k*.084,.461,.25,.084,.192,{ornament:k%2?'#7e4333':'#d3b17d'},.09*Math.sin(k+i))
  }else if((i+j)%3===0){
    f.cyl(x,y+.134,.446,.111,.102,.268,paint,18)
    f.cyl(x,y+.17,.446,.112,.109,.091,{ornament:'#a3613c'},18)
    f.cyl(x,y+.29,.446,.115,.115,.047,{ornament:gilt},18)
    f.ball(x,y+.325,.446,.029,.031,.029,'#895a39')
  }else{
    const r=.125+.011*Math.sin(14*i+j)
    f.cyl(x,y+.078,.445,.026,.073,.156,brass,10)
    f.cyl(x,y+.164,.445,r+.021,.066,.03,paint,16)
    f.cyl(x,y+.23,.445,r*.81,r*.88,.102,{ornament:i%2?'#98613d':'#af7647'},14)
    f.cyl(x,y+.294,.445,r*.843,r*.857,.026,{ornament:'#e9d8ad'},14)
    for(let l=-1;l<=1;l++)f.ball(x+l*.051,y+.31,.469,.026,.021,.026,'#843f32')
  }
}

const covers=['#683428','#33403d','#805439','#384556','#5a353d']
export function books(f,x,y,i,j){
  if((i+j)%3===0){
    for(let k=-2;k<=2;k++){
      const h=.25+.034*((k+2+i)%4),u=x+.058*k
      f.box(u,y+h/2,.467,.056,h,.207,{ornament:covers[(i+2+k)%5]})
      for(const v of [.16,.77])f.box(u,y+h*v,.573,.052,.012,.009,brass)
    }
  }else{
    const h=.29+(i*7+j*11)%6*.039
    f.box(x,y+h/2,.464,.293,h,.056,{ornament:covers[(i+j)%5]})
    f.box(x,y+h/2,.496,.249,h-.041,.014,paint)
    f.box(x,y+h/2,.51,.21,h-.107,.016,{ornament:j?shadow:'#796453'})
  }
}
