// 15 Speedwell Street, west end of the row to Cambridge Street.
// The corner is taken off the public room alone. The landing and
// the two gables over Albert Street go right out to the square corner.
export const width=5.29,depth=7.3,cut=1.185,rise=.16
const length=Math.hypot(27.35,3.24),c=27.35/length,t=-3.24/length
export const origin=[261.43+c*width/2,714.9+t*width/2]
// The south corner of the diagonal step reaches 714.917.
export const bounds=[260.57,707.02,266.69,714.92]
export const entry=[(cut-width)/2,-cut/2]

export function inside(east,south){
  const u=east-origin[0],v=south-origin[1],x=u*c+v*t,z=v*c-u*t
  const across=(x-entry[0]+z-entry[1])*Math.SQRT1_2
  const out=(z-entry[1]-x+entry[0])*Math.SQRT1_2
  return Math.abs(x)<=width/2&&z>=-depth&&z<=0&&out<=0||
    Math.abs(across)<=.718&&out>=0&&out<=.294
}

function view(name,x,z,heading,pitch){
  return [name,origin[0]+c*x-t*z,origin[1]+t*x+c*z,heading,1.65,pitch,3]
}

export const views=[
  view('Plumbers Arms, public bar',-.97,-2.44,18,-9),
  view('Plumbers Arms, fireside',-.64,-4.28,110,-11),
  view('Plumbers Arms, Speedwell window',.05,-2.93,133,-16)
]
