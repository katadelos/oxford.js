// Bearing beyond one jamb. Keep the cut close on small casements
// and fanlights, including where a jamb meets an adjoining roof.
export function sillHorn(kind,width){
  const bearing=kind==='casement'||kind==='fixed'?.026:kind==='sash'||kind==='fan'?.037:.053
  return Math.min(bearing,width*.046)
}

// Submit the whole opening through the usual workshop transform. The
// joiner locates the wall before placing the glass, sash boxes and sill.
export function framedSash(box,x,y,z,w,h,glass,trim,sill=trim,lights=1,rows=2,side=1,depth){
  box(x,y,z,w,h,.06,{window:{kind:rows===1?'fixed':'sash',glass,trim,sill,lights,rows,side,depth}})
}

export function fanSash(box,x,y,z,w,h,glass,trim,sill,lights,rows){
  const height=h+w/2,rise=Math.round(100*w/2/height)/100
  box(x,y+w/4,z,w,height,.06,{window:{kind:'fan',glass,trim,sill,lights,rows,rise}})
}

export function casements(box,x,y,z,w,h,glass,trim,sill,lights,rows,side=1,depth){
  box(x,y,z,w,h,.06,{window:{kind:'casement',glass,trim,sill,lights,rows,side,depth}})
}

export function fixedLights(f,x,y,w,h,lights,rows,trim,glass,sill){
  const depth=f.cut?.(x,y,w,h)
  f.box(x,y,0,w,h,.06,{window:{kind:'fixed',glass,trim,sill,lights,rows,depth}})
}

// The height includes the head. Transoms are stone, independent of the
// rectangular leaded quarries or timber glazing bars in each light.
export function stoneWindow(f,x,y,w,h,lights,trim,glass,{kind='square',rows=4,bars=1,side=1,z=0,sill=trim,rise=0,depth}={}){
  if(z===0&&side===1)depth??=f.cut?.(x,y,w,h)
  const ratio=kind==='pointed'||kind==='tracery'?Math.round(100*(rise||w*.56)/h)/100:0
  f.box(x,y,z,w,h,.06,{window:{kind,glass,trim,sill,lights,rows,bars,side,depth,rise:ratio}})
}
