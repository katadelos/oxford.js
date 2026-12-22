// St Peter-in-the-East crypt, 1910. G. Gwilt's plan, Picture Oxon
// POX0079256 (1818), gives five by three groined bays. POX0108872
// (1968) shows broad transverse arch bands, plain webs and square wall
// responds. Taunt, March 1909, POX0096379, 6390, 6402, 6413 and 6424:
// cushion capitals with scales, palmettes and birds. Their order and
// worn details are inferred, as are the dimensions of the mouldings.
import {Color} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {loft,revolve,samples} from '../architecture/geometry/surfaces.js'
import {subtractPlan} from '../architecture/roofs/roofPlanes.js'

const pitch=2.254,rows=[-1.04,-3.08,-5.66,-7.70]
const west=24.84,spring=-1.03,rise=1.23
const ash=new Color('#b8a483'),edge=new Color('#cbb893'),shade=new Color('#948062')
const web=new Color('#d1c3a8'),band=new Color('#c2b190')
const stair=[[31.72,-1.85],[32.87,-1.85],[32.87,0],[31.72,0]]
const ring=(y,r)=>[[-r,y,-r],[-r,y,r],[r,y,r],[r,y,-r]]

// Roll the circular shaft into four cheeks below the abacus. Superellipse
// sections retain a rounded arris where the foliage wraps the corners.
function column(f){
  loft(f,ash,[[-2.795,.285],[-2.684,.285],[-2.639,.237],[-2.592,.237],[-2.55,.196]]
    .map(([y,r])=>ring(y,r)),{smooth:false,caps:true,range:185})
  revolve(f,ash,[[-2.56,.197],[-2.535,.216],[-2.509,.211],[-2.481,.162],
    [-1.617,.156],[-1.599,.184],[-1.576,.198],[-1.551,.187],[-1.54,.166]],
    {steps:16,creases:[3,4,7],range:185})
  const levels=[[-1.54,.166,2],[-1.482,.186,2.45],[-1.302,.232,3.6],
    [-1.231,.242,6],[-1.181,.242,10]]
  loft(f,ash,levels.map(([y,r,p])=>samples(24,t=>{
    const a=2*t*pi,c=Math.cos(a),s=Math.sin(a)
    const d=r/(Math.abs(c)**p+Math.abs(s)**p)**(1/p)
    return [c*d,y,s*d]
  },true)),{range:185})
  loft(f,edge,[[-1.192,.247],[-1.152,.278],[-1.123,.298],[-1.055,.298],[spring,.282]]
    .map(([y,r])=>ring(y,r)),{smooth:false,caps:true,range:185})
}

// Relief on one face of a bell. Four facets meet on each folded leaf,
// with an incised central vein and a little forward curl under the lip.
function leaf(draw,x,y,w,h,lean){
  const points=[[0,.14,.003],[.36,.74,.031],[.78,1,.043],[1,.13,.023]]
  const path=points.map(([t,d,z])=>{
    const b=y+t*h,u=x+lean*t,v=.18+.187*(b+1.54)+z
    return [[u-w*d,b,v-.031],[u,b,v],[u+w*d,b,v-.031]]
  })
  for(let j=1;j<path.length;j++){
    const [a,b,c]=path[j-1],[d,e,f]=path[j]
    draw(ash,a,b,e,d)
    draw(edge,b,c,f,e)
  }
}

function foliage(f,scales){
  const draw=mouldings(f,85)
  if(scales){
    for(let row=0;row<3;row++){
      const count=4+row
      for(let i=0;i<count;i++)
        leaf(draw,(i-(count-1)/2)*.077,-1.527+.093*row,.047,.123,0)
    }
  }else{
    for(const k of sides){
      leaf(draw,.033*k,-1.537,.052,.309,.097*k)
      leaf(draw,.095*k,-1.47,.046,.218,.102*k)
      leaf(draw,.044*k,-1.397,.039,.192,-.016*k)
    }
  }
}

// Four sectors form each cross vault. Opposite webs use the same
// elliptic section and meet at a sharp diagonal, without raised ribs.
// The soffit is planar within each strip so the stair cut has the
// same elevation on both sides of every clipped edge.
function cell(draw,x,z,a,b,atStair){
  for(const transverse of [true,false])for(const k of sides)for(const sign of sides){
    const point=(t,u)=>transverse?[x+a*t,z+b*u]:[x+a*u,z+b*t]
    const line=t=>point(sign*t,k*t)
    const rim=t=>point(sign*t,k)
    for(let i=0;i<10;i++){
      const p=i*pi/20,q=(i+1)*pi/20
      const t=Math.sin(p),v=Math.sin(q)
      const outline=[line(t),rim(t),rim(v)]
      if(i<9)outline.push(line(v))
      const height=([X,Z])=>{
        const s=sign*(transverse?(X-x)/a:(Z-z)/b)
        return spring+rise*(Math.cos(p)+(s-t)*(Math.cos(q)-Math.cos(p))/(v-t))
      }
      const pieces=atStair?subtractPlan(outline,stair).scraps:[outline]
      for(const part of pieces){
        const path=part.map(p=>[p[0],height(p),p[1]])
        for(let j=2;j<path.length;j++)draw(web,path[0],path[j-1],path[j])
        if(!atStair)continue
        for(const [j,A] of path.entries()){
          const B=path[(j+1)%path.length],midX=(A[0]+B[0])/2,midZ=(A[2]+B[2])/2
          const side=Math.abs(A[0]-B[0])<1e-6&&midZ>=-1.85001&&
            (Math.abs(midX-31.72)<1e-6||Math.abs(midX-32.87)<1e-6)
          const end=Math.abs(A[2]-B[2])<1e-6&&Math.abs(midZ+1.85)<1e-6&&midX>=31.72&&midX<=32.87
          if(side||end)draw(ash,A,B,[B[0],.25,B[2]],[A[0],.25,A[2]])
        }
      }
    }
  }
}

function arch(f,half){
  // The outer bed dies into the web, with a narrow bevel on the
  // underside. Set the spring back over the capital at either end.
  const sections=samples(20,t=>{
    const a=t*pi,c=Math.cos(a),s=Math.sin(a)
    return [[0,-.104],[.139,-.104],[.16,-.079],[.16,.079],[.139,.104],[0,.104]]
      .map(([d,z])=>[(half-d)*c,spring+(rise-d)*s,z])
  })
  loft(f,band,sections,{closed:false,smooth:false,range:185})
}

function respond(f,atStair){
  const x=atStair?.067:0,w=atStair?.344:.49
  f.box(x,-1.976,.086,w-.082,1.606,.172,'#b9a686')
  f.box(x,-2.67,.114,w,.228,.228,'#ac977b')
  f.box(x,-1.129,.119,w,.198,.238,'#c6b18e')
  f.box(x,-1.243,.103,w-.041,.068,.206,'#b29d7d')
}

export function cryptVault(root){
  const draw=mouldings(root,185),columns=[],scales=[],leaves=[]
  for(let i=0;i<=5;i++){
    const x=west+pitch*i
    for(const [j,z] of rows.entries()){
      if(i>0&&i<5&&j>0&&j<3){
        columns.push({x,z})
        for(let k=0;k<4;k++)((i+j+k)%3?leaves:scales).push({x,z,yaw:k*pi/2})
      }else if(i>0&&i<5)respond(face(root,x,z,j===0?pi:0),i===3&&j===0)
      else if(j>0&&j<3)respond(face(root,x,z,i===0?pi/2:-pi/2),false)
      if(i<5&&j<3){
        const b=(z-rows[j+1])/2
        cell(draw,x+pitch/2,z-b,pitch/2,b,i===3&&j===0)
      }
      if(i<5&&!(i===3&&j===0))arch(face(root,x+pitch/2,z),pitch/2)
      if(j<3)arch(face(root,x,(z+rows[j+1])/2,pi/2),(z-rows[j+1])/2)
    }
  }
  repeatRelief(root,columns,column)
  repeatRelief(root,leaves,f=>foliage(f,false))
  repeatRelief(root,scales,f=>foliage(f,true))
}
