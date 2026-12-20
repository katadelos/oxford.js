import {material} from '../../architecture/materials.js'
import {streetHouse,sash,slateRoof} from '../../architecture/streetHouse.js'

// Oxford History, The High, north 19–23 and 24–31. Salter's 1772 survey
// gives the unequal division of 19/20 and 4.75 m for 21. The view west
// before the 1908 demolition shows awnings and the old end by Amsterdam
// Passage. The later OS revision carries the replacement college wing.
// 1901 occupiers, including Lunn at 23 (JOJ, 19 Dec 1899), before he
// moved next door. Shepperd used both shops under different roof lines.
const render=tint=>material('render',tint)
const fronts=[
  {id:'high-street/19-20',to:[513.25,269.88],depth:8.23,eaves:12.84,bays:4,wall:render('#c19881'),
    storeys:[sash,sash,sash],shops:[
      {id:'shop-19',width:3.74,name:'L. E. FRENCH',tint:'#523638',trade:'hats',entry:1},
      {id:'shop-20',name:'SHEPPERD BROTHERS',tint:'#303433',trade:'robes',entry:-1}]},
  {id:'high-street/21',to:[517.86,268.74],eaves:13.16,bays:2,wall:render('#c9b28c'),
    storeys:[sash,sash,sash],shop:{id:'shop-21',name:'ROBE MAKERS',tint:'#303433',trade:'robes',entry:1}},
  {id:'high-street/22',to:[522.9,267.48],eaves:10.05,bays:2,wall:render('#d7c9ae'),dormers:[0],
    storeys:[sash,sash],shop:{id:'shop-22',awning:true,name:'E. BASSETT',tint:'#43534a',trade:'drugs',entry:-1}},
  {id:'high-street/23',to:[528.08,266.2],eaves:12.86,bays:2,wall:render('#b27c66'),
    storeys:[sash,sash,{...sash,rows:2}],shop:{id:'shop-23',name:'COLIN LUNN',tint:'#57382d',trade:'cigars',entry:1}},
  {id:'high-street/24-25',to:[544.06,262.37],eaves:11.28,bays:6,wall:render('#cabcaa'),
    storeys:[sash,sash],shop:{id:'shop-24',awning:true,name:'RYMAN & CO.    •    PRINTSELLERS',tint:'#363f39',trade:'prints',entry:0}},
  {id:'high-street/26',to:[548.04,261.46],eaves:10.16,bays:2,wall:render('#d4c5ac'),
    storeys:[sash,sash],shop:{id:'shop-26',name:'A. E. STEW',tint:'#433747',trade:'wool',entry:-1}}
]
export const highBrasenoseIds=fronts.map(plot=>plot.id)

export function highBrasenose(only){
  for(const [i,plot] of fronts.entries()){
    if(only&&plot.id!==only)continue
    const from=i?fronts[i-1].to:[503.1,272.4]
    const number=plot.id.slice('high-street/'.length)
    const roof={...slateRoof,rise:2.48,stacks:plot.bays>3?[-1,1]:[1],dormers:plot.dormers}
    streetHouse({depth:11.95,...plot,period:1901,from,roof,cornice:true,hoods:true,
      source:'Oxford History, The High, north '+number+' and 24–31, pre-1908 view west. OS 25-inch.',
      inferred:'Depths, shop paint, signs, stock and the lost frontage divisions east of 23.'})
  }
}
