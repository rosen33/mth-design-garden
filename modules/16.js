const ASSET_URLS={"disciplines-1.jpg": "./assets/disciplines-1.jpg", "disciplines-2.jpg": "./assets/disciplines-2.jpg", "disciplines-3.jpg": "./assets/disciplines-3.jpg", "disciplines-4.jpg": "./assets/disciplines-4.jpg", "disciplines-5.jpg": "./assets/disciplines-5.jpg", "multispecies-1.jpg": "./assets/multispecies-1.jpg", "multispecies-2.jpg": "./assets/multispecies-2.jpg", "multispecies-3.jpg": "./assets/multispecies-3.jpg", "multispecies-4.jpg": "./assets/multispecies-4.jpg", "multispecies-5.jpg": "./assets/multispecies-5.jpg", "posthuman-0.png": "./assets/posthuman-0.png", "posthuman-1.png": "./assets/posthuman-1.png", "dualisms-1.jpg": "./assets/dualisms-1.jpg", "dualisms-2.jpg": "./assets/dualisms-2.jpg", "dualisms-3.jpg": "./assets/dualisms-3.jpg", "dualisms-4.jpg": "./assets/dualisms-4.jpg", "dualisms-5.jpg": "./assets/dualisms-5.jpg", "dualisms-6.jpg": "./assets/dualisms-6.jpg", "dualisms-7.jpg": "./assets/dualisms-7.jpg", "seeds.jpg": "./assets/seeds.jpg", "covers.png": "./assets/covers.png", "garden-flower-0.png": "./assets/garden-flower-0.png", "garden-flower-1.png": "./assets/garden-flower-1.png", "garden-flower-2.png": "./assets/garden-flower-2.png", "garden-flower-3.png": "./assets/garden-flower-3.png", "garden-flower-4.png": "./assets/garden-flower-4.png", "garden-flower-5.png": "./assets/garden-flower-5.png", "garden-flower-6.png": "./assets/garden-flower-6.png", "iris.png": "./assets/iris.png", "meadow.png": "./assets/meadow.png", "oak-color.jpg": "./assets/oak-color.jpg", "oak-normal.jpg": "./assets/oak-normal.jpg", "oak-rough.jpg": "./assets/oak-rough.jpg", "dusk.hdr": "./assets/dusk.hdr"};
import * as THREE from 'three';
import { OrbitControls } from 'app/vendor/OrbitControls.js';
import { RoundedBoxGeometry } from 'app/vendor/jsm/geometries/RoundedBoxGeometry.js';
import { RGBELoader } from 'app/vendor/jsm/loaders/RGBELoader.js';
import { EffectComposer } from 'app/vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'app/vendor/jsm/postprocessing/RenderPass.js';
import { SSAOPass } from 'app/vendor/jsm/postprocessing/SSAOPass.js';
import { OutputPass } from 'app/vendor/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'app/vendor/jsm/postprocessing/ShaderPass.js';
import { sfx } from 'app/audio.js';
const stage=document.querySelector('#stage');
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;stage.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','可拖动环绕的三维书桌花园；书籍也可通过书目索引访问');
const scene=new THREE.Scene();scene.background=new THREE.Color('#f2f1eb');scene.fog=new THREE.Fog('#f2f1eb',65,140);
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,200);const narrow=()=>innerWidth<760;
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.07;controls.minDistance=4.8;controls.maxDistance=100;controls.maxPolarAngle=Math.PI*.48;controls.minPolarAngle=.35;controls.maxAzimuthAngle=.62;controls.minAzimuthAngle=-.62;controls.enablePan=true;controls.panSpeed=.55;
const target=new THREE.Vector3(0,2,0);let transition=null,activeRegion=null;
let area='desk';
const spatialRegions=new Map();
const gateCatalog={
 seed:['Speculating MtH Futures',"Imagining futures that no longer start only from human needs and desires, and using speculative design, design fiction, and prototyping to explore them.",'物种辨识','发芽记录','播期比较'],
 prune:['Caring & Reflecting MtH',"Exploring MtH Design through care and reflection: how we might care for nonhumans, and how to notice when that care still decides on their behalf through human values.",'枝条结构','切口观察','恢复追踪'],
 archive:['Further Reading','把能被引用、批注和复查的纸本文献放在一起，让观察与证据彼此对应。','田野问题','来源核对','证据整理'],
 measure:['Knowing & Noticing MtH',"Ways of noticing, knowing, and representing nonhumans, so that designers can perceive lives and worlds beyond their own.",'观察尺度','读数校准','重复记录'],
 graft:['Participating MtH',"Asking who can take part in design and what counts as participation, as animals, plants, materials, and ecosystems come to shape design processes.",'组织对接','固定方式','愈合观察'],
 play:['Playful More-than-Human Design',"Play as a way to meet nonhumans: as playmates, as forces that change the rules of a game, and as partners in new relationships.",'感官观察','材料试作','参与记录'],
 gateTools:['Rethinking Design Beyond the Human',"Rethinking design itself, from the nature and purpose of design to its theories, research paradigms, and concrete methods.",'劳动姿势','工具形态','田间试用']
};
window.canOpenRegion=id=>{const spatial=spatialRegions.get(id);if(spatial)return area===spatial.area&&activeRegion===id&&!transition&&camera.position.distanceTo(spatial.center)<spatial.limit;if(area!=='desk')return false;const r=window.libraryRegions.find(r=>r.id===id);return !!r&&activeRegion===id&&!transition&&camera.position.distanceTo(new THREE.Vector3(r.x,r.supplement?1.3:4.5,0))<16;};
window.ensureRegion=id=>{if(window.canOpenRegion(id))return true;window.focusRegion(id);return false;};
const sceneHeadings={
 desk:['Why More than Human?', 'Where does More than Human come from?'],
 gate:['How to Design More-than-Human?', 'Explore More-than-Human Design theories, methods,\nand strategies through the work of key researchers.'],
 garden:['Which fields explore more-than-human design?', '']
};
function view(mode,instant=false){
 if(!instant&&(mode!==area||activeRegion||transition))sfx.whoosh();sfx.setArea(mode);
 const [heading,subtitle]=sceneHeadings[mode];
 document.querySelector('.brand strong').textContent=heading;
 document.querySelector('.brand small').textContent=subtitle;
 document.querySelector('.brand small').style.whiteSpace='pre-line';
 area=mode;document.body.dataset.area=mode;if(!instant)setHover(null);activeRegion=null;document.body.dataset.focusedRegion="";const mobile=narrow();const distance=Math.max(24,12.8/(Math.tan(THREE.MathUtils.degToRad(21))*camera.aspect));const pos=mode==='gate'?new THREE.Vector3(10+Math.max(11.6,9/camera.aspect),4.7,-9.9-Math.max(0,1.6-camera.aspect)*3):mode==='garden'?new THREE.Vector3(6,14,-18+Math.max(18,25/camera.aspect)):new THREE.Vector3(1.2,Math.max(9.7,distance*.28),distance);const look=mode==='gate'?new THREE.Vector3(10,3.4,-11.8-Math.max(0,1.6-camera.aspect)*3):mode==='garden'?new THREE.Vector3(-1,1,-18):new THREE.Vector3(0,mobile?3.8:3.4,0);controls.maxAzimuthAngle=mode==='gate'?Math.PI*.7:.62;if(instant){camera.position.copy(pos);controls.target.copy(look);controls.update()}else transition={pos,look};document.body.classList.toggle('garden-view',mode!=='desk');document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.id===mode));}
window.focusRegion=(id)=>{const spatial=spatialRegions.get(id);
 if(spatial){if(area!==spatial.area||transition?.regionId===id)return;setHover(null);activeRegion=null;document.body.dataset.focusedRegion='';
 transition={regionId:id,look:spatial.center.clone(),pos:spatial.center.clone().add(spatial.offset)};return;}
 if(area!=='desk')return;const region=window.libraryRegions.find(r=>r.id===id);if(!region||transition?.regionId===id)return;activeRegion=null;document.body.dataset.focusedRegion='';const x=region.x;transition={regionId:id,pos:new THREE.Vector3(x+.5,region.supplement?3.25:region.editorial?6.25:6.9,region.supplement?7.3:region.editorial?7.3:8.0),look:new THREE.Vector3(x,region.supplement?1.3:4.5,0)};document.body.classList.remove('garden-view');};
// Claude: one place that decides what the hint and the reset button say, from the current state.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const overviewHints={desk:'Click a section to move closer',gate:'Click a tool group to move closer',garden:'Click a bed or an object to move closer'};
const focusHints={desk:'Click a book to open it',gate:'Click a tool to meet its researcher',garden:'Click a plant to read its paper'};
let hintState='';
function updateHint(){
 const hint=document.querySelector('.hint'),reset=document.querySelector('#reset');
 const moving=!!transition,focused=!!activeRegion;
 const feature=focused && !moving && spatialRegions.get(activeRegion)?.feature;
 const main=feature?'Read article · '+feature.userData.item.title:moving?(transition.regionId?'Moving closer…':'Moving…'):focused?focusHints[area]:overviewHints[area];
 const sub=focused?(area==='desk'?'Section title → introduction · Esc to go back':'Esc to go back'):'Drag to orbit · Scroll to zoom';
 const state=main+'|'+sub+'|'+(feature?activeRegion:'');if(state===hintState)return;hintState=state;
 hint.innerHTML=(feature?'<button type="button" class="feature-read">'+main+'</button>':'<b>'+main+'</b>')+'<span>'+sub+'</span>';
 if(feature) hint.querySelector('button').onclick=()=>openObject(feature);
 const back=focused||transition?.regionId;reset.textContent=back?'← Back to overview':'Reset view';reset.classList.toggle('is-back',!!back);
 document.body.classList.toggle('is-focused',focused);document.body.classList.toggle('is-moving',moving);
}
{const focusBase=window.focusRegion;window.focusRegion=id=>{const before=transition;focusBase(id);if(transition&&transition!==before)sfx.whoosh(.9);};}
view('desk',true);document.querySelector('#gate').onclick=()=>view('gate');document.querySelector('#desk').onclick=()=>view('desk');document.querySelector('#garden').onclick=()=>view('garden');document.querySelector('#reset').onclick=()=>view(area);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&(activeRegion||transition)){e.preventDefault();view(area);}});
scene.add(new THREE.HemisphereLight(0xffe1c5,0xb18a68,1.10));const sun=new THREE.DirectionalLight(0xffb479,3.15);sun.position.set(-26,10,-36);sun.target.position.set(0,0,-12);scene.add(sun.target);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-29,right:29,top:27,bottom:-27,near:.5,far:90});sun.shadow.bias=-.0003;sun.shadow.normalBias=.025;sun.shadow.radius=5;scene.add(sun);const fill=new THREE.DirectionalLight(0xffe4d4,.36);fill.position.set(8,6,-8);scene.add(fill);
const mat=(c,rough=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:rough});
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}
let seed=93;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function woodTexture(base){return canvasTex(1024,512,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<2100;i++){let y=rnd()*h;c.strokeStyle=`rgba(${rnd()>.35?'78,43,18':'248,220,168'},${.025+rnd()*.08})`;c.lineWidth=.2+rnd()*1.8;c.beginPath();let ph=rnd()*6;for(let x=0;x<=w;x+=8){let yy=y+Math.sin(x/110+ph)*2+Math.sin(x/290+ph)*7;c.lineTo(x,yy)}c.stroke()}for(let j=0;j<6;j++){let x=rnd()*w,y=rnd()*h;c.strokeStyle='#68452218';for(let k=0;k<13;k++){c.beginPath();c.ellipse(x,y,12+k*8,2+k*1.3,.03,0,Math.PI*2);c.stroke()}}});}
const loader=new THREE.TextureLoader();
function loadTex(file,color=true){const t=loader.load(ASSET_URLS[file]);t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const oakT=loadTex('oak-color.jpg'),normalT=loadTex('oak-normal.jpg',false),roughT=loadTex('oak-rough.jpg',false);
for(const t of [oakT,normalT,roughT]){t.center.set(.5,.5);t.rotation=Math.PI/2;}
function wood(t,color='#ffffff'){return new THREE.MeshStandardMaterial({map:t,normalMap:normalT,normalScale:new THREE.Vector2(.48,.48),roughnessMap:roughT,roughness:.77,color,envMapIntensity:.65})}
const oak=wood(oakT,'#eadbc4'),lightOak=wood(oakT,'#fff9ed'),darkOak=wood(oakT,'#b3997b'),edge=mat('#936b43'),steel=new THREE.MeshStandardMaterial({color:'#7e8583',metalness:.94,roughness:.47}),brass=new THREE.MeshStandardMaterial({color:'#8e7a4e',metalness:.93,roughness:.45});
new RGBELoader().load(ASSET_URLS['dusk.hdr'],hdr=>{hdr.mapping=THREE.EquirectangularReflectionMapping;const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(hdr).texture;scene.environmentIntensity=.8;hdr.dispose();pmrem.dispose()});

function box(w,h,d,m,x,y,z,parent=scene){const b=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.025,w*.12,h*.12,d*.12)),m);b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;parent.add(b);return b}
function cylinder(r1,r2,h,m,x,y,z,parent=scene,sides=16){const b=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,sides),m);b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;parent.add(b);return b}
function ball(r,m,x,y,z,parent=scene){const b=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),m);b.position.set(x,y,z);b.castShadow=true;parent.add(b);return b}
function label(text,w,h,size=48,bg='#e9e4d4',color='#4d4c3f'){return new THREE.MeshBasicMaterial({map:canvasTex(512,128,(c)=>{c.fillStyle=bg;c.fillRect(0,0,512,128);c.fillStyle=color;c.font=`${size}px "Iowan Old Style","Palatino Linotype",Palatino,"Songti SC",Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,66)}),side:THREE.DoubleSide})}
const terrain=new THREE.PlaneGeometry(360,360,200,200);
terrain.rotateX(-Math.PI/2);
const terrainVertices=terrain.attributes.position;
for(let i=0;i<terrainVertices.count;i++){
 const x=terrainVertices.getX(i),z=terrainVertices.getZ(i);
 // The exhibit sits on a level clearing; dune relief grows gradually outside it.
 const distance=Math.hypot(Math.max(-13-x,0,x-12),Math.max(-31-z,0,z-4));
 const rise=THREE.MathUtils.smoothstep(distance,0,19);
 const ridge=.5+.5*Math.sin(x*.112+z*.085+1.8*Math.sin(z*.065));
 const broad=.5+.5*Math.sin(x*.052-z*.097);
 terrainVertices.setY(i,rise*(2.8*ridge*ridge+.8*broad)-.012);
}
terrain.computeVertexNormals();
const floor=new THREE.Mesh(terrain,mat('#fff3dd',.96));
floor.receiveShadow=true;scene.add(floor);
// 21 units: exactly 2.5 times the previous 8.4-unit desk.
const table=new THREE.Group();table.name='long-table';scene.add(table);
const redSteel=new THREE.MeshStandardMaterial({color:'#af1729',metalness:.9,roughness:.38});
const yellowSteel=new THREE.MeshStandardMaterial({color:'#e6ad27',metalness:.9,roughness:.42});
// Individual reclaimed boards, with small seams, irregular end grain and worn pores.
for(let i=0;i<24;i++){
 const tex=oakT.clone();tex.needsUpdate=true;tex.rotation=0;tex.offset.set(rnd(),rnd());tex.repeat.set(.3,1.1);
 const boardMat=wood(tex,new THREE.Color().setHSL(.095,.25,.72+rnd()*.1));
 const endBoard=i===0||i===23;
 // Actual chipped silhouettes at the four corners, with shallow worn ends on other boards.
 const outline=new THREE.Shape();const half=.436,depth=1.6;
 for(let k=0;k<=28;k++){const x=-half+k/28*half*2;const corner=endBoard?Math.pow(Math.abs(x)/half,5)*.13:0;const z=-depth+corner+rnd()*(endBoard?.08:.018);if(k===0)outline.moveTo(x,z);else outline.lineTo(x,z);}
 for(let k=0;k<=28;k++){const x=half-k/28*half*2;const corner=endBoard?Math.pow(Math.abs(x)/half,5)*.13:0;outline.lineTo(x,depth-corner-rnd()*(endBoard?.08:.018));}outline.closePath();
 const geo=new THREE.ExtrudeGeometry(outline,{depth:.23,bevelEnabled:true,bevelSize:.012,bevelThickness:.009,bevelSegments:1,steps:1});geo.rotateX(-Math.PI/2);
 const board=new THREE.Mesh(geo,boardMat);board.position.set((i-11.5)*.875,3.355,0);board.castShadow=board.receiveShadow=true;table.add(board);
 // End-grain cavities and splinter channels cluster at the corners rather than speckling the entire top.
 for(const end of [-1,1]){
 const damage=(i<2||i>21)?1:.16;
 const scarMap=canvasTex(256,192,c=>{c.clearRect(0,0,256,192);for(let n=0;n<Math.floor(130*damage);n++){const x=rnd()*256,y=150+rnd()*42-rnd()*rnd()*105;const r=1+rnd()*5;c.fillStyle='rgba(56,35,16,'+(.45+rnd()*.45)+')';c.beginPath();c.ellipse(x,y,r*.65,r*(1+rnd()*2.8),-.15,0,Math.PI*2);c.fill();c.strokeStyle='#aa80514d';c.lineWidth=1;c.stroke();}});
 const scars=new THREE.Mesh(new THREE.PlaneGeometry(.86,.38),new THREE.MeshStandardMaterial({map:scarMap,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1}));scars.rotation.x=-Math.PI/2;scars.rotation.z=end<0?Math.PI:0;scars.position.set((i-11.5)*.875,3.595,end*1.36);table.add(scars);
 for(let n=0;n<Math.floor(24*damage);n++){const pit=new THREE.Mesh(new THREE.SphereGeometry(.012+rnd()*.023,6,4),mat('#59402a'));pit.scale.set(1.1,.5,.35);pit.position.set((i-11.5)*.875+(rnd()-.5)*.78,3.38+rnd()*.16,end*(1.56-rnd()*.035));table.add(pit);}
 }

 for(let j=0;j<(i%5===0?12:3);j++){const pore=new THREE.Mesh(new THREE.CircleGeometry(.009+rnd()*.019,7),mat('#5d4630'));pore.rotation.x=-Math.PI/2;pore.position.set((i-11.5)*.875+(rnd()-.5)*.8,3.588,(rnd()-.5)*3.05);pore.scale.y=.7+rnd()*2;table.add(pore);}
}
for(const z of [-1.29,1.29])box(20.25,.27,.14,redSteel,0,3.22,z,table);
for(const x of [-9.15,9.15]){
 box(.15,.26,2.7,redSteel,x,3.2,0,table);
 for(const z of [-1.29,1.29]){
 box(.27,3.12,.16,redSteel,x,1.62,z,table);
 box(.08,3.12,.30,redSteel,x+(x<0?.1:-.1),1.62,z-.06,table);
 const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(x<0?1.05:-1.05,0);sh.lineTo(0,-.65);sh.closePath();
 const brace=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.055,bevelEnabled:false}),yellowSteel);brace.position.set(x,3.12,z-.04);brace.castShadow=true;table.add(brace);
 for(const y of [2.8,3.04]){const bolt=ball(.032,brass,x,y,z+.09,table);bolt.scale.z=.3;}
 }
}
const bookNames=window.libraryBooks.map(b=>b.title);
const bookColors=['#3d6055','#bc754c','#64718b','#9d9669','#6d7c58','#b98a66','#525f6e'];
const pickables=[],books=[];
function register(obj,data){obj.userData.item=data;obj.traverse(c=>{if(c.isMesh){c.userData.root=obj;pickables.push(c)}});}
const coverAtlas=loadTex('covers.png');
// Claude: fine paper fibre noise (roughness/bump) and stacked page-edge texture for the text block.
const paperGrain=canvasTex(256,256,(c,w,h)=>{const d=c.createImageData(w,h);let k=7;for(let i=0;i<d.data.length;i+=4){k=(k*16807)%2147483647;const v=150+(k%70)+((i/4)%w%9===0?12:0);d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}c.putImageData(d,0,0)});
paperGrain.colorSpace=THREE.NoColorSpace;paperGrain.wrapS=paperGrain.wrapT=THREE.RepeatWrapping;paperGrain.repeat.set(3,3);
const pageEdge=new THREE.MeshStandardMaterial({color:'#efe6d1',roughness:.92,map:canvasTex(64,512,(c,w,h)=>{c.fillStyle='#f3ecdb';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){c.fillStyle=`rgba(120,96,64,${.05+Math.random()*.11})`;c.fillRect(0,y,w,1)}})});
pageEdge.map.rotation=Math.PI/2;pageEdge.map.center.set(.5,.5);
function coverTexture(title,color,index){if(window.libraryBooks[index].image)return loadTex(window.libraryBooks[index].image);let cell=window.libraryBooks[index].cover%8,t=coverAtlas.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.repeat.set(.25,.5);t.offset.set((cell%4)*.25,cell<4?.5:0);return t;}

function createBook(i,x,y,z,w=1,h=1.3,parent=scene){if(window.libraryBooks[i].ratio)w=h*window.libraryBooks[i].ratio;const group=new THREE.Group();group.position.set(x,y,z);parent.add(group);const depth=.12;box(w-.035,h-.035,depth,pageEdge,0,h/2,0,group);const cm=mat(bookColors[i%7]);box(w+.025,h+.025,.035,cm,0,h/2,-depth/2-.015,group);box(w+.025,h+.025,.035,cm,0,h/2,depth/2+.015,group);box(.05,h+.025,depth+.06,cm,-w/2,h/2,0,group);const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshPhysicalMaterial({map:coverTexture(bookNames[i],bookColors[i%7],i),roughness:.64,roughnessMap:paperGrain,bumpMap:paperGrain,bumpScale:.0018,clearcoat:.22,clearcoatRoughness:.55,sheen:.25,sheenRoughness:.8,sheenColor:new THREE.Color('#fff1dc'),envMapIntensity:.55}));face.position.set(0,h/2,depth/2+.034);group.add(face);for(let j=0;j<7;j++)box(w-.035,.003,.001,mat('#c5bcaa'),0,h*(.15+j*.1),depth/2+.001,group);group.rotation.y=(rnd()-.5)*.1;group.userData.baseY=y;register(group,{type:'book',index:i,title:bookNames[i],height:h});books.push(group);return group}
// Four independent tabletop scenes, with at least 1.7 units of clear tabletop between them.
// Low two-pocket magazine display racks: broad backboards, shallow lips, leaning covers.
function magazineRack(x,indices,rows){const rack=new THREE.Group();rack.name='two-tier-magazine-rack';rack.position.set(x,3.59,-.2);scene.add(rack);
const paint=new THREE.MeshStandardMaterial({color:'#a6bec0',metalness:.9,roughness:.43});
for(let row=0;row<2;row++){const y=row*1.12,z=-row*.39;
const back=box(4.1,1.27,.09,paint,0,y+.64,z-.29,rack);back.rotation.x=-.10;
box(4.12,.07,.55,paint,0,y+.035,z-.04,rack);
box(4.15,.30,.075,paint,0,y+.16,z+.22,rack);
for(let side of [-2.04,2.04])box(.07,.37,.55,paint,side,y+.19,z-.04,rack);
}
const positions=x<0?[[-1.35,-.16,1.29],[-1.24,.13,1.36]]:[[-1.33,.06,1.25],[-.90,.78]];
const heights=x<0?[[1.18,.99,1.12],[1.32,1.13,1.23]]:[[1.11,1.23,1.04],[1.25,1.14]];
let k=0;
rows.forEach((count,row)=>{
 for(let j=0;j<count;j++){
  const book=createBook(indices[k++],positions[row][j],.09+row*1.12,-row*.39-.01,1.03,heights[row][j],rack);
  book.rotation.set(-.10,(j-1)*.035,[.023,-.032,.014][(j+row)%3]);
 }
});
return rack;}
magazineRack(-7.85,[3,4,5,0,1,2],[3,3]);
function flatBook(index,x,z,angle=0){const height=({6:1.23,7:1.38,8:1.26,9:1.16,10:1.30,11:1.36,12:1.21})[index]??1.32;const book=createBook(index,x,3.72,z,1.16,height);book.rotation.set(-Math.PI/2,0,angle);book.userData.flat=true;book.userData.item.flat=true;return book;}
flatBook(6,-7.85,1.52,-.04);
flatBook(7,-4.25,.7,-.09);flatBook(8,-2.65,.8,.08);
flatBook(9,2.30,-.12,-.04);flatBook(10,3.48,-.12,.03);flatBook(11,4.66,-.12,-.03);flatBook(12,2.88,1.38,.04);flatBook(window.libraryBooks.length-1,4.08,1.38,-.04);
magazineRack(7.85,[13,14,15,16,17],[3,2]);
// Aluminum all-in-one computer: its document is the editorial entry point.
const mac=new THREE.Group();mac.name='editorial-computer';mac.position.set(0,3.6,-.32);scene.add(mac);
// Fine horizontal grain varies the width of the reflected light on satin aluminium.
const brushedFinish=canvasTex(256,256,c=>{
 for(let y=0;y<256;y++){
  const value=Math.round(228+12*Math.sin(y*1.71)+8*Math.cos(y*2.43));
  c.fillStyle='rgb('+value+' '+value+' '+value+')';
  c.fillRect(0,y,256,1);
 }
});
brushedFinish.colorSpace=THREE.NoColorSpace;
const aluminum=new THREE.MeshStandardMaterial({color:'#dadbd9',metalness:.96,roughness:.40,roughnessMap:brushedFinish,envMapIntensity:1.05});
const glassEdge=new THREE.MeshPhysicalMaterial({color:'#0a0b0d',roughness:.19,metalness:.14,clearcoat:1,clearcoatRoughness:.13,envMapIntensity:.46});
const displayBody=new THREE.Group();displayBody.position.set(0,1.48,-.10);displayBody.rotation.x=-.055;mac.add(displayBody);
function roundedOutline(w,h,r){
 const x=w/2,y=h/2,s=new THREE.Shape();
 s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s;
}
function panel(w,h,r,d,m,y,z){
 const geometry=new THREE.ExtrudeGeometry(roundedOutline(w,h,r),{depth:d,bevelEnabled:true,bevelSize:.008,bevelThickness:.006,bevelSegments:3,curveSegments:8});
 const part=new THREE.Mesh(geometry,m);part.position.set(0,y,z);part.castShadow=true;displayBody.add(part);return part;
}
panel(2.94,2.03,.095,.039,aluminum,0,-.02);
panel(2.928,1.72,.082,.012,glassEdge,.148,.021);
// Smoothly domed rear shell, tapering into the thin perimeter.
const rearGeom=new THREE.PlaneGeometry(1,1,72,54);
const rearPos=rearGeom.attributes.position;
for(let i=0;i<rearPos.count;i++){
 const u=rearPos.getX(i)*2,v=rearPos.getY(i)*2;
 const radius=.095,px=Math.abs(u)*1.47,py=Math.abs(v)*1.015;
 const dx=Math.max(0,px-1.47+radius),dy=Math.max(0,py-1.015+radius),dist=Math.hypot(dx,dy);
 const factor=dist>radius?radius/dist:1;
 rearPos.setXYZ(i,-Math.sign(u)*(px-dx+dx*factor),Math.sign(v)*(py-dy+dy*factor),-.02-.18*(1-u*u)*(1-v*v));
}
rearGeom.computeVertexNormals();displayBody.add(new THREE.Mesh(rearGeom,aluminum));
const standShape=new THREE.Shape();
standShape.moveTo(-.44,0);standShape.lineTo(.44,0);standShape.lineTo(.245,1.78);standShape.lineTo(-.245,1.78);standShape.closePath();
const port=new THREE.Path();port.absellipse(0,1.22,.105,.105,0,Math.PI*2,true);standShape.holes.push(port);
// Build a continuous folded strip with a cable opening, using cross sections along the bend.
const standPath=new THREE.CurvePath();
const pathPoint=(y,z)=>new THREE.Vector3(0,y,z);
standPath.add(new THREE.LineCurve3(pathPoint(.035,.39),pathPoint(.035,-.32)));
standPath.add(new THREE.QuadraticBezierCurve3(pathPoint(.035,-.32),pathPoint(.035,-.54),pathPoint(.26,-.51)));
standPath.add(new THREE.LineCurve3(pathPoint(.26,-.51),pathPoint(1.37,-.24)));
const standMesh=new THREE.ExtrudeGeometry(standShape,{depth:.035,bevelEnabled:false,curveSegments:24});
// Subdivide the silhouette through the bend before bending the triangulated strip.
const strip=new THREE.Shape();const halfWidth=t=>.44-.195*t;
for(let i=0;i<=56;i++){const t=i/56;strip[i?'lineTo':'moveTo'](-halfWidth(t),1.78*t);}
for(let i=56;i>=0;i--){const t=i/56;strip.lineTo(halfWidth(t),1.78*t);}strip.closePath();strip.holes.push(port);
standMesh.dispose();
const bent=new THREE.ExtrudeGeometry(strip,{depth:.035,bevelEnabled:false,curveSegments:24});
const bp=bent.attributes.position;
for(let i=0;i<bp.count;i++){const t=THREE.MathUtils.clamp(bp.getY(i)/1.78,0,1),c=standPath.getPoint(t),dir=standPath.getTangent(t),th=bp.getZ(i);bp.setXYZ(i,bp.getX(i),c.y-dir.z*th,c.z+dir.y*th);}
bent.computeVertexNormals();const pedestal=new THREE.Mesh(bent,aluminum);pedestal.castShadow=pedestal.receiveShadow=true;mac.add(pedestal);
const badge=canvasTex(128,144,c=>{c.fillStyle='#101113';c.beginPath();c.moveTo(66,39);c.bezierCurveTo(51,40,45,29,29,36);c.bezierCurveTo(-1,48,9,96,27,120);c.bezierCurveTo(40,138,49,122,64,123);c.bezierCurveTo(80,123,88,138,101,119);c.lineTo(114,96);c.bezierCurveTo(91,86,89,61,109,48);c.bezierCurveTo(94,28,79,34,66,39);c.fill();c.beginPath();c.moveTo(63,32);c.quadraticCurveTo(62,11,86,4);c.quadraticCurveTo(86,25,63,32);c.fill();});
for(const [y,z,size,angle] of [[-.855,.034,.125,0],[.36,-.19,.32,Math.PI]]){
 const emblem=new THREE.Mesh(new THREE.PlaneGeometry(size,size*1.125),new THREE.MeshBasicMaterial({map:badge,transparent:true,depthWrite:false}));
 emblem.rotation.y=angle;emblem.position.set(0,y,z);displayBody.add(emblem);
}
for(let i=0;i<6;i++)box(i===0?.21:.066,.024,.016,glassEdge,-1.10+i*.13,-.77,-.08,displayBody);
const screenMap=canvasTex(1200,750,c=>{c.fillStyle='#bac8c4';c.fillRect(0,0,1200,750);c.fillStyle='#eff1ed';c.fillRect(0,0,1200,30);c.fillStyle='#56625d';c.font='17px "Avenir Next","Segoe UI","Helvetica Neue","PingFang SC",Arial,sans-serif';c.fillText('Finder     File     Edit     View',22,22);c.fillStyle='#f8f7f2';c.fillRect(220,65,760,635);c.fillStyle='#d9ded8';c.fillRect(220,65,760,34);for(let j=0;j<3;j++){c.fillStyle=['#d88c80','#d9bd72','#8eb496'][j];c.beginPath();c.arc(240+j*22,82,6,0,Math.PI*2);c.fill();}c.fillStyle='#727b70';c.font='18px "Iowan Old Style","Palatino Linotype",Palatino,"Songti SC",Georgia,serif';c.fillText('THE GARDEN LIBRARY / ABOUT',290,158);c.fillStyle='#303c34';c.font='bold 34px "Iowan Old Style","Palatino Linotype",Palatino,"Songti SC",Georgia,serif';c.fillText('About the MtH Design Garden',290,230);c.font='30px "Iowan Old Style","Palatino Linotype",Palatino,"Songti SC",Georgia,serif';c.fillText('Explore the garden',290,288);c.fillStyle='#8b9186';for(let j=0;j<11;j++)c.fillRect(290,340+j*23,j%4===3?410:610,4);c.fillStyle='#526b5d';c.font='24px "Iowan Old Style","Palatino Linotype",Palatino,"Songti SC",Georgia,serif';c.fillText('Open About  ↗',290,640);});
const screen=new THREE.Mesh(new THREE.PlaneGeometry(2.73,1.536),new THREE.MeshBasicMaterial({map:screenMap,toneMapped:false}));
screen.position.set(0,.15,.040);displayBody.add(screen);
const cameraLens=ball(.014,glassEdge,0,.956,.042,displayBody);cameraLens.scale.z=.24;
box(1.03,.037,.35,aluminum,0,.024,.85,mac);
const keys=mat('#faf8f1',.54);
for(let row=0;row<5;row++)for(let col=0;col<14;col++)box(.060,.012,.047,keys,(col-6.5)*.071,.048,.718+row*.065,mac);
const mouse=ball(.13,keys,.72,.048,.87,mac);mouse.scale.set(.66,.35,1.18);
register(mac,{type:'editorial',title:'About',height:1.5});
// Two open wooden crates. Front slats stop low enough to show covers.
function crate(x,z,name){const g=new THREE.Group();g.position.set(x,.04,z);scene.add(g);
box(4.8,.11,2,darkOak,0,.07,0,g);box(4.8,1.05,.10,oak,0,.58,-.95,g);for(let side of [-1,1])box(.12,1.12,2,oak,side*2.36,.61,0,g);
// Broad front panel with a routed oblong handle and slightly curved upper edge.
const shape=new THREE.Shape();shape.moveTo(-2.4,.1);shape.lineTo(2.4,.1);shape.lineTo(2.4,1.2);shape.quadraticCurveTo(0,1.12,-2.4,1.2);shape.closePath();const hole=new THREE.Path();hole.absellipse(0,.97,.34,.055,0,Math.PI*2,true);shape.holes.push(hole);
const geom=new THREE.ExtrudeGeometry(shape,{depth:.105,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.012,bevelThickness:.012});
// Planar wood UVs preserve horizontal grain and physical size.
const uv=geom.attributes.uv,pos=geom.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(pos.getX(i)+2.4)/4.8,pos.getY(i)/1.25);
const front=new THREE.Mesh(geom,oak);front.position.z=.95;front.castShadow=front.receiveShadow=true;g.add(front);
const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.35,.4),new THREE.MeshBasicMaterial({map:canvasTex(1024,180,(c)=>{c.clearRect(0,0,1024,180);c.fillStyle='#28251e';c.font='600 69px "Avenir Next","Segoe UI","Helvetica Neue","PingFang SC",Arial,sans-serif';c.textAlign='center';c.fillText(name,512,113)}),transparent:true,depthWrite:false}));sign.position.set(0,.53,1.08);g.add(sign);
const labelItem={type:'crateLabel',region:name.endsWith('1')?'supplement1':'supplement2',title:name};
register(front,labelItem);register(sign,labelItem);
for(let x of [-2.27,2.27])for(let y of [.22,1.04]){const pin=ball(.022,steel,x,y,1.082,g);pin.scale.z=.3}
return g;}
// Two large centered crates, one per supplemental collection.
function paperTexture(index){return canvasTex(512,700,(c)=>{c.fillStyle='#efece1';c.fillRect(0,0,512,700);c.fillStyle='#30342e';c.font='18px "Iowan Old Style","Palatino Linotype",Palatino,"Songti SC",Georgia,serif';c.fillText('WORKING PAPER / '+String(index+1).padStart(2,'0'),42,57);c.font='bold 29px "Iowan Old Style","Palatino Linotype",Palatino,"Songti SC",Georgia,serif';c.fillText('Beyond the Human',42,112);c.font='18px "Iowan Old Style","Palatino Linotype",Palatino,"Songti SC",Georgia,serif';c.fillText('A relational inquiry',42,144);c.fillStyle='#777c6d';for(let y=210;y<620;y+=17){c.fillRect(42,y,185-(y%37),3);c.fillRect(278,y,190-(y%31),3)}c.strokeStyle='#a9aea1';c.strokeRect(42,165,428,2);});}
function createPaper(index,x,y,z,parent){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);box(.89,1.38,.045,mat('#e8e3d5'),0,.69,0,g);const face=new THREE.Mesh(new THREE.PlaneGeometry(.88,1.37),new THREE.MeshStandardMaterial({map:paperTexture(index),roughness:.9}));face.position.set(0,.69,.027);g.add(face);const clip=box(.12,.04,.07,steel,0,1.35,.02,g);g.rotation.set(-.11,0,(rnd()-.5)*.12);register(g,{type:'paper',index,title:window.libraryPapers[index].title,height:1.38});return g;}
[-2.75,2.75].forEach((x,k)=>{const c=crate(x,.45,k===0?'Further Reading 1':'Further Reading 2');c.name='supplement-crate';
for(let j=0;j<4;j++){if(j%2===1){createPaper(k*4+j,-1.72+j*1.13,.23,-.34,c);}else{const b=createBook(18+k*4+j,-1.72+j*1.13,.17,-.37+(j%2)*.13,.94,1.75+rnd()*.13,c);b.rotation.set(-.12,0,(rnd()-.5)*.1);}
createPaper(k*4+j,-1.64+j*1.08,.24+(j%2)*.06,.28+(j%2)*.12,c);}
});
// Labels are DOM buttons projected from world coordinates, preserving readable type and keyboard access.
const labelLayer=document.createElement('div');labelLayer.id='region-labels';labelLayer.setAttribute('aria-label','阅读区域类目');document.body.appendChild(labelLayer);
const topicNames={dualisms:'Challenging Human-Centered Dualisms',posthumanism:'Posthumanism',multispecies:'Multispecies Relationality & Becoming',disciplines:'Rethinking Disciplines Beyond the Human'};
const regionLabels=window.libraryRegions.filter(r=>!r.noLabel&&!r.supplement).map((r,n)=>{const button=document.createElement('button');button.className='region-label'+(r.supplement?' supplement-label':'');button.dataset.region=r.id;button.dataset.num=String(n+1).padStart(2,'0');button.innerHTML=topicNames[r.id]?`<span>${topicNames[r.id]}</span><small>${r.title}</small>`:`<span>${r.title}</span>`;button.onclick=()=>{setHover(null);if(window.ensureRegion(r.id))window.openRegion(r.id)};labelLayer.appendChild(button);return {button,point:new THREE.Vector3(r.x,r.supplement?.15:(['posthumanism','multispecies'].includes(r.id)?4.8:6.65),r.supplement?3.25:-.25)};});
let labelFrame=0;function updateLabels(){labelFrame++;for(const {button,point} of regionLabels){if(button.dataset.bed){button.hidden=area!=='garden';if(button.hidden)continue;}else if(button.dataset.gate){button.hidden=area!=='gate';if(button.hidden)continue;}else if(area!=='desk'){button.hidden=true;continue;}if(narrow()&&!button.dataset.bed){button.hidden=false;button.style.left='';button.style.top='';continue;}const p=point.clone().project(camera);button.hidden=p.z>1||p.z< -1||Math.abs(p.x)>1.15||Math.abs(p.y)>1.15;if(!button._sz||labelFrame%90===0||button._act!==button.classList.contains('is-active')){button._sz=[button.offsetWidth||200,button.offsetHeight||40];button._act=button.classList.contains('is-active');}const lh=button._sz[1]+16,lw=button._sz[0]/2;const sx=Math.min(innerWidth-lw-12,Math.max(lw+12,(p.x*.5+.5)*innerWidth));let sy=(-p.y*.5+.5)*innerHeight;const clamped=sy-lh<104;if(clamped)sy=104+lh;button.classList.toggle('is-clamped',clamped);if(sy>innerHeight-80)button.hidden=true;const L=Math.round(sx),T=Math.round(sy);if(button._L!==L||button._T!==T){button._L=L;button._T=T;button.style.left=L+'px';button.style.top=T+'px';}const key=button.dataset.region||button.dataset.gate;button.classList.toggle('is-dim',!!(activeRegion||transition?.regionId)&&key!==(activeRegion||transition?.regionId));button.classList.toggle('is-active',!!key&&key===activeRegion);}}
// Garden beds, slate stepping stones, and dimensional botanical specimens.
const soil=mat('#79583e'),border=mat('#d4d5c6');const greens=[mat('#637a47'),mat('#809452'),mat('#9aaa66')];
function stem(a,b,r,m,parent){const dir=new THREE.Vector3().subVectors(b,a);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r*.65,r,dir.length(),5),m);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());mesh.castShadow=true;parent.add(mesh);return mesh}
const leafGeo=new THREE.SphereGeometry(1,7,5);const petalGeo=new THREE.SphereGeometry(1,10,7);const pollen=mat('#d7b452');
function leaf(parent,x,y,z,angle,length,material){let m=new THREE.Mesh(leafGeo,material);m.scale.set(.055,length,.018);m.position.set(x,y,z);m.rotation.set(.3,angle,angle);m.castShadow=true;parent.add(m)}
const meadowTexture=loadTex('meadow.png');
const flowerLayers=[
 {map:loadTex('garden-flower-0.png'),aspect:0.4420},
 {map:loadTex('garden-flower-1.png'),aspect:0.5386},
 {map:loadTex('garden-flower-2.png'),aspect:0.6150},
 {map:loadTex('garden-flower-3.png'),aspect:0.6650},
 {map:loadTex('garden-flower-4.png'),aspect:0.4350},
 {map:loadTex('garden-flower-5.png'),aspect:0.2350},
 {map:loadTex('garden-flower-6.png'),aspect:0.1830},
 {map:meadowTexture,aspect:1.16},
 {map:loadTex('iris.png'),aspect:1.16}
];
// Claude: foliage shading. alphaToCoverage + MSAA gives soft cut-out edges instead of hard paper outlines;
// normals are bent toward the sky so a clump shades like a rounded bush, the low dusk sun glows through petals
// when the camera looks toward it, and each clump sways slightly in the breeze.
const foliageUniforms={uTime:{value:0},uSunDir:{value:new THREE.Vector3()},uSunColor:{value:new THREE.Color('#ffb26e')}};
function foliageMaterial(map){
 const m=new THREE.MeshStandardMaterial({map,alphaTest:.32,alphaToCoverage:true,side:THREE.DoubleSide,roughness:.86,envMapIntensity:.7});
 m.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,foliageUniforms);
  sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
   vec3 rootW=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
   #else
   vec3 rootW=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
   #endif
float bend=max(position.y+.5,0.);bend*=bend;
   float ph=rootW.x*1.7+rootW.z*1.3;
   transformed.x+=bend*(.035*sin(uTime*1.25+ph)+.012*sin(uTime*3.1+ph*2.3));
   transformed.z+=bend*.02*sin(uTime*.9+ph*1.7);`);
  sh.fragmentShader='uniform vec3 uSunDir;uniform vec3 uSunColor;\n'+sh.fragmentShader
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    vec3 skyUpV=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);normal=normalize(mix(normal,skyUpV,.55));`)
   .replace('#include <opaque_fragment>',`vec3 toFrag=normalize(vViewPosition)*-1.;float back=pow(clamp(dot(toFrag,uSunDir),0.,1.),2.5);
    float thin=.35+.65*(1.-diffuseColor.a*.4);
    outgoingLight+=diffuseColor.rgb*uSunColor*back*thin*.9+diffuseColor.rgb*uSunColor*.05;
    #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=>'claude-foliage';
 return m;
}
const flowerMaterials=flowerLayers.map(({map})=>foliageMaterial(map));
const flowerPlane=new THREE.PlaneGeometry(1,1);
const bedThemes=[
 ['Plants','Carl Linnaeus','His classification system gave botanists a shared vocabulary for identifying and comparing plants.'],
 ['Animals','Jane Goodall','Long-term observation of wild chimpanzees revealed social relationships and learned behaviours.'],
 ['Microbes & Fungi','Lynn Margulis','Her work on endosymbiosis explains how microbial partnerships shaped cellular evolution.'],
 ['Food','Nikolai Vavilov','He collected crop varieties to study the origins and diversity of cultivated plants.'],
 ['Infrastructure','Ian McHarg','He brought soils, waterways, and terrain into decisions about where roads and settlements should go.'],
 ['Technology','Donna Haraway','Her work follows the relationships among bodies, technologies, and companion species.'],
 ['Materials','Neri Oxman','Her work connects biological growth, materials research, and digital fabrication.'],
 ['Time','Barbara Adam','She studies how social schedules intersect with ecological rhythms and long-term environmental change.'],
 ['Cities','Jane Jacobs','Her street-level observations connected everyday activity with urban diversity.'],
 ['Forests & Nature','Alexander von Humboldt','He traced relationships among elevation, climate, and plant communities.'],
 ['Water','Rachel Carson','Her marine writing follows relationships among currents, coasts, and ocean life.'],
 ['Climate','Charles David Keeling','His atmospheric measurements revealed seasonal cycles and the long-term rise in carbon dioxide.']
];
const plotPapers = { "Forests & Nature": [
  {
    "title": "Posthumanist Care and Ecologies of Empathy: Investigating Design Potentials for Nature:Culture HCI",
    "topic": "Posthumanist care and ecologies of empathy",
    "introduction": "The paper extends care to relationships among people, other living beings, and their environments. It offers an ethical question for evaluating an interaction with nature: whose needs does the design invite people to notice and care for?",
    "year": "2024"
  },
  {
    "title": "Towards Reciprocity: Mediating Human–Nature Relations Through HCI",
    "topic": "Reciprocity in human–nature relations",
    "introduction": "This reading brings reciprocity into HCI. When a technology helps someone experience nature, how might that encounter also support the ecological relationships on which the person depends?",
    "year": "2025"
  },
  {
    "title": "The Entangled Tales that Landscapes Tell",
    "topic": "Walking, bodily experience, and HCI teaching",
    "introduction": "A walk brings bodily sensations into contact with memories and stories about a place. The study explores how these experiences of a landscape can become a method for learning design.",
    "year": "2025",
    "doi": "10.1145/3689050.3705012"
  },
  {
    "title": "Dear Nature",
    "topic": "Letter writing and everyday nature",
    "introduction": "Writing a letter gives participants a reason to pause, notice an everyday connection with nature, and put into words a relationship they might otherwise overlook.",
    "doi": "10.1145/3643834.3660732"
  },
  {
    "title": "A Study of Technological Obtrusiveness and How It Is Managed in an Urban Nature Setting",
    "topic": "Technology interruptions in urban nature",
    "introduction": "The study examines how people manage interruptions from phones and other devices while spending time in urban nature. It invites designers to consider when fewer prompts or interactions would better serve that experience.",
    "doi": "10.1145/3772318.3790660"
  },
  {
    "title": "How Can Interactive Technology Help Us to Experience Joy With(in) the Forest?",
    "topic": "Forest experiences and interactive technology",
    "introduction": "The authors classify ways interactive technologies can support joyful experiences in a forest. The paper also offers further reading on embodied, sensory, and material practices.",
    "year": "2025",
    "doi": "10.1145/3706598.3713151"
  },
  {
    "title": "GreenCompass",
    "topic": "Context-aware play in everyday urban life",
    "introduction": "GreenCompass combines context awareness and game elements to make room for encounters with nature in the brief intervals of a city day.",
    "year": "2026",
    "doi": "10.1145/3772318.3790485"
  },
  {
    "title": "Reacquainting with Everyday Urban Nature",
    "topic": "Urban soundscapes and personal audio AR",
    "introduction": "Personal audio augmented reality brings easily overlooked sounds of urban nature to a listener’s attention. The project raises a design question: when a sound is enhanced, where does attention go?",
    "doi": "10.1145/3772318.3791961"
  },
  {
    "title": "(Re-)connecting with Nature in Urban Life: Engaging with Wildlife via AI-powered Wearables",
    "topic": "Urban wildlife and AI-powered wearables",
    "introduction": "This early example explores how a wearable system can draw a person’s attention to wildlife during everyday life in a city.",
    "year": "2022"
  },
  {
    "title": "Tuning into Urban Birdsong: Enhancing Nature Connectedness with an AI-powered Wearable",
    "topic": "Urban birdsong and AI-powered wearables",
    "introduction": "The wearable directs attention to birdsong that people encounter in daily life. Read it alongside the 2022 study to trace how a broader idea about noticing urban wildlife develops into a specific listening experience.",
    "year": "2025"
  }
], Cities: [
  {
    "title": "Embodied Traces: Multispecies Entanglements in Urban Spaces",
    "topic": "Bird collisions, buildings, and volunteer records",
    "introduction": "The study follows traces left when birds collide with buildings. Volunteers’ records bring often overlooked relationships among birds, buildings, maintenance workers, and other urban organisms into view.",
    "doi": "10.1145/3643834.3660746"
  },
  {
    "title": "Designing for Cohabitation",
    "topic": "Urban animals, phenology, and interaction design",
    "introduction": "Two cases, one involving animal tracking and the other a phenological clock, explore how different species use the same urban environment. They invite designers to attend to both animal movements and seasonal rhythms.",
    "doi": "10.1145/3025453.3025948"
  },
  {
    "title": "Design for the Right to the Smart City in More-than-Human Worlds",
    "topic": "The right to shape a smart city",
    "introduction": "Who has the right to shape a city? This reading extends the question to nonhuman inhabitants and offers a starting point for thinking about urban design beyond its human stakeholders.",
    "year": "2018"
  },
  {
    "title": "Middle-Out Design for More-Than-Human Cities",
    "topic": "Human–animal relationships in urban planning",
    "introduction": "The paper approaches sustainable planning through the practical question of how relationships between people and animals can enter public decisions about a city.",
    "year": "2026"
  },
  {
    "title": "Non-human Personas: Including Nature in the Participatory Design of Smart Cities",
    "topic": "Nonhuman personas and participatory design",
    "introduction": "Nonhuman personas bring the circumstances of other species into design discussions. Read this alongside methods for representing nonhumans to consider how a workshop makes an absent participant’s situation legible.",
    "year": "2021"
  },
  {
    "title": "Beyond Human Sensors: More-than-Human Citizen Sensing in Biodiversity Urban Living Labs",
    "topic": "Citizen sensing and urban biodiversity",
    "introduction": "Urban living labs make biodiversity a subject of collective observation. The paper asks which organisms and signs of life become part of sensing practices and public discussion.",
    "year": "2023"
  },
  {
    "title": "Towards a More-than-Human Approach to Smart and Sustainable Urban Development",
    "topic": "Smart cities and sustainable development",
    "introduction": "This reading introduces a more-than-human perspective on urban development. It provides conceptual background for the collection’s studies of cohabitation and planning.",
    "year": "2022"
  },
  {
    "title": "More-than-Human Participation: Design for Sustainable Smart City Futures",
    "topic": "Participation in smart city design",
    "introduction": "Taking participation as its starting point, the paper asks which inhabitants and relationships should be considered when designing a sustainable smart city.",
    "year": "2019"
  },
  {
    "title": "The Right to the Sustainable Smart City",
    "topic": "Urban rights, sustainability, and technology",
    "introduction": "This reading places smart city technologies in the context of rights and governance. Read it alongside the 2018 paper on more-than-human urban rights to compare who gets a say in shaping the city.",
    "year": "CHI 2019"
  },
  {
    "title": "Birds, Bees and Bats: Exploring Possibilities for Co-habitation in the More-than-Human City",
    "topic": "Habitats for urban birds, bees, and bats",
    "introduction": "The needs of birds, bees, and bats give cohabitation a concrete spatial dimension. The reading asks what conditions urban habitats must offer for these species to live there."
  },
  {
    "title": "Exploring More-than-Human Smart Cities: The Emergent Logic of a Design Workbook",
    "topic": "A design workbook for smart cities",
    "introduction": "A workbook gives participants a way to organise discussion and develop ideas. It offers a method for bringing questions about multispecies cohabitation into a design workshop.",
    "year": "2024"
  },
  {
    "title": "Using Community Notes to Enact Attitudinal Change towards Urban Wildlife",
    "topic": "Community records and urban wildlife",
    "introduction": "This public participation case examines how community records can influence what residents think about the wild animals that share their city.",
    "year": "ACI 2025"
  },
  {
    "title": "Three-Tier Garden: More-than-Human Choreographies in the Post-COVID City",
    "topic": "Urban gardens and multispecies activity",
    "introduction": "Through an urban garden, the study examines how the arrangement of a space organises the activities of people and other organisms in the city.",
    "year": "2023"
  }
], Water: [
  {
    "title": "The Toronto Water Atlas",
    "doi": "10.1145/3772318.3790410",
    "topic": "Urban waters in Toronto",
    "introduction": "A water atlas guides encounters with Toronto’s urban waters. The project explores how a map can change what people notice about water in their city."
  },
  {
    "title": "Staying with the Underwater Trouble",
    "doi": "10.1145/3731459.3774478",
    "topic": "Freediving in shared waters",
    "introduction": "The researchers draw on the bodily experience of freediving to explore how people relate to waters they share with other life. How a researcher enters the water shapes what they can perceive there."
  },
  {
    "title": "Echo of the Abyss",
    "doi": "10.1145/3689050.3704432",
    "topic": "Deep-sea ecology in virtual reality",
    "introduction": "A virtual reality experience depicts interdependence in the deep sea. The study asks how people can experience ecological relationships in an environment they can rarely reach in person."
  },
  {
    "title": "Diving into the Abyss",
    "doi": "10.1145/3706598.3713833",
    "topic": "Curiosity and connection to the deep sea",
    "introduction": "The study examines how participants feel during a deep-sea virtual reality experience, asking how it affects their curiosity about the deep sea and their sense of connection to it."
  },
  {
    "title": "Lighting the Reef",
    "doi": "10.1145/3731459.3779321",
    "topic": "Coral reef ecology and paper circuits",
    "introduction": "Participants arrange modular paper circuits that model ecological connections in a coral reef. Handling the circuits gives them a way to explore how reef organisms depend on one another and how fragile those connections can be."
  },
  {
    "title": "Multispecies Response-ability in More-than-human Design Practice: Fabulation with Tides",
    "doi": "10.1145/3802974.3808016",
    "topic": "Tides, time, and response-ability",
    "introduction": "The authors use tides and speculative storytelling to ask how designers can adjust their actions as a site changes. Following those changes raises a question of responsibility: how can designers respond to the other lives that share the site?"
  }
], Infrastructure: [
  {
    "title": "Natureculture Probes",
    "doi": "10.1145/3689050.3704430",
    "topic": "Natural heritage sites and local knowledge",
    "introduction": "The researchers use probes to start conversations about a natural heritage landscape. The conversations explore how ecological experience and cultural memory shape what people know about a place."
  },
  {
    "title": "Fabulating Bog Girl",
    "doi": "10.1145/3706598.3714067",
    "topic": "Bodies, peatlands, and land histories",
    "introduction": "Queer autofiction brings bodily experience into a narrative about peatland and its history. The work explores what this form of storytelling can offer more-than-human design."
  },
  {
    "title": "Situated Design and False Creek Futures",
    "doi": "10.1145/3715336.3735835",
    "topic": "Local ecologies and possible futures at False Creek",
    "introduction": "The study situates design within the social and ecological relationships of False Creek. It asks how those relationships shape who participates in public discussions and which futures people imagine for the area."
  },
  {
    "title": "‘Nai Waan’（泥玩）",
    "doi": "10.1080/15710882.2025.2604642",
    "topic": "Soil and material practice",
    "introduction": "Working directly with earth gives makers a way to learn about soil through touch and making. The study follows how repeated contact can develop into an ongoing working relationship with the material."
  },
  {
    "title": "Embodied Traces",
    "doi": "10.1145/3643834.3660746",
    "topic": "Urban space and multispecies traces",
    "introduction": "Traces left by bodies offer clues to where different species have been active in a city. The paper asks how these activities intersect and how their relationships can be perceived."
  },
  {
    "title": "Noticing Utility Poles",
    "doi": "10.1145/3800645.3812825",
    "topic": "Utility poles and landscapes in southeastern Louisiana",
    "introduction": "Photographs and observations of everyday utility poles reveal how climate, landscape, and the conditions of maintenance shape communications infrastructure in southeastern Louisiana.",
    "year": "2026"
  },
  {
    "title": "Hanging on a Wire",
    "doi": "10.1145/3491101.3503817",
    "topic": "Communications networks, climate change, and repair in southern Louisiana",
    "introduction": "The study follows network infrastructure under climate disruption, attending to breakdowns, maintenance, and local conditions. Read it alongside Noticing Utility Poles to compare what repair work and close observation reveal about the same region.",
    "year": "2022"
  }
], Technology: [
  {
    "title": "IoT Data in the Home: Observing Entanglements and Drawing New Encounters",
    "year": "2020",
    "topic": "Connected homes, domestic objects, and IoT data",
    "introduction": "The researchers trace household data back to the activities that produced it. Following those traces offers a way to study how devices, data, and routines influence one another.",
    "doi": "10.1145/3313831.3376342"
  },
  {
    "title": "Design for More-Than-Human Futures: Towards Post-Anthropocentric Worlding",
    "year": "2023 · Edited collection",
    "topic": "Designing futures beyond the human",
    "introduction": "Edited by Martín Tironi and colleagues, this volume explores how designers bring technologies, environments, and other living beings into accounts of future life. Related theme: Speculating MtH Futures.",
    "url": "https://diseno.uc.cl/persona/tironi-martin/",
    "linkLabel": "Visit the editor’s university profile"
  },
  {
    "title": "Rejected By My Own Robot",
    "year": "2023",
    "topic": "Robotic art and critical design",
    "introduction": "A robot refuses a person. This staged encounter asks why people expect machines to obey and shows how a moment of refusal can make an implicit relationship of control visible.",
    "doi": "10.1145/3569009.3576181"
  },
  {
    "title": "RoboTheater",
    "year": "2026",
    "topic": "Tabletop robots, generated scripts, and performance",
    "introduction": "A tabletop system turns scripts generated by a language model into robot movements and multimedia output. Following a performance from text to action reveals how the script, choreography, and hardware all shape what an audience sees.",
    "doi": "10.1145/3731459.3779333"
  },
  {
    "title": "“Ah! he wants to win!”: Social Responses to Playing Tic-Tac-Toe against a Physical Drawing Robot",
    "year": "2022",
    "topic": "Drawing robots, paper games, and social responses",
    "introduction": "People play tic-tac-toe with a drawing robot on a shared sheet of paper. The study observes how players read intentions into its movements, including the desire to win. Related theme: Playful More-than-Human Design.",
    "doi": "10.1145/3490149.3505571"
  },
  {
    "title": "How Culture Shapes What People Want From AI",
    "year": "2024",
    "topic": "Culture and expectations of AI",
    "introduction": "The study compares the roles people want AI to play across cultural settings. It gives designers a way to examine whose expectations about human–AI relationships are built into an intelligent object.",
    "doi": "10.1145/3613904.3642660"
  },
  {
    "title": "“My Agent Understands Me Better”: Integrating Dynamic Human-like Memory Recall and Consolidation in LLM-Based Agents",
    "year": "2024",
    "topic": "Memory and personalisation in language-model agents",
    "introduction": "This study explores how dynamic recall and memory consolidation shape interactions between a person and an agent. It provides a comparison case for examining how designers give a system human-like qualities.",
    "doi": "10.1145/3613905.3650839"
  },
  {
    "title": "Designing with the More-than-Human: Temporalities of Thinking with Care",
    "year": "2023",
    "topic": "Nonhuman rhythms, materials, and care",
    "introduction": "Workshops compare the timescales of organisms, designed objects, and materials that are alive or were once living. These comparisons invite researchers to reconsider when to observe, maintain, or care for what they work with.",
    "url": "https://research.rca.ac.uk/en/publications/designing-with-the-more-than-human-temporalities-of-thinking-with/",
    "linkLabel": "View the university publication record"
  },
  {
    "title": "From Research Prototype to Research Product",
    "year": "2016",
    "topic": "Research prototypes and research products",
    "introduction": "The paper examines how to make a research product that can enter everyday life. Living with the object gives researchers a chance to observe relationships that develop gradually through use.",
    "doi": "10.1145/2858036.2858447"
  },
  {
    "title": "Slow Technology: Designing for Reflection",
    "year": "2001",
    "topic": "Slow technology, pauses, and reflection",
    "introduction": "Hallnäs and Redström propose reflection as a goal for technology design. Their approach invites designers to ask when a pause might better serve a person than the immediate response an intelligent product usually promises.",
    "doi": "10.1007/PL00000019"
  }
], Food: [
  {
    "title": "ReClaym our Compost",
    "doi": "10.1145/3491102.3517711",
    "topic": "Biodegradable clay, compost, and making",
    "introduction": "What happens to a clay object after someone finishes using it? The project follows the material into compost and asks how its eventual decomposition can inform decisions made while shaping the object."
  },
  {
    "title": "A Meat-Summer Night’s Dream",
    "doi": "10.1145/3772318.3790678",
    "topic": "Biohybrid robots and the ethics of eating",
    "introduction": "A tangible design fiction asks what it would mean to eat a biohybrid flying robot. The scenario invites people to consider how calling something an organism, a machine, or food changes what they feel entitled to do with it."
  },
  {
    "title": "Edo",
    "doi": "10.1145/3569009.3572807",
    "topic": "Food choices and climate impacts",
    "introduction": "Edo gives data about the climate impacts of food choices a physical form that participants can handle. This makes the ecological consequences of a meal something people can explore and discuss together."
  },
  {
    "title": "A Study of Solar Cooking",
    "doi": "10.1145/3491102.3517557",
    "topic": "Solar energy and climate-adaptive cooking",
    "introduction": "How does preparing a meal change when the available energy comes from sunlight? The study examines solar cooking to understand how environmental conditions shape everyday decisions about preparing food."
  }
], Materials: [
  {
    "title": "Biodegradation as More-than-Human Unmaking",
    "topic": "Biomaterials, decay, and nonhuman agency",
    "introduction": "Other organisms participate in the breakdown of a material. Following their activity extends design inquiry beyond making an object to how it decomposes and returns to its environment.",
    "doi": "10.1145/3685526"
  },
  {
    "title": "Knitting with Unknown Trees: Assembling a More-than-Human Practice",
    "topic": "Urban tree data and knitting",
    "introduction": "The inquiry begins with trees listed as “unknown” in an urban database. Knitting becomes a way to explore what the records leave out and how making changes what researchers notice about the trees.",
    "doi": "10.1145/3715336.3735431"
  },
  {
    "title": "Weaving Stories: Toward Repertoires for Designing Things",
    "topic": "Weaving, tools, and materials",
    "introduction": "Through weaving, the authors describe practices of mapping a landscape, noticing change, and translating between forms. These practices help designers observe how materials, tools, and software participate in making."
  },
  {
    "title": "Making Seafoam: An Autobiographical Design Journey Engaging Local Ecologies Through Making",
    "topic": "Coastal ecologies and marine materials",
    "introduction": "An autobiographical account follows the collection and use of materials from the sea. Working with locally gathered materials changes how the designer understands their own relationship with the coastal environment."
  },
  {
    "title": "Making Space for Material Entanglements: A Diffractive Analysis of Woodwork and the Practice of Making an Interactive System",
    "topic": "Woodwork and interactive systems",
    "introduction": "Reading woodwork alongside the making of an interactive system reveals how materials, technologies, and workshop habits jointly shape design decisions."
  },
  {
    "title": "The Material Correspondence Framework: Mapping Material Encounters in More than Human Worlds",
    "topic": "Material encounters and correspondence",
    "introduction": "This framework helps researchers describe an encounter from both directions: how a maker responds to a material, and how the material changes the course of the work."
  },
  {
    "title": "Design for Collaborative Survival: An Inquiry into Human-Fungi Relationships",
    "topic": "Soil, fungi, and design prototypes",
    "introduction": "Prototypes involving soil and fungi turn collaborative survival into a practical design question. Contact, observation, and documentation help participants investigate the conditions that allow different organisms to live together."
  },
  {
    "title": "What the Sensor Knows: More-Than-Human Knowledge Co-Production in Wood Carving",
    "topic": "Wood carving, sensing, and knowledge",
    "introduction": "During carving, a body, a piece of wood, a tool, and a sensor each influence what can be felt and recorded. The study asks how those encounters shape what counts as design knowledge.",
    "doi": "10.1145/3563657.3596075"
  },
  {
    "title": "Designing Loofah Wearables for Embodied Ecological Reflection",
    "topic": "Loofah wearables and bodily perception",
    "introduction": "Wearables made from loofah bring plant fibres into direct contact with the body. The project explores how that contact can prompt reflection on ecological relationships.",
    "doi": "10.1145/3731459.3774482"
  },
  {
    "title": "Lessons from the Woodshop: Cultivating Design with Living Materials",
    "topic": "Woodworking and living materials",
    "introduction": "The paper draws lessons from working with wood for designers who work with materials that continue to change. It offers an entry point into the practice of designing with living materials."
  },
  {
    "title": "Knitting the Sea Slugs: A Demonstration of a Human–AI–Machine–Material Assemblage",
    "topic": "AI, knitting machines, and sea slug forms",
    "introduction": "A demonstration takes sea slug forms into knitting. Following the work shows how people, AI, a knitting machine, and the fabric itself each shape the resulting piece."
  },
  {
    "title": "The Eco-Technical Interface: Attuning to the Instrumental",
    "topic": "Instruments and ecological perception",
    "introduction": "The study explores how instruments mediate what people perceive about ecological processes. Read it alongside the wood-carving study to compare what different instruments make perceptible.",
    "doi": "10.1145/3491102.3501851"
  },
  {
    "title": "String Figuring: A Story of Reflection, Material Inquiry, and a Novel Sensor",
    "topic": "String play and sensor design",
    "introduction": "Playing with string and developing a sensor unfold within the same making process. The account traces how exploring a material can lead to a new way of sensing.",
    "url": "https://stringfiguring.com/"
  },
  {
    "title": "Disruptive Improvisations: Making Use of Non-Deterministic Art Practices in HCI",
    "topic": "Improvisation and uncertainty in making",
    "introduction": "Improvisational art offers HCI researchers ways to respond when a process takes an unexpected turn. The paper provides a methodological reference for material experiments with unpredictable outcomes."
  },
  {
    "title": "Making Design Tools Like a Weaver: Four Rules",
    "topic": "Weaving and design tools",
    "introduction": "Four principles drawn from weaving connect tool design to the judgments makers exercise as they work. The paper invites readers to ask how a tool can support those decisions.",
    "url": "https://docs.adacad.org/assets/files/MakingDesignTools-cec7f6f6a5c2d01f29658acc85dc6dff.pdf"
  },
  {
    "title": "Bioactuated Textiles: Exploring Reversible Actuation of Casein Bioplastic in Woven Textiles",
    "topic": "Casein bioplastic and woven textiles",
    "introduction": "The project combines casein bioplastic with woven textiles to explore reversible changes in shape. Its prototype illustrates how a material’s changing form can provide a means of interaction.",
    "doi": "10.1145/3714394.3750704"
  }
], Animals: [
  {
    "title": "Birds of a Feather Video-Flock Together",
    "doi": "10.1145/3544548.3581166",
    "topic": "Parrot-initiated video calls",
    "introduction": "Parrots can initiate video calls with other parrots. The researchers study choice by recording who starts a call, which partner a bird selects, and how it uses the connection."
  },
  {
    "title": "Designing Urban Noticing Probes for Community Animals and Cohabitation in Türkiye",
    "doi": "10.1145/3706598.3713977",
    "topic": "Community animals and urban cohabitation",
    "introduction": "Observation probes in Turkish cities help residents notice the animals that share their neighbourhoods. The study asks which relationships become visible in the course of everyday life in public spaces."
  },
  {
    "title": "Animals’ Entanglement with Technology: A Scoping Review",
    "doi": "10.1145/3706598.3713384",
    "topic": "Mapping animal encounters with technology",
    "introduction": "This review surveys the settings and questions in studies of animals encountering technology. It helps readers compare the species involved, the purposes devices serve, and how researchers evaluate their use."
  },
  {
    "title": "CreatureConnect",
    "doi": "10.1145/3772318.3790643",
    "topic": "Lemurs and people sharing control",
    "introduction": "Lemurs and people share control of a multimodal display. The study examines what each participant can operate and how one participant’s actions change the experience of the other."
  },
  {
    "title": "Reshaping Human-Animal Relationships",
    "doi": "10.1145/3706598.3713311",
    "topic": "Sensory enrichment for lemurs and people",
    "introduction": "The researchers explore shared experiences through scent, sound, and sight. A stimulus available to both species raises a question for enrichment design: what value might it hold for each?"
  },
  {
    "title": "Towards Interface Design for Parrot-Human Communication",
    "doi": "10.1145/3772318.3791196",
    "topic": "Parrots and communication boards",
    "introduction": "How do parrots choose among representations on a communication board? Observing their selections informs both the layout of an interface and how people interpret a bird’s choice."
  },
  {
    "title": "No More Angry Birds",
    "doi": "10.1145/3613904.3642119",
    "topic": "How parrots use touchscreens",
    "introduction": "The study examines touchscreen input in light of parrots’ bodies and movements. What researchers interpret as an animal’s performance can depend on which gestures the device registers."
  },
  {
    "title": "Outfoxed",
    "doi": "10.1145/3772318.3791644",
    "topic": "Adjustable puzzles for zoo animals",
    "introduction": "The researchers design and evaluate modular interactive puzzles for cognitive enrichment. Changing the puzzle lets them explore how to adjust the challenge an animal encounters."
  },
  {
    "title": "BearBubbles",
    "doi": "10.1145/3772318.3790842",
    "topic": "Scent and foraging",
    "introduction": "Interactive scent cues encourage foraging. The project shows how a species’ existing behavioural needs can guide the design of enrichment."
  },
  {
    "title": "NomadicPerch",
    "doi": "10.1145/3802974.3808031",
    "topic": "Shared perches and multispecies co-design",
    "introduction": "A perch serves as a shared element of a space. The project examines how animals’ bodies and the ways they actually use the perch can inform its design."
  },
  {
    "title": "With Elephants in the Room",
    "doi": "10.1145/3789492.3796389",
    "topic": "Elephant coexistence and participatory design",
    "introduction": "Designing for coexistence brings wild elephants’ movements and spatial needs into conversation with residents’ experiences. The study asks who can represent an elephant’s interests in that process."
  },
  {
    "title": "Look What the Cat Tapped In",
    "doi": "10.1145/3768539.3768541",
    "topic": "Cats, visitors, and interfaces in a cat café",
    "introduction": "A digital interaction system in a cat café offers a way to study a shared space. The paper considers the conditions cats and visitors each need to pursue their own activities there."
  },
  {
    "title": "Listening with the Fishes",
    "doi": "10.1145/3768539.3768552",
    "topic": "Fish and underwater soundscapes",
    "introduction": "An underwater audio interface lets people listen to the acoustic environment fish inhabit. Listening offers an entry point into the everyday conditions of aquatic life."
  },
  {
    "title": "Metamorphonic",
    "doi": "10.1145/3563657.3596053",
    "topic": "People and silkworms",
    "introduction": "This reflective design study examines human relationships with silkworms. It offers a case for considering the tensions between raising, caring for, and making use of another species."
  },
  {
    "title": "Seeing with a Bird’s Perception",
    "doi": "10.1145/3772363.3798350",
    "topic": "Bird perception and wearable experiences",
    "introduction": "A wearable translates features of avian perception into a human experience. The study asks whether a change in how people perceive their surroundings can redirect attention to nearby nature."
  },
  {
    "title": "AnimalSense",
    "doi": "10.1145/3613905.3648102",
    "topic": "Animal senses in a VR game",
    "introduction": "A virtual reality game lets players explore simulations of sensory abilities beyond everyday human experience. The focus is on how a game represents differences in perception and how players understand them."
  },
  {
    "title": "iStrayPaws",
    "doi": "10.1145/3641825.3687729",
    "topic": "Stray animals’ perspectives and empathy",
    "introduction": "Participants enter a simulated environment from the first-person perspective of a stray animal. The study asks how this shift in viewpoint affects empathy."
  },
  {
    "title": "Augmented Reality at Zoo Exhibits",
    "doi": "10.1145/3613904.3642015",
    "topic": "Augmented reality in zoo exhibits",
    "introduction": "The paper proposes a design framework for augmented reality at zoo exhibits. It focuses on how digital media shape what visitors observe about animals and how they interpret those observations."
  },
  {
    "title": "Oscillation Design in Online Pet Loss Support Groups",
    "doi": "10.1145/3772318.3790482",
    "topic": "Online support after pet loss",
    "introduction": "The study examines why people participate in online support groups after a pet dies, how members support each other, and how they experience grief. It considers how a bond with an animal continues after loss."
  },
  {
    "title": "Bondi",
    "doi": "10.1145/3772318.3791971",
    "topic": "Tangible interfaces for mourning a pet",
    "introduction": "Bondi explores how touch and other modes of interaction can help people maintain an emotional connection with a companion animal after its death."
  }
], Plants: [
  {
    "title": "Crip Reflections on Designing with Plants",
    "url": "https://doi.org/10.1145/3643834.3661509",
    "topic": "Plants, disability, and chronic illness",
    "introduction": "Drawing on experiences of chronic illness and disability, the authors examine what happens when a plant installation needs care or breaks down. Maintenance makes visible the time, energy, and physical effort the installation asks of its carers."
  },
  {
    "title": "Sensing Bodies: Postcolonial Entanglements in More-than-Human Interactions",
    "url": "https://doi.org/10.1145/3623509.3633389",
    "topic": "Plants, bodies, and colonial histories",
    "introduction": "The study connects plant signals and bodily interaction with the history of a particular landscape. It asks how a brief encounter with a plant can carry political and social relationships that stretch across generations."
  },
  {
    "title": "Domestic Cultures of Plant Care",
    "url": "https://doi.org/10.1145/3715336.3735689",
    "topic": "Moss terrariums and domestic life",
    "introduction": "The researchers use moss terrariums as probes in the home to study the everyday work of care. How do people decide whether the moss is doing well, and how does that judgment enter household routines?"
  },
  {
    "title": "SymbioSip",
    "url": "https://doi.org/10.1145/3802974.3808024",
    "topic": "Reciprocal hydration for people and plants",
    "introduction": "SymbioSip links the water needs of a person and a plant in a two-way system. Its design explores how a device can make dependence and reciprocity tangible."
  },
  {
    "title": "LivingLoom",
    "url": "https://doi.org/10.1145/3706598.3713156",
    "topic": "Living plants and electronic textiles",
    "introduction": "LivingLoom incorporates living plants into textiles. Wearing and maintaining the textile means attending to the conditions its plants need to survive, which in turn shape how the garment can be used."
  },
  {
    "title": "When Plants Play",
    "url": "https://doi.org/10.1145/3772318.3791373",
    "topic": "Plant materiality and digital games",
    "introduction": "The paper examines how growth and the material properties of a living plant can shape game mechanics and change the way a game is played."
  },
  {
    "title": "Sonifying Aquatic Plant Photosynthesis",
    "url": "https://doi.org/10.1145/3715668.3736347",
    "topic": "Aquatic photosynthesis and sound",
    "introduction": "Bubbles released during photosynthesis become music. Making this small sign of life audible in an everyday setting raises a question about care: what might a listener notice by returning to the sound over time?"
  },
  {
    "title": "TreeB612",
    "url": "https://doi.org/10.1145/3772318.3790747",
    "topic": "Connecting with a distant tree",
    "introduction": "TreeB612 establishes a one-to-one connection between a person and a distant tree through an interface that uses senses other than sight and hearing. It explores how someone might sense a particular tree across distance."
  },
  {
    "title": "Constituency as a Matter of Practice: Moving a Plant Studio",
    "url": "https://doi.org/10.1145/3706598.3713916",
    "topic": "A plant studio and its participants",
    "introduction": "Moving a plant studio makes its dependencies visible. The study follows the people, plants, and material conditions that become participants through the practical work of relocation."
  },
  {
    "title": "Encountering Human-Plant Relations",
    "url": "https://doi.org/10.1145/3643834.3661586",
    "topic": "Human–plant relations and sensitivity",
    "introduction": "The paper asks how interaction design can change what people notice about plants, what they feel during an encounter, and how they come to understand the relationship."
  },
  {
    "title": "In Kinship with Harakeke",
    "url": "https://dl.designresearchsociety.org/drs-conference-papers/drs2026/researchpapers/241/",
    "topic": "Harakeke, material practices, and Indigenous knowledge",
    "introduction": "Following harakeke and the practices surrounding its materials, this paper explores how knowledge is shared across Indigenous communities and cultures."
  }
], "Microbes & Fungi": [
  {
    "title": "Cyano-chromic Interface",
    "doi": "10.1145/3563657.3596132",
    "topic": "Cyanobacteria, time, and care",
    "introduction": "An interface makes slow photosynthetic activity visible. What happens to care during the interval between a change in the cyanobacteria and the moment a person notices it?"
  },
  {
    "title": "Fermenting Entanglements",
    "doi": "10.1145/3800645.3813094",
    "topic": "Fermentation, microbes, and AI",
    "introduction": "In fermentation, people use AI to interpret microbial activity. The paper asks who takes responsibility for observing a change, judging its significance, and deciding whether to intervene."
  },
  {
    "title": "Micro Orchestrism",
    "doi": "10.1145/3731459.3779137",
    "topic": "Making music with sake yeast",
    "introduction": "Yeast fermentation influences a musical composition, while people choose how to translate that activity into sound. How should authorship be understood when both shape the piece?"
  },
  {
    "title": "Playing Alongside Mushroom",
    "doi": "10.1145/3800645.3813057",
    "topic": "Mycelium and play",
    "introduction": "Encounters with growing mycelium give a game its own timing. The paper examines how changes in the material can alter the pace, rules, and outcome of play."
  },
  {
    "title": "SCOBY Breastplate",
    "doi": "10.1145/3569009.3572805",
    "topic": "A microbial film worn against the body",
    "introduction": "A slowly growing microbial breastplate brings two timescales into contact: the time needed to make a wearable and the time its living material needs to grow. The project considers what happens when that material meets the body."
  },
  {
    "title": "Mold Sounds",
    "doi": "10.1145/3689050.3704417",
    "topic": "Mold, sound, and ecological expression",
    "introduction": "Sound and material experiments bring mold into design through queer ecology. The work asks how organisms people often reject can find a place in ecological expression."
  },
  {
    "title": "On the Habitabilities of Bacterial Cellulose for Living Artefacts",
    "doi": "10.1145/3715336.3735432",
    "topic": "Bacterial cellulose and habitability",
    "introduction": "Which organisms can make a home in bacterial cellulose? This question shifts material evaluation toward the living conditions an artefact provides for its inhabitants."
  },
  {
    "title": "Spectrospira",
    "doi": "10.1145/3800645.3812785",
    "topic": "A cyanobacterial photobioreactor",
    "introduction": "The design and exhibition of a photobioreactor reveal a practical tension. Conditions that make cyanobacteria visible to visitors also affect the conditions the organisms need to live."
  },
  {
    "title": "Algae Alight",
    "doi": "10.1145/3643834.3660728",
    "topic": "Bioluminescence and dynamic pixels",
    "introduction": "The project explores how living light can form a display. The organisms’ own responses shape when a pixel lights up and how precisely a designer can control it."
  },
  {
    "title": "Microbe-HCI: Introduction and Directions for Growth",
    "doi": "10.1145/3411763.3450408",
    "topic": "An introduction to Microbe-HCI",
    "introduction": "This introduction surveys how microbes enter human–computer interaction research. It offers a starting point for understanding the field’s terminology, early questions, and research directions."
  },
  {
    "title": "Microbe-HCI: An Emerging Field at the Intersection of Microbiology and Human-Computer Interaction",
    "doi": "10.1093/iwc/iwag042",
    "topic": "A review of Microbe-HCI",
    "introduction": "This review maps research where microbiology meets HCI. Read it alongside the introductory paper to trace how the field’s questions and scope have developed."
  }
] };
plotPapers.Time = [
{ ...plotPapers.Technology.find(paper => paper.title === "Designing with the More-than-Human: Temporalities of Thinking with Care"), topic: "Living rhythms and care workshops", introduction: "Workshop participants use plants, fungi, and biodesigned objects to compare timescales. The materials raise a practical question: when should researchers return to observe or provide care, and whose rhythms should set that schedule?" },
{
  "title": "Bio-Digital Calendar: Attuning to Nonhuman Temporalities for Multispecies Understanding",
  "doi": "10.1145/3623509.3633386",
  "topic": "Calendars and nonhuman rhythms",
  "introduction": "A calendar prototype places human schedules alongside nonhuman rhythms. Comparing them helps designers notice recurring events that conventional calendars leave out.",
  "year": "2024"
},
{
  "title": "Sketching More-than-Human Times",
  "doi": "10.1145/3731459.3774481",
  "topic": "Embodied time, entangled rhythms, and deep time",
  "introduction": "Sketching gives researchers a way to represent time as felt through the body, rhythms that affect one another, and changes that unfold far beyond a human lifetime. Read this alongside Bio-Digital Calendar to compare what a sketch and a calendar can each make perceptible."
},
{ ...plotPapers.Technology.find(paper => paper.title === "Slow Technology: Designing for Reflection"), topic: "Slow technology and reflection", introduction: "Lars Halln\u00e4s and Johan Redstr\u00f6m propose designing technologies that give people time to pause and reflect. Their work offers a starting point for asking what pace an interaction should take, and why." },
{
  "title": "Beyond Project Time: Multiple Years of Living with a Slow Technology Research Product",
  "doi": "10.1145/3800645.3813088",
  "topic": "Living with slow technology over several years",
  "introduction": "The authors draw on several years of living with a research product. They ask which changes in use become visible after a typical design project would have ended.",
  "year": "2026"
},
{
  "title": "Temporal Awareness and Ethical Reflection: Chronopolitical Considerations for HCI Research",
  "doi": "10.1145/3800645.3812957",
  "topic": "Research schedules and power",
  "introduction": "Through research cases, the paper asks who sets the pace of a study, who has to wait, and who is hurried. Those differences reveal the ethical consequences of scheduling decisions in HCI.",
  "year": "2026"
},
{ ...plotPapers.Technology.find(paper => paper.title === "From Research Prototype to Research Product"), topic: "Research products in everyday life", introduction: "An object that people can use in daily life can itself serve as a research product. This approach provides a methodological foundation for studying slow technology over years of use." },
{
  "title": "Exploring the Pluralities of More-than-Human Biographies Through Speculative Maps",
  "doi": "10.1145/3800645.3812827",
  "topic": "More-than-human biographies and speculative maps",
  "introduction": "Speculative maps bring several life histories and trajectories of change into view in a single place. The approach also offers a way to explore decentering and nonhuman perspectives.",
  "year": "2026"
},
{
  "title": "“How Do I Matter as a Heritage Building?”",
  "doi": "10.1145/3800645.3812831",
  "topic": "Heritage buildings, technology, and agency",
  "introduction": "Starting from the situation of a heritage building, the paper asks how the building exerts influence in a technological age. It brings architectural history and ongoing change into the same inquiry.",
  "year": "2026"
},
{
  "title": "Embodied Interaction Design: A Storytelling City Installation",
  "doi": "10.1145/3623509.3635864",
  "topic": "Urban installations, bodily interaction, and place narratives",
  "introduction": "A city installation lets people encounter local stories through bodily participation. It offers a design case for exploring how a place carries memories.",
  "year": "2024"
},
{
  "title": "Zenergy: Designing Taoist-Inspired Transformative Nature Imagery for Everyday Empowerment",
  "doi": "10.1145/3772318.3790421",
  "topic": "Taoist ideas and nature imagery in everyday design",
  "introduction": "The project draws on Taoist ideas about nature to create an interactive experience. It invites readers to trace a philosophical idea into specific choices about imagery and interaction."
},
{
  "title": "Walking in My Shoes: An Autoethnography of Techno-Spiritual Practices",
  "doi": "10.1145/3706598.3713557",
  "topic": "Technology, spiritual practice, and autoethnography",
  "introduction": "Drawing on first-person practice, the author examines how technology becomes part of spiritual experience. The account offers a reference for documenting everyday practices and how they change."
},
{
  "title": "ShamAIn: Designing Superior Conversational AI Inspired by Shamanism",
  "doi": "10.1145/3706598.3714297",
  "topic": "Shamanic practice and conversational AI",
  "introduction": "The project draws design inspiration from shamanic practices to explore other possibilities for conversational AI. It can also be read alongside work on AI in more-than-human design."
},
{
  "title": "Wizard of Props: Mixed Reality Prototyping with Physical Props to Design Responsive Environments",
  "doi": "10.1145/3623509.3633395",
  "topic": "Physical props and mixed reality prototyping",
  "introduction": "Physical props support mixed reality prototyping for responsive environments. Designers exploring interaction rhythms could adapt this method to try out different timings."
}
];
if(window.gardenPlots)for(const k in window.gardenPlots)if(window.gardenPlots[k].papers)plotPapers[k]=window.gardenPlots[k].papers;
// Resolve against the same catalogue as the flower beds, independently of display order.
// Plant the public Literature Collection, including core and supplementary readings.
function flowerCatalogue(plot) {
 const page=document.createElement('template');
 page.innerHTML=plot.literature;
 const normalize=title=>title.toLowerCase().replace(/&amp;/g,'&').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const records=plot.papers.map(paper=>({key:normalize(paper.title),paper}));
 return Array.from(page.content.querySelectorAll('.fr-entry, section')).sort((a,b)=>Number(a.dataset.flowerSlot ?? Infinity)-Number(b.dataset.flowerSlot ?? Infinity)).map(row=>{
  const heading=row.querySelector('.fr-title, h3');
  const label=heading.cloneNode(true);
  const year=label.querySelector('.fr-year');
  year?.remove();
  const title=label.textContent.split(' · ')[0].trim();
  const key=normalize(title);
  const exact=records.find(record=>record.key===key);
  const aliases=exact ? [exact] : records.filter(record=>record.key.startsWith(key+' ') || key.startsWith(record.key+' '));
  const existing=aliases.length===1 ? aliases[0].paper : null;
  const source=heading.querySelector('a[href]') || row.querySelector('a[href]');
  if(existing) return source && !existing.url && !existing.doi ? {...existing,url:source.getAttribute('href')} : existing;
  const body=Array.from(heading.parentElement.children).filter(child=>child!==heading);
  const escapedTitle=title.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  return {title:escapedTitle,year:year?.textContent,url:source?.getAttribute('href'),introduction:body.map(child=>child.innerHTML).join('<br><br>')};
 });
}
const flowerPapers={...plotPapers};
for(const [theme,plot] of Object.entries(window.gardenPlots || {})) {
 flowerPapers[theme]=flowerCatalogue(plot);
}
function catalogPaper(plot, title) {
 return plotPapers[plot].find(paper => paper.title === title);
}
const stoneReading = catalogPaper('Water', 'Asking Water with Stones');
const featureReadings = {
 'Utility pole': {
  ...catalogPaper('Climate', 'Noticing Utility Poles: A Visual Study of Infrastructural Materiality in Southeast Louisiana'),
  doi: '10.1145/3800645.3812825'
 },
 Bird: catalogPaper('Animals', 'Seeing with a Bird’s Perception: Designing a Wearable Experience to Reorient Attention to Everyday Nature'),
 Firewood: catalogPaper('Materials', 'What the Sensor Knows: More-Than-Human Knowledge Co-Production in Wood Carving'),
 Caterpillar: catalogPaper('Animals', 'Metamorphonic: A Reflective Design Inquiry into Human-Silkworm Relationship'),
 Beehive: catalogPaper('Animals', 'Turner Boxes and Bees: From Ambivalence to Diffraction'),
 Stream: catalogPaper('Water', 'More-than-Human Infrastructuring in the River Shannon'),
 'Water plants': catalogPaper('Plants', 'Sonifying Aquatic Plant Photosynthesis'),
 Mushroom: catalogPaper('Microbes & Fungi', 'Playing Alongside Mushroom: Chasing Play in Human–Mycelium Encounters for More-than-Human Design'),
 Stone: stoneReading,
 Boulder: stoneReading,
 'Coral stone': stoneReading,
 Moss: catalogPaper('Plants', 'Domestic Cultures of Plant Care')
};
function assignedReading(item){
 if(item.type==='gardenFeature') return featureReadings[item.title];
 const papers = flowerPapers[bedThemes[item.bed][0]];
 return papers?.[item.slot % papers.length];
}
function readingTitle(item){return assignedReading(item)?.title || (item.type==='plant'?'Plant '+(item.slot+1):item.title)+' · Paper pending';}
const minimumFlowersPerBed=26;
function bedPeople(i){
 const [theme,name,work]=bedThemes[i];
 const plot=window.gardenPlots?.[theme];
 if(plot){showPlot(i,plot);return;}
 const plants=Array.from({length:plotPapers[theme]?.length || 16},(_,slot)=>({type:'plant',bed:i,slot}));
 show('<h2>'+theme+'</h2><h3>Featured researcher</h3><h4>'+name+'</h4><p>'+work+'</p><h3>Paper titles and introductions</h3><p>Select a title to open its reading entry.</p><div class="catalog">'+plants.map((item,j)=>'<button class="paper" data-plant="'+j+'">'+readingTitle(item)+'</button>').join('')+'</div>');
 content.querySelectorAll('[data-plant]').forEach(button=>button.onclick=()=>bedPaper(plants[Number(button.dataset.plant)]));
 modal.scrollTop=0;
}
// Claude: plot hub — editor's note, analysis, core researchers, literature list.
function showPlot(i,plot){
 const back='<button type="button" class="paper" data-note-back>← Back to '+plot.title+'</button>';
 const sub=(html)=>{show('<div class="tag">'+plot.title+'</div>'+back+html);content.querySelector('[data-note-back]').onclick=()=>showPlot(i,plot);modal.scrollTop=0;};
 show('<div class="tag">Garden plot</div><h2>'+plot.title+'</h2><p class="fr-lede">'+plot.lede+'</p>'
  +'<button type="button" class="paper" data-category-note>Read the editor’s note</button>'
  +'<h5 class="gp-label">Analysis</h5><div class="catalog"><button class="paper" data-gp="insights">Research Insights &amp; Design Knowledge</button></div>'
  +'<h5 class="gp-label">'+(plot.researcherLabel || 'Core researchers')+'</h5><div class="catalog">'+plot.researchers.map((r,j)=>'<button class="paper gp-person" data-gp-r="'+j+'">'+r.name+(r.focusTags?.length ? '' : '<small>'+r.focus+'</small>')+'</button>').join('')+'</div>'
  +'<h5 class="gp-label">Literature</h5><div class="catalog"><button class="paper" data-gp="literature">Literature Collection<small>'+(plot.readingSummary || (plot.counts[0]+' core readings · '+plot.counts[1]+' '+(plot.furtherLabel||'further readings')))+'</small></button></div>');
 content.querySelector('[data-category-note]').onclick=()=>sub(plot.note);
 content.querySelectorAll('[data-gp]').forEach(b=>b.onclick=()=>sub(plot[b.dataset.gp]));
 content.querySelectorAll('[data-gp-r]').forEach(b=>b.onclick=()=>{
  const r=plot.researchers[+b.dataset.gpR];
  sub('<h2>'+r.name+'</h2>'+window.researcherTagsHTML(r.name,r.focusTags)+'<div class="research-profile">'+(window.formatResearcherProfile?window.formatResearcherProfile(r.html):r.html)+'</div>');
  if(window.bindResearcherTags)window.bindResearcherTags(content);
 });
 modal.scrollTop=0;
}
function bedPaper(item){
 const reading=assignedReading(item);
 const paperURL=reading?.url || (reading?.doi && "https://doi.org/"+reading.doi);
 show('<div class="tag">'+(item.type==='plant'?bedThemes[item.bed][0]:item.title)+'</div><h2>'+readingTitle(item)+'</h2>'+(reading?.year ? '<p>'+reading.year+'</p>' : '')+(reading?.topic ? '<h3>'+reading.topic+'</h3>' : '')+'<p>'+(reading?.introduction || 'A paper title and introduction will appear here when a reading is assigned.')+'</p>'+(paperURL ? '<a href="'+paperURL+'" target="_blank" rel="noopener noreferrer">'+(reading.linkLabel || 'Read the paper')+'</a>' : ''));
 modal.scrollTop=0;
}
const groundGrass=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.95});
function addBedSurface(group,w,d,bed){
 const height=(x,z)=>{
  const edge=Math.max(0,(1-(2*x/w)**2)*(1-(2*z/d)**2));
  return .14+edge*(.14+.075*Math.sin(x*2.2+bed)*Math.cos(z*1.7)+.045*Math.sin(z*3.5+x+bed));
 };
 const earth=new THREE.PlaneGeometry(w,d,36,36).rotateX(-Math.PI/2);
 const vertices=earth.attributes.position;
 for(let i=0;i<vertices.count;i++)vertices.setY(i,height(vertices.getX(i),vertices.getZ(i)));
 earth.computeVertexNormals();
 const surface=new THREE.Mesh(earth,soil);surface.receiveShadow=true;group.add(surface);
 const blades=[],colors=[];
 let seed=bed+401;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let tuft=0;tuft<130;tuft++){
  const cx=(random()-.5)*(w-.32),cz=(random()-.5)*(d-.32);
  for(let k=0;k<8;k++){
   const angle=random()*Math.PI*2,dx=Math.cos(angle),dz=Math.sin(angle);
   const x=cx+dx*.06,z=cz+dz*.06,y=height(x,z)-.008;
   const lean=.04+random()*.08,tall=.09+random()*.16;
   blades.push(x-dz*.018,y,z+dx*.018,x+dz*.018,y,z-dx*.018,x+dx*lean,y+tall,z+dz*lean);
   colors.push(.075,.11,.035,.075,.11,.035,.20,.29+random()*.07,.09);
  }
 }
 const tufts=new THREE.BufferGeometry();
 tufts.setAttribute('position',new THREE.Float32BufferAttribute(blades,3));
 tufts.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 tufts.computeVertexNormals();
 const grass=new THREE.Mesh(tufts,groundGrass);grass.receiveShadow=true;grass.raycast=()=>{};group.add(grass);
 return height;
}
function flowerPositions(count,width,depth) {
 const halfWidth=width/2-.42, outerZ=depth/2-.42, innerZ=.54;
 const spots=[];
 // Keep the established scattered planting pattern when the bed has room.
 for(let tries=0;spots.length<count && tries<4000;tries++){
  const x=(rnd()*2-1)*halfWidth,z=(rnd()*2-1)*outerZ;
  if(Math.abs(z)<innerZ)continue;
  const gap=tries<2500?.62:.48;
  if(spots.every(([px,pz])=>Math.hypot(x-px,z-pz)>=gap))spots.push([x,z]);
 }
 if(spots.length<count){
  // A full jittered grid on either side of the path guarantees a place for every reading.
  spots.length=0;
  const bandDepth=outerZ-innerZ;
  for(const side of [-1,1]){
   const n=side<0?Math.ceil(count/2):Math.floor(count/2);
   if(!n)continue;
   const rows=Math.max(1,Math.round(Math.sqrt(n*bandDepth/(2*halfWidth))));
   for(let row=0;row<rows;row++){
    const columns=Math.floor(n/rows)+(row<n%rows?1:0);
    for(let col=0;col<columns;col++){
     const x=-halfWidth+2*halfWidth*(col+.3+.4*rnd())/columns;
     const z=side*(innerZ+bandDepth*(row+.3+.4*rnd())/rows);
     spots.push([x,z]);
    }
   }
  }
 }
 return spots.sort((a,b)=>a[1]-b[1]);
}
function gardenBed(x,z,w,d,index,bed){
const bedId='bed-'+x+'-'+z;
const names=['鸢尾','金盏花','鼠尾草','滨菊','玉簪','观赏草'];
const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(w,.12,d,soil,0,.07,0,g);
for(let zz of [-d/2,d/2])box(w+.14,.26,.11,border,0,.13,zz,g);for(let xx of [-w/2,w/2])box(.11,.26,d,border,xx,.13,0,g);
const bedHeight=addBedSurface(g,w,d,bed);
const paperCount=flowerPapers[bedThemes[bed][0]]?.length || 0;
const plantCount=Math.max(minimumFlowersPerBed,paperCount);
const sage=flowerLayers.findIndex(layer=>layer.map===meadowTexture);
const iris=flowerLayers.length-1;
const mix=Array.from({length:plantCount},(_,i)=>i%5===0?sage:i%7===3?iris:i%flowerLayers.length);
for(let i=mix.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[mix[i],mix[j]]=[mix[j],mix[i]];}
const spots=flowerPositions(plantCount,w,d);
const stepMat=mat('#b7aa92',.95);
for(let sx=-w/2+.45;sx<w/2-.3;sx+=.62+rnd()*.12){
 const step=new THREE.Mesh(new THREE.CylinderGeometry(.21+rnd()*.06,.24+rnd()*.06,.05,9),stepMat);
 step.scale.z=.72+rnd()*.25;step.rotation.y=rnd()*Math.PI;step.position.set(sx,bedHeight(sx,(rnd()-.5)*.12)+.012,(rnd()-.5)*.12);
 step.receiveShadow=true;step.castShadow=true;g.add(step);
}
mix.forEach((kind,slot)=>{
 const [px,pz]=spots[slot];
 const h=1.0+.34*(.5-pz/d)+rnd()*.58;
 // Claude (perf): each plant is an invisible owner object; its two cards are drawn as instances (see below).
 const plant=new THREE.Object3D();
 plant.scale.set(h*flowerLayers[kind].aspect,h,1);
 plant.position.set(px,bedHeight(px,pz)+h/2-.015,pz);
 plant.rotation.y=(rnd()-.5)*1.2;g.add(plant);plant.updateWorldMatrix(true,false);
 const crossLocal=new THREE.Matrix4().compose(new THREE.Vector3(0,-.03,0),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2+(rnd()-.5)*.5),new THREE.Vector3(-.82,.94,1));
 plantInstances[kind].push({owner:plant,mats:[plant.matrixWorld.clone(),plant.matrixWorld.clone().multiply(crossLocal)]});
 plant.userData.item={type:'plant',region:bedId,title:'Flower',height:h,bed,slot};
 plant.userData.root=plant;
});
spatialRegions.set(bedId,{area:'garden',center:new THREE.Vector3(x,.8,z),offset:new THREE.Vector3(1,5,7),limit:11});
const title=bedThemes[bed][0],sign=new THREE.Group();
sign.position.set(-w*.29,0,d/2-.16);g.add(sign);
box(.09,2.85,.09,darkOak,0,1.425,0,sign);
box(2.18,.58,.09,oak,0,2.82,0,sign);
const plaque=new THREE.Mesh(new THREE.PlaneGeometry(2.10,.49),label(title,1,.4,48));
plaque.position.set(0,2.82,.053);sign.add(plaque);
register(sign,{type:'bedSign',region:bedId,bed,title,height:1.6});
for(const mesh of g.children){if(mesh.isMesh&&!mesh.userData.root&&!mesh.userData.instanceOwners)mesh.userData.root={userData:{item:{type:'bedSoil',region:bedId}}};}

}
const plantInstances=flowerLayers.map(()=>[]);
const plantingPlan=[[1,3,0],[4,0,2],[3,5,1],[2,4,5]];
plantingPlan.forEach((row,r)=>row.forEach((species,c)=>gardenBed(-7.2+c*5.85,-8.5-r*5.75,5.62,5.52,species,r*3+c)));
// Claude (perf): ~1300 separate plant meshes become one InstancedMesh per flower kind (9 draw calls);
// picking still resolves to the individual plant through userData.instanceOwners.
plantInstances.forEach((list,kind)=>{if(!list.length)return;const im=new THREE.InstancedMesh(flowerPlane,flowerMaterials[kind],list.length*2);const owners=[];let n=0;
 for(const {owner,mats} of list)for(const m of mats){im.setMatrixAt(n,m);owners[n++]=owner;}
 im.instanceMatrix.needsUpdate=true;im.castShadow=true;im.userData.instanceOwners=owners;im.computeBoundingSphere();scene.add(im);});
// A shallow runnel follows the eastern boundary of the planting beds.
let featureNumber=0;
function gardenFeature(objects,title,center){
 if(!Array.isArray(objects))objects=[objects];
 const region='garden-feature-'+featureNumber++;
 const point=center || new THREE.Box3().setFromObject(objects[0]).getCenter(new THREE.Vector3());
 const item={type:'gardenFeature',title,region,height:.4};
 spatialRegions.set(region,{area:'garden',center:point,offset:new THREE.Vector3(1,2.1,4),limit:7,feature:objects[0]});
 objects.forEach(obj=>register(obj,item));
}
const brookX=z=>-11.45+.20*Math.sin(z*.63);
const streamVertices=[],streamIndices=[];
for(let i=0;i<=72;i++){
 const z=-6-i*.3125,x=brookX(z);
 streamVertices.push(x-.37,.047,z,x+.37,.047,z);
 if(i){const n=i*2;streamIndices.push(n-2,n-1,n,n,n-1,n+1);}
}
const streamGeometry=new THREE.BufferGeometry();
streamGeometry.setAttribute('position',new THREE.Float32BufferAttribute(streamVertices,3));
streamGeometry.setIndex(streamIndices);streamGeometry.computeVertexNormals();
const brook=new THREE.Mesh(streamGeometry,new THREE.MeshStandardMaterial({color:'#829c98',metalness:.38,roughness:.19,side:THREE.DoubleSide}));scene.add(brook);gardenFeature(brook,'Stream',new THREE.Vector3(brookX(-17),0,-17));
const stoneShades=['#a59d8c','#8c8980','#beb5a2'].map(c=>mat(c));
const mossShades=['#718049','#82925a','#586e43'].map(c=>mat(c));
const mushroomStem=mat('#ddcead'),capShade=mat('#a76443');
for(let i=0;i<80;i++){
 const z=-6-rnd()*22.4,side=i%2?1:-1,x=brookX(z)+side*(.36+rnd()*.15);
 const pebble=ball(.10+rnd()*.13,stoneShades[i%3],x,.075,z);pebble.scale.set(1.3,.55,.92);gardenFeature(pebble,'Stone');
 if(i%3===0){
  const cushion=ball(.32+rnd()*.17,mossShades[Math.floor(rnd()*3)],x+side*.29,.085,z);
  cushion.scale.set(.92,.31,1.35);gardenFeature(cushion,'Moss');
  if(i%6===0)for(let j=0;j<3;j++){
   const mx=x+side*(.19+rnd()*.25),mz=z+(rnd()-.5)*.48,h=.16+rnd()*.2;
   const stalk=cylinder(.033,.045,h,mushroomStem,mx,h/2+.12,mz);
   const cap=new THREE.Mesh(new THREE.SphereGeometry(.10+h*.22,16,8,0,Math.PI*2,0,Math.PI*.53),capShade);
   cap.scale.y=.67;cap.position.set(mx,h+.12,mz);scene.add(cap);gardenFeature([cap,stalk],'Mushroom');
  }
 }
}
// Boulder clusters, porous limestone and emergent reeds on the pole-side bank.
for(const [z,r,side] of [[-9,.65,-1],[-15,.85,1],[-16,.48,1],[-22,.69,-1],[-26,.52,1]]){
 const rock=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),stoneShades[1]);
 rock.position.set(brookX(z)+side*.55,r*.32,z);rock.scale.set(1.2,.72,.91);rock.rotation.y=z;rock.castShadow=true;scene.add(rock);gardenFeature(rock,'Boulder');
}
const coralStone=mat('#cabc9e'),pore=mat('#807963');
for(let i=0;i<9;i++){
 const z=-12-i*.19,x=brookX(z)-.42-rnd()*.35,r=.10+rnd()*.12;
 const stoneStart=scene.children.length;
 ball(r,coralStone,x,.07,z).scale.set(1.2,.75,.9);
 for(let j=0;j<4;j++){const angle=j*2.4;ball(r*.15,pore,x+Math.cos(angle)*r*.58,.07+r*.66,z+Math.sin(angle)*r*.43).scale.y=.26;}
 gardenFeature(scene.children.slice(stoneStart),'Coral stone');
}
const reedGreen=mat('#597348');
for(let j=0;j<32;j++){
 const z=-18+rnd()*.75,x=brookX(z)+rnd()*.35;
 const reed=ball(.45,reedGreen,x,.34+rnd()*.12,z);reed.scale.set(.095,.8+rnd()*.6,.048);reed.rotation.z=(rnd()-.5)*.9;gardenFeature(reed,'Water plants');
}
const hivePaint=mat('#d1af64'),hiveTrim=mat('#a5b1a1');
for(const [x,z] of [[-9.2,-27.3],[-7.5,-27.7]]){
 const hiveStart=scene.children.length;
 for(const dx of [-.42,.42])for(const dz of [-.31,.31])box(.11,.4,.11,darkOak,x+dx,.20,z+dz);
 for(let tier=0;tier<3;tier++){
  box(1.13,.36,.90,hivePaint,x,.57+tier*.38,z);
  box(.34,.045,.02,darkOak,x,.60+tier*.38,z+.46);
 }
 box(1.30,.12,1.05,hiveTrim,x,1.59,z);
 box(.83,.05,.31,oak,x,.39,z+.53);gardenFeature(scene.children.slice(hiveStart),'Beehive',new THREE.Vector3(x,.9,z));
}
const bark=wood(oakT,'#805c40'),cutWood=mat('#c09a6b');
const logPile=new THREE.Group();logPile.position.set(-5.9,0,-28.6);scene.add(logPile);
for(let tier=0;tier<3;tier++)for(let j=0;j<3-tier;j++){
 const radius=.215,x=(j-(2-tier)/2)*.43,y=.22+tier*.37;
 const log=cylinder(radius,radius*1.03,1.7,bark,x,y,0,logPile,14);log.rotation.x=Math.PI/2;
 for(const sign of [-1,1]){const end=cylinder(radius*.97,radius*.97,.014,cutWood,x,y,sign*.855,logPile,14);end.rotation.x=Math.PI/2;}
}
gardenFeature(logPile,'Firewood');
const caterpillarGroups=[];
for(let j=0;j<3;j++){
 const larva=new THREE.Group();larva.position.set(j===0?0:(j===1?-.26:.25),j===0?1.16:.78,-.55+j*.24);logPile.add(larva);
 for(let k=0;k<8;k++){
  const segment=ball(.056,k%2?reedGreen:mossShades[1],.024*Math.sin(k*.8),.018*Math.sin(k*.6),k*.059,larva);
  segment.scale.z=.87;
 }
 ball(.059,capShade,.005,0,.47,larva);caterpillarGroups.push(larva);gardenFeature(larva,'Caterpillar');
}
const cable=mat('#55514d');
for(const z of [-7.5,-26.5]){
 const poleStart=scene.children.length;
 cylinder(.10,.17,5.85,darkOak,-9.7,2.93,z);
 box(1.65,.13,.17,oak,-9.7,5.59,z);
 for(const dx of [-.66,.66])cylinder(.09,.08,.22,paperStockForPole(),-9.7+dx,5.77,z);
 gardenFeature(scene.children.slice(poleStart),'Utility pole',new THREE.Vector3(-9.7,3,z));
}
function paperStockForPole(){return mat('#bbc2b6');}
for(const dx of [-.66,.66]){
 const wire=new THREE.CatmullRomCurve3([new THREE.Vector3(-9.7+dx,5.88,-7.5),new THREE.Vector3(-9.7+dx,5.22,-17),new THREE.Vector3(-9.7+dx,5.88,-26.5)]);
 scene.add(new THREE.Mesh(new THREE.TubeGeometry(wire,32,.014,5,false),cable));
}
const birdBack=mat('#685b50'),birdBreast=mat('#cfbda1');
for(let i=0;i<3;i++){
 const bird=new THREE.Group();bird.position.set(-9.7+(i===1?.66:-.66),i===2?5.43:5.93,i===2?-12:-7.5);scene.add(bird);
 bird.rotation.y=i*1.9;
 ball(.15,birdBreast,0,.12,0,bird).scale.set(.88,1,1.6);
 ball(.114,birdBack,0,.23,.15,bird);ball(.052,brass,0,.22,.27,bird).scale.z=1.55;
 ball(.10,birdBack,0,.15,-.20,bird).scale.set(.72,.36,2);
 for(const side of [-1,1])ball(.015,cable,side*.094,.25,.19,bird);gardenFeature(bird,'Bird');
}
const butterflies=[];
// Claude: ultra-light butterflies and bees. Everything is drawn from three InstancedMeshes (3 draw calls),
// with 64px canvas textures, no shadows and no picking; motion is a few matrix updates per frame.
const critters=(()=>{
 const wingTex=canvasTex(64,64,(c)=>{c.clearRect(0,0,64,64);c.fillStyle='#fff';c.beginPath();c.moveTo(2,32);c.bezierCurveTo(14,2,58,0,62,20);c.bezierCurveTo(60,32,40,34,34,33);c.bezierCurveTo(52,38,56,58,40,62);c.bezierCurveTo(26,64,10,48,2,32);c.fill();
  c.strokeStyle='rgba(40,25,15,.85)';c.lineWidth=4;c.stroke();c.fillStyle='rgba(40,25,15,.55)';for(const [x,y] of [[50,12],[56,22],[44,54]]){c.beginPath();c.arc(x,y,2.5,0,7);c.fill();}});
 const beeTex=canvasTex(32,16,(c)=>{c.fillStyle='#e2a51f';c.fillRect(0,0,32,16);c.fillStyle='#2a2116';for(const x of [9,17,25])c.fillRect(x,0,4,16);});
 const beeWingTex=canvasTex(16,16,(c)=>{c.clearRect(0,0,16,16);c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(8,8,7,4,0,0,7);c.fill();});
 const wingGeo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(-.5,0,0); // hinge on +x edge (body side)
 const bodyGeo=new THREE.SphereGeometry(1,6,4);const beeWingGeo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(-.5,0,0);
 const B=10,BE=12;
 const wings=new THREE.InstancedMesh(wingGeo,new THREE.MeshLambertMaterial({map:wingTex,alphaTest:.5,side:THREE.DoubleSide}),B*2);
 const palette=['#e08a3c','#f0c95a','#6f9fc4','#e9e2cf','#c96a4a'].map(c=>new THREE.Color(c));
 for(let i=0;i<B;i++){wings.setColorAt(i*2,palette[i%5]);wings.setColorAt(i*2+1,palette[i%5]);}
 const bees=new THREE.InstancedMesh(bodyGeo,new THREE.MeshLambertMaterial({map:beeTex}),BE);
 const beeWings=new THREE.InstancedMesh(beeWingGeo,new THREE.MeshBasicMaterial({map:beeWingTex,transparent:true,depthWrite:false,side:THREE.DoubleSide}),BE*2);
 for(const m of [wings,bees,beeWings]){m.castShadow=m.receiveShadow=false;m.raycast=()=>{};m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);}
 const fly=Array.from({length:B},()=>({o:new THREE.Vector3(-9+rnd()*15,1.3+rnd()*.9,-7-rnd()*19),s:.22+rnd()*.1,p:rnd()*6.3,r:.35+rnd()*.3}));
 const buzz=Array.from({length:BE},()=>({o:new THREE.Vector3(-8+rnd()*14,1.1+rnd()*.5,-7-rnd()*19),p:rnd()*6.3}));
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),qa=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3(),pos=new THREE.Vector3();
 return function update(t){
  for(let i=0;i<B;i++){const f=fly[i],ph=t*.55+f.p;
   pos.copy(f.o);pos.x+=Math.cos(ph)*f.r*1.6;pos.z+=Math.sin(ph*.8)*f.r*1.3;pos.y+=Math.sin(ph*2.1)*.12;
   const yaw=Math.atan2(-Math.sin(ph)*1.6,Math.cos(ph*.8)*1.04),flap=.15+.95*Math.abs(Math.sin(t*9+f.p));
   for(const side of [0,1]){const sgn=side?1:-1;e.set(0,yaw,0);q.setFromEuler(e);qa.setFromAxisAngle(v.set(0,0,1),sgn*flap*.9);q.multiply(qa);if(side)q.multiply(qa.setFromAxisAngle(v.set(0,1,0),Math.PI));
    sc.set(f.s*.5,1,f.s*.62);m4.compose(pos,q,sc);wings.setMatrixAt(i*2+side,m4);}}
  wings.instanceMatrix.needsUpdate=true;
  for(let i=0;i<BE;i++){const b=buzz[i],ph=t*1.7+b.p;
   pos.copy(b.o);pos.x+=Math.sin(ph)*.35+Math.sin(ph*3.7)*.05;pos.z+=Math.cos(ph*1.3)*.3;pos.y+=Math.sin(ph*5.3)*.04;
   e.set(0,ph,0);q.setFromEuler(e);sc.set(.035,.032,.05);m4.compose(pos,q,sc);bees.setMatrixAt(i,m4);
   const flap=Math.sin(t*60+i)*.5;
   for(const side of [0,1]){const sgn=side?1:-1;qa.setFromAxisAngle(v.set(0,0,1),sgn*(.4+flap));const qq=q.clone().multiply(qa);if(side)qq.multiply(qa.setFromAxisAngle(v.set(0,1,0),Math.PI));
    m4.compose(v.copy(pos).setY(pos.y+.025),qq,sc.set(.05,1,.03));beeWings.setMatrixAt(i*2+side,m4);}}
  bees.instanceMatrix.needsUpdate=true;beeWings.instanceMatrix.needsUpdate=true;
 };
})();
const skyMap=canvasTex(2048,1024,(c,w,h)=>{
 const sky=c.createLinearGradient(0,0,0,h);
 for(const [stop,color] of [[0,'#6c829d'],[.31,'#acabc0'],[.42,'#dfa4a4'],[.47,'#eeac94'],[.5,'#efc8aa'],[.53,'#efc8aa'],[.61,'#ebe4d9'],[1,'#ebe4d9']])sky.addColorStop(stop,color);
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 for(let n=0;n<42;n++){
  const cx=rnd()*w,cy=h*(.25+rnd()*.245),span=35+rnd()*135;
  for(let k=0;k<12;k++){
   const x=cx+(rnd()-.5)*span,y=cy+rnd()*8,rx=16+rnd()*46,ry=2+rnd()*8;
   for(const offset of [-w,0,w]){
    c.save();c.translate(x+offset,y);c.scale(rx,ry);
    const mist=c.createRadialGradient(0,0,0,0,0,1);
    mist.addColorStop(0,k%3?'rgba(255,215,193,.48)':'rgba(149,126,151,.38)');mist.addColorStop(1,'rgba(255,214,195,0)');
    c.fillStyle=mist;c.fillRect(-1,-1,2,2);c.restore();
   }
  }
 }
 // Equirectangular coordinates of the directional light, viewed from its target.
 const direction=sun.position.clone().sub(sun.target.position).normalize();
 const sx=w*(.5+Math.atan2(direction.z,direction.x)/(2*Math.PI));
 const sy=h*(.5-Math.asin(direction.y)/Math.PI);
 const glow=c.createRadialGradient(sx,sy,0,sx,sy,145);
 glow.addColorStop(0,'rgba(255,239,192,1)');glow.addColorStop(.035,'rgba(255,225,173,1)');
 glow.addColorStop(.12,'rgba(255,193,138,.58)');glow.addColorStop(1,'rgba(255,167,120,0)');
 c.fillStyle=glow;c.fillRect(sx-146,sy-146,292,292);
});
skyMap.mapping=THREE.EquirectangularReflectionMapping;scene.background=skyMap;
scene.fog.color.set('#efc8aa');scene.fog.near=32;scene.fog.far=94;
// Freestanding garden gate, built in local coordinates facing the worktable.
const gate = new THREE.Group();
gate.position.set(10, 0, -9.672);
gate.scale.setScalar(1.12);
gate.rotation.y = Math.PI / 2;
scene.add(gate);
const iron = new THREE.MeshStandardMaterial({color:'#71665c',metalness:.91,roughness:.5});
const blade = new THREE.MeshStandardMaterial({color:'#656660',metalness:.96,roughness:.27});
const handle = wood(oakT, '#d5ae7f');
function rod(parent, x,y, X,Y, z, radius, material) {
  return stem(new THREE.Vector3(x,y,z),new THREE.Vector3(X,Y,z),radius,material,parent);
}
function plate(parent, points, material, z=.15) {
  const shape = new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1}),material);
  mesh.position.z=z; mesh.castShadow=true; parent.add(mesh);
}
for(const x of [-2.4,2.4]) box(.27,6.35,.32,darkOak,x,3.18,0,gate);
for(const x of [-2.12,2.12]) box(.09,5.92,.13,iron,x,3.09,0,gate);
for(const y of [.18,2.9,5.99]) box(4.3,.09,.13,iron,0,y,0,gate);
for(const y of [1,4.95]) box(.34,.15,.18,iron,-2.24,y,.03,gate);
box(.36,.08,.12,steel,2.19,3.03,.1,gate);
for(let i=-7;i<=7;i++){
  for(const direction of [-1,1]){
    const offset=i*.8;
    const lo=Math.max(-2.1,.22-3.1-offset),hi=Math.min(2.1,5.94-3.1-offset);
    if(hi>lo) rod(gate,direction*lo,3.1+offset+lo,direction*hi,3.1+offset+hi,-.08,.012,iron);
  }
}
function tool(name,x,y,angle){
  const group=new THREE.Group(); group.name=name; group.position.set(x,y,.13); group.rotation.z=angle; gate.add(group);
  box(.18,.06,.22,iron,x,y+.45,.12,gate); return group;
}
for(const [i,x,y] of [[0,-1.48,.55],[1,-.42,.72]]){
 const shovel=tool(i?'方头铁锹':'尖头铁锹',x,y,i?-.09:.07);
 plate(shovel,[[-.29,.85],[.29,.85],[.26,.29],[0,i?.24:0],[-.26,.29]],blade);
 rod(shovel,0,.79,0,2.48,.18,.049,handle);
 for(const sign of [-1,1]) rod(shovel,0,2.46,sign*.19,2.8,.18,.031,iron);
 rod(shovel,-.2,2.8,.2,2.8,.18,.054,handle);
}
const rake=tool('耙子',.68,.46,-.06);
rod(rake,0,.34,0,2.86,.16,.048,handle);rod(rake,-.39,.36,.39,.36,.16,.045,iron);
for(let i=-4;i<=4;i++)rod(rake,i*.09,.36,i*.09,.08,.16,.022,blade);
const hoe=tool('锄头',1.55,.61,.08);
rod(hoe,0,.45,0,2.98,.17,.05,handle);plate(hoe,[[-.08,.58],[.13,.52],[.34,.23],[-.19,.16]],blade);
const shears=tool('大剪刀',-1.04,4.15,-.17);
for(const k of [-1,1]){
 rod(shears,k*.09,.1,k*.37,-.76,.16,.065,handle);
 plate(shears,[[k*.14,-.09],[-k*.035,.22],[-k*.34,1.19],[-k*.13,.96]],blade,.16+(k+1)*.025);
}
ball(.08,brass,0,.21,.28,shears);
const saw=tool('手锯',.54,4.05,-.46);
const teeth=[[-.17,.02],[.16,.05],[.09,1.62],[-.035,1.64]];
for(let i=17;i>=0;i--)teeth.push([-.15+i*.006, .09*i+.065],[-.10+i*.006,.09*i]);
plate(saw,teeth,blade);
for(const [x,y,X,Y] of [[-.16,.08,.18,.08],[.18,.08,.21,-.52],[.21,-.52,-.16,-.45],[-.16,-.45,-.16,.08]])rod(saw,x,y,X,Y,.18,.076,handle);
// The jambs stay planted while the mesh panel and its hanging tools swing together.
const leafPivot=new THREE.Group();
leafPivot.position.set(-2.24,0,0);
const movingParts=gate.children.slice(2);
gate.add(leafPivot);
for(const part of movingParts){leafPivot.add(part);part.position.x+=2.24;}
leafPivot.rotation.y=-Math.PI/9;

// Nursery stall beside the fixed hinge post, clear of the swinging leaf.
const stall=new THREE.Group();
stall.position.set(5.65,0,0);
gate.add(stall);
for(const x of [-2.55,2.55])for(const z of [-.67,.67])
  box(.14,4.95,.15,darkOak,x,2.475,z,stall);
for(const y of [.48,2.05])for(let plank=0;plank<5;plank++)
  box(5.15,.12,.30,oak,0,y,-.62+plank*.31,stall);
for(let i=0;i<9;i++)box(5.1,.29,.1,darkOak,0,2.24+i*.30,-.68,stall);
const packetAtlas=loadTex('seeds.jpg');
const paperStock=mat('#dbcfb1');
for(let col=0;col<2;col++){
 const x=-2.04+col*.72,y=4.00;
 const tex=packetAtlas.clone();tex.needsUpdate=true;
 const left=[24,157,306,453,598,739,46,180][col];
 const top=col<6?245:490;
 tex.repeat.set(112/1348,185/1653);tex.offset.set(left/1348,1-(top+185)/1653);
 box(.47,.80,.047,paperStock,x,y,-.55,stall);
 const face=new THREE.Mesh(new THREE.PlaneGeometry(.46,.79),new THREE.MeshStandardMaterial({map:tex,roughness:.66}));
 face.position.set(x,y,-.524);stall.add(face);face.name="种子包 "+(col+1);
 box(.035,.11,.12,steel,x,y+.39,-.53,stall);
}
const zincFinish=canvasTex(256,256,c=>{
 c.fillStyle='#e8e8e8';c.fillRect(0,0,256,256);
 for(let i=0;i<5200;i++){const shade=206+rnd()*49;c.fillStyle='rgb('+shade+' '+shade+' '+shade+')';c.fillRect(rnd()*256,rnd()*256,1+rnd()*5,1+rnd()*2);}
});
zincFinish.colorSpace=THREE.NoColorSpace;
const zinc=new THREE.MeshStandardMaterial({color:'#a4a8a7',metalness:.94,roughness:.5,roughnessMap:zincFinish,bumpMap:zincFinish,bumpScale:.008});
const yellowPaint=new THREE.MeshPhysicalMaterial({color:'#dca71c',metalness:.25,roughness:.39,clearcoat:.48,clearcoatRoughness:.28}), cord=mat('#b38c58'), rubber=mat('#425e4d');
function fitting(name,x,y,z,parent=stall){
 const group=new THREE.Group();group.name=name;group.position.set(x,y,z);parent.add(group);return group;
}
function hoop(parent,x,y,z,r,t,material){
 const mesh=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,36),material);
 mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function tube(parent,points,r,material){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,24,r,8,false),material);
 mesh.castShadow=true;parent.add(mesh);
}
// Participating MtH: six watering cans and buckets, large and small, on the second shelf.
// Names match the "tool" field of window.participatingResearchers so each vessel opens one researcher.
const sagePaint=new THREE.MeshPhysicalMaterial({color:'#7f9878',metalness:.2,roughness:.42,clearcoat:.4,clearcoatRoughness:.3});
const rustPaint=new THREE.MeshPhysicalMaterial({color:'#b4553b',metalness:.22,roughness:.45,clearcoat:.38,clearcoatRoughness:.32});
const waterVessels=[
 // name, x, z, scale, finish, spout, cord handle
 ['绑扎绳',-2.02,.02,1.05,zinc,true,false],
 ['包覆布',-1.22,.16,.70,yellowPaint,false,true],
 ['嫁接剪',-.42,.00,.92,sagePaint,true,false],
 ['嫁接工具',.38,.16,.62,zinc,false,true],
 ['嫁接铁皮盒',1.20,.02,1.12,rustPaint,true,false],
 ['嫁接带',2.03,.14,.80,zinc,false,true]
].map(([name,x,z,size,finish,hasSpout,cordHandle])=>{
 const vessel=fitting(name,x,.55,z);vessel.scale.setScalar(size);
 const profile=hasSpout?[[0,0],[.23,0],[.25,.03],[.30,.56],[.31,.58],[.28,.58],[.26,.54],[.21,.05],[0,.05]]
  :[[0,0],[.21,0],[.23,.03],[.31,.52],[.32,.54],[.29,.54],[.27,.50],[.20,.05],[0,.05]];
 const body=new THREE.Mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),40),finish);
 body.castShadow=true;vessel.add(body);
 const rim=hasSpout?.575:.535;
 hoop(vessel,0,rim,0,hasSpout?.295:.305,.021,cordHandle?cord:finish).rotation.x=Math.PI/2;
 hoop(vessel,0,.07,0,hasSpout?.25:.235,.011,finish).rotation.x=Math.PI/2;
 tube(vessel,[[-.29,rim-.09,0],[-.21,rim+.22,0],[0,rim+.30,0],[.22,rim+.22,0],[.29,rim-.09,0]],cordHandle?.017:.033,finish);
 if(hasSpout){
  const end=new THREE.Vector3(.59,.64,.26),start=new THREE.Vector3(.19,.15,0);
  const axis=end.clone().sub(start);const spout=new THREE.Mesh(new THREE.CylinderGeometry(.04,.083,axis.length(),20),finish);
  spout.position.copy(start).lerp(end,.5);spout.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());vessel.add(spout);
  const rose=cylinder(.115,.04,.095,finish,end.x,end.y,end.z,vessel);rose.quaternion.copy(spout.quaternion);
  for(let n=0;n<9;n++){const angle=n*2.4,rad=.026*Math.sqrt(n);ball(.009,iron,rad*Math.cos(angle),.049,rad*Math.sin(angle),rose);}
  vessel.rotation.y=-1.05; // spout turns towards the viewer instead of into the next can
 }else vessel.rotation.y=.4;
 return vessel;
});
function openBin(name,x,y,z,w,h,d,material){
 const bin=fitting(name,x,y,z);
 box(w,.035,d,material,0,.018,0,bin);box(w,h,.035,material,0,h/2,-d/2,bin);
 box(w,h*.46,.035,material,0,h*.23,d/2,bin);
 for(const side of [-1,1])box(.035,h,d,material,side*w/2,h/2,0,bin);
 return bin;
}
function snips(parent,name,x,y,z,size,kind){
 const g=fitting(name,x,y,z,parent);g.scale.setScalar(size);
 const grip=[rubber,handle,mat('#99513e'),mat('#6e8158'),iron][kind];
 for(const sign of [-1,1]){
  const length=[.29,.53,.24,.32,.25][kind];
  if(kind===0){const loop=hoop(g,sign*.092,-.19,.05,.083,.023,grip);loop.scale.y=1.35;}
  else rod(g,sign*.042,-.05,sign*.13,-length,.05,.036,grip);
  rod(g,sign*.07,-.13,-sign*.025,.05,.05,.022,steel);
  const tip=[.32,.45,.24,.35,.14][kind],bend=kind===2?.16:.09;
  plate(g,[[0,-.025],[sign*.069,.045],[sign*bend,tip],[sign*.017,tip*.62]],steel,.055+(sign+1)*.015);
 }
 ball(.041,brass,0,.012,.13,g);
 return g;
}
const hangingTools=[
 ['小剪刀',-.36,3.49,.73,-.32],
 ['绿篱剪',.39,3.95,1.45,.37],
 ['修枝剪',1.27,4.34,1.09,-.16],
 ['疏果剪',1.44,3.46,.93,.29],
 ['钳子',2.13,3.95,1.16,-.22]
];
hangingTools.forEach(([name,x,y,size,angle],kind)=>{
 const tool=snips(stall,name,x,y,-.48,size,kind);
 tool.rotation.z=angle;
});
// Oxidized iron with exposed pewter-grey metal between patches of rust.
const patina=canvasTex(256,256,c=>{
 c.fillStyle='#818583';c.fillRect(0,0,256,256);
 let seed=71;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let patch=0;patch<38;patch++){
  const x=noise()*256,y=noise()*256,r=2+noise()*12;
  for(let fleck=0;fleck<85;fleck++){
   const angle=noise()*Math.PI*2,dist=r*Math.sqrt(noise());
   c.fillStyle=['#684430','#8e5335','#a36b44'][fleck%3];
   c.fillRect(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist,1+noise()*2,1+noise()*2);
  }
 }
});
const weatheredIron=new THREE.MeshStandardMaterial({map:patina,metalness:.91,roughness:.48,bumpMap:patina,bumpScale:.0025});

const wind=fitting('风车',2.55,6.94,.67,stall);
wind.scale.setScalar(1.85);
cylinder(.078,.10,.21,weatheredIron,2.55,5.04,.67,stall);
rod(wind,0,-1.12,0,.09,.02,.021,weatheredIron);
for(let i=0;i<5;i++){const wing=fitting('叶片',0,0,.07,wind);wing.rotation.z=i*Math.PI*2/5;plate(wing,[[0,0],[.10,.33],[-.17,.23]],weatheredIron,.01);}
ball(.045,weatheredIron,0,0,.13,wind);
const doll=fitting('稻草人',3.75,2.43,.35,stall);
doll.scale.set(2.325,4.875,2.325);doll.rotation.z=-.09;doll.rotation.x=-.08;
rod(doll,0,-.5,0,.24,.02,.024,weatheredIron);
rod(doll,-.29,.04,.29,.04,.03,.035,weatheredIron);
plate(doll,[[-.13,.13],[-.32,.09],[-.31,-.02],[-.17,.01],[-.18,-.22],[.16,-.22],[.14,.01],[.31,-.02],[.33,.08],[.10,.14]],weatheredIron,.06);
ball(.135,weatheredIron,0,.24,.09,doll);cylinder(.22,.22,.03,weatheredIron,0,.34,.09,doll);cylinder(.09,.14,.11,weatheredIron,0,.40,.09,doll);
for(const side of [-1,1])ball(.014,iron,side*.046,.255,.209,doll);
const instruments=openBin('测量工具箱',-1.68,2.11,.09,1.57,.60,.90,darkOak);
const ruler=box(.10,.83,.024,lightOak,-.59,.49,-.16,instruments);ruler.rotation.z=.08;
for(let n=0;n<15;n++)box(n%5===0?.065:.035,.007,.003,iron,-.02,-.34+n*.05,.014,ruler);
const notebook=fitting('田野笔记本',.33,.33,-.24,instruments);
notebook.rotation.z=-.10;
box(.49,.57,.08,paperStock,0,0,0,notebook);
for(const z of [-.05,.05])box(.51,.59,.018,rubber,0,0,z,notebook);
box(.26,.085,.012,paperStock,0,.13,.066,notebook);
const archive=openBin('文献纸收纳箱',1.12,2.11,.09,2.2,.62,1.0,oak);
for(let i=0;i<13;i++){
 const w=.55+(i%4)*.10,h=.55+(i%5)*.085;
 const page=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:paperTexture(i),side:THREE.DoubleSide,roughness:.94}));
 page.position.set(((i%3)-1)*.62,h/2+.06,-.39+i*.062);
 page.rotation.set(-.11+(i%3)*.045,0,Math.sin(i)*.075);archive.add(page);page.name="田野文献 "+(i+1);
}
hoop(instruments,-.35,.60,.05,.145,.022,brass);
const glass=ball(.14,new THREE.MeshPhysicalMaterial({color:'#c6e9e7',transparent:true,opacity:.34,roughness:.08}),-.35,.60,.05,instruments);glass.scale.z=.15;
rod(instruments,-.35,.47,-.26,.20,.05,.032,handle);
rod(instruments,.02,.12,.02,.63,.08,.015,steel);
const dial=cylinder(.116,.116,.035,paperStock,.02,.65,.09,instruments);dial.rotation.x=Math.PI/2;
rod(instruments,.02,.65,.08,.70,.115,.009,iron);
box(.31,.29,.17,yellowPaint,.38,.33,.08,instruments);hoop(instruments,.38,.34,.18,.084,.011,iron);
box(.27,.045,.025,brass,.23,.23,.19,instruments);
for(const z of [-.80,.80])box(5.65,.13,.12,oak,0,5.00-z*.14,z,stall);
for(let x=-2.6;x<2.7;x+=1.04){
 const rafter=box(.09,.09,2.0,oak,x,5.08,0,stall);rafter.rotation.x=.14;
}
const sheet=new THREE.PlaneGeometry(5.87,2.18,60,22);
sheet.rotateX(-Math.PI/2);
const vertices=sheet.attributes.position;
for(let i=0;i<vertices.count;i++){
 const x=vertices.getX(i),z=vertices.getZ(i);
 vertices.setY(i,5.17-.14*z-.038*Math.abs(Math.sin((x+2.6)*Math.PI/1.04))+.012*Math.sin(x*24+z*5)-.15*Math.max(0,(Math.abs(z)-.91)/.18));
}
sheet.computeVertexNormals();
stall.add(new THREE.Mesh(sheet,new THREE.MeshPhysicalMaterial({color:'#e2eeec',transparent:true,opacity:.36,roughness:.20,clearcoat:1,side:THREE.DoubleSide,depthWrite:false})));
// Muted ground variation catches long shadows without a toy display pedestal.
// Seamless wind ripples and individual grains, sampled in ground-space UVs.
const sandTexture=canvasTex(512,512,(ctx,w,h)=>{
 const pixels=ctx.createImageData(w,h);
 let grainSeed=1879;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  grainSeed=(Math.imul(grainSeed,1664525)+1013904223)>>>0;
  const u=x/w*Math.PI*2,v=y/h*Math.PI*2;
  const phase=11*v+3*u+1.4*Math.sin(u)+.6*Math.sin(2*u-v);
  const ripple=Math.sin(phase)+.29*Math.sin(2*phase+.65);
  const tone=5*ripple+3*Math.sin(u+v)+(grainSeed/4294967296-.5)*24;
  const i=(y*w+x)*4;
  pixels.data.set([210+tone,181+tone,145+tone,255],i);
 }
 ctx.putImageData(pixels,0,0);
});
sandTexture.wrapS=sandTexture.wrapT=THREE.RepeatWrapping;
sandTexture.repeat.set(68,68);
sandTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
floor.material.map=sandTexture;floor.material.bumpMap=sandTexture;
floor.material.bumpScale=.045;floor.material.needsUpdate=true;
// Claude: the composer used a non-multisampled target, so the canvas antialias flag had no effect.
const composerTarget=new THREE.WebGLRenderTarget(innerWidth*renderer.getPixelRatio(),innerHeight*renderer.getPixelRatio(),{type:THREE.HalfFloatType,samples:innerWidth<760?2:4});
const composer=new EffectComposer(renderer,composerTarget);composer.addPass(new RenderPass(scene,camera));const ao=new SSAOPass(scene,camera,innerWidth,innerHeight);ao.kernelRadius=7;ao.minDistance=.003;ao.maxDistance=.10;const baseVisibility=ao.overrideVisibility.bind(ao);ao.overrideVisibility=()=>{baseVisibility();scene.traverse(o=>{if(o.isMesh&&(o.material.alphaTest>0||o.material.transparent))o.visible=false})};composer.addPass(ao);
let postProcessingAvailable=true;
renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{
 console.error('Shader link failed',gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment));
 postProcessingAvailable=false;
};
function renderGardenFrame(){
 if(postProcessingAvailable){
  composer.render();
 }
 if(!postProcessingAvailable){
  renderer.setRenderTarget(null);
  renderer.render(scene,camera);
 }
}
// Claude: photographic finishing, tuned to keep the warm dusk mood: a soft warm halation around the brightest
// highlights, a gentle vignette, then fine grain after tone mapping to break up banding in the sky gradient.
const gradePass=new ShaderPass({uniforms:{tDiffuse:{value:null},uTexel:{value:new THREE.Vector2(1/innerWidth,1/innerHeight)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 uTexel;varying vec2 vUv;
 vec3 bright(vec2 uv){vec3 c=texture2D(tDiffuse,uv).rgb;float l=dot(c,vec3(.2126,.7152,.0722));return c*smoothstep(.85,2.2,l);}
 void main(){vec4 base=texture2D(tDiffuse,vUv);vec3 glow=vec3(0.);
  for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 o=vec2(cos(a),sin(a));glow+=bright(vUv+o*uTexel*7.)+bright(vUv+o*uTexel*18.)*.6;}
  glow/=12.8;vec3 col=base.rgb+glow*vec3(1.,.72,.48)*.55;
  float v=smoothstep(1.15,.35,length((vUv-.5)*vec2(1.15,1.)));col*=mix(.82,1.,v);
  gl_FragColor=vec4(col,base.a);}`});
composer.addPass(gradePass);
composer.addPass(new OutputPass());
const grainPass=new ShaderPass({uniforms:{tDiffuse:{value:null},uTime:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float uTime;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uTime)*43758.5453);}
 void main(){vec4 c=texture2D(tDiffuse,vUv);c.rgb+=(h(gl_FragCoord.xy)-.5)*.022;gl_FragColor=c;}`});
composer.addPass(grainPass);
const zoneTargets=window.libraryRegions.map(r=>{const m=new THREE.Mesh(new THREE.BoxGeometry(r.editorial?2.9:r.supplement?5:r.id==='posthumanism'||r.id==='multispecies'?3.8:4.85,r.supplement?2.8:3.25,3.7),new THREE.MeshBasicMaterial());m.position.set(r.x,r.supplement?1.4:4.9,r.supplement?.55:0);m.updateMatrixWorld();m.userData.regionId=r.id;return m;});
const gateTargets=[];
const people=['林禾','许青','沈岚','江苇','周棠','陈榆','苏桐','黎川'];
const surnames=['陆','陈','宋','叶','张','于','齐','唐','杨','田','王','罗','梁'];
scene.updateMatrixWorld(true);
function gateEntry(key,name,parts,topic){
 const category=spatialRegions.get(key)||{area:'gate',bounds:new THREE.Box3(),entries:[]};
 const index=category.entries.length;
 const person=surnames[index%surnames.length]+people[Object.keys(gateCatalog).indexOf(key)].slice(1);
 const profiles = {measure: window.knowingResearchers, prune: window.caringResearchers, graft: window.participatingResearchers, play: window.playResearchers, gateTools: window.gateResearchers, seed: window.speculatingResearchers};
 const researcher = profiles[key]?.find(profile => profile.tool === name);
 const data={type:'gateItem',region:key,title:name,topic,person,height:.4,researcher};
 for(const part of parts){if(!part)continue;register(part,data);category.bounds.expandByObject(part);}
 category.entries.push(data);spatialRegions.set(key,category);
}
const gateNoteButton = '<button type="button" class="paper" data-category-note>Read the category editor’s note</button>';
const formatProfile = html => window.formatResearcherProfile ? window.formatResearcherProfile(html) : html;
function bindGateNote(key, back) {
 const trigger = content.querySelector('[data-category-note]');
 trigger.onclick = () => {
  show('<div class="tag">' + gateCatalog[key][0] + '</div>' +
   '<button type="button" class="paper" data-note-back>← Back</button>' + window.toolRackEditorNote);
  content.querySelector('[data-note-back]').onclick = back;
  modal.scrollTop = 0;
 };
}
function showGateCategory(key){
 if (key === 'archive') {
  show(window.toolRackFurtherReading.replace('</h2>', '</h2>' + gateNoteButton));
  bindGateNote(key, () => showGateCategory(key));
  modal.scrollTop = 0;
  return;
 }
 const category=spatialRegions.get(key);
 show('<div class="tag">HOW TO DESIGN</div><h2>'+gateCatalog[key][0]+'</h2><p>'+gateCatalog[key][1]+'</p>'+gateNoteButton+'<div class="catalog">'+category.entries.map((e,i)=>'<button class="paper" data-entry="'+i+'">'+(e.researcher?.name??e.title)+'</button>').join('')+'</div>');
 bindGateNote(key, () => showGateCategory(key));
 content.querySelectorAll('[data-entry]').forEach(b=>b.onclick=()=>showGateItem(category.entries[+b.dataset.entry]));
 modal.scrollTop=0;
}
function showGateItem(item){
 if (item.region === 'archive') {
  showGateCategory(item.region);
  return;
 }
 if(!window.canOpenRegion(item.region))return;
 if(item.researcher){
 const p=item.researcher;
 show('<div class="tag">'+gateCatalog[item.region][0]+'</div><h2>'+ (p?p.name:'Researcher to be added')+'</h2>'+(p&&window.researcherTagsHTML?window.researcherTagsHTML(p.name):'')+'<button class="paper" data-category-note>Read the category editor’s note</button><div class="research-profile">'+(p?formatProfile(p.html):'<p>This researcher’s introduction is not available yet.</p>')+'</div>');
 bindGateNote(item.region, () => showGateItem(item));
 if(window.bindResearcherTags)window.bindResearcherTags(content);
 modal.scrollTop=0;return;
 }
 const [, ,first,second,third]=gateCatalog[item.region];
 show('<div class="tag">人物知识脉络 · 虚构示例</div><h2>'+item.person+' · '+item.title+'</h2><p>'+item.topic+'</p><div class="reader"><p>'+first+' → '+second+' → '+third+'</p></div>');
}
const topics={
 '小剪刀':'记录细嫩叶柄在不同剪口下的变化。','绿篱剪':'把树篱外形、双臂用力与长刃修整联系起来。','修枝剪':'对照木质枝条的芽点位置与伤口恢复。','疏果剪':'从果簇间距追踪光照与果实大小。','钳子':'记录绑线松紧与支撑稳定性的关系。',
 '镀锌浇水壶':'比较莲蓬头孔径和幼苗表土的冲刷程度。','黄漆长嘴壶':'沿壶嘴的落点记录根际湿润范围。','麻绳边铁桶':'从提握与容量观察取水路线中的体力分配。',
 '尖头铁锹':'从入土角度认识紧实土层。','方头铁锹':'比较铲面宽度与每次移动的土量。','大剪刀':'从长柄的力臂研究高处修枝姿势。','耙子':'由齿距研究碎土与表土平整。','手锯':'沿锯痕观察木纹方向。','锄头':'从浅层松土记录草根分布。'
};
for(const child of stall.children){
 if(child.name.startsWith('种子包'))gateEntry('seed',child.name,[child],['从种皮形态辨认品种。','比较播种深度对出苗的影响。','记录不同播期的萌发时间。'][Number(child.name.slice(-1))-1]);
 if(hangingTools.some(([name])=>name===child.name))gateEntry('prune',child.name,[child],topics[child.name]);
}
for(const child of archive.children.filter(c=>c.name.startsWith('田野文献')))gateEntry('archive',child.name,[child],'把第 '+child.name.split(' ')[1]+' 号样地的手写观察与历次田野笔记交叉索引。');
gateEntry('measure','测量工具箱',instruments.children.slice(0,5),'');
const instrumentParts=instruments.children.slice(5);
for(const [name,parts,topic] of [
 ['量尺',instrumentParts.slice(0,1),'用刻度重复记录幼苗株高。'],['田野笔记本',[notebook],'把日期、天气与观察草图并排记录。'],
 ['放大镜',instrumentParts.slice(2,5),'放大叶脉并绘制分枝图。'],['土壤温度计',instrumentParts.slice(5,8),'比较不同深度土层的昼夜温差。'],['卷尺',instrumentParts.slice(8),'把样方边长换算成可比较的观察面积。']
])gateEntry('measure',name,parts,topic);
for(const vessel of waterVessels)gateEntry('graft',vessel.name,[vessel],'');
gateEntry('play','风车',[wind],'记录起转时的风向，并将叶轮转速画成风的日记。');
gateEntry('play','稻草人',[doll],'观察旧衣轮廓、站姿与鸟类活动的关系。');
for(const part of leafPivot.children)if(topics[part.name])gateEntry('gateTools',part.name,[part],topics[part.name]);
for(const [key,category] of spatialRegions){
 if(category.area!=='gate')continue;
 const size=category.bounds.getSize(new THREE.Vector3());
 category.center=category.bounds.getCenter(new THREE.Vector3());
 const distance=Math.max(5.2,size.y*1.7,size.z*1.5/camera.aspect);
 category.offset=new THREE.Vector3(distance,distance*.20,.55);category.limit=distance*1.45;
 // Separate bounds for distant objects in the entertainment category.
 const boxes=key==='play'?[new THREE.Box3().setFromObject(wind),new THREE.Box3().setFromObject(doll)]:[category.bounds];
 for(const bounds of boxes){const extent=bounds.getSize(new THREE.Vector3()).addScalar(.18);
 const hit=new THREE.Mesh(new THREE.BoxGeometry(extent.x,extent.y,extent.z));hit.position.copy(bounds.getCenter(new THREE.Vector3()));hit.updateMatrixWorld();hit.userData.regionId=key;gateTargets.push(hit);}
 const button=document.createElement('button');button.className='region-label gate-label';button.dataset.gate=key;button.textContent=gateCatalog[key][0];labelLayer.appendChild(button);
 const point=category.center.clone();point.y=category.bounds.max.y+.12;
 if(key==='play'){doll.getWorldPosition(point);point.x+=.65;point.y=.24;}
 regionLabels.push({button,point});button.onclick=()=>{
 if(!window.ensureRegion(key))return;
 showGateCategory(key);
 };
}
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(9,9),action=document.querySelector('#object-action');let lastPick=0,hovered=null,dragging=false,down=null,parallax=new THREE.Vector2(),parallaxGoal=new THREE.Vector2();
function itemRegion(obj){const d=obj?.userData.item;if(d?.region)return d.region;if(d?.type==='editorial')return 'editorial';if(d?.type==='book')return window.libraryBooks[d.index].region;if(d?.type==='paper')return window.libraryPapers[d.index].region;return null;}
function pick(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);if(transition)return {object:null,regionId:null};const hits=raycaster.intersectObjects(scene.children,true);const hit=hits[0];const obj=hit?.object.userData.instanceOwners?.[hit.instanceId]||hit?.object.userData.root;if(obj&&(spatialRegions.get(itemRegion(obj))?.area||'desk')===area)return {object:obj.userData.item.type==='bedSoil'?null:obj,regionId:itemRegion(obj)};
 const targets=area==='gate'?gateTargets:area==='desk'?zoneTargets:[];
 const zones=raycaster.intersectObjects(targets,false);if(zones.length)return {object:null,regionId:zones[0].object.userData.regionId};return {object:null,regionId:null};}
function setHover(obj){const region=itemRegion(obj);if(region&&!window.canOpenRegion(region))obj=null;if(obj&&obj!==hovered)sfx.tick();hovered=obj;action.hidden=!obj;renderer.domElement.style.cursor=obj?'pointer':dragging?'grabbing':'grab';if(obj){const item=obj.userData.item;action.classList.toggle('plant-title',item.type==='plant');action.textContent=item.type==='crateLabel'?'Open '+item.title:(region==='supplement1'||region==='supplement2')?'Open reading guide':item.type==='gateItem'?'Open '+(item.researcher?.name || 'Further Reading'):item.type==='editorial'?'Open About':item.type==='book'?'Open · '+item.title:item.type==='bedSign'?'Explore '+item.title:item.type==='plant'?readingTitle(item):item.type==='gardenFeature'?'Open reading':'Open · 论文纸本';action.setAttribute('aria-label',action.textContent)}}
renderer.domElement.addEventListener('pointermove',e=>{parallaxGoal.set((e.clientX/innerWidth-.5)*.36,(e.clientY/innerHeight-.5)*.18);if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5){if(transition){transition=null;activeRegion=null;}}if(!dragging&&!modal.open&&performance.now()-lastPick>45){lastPick=performance.now();const selection=pick(e);setHover(selection.object);if(selection.regionId&&!window.canOpenRegion(selection.regionId))renderer.domElement.style.cursor='zoom-in';}});
renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};dragging=true;});
renderer.domElement.addEventListener('pointerup',e=>{dragging=false;if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5){const {object,regionId}=pick(e);if(regionId&&!window.canOpenRegion(regionId)){setHover(null);window.focusRegion(regionId);}else if(object){setHover(object);openObject(object);}}down=null;});
renderer.domElement.addEventListener('pointerleave',()=>{parallaxGoal.set(0,0);if(!action.matches(':hover'))setTimeout(()=>{if(!action.matches(':hover'))setHover(null)},140)});
// Claude: a small material-appropriate accent for each kind of thing you open (the dialog adds a page turn).
function soundFor(item){if(item.type==='gateItem')sfx.clink();else if(item.type==='plant')sfx.rustle();else if(item.type==='gardenFeature')(/Butterfly|Bird|Stream|Water/i.test(item.title)?sfx.chime():sfx.rustle());else if(item.type==='bedSign'||item.type==='crateLabel')sfx.knock();}
function openObject(obj){if(!obj)return;const region=itemRegion(obj);if(region&&!window.ensureRegion(region)){setHover(null);return;}const item=obj.userData.item;soundFor(item);if(item.type==='crateLabel')window.openRegion(region);else if(item.type==='gateItem')showGateItem(item);else if(item.type==='editorial')window.openEditorial();else if(item.type==='book')window.openBook(item.index);else if(item.type==='bedSign')bedPeople(item.bed);else if(item.type==='plant'||item.type==='gardenFeature')bedPaper(item);else if(item.type==='paper')window.openPaper(item.index);setHover(null)}action.onclick=()=>openObject(hovered);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);ao.setSize(innerWidth,innerHeight);gradePass.uniforms.uTexel.value.set(1/innerWidth,1/innerHeight)});
// Claude (perf): automatic quality steps if the frame rate stays low.
const perf={frames:0,time:0,level:0,warm:0};let idleFor=0,skipToggle=false;
for(const ev of ['pointermove','pointerdown','wheel','keydown'])addEventListener(ev,()=>{idleFor=0},{passive:true});
function lowerQuality(){perf.level++;
 if(perf.level===1)ao.enabled=false;
 else if(perf.level===2){renderer.setPixelRatio(1.25);composer.setPixelRatio(1.25);composer.setSize(innerWidth,innerHeight);}
 else if(perf.level===3){gradePass.enabled=false;renderer.setPixelRatio(1);composer.setPixelRatio(1);composer.setSize(innerWidth,innerHeight);}
 renderer.shadowMap.needsUpdate=true;}
const clock=new THREE.Clock();let previousOffset=new THREE.Vector3();function animate(){requestAnimationFrame(animate);const rawDt=clock.getDelta();
 // Claude (perf): nothing moves behind an open reading dialog, so stop drawing the 3D scene.
 if(modal.open&&!transition)return;
 idleFor+=rawDt;if(transition||dragging||hovered)idleFor=0;
 if(idleFor>2.5&&(skipToggle=!skipToggle))return;
 perf.warm+=rawDt;if(perf.warm>3.5&&idleFor<2.5&&perf.level<3&&!document.hidden){perf.frames++;perf.time+=rawDt;if(perf.time>2){if(perf.frames/perf.time<50)lowerQuality();perf.frames=0;perf.time=0;}}
 let dt=Math.min(rawDt,.05);const breeze=clock.elapsedTime;
 caterpillarGroups.forEach((larva,i)=>{larva.position.z=-.55+i*.24+.12*Math.sin(breeze*.33+i);larva.scale.z=1+.035*Math.sin(breeze*2+i);});
 critters(breeze);camera.position.sub(previousOffset);if(transition){
  // Claude: eased, time-based flight that always completes (the old distance test could never be met when
  // OrbitControls clamped the camera, leaving the hint on "Moving closer…" and all clicks ignored).
  if(!transition.from){const travel=camera.position.distanceTo(transition.pos)+controls.target.distanceTo(transition.look);transition.from=camera.position.clone();transition.fromLook=controls.target.clone();transition.t=0;transition.start=performance.now();transition.duration=reduceMotion?.01:THREE.MathUtils.clamp(.75+travel*.035,.8,1.7);}
  transition.t=Math.min(1,(performance.now()-transition.start)/1000/transition.duration);const k=transition.t<.5?4*transition.t**3:1-(-2*transition.t+2)**3/2;
  camera.position.lerpVectors(transition.from,transition.pos,k);controls.target.lerpVectors(transition.fromLook,transition.look,k);
  if(transition.t>=1){activeRegion=transition.regionId||null;document.body.dataset.focusedRegion=activeRegion||"";transition=null;controls.update();}
 }controls.update();if(activeRegion&&!window.canOpenRegion(activeRegion)){activeRegion=null;document.body.dataset.focusedRegion="";setHover(null);}updateHint();
 foliageUniforms.uTime.value=breeze;foliageUniforms.uSunDir.value.subVectors(sun.position,sun.target.position).normalize().transformDirection(camera.matrixWorldInverse);grainPass.uniforms.uTime.value=breeze%10;parallax.lerp(parallaxGoal,.035);previousOffset.set(parallax.x,parallax.y,0);if(!dragging)camera.position.add(previousOffset);else previousOffset.set(0,0,0);camera.lookAt(controls.target);for(let b of books){const dest=b.userData.baseY+(hovered===b?.2:0);b.position.y=THREE.MathUtils.lerp(b.position.y,dest,.12)}if(hovered&&!modal.open){let point=hovered.userData.item.type==='gardenFeature'?spatialRegions.get(itemRegion(hovered)).center.clone():hovered.getWorldPosition(new THREE.Vector3());if(hovered.userData.item.flat){point.z-=hovered.userData.item.height*.5;point.y+=.2;}else point.y+=hovered.userData.item.type==='book'?hovered.userData.item.height*.38:hovered.userData.item.height;point.project(camera);const inset=hovered.userData.item.type==='plant'?action.offsetWidth/2+8:120;action.style.left=Math.max(inset,Math.min(innerWidth-inset,(point.x*.5+.5)*innerWidth))+'px';action.style.top=Math.max(100,Math.min(innerHeight-90,(-point.y*.5+.5)*innerHeight))+'px'}if(hovered&&itemRegion(hovered)&&!window.canOpenRegion(itemRegion(hovered)))setHover(null);updateLabels();renderGardenFrame()}
// Claude: keep the loading card up until textures and the HDR are ready, with real progress, then fade it.
{const loading=document.querySelector('#loading'),bar=loading.querySelector('b');let done=false;
 const finish=()=>{renderer.shadowMap.needsUpdate=true;setTimeout(()=>renderer.shadowMap.needsUpdate=true,600);if(done)return;done=true;if(pct)pct.textContent='100%';if(status)status.textContent='Welcome';loading.classList.add('is-done');setTimeout(()=>loading.remove(),900);};
 const pct=loading.querySelector('.loading-pct'),status=loading.querySelector('.loading-status');
 THREE.DefaultLoadingManager.onProgress=(url,loaded,total)=>{const f=loaded/total;if(bar)bar.style.transform='scaleX('+f+')';if(pct)pct.textContent=Math.round(f*100)+'%';if(status)status.textContent=f<.45?'Entering the garden…':f<.9?'Setting out the books…':'Almost there…';};
 THREE.DefaultLoadingManager.onLoad=finish;setTimeout(finish,9000);}

// Claude: interface sounds for the reading dialog and every button, plus the sound on/off toggle.
{let lastPage=0;const pageTurn=()=>{const t=performance.now();if(t-lastPage>250){lastPage=t;sfx.page();}};
 new MutationObserver(()=>{if(modal.open)pageTurn();}).observe(modal,{attributes:true,attributeFilter:['open']});
 new MutationObserver(()=>{if(modal.open)pageTurn();}).observe(content,{childList:true});
 modal.addEventListener('close',()=>sfx.pageClose());
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.id==='sound'||b.closest('#content'))return;sfx.tap();},true);
 const soundBtn=document.querySelector('#sound');
 if(soundBtn){soundBtn.onclick=()=>{sfx.toggle();sfx.tap();};
  sfx.onChange(on=>{soundBtn.classList.toggle('is-on',on);soundBtn.setAttribute('aria-pressed',String(on));soundBtn.setAttribute('aria-label',on?'Sound on — click to mute':'Sound off — click to turn on');soundBtn.title=on?'Sound on':'Sound off';});}}
animate();