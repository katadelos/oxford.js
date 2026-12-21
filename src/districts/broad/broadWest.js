import {west} from '../../survey/broadLine.js'
import {material} from '../../architecture/materials.js'
import {brick,trim,iron,sides} from '../../architecture/range.js'
import {streetHouse,slateRoof,sash} from '../../architecture/streetHouse.js'

// Before the 1928 demolition. Nos 4–5, 6 and 7–8 measure respectively
// 12.98, 7.16 and 11.35 m in the 1772 survey quoted by Oxford History.
// Keep the bend at Baker's and work west from the Coxeter gable.
const render=tint=>material('render',tint)
const pale=render('#ede4cf'),buff=render('#d9cab3')
const source='Oxford History, Broad Street south, '
const inferred='Plot divisions, heights, roof pitches, rear walls, paint, lettering and stock.'
const roof={...slateRoof,chimney:brick}
function house(number,from,to,description,details){
  return streetHouse({id:'broad-street/'+number,period:1904,from,to,source:source+description,
    inferred,cornice:true,...details})
}

// Street View, June 2022, looking south from (330,65). The narrow
// sidelights have their own reveals. Keep the fascia division beneath
// the centre stack and the two orders of string courses continuous.
function pair(from,to){
  const {front:f}=house('7-8',from,to,
    '7 and 8, Watsons and Bravissimo photographs, HE 1185307, occupier tables and Lindsey advert (Kelly’s 1908). Street View June 2022.',{
      depth:11.8,eaves:11.17,wall:buff,roof:{...roof,rise:2.32,stacks:[0]},
      bays:2,storeys:[{kind:'projection'},{kind:'projection'}],
      shops:[
        {id:'lindsey',width:5.72,name:'LINDSEY & SONS',trade:'optician',entry:0,tint:'#ae966d',arched:true,lights:1,return:'square'},
        {id:'williams',name:'WILLIAMS & NORGATE',trade:'books',entry:1,tint:'#263637',return:'splay',shelves:3}
      ]})
  for(const side of sides)for(const [y,height] of [[5.42,2.51],[9.01,2.02]]){
    for(const i of [-1,0,1]){
      f.opening({...sash,id:[side,y,i].join('-'),x:side*f.w/4+i*1.34,y,width:i?.59:1.23,height,lights:i?1:2})
    }
  }
  for(const y of [3.85,7.44,10.61])f.box(0,y,.044,f.w,y<4?.24:.112,.234,trim)
  f.cyl(0,7.39,.18,.06,.06,7.04,iron,8)
}

// The three first-floor sashes light Stark’s drawing room. Minn
// POX0101369 shows a square-headed domestic sash at the western edge
// before the modern retail arcade. The other ground openings are inferred.
function stark(from,to){
  const {front:f}=house(6,from,to,
    '6, sale particulars, census, Kidston photograph and Street View June 2022 (321,64). POX0101369. Ground openings inferred.',{
      depth:10.7,eaves:11.84,wall:pale,roof:{...roof,rise:2.93,stacks:sides},
      bays:3,dentils:true,storeys:[
        {...sash,y:5.73,width:1.06,height:2.65,lights:2},
        {...sash,y:9.55,width:1.06,height:1.87}
      ]})
  for(const y of [4.01,7.69])f.box(0,y,.061,f.w,.23,.264,'#bda888')
  f.door({id:'hall',kind:'panelled',width:1.68,height:2.58,sill:.11,paired:true,
    fanlight:'round',fanHeight:.84,paint:'#253831',trim})
  for(const i of sides)f.opening({...sash,id:'room-'+i,x:i*f.w/3,y:2.08,width:1.17,height:2.19})
}

// Minn, POX0101369 (4 Dec 1928), looking west. Five sash axes over
// adjoining entrances. The first floor has heavy projecting hoods.
// The heads of the demolished houses and their colours are uncertain.
function residences(from,to){
  const {front:f}=house('4-5',from,to,
    '4 and 5, Herbertson and Briscoe. Henry Minn POX0101369. Division and roof inferred.',{
      depth:12.46,eaves:12.28,wall:material('brick','#ab7460'),roof:{...roof,rise:2.93,stacks:sides},
      bays:5,storeys:[{kind:'projection'},{kind:'projection'}]})
  const axes=[-4.54,-2.09,.46,2.93,4.96]
  for(const [i,x] of axes.entries()){
    for(const [y,height] of [[6.36,2.43],[10.17,1.91]]){
      f.opening({...sash,id:'sash-'+i+'-'+y,x,y,height,width:1.22})
      if(y<7){
        f.box(x,7.69,.09,1.54,.18,.31,trim)
        f.box(x,7.814,.16,1.72,.087,.47,trim)
      }
    }
  }
  f.box(0,4.05,.104,f.w,.21,.34,trim)
  for(const k of sides){
    const x=.96+k*.92
    f.door({id:'hall-'+k,x,width:1.28,height:2.61,sill:.24,kind:'panelled',
      fanlight:'square',fanHeight:.58,paint:'#302e26',trim})
    f.box(x,.063,.44,1.71,.126,.48,trim)
    f.box(x,.157,.235,1.68,.14,.39,trim)
    f.box(x,3.56,.15,1.79,.15,.49,trim)
  }
  for(const [i,x] of [-4.65,-3.21,-1.77,4.67].entries())
    f.opening({...sash,id:'ground-'+i,x,y:2.22,width:i===3?1.51:1.09,height:2.39})
}

// Jackson's Oxford Journal, 9 Nov 1867, Baker's advertisement. The long
// iron crest and glazed showroom at the west end distinguish the shop.
// Survival of these fittings after the 1882 work is an inference.
function baker(from,to){
  const {front:f}=house(1,from,to,
    '1–3, Baker advert (JOJ 9 Nov 1867), 1901 lodgings. Survival of earlier ironwork uncertain.',{
      depth:11.2,eaves:10.19,wall:render('#d6c5a8'),roof:{...roof,rise:2.48,stacks:sides},
      bays:7,storeys:[{kind:'projection'},{kind:'projection'}],
      shops:[
        {id:'carpets',width:9.02,name:'W. BAKER   •   CARPET & FURNISHING WAREHOUSE',
          trade:'cloth',tint:'#43312a',entry:-1,arched:true,lights:7,return:'square'},
        {id:'furniture',name:'W. BAKER & CO.',trade:'chair',entry:-1,tint:'#43312a',return:'square',shelves:1}
      ]})
  for(const [i,v] of [.088,.203,.36,.455,.61,.77,.895].entries()){
    const x=(v-.5)*f.w
    for(const y of [5.29,8.39]){
      if(y<6&&i>4)continue
      f.opening({...sash,id:'lodging-'+i+'-'+y,x,y,width:i>4?1.32:1.07,height:1.87,lights:2})
    }
  }
  f.bay({id:'showroom',x:f.w*.337,width:f.w*.286,projection:.45,lights:5,
    returnLights:0,columns:1,rows:2,y:5.47,height:2.29,surround:'#534238'})
  for(const y of [3.79,4.17])f.box(0,y,.658,f.w,.042,.049,iron)
  for(let i=0;i<24;i++){
    const x=f.w*((i+.5)/24-.5)
    f.box(x,4.02,.658,.036,.53,.036,iron)
    for(const k of sides)f.beam(x,4.09,.658,x+.243*k,3.82,.658,.031,iron)
  }
}

export function broadWest(){
  const two=[290.04,81.29],three=[295.73,80.38],six=[314.32,78.87],seven=[321.68,77.99]
  baker(two,west[1])
  house(2,three,two,'1–3, Staniland from 1893. Ground floor altered 1882. Upper rooms shared with 1.',{
    depth:11.32,eaves:10.36,wall:buff,roof:{...roof,rise:2.47},
    bays:2,storeys:[sash,sash],shop:{name:'E. M. STANILAND',trade:'cigars',entry:1,tint:'#352f26',style:'oak'}})
  house(3,west[4],three,'1–3. Gardner, 1891 census and Kelly’s 1896–97. Continuity to 1904 uncertain. Minn POX0101369.',{
    depth:11.73,eaves:10.72,wall:material('brick','#9a6150'),roof:{...roof,rise:2.64},
    bays:2,storeys:[{...sash,lights:2},{...sash,lights:2}],
    shop:{name:'W. C. GARDNER',trade:'cigars',entry:-1,tint:'#343e35',lights:3,return:'square'}})
  residences(six,west[4])
  stark(seven,six)
  pair(west[9],seven)
}
