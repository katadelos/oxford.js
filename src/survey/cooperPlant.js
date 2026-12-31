// Quinton, 1902 (Woolley fig. 20), with the boiling room arranged as in
// Taunt POX0106035. Factory coordinates measured back from Park End Street.
export const pans=[17.34,19.22,21.10],panX=3
export const scaleTable=[-4.41,18.46,1.02,2.28]
export const potTruck=[-5.8,16.8,.82,1.04]
export const landing=[-2.98,14.5,1.72,.88]
export const washBench=[-3.12,22.31,2.79,.81]
export const looseTubs=[[-1.65,17.63],[-2.22,17.91],[-1.76,18.28],[-1.62,20.33],[1.84,17.21]]
export const crocks=[[1.98,18.28],[1.98,20.16],[-2.15,20.07],[-1.56,19.76],[1.48,17.65]]
export const boiler=[5.6,21.94,1.78,1.82]
export const bunker=[8.32,21.64,1.09,2.12]
export const plantBlocks=[
  ...pans.map(d=>[panX,d,1.47,1.76]),
  [2.18,21.1,.57,.57],            // tub below the tipped copper
  ...looseTubs.map(([x,d])=>[x,d,.555,.555]),
  ...crocks.map(([x,d])=>[x,d,.386,.386]),
  [-8.26,18.45,1.19,6.08],       // full tubs under the windows
  [6.54,21.94,.24,.47],          // bottom of the boiler uptake
  landing,scaleTable,potTruck,boiler,bunker,washBench
]
