// Short shoulder arcs tangent to a much flatter pair over the crown.
// The vault formeret and the embrasure use the same section. Rise read
// against mullion spacing on the north front (Ozeye, 2009, Commons).
const r=.67, spring=6.02, rise=1.14, a=68*Math.PI/180
const shoulder=2.12-r, cos=Math.cos(a), sin=Math.sin(a)
const d=(shoulder**2+rise**2-r**2)/(2*(r+shoulder*cos-rise*sin))

export function divinityHead(x){
  const u=Math.abs(x)-shoulder
  return u>r*cos ? spring+Math.sqrt(Math.max(0,r*r-u*u))
    : spring-d*sin+Math.sqrt((d+r)**2-(u+d*cos)**2)
}
