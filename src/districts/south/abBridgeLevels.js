import {townBridge} from '../../survey/abingdonApproach.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// OS Berkshire X.6, plots 144–148 and 176. J Davis, Edwardian Abingdon,
// The Bridge, posted 20 July 1903 and 13 July 1912. Separate pointed
// openings, shallow navigation arch, stone coping and poplar behind the
// island inn. The town council's Abingdon Bridge and Maud Hales Terrace
// describe the three crossings before widening. Arch spans and rises
// interpreted from the views, deck levels from benchmarks and EA DTM.
function crossing([a,b],[A,B],width,y,Y,bays=[],red=false){
  const d=Math.hypot(A-a,B-b)
  return {a,b,d,c:(A-a)/d,s:(B-b)/d,width,y,Y,bays,red}
}
const [hart,inn,burford,tow,maud,end]=townBridge
const spans=[
  crossing([-1123,9548],hart,9,null,-10.98),
  crossing(hart,inn,8.97,-10.98,-10.72,[12,11,11,11,10,10,10]),
  crossing(inn,burford,8.84,-10.72,-10.46),
  crossing(burford,tow,8.75,-10.46,-10.35,[8,16,10]),
  crossing(tow,maud,8.59,-10.35,-10.77),
  crossing(maud,end,8.44,-10.77,-11.5,[9,11,9],true),
  crossing(end,[-980,9726],8.4,-11.5,null),
  crossing([-2157,9558],[-2161,9584],7.36,null,-10.58),
  crossing([-2161,9584],[-2167,9602],7.36,-10.58,null),
  crossing([-2196,9697],[-2206,9731],7.25,null,null,[11,12,11]),
  crossing([-2275,9943],[-2294,9988],7.1,null,null,[14,17,14],true),
  crossing([-1367,9837],[-1410,9838.5],5.73,null,null,[13,16,14]),
  crossing([-1383,9758],[-1401,9748.8],4.6,null,-12.68,[9,11])
]
function level(p,x){
  const y=p.y??heightAt(...world(p.a,p.b))+.06
  const Y=p.Y??heightAt(...world(p.a+p.d*p.c,p.b+p.d*p.s))+.06
  return y+(Y-y)*x/p.d
}
export function abBridgeDeck(a,b){
  if(b<9545||b>9991||a< -2301||a> -972)return null
  for(const p of spans){
    const u=a-p.a,v=b-p.b,x=p.c*u+p.s*v
    if(x<-.15||x>p.d+.15||Math.abs(p.c*v-p.s*u)>p.width*.5)continue
    return Math.max(level(p,x),heightAt(...world(a,b)))
  }
  return null
}

export {spans,level,inn,tow}
