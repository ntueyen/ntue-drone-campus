import * as THREE from './assets/three.module.js';
import {defaultAxes, readPad, combineInputs} from './controls.mjs';

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a8d4e0');
scene.fog = new THREE.Fog('#c7dfe0', 210, 440);
const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('scene').appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 700);
scene.add(new THREE.HemisphereLight(0xe2f4fa, 0x7b8b68, 2.1));
const sun = new THREE.DirectionalLight(0xfff3d7, 2.2); sun.position.set(-70, 140, 80); scene.add(sun);
const material = (c, more={}) => new THREE.MeshStandardMaterial({color:c, roughness:.82, ...more});
const grass = material('#83a86c'), concrete = material('#c8c6af'), brick = material('#ab6e55'), windowMat = material('#507783'), roofMat=material('#dbd6c0');
function box(x,y,z,w,h,d,mat,group=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);group.add(o);return o;}
function plane(x,z,w,d,mat,y=.05){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);return m;}
plane(0,0,620,620,grass,-.1);
plane(0,45,380,360,material('#b6ba99'),-.04);
// The north-south athletics field and its running lanes are one lightweight canvas texture.
const trackCanvas=document.createElement('canvas');trackCanvas.width=1024;trackCanvas.height=1536;const tc=trackCanvas.getContext('2d');
const fieldTexture=new THREE.CanvasTexture(trackCanvas);fieldTexture.colorSpace=THREE.SRGBColorSpace;
function drawTrack(grassImage){
  tc.fillStyle='#9ba980';tc.fillRect(0,0,1024,1536);
  tc.fillStyle='#b7513d';tc.beginPath();tc.roundRect(67,45,890,1446,445);tc.fill();
  // Subtle granules approximate the texture of the red running surface.
  let seed=518;for(let i=0;i<24000;i++){seed=(seed*1664525+1013904223)>>>0;let x=seed%1024;seed=(seed*1664525+1013904223)>>>0;let y=seed%1536;tc.fillStyle=i%2?'#f8c3a510':'#4527190b';tc.fillRect(x,y,2,2)}
  tc.save();tc.beginPath();tc.roundRect(190,168,644,1200,322);tc.clip();const grassPattern=grassImage?tc.createPattern(grassImage,'repeat'):null;if(grassPattern&&typeof grassPattern.setTransform==='function')grassPattern.setTransform(new DOMMatrix().scale(.35));tc.fillStyle=grassPattern||'#82a45c';tc.fillRect(190,168,644,1200);tc.restore();
  // The real field has a green throwing/jumping area rather than soccer markings.
  tc.fillStyle='#4b937b';tc.beginPath();tc.moveTo(212,780);tc.lineTo(520,780);tc.lineTo(625,1110);tc.lineTo(265,1110);tc.closePath();tc.fill();
  tc.fillStyle='#bbc5ba';for(const [x,y] of [[455,310],[610,1180]]){tc.beginPath();tc.arc(x,y,19,0,Math.PI*2);tc.fill()}
  tc.strokeStyle='rgba(255,249,237,.92)';tc.lineWidth=4;
  for(let i=0;i<6;i++){let v=78+i*21;tc.beginPath();tc.roundRect(v,v-33,1024-v*2,1536-(v-33)*2,(1024-v*2)/2);tc.stroke()}
  tc.lineWidth=4;for(let i=0;i<6;i++){let x=83+i*21;tc.beginPath();tc.moveTo(x,620+i*14);tc.lineTo(x+20,620+i*14);tc.stroke()}
  fieldTexture.needsUpdate=true;
}
drawTrack();const fieldGrass=new Image();fieldGrass.onload=()=>drawTrack(fieldGrass);fieldGrass.src='./assets/grass.jpg';
plane(-8,0,84,132,new THREE.MeshBasicMaterial({map:fieldTexture}),.02);
// Basketball and volleyball courts: approximate proportions, based on the
// blue courts, green aprons and white equipment in the field panoramas.
const courtsCanvas=document.createElement('canvas');courtsCanvas.width=768;courtsCanvas.height=1280;const cc=courtsCanvas.getContext('2d');
cc.fillStyle='#9cc6a2';cc.fillRect(0,0,768,1280);cc.fillStyle='#64b5d2';cc.fillRect(32,25,704,592);cc.fillStyle='#61aecb';cc.fillRect(32,663,704,592);
cc.strokeStyle='#f8f7ea';cc.lineWidth=5;cc.strokeRect(76,62,616,518);cc.beginPath();cc.moveTo(76,321);cc.lineTo(692,321);cc.arc(384,321,57,0,Math.PI*2);cc.stroke();
for(const y of [62,580]){cc.strokeRect(265,y===62?y:y-120,238,120);cc.beginPath();cc.arc(384,y===62?y+120:y-120,65,0,Math.PI);cc.stroke()}
cc.fillStyle='#d88974';cc.beginPath();cc.arc(384,321,52,0,Math.PI*2);cc.fill();
cc.strokeRect(108,724,552,470);cc.beginPath();cc.moveTo(108,959);cc.lineTo(660,959);cc.moveTo(108,860);cc.lineTo(660,860);cc.moveTo(108,1058);cc.lineTo(660,1058);cc.stroke();
const courtsTex=new THREE.CanvasTexture(courtsCanvas);courtsTex.colorSpace=THREE.SRGBColorSpace;plane(-67,3,27,46,new THREE.MeshBasicMaterial({map:courtsTex}),.05);
const rail=material('#66807c'),courtWhite=material('#e8ece4'),courtBlue=material('#355d9c'),courtRed=material('#d0523f');
for(let z=-20;z<=26;z+=5){for(let x of [-81,-53])box(x,1.7,z,.14,3.4,.14,rail)}for(let x of [-81,-53])box(x,3.2,3,.14,.14,46,rail);
for(let z of [-16,3,22]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.18,.27,15,8),material('#717d7d'));pole.position.set(-83,7.5,z);scene.add(pole);box(-83,15.2,z,2.8,.5,1.4,material('#e1ded4'))}
// Uprights, white backboards and red hoops remain distinct geometry.
for(const z of [-18,2]){box(-67,2.3,z,.45,4.6,.45,courtBlue);box(-67,4.6,z+(z<0?1:-1),.18,.18,2,courtWhite);box(-67,5.2,z+(z<0?2:-2),3.3,2,.18,courtWhite);box(-67,5.25,z+(z<0?2.12:-2.12),1.15,.75,.05,courtRed);const hoop=new THREE.Mesh(new THREE.TorusGeometry(.48,.05,6,20),courtRed);hoop.rotation.x=Math.PI/2;hoop.position.set(-67,4.45,z+(z<0?2.8:-2.8));scene.add(hoop)}
// Volleyball posts, net and upper tape.
for(const x of [-79,-55])box(x,2.1,14.5,.18,4.2,.18,courtBlue);
const netMat=new THREE.MeshBasicMaterial({color:'#e7eee5',transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});box(-67,2.45,14.5,24,2.3,.08,netMat);box(-67,3.65,14.5,24,.12,.12,courtWhite);
for(let x=-78;x<=-56;x+=2)box(x,2.45,14.5,.05,2.3,.1,courtWhite);
const obstacles=[], labels=[];
function label(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#193e40';g.beginPath();g.roundRect(0,0,512,128,18);g.fill();g.fillStyle='#fff';g.font='bold 60px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,67);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:true}));s.position.set(x,y,z);s.scale.set(20,5,1);scene.add(s);labels.push(s)}
function building(name,x,z,w,d,h,base=brick){
  box(x,h/2,z,w,h,d,base);box(x,h+.6,z,w+1.5,1.2,d+1.5,roofMat);
  let floors=Math.max(2,Math.floor(h/4));
  for(let j=0;j<floors;j++){let yy=2+j*(h-3)/floors;for(let xx=-w/2+3;xx<w/2-1;xx+=5){box(x+xx,yy,z+d/2+.06,3,2,.1,windowMat);box(x+xx,yy,z-d/2-.06,3,2,.1,windowMat)}}
  obstacles.push({x,z,w,d,h});label(name,x,h+5,z);}
// Relative placement follows the campus guide; dimensions and facade are illustrative.
// West-facing field frontage: Creative Hall's cream vertical fins and
// the adjacent historic auditorium's low, pitched roof and brick arcade.
const cream=material('#ddd9c8'),darkGlass=material('#566f73'),darkBrick=material('#9b5e4b');
box(70,9,-12,29,18,28,cream);box(70,2,-12,29.2,4,28.2,darkBrick);
box(55.35,10,-12,.2,13,24,material('#657b7b'));
for(let z=-23;z<=-1;z+=2.4)box(55.05,12,z,.55,11,.45,cream);
for(let z=-23;z<=-1;z+=5.5)box(55,5.5,z,.8,7,.8,cream);
box(55,9,-12,1,1,26,cream);box(70,18.3,-12,30,.7,29,cream);
box(84,9,2.7,4,17,2,material('#a7c3bd'));for(let y=2;y<18;y+=2)box(84,y,1.6,4,.12,.15,cream);
// Track-side two-storey frontage and railings on the creative hall.
const creativeGlass=material('#536c6e'),creativeShadow=material('#596461');
box(54.88,5.2,-12,.12,7,23,creativeShadow);box(54.75,11.8,-12,.14,8,23,creativeGlass);
for(let z=-23;z<=-1;z+=3.1){box(54.55,11.8,z,.45,8.2,.45,cream);box(54.48,5.1,z,.45,7.2,.4,cream)}
for(const y of [2.2,6.6,8.5,16.3])box(54.42,y,-12,.3,.32,24,cream);
for(let z=-23;z<=-1;z+=1.5)box(53.98,5,z,.08,1.7,.08,material('#c9d0c7'));box(53.98,5.85,-12,.1,.12,24,material('#c9d0c7'));
box(54.25,.55,-12,2,.8,27,material('#b7b5a9'));
obstacles.push({x:70,z:-12,w:29,d:28,h:19});label('創意館',70,23,-12);
const hallX=69,hallZ=32,hallW=24,hallD=36;
box(hallX,3.9,hallZ,hallW,7.8,hallD,material('#a55d4e'));
box(hallX,1,hallZ,hallW+.3,2,hallD+.3,material('#96948b'));
for(const side of [-1,1]){const roof=box(hallX+side*6,10,hallZ,13.8,.7,hallD+2,material('#646865'));roof.rotation.z=side*-.38}
for(let z=hallZ-14;z<=hallZ+14;z+=5.6){
 const faceX=hallX-hallW/2-.14, archWidth=1.9;
 box(faceX,2.35,z,.12,3.5,archWidth*2,material('#3d5653'));
 const cap=new THREE.Mesh(new THREE.CircleGeometry(archWidth,20,0,Math.PI),new THREE.MeshBasicMaterial({color:'#3d5653'}));cap.rotation.y=-Math.PI/2;cap.position.set(faceX-.05,4.1,z);scene.add(cap);
 const rimArch=new THREE.Mesh(new THREE.RingGeometry(archWidth,archWidth+.22,24,1,0,Math.PI),new THREE.MeshBasicMaterial({color:'#c6bdad',side:THREE.DoubleSide}));rimArch.rotation.y=-Math.PI/2;rimArch.position.set(faceX-.08,4.1,z);scene.add(rimArch);
 box(faceX-.08,2.35,z-archWidth,.2,3.5,.22,cream);box(faceX-.08,2.35,z+archWidth,.2,3.5,.22,cream);
}
for(let z=hallZ-17;z<=hallZ+17;z+=2.5){for(const side of [-1,1]){const seam=box(hallX+side*6,10.37,z,13.7,.045,.07,material('#777a72'));seam.rotation.z=side*-.38}}
box(hallX,11.35,hallZ,.35,.45,hallD+2,material('#777a72'));box(hallX-hallW/2-.45,.25,hallZ,3,.5,hallD+2,material('#b6b3a7'));
for(let z=hallZ-14;z<=hallZ+14;z+=5.6){box(hallX-hallW/2-.35,1.4,z-2.15,.5,2.8,.4,material('#c1b7a6'));box(hallX-hallW/2-.35,1.4,z+2.15,.5,2.8,.4,material('#c1b7a6'))}
obstacles.push({x:hallX,z:hallZ,w:hallW,d:hallD,h:13});label('大禮堂',hallX,17,hallZ);
// Gym: dimensional brick upper storey, glazed lower bays, concrete columns,
// recessed porch and steps follow the user's track-side 360 panorama.
const texLoader=new THREE.TextureLoader();
const gymX=-93,gymZ=-42, gymFace=gymX+19.5;
const gymBrickTex=texLoader.load('./assets/brick.jpg');gymBrickTex.colorSpace=THREE.SRGBColorSpace;gymBrickTex.wrapS=gymBrickTex.wrapT=THREE.RepeatWrapping;gymBrickTex.repeat.set(3,2);
const gymBrick=new THREE.MeshStandardMaterial({map:gymBrickTex,color:'#cba18c',roughness:.92}),gymStone=material('#b7b9b0'),gymExteriorWindow=material('#637b7b'),gymDark=material('#425b5d');
box(gymX,11.5,gymZ,39,23,53,gymBrick);box(gymX,23.4,gymZ,40,.8,54,material('#b8b9b2'));
// Concrete lower facade with glazed bays and thin window frames.
box(gymFace+.04,8.2,gymZ,.22,14,50,gymStone);
for(let z=-65;z<=-19;z+=5.75){box(gymFace+.2,4.2,z,.16,6.2,4.35,gymExteriorWindow);box(gymFace+.2,10.1,z,.16,3.5,4.35,gymExteriorWindow);box(gymFace+.36,7.4,z,.25,14.8,.65,gymStone);for(let dz=-1.5;dz<=1.5;dz+=1.5)box(gymFace+.3,5,z+dz,.08,9,.1,gymStone);box(gymFace+.32,5.6,z,.1,.14,4.4,gymStone)}
for(const y of [1,7.5,12,15.2])box(gymFace+.38,y,gymZ,.32,.45,51,gymStone);
for(let z=-66;z<=-18;z+=3.2){box(gymFace+.14,19.4,z,.16,2.3,2.25,gymDark);box(gymFace+.25,19.4,z,.15,2.45,.13,gymStone);box(gymFace+.25,18.1,z,.18,.16,2.5,gymStone)}
// Entrance porch projects from the wall; collision volume remains the building's original footprint.
box(gymFace+2.8,10,-42,6,1,16,gymStone);for(const z of [-49,-35])box(gymFace+5.2,5,z,1,10,1,gymStone);
box(gymFace+.5,4,-42,.25,7,7,gymDark);for(const z of [-44,-42,-40])box(gymFace+.7,4,z,.2,7,.16,gymStone);
for(let i=0;i<4;i++)box(gymFace+4-i*.9,.18+i*.32,-42,1.05,.35,18+i*2,gymStone);
for(const side of [-1,1])for(let x=gymX-15;x<gymX+16;x+=5){for(const y of [5,10,19])box(x,y,gymZ+side*26.6,3,2,.16,gymExteriorWindow)}
obstacles.push({x:gymX,z:gymZ,w:39,d:53,h:23});label('體育館',gymX,28,gymZ);
building('明德樓',-19,-104,70,20,22,material('#c18b73'));
// The sports centre is a long red-brick hall with horizontal sunshade slats.
const poolX=79,poolZ=-74;
box(poolX,8,poolZ,30,16,58,material('#a7553d'));box(poolX,16.4,poolZ,31,.8,59,material('#726f61'));
const poolDark=material('#394d4b'),poolGlass=material('#67827d'),poolConcrete=material('#b8b9a9');
box(poolX-15.12,8,poolZ,.12,14.7,57,poolDark);
for(let z=poolZ-26;z<=poolZ+26;z+=5.8){box(poolX-15.3,3.9,z,.15,5.3,4.6,poolGlass);box(poolX-15.52,3.9,z,.14,5.4,.14,poolConcrete);box(poolX-15.5,4,z,.15,.13,4.6,poolConcrete)}
box(poolX-15.75,.8,poolZ,1,1.6,58,poolConcrete);for(let z=poolZ-26;z<=poolZ+26;z+=2){const hedge=new THREE.Mesh(new THREE.SphereGeometry(1.1,8,6),material('#82a24a'));hedge.scale.set(.8,.65,1.25);hedge.position.set(poolX-16.2,1.8,z);scene.add(hedge)}
// Side and rear faces keep the same brick columns, lower glazing and upper louvres.
for(const side of [-1,1]){const x=poolX+side*15.1;for(let z=poolZ-27;z<=poolZ+27;z+=6){box(x,8,z,.6,16,.9,material('#a6583d'))}for(let y=7.5;y<15.2;y+=.65)box(x,y,poolZ,.25,.16,58,material('#7d4b34'))}
box(poolX-19,5,poolZ-21,8,.8,14,material('#9d9d96'));for(const z of [poolZ-26,poolZ-16])box(poolX-22,2.5,z,.65,5,.65,poolConcrete);box(poolX-22.5,2.5,poolZ-26,.8,5,2,material('#9d9d96'));
obstacles.push({x:poolX,z:poolZ,w:30,d:58,h:17});label('泳健館',poolX,23,poolZ);

// Track-facing facades are approximate 3D structures, informed by the supplied
// field panoramas and the campus tour. The spacing is adapted for flight.
plane(0,80,355,16,material('#a7aaa2'),-.005);
const campusBrick=texLoader.load('./assets/brick.jpg');campusBrick.colorSpace=THREE.SRGBColorSpace;campusBrick.wrapS=campusBrick.wrapT=THREE.RepeatWrapping;campusBrick.repeat.set(5,3);
const facadeBrick=new THREE.MeshStandardMaterial({map:campusBrick,color:'#e7c7ba',roughness:.9}),facadeStone=material('#c7c5b9'),facadeWindow=material('#4c696e'),facadeFrame=material('#d3cabe'),facadeDoor=material('#334f50');
const brickVariant=color=>new THREE.MeshStandardMaterial({map:campusBrick,color,roughness:.9});
function frontage(name,x,z,w,d,h,floors,body=facadeBrick){
 box(x,h/2,z,w,h,d,body);box(x,h+.3,z,w+1,.6,d+1,facadeStone);
 const front=z-d/2-.12,cell=(w-4)/Math.floor((w-4)/5);
 for(let floor=1;floor<floors;floor++){
  let y=3+floor*(h-4)/floors;box(x,y-1.15,front,w,.32,.35,facadeFrame);
  for(let wx=x-w/2+2+cell/2;wx<x+w/2-2;wx+=cell){
   box(wx,y,front-.13,cell*.8,1.65,.18,facadeWindow);
   box(wx,y,front-.24,.14,1.65,.1,facadeFrame);
  }
  for(const side of [-1,1])for(let wz=z-d/2+3;wz<z+d/2-2;wz+=5)box(x+side*(w/2+.12),y,wz,.2,1.65,3.8,facadeWindow);
 }
 obstacles.push({x,z,w,d,h});label(name,x,h+5,z);return front;
}
function archedOpening(x,z,base,width,height,trim=facadeStone){
 const r=width/2,mid=base+height-r;
 box(x,base+(height-r)/2,z,width,height-r,.2,facadeDoor);
 const cap=new THREE.Mesh(new THREE.CircleGeometry(r,24,0,Math.PI),new THREE.MeshBasicMaterial({color:'#334f50'}));cap.position.set(x,mid,z-.12);cap.rotation.y=Math.PI;scene.add(cap);
 const arch=new THREE.Mesh(new THREE.RingGeometry(r,r+.25,24,1,0,Math.PI),new THREE.MeshBasicMaterial({color:trim.color,side:THREE.DoubleSide}));arch.position.set(x,mid,z-.15);arch.rotation.y=Math.PI;scene.add(arch);
 box(x-r-.12,base+(height-r)/2,z-.15,.24,height-r,.22,trim);box(x+r+.12,base+(height-r)/2,z-.15,.24,height-r,.22,trim);
}
let scienceFront=frontage('科學館',-75,165,37,24,23,5,brickVariant('#e7aa97'));
box(-75,4,scienceFront-.15,19,8,.35,material('#b96150'));
for(const x of [-80,-75,-70])archedOpening(x,scienceFront-.45,0,x===-75?4.2:3.2,6,facadeStone);
box(-75,8.4,scienceFront-.4,20,.55,.8,facadeStone);
let audioFront=frontage('視聽館',-62,107,36,25,20,4,brickVariant('#efc2b2'));
box(-62,3,audioFront-.25,14,6,.35,facadeStone);box(-62,2.7,audioFront-.5,8,5,.18,facadeDoor);
for(const x of [-67,-62,-57])box(x,3,audioFront-.65,.35,6,.4,facadeFrame);
let libFront=frontage('圖書館',-17,108,41,25,28,6,brickVariant('#e5b5a6'));
box(-17,9.2,libFront-.55,24,.65,1,facadeStone);
let duxingFront=frontage('篤行樓',65,160,42,27,30,6,brickVariant('#edc0b2'));
let adminFront=frontage('行政大樓',-17,165,40,25,30,6,brickVariant('#daa99d'));
box(-17,4.5,adminFront-.3,25,9,.65,facadeStone);archedOpening(-17,adminFront-.7,0,15,7,facadeFrame);
box(-17,9.2,adminFront-.55,26,.6,1,facadeStone);

// Student Center: approximate red-brick wings, cream horizontal bands,
// paired entrance columns and a glazed tower, based on the public tour.
const studentX=-150,studentZ=55,studentW=30,studentD=25,studentH=25;
const studentBrick=material('#ac6457'),lightConcrete=material('#d7d1c0'),studentGlass=material('#8caeb6',{roughness:.42});
box(studentX,studentH/2,studentZ,studentW,studentH,studentD,studentBrick);
box(studentX,studentH+.35,studentZ,studentW+1,.7,studentD+1,lightConcrete);
for(let floor=1;floor<=5;floor++){const y=2.6+floor*3.8;box(studentX,y,studentZ-studentD/2-.15,studentW,.65,.5,lightConcrete);
  for(let x=studentX-11;x<=studentX+10;x+=5)box(x,y+1.45,studentZ-studentD/2-.2,3.8,1.55,.2,material('#60787b'));
  box(studentX+studentW/2+.15,y,studentZ,.5,.65,studentD,lightConcrete);
  for(let z=studentZ-9;z<=studentZ+9;z+=6)box(studentX+studentW/2+.2,y+1.45,z,.2,1.55,4.2,studentGlass)}
box(studentX,6,studentZ-studentD/2-.45,14,10,.3,material('#6e7070'));
box(studentX,10.2,studentZ-studentD/2-2,18,1.2,5,lightConcrete);
for(const x of [studentX-7,studentX+7]){const column=new THREE.Mesh(new THREE.CylinderGeometry(.7,.8,10,12),lightConcrete);column.position.set(x,5,studentZ-studentD/2-3);scene.add(column)}
box(studentX+13,13,studentZ-studentD/2-.7,5,25,2,studentGlass);
for(let y=3;y<25;y+=3)box(studentX+13,y,studentZ-studentD/2-1.8,5,.18,.2,lightConcrete);
obstacles.push({x:studentX,z:studentZ,w:studentW,d:studentD,h:studentH});label('學生活動中心',studentX,30,studentZ);
const trunkMat=material('#78654c'),leafMats=[material('#568354'),material('#668f5b'),material('#4f7950')];
function tree(x,z,s=1){const tr=new THREE.Mesh(new THREE.CylinderGeometry(.35,.6,6*s,7),trunkMat);tr.position.set(x,3*s,z);scene.add(tr);for(const [dx,dy,dz,r,i] of [[0,7,0,3,0],[-1.7,6.2,.3,2.1,1],[1.7,6.5,.2,2.2,2],[.2,8.2,-.5,2.2,1]]){const cr=new THREE.Mesh(new THREE.SphereGeometry(r*s,9,7),leafMats[i]);cr.position.set(x+dx*s,dy*s,z+dz*s);scene.add(cr)}}
for(const [x,z] of [[-58,-75],[-59,-50],[-60,-22],[-60,50],[49,45],[49,22],[49,-6],[48,-32],[-85,69],[-45,78],[8,79],[32,81],[-110,10]])tree(x,z,.8+Math.random()*.3);
// Landing marker, intentionally on the accessible side of the building.
const target={x:48,z:-72,r:12};const ring=new THREE.Mesh(new THREE.RingGeometry(6.8,7.3,64),new THREE.MeshBasicMaterial({color:'#f7d782',side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(target.x,.15,target.z);scene.add(ring);
const beacon=new THREE.Mesh(new THREE.TorusGeometry(2.7,.12,8,36),new THREE.MeshBasicMaterial({color:'#ffe69a'}));beacon.position.set(target.x,8,target.z);scene.add(beacon);label('泳健館入口',target.x,13,target.z);
const gymTarget={x:-64,z:-42,r:10};const gymRing=new THREE.Mesh(new THREE.RingGeometry(5.5,6,64),new THREE.MeshBasicMaterial({color:'#f7d782',side:THREE.DoubleSide}));gymRing.rotation.x=-Math.PI/2;gymRing.position.set(gymTarget.x,.16,gymTarget.z);scene.add(gymRing);
const gymBeacon=new THREE.Mesh(new THREE.TorusGeometry(2.7,.12,8,36),new THREE.MeshBasicMaterial({color:'#ffe69a'}));gymBeacon.position.set(gymTarget.x,8,gymTarget.z);scene.add(gymBeacon);label('體育館入口',gymTarget.x,13,gymTarget.z);
const studentTarget={x:studentX+23,z:studentZ,r:9};const studentRing=new THREE.Mesh(new THREE.RingGeometry(5.5,6,64),new THREE.MeshBasicMaterial({color:'#f7d782',side:THREE.DoubleSide}));studentRing.rotation.x=-Math.PI/2;studentRing.position.set(studentTarget.x,.16,studentTarget.z);scene.add(studentRing);
const studentBeacon=new THREE.Mesh(new THREE.TorusGeometry(2.7,.12,8,36),new THREE.MeshBasicMaterial({color:'#ffe69a'}));studentBeacon.position.set(studentTarget.x,8,studentTarget.z);scene.add(studentBeacon);label('學生活動中心入口',studentTarget.x,13,studentTarget.z);
// Main entrance and additional landmarks. Coordinates here are in the pre-rotation map.
// The gate is a fly-through structure inspired by the entrance panorama.
const roadMat=material('#999d96'), gateBrick=brickVariant('#dcab9c'), gateStone=material('#aaa9a1');
plane(-17,205,34,110,roadMat,.01);
for(const x of [-205,205])plane(x,0,18,475,roadMat,.012);
for(const z of [-135,235])plane(0,z,420,18,roadMat,.012);
const gateZ=220, gateX=-17;
for(const x of [gateX-18,gateX+18]){box(x,6,gateZ,7,12,6,gateStone);box(x,10.5,gateZ,10,3,7,gateStone);obstacles.push({x,z:gateZ,w:7,d:6,h:12})}
box(gateX,16,gateZ,49,8,6,gateBrick);box(gateX,20.2,gateZ,51,1,7,gateStone);
for(const x of [gateX-26,gateX+26])box(x,8,gateZ,6,16,6,gateBrick);
const arch=new THREE.Mesh(new THREE.RingGeometry(13,14.1,40,1,0,Math.PI),new THREE.MeshBasicMaterial({color:'#b7b8b0',side:THREE.DoubleSide}));arch.position.set(gateX,9,gateZ+3.1);scene.add(arch);
const gateSign=document.createElement('canvas');gateSign.width=1024;gateSign.height=128;const gs=gateSign.getContext('2d');gs.fillStyle='#754e44';gs.fillRect(0,0,1024,128);gs.textAlign='center';gs.fillStyle='#f6df9d';gs.font='bold 60px sans-serif';gs.fillText('國立臺北教育大學',512,65);gs.font='24px sans-serif';gs.fillText('National Taipei University of Education',512,105);
const gateSignTex=new THREE.CanvasTexture(gateSign);gateSignTex.colorSpace=THREE.SRGBColorSpace;
const gateSignMesh=new THREE.Mesh(new THREE.PlaneGeometry(38,4.8),new THREE.MeshBasicMaterial({map:gateSignTex,side:THREE.DoubleSide}));gateSignMesh.position.set(gateX,16.2,gateZ+3.1);scene.add(gateSignMesh);label('校門',gateX,25,gateZ);
// Approximate additional campus landmarks, following the official campus guide.
building('北師美術館',100,218,50,24,19,brickVariant('#e1b6aa'));
building('芳蘭樓',-120,211,38,24,23,brickVariant('#e6b6a5'));
building('至善樓',-133,165,38,25,24,brickVariant('#d8a699'));
building('文薈樓',-176,165,34,25,22,brickVariant('#d9ab98'));
building('第一宿舍',-175,100,25,30,22,brickVariant('#d8b3a0'));
building('第二宿舍',-176,18,25,29,22,brickVariant('#d4aa96'));
building('藝術館',-178,-36,27,28,22,brickVariant('#d4ac9e'));
// Bell tower modelled from the supplied panorama: brick piers on stone bases,
// a pale semicircular arch, projecting cornice, an open belfry and gabled roof.
// The collision box remains conservative: the arch is a visual landmark.
const bellX=-76,bellZ=215,bellRoof=material('#565f5c'),bellStone=material('#b2b5af');
const bellLightStone=material('#d2d0c4'),bellShadow=material('#46534e'),bellBronze=material('#7b6b46',{metalness:.45,roughness:.55});
box(bellX,.2,bellZ,9,.4,7,bellStone);
for(const dx of [-3.25,3.25]){
 box(bellX+dx,3.65,bellZ,1.8,7.3,5.4,gateBrick);
 box(bellX+dx,1.05,bellZ,1.95,2.1,5.7,bellStone);
 for(const y of [.5,1,1.5])box(bellX+dx,y,bellZ-2.87,1.97,.07,.08,bellLightStone);
}
// Deep arch frames on both sides, with stone voussoir joints around the curve.
for(const side of [-1,1]){
 const faceZ=bellZ+side*2.78;
 const opening=new THREE.Mesh(new THREE.RingGeometry(2.35,3.05,40,1,0,Math.PI),new THREE.MeshStandardMaterial({color:'#d1cec2',roughness:.9,side:THREE.DoubleSide}));
 opening.position.set(bellX,4.1,faceZ);scene.add(opening);
 for(const dx of [-2.7,2.7])box(bellX+dx,2.1,faceZ,.7,4.2,.2,bellLightStone);
 for(let a=0;a<=Math.PI;a+=Math.PI/12){const seam=box(bellX+2.7*Math.cos(a),4.1+2.7*Math.sin(a),faceZ+side*.13,.65,.06,.08,bellStone);seam.rotation.z=a}
}
box(bellX,7.35,bellZ,8.2,.45,6,bellStone);box(bellX,7.7,bellZ,8.8,.26,6.5,bellLightStone);
// Recessed, open upper bell chamber with brick posts and a bronze bell.
for(const dx of [-2.8,2.8])for(const dz of [-2,2])box(bellX+dx,9.4,bellZ+dz,.9,3.3,.9,gateBrick);
box(bellX,8.25,bellZ,6.7,.22,4.7,bellShadow);
box(bellX,11.15,bellZ,7.4,.5,5.3,bellStone);
const bellBody=new THREE.Mesh(new THREE.CylinderGeometry(.48,.9,1.45,20,1),bellBronze);bellBody.position.set(bellX,9.6,bellZ);scene.add(bellBody);
const bellLip=new THREE.Mesh(new THREE.TorusGeometry(.88,.1,8,24),bellBronze);bellLip.rotation.x=Math.PI/2;bellLip.position.set(bellX,8.9,bellZ);scene.add(bellLip);
const bellClapper=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),bellShadow);bellClapper.position.set(bellX,8.7,bellZ);scene.add(bellClapper);
box(bellX,10.55,bellZ,2.3,.25,.3,bellShadow);box(bellX,10.2,bellZ,.16,.7,.16,bellShadow);
// Triangular brick gables and overhanging grey pitched roof.
const gableShape=new THREE.Shape();gableShape.moveTo(-4,0);gableShape.lineTo(0,1.65);gableShape.lineTo(4,0);gableShape.closePath();
for(const side of [-1,1]){const gable=new THREE.Mesh(new THREE.ShapeGeometry(gableShape),new THREE.MeshStandardMaterial({color:'#a95f4a',side:THREE.DoubleSide,roughness:.9}));gable.position.set(bellX,11.4,bellZ+side*2.55);scene.add(gable);
 const plaque=new THREE.Mesh(new THREE.CircleGeometry(.5,20),new THREE.MeshStandardMaterial({color:'#ded9ca',side:THREE.DoubleSide}));plaque.position.set(bellX,12.15,bellZ+side*2.58);scene.add(plaque)}
for(const side of [-1,1]){const roof=box(bellX+side*2.05,12.45,bellZ,4.55,.28,6.2,bellRoof);roof.rotation.z=-side*.39;const edge=box(bellX+side*2.05,12.47,bellZ-3.1,4.55,.14,.16,bellLightStone);edge.rotation.z=-side*.39}
for(let step=0;step<4;step++)box(bellX,.12+step*.18,bellZ-4.5+step*.45,9-step*.45,.2,1.2,bellStone);
label('鐘樓',bellX,16,bellZ);obstacles.push({x:bellX,z:bellZ,w:8.8,d:6.5,h:13.5});
plane(-52,207,32,27,material('#c4b6a2'),.025);label('阿波羅廣場',-52,6,207);
// Sakura Plaza parking between Duxing Building and the auditorium.
plane(65,101,43,72,material('#858b85'),.035);
const parkingLine=material('#eeeeDF'), carPaints=[material('#d9dbd5'),material('#758990'),material('#a6a8a5'),material('#4e6870')],carGlass=material('#62777a'),tire=material('#303a3b');
for(const side of [-1,1])for(let z=72;z<=128;z+=8){
 const x=65+side*16,cz=z+3;box(x,.12,z,8,.08,.15,parkingLine);
 box(x,.82,cz,5,1.2,3.2,carPaints[(Math.round(z/8)+(side+1))%4]);box(x,1.58,cz,2.9,.75,2.85,carGlass);
 for(const dx of [-1.6,1.6])for(const dz of [-1.65,1.65]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.35,12),tire);wheel.rotation.x=Math.PI/2;wheel.position.set(x+dx,.55,cz+dz);scene.add(wheel)}
 box(x+2.48,.9,cz,.05,.3,2.3,material('#f1e6c2'));box(x-2.48,.9,cz,.05,.3,2.3,material('#c66f5a'));
 obstacles.push({x,z:cz,w:5,d:3.3,h:2.2});
}
for(let z=70;z<=132;z+=9)box(65,.13,z,.16,.1,4,material('#e9e9d9'));
for(const [x,z] of [[45,67],[85,67],[45,135],[85,135]]){tree(x,z,.7);for(const [dx,dy,dz] of [[0,7,0],[-1,6,1],[1,6,-1]]){const flower=new THREE.Mesh(new THREE.SphereGeometry(1.3,8,6),material('#e5b9bc'));flower.position.set(x+dx,dy,z+dz);scene.add(flower)}}
label('櫻花廣場停車場',65,7,101);
// Exterior details are deliberately light: repeated trim uses instancing to
// retain tablet performance. Positions are approximate rather than surveyed.
const detailStone=material('#c9c7bb'), detailGlass=material('#526e73'), detailDark=material('#344c50');
const detailMetal=material('#a2aaa4'),detailBrick=brickVariant('#d5a091'),detailWhite=material('#e2dfd1');
const detailBatches=new Map();
function detailBox(x,y,z,w,h,d,mat){if(!detailBatches.has(mat))detailBatches.set(mat,[]);detailBatches.get(mat).push([x,y,z,w,h,d])}
function detailFlush(){const geometry=new THREE.BoxGeometry(1,1,1),matrix=new THREE.Object3D();for(const [mat,items] of detailBatches){const mesh=new THREE.InstancedMesh(geometry,mat,items.length);items.forEach(([x,y,z,w,h,d],i)=>{matrix.position.set(x,y,z);matrix.scale.set(w,h,d);matrix.updateMatrix();mesh.setMatrixAt(i,matrix.matrix)});mesh.instanceMatrix.needsUpdate=true;scene.add(mesh)}}
// End walls of the campus blocks gain window reveals, mullions and cornices.
// Unlike the original boxes, the ends remain legible during a circuit flight.
function endWallDetails(x,z,w,d,h,floors){
 for(const side of [-1,1]){
  const wall=x+side*(w/2+.17);
  detailBox(wall,h+.1,z,.38,.5,d+1,detailStone);
  for(let f=0;f<floors;f++){
   const y=3.3+f*(h-5)/floors;
   detailBox(wall,y-1.3,z,.32,.18,d-.7,detailStone);
   for(let dz=-d/2+3;dz<d/2-1;dz+=5){
    detailBox(wall+side*.1,y,z+dz,.18,2.05,3.5,detailGlass);
    detailBox(wall+side*.21,y,z+dz,.13,2.1,.13,detailMetal);
    detailBox(wall+side*.21,y-1.03,z+dz,.13,.13,3.7,detailMetal);
   }
  }
 }
}
for(const b of [[-75,165,37,24,23,5],[-62,107,36,25,20,4],[-17,108,41,25,28,6],[65,160,42,27,30,6],[-17,165,40,25,30,6],[-150,55,30,25,25,5],[100,218,50,24,19,4],[-120,211,38,24,23,5],[-133,165,38,25,24,5],[-176,165,34,25,22,5],[-175,100,25,30,22,5],[-176,18,25,29,22,5],[-19,-104,70,20,22,5]])endWallDetails(...b);
// The four previous full-building photographs are no longer used as facade
// textures. Their shapes are interpreted as geometry from the reference photos.
// Library: shallow bowed red-brick upper frontage and horizontal recessed glass.
detailBox(-17,18.3,libFront-.4,40,19,.5,detailBrick);
for(let k=-4;k<=4;k++){
 const x=-17+k*4.25, bow=1.8*(1-(k/4.6)**2),z=libFront-.75-bow;
 detailBox(x,18.5,z,4.45,18.8,.4,detailBrick);
 for(const y of [11.5,15,18.5,22,25.5]){
  detailBox(x,y,z-.25,4.1,1.35,.18,detailDark);
  detailBox(x,y,z-.36,4.0,1.12,.14,detailGlass);
  detailBox(x,y,z-.46,.12,1.15,.1,detailMetal);
  detailBox(x,y+1,z-.48,4.2,.2,.35,detailStone);
 }
}
// Pale entrance arch is represented as a deep, legible portal with columns.
detailBox(-17,4.2,libFront-.6,23,8.4,.55,detailStone);
detailBox(-17,3.25,libFront-1.02,16,5.7,.22,detailDark);
for(const x of [-23,-20,-17,-14,-11])detailBox(x,3.3,libFront-1.18,.14,5.6,.18,detailMetal);
detailBox(-17,6.4,libFront-1.1,17.3,.35,.45,detailWhite);
// Duxing: broad brick courses and uninterrupted windows, plus the framed
// double-height grey entry seen in the supplied panorama.
detailBox(65,19.3,duxingFront-.4,41,21,.45,detailBrick);
for(const y of [11,15,19,23,27]){
 detailBox(65,y,duxingFront-.7,37,1.6,.18,detailGlass);
 for(let x=47;x<=83;x+=3)detailBox(x,y,duxingFront-.84,.14,1.65,.12,detailMetal);
 detailBox(65,y+1.1,duxingFront-.85,38,.25,.3,detailBrick);
}
detailBox(65,4.7,duxingFront-.65,15.5,9.4,.55,detailStone);
detailBox(65,4,duxingFront-1,12,7.5,.25,detailDark);
for(const x of [61,65,69])detailBox(x,3.6,duxingFront-1.2,.13,6.8,.15,detailMetal);
// Audio building: alternating brick balcony bands and open, shaded corridors.
detailBox(-62,10,audioFront-.35,35,20,.42,detailBrick);
for(const y of [6,10.2,14.4,18.2]){
 detailBox(-62,y,audioFront-.62,33,2.2,.15,detailDark);
 detailBox(-62,y+.95,audioFront-.75,33,.22,.28,detailWhite);
 detailBox(-62,y-1,audioFront-.75,33,.45,.35,detailBrick);
 for(const x of [-76,-69,-62,-55,-48])detailBox(x,y,audioFront-.85,.32,2.3,.32,detailStone);
}
detailBox(-62,2.5,audioFront-.7,10,4.8,.2,detailGlass);
// Art building: red brick wings and a projecting segmented glass curtain wall.
const artModelFace=-164.3;
detailBox(artModelFace+.05,15,-36,.35,13.8,26,detailBrick);
for(let k=-5;k<=5;k++){
 const z=-36+k*2, bow=1.35*(1-(k/5.5)**2), x=artModelFace+.35+bow;
 detailBox(x,15,z,.22,12,1.94,detailGlass);
 detailBox(x+.18,15,z-.98,.17,12,.12,detailMetal);
 for(const y of [9.1,11.4,13.7,16,18.3,20.7])detailBox(x+.18,y,z,.16,.13,2,detailMetal);
}
detailBox(artModelFace+.25,4,-36,.28,7.6,20,detailDark);
// Art building has its own curtain-wall treatment above.
// Library: the geometry gains a shallow porch,
// stair treads, handrails and stepped parapet that provide depth from an angle.
for(let i=0;i<4;i++)detailBox(-17,.15+i*.2,libFront-3.1+i*.48,23-i*.6,.22,1.1,detailStone);
for(const x of [-28,-6]){detailBox(x,2.6,libFront-2.1,.24,5.2,.24,detailStone);detailBox(x,5.3,libFront-1.6,.28,.28,3.2,detailStone)}
detailBox(-17,9.4,libFront-1.6,23,.45,2.2,detailStone);
for(const x of [-26,-8]){detailBox(x,1.1,libFront-3.6,.1,2.1,.1,detailMetal);detailBox(x,2.1,libFront-2.4,.1,.1,2.5,detailMetal)}
// Long bands, glass mullions and framed elevated entry evoke the photographed
// Duxing front and its raised entrance.
for(let i=0;i<4;i++)detailBox(65,.15+i*.18,duxingFront-2.8+i*.42,17-i*.5,.2,1.1,detailStone);
for(const x of [57.8,72.2])detailBox(x,4.5,duxingFront-1.3,.7,9,1.2,detailStone);
detailBox(65,9,duxingFront-1.2,15.3,.55,1.4,detailStone);
// Science and administration: entrances, glazing divisions and canopies.
for(const [x,z,width] of [[-75,scienceFront,19],[-17,adminFront,25]]){
 for(let i=0;i<3;i++)detailBox(x,.12+i*.2,z-2.4+i*.45,width-i*.5,.23,1.1,detailStone);
 for(const dx of [-width*.43,width*.43])detailBox(x+dx,3.8,z-1.5,.65,7.6,.65,detailStone);
 detailBox(x,7.8,z-1.1,width,.6,2.6,detailStone);
}
// Audio building: recessed dark bands and light balcony edges based on the
// provided courtyard photograph.
for(let f=1;f<=3;f++){const y=f*4.6;detailBox(-62,y,audioFront-1.12,34,.28,.35,detailWhite)}
for(const x of [-78,-70,-54,-46])detailBox(x,10,audioFront-1.15,.35,18,.35,detailBrick);
// Activity centre has a visible side entrance at its marker, so add a canopy,
// paired columns, doors and steps on that side as well as the existing frontage.
detailBox(studentX+16.1,7,studentZ,3,.65,14,detailStone);
for(const z of [studentZ-6,studentZ+6])detailBox(studentX+17.2,3.5,z,.65,7,.65,detailStone);
detailBox(studentX+15.25,3.4,studentZ,.2,6.5,9,detailDark);
for(let z=studentZ-4;z<=studentZ+4;z+=2)detailBox(studentX+15.45,3.4,z,.14,6.5,.14,detailMetal);
for(let i=0;i<3;i++)detailBox(studentX+17.5-i*.4,.12+i*.2,studentZ,1,.23,14-i*.5,detailStone);
// Distinct entrances and roof bands for perimeter buildings with limited visual
// evidence. These remain illustrative rather than claims of exact construction.
function entryOnFront(x,z,w,d,h){const front=z-d/2;detailBox(x,5.2,front-1,w*.48,.55,2.4,detailStone);detailBox(x,2.6,front-.3,w*.31,5,.2,detailDark);for(const dx of [-w*.2,w*.2])detailBox(x+dx,2.6,front-1.7,.55,5.2,.55,detailStone);for(let i=0;i<3;i++)detailBox(x,.12+i*.2,front-2.7+i*.4,w*.52-i*.5,.22,1,detailStone);detailBox(x,h-.7,z,w+1,.3,d+1,detailStone)}
for(const b of [[100,218,50,24,19],[-120,211,38,24,23],[-133,165,38,25,24],[-176,165,34,25,22],[-175,100,25,30,22],[-176,18,25,29,22]])entryOnFront(...b);
// Art building: curved glass canopy, round entrance columns and
// broad stairs, interpreted from the panorama.
const artFace=-164.3;
detailBox(artFace+1.5,8,-36,3,.65,20,detailStone);
for(const z of [-43,-36,-29]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.52,.62,7.7,12),detailStone);c.position.set(artFace+2.3,3.85,z);scene.add(c)}
for(let i=0;i<4;i++)detailBox(artFace+3.2-i*.45,.14+i*.2,-36,1.1,.22,22-i*.7,detailStone);
for(let z=-47;z<=-25;z+=2.2)detailBox(artFace+.18,15,z,.24,10,.12,detailMetal);
for(const y of [10.5,13,15.5,18,20.5])detailBox(artFace+.2,y,-36,.25,.12,23,detailMetal);
detailFlush();
// Entrance markers use the same visual language and proximity interaction as existing halls.
function entranceMarker(name, point){const ring=new THREE.Mesh(new THREE.RingGeometry(5.5,6,48),new THREE.MeshBasicMaterial({color:'#f7d782',side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(point.x,.16,point.z);scene.add(ring);const beacon=new THREE.Mesh(new THREE.TorusGeometry(2.7,.12,8,36),new THREE.MeshBasicMaterial({color:'#ffe69a'}));beacon.position.set(point.x,8,point.z);scene.add(beacon);label(name+'入口',point.x,13,point.z)}
const libraryTarget={x:-17,z:80,r:10},scienceTarget={x:-75,z:140,r:10};
entranceMarker('圖書館',libraryTarget);entranceMarker('科學館',scienceTarget);
const audioTarget={x:-62,z:80,r:9},duxingTarget={x:65,z:136,r:8},artTarget={x:-154,z:-36,r:9},zhishanTarget={x:-133,z:140,r:9};
for(const [name,point] of [['視聽館',audioTarget],['篤行樓',duxingTarget],['藝術館',artTarget],['至善樓',zhishanTarget]])entranceMarker(name,point);
// The university map puts north at the bottom. Rotate the outdoor model as a
// unit so that north is up on our map and headings follow compass convention.
const campusRoot=new THREE.Group();for(const object of [...scene.children])campusRoot.add(object);scene.add(campusRoot);campusRoot.rotation.y=Math.PI;
for(const b of obstacles){b.x=-b.x;b.z=-b.z}for(const point of [target,gymTarget,studentTarget,libraryTarget,scienceTarget,audioTarget,duxingTarget,artTarget,zhishanTarget]){point.x=-point.x;point.z=-point.z}
const drone=new THREE.Group();scene.add(drone);
const bodyMat=material('#e6ede2'), darkMat=material('#223e43'), propMat=material('#273b41');
box(0,0,0,3.3,.8,3.5,bodyMat,drone);box(0,-.15,-1.3,1.2,.55,.7,darkMat,drone);
for(const [x,z] of [[-2,-2],[2,-2],[-2,2],[2,2]]){const arm=box(x/2,0,z/2,.6,.35,3.1,darkMat,drone);arm.rotation.y=Math.atan2(x,z);const motor=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.35,10),darkMat);motor.position.set(x,.3,z);drone.add(motor);const p=box(x,.5,z,2.4,.08,.24,propMat,drone);p.rotation.y=Math.PI/4}
// A simplified enclosed pool hall based on the user's panorama, not a measured model.
const indoor = new THREE.Scene();indoor.background=new THREE.Color('#b7d5dc');
indoor.add(new THREE.HemisphereLight(0xeef8ff,0xa7a9a3,2.3));
const indoorSun=new THREE.DirectionalLight('#fff8e9',1.2);indoorSun.position.set(5,25,8);indoor.add(indoorSun);
const tileCanvas=document.createElement('canvas');tileCanvas.width=512;tileCanvas.height=512;const tiled=tileCanvas.getContext('2d');
tiled.fillStyle='#e6e5da';tiled.fillRect(0,0,512,512);tiled.strokeStyle='#a9aaa1';tiled.lineWidth=1;
for(let i=0;i<=512;i+=32){tiled.beginPath();tiled.moveTo(i,0);tiled.lineTo(i,512);tiled.moveTo(0,i);tiled.lineTo(512,i);tiled.stroke()}
const tileTex=new THREE.CanvasTexture(tileCanvas);tileTex.wrapS=tileTex.wrapT=THREE.RepeatWrapping;tileTex.repeat.set(4,7);tileTex.colorSpace=THREE.SRGBColorSpace;
box(0,-.3,0,50,.5,82,new THREE.MeshStandardMaterial({map:tileTex,roughness:1}),indoor);
const poolCanvas=document.createElement('canvas');poolCanvas.width=768;poolCanvas.height=1536;const pc=poolCanvas.getContext('2d');
const waterGradient=pc.createLinearGradient(0,0,768,0);waterGradient.addColorStop(0,'#62b9d2');waterGradient.addColorStop(.42,'#29bdd8');waterGradient.addColorStop(1,'#55a9c5');pc.fillStyle=waterGradient;pc.fillRect(0,0,768,1536);
pc.strokeStyle='#17588b';pc.lineWidth=17;for(let i=0;i<6;i++){const x=(i+.5)*128;pc.beginPath();pc.moveTo(x,135);pc.lineTo(x,1400);pc.stroke();pc.beginPath();pc.moveTo(x-35,135);pc.lineTo(x+35,135);pc.moveTo(x-35,1400);pc.lineTo(x+35,1400);pc.stroke()}
for(let i=1;i<6;i++){const x=i*128;for(let y=30;y<1510;y+=14){pc.fillStyle=(Math.floor(y/14)%2)?'#e9f0e9':(y<200||y>1330?'#c75045':'#2a5b8c');pc.fillRect(x-3,y,6,10)}}
pc.strokeStyle='#ffffff24';pc.lineWidth=4;for(let y=75;y<1500;y+=82){pc.beginPath();pc.moveTo(12,y);pc.bezierCurveTo(170,y-14,360,y+10,750,y-6);pc.stroke()}
const waterTexture=new THREE.CanvasTexture(poolCanvas);waterTexture.colorSpace=THREE.SRGBColorSpace;const waterPlane=new THREE.Mesh(new THREE.PlaneGeometry(22,52),new THREE.MeshStandardMaterial({map:waterTexture,roughness:.35,metalness:.1}));waterPlane.rotation.x=-Math.PI/2;waterPlane.position.y=.06;indoor.add(waterPlane);
const laneBlue=material('#245983'),frameMat=material('#d8dddc'),glass=material('#cfebf1',{roughness:.3}),darkFrame=material('#4e5e60');
const brickTexture=texLoader.load('./assets/brick.jpg');brickTexture.colorSpace=THREE.SRGBColorSpace;brickTexture.wrapS=brickTexture.wrapT=THREE.RepeatWrapping;brickTexture.repeat.set(3,2);const insideBrick=new THREE.MeshStandardMaterial({map:brickTexture,roughness:.92});
box(-25,9,0,.8,18,82,insideBrick,indoor);box(25,9,0,.8,18,82,insideBrick,indoor);box(0,9,-41,50,18,.8,insideBrick,indoor);box(0,9,41,50,18,.8,insideBrick,indoor);
box(0,18.3,0,50,.6,82,material('#303f4b'),indoor);
for(const side of [-1,1]){for(let z=-34;z<=34;z+=8.5){
  box(side*24.48,4.4,z,.15,6.4,7.4,glass,indoor);box(side*24.48,12.4,z,.15,4.4,7.4,glass,indoor);
  box(side*24.15,9,z-4,.65,18,.75,insideBrick,indoor);
  for(let k=-3;k<=3;k+=2){box(side*24.32,4.4,z+k,.35,6.5,.22,darkFrame,indoor);box(side*24.32,12.4,z+k,.35,4.5,.22,darkFrame,indoor)}
  box(side*24.31,4.5,z,.35,.2,7.8,darkFrame,indoor);box(side*24.31,12.5,z,.35,.2,7.8,darkFrame,indoor);
 }
 // Continuous first-floor gallery and handrails seen in the original photograph.
 box(side*23.7,9.1,0,2,.45,80,material('#727d7d'),indoor);box(side*22.8,10.3,0,.15,.13,80,frameMat,indoor);
 for(let z=-38;z<40;z+=4)box(side*22.8,9.75,z,.15,1.2,.15,frameMat,indoor);
}
for(let z=-35;z<=35;z+=5.5){box(0,17.6,z,48,.4,.45,material('#4d5c64'),indoor);for(let x=-17;x<=17;x+=5.6)box(x,16.8,z,4.6,.34,1.2,material('#f1f0e8'),indoor)}
box(0,8.5,-40.5,39,6,.12,material('#ba6b50'),indoor);box(0,6,-40.3,10,5,.15,glass,indoor);
const rim=material('#e4e1d2');for(const x of [-11.3,11.3])box(x,.12,0,.65,.18,53,rim,indoor);for(const z of [-26.3,26.3])box(0,.12,z,23,.18,.65,rim,indoor);
for(let x=-9.2;x<=9.3;x+=3.7){box(x,.55,27,2,1.1,1.5,frameMat,indoor);box(x,1.15,27,2.1,.16,1.6,laneBlue,indoor)}
for(const x of [-12,12]){for(const z of [-18,18]){box(x,.65,z,.12,1.3,.12,frameMat,indoor);box(x,.65,z+1.3,.12,1.3,.12,frameMat,indoor);box(x,1.28,z+.65,.12,.12,1.4,frameMat,indoor)}}
// Gymnasium: an open flying space inspired by the supplied indoor panorama.
const gymIndoor=new THREE.Scene();gymIndoor.background=new THREE.Color('#bed2d6');
gymIndoor.add(new THREE.HemisphereLight('#f9f6df','#7b7566',2.2));
const gymLight=new THREE.DirectionalLight('#fff1db',1.1);gymLight.position.set(5,28,10);gymIndoor.add(gymLight);
const courtCanvas=document.createElement('canvas');courtCanvas.width=1024;courtCanvas.height=1536;const gc=courtCanvas.getContext('2d');
gc.fillStyle='#c78e58';gc.fillRect(0,0,1024,1536);
for(let x=0;x<1024;x+=15){gc.fillStyle=x%30?'#e5b87e':'#d7a46d';gc.fillRect(x,0,14,1536);gc.fillStyle='#9e704b66';for(let y=(x%4)*25;y<1536;y+=100)gc.fillRect(x,y,14,1)}
gc.strokeStyle='#faf5dd';gc.lineWidth=5;gc.strokeRect(78,135,868,1266);gc.beginPath();gc.moveTo(78,768);gc.lineTo(946,768);gc.arc(512,768,105,0,Math.PI*2);gc.stroke();
gc.strokeStyle='#174f91';gc.lineWidth=5;for(const y of [165,770,1370]){gc.strokeRect(230,y-110,564,220);gc.beginPath();gc.arc(512,y,175,0,Math.PI*2);gc.stroke()}
gc.strokeStyle='#9d493f';gc.beginPath();gc.arc(512,768,150,0,Math.PI*2);gc.stroke();
const courtTex=new THREE.CanvasTexture(courtCanvas);courtTex.colorSpace=THREE.SRGBColorSpace;
box(0,-.3,0,50,.5,82,new THREE.MeshStandardMaterial({map:courtTex,roughness:.67}),gymIndoor);
const gymWall=material('#d9cbb0'),gymSteel=material('#4c4b46'),gymBlue=material('#344d69'),gymWindow=material('#d6e3df',{roughness:.4});
box(-25,9,0,.8,18,82,gymWall,gymIndoor);box(25,9,0,.8,18,82,gymWall,gymIndoor);box(0,9,-41,50,18,.8,gymWall,gymIndoor);box(0,9,41,50,18,.8,gymWall,gymIndoor);
box(0,18.3,0,50,.6,82,gymSteel,gymIndoor);
for(const side of [-1,1]){
 for(let z=-35;z<=35;z+=10){
  box(side*24.45,12.7,z,.18,4.3,7.5,gymWindow,gymIndoor);
  box(side*24.28,9,z-4.5,.65,18,.7,gymWall,gymIndoor);
  for(let k=-2.5;k<=2.5;k+=2.5)box(side*24.25,12.7,z+k,.25,4.3,.16,gymSteel,gymIndoor);
  box(side*24.25,3,z,.25,3.8,6.5,gymBlue,gymIndoor);
 }
 for(let step=0;step<3;step++)box(side*(23-step*.65),7.5+step*.58,0,1.3,.45,76,material('#677078'),gymIndoor);
 box(side*21.4,8.5,0,.12,.13,77,frameMat,gymIndoor);
 for(let z=-37;z<40;z+=4)box(side*21.4,8,z,.12,1.1,.12,frameMat,gymIndoor);
}
for(let z=-36;z<=36;z+=6){box(0,17.5,z,49,.35,.45,gymSteel,gymIndoor);for(let x=-18;x<=18;x+=9)box(x,17.1,z,2.5,.14,1,material('#f5ead0'),gymIndoor)}
for(const z of [-32,32]){box(0,6,z,7,4,.18,material('#e9eddf'),gymIndoor);box(0,4.25,z+(z<0?1:-1),3.5,.15,.3,material('#b85b43'),gymIndoor)}
// Student Center entrance-hall flight area: a conceptual interior using the
// entrance columns, brick bands, glass and stairs visible in the campus tour.
const studentIndoor=new THREE.Scene();studentIndoor.background=new THREE.Color('#dce5df');
studentIndoor.add(new THREE.HemisphereLight('#fff7e6','#aaaba0',2));
const studentSun=new THREE.DirectionalLight('#fff5e1',1.1);studentSun.position.set(-8,22,16);studentIndoor.add(studentSun);
box(0,-.3,0,50,.5,82,new THREE.MeshStandardMaterial({map:tileTex,roughness:1}),studentIndoor);
const lobbyWall=material('#dfd8c7'),lobbyBrick=material('#ab6c60'),lobbyGlass=material('#93b7ba',{roughness:.35}),lobbyDark=material('#657a79');
box(-25,9,0,.8,18,82,lobbyWall,studentIndoor);box(25,9,0,.8,18,82,lobbyWall,studentIndoor);box(0,9,-41,50,18,.8,lobbyWall,studentIndoor);box(0,9,41,50,18,.8,lobbyWall,studentIndoor);
box(0,18.3,0,50,.6,82,material('#ddd6c8'),studentIndoor);
for(const side of [-1,1]){
 box(side*24.5,5,0,.2,5,80,lobbyBrick,studentIndoor);box(side*24.3,9.2,0,1.5,.5,80,lobbyWall,studentIndoor);
 for(let z=-32;z<=32;z+=8){box(side*24.35,13,z,.2,5,6,lobbyGlass,studentIndoor);box(side*23.7,10,z,.2,1.4,.2,lobbyDark,studentIndoor)}
}
for(let z=-34;z<=34;z+=8){box(0,17.5,z,48,.4,.5,lobbyWall,studentIndoor);for(let x=-18;x<=18;x+=9)box(x,17,z,4,.15,1.4,material('#f5f0dc'),studentIndoor)}
const studentPillars=[];
for(const x of [-15,15])for(const z of [-18,0,18]){const pillar=new THREE.Mesh(new THREE.CylinderGeometry(1,1.1,16,16),lobbyWall);pillar.position.set(x,8,z);studentIndoor.add(pillar);studentPillars.push({x,z,r:2.2})}
box(0,5,-40.4,25,8,.3,lobbyGlass,studentIndoor);for(const x of [-12,-6,0,6,12])box(x,5,-40,.3,8,.35,lobbyDark,studentIndoor);
box(0,12,-40,28,2,.4,lobbyBrick,studentIndoor);
// A short staircase and raised gallery remain at the side of the open route.
for(let i=0;i<8;i++)box(-21,.3+i*.36,-27+i*1.7,6,.6,1.7,facadeStone,studentIndoor);
box(-22,3.4,-6,5,.4,34,lobbyWall,studentIndoor);box(-19.5,4.3,-6,.12,.12,34,lobbyDark,studentIndoor);
// Scene-specific bounds keep the drone and follow camera inside the hall.
// Scene-specific bounds keep the drone and follow camera inside the hall.
const indoorStart={x:0,y:4.5,z:23,yaw:0};
const gymStart={x:0,y:5,z:22,yaw:0};
const studentStart={x:0,y:4.5,z:23,yaw:0};
// Library: inspired by the visible first-floor orange columns and book stacks.
// Science hall: an illustrative interior; no interior survey is available.
function makePracticeHall(kind){
 const room=new THREE.Scene();room.background=new THREE.Color('#dce5df');room.add(new THREE.HemisphereLight('#fff8ea','#b6b5aa',2.1));
 const sun=new THREE.DirectionalLight('#fff4df',1);sun.position.set(-8,22,8);room.add(sun);
 const wall=material('#e3dfd3'), floor=material(kind==='library'?'#cbb89b':'#d7d4c8'), glass=material('#8caeaf'), dark=material('#647777');
 box(0,-.3,0,50,.5,82,floor,room);box(-25,9,0,.8,18,82,wall,room);box(25,9,0,.8,18,82,wall,room);box(0,9,-41,50,18,.8,wall,room);box(0,9,41,50,18,.8,wall,room);box(0,18.3,0,50,.6,82,wall,room);
 for(let z=-34;z<=34;z+=8){box(0,17.7,z,48,.2,.3,material('#c5c2b7'),room);for(let x=-18;x<=18;x+=9)box(x,17.4,z,4,.12,1.2,material('#fff9de'),room)}
 for(let z=-32;z<=32;z+=10)for(const side of [-1,1])box(side*24.5,11,z,.15,5,7,glass,room);
 const solid=[];const addSolid=(x,z,w,d,h,mat)=>{box(x,h/2,z,w,h,d,mat,room);solid.push({x,z,w,d,h})};
 if(kind==='library'){
  const orange=material('#e66d1c'),wood=material('#a98d6a'),books=[material('#b95943'),material('#dfbd65'),material('#607e84'),material('#d7d2b7')];
  for(const x of [-11,11])for(const z of [-25,0,25])addSolid(x,z,2.6,2.6,16,orange);
  for(const x of [-19,19])for(const z of [-22,-8,6,20]){addSolid(x,z,3,9,5,wood);for(let y=1;y<5;y+=1.2)for(let k=-3;k<=3;k++)box(x+(x<0?1.55:-1.55),y,z+k,0.12,.8,.65,books[(k+3)%4],room)}
  box(0,4,-40.4,16,7,.2,glass,room);box(0,10,-40.3,22,1,.3,orange,room);
 }else if(kind==='audio'){
  const wood=material('#b99772'),screen=material('#344f55'),seat=material('#487b85');
  // A computer classroom inspired by the F-building tour, with a clear central aisle.
  box(0,9,-40.4,22,9,.3,material('#eaece6'),room);box(0,9,-40.1,14,6,.2,screen,room);
  for(const x of [-16,16])for(const z of [-26,-14,-2,10,22]){addSolid(x,z,8,4,2.8,wood);for(const dx of [-2.5,0,2.5]){box(x+dx,4,z-1,1.8,2,.3,screen,room);box(x+dx,1.8,z+3,1.8,1.8,1.5,seat,room)}}
 }else if(kind==='duxing'){
  const grey=material('#afa99d'),rail=material('#536e70'),red=material('#af6e5f');
  for(const x of [-15,15])for(const z of [-22,0,22])addSolid(x,z,3,3,16,grey);
  for(const side of [-1,1]){box(side*24.4,4,0,.2,5,80,red,room);box(side*20,7,0,9,.5,78,grey,room);box(side*15.5,8,0,.2,1.7,78,rail,room)}
  box(0,6,-40.3,22,10,.2,glass,room);
 }else if(kind==='art'){
  const seat=material('#43838a'),wood=material('#c4aa7e'),panel=material('#7b5b50');
  for(const side of [-1,1])box(side*24.4,5,0,.2,7,80,panel,room);
  for(let z=-20;z<=16;z+=9)for(const x of [-17,-11,11,17]){addSolid(x,z,4,3.5,3.4,seat);box(x,2.6,z-2.2,5,.3,1.1,wood,room)}
  box(0,1,-33,26,2,6,wood,room);box(0,9,-40.3,18,8,.2,material('#e7e9e2'),room);
 }else if(kind==='zhishan'){
  const red=material('#ad6c5e'),stone=material('#c1bbb0');
  for(const side of [-1,1]){box(side*24.4,5,0,.2,7,80,red,room);for(const z of [-25,0,25])addSolid(side*14,z,2.8,2.8,16,stone)}
  box(0,5,-40.4,20,9,.3,glass,room);box(0,10,-40.2,24,.7,.4,red,room);
 }else{
  const brickBand=material('#b76b5b'),table=material('#a99177');
  for(const side of [-1,1]){box(side*24.5,4,0,.2,5,80,brickBand,room);for(let z=-24;z<=24;z+=16)addSolid(side*18,z,3,7,4,table)}
  for(const x of [-10,10])for(const z of [-22,0,22])addSolid(x,z,2,2,16,wall);
  box(0,5,-40.4,18,8,.2,glass,room);for(const x of [-8,0,8])box(x,5,-40.2,.25,8,.2,dark,room);
 }
 return {room,solid};
}
const libraryHall=makePracticeHall('library'),scienceHall=makePracticeHall('science'),audioHall=makePracticeHall('audio'),duxingHall=makePracticeHall('duxing'),artHall=makePracticeHall('art'),zhishanHall=makePracticeHall('zhishan');
const hallStart={x:0,y:4.5,z:23,yaw:0};
const visitPoints=[{world:'indoor',name:'泳健館',target,scene:indoor,start:indoorStart,pano:true},{world:'gym',name:'體育館',target:gymTarget,scene:gymIndoor,start:gymStart,pano:true},{world:'student',name:'學生活動中心',target:studentTarget,scene:studentIndoor,start:studentStart},{world:'library',name:'圖書館',target:libraryTarget,scene:libraryHall.room,start:hallStart,solid:libraryHall.solid},{world:'science',name:'科學館',target:scienceTarget,scene:scienceHall.room,start:hallStart,solid:scienceHall.solid},{world:'audio',name:'視聽館',target:audioTarget,scene:audioHall.room,start:hallStart,solid:audioHall.solid},{world:'duxing',name:'篤行樓',target:duxingTarget,scene:duxingHall.room,start:hallStart,solid:duxingHall.solid},{world:'art',name:'藝術館（藝設）',target:artTarget,scene:artHall.room,start:hallStart,solid:artHall.solid},{world:'zhishan',name:'至善樓',target:zhishanTarget,scene:zhishanHall.room,start:hallStart,solid:zhishanHall.solid}];
function nearbyVisit(){return state.world==='outdoor'?visitPoints.find(v=>Math.hypot(state.x-v.target.x,state.z-v.target.z)<v.target.r):null}
const start={x:17,y:5,z:-238,yaw:Math.PI};const state={...start,vx:0,vy:0,vz:0,view:'chase',paused:true,pano:false,world:'outdoor'};
let outdoorPosition=null;
const sticks={left:{x:0,y:0},right:{x:0,y:0}};let lastToast=0,toastTimer;
const keys=new Set(),padConfig={enabled:false,axes:[...defaultAxes],reverse:[false,false,false,false]};let padReady=false,padIdentity=null,lastAxisUpdate=0,padButtons=[false,false];
const axisNames=['左水平（旋轉）','左垂直（升降）','右水平（平移）','右垂直（前後）'];
axisNames.forEach((name,index)=>{
 const row=document.createElement('label');row.className='axis-row';
 const title=document.createElement('span');title.textContent=name;row.appendChild(title);
 const select=document.createElement('select');select.setAttribute('aria-label',name+'軸');
 for(let i=0;i<8;i++){const option=document.createElement('option');option.value=String(i);option.textContent='軸 '+(i+1);select.appendChild(option)}
 select.value=String(index);select.addEventListener('change',()=>{padConfig.axes[index]=Number(select.value);padReady=false});row.appendChild(select);
 const reverse=document.createElement('input');reverse.type='checkbox';reverse.setAttribute('aria-label',name+'反轉');reverse.addEventListener('change',()=>{padConfig.reverse[index]=reverse.checked;padReady=false});row.appendChild(reverse);
 const reverseLabel=document.createElement('span');reverseLabel.textContent='反轉';row.appendChild(reverseLabel);$('axisSettings').appendChild(row);
});
$('gamepadEnable').addEventListener('change',event=>{padConfig.enabled=event.target.checked;padReady=false});
function keyboardValues(){const down=key=>keys.has(key)?1:0;return {left:{x:down('KeyD')-down('KeyA'),y:down('KeyS')-down('KeyW')},right:{x:down('ArrowRight')-down('ArrowLeft'),y:down('ArrowDown')-down('ArrowUp')}}}
const controlKeys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
window.addEventListener('keydown',event=>{if(!controlKeys.has(event.code)||state.paused||state.pano||event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement||event.target instanceof HTMLTextAreaElement)return;event.preventDefault();keys.add(event.code)});
window.addEventListener('keyup',event=>{if(controlKeys.has(event.code)){keys.delete(event.code);if(!state.paused&&!state.pano)event.preventDefault()}});
function padValues(){let pad=null;try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected&&p.axes.length>=4)||null}catch{}
 const identity=pad?pad.index+':'+pad.id:null;if(identity!==padIdentity){padIdentity=identity;padReady=false;padButtons=[false,false]}
 if(performance.now()-lastAxisUpdate>150){const axisText=pad?pad.axes.slice(0,8).map((v,i)=>'軸 '+(i+1)+'：'+(Number.isFinite(v)?v.toFixed(2):'—')).join('　'):'尚無軸資料';if($('gamepadAxes').textContent!==axisText)$('gamepadAxes').textContent=axisText;lastAxisUpdate=performance.now()}
 const focused=document.hasFocus();const wasReady=padReady;const result=readPad(pad,padConfig,padReady,focused&&!state.paused&&!state.pano);padReady=result.ready;
 if(!wasReady&&padReady)toast('手把已就緒，可開始飛行');else if(wasReady&&!padReady&&!state.paused&&!state.pano)toast('手把已中斷，請檢查連線與設定');
 if($('gamepadStatus').textContent!==result.status)$('gamepadStatus').textContent=result.status;
 const buttons=pad&&pad.mapping==='standard'&&padConfig.enabled?[!!pad.buttons[0]?.pressed,!!pad.buttons[1]?.pressed]:[false,false];
 const a=buttons[0]&&!padButtons[0],b=buttons[1]&&!padButtons[1];padButtons=buttons;
 let action=false;
 if(focused&&a&&state.paused&&!state.pano){$('startButton').click();action=true}
 else if(focused&&a&&padReady&&!state.pano&&!$('visitButton').classList.contains('hidden')){$('visitButton').click();action=true}
 else if(focused&&b&&state.pano){$('closePano').click();action=true}
 else if(focused&&b&&padReady&&state.world!=='outdoor'){$('outdoorButton').click();action=true}
 return action?{left:{x:0,y:0},right:{x:0,y:0}}:result.values}
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2200)}
function setupStick(id,value){const el=$(id),knob=el.querySelector('.knob');let active=null;
  const update=e=>{const r=el.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=r.width*.31,dist=Math.hypot(dx,dy),k=dist>max?max/dist:1;value.x=dx*k/max;value.y=dy*k/max;knob.style.transform=`translate(calc(-50% + ${dx*k}px),calc(-50% + ${dy*k}px))`};
  const release=e=>{if(active===null||e&&e.pointerId!==active)return;active=null;value.x=0;value.y=0;knob.style.transform='translate(-50%,-50%)'};
  el.addEventListener('pointerdown',e=>{if(active!==null||state.paused||state.pano)return;e.preventDefault();active=e.pointerId;el.setPointerCapture(e.pointerId);update(e)});
  el.addEventListener('pointermove',e=>{if(e.pointerId===active){e.preventDefault();update(e)}});
  el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',release);return release}
const releaseLeft=setupStick('leftStick',sticks.left),releaseRight=setupStick('rightStick',sticks.right);
function clearControls(){releaseLeft();releaseRight();keys.clear();padReady=false;state.vx=state.vy=state.vz=0}
function reset(){const place=visitPoints.find(v=>v.world===state.world),home=place?place.start:start;Object.assign(state,home,{vx:0,vy:0,vz:0});clearControls();camera.position.set(home.x-Math.sin(home.yaw)*5,home.y+5,home.z+Math.cos(home.yaw)*5);toast('已回到'+(place?place.name:'校門')+'起飛點')}
$('resetButton').onclick=reset;
$('viewButton').onclick=()=>{state.view=state.view==='chase'?'fpv':'chase';$('viewButton').textContent=state.view==='chase'?'第一人稱':'第三人稱';toast(state.view==='chase'?'第三人稱視角':'第一人稱視角')};
$('startButton').onclick=()=>{$('overlay').classList.add('hidden');state.paused=false};
$('helpButton').onclick=()=>{clearControls();state.paused=true;$('overlay').classList.remove('hidden');$('startButton').textContent='繼續練習'};
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearControls();state.paused=true;$('overlay').classList.remove('hidden');$('startButton').textContent='繼續練習'}});
window.addEventListener('blur',()=>{if(!state.paused&&!state.pano){clearControls();state.paused=true;$('overlay').classList.remove('hidden');$('startButton').textContent='繼續練習'}});
function blocked(x,y,z){return obstacles.some(b=>y<b.h+1.5&&Math.abs(x-b.x)<b.w/2+1.5&&Math.abs(z-b.z)<b.d/2+1.5)}
const map=$('map').getContext('2d');
function drawMap(){map.clearRect(0,0,200,190);map.fillStyle='#3b655e';map.fillRect(0,0,200,190);
 if(state.world!=='outdoor'){map.fillStyle='#d0d9cc';map.fillRect(42,12,116,166);map.fillStyle=state.world==='gym'?'#c88f5b':state.world==='student'?'#d5bd9c':state.world==='library'?'#d5b790':state.world==='indoor'?'#428fb0':'#c9c5b7';map.fillRect(75,42,50,106);map.strokeStyle='#dbf2f5';if(state.world==='indoor'){for(let x=83;x<125;x+=8){map.beginPath();map.moveTo(x,42);map.lineTo(x,148);map.stroke()}}else if(state.world==='gym'){map.strokeRect(80,47,40,96);map.beginPath();map.moveTo(80,95);map.lineTo(120,95);map.arc(100,95,9,0,Math.PI*2);map.stroke()}else if(state.world==='student'){map.fillStyle='#98756b';for(const pillar of studentPillars){map.beginPath();map.arc(100+pillar.x*2.2,95+pillar.z*2,3,0,Math.PI*2);map.fill()}}else{const place=visitPoints.find(v=>v.world===state.world);map.fillStyle='#a17863';for(const b of place?.solid||[])map.fillRect(100+(b.x-b.w/2)*2.2,95+(b.z-b.d/2)*2,b.w*2.2,b.d*2)}let x=100+state.x*2.2,z=95+state.z*2;map.save();map.translate(x,z);map.rotate(state.yaw);map.fillStyle='white';map.beginPath();map.moveTo(0,-8);map.lineTo(5,6);map.lineTo(0,4);map.lineTo(-5,6);map.closePath();map.fill();map.restore();return}
 const scale=.33,p=(x,z)=>[100+x*scale,110+z*scale];
  let [fx,fz]=p(8,0);map.fillStyle='#bd755d';map.beginPath();map.roundRect(fx-14,fz-22,28,44,14);map.fill();map.fillStyle='#87a670';map.beginPath();map.roundRect(fx-10,fz-18,20,36,10);map.fill();
  map.fillStyle='#a9b9a4';for(const b of obstacles){let[x,z]=p(b.x,b.z);map.fillRect(x-b.w*scale/2,z-b.d*scale/2,b.w*scale,b.d*scale)}
  for(const point of [target,gymTarget,studentTarget,libraryTarget,scienceTarget,audioTarget,duxingTarget,artTarget,zhishanTarget]){let [tx,tz]=p(point.x,point.z);map.fillStyle='#ffcd79';map.beginPath();map.arc(tx,tz,4,0,7);map.fill()}let [x,z]=p(state.x,state.z);map.save();map.translate(x,z);map.rotate(state.yaw);map.fillStyle='white';map.beginPath();map.moveTo(0,-8);map.lineTo(5,6);map.lineTo(0,4);map.lineTo(-5,6);map.closePath();map.fill();map.restore()}
let last=performance.now();const look=new THREE.Vector3(),cameraGoal=new THREE.Vector3(),tagWorldPosition=new THREE.Vector3();
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.05);last=now;
 const controls=combineInputs(sticks,keyboardValues(),padValues());
 if(!state.paused&&!state.pano){state.yaw+=controls.left.x*1.1*dt;
   const indoorMode=state.world!=='outdoor',moveSpeed=indoorMode?4.5:8;
   const f=-controls.right.y*moveSpeed,s=controls.right.x*moveSpeed,vy=-controls.left.y*(indoorMode?3:4.5);
   const vx=Math.sin(state.yaw)*f+Math.cos(state.yaw)*s,vz=-Math.cos(state.yaw)*f+Math.sin(state.yaw)*s;
   const blend=1-Math.exp(-5*dt);state.vx+=(vx-state.vx)*blend;state.vy+=(vy-state.vy)*blend;state.vz+=(vz-state.vz)*blend;
   let rawX=state.x+state.vx*dt,rawZ=state.z+state.vz*dt;
   const rawY=state.y+state.vy*dt;
   let nx=THREE.MathUtils.clamp(rawX,indoorMode?-21:-225,indoorMode?21:225),nz=THREE.MathUtils.clamp(rawZ,indoorMode?-37:-255,indoorMode?37:155),ny=THREE.MathUtils.clamp(rawY,2,indoorMode?15.5:38);
   if((nx!==rawX||nz!==rawZ||(indoorMode&&ny!==rawY))&&now-lastToast>2000){toast(indoorMode?'已接近館內牆壁、地面或屋頂':'已到達本次練習範圍邊界');lastToast=now}
   const hall=visitPoints.find(v=>v.world===state.world);const hitPillar=state.world==='student'&&studentPillars.some(p=>Math.hypot(nx-p.x,nz-p.z)<p.r) || !!hall?.solid?.some(b=>ny<b.h+1.2&&Math.abs(nx-b.x)<b.w/2+1.2&&Math.abs(nz-b.z)<b.d/2+1.2);
   if(!hitPillar&&(indoorMode||!blocked(nx,ny,nz))){state.x=nx;state.z=nz;state.y=ny}else{state.vx=state.vz=0;if(now-lastToast>2000){toast(hitPillar?'接近館內障礙物，請調整方向':'接近建築，請調整方向或高度');lastToast=now}}
 }
 drone.position.set(state.x,state.y,state.z);drone.rotation.y=-state.yaw;drone.visible=state.view==='chase';
 const forward=new THREE.Vector3(Math.sin(state.yaw),0,-Math.cos(state.yaw));
 if(state.view==='chase'){const indoors=state.world!=='outdoor';cameraGoal.set(state.x-forward.x*13,state.y+(indoors?7:5.5),state.z-forward.z*13);look.set(state.x+forward.x*8,state.y+(indoors?0:4.5),state.z+forward.z*8)}else{cameraGoal.set(state.x+forward.x*1.7,state.y+.6,state.z+forward.z*1.7);look.set(state.x+forward.x*30,state.y-1,state.z+forward.z*30)}
 if(state.world!=='outdoor'){cameraGoal.x=THREE.MathUtils.clamp(cameraGoal.x,-23,23);cameraGoal.y=THREE.MathUtils.clamp(cameraGoal.y,1.5,17);cameraGoal.z=THREE.MathUtils.clamp(cameraGoal.z,-39,39)}
 camera.position.lerp(cameraGoal,1-Math.exp(-5*dt));camera.lookAt(look);for(const tag of labels){tag.getWorldPosition(tagWorldPosition);const width=THREE.MathUtils.clamp(camera.position.distanceTo(tagWorldPosition)*.15,3,20);tag.scale.set(width,width/4,1)}renderer.render(visitPoints.find(v=>v.world===state.world)?.scene||scene,camera);
 const near=nearbyVisit(),place=visitPoints.find(v=>v.world===state.world);
 $('visitButton').classList.toggle('hidden',!near||state.pano||state.paused);$('visitButton').textContent=near?'進入'+near.name+'飛行練習':'';
 $('missionText').textContent=place?place.name+'室內飛行練習':near?'已抵達'+near.name+'入口':'從校門探索校園';
 $('altitude').textContent=state.y.toFixed(1);$('speed').textContent=Math.hypot(state.vx,state.vy,state.vz).toFixed(1);$('heading').textContent=String(Math.round(((state.yaw*180/Math.PI)%360+360)%360)).padStart(3,'0');drawMap();
}
camera.position.set(start.x,13,start.z-16);requestAnimationFrame(frame);

// A separate renderer is created lazily so the high-resolution panorama is loaded only on demand.
let panoRenderer,panoCamera,panoScene,panoSphere,panoYaw=0,panoPitch=0,panoDrag=null,panoRenderId;const panoTextures={};
function panoDraw(){if(!state.pano)return;const lat=THREE.MathUtils.degToRad(panoPitch),lon=THREE.MathUtils.degToRad(panoYaw);panoCamera.lookAt(Math.cos(lat)*Math.sin(lon),Math.sin(lat),-Math.cos(lat)*Math.cos(lon));panoRenderer.render(panoScene,panoCamera);panoRenderId=requestAnimationFrame(panoDraw)}
function openPano(){clearControls();state.pano=true;const world=state.world;const gym=world==='gym';$('panoTitle').textContent=gym?'體育館 · 室內球場':'泳健館 · 室內泳池';$('panorama').setAttribute('aria-label',gym?'體育館 360 度實景':'泳健館 360 度實景');$('panorama').classList.remove('hidden');$('panoStatus').textContent='實景載入中…';$('panoStatus').classList.remove('hidden');
 if(!panoRenderer){panoRenderer=new THREE.WebGLRenderer({antialias:true});panoRenderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));panoRenderer.outputColorSpace=THREE.SRGBColorSpace;panoRenderer.setSize(innerWidth,innerHeight);$('panoScene').appendChild(panoRenderer.domElement);panoScene=new THREE.Scene();panoCamera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,100);const sphere=new THREE.SphereGeometry(50,60,40);sphere.scale(-1,1,1);
  panoSphere=new THREE.Mesh(sphere,new THREE.MeshBasicMaterial({color:'#122c34'}));panoScene.add(panoSphere);
 }
 const show=texture=>{if(!state.pano||state.world!==world)return;panoSphere.material.map=texture;panoSphere.material.color.set('#ffffff');panoSphere.material.needsUpdate=true;$('panoStatus').classList.add('hidden')};
 if(panoTextures[world])show(panoTextures[world]);else{panoSphere.material.map=null;panoSphere.material.color.set('#122c34');panoSphere.material.needsUpdate=true;
  new THREE.TextureLoader().load(gym?'./assets/gym-pano.jpg':'./assets/pool.jpg',texture=>{texture.colorSpace=THREE.SRGBColorSpace;const max=panoRenderer.capabilities.maxTextureSize;if(texture.image.width>max){const c=document.createElement('canvas');c.width=max;c.height=Math.floor(max/2);c.getContext('2d').drawImage(texture.image,0,0,c.width,c.height);texture.image=c;texture.needsUpdate=true}panoTextures[world]=texture;show(texture)},undefined,()=>{if(state.pano&&state.world===world)$('panoStatus').textContent='實景載入失敗，請返回後再試。'});
 }panoDraw()}
function enterIndoor(){const place=nearbyVisit();if(!place)return;outdoorPosition={x:state.x,y:state.y,z:state.z,yaw:state.yaw};clearControls();Object.assign(state,place.start,{world:place.world});place.scene.add(drone);camera.position.set(0,9.5,36);$('indoorActions').classList.remove('hidden');$('panoButton').classList.toggle('hidden',!place.pano);$('mapLabel').textContent=place.name+'示意圖';$('mapCompass').textContent='';$('targetLegend').classList.add('hidden');toast('進入'+place.name+'示意空間，請留意障礙物')}
function returnOutdoor(){const name=visitPoints.find(v=>v.world===state.world)?.name||'館舍';clearControls();Object.assign(state,outdoorPosition||start,{world:'outdoor'});scene.add(drone);camera.position.set(state.x-Math.sin(state.yaw)*8,state.y+5,state.z+Math.cos(state.yaw)*8);$('indoorActions').classList.add('hidden');$('mapLabel').textContent='校園示意圖';$('mapCompass').textContent='北 ↑';$('targetLegend').classList.remove('hidden');toast('已返回'+name+'戶外')}
$('visitButton').onclick=enterIndoor;$('panoButton').onclick=openPano;$('outdoorButton').onclick=returnOutdoor;
$('closePano').onclick=()=>{state.pano=false;cancelAnimationFrame(panoRenderId);$('panorama').classList.add('hidden');toast('已返回飛行畫面')};
const panoEl=$('panoScene');panoEl.style.touchAction='none';panoEl.addEventListener('pointerdown',e=>{if(panoDrag)return;panoDrag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:panoYaw,pitch:panoPitch};panoEl.setPointerCapture(e.pointerId)});panoEl.addEventListener('pointermove',e=>{if(!panoDrag||e.pointerId!==panoDrag.id)return;panoYaw=panoDrag.yaw-(e.clientX-panoDrag.x)*.18;panoPitch=THREE.MathUtils.clamp(panoDrag.pitch+(e.clientY-panoDrag.y)*.18,-85,85)});function endPano(e){if(panoDrag&&e.pointerId===panoDrag.id)panoDrag=null}panoEl.addEventListener('pointerup',endPano);panoEl.addEventListener('pointercancel',endPano);panoEl.addEventListener('lostpointercapture',endPano);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);if(panoRenderer){panoCamera.aspect=innerWidth/innerHeight;panoCamera.updateProjectionMatrix();panoRenderer.setSize(innerWidth,innerHeight)}});
