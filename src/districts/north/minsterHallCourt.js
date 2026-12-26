import {site} from '../../core/site.js'
import {building} from '../../architecture/building.js'
import {face,run,pi,sides,groundLevel,oak} from '../../architecture/range.js'
import {path} from '../../landscape/cover.js'
import {broadleaf,tree} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {ashlar,rubble,grey,wall,broken,limestone} from './minsterHallStone.js'

// WODC Minster Lovell CA 19/109, EH History and HE AL0813/076/01.
// Blocked access from the outer court on the east side of the church
// wall. Approximate station in the 20 m NW strip. The open timber gate
// farther south takes the OS footpath. There is no second public way.
function churchGate(){
  const f=site(0,0,-18579.646,-4875.049,1.195-pi)
  // Local x along the church boundary, positive z into the court.
  const model=building(face(f,0,.822),{id:'minster-lovell/hall/gateway',
    width:3.74,depth:1.492,eaves:3.532,wall:rubble,period:1905,
    source:'WODC 19/109, HE AL0813/076/01',inferred:'Station, arch profile, blocking date and head.'})
  const front=model.elevation('court',face(f,0,.822))
  front.part('blocked',{kind:'blind',x:0,y:1.427,width:1.718,height:2.854})
  const gate=face(f,0,.215)
  wall(gate,-1.873,1.873,3.216,1.189,[[0,1.718,-1.56,1.961,.893]],grey)
  limestone(gate,0,.745,-.326,1.74,4.328,.452,rubble)
  gate.obstacle(0,-.326,1.74,.452)
  broken(gate,-1.873,1.873,3.216,x=>3.722-.176*Math.abs(x),1.189)
  for(const k of sides){
    gate.box(k*1.376,.587,.612,.471,2.912,.299,ashlar)
    gate.box(k*1.376,2.123,.633,.546,.255,.36,grey,0,0,.4)
  }
  ivy(gate,[[-1.436,2.719,.602,.492,.773],[.382,3.496,.582,1.226,.391]])
}

// Taunt POX0115992, POX0115993 (1888) and Hall POX0119130–31,
// c.1890–1900. The wall off the dais end separates the track to the
// ford from the long paddock. The band of broken cope on the other
// side of the track is visible across POX0071287 (1900–03). Follow
// SP3211's bends. The short gated interruption and paling are inferred.
function fieldWall(line){
  for(let j=1;j<line.length;j++){
    const f=run(...line[j-1],...line[j]),n=Math.ceil(f.w/2.26),step=f.w/n
    for(let i=0;i<n;i++){
      const x=-f.w/2+step*(i+.5),h=groundLevel(f,x)+.964+.037*Math.cos(x)
      limestone(f,x,h-.974,0,step+.01,1.948,.478,grey)
      for(let p=0;p<5;p++){
        const u=x+step*(p-2)/5,s=Math.sin(8.26*u+j)
        f.box(u,h+.018+.041*s,.013*s,step*.21,.212,.542+.046*s,p%2?ashlar:rubble,.04*s,.121*s)
      }
    }
    f.obstacle(0,0,f.w,.478)
  }
}
function ford(s){
  const points=list=>list.map(p=>s.point(...p))
  fieldWall(points([[.313,9.673],[.32,17.04],[-.21,24.983],[-1.339,32.008],
    [-2.931,42.366],[-5.919,53.042],[-8.204,60.923]]))
  fieldWall(points([[-17.599,40.546],[-17.258,31.52],[-16.954,24.413],
    [-16.725,20.594],[-16.57,17.686]]))
  fieldWall(points([[-16.039,13.99],[-15.894,10.218]]))
  // A second piece of the old wing stands proud of the field wall,
  // the isolated short hatch between the two ranges on SP3211.
  const stub=run(...s.point(-16.69,19.91),...s.point(-16.88,23.53))
  wall(stub,-stub.w/2,stub.w/2,1.323,1.158)
  broken(stub,-stub.w/2,stub.w/2,1.323,v=>1.709+.143*v,1.158)
  const track=points([[-1.803,12.006],[-3.586,18.139],[-4.041,25.006],
    [-5.436,34.084],[-8.413,44.421],[-10.219,50.326],[-11.471,57.929]])
  path(track,2.378,{colour:'#b7a482',height:.03,priority:17})
  path(points([[1.713,13.002],[1.49,12.542],[1.572,9.684]]),1.191,
    {colour:'#a28c69',height:.01,priority:17})
  const f=run(...s.point(-16.487,17.659),...s.point(-16.05,14.007))
  for(const k of sides){
    f.box(k*f.w/2,.482,0,.182,1.639,.19,oak)
    f.obstacle(k*f.w/2,0,.182,.206)
  }
  // Open towards the meadow, out of the passage.
  const leaf=face(f,-f.w/2,0,-pi/2)
  for(let j=0;j<5;j++)leaf.box(1.733,.216+j*.196,0,3.466,.097,.073,'#8d7252')
  for(const x of [.073,1.733,3.389])leaf.box(x,.629,.072,.118,1.124,.083,oak)
  leaf.beam(.054,.153,-.059,3.383,1.05,-.059,.081,oak)
  leaf.obstacle(1.733,0,3.466,.131)
}

// POX0071288 from the north, c.1900–03. The west half of the upper
// wall is smothered in ivy, with the light still visible. Logs stored
// here in 1888 (Taunt POX0118841) and split branches in the later view.
function yard(g,s){
  const north=face(s,0,.16),port=face(s,0,-6.23)
  ivy(north,[[3.153,7.147,-.568,1.358,3.978],[7.264,7.61,-.571,1.193,3.934],
    [5.356,5.625,-.59,2.356,1.426],[5.614,10.746,-.578,2.926,.532],
    [10.805,5.597,-.568,2.157,1.376],[11.737,8.957,-.582,1.432,2.487],
    [15.917,7.794,-.562,.894,3.169]])
  ivy(port,[[14.996,4.228,-.493,1.899,.275],[11.763,3.63,-.47,1.431,.431],
    [16.663,2.733,-.482,.472,1.414],[5.645,3.807,-.489,2.114,.284]])
  ivy(face(s,16.421,0,-pi/2),[[.459,5.913,-.635,.917,4.996],[2.274,7.951,-.615,1.466,2.618]])
  const court=face(s,0,9.24)
  ivy(court,[[15.748,1.086,.583,.317,.993],[12.246,1.12,.573,.46,1.113],
    [9.868,6.922,.582,.825,.255],[6.056,5.281,.589,.919,.23]])
  broadleaf(g,...s.point(5.685,-9.685),5.961,true)
  tree(g,...s.point(-1.187,-8.284),6.85)
  broadleaf(g,...s.point(-22.427,47.548),10.928,true)
  broadleaf(g,...s.point(8.214,39.637),9.097,true)
  for(const [x,z,n] of [[10.496,-7.58,4],[3.258,-7.667,5]]){
    const stack=site(0,0,...s.point(x,z),-.336)
    for(let j=0;j<n;j++)for(let i=0;i<n-j;i++){
      const y=.049+j*.108,u=(i-(n-j-1)/2)*.132
      const d=.713+.138*Math.sin(i*3.61+j)
      stack.beam(-d,y,u+.163,d+.049,y,u-.176,.118,
        (j+i)%2?'#947153':'#826446')
    }
    stack.obstacle(0,.03,1.653,.914)
  }
}

export function court(g,s){
  churchGate()
  ford(s)
  yard(g,s)
}
