import {axis,row} from './coachMetal.js'
import {black,gold,iron,ivory,oak,red,sides,trim} from './coachGear.js'
import {leather,tan} from './coachTrim.js'

// The lights, raised fields and basket rim have quite different sections
// but all turn continuously round a small, radiused inside corner.
function rectangle(a,b,h,H,r){
  const points=[]
  for(const [i,x,y] of [[0,b-r,H-r],[1,a+r,H-r],[2,a+r,h+r],[3,b-r,h+r]]){
    for(let j=0;j<=4;j++){
      const t=(i+j/4)*Math.PI/2
      points.push([x+r*Math.cos(t),y+r*Math.sin(t)])
    }
    if(i%2)for(let j=1;j<9;j++)points.push([i===1?a:b,i===1?H-r-j*(H-h-2*r)/9:h+r+j*(H-h-2*r)/9])
  }
  return points
}

export function moulding(s,k,face,a,b,h,H,r,profile){
  const ring=(d,z)=>rectangle(a+d,b-d,h+d,H-d,Math.max(.003,r-d)).map(([x,y])=>face(x,y,z))
  let previous
  for(const [d,z,colour] of profile){
    const line=ring(d,z)
    if(previous)s.sheet(colour,k>0?[previous,line]:[line,previous],true)
    previous=line
  }
}

// Turrill's blue body and red lining (NT 582146), Forder's sparse
// white lining (NT 272938.1). Let the colour sit on the bead, leaving
// a dark line between the raised section and the flat panel.
export function quarter(s,k,body,hansom,a,b,width){
  const face=(x,y,z)=>[x,y,k*(width(y)+z)]
  const colour=hansom?ivory:red
  moulding(s,k,face,a+.023,b-.023,.882,1.486,.075,[
    [0,-.003],[.006,.006,black],[.013,.012,body],[.021,.014,body],
    [.027,.014,colour],[.03,.011,body],[.035,.004,black],[.041,.002,body]])
  // The bottom rail pitches back under the sill. Keep a shadow at
  // each end where the leather-faced stile closes against it.
  for(const [y,r,c] of [[.839,.016,black],[.861,.003,colour],[1.502,.01,body]])
    s.bar(face(a,y,.004),face(b,y,.004),r,c)
  for(const x of [a+.008,b-.008])
    s.pipe(row(10,t=>face(x,.849+t*.646,.003)),.01,black,7,12)
  if(!hansom&&a>0){
    // Rising hinge, two leaves let into the moulding and three
    // knuckles. Its pin is accessible from the top.
    for(const y of [.982,1.355]){
      const p=face(a-.003,y,.013)
      for(const d of sides){
        s.box(p[0]+.024*d,y,p[2],.052,.047,.012,trim)
        for(const h of [-.013,.013])s.ball(p[0]+.036*d,y+h,p[2]+k*.008,.004,.004,.003,gold)
      }
      for(const j of [-1,0,1])
        s.turn(p,axis.y,gold,[[-.014+j*.03,.01],[-.011+j*.03,.014],[.012+j*.03,.014],[.014+j*.03,.011]],12)
      s.bar([p[0],y-.049,p[2]],[p[0],y+.049,p[2]],.009,iron)
    }
  }
}

const taffeta='#485568',silk='#263853',blue='#193051'

// NT 272873, internal trimming. Spring blinds in dark blue taffeta.
// The two different drops and the disposition of folds are inferred.
// The fixed bar remains level even as the loose trim scallops below it.
function blind(s,a,b,k,drop){
  const top=2.123,hem=top-drop
  const z=k*.579
  s.bar([a,top,z],[b,top,z],.027,silk,16)
  const pt=(t,q)=>{
    const u=t*12*Math.PI,ripple=Math.cos(u)
    return [a+(b-a)*t,top-q*drop-.009*q*q*(1-ripple),z-k*(.016+.008*q*Math.sin(u)),
      .79+.18*Math.cos(u-.6)]
  }
  const folds=row(4,q=>row(60,t=>pt(t,q)))
  const lining=folds.map(line=>line.map(([x,y,z,f])=>[x,y,z-k*.003,f]))
  s.sheet(taffeta,k>0?folds.reverse():folds)
  s.sheet(silk,k>0?lining:lining.reverse())
  s.pipe(row(36,t=>pt(t,1)),.005,silk,6,54)
  const x=(a+b)/2
  s.bar([x,hem,z-.016*k],[x,hem-.061,z-.031*k],.003,trim)
  s.turn([x,hem-.066,z-.031*k],axis.y,gold,[[-.015,.008],[0,.009],[.006,.004]],10)
  for(let j=-2;j<=2;j++)s.bar([x+j*.006,hem-.116,z-.034*k],
    [x+j*.003,hem-.077,z-.031*k],.004,taffeta,6)
}

export function sideLight(s,k,hansom,a,b,drop){
  const face=(x,y,r)=>[x,y,k*(.616+r)]
  const h=1.562,H=2.14
  // Moulded ash sash, black rubber bed and a turned brass lift.
  moulding(s,k,face,a,b,h,H,.05,[[0,-.025],[0,.019,black],
    [.008,.026,oak],[.016,.027,hansom?tan:blue],[.022,.023,trim],
    [.025,.017,oak],[.031,.007,black],[.031,-.016,black],[0,-.025,oak]])
  s.pane([[face(a+.024,h+.024,0),face(b-.024,h+.024,0)],
    [face(a+.024,H-.024,0),face(b-.024,H-.024,0)]])
  if(!hansom)blind(s,a,b,k,drop)
  const mid=(a+b)/2
  for(const d of sides){
    const x=mid+.052*d
    s.box(x,h+.017,k*.591,.022,.033,.014,trim)
    s.bar([x,h+.02,k*.585],[x,h+.029,k*.558],.006,gold)
  }
  s.bar([mid-.055,h+.029,k*.558],[mid+.055,h+.029,k*.558],.007,gold)
}

// Science Museum Group co25602, Forder hansom c.1887–1900. Set the
// retractable light up at the roof, clear of turning doors. Turrill's
// brougham (NT 582146) has one broad, undivided front light.
export function frontLight(s,hansom){
  const point=hansom?(z,h,d)=>[.725-(h-1.55)*.94,2.088+(h-1.55)*.052+d,z]:
    (z,h,d)=>[.696+d,h,z]
  const a=-.579,b=.579,low=1.55,top=2.103
  moulding(s,-1,point,a,b,low,top,.036,[[0,-.018],[0,.027,black],
    [.008,.031,oak],[.017,.028,trim],[.025,.008,black],[.025,-.019,oak],[0,-.018,leather]])
  s.pane([[point(a+.022,low+.024,0),point(b-.022,low+.024,0)],
    [point(a+.022,top-.024,0),point(b-.022,top-.024,0)]])
  for(const side of sides){
    const z=side*.512
    const p=point(z,hansom?low:top,0)
    s.turn(p,axis.z,gold,[[-.042,.016],[-.039,.022],[.039,.022],[.042,.016]],12)
    if(hansom){
      const tip=point(z,top-.025,.01)
      s.bar(tip,[.526,2.163,z],.009,iron)
      s.bar([.526,2.163,z],[.698,2.108,z],.008,trim)
      s.ring([.526,2.163,z],axis.z,.015,.005,gold,12,6)
    }
  }
}

// NT 582146 records staples for a lost roof basket. Reconstruct a low,
// removable ash rack on the four staple centres. The open frame leaves
// the roof and each saddle block visible through the longitudinal laths.
export function roofRack(s,skin){
  const mid=-.065
  for(const x of [-.623,.493]){
    for(const k of sides){
      const [,y,z]=skin(x,k*.551)
      s.box(x,y+.033,z,.079,.064,.063,leather)
      const foot=y+.065
      s.box(x,(2.39+foot)/2,z,.081,2.39-foot,.048,oak)
      s.pipe([[x,y+.013,z+k*.031],[x,2.432,z+k*.036],[x,2.441,z],
        [x,2.433,z-.036*k],[x,y+.013,z-.031*k]],.009,leather,6,12)
      s.box(x,2.408,z+.042*k,.039,.042,.011,trim)
      s.box(x,2.408,z+.049*k,.021,.026,.008,leather)
    }
    s.box(x,2.392,0,.066,.033,1.126,oak)
  }
  for(let i=-4;i<=4;i++){
    const z=i*.107
    s.box(mid,2.415,z,1.255,.021,.068,oak)
    for(const x of [-.623,.493])s.ball(x,2.426,z,.007,.003,.007,trim)
  }
  for(const y of [2.425,2.52,2.553]){
    const rim=rectangle(-.716,.586,-.543,.543,.109).map(([x,z])=>[x,y,z])
    s.pipe(rim,y===2.52?.007:.013,y===2.553?oak:iron,8,88,true)
  }
  for(const k of sides){
    for(const x of [-.59,-.282,.151,.457])
      s.turn([x,2.426,k*.543],axis.y,iron,[[0,.018],[.014,.019],[.024,.009],[.11,.009],[.128,.014]],10)
    for(const z of [-.36,0,.36])
      s.bar([mid+.651*k,2.424,z],[mid+.651*k,2.553,z],.009,iron)
  }
}
