import {corpusChapel} from './corpusChapel.js'
import {bed,gravel,parcel} from '../landscape/cover.js'
import {face} from '../architecture/range.js'
import {library,garden} from './corpusGarden.js'
import {corpusEntrance} from './corpusEntrance.js'
import {pelican} from './corpusDial.js'

// September 1908, after Case's extension and before the later library work.
// OS 1876 (OXCCPL21 fig 6) fixes the offset of the dial. The 25-inch
// crossed runs are independent, especially the late turn past the library.
export function corpusChristi(ground){
  const site=ground.level(611.32,440.91)
  corpusEntrance(ground)
  corpusChapel(ground)
  library(site)
  garden(ground)
  pelican(site)
  const flags={...gravel,colour:'#cabba2'}
  parcel([[598.45,426.54],[623.05,425.36],[624.53,455.74],[599.46,456.21]],gravel)
  const gate=face(ground,612.69,422.51,.034)
  for(let i=0;i<12;i++)gate.box(0,.013,(i-5.5)*.625,3.69,.081,.619,i%3===0?'#b9ac96':flags.colour)
  // Shallow margins inside the gravel and the low white bed visible
  // under the library in POX0112776. Follow the ground through the turn.
  const court=face(ground,611.55,440.93,.024)
  for(const k of [-1,1])court.box(11.58*k,.018,0,.146,.052,29.02,flags.colour)
  const border=face(ground,616.19,455.39,.0094)
  border.box(0,.146,0,6.83,.32,.85,'#d4c7aa')
  border.box(0,.313,0,6.61,.069,.66,'#594534')
  for(let i=-6;i<=6;i++)border.ball(i*.49,.453,0,.306,.242+.07*Math.cos(i*4),.287,'#607143')
  site.obstacle(616.19,455.39,6.83,.85,.0094)
  bed(face(site,622.71,460.48,.027),0,0,2.57,9.73,flags)
  bed(face(site,636.7,470.91,.016),0,0,25.84,7.13,gravel)
  bed(site,640.4,447.96,15.34,15.38,gravel)
  parcel([[632,418.48],[645,414.63],[652,430.5],[632,430.6]],gravel)
}
