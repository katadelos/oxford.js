import * as T from 'three'
import {placed,retain} from '../core/placement.js'
import {face,sides,pi} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {archPath} from '../architecture/profiles.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {pew,stall,screen} from '../architecture/craft/oak.js'
import {roll,bath,cream,stone,oak,dark} from './baileyMasonry.js'

const pine=material('wood','#965933'),tiles=material('brick','#a45139')
const zinc=material('lead','#a09781'),plaster=material('render','#e6d8bc')

// Open spandrels between columns. Each order turns under the soffit
// and carries on out the opposite face, including the organ aisle.
function arcade(p,length,count,top,spring,rise,size=.274){
  const span=length/count,rad=span/2-size
  for(let i=0;i<=count;i++){
    const x=span*(i-count/2)
    const profile=[
      [0,1.57],[.291,1.57],[.347,1.366],[.406,1.366],[.435,1.228],[.456,1.31],[.546,1.31],
      [.603,1],[spring-.41,1],[spring-.389,1.059],[spring-.311,1.059],
      [spring-.281,1],[spring-.157,1.372],[spring-.104,1.38],[spring-.091,1.535],[spring,1.535]]
    revolve(p,stone,profile.map(([y,r])=>[y,r*size]),{x,faceted:true,steps:8,caps:true})
    p.obstacle(x,0,size*2.67,size*2.67)
    for(let j=0;j<4;j++){
      const a=j*pi/2,u=x+size*Math.cos(a),v=size*Math.sin(a)
      revolve(p,cream,[[.397,.113],[.58,.101],[.612,.069],[spring-.277,.069],[spring-.214,.107],[spring-.156,.117]],
        {x:u,z:v,steps:9})
    }
    if(i===count)continue
    const f=face(p,x+span/2,0)
    const path=archPath(0,spring,rad,rise,true,24)
    const outline=[[-span/2,spring],...path,[span/2,spring],[span/2,top],[-span/2,top]]
    const trace=stoneTrace(mouldings(f,1100))
    roll(f,path,[[0,-.228],[0,.228]],bath)
    for(const k of sides){
      trace.plane(plaster,.228*k,outline)
      roll(f,path,[[-.049,.051],[-.049,.17],[.011,.23],[.047,.234],[.081,.276],[.096,.327],[.161,.327],
        [.206,.279],[.276,.279],[.343,.237],[.346,.156]].map(([u,v])=>[u,v*k]),cream)
    }
  }
}

function cant(f,x,r,y,h){
  const p=retain(f,'nave-principal')
  for(const k of sides){
    const a=k*r
    p.beam(a,y-.193,x,0,y+h-.181,x,.211,dark)
    p.box(a*.973,y-.841,x,.192,1.697,.223,dark)
    p.box(a*.973,y-1.709,x,.386,.249,.432,stone)
    p.box(a*.988,y-1.91,x,.317,.247,.325,bath,0,-k*.417)
    const brace=samples(14,t=>[a*(.969-.95*t*t),y-1.541+h*(1.508*t-.583*t*t)])
    roll(face(p,0,x),brace,[[-.086,-.093],[-.086,.095],[.103,.095],[.103,-.093],[-.086,-.093]],oak)
    for(let j=1;j<6;j++){
      const t=j/6,b=.969-.95*t*t
      const high=y-.124+h*(1-b),low=y-1.541+h*(1.508*t-.583*t*t)
      p.box(a*b,(high+low)/2,x,.074,high-low,.1,oak)
    }
  }
  p.box(0,y+h-1.072,x,1.996,.186,.185,oak)
  revolve(p,dark,[[y+h-2.477,.023],[y+h-2.299,.111],[y+h-2.23,.077],[y+h-2.191,.139],
    [y+h-2.136,.139],[y+h-2.061,.103],[y+h-.119,.103]],{z:x,steps:8,faceted:true})
}

// The Willis instrument is recorded. Case divisions and pipe lengths
// are a reconstruction within the two openings of the north choir arcade.
function organ(f){
  const p=retain(f,'willis')
  p.box(0,2.38,-.426,3.236,4.621,1.028,dark)
  screen(p,{height:2.178,width:3.32,count:5,colour:oak})
  for(let i=-2;i<=2;i++){
    const x=i*.633,offset=Math.abs(i)%2===0?.321:.147
    const h=i===0?5.163:Math.abs(i)===1?4.651:4.286
    p.box(x,2.176,offset*.54,.627,.328,.487,oak)
    p.box(x,h,offset*.54,.705,.191,.569,oak)
    p.box(x,h-.172,offset*.54,.65,.16,.522,pine)
    for(let j=-2;j<=2;j++){
      const l=h-2.674-Math.abs(j)*.171
      const a=x+j*.118
      revolve(p,zinc,[[2.317,.016],[2.515,.047],[2.528,.055],[2.614,.055],[2.624,.046],
        [2.659,.048],[2.676,.054],[2.719,.052],[2.381+l,.052],[2.393+l,.058]],{x:a,z:offset,steps:10})
      p.box(a,2.643,offset+.046,.068,.042,.021,dark)
    }
    for(const k of sides){
      p.box(x+.304*k,(h+2)/2,offset,.066,h-2,.103,oak)
      p.cyl(x+.304*k,h+.198,offset,.008,.06,.291,pine,6)
    }
  }
  p.obstacle(0,-.267,3.259,1.314)
}

export function churchInterior(m,chancel,west){
  const d=west-chancel,z=(west+chancel)/2
  m.box(0,-.144,west/2,7.844,.471,west-.226,stone)
  m.box(0,.094,z,1.682,.017,d,tiles)
  m.box(0,.093,chancel/2,2.777,.019,chancel,bath)
  for(const k of sides){
    const first=k>0?chancel:2.293
    m.box(k*5.593,-.147,(first+west)/2,3.518,.466,west-first-.115,bath)
    arcade(face(m,k*4.068,z-.17,k*pi/2),d-.741,4,6.974,3.899,2.838)
    for(const t of [.27,.62,.88]){
      m.box(k*4.066*t,12.13+(1-t)*4.991,z,.187,.241,d-.602,dark)
      m.box(k*3.818*t,10.259+(1-t)*5.018,chancel/2,.187,.237,chancel-.677,dark)
    }
    for(let j=0;j<17;j++){
      const a=12.271+.978*j
      if(Math.abs(a-23)<1.298)continue
      const f=placed(m,k*2.221,a,pi,.102)
      pew(f,{width:2.678,colour:pine})
      f.obstacle(0,.246,2.694,.708)
    }
    const choir=placed(m,k*2.754,8.131,-k*pi/2,.091)
    stall(choir,{width:3.264,seats:4,colour:oak})
    choir.obstacle(0,.292,3.281,.814)
    for(let j=0;j<36;j++){
      const a=chancel+(j+.5)*d/36
      m.beam(k*4.083,12.459,a,0,17.126,a,.102,dark)
    }
    for(let j=0;j<=12;j++){
      const a=chancel+j*d/12
      m.beam(k*4.113,7.68,a,k*7.158,5.828,a,.14,oak)
    }
    m.box(k*.744,.107,z,.098,.018,d,cream)
  }
  arcade(face(m,-3.824,(chancel+2.293)/2,-pi/2),chancel-2.293,2,6.719,3.986,2.278)
  arcade(face(m,0,chancel),8.08,1,10.117,4.893,4.866,.413)
  for(let j=0;j<5;j++)cant(m,chancel+.321+j*(d-.942)/4,3.927,12.142,4.986)
  for(let j=0;j<3;j++)cant(m,.717+j*4.356,3.661,10.308,4.917)
  sanctuaryTiles(m)
  organ(face(m,-5.273,4.326,pi/2))
  font(face(m,5.609,26.576,pi))
  const altar=retain(face(m,0,1.984),'altar')
  for(let i=0;i<3;i++)altar.box(0,.149+i*.12,0,5.83-.543*i,.123,2.956-.446*i,bath)
  altar.box(0,.917,0,2.859,.975,.976,oak)
  altar.box(0,1.431,0,3.144,.117,1.064,cream)
  altar.obstacle(0,0,5.7,2.863)
  altar.box(0,2.296,-1.235,.124,1.762,.118,oak)
  altar.box(0,2.656,-1.235,1.017,.111,.132,oak)
  for(const k of sides)for(const a of [.638,.937,1.243]){
    revolve(altar,zinc,[[1.486,.109],[1.572,.031],[1.767,.031],[1.818,.069],[1.837,.071]],{x:k*a,steps:12})
    altar.cyl(k*a,2.049,0,.032,.032,.433,cream,10)
  }
}

// Heathcote's font. Derive the inset roundels, studded rim and the
// baptism group from St Peter's SPC24-52. The pedestal, location and
// the other sides of the bowl are interpretations.
function font(p){
  const stone=material('ashlar','#beaa93'),g=retain(p,'heathcote-font')
  g.obstacle(0,0,1.544,1.544)
  g.box(0,.167,0,1.551,.161,1.551,stone)
  g.box(0,.29,0,1.213,.107,1.213,cream)
  revolve(g,stone,[[.309,.476],[.383,.454],[.417,.352],[.47,.292],[.713,.292],
    [.752,.334],[.808,.427],[.847,.432]],{steps:24})
  for(const u of sides)for(const v of sides){
    revolve(g,bath,[[.334,.124],[.386,.124],[.431,.086],[.695,.086],[.732,.128],[.821,.134]],
      {x:u*.423,z:v*.423,steps:12})
  }
  // Square external coping to circular bowl. Corresponding rays
  // hit the square and the hollow at the same angle.
  const draw=mouldings(p,380)
  const rings=[[.792,.542,true],[.843,.615,true],[.876,.594,true],[1.269,.594,true],[1.322,.618,true],
    [1.372,.579,true],[1.372,.431,false],[1.351,.401,false],[1.174,.366,false],[1.069,.312,false],[1.012,.169,false]]
  const point=([y,r,square],i)=>{
    const x=Math.cos(pi*i/24),z=Math.sin(pi*i/24),d=square?r/Math.max(Math.abs(x),Math.abs(z)):r
    return [x*d,y,z*d]
  }
  for(let i=0;i<48;i++){
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j]
      draw(stone,point(a,i),point(a,i+1),point(b,i+1),point(b,i))
    }
    draw(stone,point(rings.at(-1),i),point(rings.at(-1),i+1),[0,1.012,0])
  }
  for(let i=0;i<4;i++){
    const a=i*pi/2,f=placed(g,.595*Math.sin(a),.595*Math.cos(a),a,1.079)
    for(let j=-1;j<=1;j++){
      const u=j*.381
      roll(f,samples(36,t=>[u+.175*Math.sin(t*pi*2),.175*Math.cos(t*pi*2)]),
        [[-.014,-.005],[-.013,.011],[.013,.011],[.014,-.005]],bath)
      for(let h=0;h<34;h++){
        const b=2*pi*h/34
        f.ball(u+.175*Math.cos(b),.175*Math.sin(b),.013,.008,.008,.007,bath)
      }
    }
    for(const k of sides){
      const x=k*.047,y=k===1?.052:.086
      f.ball(x,y,.009,.018,.021,.014,stone)
      f.beam(x,y-.019,.009,x,-.036,.009,.045,bath)
      for(const t of sides)f.beam(x+t*.01,-.042,.009,x+t*.023,-.101,.007,.018,stone)
    }
    f.beam(-.039,.048,.017,.041,.085,.018,.015,stone)
  }
}

// William Godwin & Co. Compare Edmund Blok, SPC23a-226, for the pair
// of crossed keys and the Oxford Castle gateway in alternating squares.
// The placement of each group within the sanctuary is conjectural.
function sanctuaryTiles(m){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d'),red='#883622',ochre='#dfac5b'
  g.fillStyle='#392a20';g.fillRect(0,0,1024,1024)
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    g.save()
    g.translate((i+.5)*1024/6,(j+.5)*1024/6)
    g.scale(1024/1200,1024/1200)
    const ornament=(i===2||i===3)&&(j===2||j===3)
    g.fillStyle=ornament?red:['#953f26','#9c472e','#984527','#934126'][(i+3*j)%4]
    g.fillRect(-99,-99,198,198)
    if(ornament){
      g.fillStyle=ochre;g.strokeStyle=ochre;g.lineWidth=3
      g.strokeRect(-96,-96,192,192)
      g.beginPath();g.arc(0,0,91,0,pi*2);g.stroke()
      for(let k=0;k<4;k++){
        g.rotate(pi/2)
        g.beginPath()
        g.moveTo(0,-61);g.bezierCurveTo(40,-118,118,-40,61,0);g.stroke()
        g.beginPath();g.moveTo(0,-63);g.lineTo(0,-79);g.stroke()
        for(const a of [-1,1]){
          g.beginPath();g.ellipse(5*a,-71,5,2.25,-a*.68,0,pi*2);g.fill()
          g.beginPath();g.ellipse(78*a,-84,10,4,a*.51,0,pi*2);g.fill()
        }
      }
      if(i===j){
        for(const k of sides){
          g.save()
          g.rotate(k*pi/4)
          g.fillRect(-3,-67,6,123)
          for(let t=0;t<3;t++)g.fillRect(3,-64+10*t,18,6)
          g.fillRect(11,-64,4,23)
          g.beginPath();g.arc(0,68,11,0,pi*2);g.stroke()
          for(const a of [-1,1]){
            g.beginPath();g.arc(a*9,64,9,0,pi*2);g.stroke()
          }
          g.restore()
        }
      }else{
        for(const k of sides){
          for(let j=0;j<7;j++)for(let i=0;i<3;i++)if(j||i!==1)
            g.fillRect(k*41+10*(i-1)-4,-27+j*8,9,7)
          g.fillRect(k*41-18,-19,36,4)
        }
        for(let i=0;i<12;i++)for(let j=0;j<6;j++)
          if(i<2||Math.abs(j-2.5)>1||i<6&&Math.abs(j-2.5)>.5)
            g.fillRect(-26+9*j,-35+i*6,8,5)
        for(let i=0;i<5;i++)g.fillRect(-24+11*i,-42,6,8)
        g.beginPath();g.arc(0,2,12,pi,2*pi);g.lineTo(12,36);g.moveTo(-12,2);g.lineTo(-12,36);g.stroke()
        for(let j=0;j<3;j++){
          g.beginPath()
          for(let i=0;i<=92;i++)g.lineTo(i-46,41+j*6+2*Math.sin(i*.34))
          g.stroke()
        }
      }
    }
    g.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(2,5)
  map.anisotropy=4
  const tile=new T.Mesh(new T.PlaneGeometry(2.737,6.842),new T.MeshLambertMaterial({map}))
  tile.rotation.x=-pi/2
  tile.position.set(0,.114,6.84)
  m.add(tile)
}
