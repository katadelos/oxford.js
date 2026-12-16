import * as T from 'three'
import {site} from '../../core/site.js'
import {placed} from '../../core/placement.js'
import {surveyPoint} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'

// Line of the Schools passage, from the large-scale OS. The passage under
// Hawksmoor's press is on a raised pavement above the level of Broad Street.
const X=558.14,Z=64.3,angle=.246,c=Math.cos(angle),s=Math.sin(angle)
const pi=Math.PI,both=[-1,1]
const ashlar='#d1b481',dark='#9f815c',pale='#e3ca98',glass='#273239'
const iron='#302d28',oak='#61412d',lead='#797b78',copper='#649387'
const ground=(u,v)=>surveyPoint(...world(X+c*u+s*v,Z+c*v-s*u))[2]
const floor=ground(0,-26)+.27,street=ground(0,-47.5)
const tread=i=>floor+(street-floor)*i/8
export function broadHeight(x,z,height){
  const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c
  if(v< -47.42||v> -25.77||Math.abs(u)>(v< -40.4?6.05:1.39))return height
  if(v< -44.3)return Math.max(height,tread(1+Math.floor((-44.3-v)/.39)))
  return Math.max(height,floor)
}
function columns(f,u,v,y,h,r){
  f.box(u,y+.12,v,2.56*r,.24,2.56*r,ashlar)
  f.cyl(u,y+.31,v,r*1.13,r*1.23,.145,pale,16)
  f.cyl(u,y+h/2-.068,v,r*.859,r,h-.82,ashlar,16)
  f.cyl(u,y+h-.42,v,r*1.174,r*.874,.268,pale,16)
  f.box(u,y+h-.16,v,r*2.57,.352,r*2.57,pale)
}
function arch(f,x,y,v,r,rise,width,depth,col,n=13){
  let a=x-r,b=y
  for(let i=1;i<=n;i++){
    const t=i*pi/n,u=x-r*Math.cos(t),h=y+rise*Math.sin(t)
    f.box((a+u)/2,(b+h)/2,v,Math.hypot(u-a,h-b)+width*.163,width,depth,col,0,Math.atan2(h-b,u-a))
    a=u;b=h
  }
}
function window(f,u,y,v,w,h,nx,ny,rise=0){
  f.box(u,y+h/2,v,w,h,.113,glass)
  if(rise>0){
    for(let j=-6;j<=6;j++){
      const ht=rise*Math.sqrt(1-(j/6.57)**2)
      f.box(u+w*j/13,y+h+ht/2,v,w/12.9,ht,.105,glass)
    }
    arch(f,u,y+h,v+.07,w/2,rise,.134,.16,pale)
  }
  for(let j=1;j<nx;j++)f.box(u+w*(j/nx-.5),y+h/2,v+.084,.044,h,.06,iron)
  for(let j=1;j<=ny;j++)f.box(u,y+h*j/ny,v+.085,w,.041,.062,iron)
  for(const d of both)f.box(u+d*(w/2+.04),y+h/2,v+.093,.137,h,.206,pale)
  f.box(u,y-.066,v+.11,w+.47,.169,.446,pale)
}
function statue(f,u,y,v,k,h=2.2){
  // Silhouettes of draped figures, with simplified hands and attributes.
  const col=k<0?ashlar:'#655e51',d=k%2?-1:1
  f.cyl(u,y+.255*h,v,.128*h,.214*h,.52*h,col,9)
  f.cyl(u,y+.646*h,v,.173*h,.118*h,.295*h,col,9)
  f.ball(u-d*.019*h,y+.892*h,v,.096*h,.127*h,.11*h,col)
  f.beam(u+.12*h*d,y+.741*h,v,u+.221*h*d,y+.527*h,v+.041*h,.089*h,col)
  f.beam(u+.221*h*d,y+.527*h,v+.041*h,u+.147*h*d,y+.5*h,v+.138*h,.071*h,col)
  f.beam(u-.116*h*d,y+.735*h,v,u-.207*h*d,y+.637*h,v+.108*h,.096*h,col)
  f.beam(u-.207*h*d,y+.637*h,v+.108*h,u-.241*h*d,y+(.746+.08*(k%3))*h,v+.153*h,.082*h,col)
}
function pediment(f,y,v,w,h,d){
  f.gable(0,y,v-d/2,d,h,w,ashlar,pi/2)
  f.box(0,y,v-d/2,w+.36,.217,d+.37,pale)
  const r=w*.083
  for(let i=-7;i<=7;i++){
    const t=r*Math.sqrt(1-(i/7.56)**2)
    f.box(i*2*r/15,y+.11+t/2,v+.018,2*r/15,t,.067,glass)
  }
  arch(f,0,y+.11,v+.09,r,r,.131,.14,pale)
  for(const k of both){
    const a=k*Math.atan(2*h/w)
    for(const [dy,dz,b,col] of [[.022,.136,.193,pale],[.171,.185,.112,lead]])
      f.box(-k*w/4,y+h/2+dy,v-d/2+dz,Math.hypot(w/2,h)+.29,b,d+.32,col,0,a)
  }
}
function clarendon(m){
  const wing=placed(m,0,-33.4,0,floor-m.height),half=16.88,depth=7.02
  for(const d of both){
    wing.box(d*(half+1.38)/2,6.282,0,half-1.38,15.82,2*depth,ashlar)
    wing.block(d*(half+1.38)/2,0,half-1.38,depth*2)
    for(let i=-2;i<=2;i++)wing.box(d*1.367,.38,i*2.77,.116,.68,2.74,dark)
  }
  wing.box(0,9.668,0,2.76,9.044,2*depth,ashlar)
  for(const d of both)for(let i=0;i<9;i++){
    const t=i*pi/18,b=t+pi/18,u=1.38*Math.cos(b),w=1.38*Math.cos(t)-u,h=3.77+1.38*Math.sin(t)
    wing.box(d*(u+w/2),(5.2+h)/2,0,w,5.2-h,2*depth,dark)
  }
  // The broad flight reaches the open northern portico. The south portico
  // has engaged columns and the level changes by only the last two risers.
  wing.box(0,-.493,-2.092,2.75,.986,19.01,'#afa08a')
  wing.box(0,-.73,-8.96,12.13,1.455,3.92,dark)
  for(let i=0;i<8;i++){
    const top=tread(i+1)-floor
    wing.box(0,top-.362,-11.095-.39*i,12.18,.72,.398,'#baa881')
  }
  for(const d of both){
    const north=d<0,f=placed(wing,0,d*depth,north?pi:0,0)
    const front=north?3.22:.303
    for(const [y,h,v,col] of [[12.456,.289,.174,pale],[12.83,.18,.231,ashlar],[14.22,.174,.41,dark],[14.43,.226,.59,pale]]){
      f.box(0,y,0,34.33,h,v*2,col)
      f.box(0,y,front*.5,12.56+v,h,front+v*2,col)
    }
    f.box(0,13.586,front*.5,12.15,1.37,front+.168,ashlar)
    for(let j=-8;j<=8;j++){
      const u=j*1.962
      if(j%2===0){
        if(j!==0)window(f,u,13.089,.037,.91,1,2,2)
      }else{
        const v=Math.abs(j)<4?front:0
        for(let q=-1;q<=1;q++)f.box(u+q*.184,13.558,v+.116,.126,1.09,.156,pale)
      }
    }
    for(let i=-4;i<=4;i++){
      const u=i*3.714,inner=Math.abs(i)<=1
      if(i===0){
        arch(f,0,3.75,.027,1.477,1.483,.234,.342,pale)
        for(const k of both)f.box(k*1.494,1.88,.028,.214,3.76,.34,pale)
        if(north)window(f,u,7.15,.025,2.02,2.934,4,6,1.028)
        else{
          // The Earl occupied the south shell niche until 1947.
          f.box(0,8.708,.057,1.953,3.143,.149,dark)
          for(let j=-6;j<=6;j++){
            const a=j*pi/12
            f.beam(0,10.276,.144,.971*Math.sin(a),10.256+.929*Math.cos(a),.144,.095,pale)
          }
          arch(f,0,10.263,.163,.985,.951,.144,.174,pale)
          f.box(0,7,.245,2.15,.28,.875,dark)
          statue(f,0,7.121,.294,0,2.88)
        }
      }else{
        for(const y of [1.28,7.01]){
          const height=y<2?3.68:3.86
          f.box(u,y+height/2,.027,2.75,height+1.05,.08,dark)
          window(f,u,y,.107,2.086,height,5,7,.481)
          if(!inner&&Math.abs(i)===3)f.box(u,y+height+.495,.193,.492,.897,.435,pale)
        }
        f.box(u,.58,.063,1.77,1.04,.133,iron)
        for(let k=-3;k<=3;k++)f.box(u+.197*k,.58,.169,.064,1.06,.086,dark)
      }
    }
    for(const k of both){
      for(const u of [2.025,5.43]){
        columns(f,k*u,front,0,12.343,.802)
        f.obstacle(k*u,front,1.636,1.61,0)
      }
      f.box(k*16.555,6.08,.014,.636,12.53,.293,pale)
      for(let j=0;j<12;j++)f.box(k*(6.346+j*.923),14.098,.389,.353,.198,.441,dark)
      f.box(k*5.77,14.963,front,1.18,.848,1.14,ashlar)
      statue(f,k*5.77,15.387,front,north?k+2:4+k)
    }
    pediment(f,14.622,front+.793,13.129,2.77,front+7.834)
    const end=placed(wing,d*half,0,d*pi/2,0)
    for(const i of [-1,0,1]){
      const u=i*3.897
      for(const y of [1.24,7.04])window(end,u,y,.067,2.023,3.84,5,7,.43)
    }
    for(const y of [12.435,12.81,14.33])end.box(0,y,0,14.62,.266,y>14?.978:.521,pale)
    pediment(end,14.579,.365,14.792,2.846,.716)
    // Calliope had fallen from the north apex in 1751 and Melpomene
    // from the south-west corner in 1810. Both plinths were still empty.
    for(const k of both){
      end.box(k*6.715,14.882,-.307,1.19,.888,1.19,ashlar)
      if(d>0||k<0)statue(end,k*6.715,15.328,-.307,k+6)
    }
    const slope=Math.atan(2.846/7.395)
    wing.box(0,16.04,d*3.678,33.78,.152,8.028,lead,0,0,d*slope)
    for(const k of both)wing.box(k*3.195,16.052,d*(3.41+front/2),7.319,.16,7.832+front,lead,0,k*Math.atan(2.77/6.55))
    for(const k of both)wing.box(d*6.76,16.338,k*3.54,1.116,2.269,1.02,ashlar)
  }
}

function theatre(m){
  // Surveyed D plan, seven bays to the Divinity School, short straight
  // flanks and polygonal end under the nineteenth-century lantern.
  const t=placed(m,-37.35,-16.7,0,ground(-37.35,-16.7)-m.height)
  const radius=11.642,length=15.25,n=11,pitch=pi/n
  t.block(0,length/2,23.24,length)
  t.box(0,6.358,length/2,23.21,14.268,length,ashlar)
  const roof=[],zinc='#80787a'
  function triangle(a,b,c){roof.push(...a,...b,...c)}
  function rail(f,w){
    f.box(0,13.875,.052,w+.238,.298,.811,ashlar)
    f.box(0,14.721,.025,w+.27,.159,.576,pale)
    for(let j=-4;j<=4;j++){
      const u=w*j/9
      f.cyl(u,14.211,.069,.063,.124,.333,pale,7)
      f.cyl(u,14.514,.069,.117,.063,.313,ashlar,7)
    }
    f.box(w/2,14.278,.052,.521,1.18,.561,ashlar)
    f.box(w/2,14.818,.052,.627,.143,.693,pale)
  }
  function door(f,w,h){
    f.box(0,h/2,.066,w,h,.182,oak)
    for(const k of both){
      for(let j=0;j<4;j++){
        f.box(k*w*.233,h*(j+.5)/4,.179,w*.373,h*.192,.087,'#41291e')
        f.box(k*w*.233,h*(j+.5)/4,.22,w*.301,h*.151,.077,oak)
      }
      f.ball(k*.097,1.25,.265,.058,.061,.062,'#cc9b59')
    }
  }
  function flanking(f,w,entry,royal){
    for(const [h,b,d,col] of [[.24,1.232,.266,dark],[1.296,.176,.384,pale],[5.448,.317,.387,dark],
      [7.234,.152,.328,pale],[7.846,.236,.439,pale],[8.133,.126,.54,lead],
      [9.25,.225,.317,pale],[12.94,.173,.298,dark],[13.198,.269,.423,pale],[13.48,.182,.54,lead]])
      f.box(0,h,.026,w+.12,b,d,col)
    f.box(0,4.421,.024,w-.811,5.713,.127,dark)
    for(let j=0;j<12;j++){
      const h=1.626+.456*j
      const u=h<5.48?1.186:Math.sqrt(Math.max(0,1.229**2-(h-5.48)**2))
      for(const d of both)f.box(d*(w/2+u)/2,h,.127,w/2-u+.05,.42,.201,ashlar)
    }
    if(entry){
      door(f,1.76,4.302)
      f.box(0,4.486,.218,2.42,.259,.446,pale)
    }else{
      f.box(0,3.324,.132,w-.934,4.132,.136,ashlar)
      window(f,0,1.657,.204,1.213,2.249,4,5)
    }
    arch(f,0,5.45,.225,1.207,1.207,.154,.275,pale)
    if(royal){
      f.box(0,5.494,.163,2.3,2.694,.39,dark)
      door(f,1.916,4.148)
      statue(f,0,4.284,.44,-1,2.261)
      for(let j=-6;j<=6;j++)f.box(j*.306,7.37+.019*j*j,.335,.364,.29,.278,dark)
      f.ball(0,7.792,.464,.56,.668,.263,pale)
    }else{
      f.box(0,5.39,.174,2.44,.174,.148,dark)
      for(let j=-5;j<=5;j++){
        const a=j*pi/11
        f.beam(0,5.483,.212,1.086*Math.sin(a),5.483+1.086*Math.cos(a),.212,.051,iron)
      }
      for(let j=-4;j<=4;j++){
        const u=.231*j,h=Math.sqrt(1.161**2-u*u)
        f.box(u,5.459+h/2,.144,.234,h,.071,glass)
      }
    }
    window(f,0,9.472,.087,2.069,2.742,8,8)
    f.box(0,10.831,.194,.182,2.916,.28,ashlar)
    f.box(w/2,11.062,.148,.598,3.714,.285,ashlar)
    f.box(w/2,11.062,.281,.418,3.281,.076,pale)
    f.ball(0,12.66,.194,.217,.292,.153,dark)
    rail(f,w)
  }
  // The straight and curved roof slopes share their break lines. The
  // folded central lead deck is carried over the semicircle as a fan.
  const section=[[0,19.41],[4.05,19.285],[11.93,14.04]]
  for(const d of both){
    for(let j=0;j<5;j++){
      const f=placed(t,d*radius,(j+.5)*length/5,d*pi/2,0)
      flanking(f,length/5,j===0||j===3,false)
    }
    for(let i=1;i<section.length;i++){
      const point=(j,v)=>[d*section[j][0],section[j][1],v]
      triangle(point(i,0),point(i,length),point(i-1,length))
      triangle(point(i,0),point(i-1,length),point(i-1,0))
      t.beam(...point(i,0),...point(i,length),.112,lead)
    }
    for(let j=1;j<18;j++){
      const v=length*j/18
      t.beam(d*4.05,19.295,v,d*11.93,14.054,v,.037,lead)
    }
  }
  const chord=2*radius*Math.tan(pitch/2)
  for(let j=0;j<n;j++){
    const a=pi+(j-(n-1)/2)*pitch
    const face=placed(t,radius*Math.sin(a),radius*Math.cos(a),a,0)
    face.box(0,6.58,-1.41,chord+.01,14.36,2.802,ashlar)
    face.block(0,-radius/2,chord,radius)
    flanking(face,chord,j===(n-1)/2,j===(n-1)/2)
    const edge=(i,d)=>{
      const k=a+d*pitch/2,r=section[i][0]/Math.cos(pitch/2)
      return [r*Math.sin(k),section[i][1],r*Math.cos(k)]
    }
    triangle(edge(0,-1),edge(1,-1),edge(1,1))
    triangle(edge(1,-1),edge(2,-1),edge(2,1))
    triangle(edge(1,-1),edge(2,1),edge(1,1))
    t.beam(...edge(1,-1),...edge(2,-1),.085,lead)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(roof,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:zinc,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  t.add(mesh)
  // South façade. Lower terminal niches contain Sheldon and Ormonde.
  const front=placed(t,0,length,0,0)
  const span=radius*2/7
  for(let j=-3;j<=3;j++){
    const f=placed(front,j*span,0,0,0),outer=Math.abs(j)===3
    if(outer){
      f.box(0,3.327,.073,2.05,4.983,.174,dark)
      statue(f,0,1.219,.38,-1,3.734)
      f.box(0,.968,.207,2.134,.475,.893,pale)
    }else if(j===0){
      door(f,2.279,5.103)
      f.box(0,5.232,.165,2.341,.229,.346,pale)
      f.ball(0,7.592,.558,.633,.732,.294,pale)
    }else window(f,0,.963,.059,2.017,4.166,6,9,1.105)
    arch(f,0,5.126,.209,1.131,1.235,.227,.362,pale)
    f.box(0,6.342,.294,.389,.441,.325,ashlar)
    if(outer){
      f.box(0,10.659,.097,1.97,2.544,.238,pale)
      f.box(0,10.659,.229,1.57,2.088,.103,dark)
      f.box(0,10.659,.275,1.33,1.816,.084,ashlar)
    }else{
      window(f,0,9.12,.132,1.919,2.463,6,7)
      f.box(0,10.353,.24,.169,2.487,.255,pale)
      f.box(0,11.716,.279,2.216,.221,.268,pale)
      if(Math.abs(j)<2){
        arch(f,0,11.821,.188,1.185,1.196,.149,.198,pale)
        f.ball(0,12.341,.376,.463,.486,.194,dark)
      }
    }
  }
  for(let j=-3.5;j<=3.5;j++){
    const u=j*span
    columns(front,u,.171,.143,6.88,.319)
    front.box(u,10.837,.195,.556,5.612,.367,ashlar)
    front.box(u,13.676,.266,.79,.257,.568,pale)
    for(const d of both)front.ball(u+d*.286,6.745,.592,.157,.182,.114,pale)
  }
  for(const h of [7.035,7.883,8.139])front.box(0,h,.194,23.95,.275,.919,pale)
  // Close the end of the three lead slopes against the projecting pediment.
  const end=new T.Shape()
  end.moveTo(-11.93,13.46)
  end.lineTo(11.93,13.46)
  for(const d of [1,-1])for(let j=0;j<section.length;j++){
    const [x,y]=section[d===1?section.length-1-j:j]
    end.lineTo(d*x,y)
  }
  end.closePath()
  const face=new T.Mesh(new T.ShapeGeometry(end),new T.MeshLambertMaterial({color:ashlar}))
  face.position.z=.017
  face.castShadow=face.receiveShadow=true
  front.add(face)
  for(const d of both)front.beam(d*11.85,13.967,.138,d*4.13,19.2,.138,.314,pale)
  front.box(0,14.89,.138,10.725,2.218,.56,ashlar)
  pediment(front,16.02,.739,11.116,2.953,1.03)
  for(const d of [-1,0,1]){
    const y=d?16.132:19.247
    front.cyl(d*5.24,y+.31,.291,.218,.078,.536,pale,9)
    front.cyl(d*5.24,y+.638,.291,.089,.219,.241,pale,9)
  }
  const lantern=placed(t,0,-.228,0,0)
  lantern.cyl(0,19.769,0,2.916,2.916,.861,pale,8,0,0,pi/8)
  lantern.cyl(0,22.387,0,2.564,2.564,4.49,'#e0d8bb',8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const a=j*pi/4,f=placed(lantern,0,0,a,0)
    window(f,0,21.157,2.381,.91,1.955,3,5,.47)
    f.box(.979,22.358,2.364,.239,4.259,.216,pale)
    f.ball(.976,20.183,2.499,.186,.276,.186,copper)
  }
  lantern.cyl(0,24.536,0,2.838,2.706,.25,lead,8,0,0,pi/8)
  // Octagonal cupola with a curved copper skin and weather vane.
  for(let j=0;j<7;j++){
    const a=j*pi/14,b=a+pi/14
    lantern.cyl(0,24.635+1.292*(Math.sin(a)+Math.sin(b)),0,2.53*Math.cos(b),2.53*Math.cos(a),
      2.584*(Math.sin(b)-Math.sin(a)),copper,16,0,0,pi/16)
  }
  lantern.cyl(0,28.193,0,.045,.067,2.113,iron,8)
  lantern.ball(0,27.673,0,.23,.26,.23,'#c8994f')
  lantern.box(0,28.671,0,1.018,.061,.081,iron)
  lantern.box(.352,28.679,0,.39,.318,.057,iron)
}
function heads(m){
  // The second generation of thirteen herms was erected in 1868. Vary
  // the beards but leave individual portraits and iron scrollwork conjectural.
  const pts=[[-57.83,-27.73]]
  for(let j=0;j<12;j++){
    const a=(j-5.5)*.181
    pts.push([-37.44+23.46*Math.sin(a),-16.48-23.755*Math.cos(a)])
  }
  for(let j=0;j<pts.length;j++){
    const [u,v]=pts[j],f=placed(m,u,v,pi-(j-6.5)*.181,ground(u,v)-m.height)
    f.box(0,1.044,0,.689,3.457,.682,ashlar)
    f.box(0,2.769,0,.793,.186,.794,pale)
    f.ball(0,2.982,0,.464,.192,.31,dark)
    f.ball(0,3.347,0,.283,.397,.283,dark)
    f.ball(0,3.374,.097,.249,.317,.247,ashlar)
    f.ball(0,3.328,.329,.069,.119,.082,ashlar)
    f.ball(0,3.119,.237,.18+.017*(j%3),.121+.025*(j%5),.163,dark)
    f.obstacle(0,0,.69,.69,0)
    if(j===0||j===7)continue
    const [a,b]=pts[j-1],w=Math.hypot(a-u,b-v)
    const fence=placed(m,(a+u)/2,(b+v)/2,Math.atan2(b-v,u-a),ground((a+u)/2,(b+v)/2)-m.height)
    fence.box(0,-.08,0,w,1.497,.409,ashlar)
    fence.box(0,.689,0,w,.127,.529,pale)
    for(const h of [.881,2.176])fence.box(0,h,0,w,.073,.082,iron)
    for(let k=.39;k<w-.26;k+=.182)fence.box(k-w/2,1.59,0,.043,1.702,.044,iron)
    fence.obstacle(0,0,w,.48,0)
  }
}
export function radcliffeBroad(s){
  const m=site(0,0,X,Z,-angle)
  clarendon(m)
  theatre(m)
  heads(m)
}
