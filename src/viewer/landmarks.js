import {landmarks as burfordValeLandmarks} from '../survey/burfordVale.js'
import {landmarks as curbridgeValeLandmarks} from '../survey/curbridgeVale.js'
import {landmarks as southmoorValeLandmarks} from '../survey/southmoorVale.js'

// Miniatures for the illustrated map. Positions follow the viewpoints, with room for labels.
export const landmarks=[
  ['Burford','market'],['Burford Bridge','bridge'],['Fulbrook','houses'],['Widford','spire'],
  ['Swinbrook','houses'],['Asthall','spire'],['Worsham Mill','mill'],['Minster Lovell','houses'],
  ['Leafield','spire'],['Fordwells','houses'],['Asthall Leigh','houses'],['Langley','farm'],
  ['Minster Lovell Hall','castle'],['Charterville','farm'],
  ['Hailey','spire'],['Delly End','houses'],['Poffley End','houses'],['Ramsden','houses'],['Finstock','houses'],
  ['Begbroke','spire'],
  ['Cassington','spire'],
  ['Yarnton','houses'],
  ['Worton','farm'],
  ['Wolvercot','houses'],['Lower Wolvercot','mill'],['Godstow','bridge'],['Wytham','houses'],
  ['Freeland','spire'],['North Leigh','houses'],['New Yatt','farm'],['Eynsham Hall','museum'],
  ['City Farm, Eynsham','farm'],['Purwell Farm','farm'],['Burleigh Farm','farm'],
  ['Eynsham','market'],['Long Hanborough','houses'],['Church Hanborough','spire'],['Handborough Station','train'],
  ['Witney Union Workhouse','museum','Witney Union'],['Witney Station','train'],['Ducklington Mill','mill'],
  ['Curbridge','houses'],['Crawley Mill','mill'],['Wood Green','houses'],['New Mill, Witney','mill'],['Witney','clock'],['Cogges Manor Farm','farm'],['Witney Mills','mill'],['Ducklington','houses'],['Blenheim Palace','museum'],['Bladon','houses'],['Woodstock','clock'],['Thrupp','boat'],
  ['Radcliffe Camera','dome'],['Bodleian','library'],['Christ Church','tom'],
  ['St George’s Tower','castle','Oxford Castle'],['Magdalen Tower','spire'],
  ['Bridge of Sighs','sighs'],['Ashmolean Museum','museum','Ashmolean'],['Oxford station','train','G.W.R. Station'],
  ['University Museum','gothic'],['Folly Bridge','bridge'],['Botanic Garden','garden'],
  ['Carfax Tower','clock'],['Jericho','houses'],['Covered Market','market'],
  ['Roundham Lock','boat'],["Duke's Lock",'boat'],['Wolvercot Lock','boat'],
  ['Oxford Canal','boat'],['University Parks','trees'],['Holywell Manor','houses'],
  ['HMA No. 1 Mayfly','mayfly','Airship Mayfly'],['Christ Church Meadow','trees'],['New College','library'],['Osney Mill','mill'],
  ['Abingdon','houses'],['St Helen’s, Abingdon','spire'],['Abingdon Station','train'],
  ['Kidlington','houses'],['St Mary’s, Kidlington','spire'],['Kidlington Station','train'],['Kidlington Mill','mill'],
  ['Summertown','houses'],['Old Marston','houses'],['New Marston','houses'],['Marston Ferry','boat'],['Marston cornfield','farm'],
  ['Bampton','market'],
  ...burfordValeLandmarks,...curbridgeValeLandmarks,...southmoorValeLandmarks,
  ['Newbridge','bridge'],
  ['Standlake','spire'],['Stanton Harcourt','houses'],['Northmoor','houses'],
  ['Hardwick','houses'],['Beard Mill','mill'],['Swinford Bridge','bridge'],['Pinkhill Lock','boat'],['Sutton Green','farm'],['Farmoor','farm'],
  ['Cumnor','houses'],['Appleton','houses'],['Wootton','houses'],['Bessels Leigh','houses'],
  ['Dry Sandford','houses'],['Tubney Wood','trees'],['Tubney','houses'],['Fyfield','houses'],
  ['Marcham','houses'],['Shippon','houses'],
  ['Southmoor','houses'],['Kingston Bagpuize','houses'],
  ['Woodeaton','houses'],['Elsfield','spire'],['Old Headington','houses'],['Headington Quarry','houses'],
  ['Cowley','houses'],['Horspath','houses'],['Forest Hill','farm'],['Iffley','houses'],['Iffley Lock','boat'],
  ['Barton','farm'],['New Headington','houses'],['Headington','market'],
  ['Headington Hill Hall','museum'],['Botley village','houses'],['North Hinksey fields','trees'],
  ['South Hinksey','houses'],['Hinksey Hill Farm','farm'],['Cowley Road shops','market'],
  ['St Clement’s Brewery','houses'],['Osney Bridge','bridge'],['Isis Lock','boat'],
  ['St Giles Church','spire'],['Sheldonian Theatre','dome'],['Balliol','library'],
  ['Worcester College','library'],['Magdalen Bridge','bridge'],['Rewley Road Station','train']
]

const ink='#443629',stone='#f9dda4',shade='#c8905b',red='#ae5037',slate='#517273',gold='#efb44e'
const path=(d,fill='none',width=1.4)=>`<path d="${d}" fill="${fill}" stroke-width="${width}"/>`
const box=(x,y,w,h,c=stone)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const row=(x,n,step,draw)=>Array.from({length:n},(_,i)=>draw(x+i*step)).join('')
const windows=(x,y,n,step,h=8)=>row(x,n,step,u=>path(`M${u} ${y}v-${h}q2-5 4 0v${h}z`,slate,1))
const flag=(x,y)=>path(`M${x} ${y}v-14q5-4 13 0l-4 3 3 3q-6-2-12 0`,red)
const tree=(x,y,r)=>path(`M${x} ${y}v-15`,ink,3)+circle(x,y-9-r,r,'#698850')+
  circle(x-r*.46,y-9-r*1.4,r*.72,'#93aa59')+path(`M${x} ${y-3}v-10l-4-4m4 7 4-5`)
const trees=tree(25,68,12)+tree(49,68,18)+tree(72,68,11)
const tower=(x,y,w)=>box(x,y,w,67-y)+box(x+w-5,y,5,67-y,shade)+
  path(`M${x-2} ${y+5}v-9h5v4h5v-4h5v4h5v-4h${w-14}v9z`,stone)+
  windows(x+4,y+19,2,7)+windows(x+4,62,2,7,11)
const wing=box(10,45,76,21)+path('M7 46 16 34H79L89 46Z',red)+windows(14,61,9,8)
const clock=circle(48,44,8,'#fff6d5')+path('M48 38v6l5 2')
function house(x,y,c){
  return box(x,y,21,66-y)+box(x+15,y-11,4,11,shade)+path(`M${x-2} ${y}l12-13 13 13z`,c)+
    windows(x+4,y+10,2,8,5)+box(x+8,57,6,9,slate)
}
const icons={
  mayfly:path('M67 29 80 16H87L84 31 88 53H82L68 42',slate)+
    path('M3 35Q5 24 22 23H64Q78 24 92 34Q75 46 57 46H22Q5 45 3 35Z','#fff3c4')+
    path('M3 35Q8 24 22 23H64Q78 24 92 34Q74 32 53 32Q21 31 3 35Z','#adc4bd')+
    path('M5 37Q55 45 90 35M17 24Q13 34 17 45M70 25Q66 35 70 44M20 46 27 55 34 46M56 46 63 55 70 44M26 53H64')+
    box(21,54,12,4,red)+box(57,54,12,4,red),
  sighs:house(4,28,slate)+house(71,28,slate)+
    path('M23 61V30L48 18L73 30V61Q48 31 23 61Z',stone)+
    path('M23 61Q48 24 73 61M21 30L48 17L75 30',shade,2)+
    windows(28,42,6,7,7)+path('M40 25Q43 23 43 17L48 13L53 17Q53 23 56 25Z',stone)+circle(48,20,3,red),
  library:wing+tower(6,38,20)+tower(70,38,20)+tower(35,24,26)+flag(48,20)+
    path('M41 67V56Q48 43 55 56V67Z',ink)+path('M33 47h30M7 38V27M25 38V27M71 38V27M89 38V27'),
  tom:wing+box(35,29,26,38)+path('M32 30Q47 22 41 15Q48 10 48 4Q48 10 55 15Q49 22 64 30Z',slate)+
    path('M48 6V0M33 32h30M33 51h30')+windows(39,46,3,7,8)+path('M42 67v-7q6-13 12 0v7',ink),
  dome:path('M19 35C22 5 74 5 77 35Z',slate)+path('M32 34Q33 18 45 13M48 13V34M52 13Q63 17 65 34','#0000',1)+
    box(43,7,10,6)+path('M41 7 48 1 55 7Z',gold)+box(20,34,56,29)+
    box(16,33,64,4)+windows(24,55,7,7.4,10)+row(20,8,7.5,x=>box(x,37,2,22,'#fff0c7'))+
    box(16,58,64,5,shade)+box(13,63,70,4)+path('M44 67v-6q4-7 8 0v6',ink),
  spire:wing+tower(34,16,28)+row(34,3,14,x=>path(`M${x-2} 22l2-20 2 20v44h-4z`,stone))+path('M32 41H64M32 45H64'),
  clock:tower(33,16,30)+flag(49,12)+clock+path('M31 54h34M44 67V57q4-6 8 0v10',ink),
  castle:path('M2 67Q20 39 47 50T94 67Z','#96a559')+tower(17,30,25)+tower(41,17,32)+flag(56,13)+path('M12 68h70M52 67v-9q5-9 10 0v9',ink),
  museum:wing+box(19,35,58,28,shade)+row(21,6,10,x=>box(x,36,4,26,'#fff1ca'))+
    path('M12 36 48 15 84 36Z',stone)+path('M22 32 48 20 74 32Z',shade)+circle(48,27,3,gold)+box(15,62,66,5),
  gothic:wing+path('M30 65V39L48 8 66 39V65Z',stone)+path('M24 43 48 4 72 43M30 41 48 12 66 41', 'none',2)+circle(48,34,7,slate)+
    path('M39 66V54Q48 33 57 54V66Z',slate)+path('M48 28v12M42 34h12M48 48V65',stone),
  houses:house(16,41,red)+house(57,42,slate)+house(36,33,red)+flag(46,21),
  market:wing+path('M8 48 16 29H80L88 48Z',red)+row(16,4,16,x=>path(`M${x} 48l5-19h8l-3 19q-5 9-10 0`,'#fff4cd'))+
    box(16,53,64,11,shade)+row(21,9,7,x=>circle(x,55,3,x%2?gold:red)),
  garden:trees+path('M13 67V49L32 36H64L83 49V67Z','#abd3b3')+
    path('M13 49H83M32 37 26 49V66M64 37 70 49V66M48 37V66M15 57H81')+
    row(10,9,9,x=>circle(x,65,3,x%2?gold:red)),
  trees,
  bridge:tree(22,58,13)+path('M4 63V46Q48 35 92 46V63H83Q72 40 61 63H58Q48 32 38 63H35Q24 40 13 63Z',stone)+
    path('M4 50Q48 39 92 50M12 66h24m6 3h19m5-3h17'),
  boat:path('M4 57Q46 64 92 55L81 66H15Z',red)+box(17,44,55,14,slate)+windows(21,55,5,10,6)+box(62,33,5,12,ink)+path('M7 69h28m18 0h34M64 30q-13-7-23-4T25 18'),
  farm:tree(18,66,11)+house(29,37,red)+row(56,3,12,x=>
    path(`M${x} 67V39m0 14q-10-3-6-13l6 6 6-6q4 10-6 13m0-10q-8-6 0-16 8 10 0 16`,gold)),
  mill:house(22,38,red)+house(43,43,slate)+circle(65,55,13,shade)+path('M65 42V68M52 55H78M56 46L74 64M56 64 74 46'),
  train:box(12,31,23,26,red)+box(9,28,29,4,slate)+box(17,35,12,10,'#fff4ce')+
    box(35,39,43,16,slate)+path('M61 39V28L57 23H73L69 28V39Z',ink)+circle(45,38,5,gold)+
    box(8,54,77,5,red)+row(21,3,22,x=>circle(x,60,8,ink)+circle(x,60,5,shade))+
    path('M21 60H65M4 69H92')+path('M65 19Q62 11 51 15C42 19 41 9 33 11Q18 13 15 5', 'none',2)
}
export function illustration(kind){
  return `<svg aria-hidden="true" viewBox="0 0 96 74"><ellipse cx="48" cy="67" rx="42" ry="5" fill="#805532" opacity=".24" stroke="none"/>${icons[kind]}</svg>`
}
