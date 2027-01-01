import {row,axis} from '../activity/coachMetal.js'
import {pitch,tar,iron,cream,red,gold,elm,oak,rope,both} from './boatGear.js'

// IWA Historic Narrow Boat Features §§12–13 and the Saturn Project Hold
// Factsheet. Three beams with chains under. The front carries the boxmast.
// A lowered running plank over the coal, half the timber still clothed.
// The extent of the cloths and the disposition of both loads are inferred.
const mast=5.749,stand=.468,after=-4.738,board=8.31
const deck=.836,ridge=1.481,width=.123,thickness=.057

function cargo({face,box,sheet},coal,sheer){
  // Let the floor follow the narrowing inside of the bow swim.
  sheet(oak,row(25,t=>{
    const x=-5.186+t*13.505,w=sheer(x)[1]-.09
    return [[x,.113,-w],[x,.233,-w],[x,.233,w],[x,.113,w]]
  }))
  if(!coal){
    for(let i=0;i<4;i++)for(let j=-3;j<=3;j++){
      const l=11.63+.39*Math.sin(i*8+j)
      const m=.89+.17*Math.cos(13*i+j),y=.286+i*.111,z=.232*j
      box(m,y,z,l,.109,.226,[elm,'#b28958','#9f6f42'][(i+2*j+9)%3])
      box(m-l/2,y,z,.004,.102,.215,'#bf9264')
    }
    for(const x of [-3.59,.19,4.89]){
      box(x,.678,0,.048,.008,1.627,iron)
      for(const k of both)box(x,.456,k*.815,.048,.449,.008,iron)
    }
    return
  }
  // Chip the crest into short planar facets. A single mesh of broken
  // coal closes the slope, with larger lumps projecting above the fines.
  const shades=['#222124','#363437','#2c2c30','#494747','#38393c']
  const point=(i,j)=>{
    const x=-5.164+i*.122,z=(j-7)*.127
    const crest=.666+.077*Math.sin(2.32*x)+.042*Math.cos(i*j+3*i+j)
    return [x,crest-(.38+.039*Math.sin(i+2*j))*Math.abs(z),z]
  }
  for(let i=0;i<110;i++)for(let j=0;j<14;j++){
    const n=(17*i+13*j+i*j)%5
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
    face(shades[n],a,b,d)
    face(shades[(n+3)%5],b,d,c)
    if(i%5!==j%3||j<1||j>12)continue
    const [x,y,z]=a
    const P=[x-.024,y+.034,z+.026],Q=[x+.069,y+.052,z+.022],R=[x+.079,y+.031,z+.087]
    const U=[x-.042,y-.055,z],V=[x+.113,y-.046,z-.014],W=[x+.079,y-.061,z+.109]
    face(shades[n],P,Q,R)
    face(shades[(n+2)%5],P,Q,V,U)
    face(shades[(n+4)%5],Q,V,W,R)
    face(shades[(n+1)%5],R,W,U,P)
  }
}

function beams(s,colour,sheer,coal){
  const {box,face,turn,pipe,bar}=s
  for(const x of [after,stand,mast]){
    const [,r,h]=sheer(x)
    box(x,deck-.045,0,.182,.09,1.898,elm)
    for(const k of both){
      const z=k*(r-.067)
      // The beams bear on short stanchions, trapped in iron sockets.
      box(x,(h+deck-.09)/2,z,.116,deck-.09-h,.087,oak)
      box(x,h+.042,z,.135,.085,.098,iron)
      box(x,deck-.06,z,.102,.151,.092,iron)
      box(x,deck+.005,k*.874,.101,.011,.185,iron)
      for(const t of both)turn([x,deck+.01,k*.874+t*.051],axis.y,pitch,[[0,.012],[.009,.011],[.01,0]],6)
      if(x===mast||!coal){
        bar([x+.074,deck,k*.79],[x+.074,ridge-.081,.084*k],.023,oak,6)
        bar([x+.074,deck,k*.79],[x+.074,deck+.066,.704*k],.026,iron,6)
      }
      turn([x+.116,deck-.136,z],[1,0,0],iron,[[-.071,.026],[-.046,.024],[-.041,.015]],10)
    }
    pipe([[x,deck-.119,-.914],[x,deck-.146,0],[x,deck-.119,.914]],.011,iron,6,10)
    if(x!==mast){
      if(coal)continue
      box(x,(deck+ridge-thickness)/2,0,.106,ridge-thickness-deck,.102,red)
      for(const y of [deck,ridge-thickness-.043])box(x,y+.023,0,.124,.046,.122,iron)
    }else{
      box(x,(deck+ridge)/2,0,.171,ridge-deck,.164,colour)
      // The eye of the animated tow line meets this looby at y=1.617.
      // Interrupt the plank over the box. The pin must stand free.
      box(x,ridge-.014,0,.185,.028,.196,iron)
      turn([x,ridge,0],axis.y,iron,[[0,.072],[.012,.072],[.019,.057],[.098,.057],[.105,.024],
        [.204,.024],[.212,.019],[.215,0]],16)
      turn([x,ridge,0],axis.y,gold,[[.095,.059],[.101,.063],[.109,.063],[.113,.051],[.113,.023]],16)
      for(const k of both)box(x+.056,ridge+.151,k*.044,.122,.024,.019,pitch)
    }
    for(const k of both){
      const z=k*(x===mast?.084:.053)
      for(let i=0;i<3;i++){
        const y=deck+.131+i*.159
        face(i===1?gold:cream,[x-.047,y,z],[x,y+.075,z],[x+.047,y,z],[x,y-.075,z])
      }
    }
  }
  const plank=(x,X,y)=>box((x+X)/2,y-thickness/2,0,X-x,thickness,2*width,elm)
  plank(-5.156,stand-.002,coal?deck+thickness:ridge)
  plank(stand+.002,mast-.085,coal?deck+thickness:ridge)
  plank(mast+.085,board,ridge)
  if(!coal){
    box(-5.189,1.39,0,.154,.068,.281,oak)
    for(const k of both)bar([-5.234,1.274,.11*k],[-5.128,1.367,.11*k],.014,iron,6)
  }
  // The triangular cratch stops a wave coming in over the foredeck.
  for(const k of both){
    const edge=(x,y)=>[x,y,k*(.859-(y-.536)*.785)]
    for(let j=0;j<6;j++){
      const y=.536+j*.157,Y=y+.157
      face(j%2?colour:tar,edge(board,y),edge(board,Y),[board,Y,0],[board,y,0])
      face(oak,edge(board,y),edge(board-.044,y),edge(board-.044,Y),edge(board,Y))
    }
    bar(edge(board+.011,.536),edge(board+.011,1.478),.024,cream,6)
    bar([board+.012,.549,k*.83],[board+.012,.549,0],.022,red,6)
    bar([board+.026,1.454,0],[board+.026,.558,k*.574],.017,gold,6)
    box(board+.02,1.006,k*.018,.045,.936,.035,red)
  }
}

function sheets(s,coal,sheer){
  const {sheet,pipe,ring}=s
  const seams=coal?[mast+.125,7.037,board-.028]:[stand+.057,1.82,3.17,4.472,mast-.125,mast+.125,6.984,board-.028]
  for(const k of both){
    const cloth=coal?'#514f4a':'#8f7c62'
    // Sewn hem, bows between lashings and a thin fold below the rope.
    // Clear the mast pin by taking the two ends down its opposite faces.
    const foot=x=>{
      const [,r,h]=sheer(x)
      return [x,h+.017,k*(r-.025)]
    }
    // Raise the side cloth to clear the top course of timber and
    // tuck the skirt beneath each lashing. The cratch at the bow
    // brings the top cloth back down on to the deck board.
    const lip=x=>coal?0:.332*Math.min(1,(board-x)/1.1)
    const fall=(x,t,billow=0,roll=0)=>{
      const [,y,z]=foot(x)
      const wave=Math.sin(Math.PI*t)
      return [x,ridge+.012+t*(y+lip(x)-ridge-.012)+wave*billow+roll,
        k*(width+t*(Math.abs(z)-width)+wave*billow*.69+roll),1+billow*3]
    }
    for(let j=1;j<seams.length;j++){
      const x=seams[j-1],X=seams[j]
      const collar=x<mast&&X>mast
      const shade=j%2?cloth:coal?'#474542':'#83715a'
      sheet(shade,row(16,u=>{
        const d=x+u*(X-x)
        const fallLine=row(10,t=>fall(d,t,-Math.sin(Math.PI*u)*(.039+.011*Math.sin(14*u+7*t))))
        const [,y,z]=foot(d),drop=lip(d)
        const top=collar?[]:[[d,ridge+.022-.005*Math.sin(Math.PI*u),0]]
        return [...top,...fallLine,[d,y+drop-.014,z+.008*k],
          [d,y+drop-.023,z+.007*k,.75],[d,y-.025,z,.79]]
      }))
      pipe(row(12,u=>{
        const d=x+u*(X-x),[,y,z]=foot(d)
        return [d,y+lip(d)-.019,z+k*.009]
      }),.006,shade,6,16)
    }
    for(const x of seams){
      const [,y,z]=foot(x)
      const stitch=row(8,t=>fall(x,t,0,.009))
      sheet(cloth,stitch.map(([x,y,z])=>[[x-.027,y,z],[x+.027,y,z]]))
      // Tie off on top of the gunwale. A projecting hook here would
      // catch a lock wall before the rubbing iron could take the blow.
      const eye=[x,y,z+k*.04]
      ring(eye,axis.x,.021,.005,iron,14,6)
      pipe([[x,ridge+.037,0],...row(9,t=>fall(x,t,0,.019)),
        [x-.027,y+.005,z+k*.038],eye,[x+.026,y+.004,z+k*.04],
        [x+.015,y+.028,z+k*.039],[x-.024,y+.023,z+k*.031],
        [x-.073,y-.008,z+k*.04]],.008,rope,7,30)
    }
    const start=seams[0]
    const side=row(45,t=>foot(-5.146+(start+5.146)*t))
    sheet(tar,side.map(([x,y,z])=>[[x,y-.017,z],[x,y+.112,z-k*.022],[x,y+.166,z-k*.047]]))
    pipe(side.map(([x,y,z])=>[x,y+.159,z-k*.049]),.024,cloth,10,50)
    for(let x=-4.937;x<start;x+=.811){
      const [,y,z]=foot(x)
      pipe([[x,y,z],[x,y+.158,z-k*.016],[x,y+.187,z-k*.055],[x,y+.132,z-k*.089]],.006,rope)
    }
  }
}

export function hold(s,coal,colour,sheer){
  cargo(s,coal,sheer)
  beams(s,colour,sheer,coal)
  sheets(s,coal,sheer)
}
