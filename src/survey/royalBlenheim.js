// The original Pembroke Street baseline to the square room of Hanley's.
// Cut off the acute corner, leaving the entrance normal to the splay.
export const origin=[228.775,459.75],bearing=Math.atan2(.7,13.35),rise=.262
const c=Math.cos(bearing),s=Math.sin(bearing)
const survey=([x,z])=>[origin[0]+c*x-s*z,origin[1]+s*x+c*z]
const local=([e,b])=>[(e-origin[0])*c+(b-origin[1])*s,(b-origin[1])*c-(e-origin[0])*s]
const end=local([216.8,446.1]),corner=local([221.89,459.39])
const angle=Math.atan2(corner[1]-end[1],corner[0]-end[0]),u=Math.cos(angle),v=Math.sin(angle)
const tip=corner[0]-corner[1]*u/v,cut=1.72,depth=7.67
const west=[tip-cut*u,-cut*v],east=[tip+cut,0],party=local([235.45,460.1])
// The last shop cuts the wing square to its own frontage.
const joint=Math.atan2(6.3,2.3)-bearing
const tail=[end[0]+depth*Math.sin(joint),end[1]-depth*Math.cos(joint)]
const westAt=z=>tip+z*u/v
export const plan=[end,west,east,party,[party[0],-8.13],[westAt(-8.13)+depth/v,-8.13],tail]
export const bounds=[216.8,442,236,460.1]
const a=Math.cos(angle/2),b=Math.sin(angle/2)
const door=[(west[0]+east[0])/2,west[1]/2]
export const thresholds=[{kind:'pembroke-street/royal-blenheim/public',at:survey(door),
  normal:[-b*c-a*s,a*c-b*s],width:1.54,height:2.206}]

// The store beyond the cross wall is shut. The paved step extends
// through the jambs and meets the floor in the door recess.
export function inside(east,south){
  const [x,z]=local([east,south]),dx=x-door[0],dz=z-door[1]
  const d=-b*dx+a*dz
  return z>=-8.13&&z<=0&&x>=westAt(z)&&x<=party[0]&&
    (d<=0||d<=.34&&Math.abs(a*dx+b*dz)<=.884)
}
export const views=[
  ['Royal Blenheim, public bar',...survey([-2.89,-2.18]),42,1.65,-9,3],
  ['Royal Blenheim, fireside',...survey([2.71,-2.45]),94,1.65,-11,3],
  ['Royal Blenheim, corner',...survey([-2.71,-3.12]),242,1.65,-3,3]
]
