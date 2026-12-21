import {exeterBroad} from '../../colleges/exeterBroad.js'
import {broadTurl} from './broadTurl.js'
import {broadEast} from './broadEast.js'
import {broadCoxeter} from './broadCoxeter.js'
import {broadWest} from './broadWest.js'
import {broadSankey} from './broadSankey.js'

export function broadSouth(s){
  broadWest()
  broadCoxeter()
  broadEast()
  broadTurl()
  broadSankey()
  exeterBroad()
  // Martyrs' Cross, flush with the carriageway.
  for(let i=-4;i<=4;i++)for(const k of [-1,1]){
    if(i===0&&k<0)continue
    s.box(329.85+(k===1?i*.277:0),.081,68.15+(k===-1?i*.277:0),.267,.048,.267,'#514843')
  }
}
