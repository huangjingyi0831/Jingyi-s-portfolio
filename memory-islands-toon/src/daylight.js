import * as THREE from 'three';
// Forty minutes per day; time only advances during active play.
export const DAY_SECONDS=2400;
const stops=[
 [0,'#eeafad','#8caed0','#ffe2b6','#fff0e0',.8,1.0],
 [.24,'#b6dded','#69add8','#fff4da','#ffffff',.85,1.3],
 [.48,'#efb2a5','#8c9cc9','#ffc18c','#ffe0cb',.75,1.05],
 [.65,'#7f82ad','#35456f','#b9cafa','#b9c6e4',.68,.42],
 [.82,'#596c98','#263553','#c7d9ff','#adbfdf',.65,.38],
 [1,'#eeafad','#8caed0','#ffe2b6','#fff0e0',.8,1.0]
];
export function skyState(phase){const p=((phase%1)+1)%1;let i=0;while(i<stops.length-2&&p>stops[i+1][0])i++;const a=stops[i],b=stops[i+1];let t=(p-a[0])/(b[0]-a[0]);t=t*t*(3-2*t);const color=n=>new THREE.Color(a[n]).lerp(new THREE.Color(b[n]),t);return {horizon:color(1),zenith:color(2),light:color(3),cloud:color(4),ambient:THREE.MathUtils.lerp(a[5],b[5],t),sun:THREE.MathUtils.lerp(a[6],b[6],t)};}
export function createDaylight(scene,ambient,sun,fill){
 const uniforms={horizon:{value:new THREE.Color()},zenith:{value:new THREE.Color()}};
 const dome=new THREE.Mesh(new THREE.SphereGeometry(160,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms,vertexShader:'varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform vec3 horizon;uniform vec3 zenith;varying vec3 direction;void main(){float h=smoothstep(-0.08,0.8,normalize(direction).y);gl_FragColor=vec4(mix(horizon,zenith,h),1.0); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
 // Shader chunks must begin on their own line.
 dome.material.fragmentShader=dome.material.fragmentShader.replace('; #include',';\n#include');dome.renderOrder=-10;dome.frustumCulled=false;scene.add(dome);
 const cloudMat=new THREE.MeshLambertMaterial({color:0xffffff}),puffGeo=new THREE.SphereGeometry(1,12,8),clouds=[];
 const random=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
 for(let i=0;i<15;i++){
  const group=new THREE.Group(),angle=(i+random(i)*.6)*Math.PI*2/15,radius=65+random(i+20)*24;
  group.position.set(Math.cos(angle)*radius,5+random(i+40)*12,Math.sin(angle)*radius);
  const count=4+Math.floor(random(i+60)*5),width=5+random(i+80)*8;
  for(let j=0;j<count;j++){const r=1.7+random(i*11+j+100)*2.8,puff=new THREE.Mesh(puffGeo,cloudMat);puff.position.set((j/(count-1)-.5)*width,Math.sin(j/(count-1)*Math.PI)*(1+random(i+j+200)*2),random(i*9+j+300)*2-1);puff.scale.set(r*(.8+random(i+j+400)*.6),r*(.45+random(i+j+500)*.35),r*(.6+random(i+j+600)*.5));group.add(puff);}
  group.rotation.y=angle;group.scale.setScalar(.65+random(i+700)*.75);scene.add(group);clouds.push({group,base:group.position.clone(),phase:i*.8,speed:.0015+random(i+800)*.002});
 }

 const moon=new THREE.Mesh(new THREE.SphereGeometry(2,20,12),new THREE.MeshBasicMaterial({color:0xfff5d6,transparent:true,opacity:0,fog:false}));moon.position.set(45,42,-70);scene.add(moon);
 const points=[];for(let i=0;i<100;i++){const a=i*2.39996,y=35+(i%13)*4,r=105;points.push(Math.cos(a)*r,y,Math.sin(a)*r);}
 const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(points,3)),new THREE.PointsMaterial({color:0xe9f1ff,size:.35,transparent:true,opacity:0,depthWrite:false,fog:false}));scene.add(stars);
 let elapsed=0;
 function render(){const phase=elapsed/DAY_SECONDS,s=skyState(phase);uniforms.horizon.value.copy(s.horizon);uniforms.zenith.value.copy(s.zenith);scene.background.copy(s.horizon);scene.fog.color.copy(s.horizon);ambient.color.copy(s.light);ambient.intensity=s.ambient;sun.color.copy(s.light);sun.intensity=s.sun;fill.intensity=60*s.ambient;cloudMat.color.copy(s.cloud);sun.position.set(-18,30,16);const night=THREE.MathUtils.smoothstep((phase%1),.5,.68)*(1-THREE.MathUtils.smoothstep((phase%1),.88,1));moon.material.opacity=night*.85;stars.material.opacity=night*.65;for(const c of clouds){c.group.position.x=c.base.x+Math.sin(elapsed*c.speed+c.phase)*5;c.group.position.z=c.base.z+Math.sin(elapsed*c.speed*.6+c.phase)*3;}}
 render();return {get hour(){return (elapsed/DAY_SECONDS*24+6)%24;},setHour(hour){elapsed=((hour-6+24)%24)/24*DAY_SECONDS;render();},get night(){const p=elapsed/DAY_SECONDS;return THREE.MathUtils.smoothstep(p,.5,.68)*(1-THREE.MathUtils.smoothstep(p,.88,1));},update(dt,active,reduced){if(active&&!reduced){elapsed=(elapsed+dt)%DAY_SECONDS;render();}}};
}
