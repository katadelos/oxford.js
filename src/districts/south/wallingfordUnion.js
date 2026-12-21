import {streetRange} from '../../architecture/stoneRange.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {sash} from '../../architecture/streetHouse.js'
import {material} from '../../architecture/materials.js'
import {stack,brick,slate,run,face,gradedSill} from '../../architecture/range.js'
import {path,parcel,gravel,pasture} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// OS 25-inch SU6089 NW. The sheet clips the west end of the Union.
// Peter Higginbotham, The Workhouse in Wallingford, Berkshire:
// Plowman extensions and 1871 plan. Keep the later detached eastern
// ward and the narrow necks between the projecting end pavilions.
const red=material('brick','#975844'),buff=material('brick','#bb9068')
const source='OS 25-inch SU6089 NW, workhouses.org.uk/Wallingford/'
const inferred='Ward uses, brick colours, sash divisions, stacks and heights'
function ward(id,from,to,depth,eaves,bays,door,wall=red){
  const rise=Math.min(depth*.35,3.54)
  const {front,rear}=streetRange({id:'wallingford/union/'+id,from,to,depth,eaves,period:1905,
    wall,source,inferred,roof:{rise,cover:slate}})
  for(const f of [front,rear]){
    f.box(0,eaves-.22,0,f.w,.22,.26,'#c9ac87')
    const floors=eaves>6?2:1
    for(let i=0;i<bays;i++){
      const x=f.w*((i+.5)/bays-.5)
      for(let j=0;j<floors;j++){
        if(!j&&i===door&&f===front)f.door({id:'ward-door',x,width:1.41,height:2.59,paired:true,paint:'#354339'})
        else f.opening({...sash,id:'light-'+i+'-'+j,x,y:Math.min(2.02,eaves*.57)+j*3.25,width:1.17,height:Math.min(1.98,eaves*.5)})
      }
    }
  }
  for(let i=1;i<bays;i+=4)stack(front,front.w*(i/bays-.5),eaves+rise-.31,-depth/2,3,brick)
}
export function wallingfordUnion(g){
  ward('main',[9026.28,16700.75],[9040,16673.5],13.07,8.45,10,5)
  ward('south-block',[9004,16710.3],[9021.6,16717.4],11.46,7.36,6,2)
  ward('entry',[9028.9,16664.9],[9024.8,16663.8],3.22,5.5,1,0)
  ward('west-link',[9008.6,16680.8],[9018,16684.7],6.45,4.68,3,1)
  ward('neck',[9021.6,16704.1],[9023.8,16700],5.18,5.36,1,0)
  ward('central',[9044.3,16706.1],[9052.6,16686.2],10.45,7.5,6,3)
  ward('court',[9058,16696.6],[9061.8,16687.6],7.61,7.5,3,1)
  ward('north',[9082,16688],[9105,16696],6.5,5.25,7,3,buff)
  ward('detached',[9077.2,16761.2],[9093.2,16711.5],7.8,7.33,16,8)
  ward('north-end',[9081,16707],[9095,16711],4.1,7.75,4,1)
  ward('south-end',[9066,16762],[9079,16766],3.5,7.75,4,2)
  for(const [i,a,b] of [[1,9090.92,16719],[2,9087.3,16730],[3,9083.25,16742.7]])
    ward('ward-annexe-'+i,[a,b],[a+3.31,b+1.06],3.45,4.13,1,0,buff)
  ward('service',[9027,16734],[9032,16719],5,4.3,4,1,buff)
  ward('west',[9003.2,16691.6],[9011.8,16670.8],8.14,6.78,6,2)
  ward('laundry',[9035.7,16724.6],[9042.4,16727.3],3.2,3.19,2,0,buff)
  ward('lodge',[9062.6,16676.1],[9066.4,16677.2],6.41,4.2,1,0)
  ward('field-store',[9076.6,16555.6],[9092.9,16552.6],4.74,3.51,5,3,buff)
  path([[9020,16760],[9028,16736],[9056,16731],[9064,16714],[9062,16698],[9071,16671]],3.1,gravel)
  path([[9062,16698],[9079,16695],[9108,16705],[9084,16772],[9061,16766],[9070,16734],[9056,16731]],2.35,gravel)
  parcel([[9189,16582],[9287,16598],[9282,16680],[9184,16677]],pasture)
  unionTerrace()
  for(let i=0;i<16;i++)tree(g,9181-i*.86,16592+i*5.7,6+i%4)
}

// SU6089 NW. The stipple ends at the back of the long western range.
// Three pairs of projections and the narrow terminal wing extend east
// into the gardens. The open strips beyond run out to the line of trees.
function unionTerrace(){
  const source='OS SU6089 NW, Union Terrace, west of the allotment gardens'
  const inferred='Door positions, scullery use, wall colours and ridge heights'
  const s=run(9163.32,16509.16,9160.55,16542.37),depth=8.05
  const {front,rear,plots}=pairedTerrace(s,{id:'wallingford/union-terrace/north',period:1905,source,inferred,
    width:s.w,base:-1.4,wall:red,depth,eaves:5.86,houses:8,doorInset:.85,windowFraction:.17,
    roof:{rise:2.58,cover:slate}})
  for(const {id,door,window,party} of plots){
    front.door({id:id+'-entry',x:door,width:1,height:2.24,paint:'#354339',sill:gradedSill(front,door,1)})
    for(const y of [1.56,4.34]){
      front.opening({...sash,id:id+'-'+y,x:window,y,width:1.18,height:1.62})
      if(y>2)rear.opening({...sash,id:id+'-yard',x:-window,y,width:1.11,height:1.42})
    }
    if(party!==null)stack(front,party,8.13,-4.02,4,brick)
  }
  for(const [index,dist,width,length] of [[1,8.68,3.68,5.1],[2,16.67,3.8,5.12],
    [3,24.68,3.92,5.21],[4,31.37,2.37,4.94]]){
    const wing=face(s,dist-s.w/2-width/2,-depth-length/2,-Math.PI/2)
    wing.w=length
    const {front,rear}=streetRange({id:'wallingford/union-terrace/return-'+index,period:1905,source,inferred,
      depth:width,eaves:2.98,wall:buff,roof:{rise:1.27,cover:slate}},wing)
    for(const f of index===4?[front]:[front,rear]){
      f.door({id:'scullery',x:-1.07,width:.94,height:2.1,kind:'boarded',sill:gradedSill(f,-1.07,.94)})
      f.opening({id:'light',x:1.03,y:1.59,width:1.12,height:1.16,kind:'casement',lights:2})
    }
  }
  // Only the isolated northern end reaches the edge of the plate.
  ward('terrace-end',[9163.95,16500.3],[9163.39,16508.92],4.15,3.4,2,0)
  for(const [id,a,b,A,B,d] of [
    ['villas',9169,16551.9,9168.1,16563.3,7.35],['end',9165.7,16572.3,9164.8,16583.4,8.56]]){
    const f=run(a,b,A,B)
    const {front,rear,plots}=pairedTerrace(f,{id:'wallingford/union-terrace/'+id,period:1905,source,inferred,
      width:f.w,base:-1.4,wall:red,depth:d,eaves:5.86,houses:2,doorInset:.94,windowFraction:.17,
      roof:{rise:2.58,cover:slate}})
    for(const {id,door,window} of plots){
      front.door({id:id+'-entry',x:door,width:1,height:2.24,paint:'#354339',sill:gradedSill(front,door,1)})
      rear.door({id:id+'-back',x:-door,width:.94,height:2.12,kind:'boarded',sill:gradedSill(rear,-door,.94)})
      for(const side of [front,rear])for(const y of [1.56,4.34])
        side.opening({...sash,id:id+'-'+y,x:side===front?window:-window,y,width:1.18,height:1.62})
    }
    stack(front,0,8.13,-d/2,4,brick)
  }
  ward('terrace-tool-shed',[9159.5,16556.5],[9159.33,16559.8],2.48,2.79,1,0,buff)
  ward('terrace-shed',[9157.7,16576.9],[9157.4,16579.8],2.66,2.79,1,0,buff)
  path([[9161.5,16500],[9158.2,16543],[9155.6,16579],[9152,16639],[9145,16684]],1.49,gravel)
}
