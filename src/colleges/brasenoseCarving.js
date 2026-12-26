import {carving} from '../architecture/ornament/relief.js'
import {Color} from 'three'
import {face,sides,pi} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {archPath} from '../architecture/profiles.js'

// BNC Library, Gargoyles, Grotesques and Statues, photographs of the
// New Tower and New Lodge. Stone supporters on the extrados. Only the
// escutcheon and little flanking shields read as coloured from the High.
// Tinctures follow the surviving work, extent of 1914 gilding unknown.
const pale='#d8c29f',deep='#998163',dark='#574936',gold='#c39542'
const carved=tint=>({ornament:tint})
function shield(f,x,y,z,r,colours){
  const {plane,bevel}=stoneTrace(mouldings(face(f,x,z),250))
  const outline=[[-1,1.13],[0,.98],[1,1.13],[.94,-.36],[.69,-.84],[0,-1.22],[-.69,-.84],[-.94,-.36]]
  const scale=s=>outline.map(([a,b])=>[a*r*s,y+b*r*s])
  bevel(new Color(deep),scale(1),-.17,scale(1),0)
  plane(new Color(gold),0,scale(1))
  const p=scale(.87),m=[0,y],l=[-r*.84,y],u=[r*.84,y]
  for(const [i,q] of [[p[0],p[1],m,l],[p[1],p[2],u,m],[l,m,p[5],p[6],p[7]],[m,u,p[3],p[4],p[5]]].entries())
    plane(new Color(colours[i]),.009,q)
  for(const k of sides)for(let i=0;i<3;i++)
    f.beam(x+k*r*.72,y+r*(.16+i*.29),z+.023,x+k*r*.22,y+r*(.23+i*.29),z+.023,.092*r,carved(gold))
}

function smallOval(f,x,y,z,w,h,d,colour){
  carving(f,{colour,range:135}).oval(x,y,z,w,h,d,6)
}
function supporter(f,k){
  const lion=k<0
  const oval=(x,y,z,w,h,d,c=pale)=>smallOval(f,k*x,y,z,w,h,d,c)
  const line=(x,y,u,v,r,c=pale,z=.48)=>f.beam(k*x,y,z,k*u,v,z,r,carved(c))
  oval(1.22,4.92,.44,.46,.205,.171)
  oval(1.51,4.91,.46,.222,.242,.177)
  line(1.24,4.91,.94,5.27,.28)
  oval(.95,5.31,.48,.175,.206,.171)
  oval(.803,5.29,.51,.172,.086,.12)
  oval(.913,5.36,.633,.028,.024,.017,dark)
  oval(.683,5.31,.591,.037,.036,.033,deep)
  line(1.025,5.405,1.072,5.583,.078)
  if(lion){
    for(let i=0;i<8;i++)oval(1.02+.125*Math.cos(i*.53),5.251+.237*Math.sin(i*.53),.57,.08,.105,.078,deep)
    for(let i=-1;i<2;i++)line(.93+i*.08,5.47,.93+i*.105,5.59,.052)
    line(.794,5.49,1.062,5.49,.062)
  }else{
    line(.898,5.447,.621,5.815,.052)
    for(let i=0;i<5;i++)line(1.062+i*.047,5.39-i*.065,1.22+i*.061,5.31-i*.075,.057,deep)
  }
  // Hocks bend away from the body. Feet follow the falling stone bed.
  for(const [a,b,c,d,e,g] of [[1.52,4.94,1.68,4.66,1.58,4.36],[1.45,4.85,1.32,4.59,1.16,4.56],
    [1.08,5.03,.83,4.89,.58,5.08],[1.04,5.09,.75,5.12,.56,5.4]]){
    line(a,b,c,d,.117)
    line(c,d,e,g,.076)
    oval(e-.045,g,.492,.099,.052,.066)
  }
  const tail=[[1.59,5],[1.81,4.92],[1.97,5],[1.99,5.17],[1.87,5.24],[1.72,5.19],[1.64,5.32],[1.71,5.48]]
  tail.slice(1).forEach(([a,b],i)=>line(...tail[i],a,b,.042))
  oval(1.71,5.5,.493,.062,.103,.056)
}
export function royalArms(f){
  f.part('royal-arms',{kind:'relief',x:0,y:5.31,z:.45,width:4.27,height:2.24})
  for(const k of sides){
    // Bed the projecting feet back into the arch extrados.
    const bed=carving(f,{colour:deep,range:180})
    bed.slab([[.12*k,4.49],[.78*k,4.398],[1.66*k,4.059],[1.66*k,4.359],[1.09*k,4.581],[.12*k,4.765]],.008,.466,.027)
    supporter(f,k)
    shield(f,k*1.99,5.65,.485,.181,k<0?['#ad722e','#48536a','#394667','#bba465']:['#6d7770','#ded2af','#ded2af','#6d7770'])
    f.beam(k*.09,4.54,.43,k*1.62,4.06,.35,.14,carved('#bcaa8c'))
    f.beam(k*.48,5.83,.58,k*.24,6.07,.66,.108,carved(pale))
  }
  shield(f,0,5.33,.724,.424,['#924831','#b28b44','#3f5060','#89462d'])
  for(const [y,r,R,h] of [[5.91,.204,.287,.131],[6.064,.26,.206,.192],[6.207,.304,.22,.096]])
    f.cyl(0,y,.672,r,R,h,carved(deep),10)
  for(let i=-2;i<=2;i++)f.ball(i*.118,6.29,.768,.054,.084,.061,carved(pale))
}


export function mask(f,x,y,z){
  const oval=(a,b,c,w,h,d,t=pale)=>smallOval(f,x+a,y+b,z+c,w,h,d,t)
  oval(0,0,0,.119,.15,.109)
  oval(0,-.02,.101,.029,.058,.035)
  oval(0,-.078,.086,.041,.009,.01,deep)
  for(const k of sides){
    oval(.047*k,.018,.095,.024,.015,.013,dark)
    oval(.057*k,.046,.092,.052,.019,.021)
    oval(.111*k,.02,.01,.042,.092,.074,deep)
    f.beam(x+k*.122,y+.113,z,x+k*.22,y+.17,z-.11,.069,carved(pale))
  }
}

// Two bays. The ribs die into the same springing as the through portal.
// The shallow brick webs follow the barrel section between the ribs.
export function lodge(f,d,r){
  const head=archPath(0,3.03,r,1.37,true,12)
  const draw=mouldings(f,230)
  for(let i=1;i<head.length;i++){
    const [x,y]=head[i-1],[a,b]=head[i]
    for(let j=0;j<30;j++){
      const z=-j*d/30,t=-(j+1)*d/30
      draw(new Color(j%3?'#a65f43':'#c6ad89'),[x,y-.023,z],[a,b-.023,z],[a,b-.023,t],[x,y-.023,t])
    }
    for(const z of [-.22,-d/2,.22-d])f.beam(x,y-.08,z,a,b-.08,z,.148,pale)
    for(const k of sides)for(const mid of [-d/4,-3*d/4]){
      const at=u=>mid+k*u*d/(4*r)
      f.beam(x,y-.083,at(x),a,b-.083,at(a),.119,carved(pale))
    }
  }
  for(const mid of [-d/4,-3*d/4]){
    f.cyl(0,4.24,mid,.29,.338,.203,carved(deep),12)
    for(let i=0;i<10;i++)f.ball(.243*Math.cos(i*pi/5),4.167,mid+.243*Math.sin(i*pi/5),.077,.07,.077,carved(pale))
    f.beam(0,4.31,mid-d/4,0,4.31,mid+d/4,.117,trimStone)
  }
  for(const k of sides){
    const g=face(f,k*r,-d/2,-k*pi/2)
    for(const x of [0,k*(d/2-.36)]){
      g.box(x,2.87,.078,.324,.34,.208,carved('#bcaa8c'))
      mask(g,x,2.69,.171)
    }
    g.box(0,.22,.023,d,.25,.072,deep)
  }
}
const trimStone=carved(pale)
