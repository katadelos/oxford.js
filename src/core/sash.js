// z is the face of the wall, including bay returns. Keep the glass close
// to the masonry and let the jambs and head project beyond the meeting rail.
export function framedSash(box,x,y,z,w,h,glass,trim,sill=trim,lights=1,rows=2,side=1,depth=.012){
  box(x,y,z+side*(depth-.017),w,h,.034,depth<0?{inset:glass}:glass)
  for(const k of [-1,1])box(x+k*(w/2+.043),y,z+side*.026,.086,h,.112,trim)
  box(x,y+h/2+.046,z+side*.025,w+.172,.092,.118,trim)
  box(x,y-h/2-.059,z+side*.048,w+.33,.118,.226,sill)
  for(let i=1;i<lights;i++)box(x+w*(i/lights-.5),y,z+side*(depth+.006),.036,h,.038,trim)
  for(let j=1;j<rows;j++){
    const meeting=j*2===rows
    box(x,y+h*(j/rows-.5),z+side*(depth+.01),w,meeting?.065:.032,meeting?.054:.04,trim)
  }
}
