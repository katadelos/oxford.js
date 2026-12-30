// Local street face at z=0. Leave 16 cm in front of the structural core.
// Cut openings before batching so reveals cast shadows and the same geometry
// is visible from the side, at night and in reflections.
export const facingDepth=.16
// Untagged shop panes can have the same paint as the wall and posts.
// Allow a shallow glazing box, excluding the cut masonry facing.
export const maxGlazingDepth=.121

export function facade(s,w,top,base,material,depth=facingDepth){
  const openings=[],eps=1e-7
  const rejected=s.rejectedCuts=[]
  const panel=typeof material==='function'?material:(...args)=>s.box(...args,material)
  s.beforeBatch(()=>{
    panels(w,base,top,openings,(x,y,width,height)=>{
      const coat=cut.coat
      if(!coat||y+height/2<=coat.from+.001)return panel(x,y,-depth/2,width,height,depth)
      // The later facing thickens the leaf above the shop bressummer.
      // Carry the deepened reveal into the original cut. The back,
      // joinery, shop cases and neighbouring party lines stay put.
      const low=y-height/2,high=y+height/2,start=Math.max(low,coat.from)
      if(start-low>.001)panel(x,(start+low)/2,-depth/2,width,start-low,depth)
      panel(x,(high+start)/2,(coat.depth-depth)/2,width,high-start,depth+coat.depth)
    })
  })
  const cut=(x,y,width,height,through=false)=>{
    const left=x-width/2,right=x+width/2,bottom=y-height/2,head=y+height/2
    // Reconstructing an edge from centre and span can put it a few
    // ulps outside the host. Snap only within a tenth of a micron.
    const misses=[]
    if(!(width>0&&height>0&&Number.isFinite(left+right+bottom+head)))misses.push('invalid dimensions')
    if(left< -w/2-eps)misses.push('left')
    if(right>w/2+eps)misses.push('right')
    if(bottom<base-eps)misses.push('base')
    if(head>top+eps)misses.push('top')
    if(misses.length){
      rejected.push({reason:misses.join(', '),x,y,width,height,bounds:[-w/2,base,w/2,top]})
      return .01
    }
    openings.push({left:left<=-w/2+eps?-w/2:left,right:right>=w/2-eps?w/2:right,
      bottom:bottom<=base+eps?base:bottom,head:head>=top-eps?top:head,through})
    return -.12
  }
  cut.leaf=depth
  cut.openings=openings
  return cut
}

export function panels(w,base,top,openings,panel){
  const levels=[...new Set([base,top,...openings.flatMap(o=>[o.bottom,o.head])])].sort((a,b)=>a-b)
  openings.sort((a,b)=>a.left-b.left)
  for(let i=1;i<levels.length;i++){
    const low=levels[i-1],high=levels[i]
    let start=-w/2
    function fill(end){
      if(end-start>.001&&high-low>.001)
        panel((start+end)/2,(low+high)/2,end-start,high-low)
    }
    for(const o of openings){
      if(o.head<=low||o.bottom>=high)continue
      fill(Math.min(w/2,o.left))
      start=Math.max(start,o.right)
    }
    fill(w/2)
  }
}
