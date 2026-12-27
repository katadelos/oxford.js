// OS 25-inch, origin SP 51500 07700, x along Norham Road.
export const norhamEastYaw=24*Math.PI/180
const c=Math.cos(norhamEastYaw),t=Math.sin(norhamEastYaw)
export const norhamEastPoint=(x,z)=>[500+c*x+t*z,-1200+c*z-t*x]

// The north villas use a 2x detail of cherwell.webp from pixel (125,875).
export const norhamNorthPoint=(x,z)=>[150+(125+x/2)/1.7,-1650+(875+z/2)/1.7]
