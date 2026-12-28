// Original procedural studies, not scans. Repeats and depths are estimates
// in millimetres. Layer zero remains the loose mineral and weather field.
// Stone and clay are sampled anew on each dressed block or fired unit.
export const repeats={Stone:[768,768],Clay:[512,512],Plaster:[1024,1024],
  Timber:[1536,384],Slate:[1024,1024],Metal:[640,640]}

export function surfacePixels(grit,extraLayers=0){
  const n=512,count=n*n,mask=n-1,tau=2*Math.PI
  const fields=Object.entries(repeats)
  const pixels=new Uint8ClampedArray(4*count*(fields.length+1+extraLayers))
  pixels.set(grit)
  const colour=new Float32Array(count),inclusion=new Float32Array(count),height=new Float32Array(count)
  // Wrap the tool, shell or inclusion through the edges before taking the
  // gradient. The two slopes in BA then average correctly at every mip.
  let seed
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function mark(x,y,a,b,angle,tint,grain,rise,bend=0){
    const s=Math.sin(angle),c=Math.cos(angle)
    const w=Math.ceil(a*Math.abs(c)+b*Math.abs(s)),h=Math.ceil(a*Math.abs(s)+b*Math.abs(c))
    for(let j=-h;j<=h;j++)for(let k=-w;k<=w;k++){
      const u=(k*c+j*s)/a,v=(j*c-k*s)/b+bend*u*u
      const q=1-u*u-v*v
      if(q<=0)continue
      const i=((y+j)&mask)*n+((x+k)&mask)
      colour[i]+=q*tint
      inclusion[i]+=q*grain
      height[i]+=q*rise
    }
  }
  function grains(amount,stretch){
    for(let i=0;i<amount;i++){
      const pale=rand()>.56,diameter=.85+2.4*rand()**4
      mark(rand()*n|0,rand()*n|0,diameter*stretch,diameter,(rand()-.5)*1.3,
        pale?.32:-.21,pale?.42:-.46,pale?.19:-.33)
    }
  }
  function stone(){
    // Interrupted seams of softer bedding, with a wash of iron at
    // one edge. Chisel strokes stop and overlap across the bedding.
    for(let i=0;i<21;i++){
      const x=rand()*n|0,y=rand()*n|0,a=73+rand()*138,s=(rand()-.5)*.115
      mark(x,y,a,8+rand()*24,s,-.124,-.19,-.36,.56)
      mark(x,y+11,a,7+rand()*9,s,.114,.086,.17,.58)
    }
    for(let i=0;i<63;i++){
      const x=rand()*n|0,y=rand()*n|0,a=18+rand()*108,s=(rand()-.5)*.095
      mark(x,y,a,2+rand()*9,s,-.08,-.16,-.29,.53)
      mark(x,y+2,a,.95+rand()*2,s,.082,.045,.061,.51)
    }
    for(let i=0;i<74;i++){
      const x=rand()*n|0,y=rand()*n|0,angle=.95+rand()*.35
      for(let j=0;j<11;j++)mark(x+5*j,y,10+rand()*18,1.24+rand(),angle,-.049,0,-.185)
    }
    grains(18700,1.18)
    for(let i=0;i<730;i++){
      const x=rand()*n|0,y=rand()*n|0,a=2+rand()*6,b=1+rand()*1.4,s=(rand()-.5)*1.8
      mark(x,y,a,b,s,-.27,-.37,-.82,.64)
      mark(x,y+1,a,b*.58,s,.31,.35,.14,.85)
    }
  }
  function clay(){
    // Sanded stock, dragged folds in the mould face, occasional dark
    // clinker and pale grog. Preserve an intact skin between inclusions.
    for(let i=0;i<49;i++){
      const x=rand()*n|0,y=rand()*n|0,s=(rand()-.5)*.22
      mark(x,y,35+rand()*70,7+rand()*17,s,-.146,-.06,-.23,.68)
      mark(x,y-7,40,7,s,.083,.045,.14,.44)
    }
    for(let i=0;i<460;i++){
      const x=rand()*n|0,y=rand()*n|0,a=7+rand()*53,s=(rand()-.5)*.47
      mark(x,y,a,1.8+rand()*7,s,-.096,-.097,-.26,.6)
      mark(x,y+2,a,1.4,s,.072,.06,.21,.64)
    }
    grains(29400,1.46)
    for(let i=0;i<1030;i++)mark(rand()*n|0,rand()*n|0,1+rand()*4,1+rand()*2,rand()*3,-.39,-.37,-.41)
  }
  function plaster(){
    // Overlapping float strokes leave a thin arc at the far edge.
    for(let i=0;i<109;i++){
      const x=rand()*n|0,y=rand()*n|0,a=25+rand()*92,s=(rand()-.5)*2.1
      mark(x,y,a,21,s,.044,.04,.2,.45)
      mark(x,y,a,2.7,s,-.032,-.04,-.195,.96)
    }
    grains(12200,1)
  }
  function timber(){
    // A tangential cut. Bend the growth rings on both sides of a knot.
    // The narrow band of latewood stands a little proud of the spring wood.
    const knots=[[77,124,14],[372,339,19],[249,443,8]]
    for(let x=0;x<n;x++){
      const a=x*tau/n,s=Math.sin(a),t=Math.sin(3*a+.42)
      for(let y=0;y<n;y++){
        const i=y*n+x
        let v=y+4*s+1.43*t+6*Math.sin(y*2*tau/n+a),heart=0
        for(const [cx,cy,r] of knots){
          const u=(x-cx)/r,b=(y-cy)/(2*r),d=u*u+b*b
          if(d>=16)continue
          v-=r*b*(1-d/16)**2*1.76/(.71+d)
          heart=Math.max(heart,1-d*1.92)
        }
        const phase=v*tau/n,ring=phase*57+2.3*Math.sin(phase*7)+.81*Math.sin(phase*16+s)
        const late=(.5+.5*Math.sin(ring))**4,cut=Math.sin(phase*8+t)
        colour[i]=.08-.32*late+.08*cut-.39*heart
        inclusion[i]=.35*late-.1+.15*cut-.43*heart
        height[i]=.123*late+.059*cut-.3*heart
      }
    }
    for(let i=0;i<6200;i++)mark(rand()*n|0,rand()*n|0,1+rand()*7,.78,0,-.16,-.26,-.1)
  }
  function slate(){
    // Split leaves. A flake steps sharply across the cleavage and
    // dwindles to nothing towards each tip.
    for(let i=0;i<840;i++){
      const x=rand()*n|0,y=rand()*n|0,a=6+rand()**2*81,s=(rand()-.5)*.62
      const sign=rand()>.5?1:-1
      mark(x,y,a,3+rand()*12,s,.113*sign,.14*sign,.46*sign,.16)
      mark(x,y-2,a,1.7,s,-.12,-.18,-.37,.33)
    }
    grains(3500,1.8)
  }
  function metal(){
    // Rolled sheet and worked bars. Sparse seams and pits are also
    // where oxidation starts. The finish controls how much is exposed.
    for(let i=0;i<590;i++)mark(rand()*n|0,rand()*n|0,9+rand()*73,1+rand()*5,
      (rand()-.5)*.054,.048,.09,.086)
    for(let i=0;i<390;i++){
      const x=rand()*n|0,y=rand()*n|0
      mark(x,y,3+rand()*9,3+rand()*6,rand()*3,-.18,-.31,-.21)
      for(let j=0;j<8;j++)mark(x+(rand()*11|0)-5,y+(rand()*11|0)-5,2,1.4,rand()*3,-.23,-.29,-.27)
    }
  }
  const cut={Stone:stone,Clay:clay,Plaster:plaster,Timber:timber,Slate:slate,Metal:metal}
  let at=4*count
  for(const [name,[w,h]] of fields){
    seed=1897+at
    colour.fill(0);inclusion.fill(0);height.fill(0)
    cut[name]()
    const dx=127.5*n/w,dy=127.5*n/h
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=y*n+x
      pixels[at++]=127.5+255*colour[i]
      pixels[at++]=127.5+255*inclusion[i]
      pixels[at++]=127.5+dx*(height[y*n+((x+1)&mask)]-height[y*n+((x-1)&mask)])
      pixels[at++]=127.5+dy*(height[((y+1)&mask)*n+x]-height[((y-1)&mask)*n+x])
    }
  }
  return new Uint8Array(pixels.buffer)
}
