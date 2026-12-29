import {pi,both,row,arc,axis,brass,patina,iron,ash,oak,glass} from './bullnoseMetal.js'

function stud(b,p,k,r=.014){
  b.turn(p,[k,0,0],brass,[[-.019,r],[.005,r],[.008,r*1.15],[.012,r],[.017,r*.52],[.017,0]],14)
}

// The three bows lower behind the rear seat on the Ghost. Tension
// straps pinch in the canvas cover over the bundled hood sticks.
function lowered(b,c){
  const {side:w,end,hood,metal}=c
  const back=end+.092
  for(const k of both){
    const root=[k*(w+.013),1.26,end-.795]
    for(let i=0;i<3;i++){
      const z=back-i*.043,y=1.301+i*.041
      b.pipe([root,[k*(w+.061),y-.044,z-.326],[k*(w+.039),y,z-.103],
        [k*(w-.041),y,z],[0,y,z]],.011,ash)
    }
    stud(b,root,k,.022)
    b.bar([root[0],root[1],root[2]],[k*(w+.044),1.102,end-.567],.009,metal)
    stud(b,[k*(w+.041),1.102,end-.567],k)
    const rings=row(36,t=>{
      const u=t*2,angle=pi/2*Math.max(0,Math.min(1,(u-.628)/.591))
      const dx=Math.cos(angle),dz=Math.sin(angle)
      const x=w+.046-.25*(1-dx)-Math.max(0,u-1.219)*(w-.204)/.781
      const z=back-.249*(1-dz)-Math.max(0,.628-u)*.762
      return arc(24,a=>{
        const fold=.009*Math.sin(t*20+3*a)+.004*Math.sin(t*18-8*a)
        const seam=Math.cos(7*a-3*t),scale=.4+.6*Math.min(1,t*16)
        const r=scale*(.077+fold+.005*seam)*Math.cos(a)
        return [k*(x+r*dx),1.358+.047*t+(.111+fold)*Math.sin(a)*scale,z+r*dz,.948+.06*seam]
      })
    })
    b.sheet(hood,rings,true)
    b.sheet(hood,[rings[0],rings[0].map(()=>[k*(w+.046),1.358,end-.633])],true)
    for(const j of [2,11,30])b.pipe(rings[j],.004,hood,7,38,true)
    b.pipe(rings.map(r=>r[1]),.0022,hood,6,44)
  }
}

// A real opening under the hood. Each of the low bows pivots at the
// same point beside the rear bench. A tensioning strap picks up the
// front corner of the hood and runs forward to the windscreen.
function raised(b,c){
  const {end,side:w,roof,hood,driver,rear}=c
  const start=driver[2]-.35,rearZ=end-.131
  const stations=[[start,roof-.071],[driver[2]+.224,roof-.009],[rear[2]-.387,roof],
    [rearZ,roof-.024],[end,roof-.063]]
  const height=(v,u)=>v-.046*u**6
  const at=(z,h,u)=>[u*(w+.024),height(h,u),z]
  const ribs=[]
  for(let i=1;i<stations.length;i++){
    const [[a,h],[d,v]]=[stations[i-1],stations[i]]
    for(let j=0;j<7;j++){
      const t=j/7
      ribs.push([a+t*(d-a),h+t*(v-h)-.013*Math.sin(pi*t)])
    }
  }
  ribs.push(stations.at(-1))
  b.sheet(hood,ribs.map(([z,h])=>row(30,t=>at(z,h,2*t-1))))
  for(const [z,h] of stations){
    const rib=row(28,t=>at(z,h-.013,t*2-1))
    b.pipe(rib,.012,ash,9,36)
    b.pipe(row(28,t=>at(z,h,t*2-1)),.004,hood,6,36)
  }
  for(const k of both){
    const root=[k*(w+.032),1.298,rear[2]-.362]
    b.bar(root,[k*(w+.012),1.227,rear[2]-.422],.011,iron)
    stud(b,root,k,.021)
    for(const [z,h] of stations.slice(1,4)){
      const p=at(z,h-.013,k)
      b.bar(root,p,.012,ash)
      stud(b,p,k)
    }
    b.pipe([at(start,roof-.087,k),[k*(w+.026),roof-.138,driver[2]+.139],
      at(stations[1][0],stations[1][1]-.011,k)],.008,iron)
    b.bar([k*(w-.019),1.898,c.dash+.072],at(start,roof-.091,k),.006,patina)
    const line=ribs.map(([z,h])=>at(z,h,k))
    b.sheet(hood,line.map(([x,y,z])=>[[x,y,z],[x,y-.053,z,.75]]))
    b.pipe(line.map(([x,y,z])=>[x,y-.053,z]),.0045,hood)
    b.sheet(hood,row(14,t=>{
      const d=end-.201-.16*t
      return [[k*(w+.022),1.276+(roof-1.37)*t,end],[k*(w+.036),1.276+(roof-1.37)*t,d]]
    }))
  }
  rearWindow(b,c,1.279,roof-.107,w+.023,.183,.14)
}

function rearWindow(b,c,sill,eaves,w,r,h){
  // Rear window edged in a welt. Quarter seams run up to the top bow.
  const z=c.end,y=(sill+eaves)/2
  const part=(x1,x2,y1,y2,colour)=>b.sheet(colour,[x1,x2].map(x=>[[x,y1,z],[x,y2,z]]))
  const rise=c.open?.046:.038
  b.sheet(c.hood,row(32,t=>{
    const u=t*2-1
    return [[w*u,eaves,z],[w*u,(c.open?eaves+rise:c.roof)-rise*u**6,z]]
  }))
  b.pipe(row(32,t=>{
    const u=t*2-1
    return [w*u,(c.open?eaves+rise:c.roof)-rise*u**6,z]
  }),.007,c.hood)
  part(-w,w,sill,y-h,c.hood)
  part(-w,w,y+h,eaves,c.hood)
  part(-r,r,y-h,y+h,glass)
  for(const k of both){
    part(k*r,k*w,y-h,y+h,c.hood)
    b.bar([k*r,y-h,z],[k*r,y+h,z],.008,iron)
    b.bar([-r,y+k*h,z],[r,y+k*h,z],.008,iron)
    b.pipe([[k*w,sill,z],[k*(w+.003),y,z],[k*w,eaves,z]],.005,c.hood)
    for(const x of [k*(r-.016),k*(r-.062)]){
      b.ball([x,y+k*h,z+.006],.0037,patina)
    }
  }
}

// A short rigid roof over the doors. Behind this the leather quarter
// folds on the landau irons. The Renault has no forward roof pillars.
function landau(b,c){
  const {side:w,end,driver,dash,roof,small,hood,lining,metal,panel}=c
  const start=driver[2]+.279,joint=start+(small?.61:.759)
  const forward=small?dash+.108:dash-.08,low=small?1.312:1.373,head=roof-.067
  const sash=small?panel:oak
  const point=(u,t)=>{
    const z=forward+(end-forward)*t
    const v=Math.max(0,(start-z)/(start-forward)),s=Math.max(0,(z-joint)/(end-joint))
    const y=roof-.038*u**6-(small?.173:.026)*v**1.68-.016*Math.sin(pi*s)+.003*Math.sin(33*t)*s
    return [(w+.029)*u,y,z]
  }
  b.sheet(hood,row(36,t=>row(30,v=>point(v*2-1,t))))
  for(const t of [0,.12,.42,.69,.96,1]){
    b.pipe(row(24,v=>point(v*2-1,t)),.0095,t===0?metal:hood)
  }
  const bottom=low+(small?.157:.042)
  b.box(0,(driver[1]+.277+c.frame)/2,start,2*w,driver[1]+.277-c.frame,.05,panel)
  b.box(0,(bottom+driver[1]+.277)/2,start,2*w,bottom-driver[1]-.277,.04,sash)
  // The foot rail and the leather grip across the partition both
  // finish in brass brackets set into the timber below the glazing.
  for(const k of both){
    const x=(w-.147)*k
    b.bar([x,bottom-.059,start],[x,bottom-.059,start+.112],.012,brass)
    b.bar([x,.704,start],[x,.714,start+.18],.011,iron)
    b.turn([x,bottom-.059,start+.108],[k,0,0],brass,[[-.034,.021],[.019,.021],[.026,0]],16)
  }
  b.bar([w-.147,bottom-.059,start+.108],[.147-w,bottom-.059,start+.108],.018,c.hide)
  b.bar([w-.147,.714,start+.18],[.147-w,.714,start+.18],.018,iron)
  b.box(0,(head+bottom)/2,start,w*2-.02,head-bottom,.008,glass)
  for(const y of [bottom,head])b.box(0,y,start,2*w,.046,.048,sash)
  for(const k of both){
    const x=k*w
    const edge=row(36,t=>point(k,t))
    const hem=edge.map(([u,y,z])=>{
      const d=Math.max(0,(start-z)/(start-forward))
      return [u,y-.042-(small?.241:.184)*Math.exp(-d*7)*(z<start?1:0),z]
    })
    b.sheet(hood,edge.map((p,i)=>[p,hem[i]]))
    b.pipe(edge,.007,metal,8,47)
    b.pipe(hem,.005,hood,6,47)
    b.pipe([[x,head,start],[x,head+.024,joint],[x,head,end]],.022,sash)
    b.box(x,(low+head)/2,start,.061,head-low,.065,sash)
    b.box(x,(low+head)/2,joint,.059,head-low,.061,sash)
    b.box(x,(bottom+low)/2,(joint+start)/2,.041,bottom-low+.018,joint-start,sash)
    b.box(x,(bottom+head)/2,(joint+start)/2,.009,head-bottom,joint-start,glass)
    // Separate rebated frame and inside sliding drop-light channels.
    for(const d of both){
      for(const y of [bottom,head]){
        b.box(x+d*.018,y,(joint+start)/2,.027,.039,joint-start,sash)
        b.bar([x+d*.032,y,start],[x+d*.032,y,joint],.003,lining)
      }
      for(const z of [start+.039,joint-.039]){
        b.box(x+d*.014,(bottom+head)/2,z,.024,head-bottom,.029,sash)
        b.bar([x+d*.028,bottom,z],[x+d*.028,head,z],.003,lining)
      }
    }
    if(!small){
      // The Daimler occupants draw the side light down on a leather
      // strap. The short twisted silk loop is the door pull.
      const u=x-k*.055,z=(start+joint)/2
      b.sheet(c.hide,row(14,t=>{
        const v=bottom-.409*t,d=.036*Math.sin(t*pi)
        return [[u-k*d,v,z-.018],[u-k*d,v,z+.018]]
      }))
      for(let j=1;j<=6;j++)b.ring([u-k*(.002+.036*Math.sin(j*pi/7)),bottom-.409*j/7,z],axis.x,.004,.0014,brass,10,5)
      b.bar([x,bottom-.408,z],[u,bottom-.408,z],.009,brass)
      b.bar([x,bottom,z],[u,bottom,z],.013,brass)
      for(const d of both){
        b.pipe(row(36,t=>{
          const f=.054*Math.sin(pi*t)
          return [u-k*f+.003*d*Math.cos(t*24*pi),low-.075-f+.003*d*Math.sin(t*24*pi),
            start+.083+t*.208]
        }),.0043,d<0?c.hide:c.lining,6,47)
        b.bar([x,low-.075,start+.187+d*.104],[u,low-.075,start+.187+d*.104],.011,brass)
      }
    }
    const p=(u,v,r=0)=>[x+k*(.023+r),low+v*(head-low),joint+u*(end-joint)]
    b.sheet(hood,row(21,t=>row(14,v=>p(t,v,.006*Math.sin(v*13+t*2)*t))))
    b.pipe([p(0,1),p(0,0),p(.23,0),p(.87,0),p(1,0)],.007,lining)
    const elbow=p(.53,.566,.034)
    b.pipe([p(0,.916,.034),p(.29,.867,.034),p(.419,.732,.034),elbow],.012,iron)
    b.pipe([elbow,p(.694,.26,.034),p(.845,.173,.034),p(.961,.152,.034)],.013,iron)
    for(const q of [elbow,p(0,.916,.034),p(.961,.152,.034)]){
      b.turn(q,[k,0,0],iron,[[-.041,.011],[.006,.021],[.01,.021],[.013,0]],16)
      stud(b,q,k,.009)
    }
    b.pipe([[x,head-.203,start],[x,head-.123,start-.121],[x,head-.046,start-.301],
      [x,head-(small?.155:.016),forward]],.009,iron)
    if(!small){
      b.bar([x,head,start],[x,low,start],.012,brass)
      b.pipe([[x,low+.204,start],[x+k*.051,low+.255,start-.053],
        [x+k*.052,low+.438,start-.053],[x,low+.488,start]],.008,metal)
    }
  }
  rearWindow(b,c,low,head,w+.022,small?.138:.204,.126)
}

export function hood(b,c){
  if(c.ghost)lowered(b,c)
  else if(c.open)raised(b,c)
  else landau(b,c)
}
