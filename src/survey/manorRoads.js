import {profiledStreet} from './streetProfile.js'

// OS Oxford 25-inch. These tracing coordinates are half metres from
// E451070 N207820. Keep kerbs and the carriageway on the same bends.
export const manorPoint=([u,v])=>[70+u/2,-1320+v/2]
const street=(line,w)=>{
  if(!line.some(p=>p.length>2))return [line.map(manorPoint),w,false]
  return profiledStreet(line.map(p=>{
    const width=p[2]??w,walk=width*.19+.19
    return [...manorPoint(p),width,walk,walk]
  }),false)
}
// OS northward inset, dotted carriageway edges through the bend at the halls.
export const gardens=street([[190,1084],[205,1045],[219,1006],[233,971],[250,939],[269,914],[297,886],[323,864],[349,847],[385,832],[431,818],[485,801],[528,784],[577,759],[623,731],[685,688],[748,632],[814,582],[866,532,9],[921,489,9],[978,444,9],[1019,414,9],[1046,404],[1054,380],[1047,361],[1021,302],[998,243],[968,176],[930,89],[921,74],[906,69],[888,70],[879,74]],7.2)
export const bradmore=street([[346,848],[350,810],[356,746],[359,690],[358,627],[351,568,9.5],[343,506,9.5],[333,444,9.5],[329,385],[315,320]],7.4)
export const crick=street([[351,568],[404,551],[469,524],[522,501],[590,469],[656,433],[727,394],[796,354]],7.1)
export const norhamRoad=street([[61,390],[103,382],[178,366],[230,354],[284,337],[315,320],[383,285],[434,263],[489,242],[552,219],[614,195],[700,147],[772,117],[879,74]],7.8)
export const banburyNorth=street([[144.8,1082.2],[129,1010],[117,928],[106,822],[100,712],[95,584],[86,478],[74,412],[61,390],[53,339],[45,278],[35,213],[23,152],
  [8,106],[-4,30],[-28,-64],[-40,-162],[-54,-202],[-68,-360],[-82,-498],[-100,-602],[-131,-762],[-158,-868],[-183,-960]],10.2)
export const fyfield=street([[858,549],[864,524],[851,478],[827,423],[796,354],[775,312],[733,218],[700,147]],7)
export const churchWalk=street([[81,430],[48,436],[5,451],[-59,476],[-139,509],[-192,530],[-288,558],[-345,581],[-406,604]],6.7)
export const winchester=street([[-45,888,8],[-57,850,8],[-80,781,8],[-100,720,8],[-143,647,8],[-192,534],[-220,421],[-256,339]],6.9)
export const manorRoads=[gardens,bradmore,crick,norhamRoad,banburyNorth,fyfield,
  [[[469,-1143],[521,-1167]],4,false],
  street([[109,839],[83,842],[32,863],[-66,894],[-127,914],[-207,940],[-260,956]],7),
  churchWalk,winchester,
  street([[42,256],[69,220],[79,202],[85,176],[89,164],[103,151],[144,133],[210,105],[289,72]],6.8)]
