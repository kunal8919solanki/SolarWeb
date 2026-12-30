import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { bodies, sunInfo } from "./data.js";

const host=document.getElementById("scene");
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x050912,.0034);
const camera=new THREE.PerspectiveCamera(45,host.clientWidth/host.clientHeight,.1,180);
camera.position.set(0,24,46);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(host.clientWidth,host.clientHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.25;
host.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0x8298bd,1.1));
const sunLight=new THREE.PointLight(0xffd4a0,3.8,100,1.5);scene.add(sunLight);
const starGeo=new THREE.BufferGeometry(),starPos=[];
for(let i=0;i<1800;i++){const r=70+Math.random()*65,theta=Math.random()*Math.PI*2,phi=Math.acos(2*Math.random()-1);starPos.push(r*Math.sin(phi)*Math.cos(theta),r*Math.sin(phi)*Math.sin(theta),r*Math.cos(phi));}
starGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xc4d8f2,size:.12,transparent:true,opacity:.8})));

const textureLoader=new THREE.TextureLoader();
const sunMat=new THREE.MeshBasicMaterial({color:0xffb65c});
const sun=new THREE.Mesh(new THREE.SphereGeometry(2.2,64,64),sunMat);scene.add(sun);
const sunGlow=new THREE.Mesh(new THREE.SphereGeometry(2.7,48,48),new THREE.MeshBasicMaterial({color:0xff9a45,transparent:true,opacity:.11,side:THREE.BackSide}));scene.add(sunGlow);
const sunCorona=new THREE.PointLight(0xffa85c,2,18);scene.add(sunCorona);
const planetMeshes=[];
const orbitGroups=[];
const hitTargets=[];
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
const ringMat=new THREE.MeshStandardMaterial({color:0xc5ad82,roughness:.9,side:THREE.DoubleSide});
const sunTextureUrl="https://www.solarsystemscope.com/textures/download/2k_sun.jpg";
textureLoader.load(sunTextureUrl,t=>{t.colorSpace=THREE.SRGBColorSpace;sun.material=new THREE.MeshBasicMaterial({map:t});},undefined,()=>{});

bodies.forEach((b,i)=>{
 const orbit=new THREE.Group();scene.add(orbit);orbitGroups.push(orbit);
 const orbitLine=new THREE.Mesh(new THREE.RingGeometry(b.orbit-.012,b.orbit+.012,160),new THREE.MeshBasicMaterial({color:0x7891ae,transparent:true,opacity:.18,side:THREE.DoubleSide}));orbitLine.rotation.x=Math.PI/2;scene.add(orbitLine);
 const pivot=new THREE.Group();orbit.add(pivot);
 const geo=new THREE.SphereGeometry(b.size,64,48);
 const mat=new THREE.MeshStandardMaterial({color:b.color,roughness:.92,metalness:.02});
 const mesh=new THREE.Mesh(geo,mat);mesh.position.x=b.orbit;pivot.add(mesh);
 mesh.userData.bodyIndex=i;planetMeshes.push(mesh);hitTargets.push(mesh);
 textureLoader.load(b.texture,t=>{t.colorSpace=THREE.SRGBColorSpace;mesh.material.map=t;mesh.material.color.set(0xffffff);mesh.material.needsUpdate=true;},undefined,()=>{});
 if(b.ring){const ring=new THREE.Mesh(new THREE.RingGeometry(b.size*1.35,b.size*2.15,96),ringMat);ring.rotation.x=Math.PI/2.25;ring.position.copy(mesh.position);pivot.add(ring);}
 const moonCount=i===2?1:i===3?2:i===4?3:i===5?3:i===6?2:i===7?1:0;
 for(let m=0;m<moonCount;m++){const moonOrbit=new THREE.Group();moonOrbit.position.x=b.orbit;pivot.add(moonOrbit);const mr=b.size*(.11+m*.025);const moon=new THREE.Mesh(new THREE.SphereGeometry(mr,18,14),new THREE.MeshStandardMaterial({color:0x9aa5b4,roughness:1}));moon.position.x=b.size*(1.7+m*.5);moonOrbit.add(moon);moonOrbit.userData.moon=true;orbitGroups.push(moonOrbit);}
});
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.055;controls.minDistance=9;controls.maxDistance=85;controls.target.set(0,0,0);
let paused=false,selected=2,wide=true,focusTarget=null;
const picker=document.getElementById("planetPicker");
bodies.forEach((b,i)=>{const btn=document.createElement("button");btn.className="planet-choice";btn.textContent=b.name.toUpperCase();btn.addEventListener("click",()=>selectPlanet(i));picker.appendChild(btn);});
function updateInfo(i){
 const b=bodies[i];selected=i;
 document.getElementById("planetIndex").textContent=String(i+1).padStart(2,"0");
 document.getElementById("planetName").textContent=b.name;
 document.getElementById("planetSummary").textContent=b.summary;
 document.getElementById("statsGrid").innerHTML=b.stats.map(s=>`<div class="stat"><div class="stat-label">${s[0]}</div><div class="stat-value">${s[1]}</div></div>`).join("");
 [...picker.children].forEach((x,n)=>x.classList.toggle("selected",n===i));
}
function selectPlanet(i){updateInfo(i);focusPlanet(i);}
function focusPlanet(i){const p=planetMeshes[i].getWorldPosition(new THREE.Vector3());focusTarget=p.clone();camera.position.copy(p.clone().add(new THREE.Vector3(0,bodies[i].size*3.3,bodies[i].size*7.5)));controls.target.copy(p);controls.update();}
updateInfo(selected);
document.getElementById("focusBtn").addEventListener("click",()=>focusPlanet(selected));
document.getElementById("playPause").addEventListener("click",e=>{paused=!paused;e.currentTarget.textContent=paused?"▶":"Ⅱ";});
document.getElementById("resetView").addEventListener("click",()=>{focusTarget=null;camera.position.set(0,24,46);controls.target.set(0,0,0);controls.update();});
document.getElementById("scaleToggle").addEventListener("click",e=>{wide=!wide;bodies.forEach((b,i)=>{const target=wide?b.orbit:b.orbit*.72;const mesh=planetMeshes[i];const ratio=target/b.orbit;mesh.position.x=target;const line=scene.children.find(o=>o.geometry?.type==="RingGeometry"&&Math.abs(o.geometry.parameters.innerRadius-(b.orbit-.012))<.001);if(line){line.scale.setScalar(ratio);}});e.currentTarget.textContent=wide?"DISTANCE":"COMPACT";});
renderer.domElement.addEventListener("pointerdown",e=>{const rect=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(hitTargets);if(hits.length)selectPlanet(hits[0].object.userData.bodyIndex);});
const drawer=document.getElementById("detailDrawer");
document.getElementById("cutawayBtn").addEventListener("click",()=>{const b=bodies[selected];document.getElementById("drawerTitle").textContent=`Inside ${b.name}`;document.getElementById("drawerIntro").textContent=`A simplified look beneath the surface of ${b.name}.`;document.getElementById("layerList").innerHTML=b.layers.map((l,i)=>`<div class="layer-item"><strong>${String(i+1).padStart(2,"0")} / ${l[0]}</strong><span>${l[1]}</span></div>`).join("");drawer.classList.add("open");drawer.setAttribute("aria-hidden","false");drawer.scrollIntoView({behavior:"smooth",block:"nearest"});});
document.getElementById("closeDrawer").addEventListener("click",()=>{drawer.classList.remove("open");drawer.setAttribute("aria-hidden","true");});
let last=0;
function animate(t){requestAnimationFrame(animate);const dt=Math.min((t-last)/16.67,2);last=t;if(!paused){bodies.forEach((b,i)=>{orbitGroups[i].rotation.y+=b.speed*dt;planetMeshes[i].rotation.y+=b.rotation*dt;});sun.rotation.y+=.001*dt;}controls.update();renderer.render(scene,camera);}
requestAnimationFrame(animate);
const resize=()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};new ResizeObserver(resize).observe(host);
setTimeout(()=>document.getElementById("loading").classList.add("hidden"),1400);
