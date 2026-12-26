import {cottage,store,slate,light,apron} from './curbridgeRanges.js'
import {bed,path,parcel,lawn} from '../../landscape/cover.js'
import {dryWall} from './duckWalls.js'

// OS Tower Hill inset 92. Across from the two school gates is the P.O.
// Its long face turns into a side yard. In May 2025 from (-17792,-2192)
// the road end is blind. Retain the plain end, omit the modern extension.
// Trade entrance and windows in the yard inferred. No name or fascia.
export function curbridgeCottages(){
  const office=cottage('post-office',[-17792.83,-2197.94,-17784.291,-2207.732],
    5.624,4.784,2.719,[-5.56,5.488],
    [[-4.699,3],[-2.657,0],[.043,2],[3.99,3]],[-4.61,.158,4.133],[-1.14])
  light(office.g[1],'landing',-.98,3.528,.871,1.116)
  const f=office.f
  bed(f,0,4.96,13.03,9.91,lawn)
  bed(f,1.837,7.76,8.091,3.257,{...lawn,colour:'#896e4d'},4)
  store('post-shed',[-17774.2,-2198.77,-17779.67,-2202.62],3.92,2.505,1.391,
    [[-1.76,1.047],[.471,1.976]])
  store('post-store',[-17781.54,-2204.04,-17784.1,-2206.06],3.047,2.412,1.062,[[0,.98]])
  path([[-17791,-2191.95],[-17790.32,-2196.14],f.survey(-2.657,1.25),f.survey(-2.657,0)],1.726,apron)
  path([[-17789.76,-2195.19],[-17781.55,-2196.48],[-17778.59,-2199.83]],1.209,apron)
  dryWall([[-17803.31,-2205.41],[-17797.21,-2201.55]],.931)
  dryWall([[-17788.15,-2193.45],[-17778.34,-2187.19],[-17770.19,-2196.74],[-17774.11,-2199.46]],.911)
  dryWall([[-17792.78,-2218.89],[-17784.74,-2211.88],[-17784.29,-2207.732]],.978)

  // 256, small homestead at the mouth of Burwell lane, separate from
  // 284. Projection to the south and pump. Glazing and pitch estimated.
  const q=cottage('burwell-turn',[-16742.91,-2806.63,-16752.28,-2803.47],
    6.482,4.448,2.492,[-4.15,4.138],[[-3.29,2],[.31,0],[3.007,2]],[-3.29,3.007],[.071],slate)
  light(q.g[-1],'end',.546,1.46,1.076,1.047)
  store('turn-store',[-16744.62,-2796.41,-16743.03,-2791.98],3.92,2.538,1.264,[[.412,1.083]])
  const turn=[[-16763,-2810.29],[-16740,-2818.65],[-16722.2,-2777.18],[-16744.61,-2767.68]]
  parcel(turn,lawn)
  dryWall([turn[3],turn[0],[-16754.77,-2813.22]],.827)
  dryWall([[-16750.92,-2814.65],turn[1],turn[2],turn[3]],.872)
  path([[-16755,-2822],[-16752.91,-2814],q.f.survey(.31,.027)],1.845,apron)
  path([[-16753,-2812],[-16757,-2801],[-16753,-2793],[-16746,-2795]],1.274,apron)
  bed(q.f,0,-23,12.43,12.148,{...lawn,colour:'#8b7550'},6)
  const u=-.11,z=-14.06
  q.f.box(u,.485,z,.226,1.423,.219,'#3e4943')
  q.f.cyl(u,1.209,z,.155,.171,.098,'#413c33',8)
  q.f.beam(u,1.174,z,u-.626,.85,z,.062,'#3e4943')
  q.f.box(u,.806,z+.201,.085,.086,.446,'#3e4943')
  q.f.obstacle(u,z,.297,.347)
}
