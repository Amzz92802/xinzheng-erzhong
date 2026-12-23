/* 重生之我在新郑二中上高三 · 02c1-sky-input.js
   音频/状态面板/天空昼夜/输入/动作镜头/地图/保安亭零食小山
   2026-12-23 继续拆分: index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
/* ============ audio (tiny synth) ============ */
var AC=null;
/* 声音三档 (A127): 以前铃声/脚步/鸟鸣虫鸣/人声/小生物声全直连
   AC.destination, 游戏里没有开关, 只能调手机音量。现在全部声音
   先过一个总增益 audioOut(), 暂停菜单里开/小/关三档循环;
   没解锁声音时先记档位, 总增益建出来时按档位生效。 */
/*__soundPureStart*/
function soundLevelGain(level){return level===2?0:(level===1?.35:1)}
function nextSoundLevel(level){return (level+1)%3}
function soundLevelName(level){return ["开","小","关"][level]||"开"}
/*__soundPureEnd*/
var __soundLevel=0, __masterGain=null;
function audioOut(){
  if(!__masterGain){
    __masterGain=AC.createGain();
    __masterGain.gain.value=soundLevelGain(__soundLevel);
    __masterGain.connect(AC.destination);
  }
  return __masterGain;
}
function setSoundLevel(level){
  __soundLevel=level;
  if(AC&&__masterGain)
    __masterGain.gain.setTargetAtTime(soundLevelGain(level),AC.currentTime,.03);
  var st=$("soundSt"); if(st)st.textContent=soundLevelName(level);
}
function chime(notes){
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state!=="running")AC.resume();
    notes.forEach(function(f,i){
      var o=AC.createOscillator(),g=AC.createGain();
      o.type="sine";o.frequency.value=f;
      g.gain.setValueAtTime(0,AC.currentTime+i*.09);
      g.gain.linearRampToValueAtTime(.14,AC.currentTime+i*.09+.02);
      g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+i*.09+.7);
      o.connect(g).connect(audioOut()); o.start(AC.currentTime+i*.09); o.stop(AC.currentTime+i*.09+.75);
    });
  }catch(e){}
}
/* 提示排队 (A101): 发现类提示几十条, 进模式那一帧好几条同时够格,
   以前直接互相覆盖、被盖掉的永远不再出现。现在排队逐条播;
   urgent(纪念章/抢救/读档)插队立刻显示, 排队的发现提示稍后接着播。 */
var toastTimer=null, __toastQ=[], __toastOn=false, __toastTitle="";
function __toastShow(title,sub){
  var t=$("toast"); t.querySelector("b").textContent=title; t.querySelector("span").textContent=sub||"";
  t.classList.add("on"); __toastOn=true; __toastTitle=title;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){
    t.classList.remove("on"); __toastOn=false; __toastTitle="";
    if(__toastQ.length)setTimeout(function(){
      if(!__toastOn&&__toastQ.length){var n=__toastQ.shift();__toastShow(n[0],n[1])}
    },280);
  },3400);
}
function toast(title,sub,urgent){
  if(urgent){__toastShow(title,sub);return}
  if(title===__toastTitle)return;
  for(var i=0;i<__toastQ.length;i++)if(__toastQ[i][0]===title)return;
  if(__toastQ.length>=4)__toastQ.shift();   /* 积压太多只留最近几条, 不连环弹半分钟 */
  __toastQ.push([title,sub]);
  if(!__toastOn){var n=__toastQ.shift();__toastShow(n[0],n[1])}
}
function fmt(m){m=((Math.floor(m)%1440)+1440)%1440;var h=Math.floor(m/60),mm=m%60;return (h<10?"0":"")+h+":"+(mm<10?"0":"")+mm}

/* ============ stats UI ============ */
var statDefs=[["mood","心情","#e8a13a"],["sleep","睡眠","#5ec8e8"],["fatigue","疲劳","#c96a5a"],["hunger","饥饿","#9ec86a"],["study","学力","#b48ce8"],["social","人缘","#5ec8a8"]];
$("stats").innerHTML=statDefs.map(function(s){
  return '<div class="stat"><span>'+s[1]+'</span><div class="bar"><i id="bar-'+s[0]+'" style="background:'+s[2]+'"></i></div><span class="v" id="val-'+s[0]+'"></span></div>';
}).join("")+'<div id="moneyLine"></div><div id="speedRow"><button id="spMinus" aria-label="时间变慢">−</button><span id="speedLab"></span><button id="spPlus" aria-label="时间变快">+</button><button id="spPause" aria-label="暂停时间">❚❚</button></div><button id="spSkip">快进到下一项开始 ▸</button><button id="lifeBtn">校园生活 · 今日小目标 0/3</button>';
/* HUD 只在变化时写 DOM (A129): hudTick 每 .12 秒刷一遍时钟/地点/
   任务/状态条, 以前不管变没变都重写 textContent/innerHTML, 手机上
   白白触发布局。跟元素当前值比, 一样就不写 (别处写过也对得上)。 */
function setTextIf(id,txt){var el=$(id); if(el&&el.textContent!==txt)el.textContent=txt}
function setHtmlIf(id,html){var el=$(id); if(el&&el.innerHTML!==html)el.innerHTML=html}
function renderStats(){
  statDefs.forEach(function(s){
    var v=Math.round(Math.max(0,Math.min(100,stats[s[0]]||0)));
    var bar=$("bar-"+s[0]), bw=v+"%";
    if(bar.style.width!==bw)bar.style.width=bw;
    setTextIf("val-"+s[0],String(v));
  });
  ensureStats(); ensureLife();
  setTextIf("moneyLine","零花钱 ¥"+Math.round(stats.money)+" · 生活点 "+life.points);
  setTextIf("speedLab",timePaused?"时间暂停":"时间·"+["很慢","正常","快","很快","飞逝","极速"][speedIdx]);
  setTextIf("lifeBtn","校园生活 · 今日小目标 "+lifeGoalsDone()+"/"+(life.goals.length||3));
  setTextIf("lifeSt",lifeGoalsDone()+"/"+(life.goals.length||3));
}
var statsPref=null;   /* 本局记着用户收没收面板, 重开高三不强行改回去 */
function setStatsOff(off){
  statsPref=!!off;
  $("statsWrap").classList.toggle("off",!!off);
  $("statsToggle").textContent=off?"状态 ›":"收起 ‹";
  $("statsToggle").setAttribute("aria-expanded",off?"false":"true");
}
$("statsToggle").addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
  setStatsOff(!$("statsWrap").classList.contains("off"))});
$("lifeBtn").onclick=openLife;
$("spMinus").onclick=function(){speedIdx=Math.max(0,speedIdx-1);timePaused=false;renderStats()};
$("spPlus").onclick=function(){speedIdx=Math.min(speeds.length-1,speedIdx+1);timePaused=false;renderStats()};
$("spPause").onclick=function(){timePaused=!timePaused;renderStats()};
function skipToNext(){
  if(mode!=="gao"||dayOver||taskIdx>=schedule.length){toast("没有下一项了","今天的作息已经走完，或者你不在重回高三模式里。");return}
  var s=schedule[taskIdx];
  if(timeMin>=s.t){toast("已经到点了",s.n+" · 去"+s.p+"，蓝光柱指着，地图按 M。");return}
  var dm=s.t-timeMin; timeMin=s.t;
  stats.hunger=Math.min(100,stats.hunger+dm*.05);
  stats.fatigue=Math.min(100,stats.fatigue+dm*.02);
  renderStats(); tryTask(false);
  if(taskIdx<schedule.length&&schedule[taskIdx]===s)
    toast("快进到 "+fmt(s.t),s.n+" · 去"+s.p+"，蓝光柱指着，地图按 M。");
}
$("spSkip").onclick=skipToNext;

/* ============ sky / day-night ============ */
/* 渐变天空穹顶: 黄昏粉紫 (照片里球场上空的颜色) */
var skyDome=new THREE.Mesh(new THREE.SphereGeometry(780,24,14),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color(0x6f7fb4)},hor:{value:new THREE.Color(0xf2a488)},low:{value:new THREE.Color(0xc97e72)}},
  vertexShader:"varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader:"uniform vec3 top; uniform vec3 hor; uniform vec3 low; varying vec3 vP;"+
    "void main(){ float h=normalize(vP).y;"+
    " vec3 c=h>0.0?mix(hor,top,pow(min(h*1.65,1.0),0.72)):mix(hor,low,min(-h*3.0,1.0));"+
    " c+=hor*pow(max(0.0,1.0-abs(h)*4.2),2.4)*0.34;"+
    " float d=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);"+
    " gl_FragColor=vec4(c+(d-0.5)/255.0,1.0); }"
}));
scene.add(skyDome);
var skyKeys=[
 {t:0,   sky:0x0b1426,hor:0x1a2440,fog:0x0e1830,sun:0x8fa8cc,si:.35,hi:.34,exp:1.0,lamp:1},
 {t:330, sky:0x33466e,hor:0x7a6a86,fog:0x3a4c70,sun:0xc4a490,si:.85,hi:.46,exp:1.05,lamp:1},
 {t:390, sky:0x7d90c0,hor:0xf6b07c,fog:0xd9b294,sun:0xffb478,si:1.9,hi:.68, exp:1.05,lamp:.7},
 {t:480, sky:0x6ea6dc,hor:0xc4dcee,fog:0xaac6e2,sun:0xfff0d6,si:2.6,hi:.85,exp:1.12,lamp:0},
 {t:960, sky:0x679cd4,hor:0xbdd4e8,fog:0xa4c0dc,sun:0xfff0d6,si:2.5,hi:.85,exp:1.12,lamp:0},
 {t:1030,sky:0x7a84ba,hor:0xf0b294,fog:0xcf9a86,sun:0xffa468,si:1.95,hi:.56,exp:1.1, lamp:.55},
 {t:1085,sky:0x565a8e,hor:0xdf8f8e,fog:0x8a6478,sun:0xf08868,si:1.05,hi:.42,exp:1.06,lamp:1},
 {t:1140,sky:0x2c3060,hor:0xa85a74,fog:0x4c4468,sun:0xe8886a,si:.7, hi:.34,exp:1.02,lamp:1},
 {t:1200,sky:0x101c34,hor:0x24304e,fog:0x121e36,sun:0x8fa8cc,si:.38,hi:.36,exp:1.02,lamp:1},
 {t:1440,sky:0x0b1426,hor:0x1a2440,fog:0x0e1830,sun:0x8fa8cc,si:.35,hi:.34,exp:1.0,lamp:1}
];
var _c1=new THREE.Color(),_c2=new THREE.Color(),_c3=new THREE.Color();
var _dirV=new THREE.Vector3(),_moonV=new THREE.Vector3();   /* applySky 每 .12s 跑, 临时色/向量复用不喂 GC (A155) */
var elevKeys=[
 {e:-20,sky:0x141832,hor:0x2c2850,fog:0x191d38,sun:0x8fa8cc,si:.44,hi:.46,exp:1.06,lamp:1}, /* 夜里下限: 手机上建筑轮廓要看得见 */
 {e:-11,sky:0x1d2148,hor:0x443a66,fog:0x272448,sun:0x93a8c8,si:.5, hi:.5, exp:1.06,lamp:1},
 {e:-6, sky:0x2c3468,hor:0x8a5574,fog:0x3d3a62,sun:0xd88a7a,si:.62,hi:.44,exp:1.05,lamp:1},
 {e:-1.5,sky:0x565a94,hor:0xe8908a,fog:0x8a6478,sun:0xf08868,si:1.05,hi:.5,exp:1.08,lamp:1},
 {e:1.5,sky:0x7d84bc,hor:0xf6b07c,fog:0xcf9a86,sun:0xffa468,si:1.9, hi:.62,exp:1.1, lamp:.6},
 {e:7,  sky:0x6d9cd2,hor:0xd8c8ae,fog:0xb4c2d2,sun:0xffd9a8,si:2.35,hi:.78,exp:1.12,lamp:0},
 {e:18, sky:0x5f9ad8,hor:0xc4dcee,fog:0xaac6e2,sun:0xfff0d6,si:2.65,hi:.88,exp:1.12,lamp:0},
 {e:52, sky:0x4f8fd4,hor:0xbdd8ee,fog:0xa8c6e4,sun:0xffffff,si:2.9, hi:.94,exp:1.14,lamp:0}
];
function applySky(){
  /* 新郑 34.39N 113.73E 真实太阳高度角/方位角驱动 (漫游=现实时间, 作息=游戏时间) */
  var sp=(typeof sunPos==="function")?sunPos(timeMin):{el:20,az:180};
  var a=elevKeys[0], b=elevKeys[elevKeys.length-1];
  for(var i=0;i<elevKeys.length-1;i++)
    if(sp.el>=elevKeys[i].e&&sp.el<=elevKeys[i+1].e){a=elevKeys[i];b=elevKeys[i+1];break}
  if(sp.el<elevKeys[0].e){a=b=elevKeys[0]}
  if(sp.el>elevKeys[elevKeys.length-1].e){a=b=elevKeys[elevKeys.length-1]}
  var k=a===b?0:(sp.el-a.e)/Math.max(.01,b.e-a.e);
  function mix(f){return a[f]+(b[f]-a[f])*k}
  scene.background.copy(_c1.setHex(a.sky).lerp(_c2.setHex(b.sky),k));
  scene.fog.color.copy(_c1.setHex(a.fog).lerp(_c2.setHex(b.fog),k));
  skyDome.material.uniforms.top.value.copy(_c1.setHex(a.sky).lerp(_c2.setHex(b.sky),k)).convertLinearToSRGB();
  skyDome.material.uniforms.hor.value.copy(_c1.setHex(a.hor).lerp(_c2.setHex(b.hor),k)).convertLinearToSRGB();
  skyDome.material.uniforms.low.value.copy(skyDome.material.uniforms.hor.value).multiplyScalar(.72);
  skyDome.position.copy(camera.position);
  /* 穹顶半径 780 > 手机远平面 750, 以前手机上穹顶被整片裁掉只剩纯色
     背景 (A150); 缩到 702 进远平面, 室内再缩到 187 跟室内远平面走。 */
  var _domeS=(typeof indoor!=="undefined"&&indoor&&!onRoof)?.24:.9;
  if(skyDome.scale.x!==_domeS)skyDome.scale.setScalar(_domeS);
  if(typeof weather!=="undefined"&&weather==="rain"){
    scene.background.lerp(_c3.setHex(0x6d7a86),.72); scene.fog.color.lerp(_c3,.78);
    skyDome.material.uniforms.top.value.lerp(_c3.setHex(0x55626e),.75);
    skyDome.material.uniforms.hor.value.lerp(_c3.setHex(0x8a959e),.75);
    scene.fog.near=55; scene.fog.far=320;
  }else if(typeof weather!=="undefined"&&weather==="fog"){   /* 晨雾 (A50): 近处还清, 远楼只剩轮廓 */
    _c3.setHex(sp.el<2?0x9aa4b2:0xc3ccd4);
    scene.background.lerp(_c3,.82); scene.fog.color.lerp(_c3,.88);
    skyDome.material.uniforms.top.value.lerp(_c3,.85);
    skyDome.material.uniforms.hor.value.lerp(_c3,.9);
    scene.fog.near=16; scene.fog.far=168;
  }else if(snow){scene.fog.near=IS_PHONE?80:95;scene.fog.far=IS_PHONE?420:500}
  else{scene.fog.near=IS_PHONE?190:255;scene.fog.far=IS_PHONE?660:920}  /* 真实尺度校园南北336m, 雾不能吞掉对面; 手机雾收近 (A149, 此前每 .12s 被这里覆盖回 920, A148 的收近没生效) */
  if(window.__shMin==null||Math.abs(timeMin-window.__shMin)>16){window.__shMin=timeMin;__requestShadow()}
  if(window.__skyDateKey&&window.__shDateKey!==window.__skyDateKey){
    window.__shDateKey=window.__skyDateKey;__requestShadow()}
  (function(){ /* 阴影预算: 游戏里只罩人物周围140m, 影子才实; 主菜单罩全校 */
    var menu=(typeof mode==="undefined"||mode==="menu"), R=menu?205:(IS_PHONE?56:64);   /* 手机阴影罩再收一圈 (A149): 阴影遍少画远处投射体 */
    var cx=menu||typeof player==="undefined"?0:Math.round(player.position.x/24)*24;
    var cz=menu||typeof player==="undefined"?0:Math.round(player.position.z/24)*24;
    if(window.__shKey!==R+"|"+cx+"|"+cz){window.__shKey=R+"|"+cx+"|"+cz;
      sun.shadow.camera.left=-R;sun.shadow.camera.right=R;
      sun.shadow.camera.top=R;sun.shadow.camera.bottom=-R;
      sun.shadow.camera.updateProjectionMatrix();
      sun.target.position.set(cx,0,cz); window.__shC=[cx,cz];
      __requestShadow();}
  })();
  sun.color.copy(_c1.setHex(a.sun).lerp(_c2.setHex(b.sun),k));
  sun.intensity=mix("si")*((typeof weather!=="undefined"&&weather==="rain")?.42:
    (typeof weather!=="undefined"&&weather==="fog")?.36:1);   /* 雾里太阳只剩一团白光 */
  hemi.intensity=mix("hi")*(IS_PHONE?1.14:1.02);   /* 手机补环境漫反射 (A156) */
  window.__hemiBase=hemi.intensity; window.__sunBase=sun.intensity;  /* 雷闪逐帧叠加的底 (A57) */
  if(window.__flashF>0){   /* 夏日远雷闪 (A57): 天光抬一截, 压着亮度不刺眼 */
    hemi.intensity+=window.__flashF*.55;
    sun.intensity+=window.__flashF*.4;
    skyDome.material.uniforms.top.value.lerp(_c3.setHex(0xbcc8dc),window.__flashF*.45);
    skyDome.material.uniforms.hor.value.lerp(_c3.setHex(0xd4dce8),window.__flashF*.4);
  }
  renderer.toneMappingExposure=mix("exp");
  var lamp=mix("lamp");
  if(snow||(typeof weather!=="undefined"&&weather==="rain"))lamp=Math.max(lamp,.85);
  if(typeof weather!=="undefined"&&weather==="fog")lamp=Math.max(lamp,.9);   /* 雾天路灯不灭, 一盏盏晕在雾里 */
  window.__lampF=lamp; window.__sunEl=sp.el; window.__sunAz=sp.az;   /* 入夜逐盏点亮/鸟群归巢/彩虹云影读这些 */
  /* 共用材质的实例化灯泡统一调; 独立 mesh 的灯泡(高杆灯/标语杆/街灯)逐盏起辉,
     在 updateDuskLamps 里按各自门槛调, 这里不碰免得每 0.12s 闪一下 */
  lampBulbs.forEach(function(m){if(!m.isMesh)m.emissiveIntensity=Math.pow(lamp,.65)*2.4});
  if(window.__gateWarn)window.__gateWarn.forEach(function(m){m.emissiveIntensity=.25+lamp*2.6});
  if(window.__guardWin)window.__guardWin.emissiveIntensity=lamp*1.15;
  lampGlows.forEach(function(m){m.material.opacity=Math.pow(lamp,.6)*.55*(m.userData.gain||1);
    m.visible=glowVisible(m.userData.__near,lamp)});   /* 白天光晕整层不画 (A155), 距离条件 zoneLOD 记 */
  if(window.__nightWins){__nightWins.visible=lamp>.05;__nightWins.material.color.setScalar(.3+lamp*1.35)}   /* Basic 亮窗: 标量乘 instanceColor 的冷白/暖光逐窗色 */
  if(window.__trackMat)__trackMat.emissiveIntensity=lamp*.30;   /* 夜景照片: 高杆灯把球场照成翠绿条纹 (光池再叠近灯亮区) */
  if(window.__nightPools)window.__nightPools.forEach(function(m){   /* 高杆灯光池: 雪夜压低防爆白 */
    m.material.opacity=lamp*m.userData.gain*(snow?.35:1); m.visible=lamp>.03});
  if(window.__nightShadows)window.__nightShadows.forEach(function(m){ /* 行道树长影横过球场 */
    m.material.opacity=lamp*(snow?.4:.9); m.visible=lamp>.03});
  var D=Math.PI/180, az=sp.az*D, el=sp.el*D;
  var dir=_dirV.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
  /* 月亮按这一天的真实位置/月相走 (A41), 不再是太阳方位角旁的假满月 */
  var mp=(typeof moonPos==="function")?moonPos(timeMin):{el:40,az:180,phase:.5,illum:1};
  var maz=mp.az*D, mel=Math.max(mp.el,4)*D;
  var moonDir=_moonV.set(Math.sin(maz)*Math.cos(mel),Math.sin(mel),
    -Math.cos(maz)*Math.cos(mel)).normalize();
  if(sp.el>-3){
    sun.position.copy(dir).multiplyScalar(310);
    sun.position.y=Math.max(20,sun.position.y);
    if(window.__shC){sun.position.x+=window.__shC[0];sun.position.z+=window.__shC[1]}
  }else{
    sun.position.copy(moonDir).multiplyScalar(280);       /* 月光 */
    if(window.__shC){sun.position.x+=window.__shC[0];sun.position.z+=window.__shC[1]}
    sun.color.setHex(0x9db4d8);
    sun.intensity*=.45+.55*mp.illum*(mp.el>0?1:.35);      /* 朔月/月落夜更暗 */
  }
  if(typeof starPts!=="undefined"&&starPts){
    starPts.position.copy(camera.position);
    starPts.material.opacity=Math.max(0,Math.min(1,(-sp.el-3)/8))*
      ((typeof weather!=="undefined"&&(weather==="rain"||weather==="snow"||weather==="fog"))?.05:1);
    starPts.visible=starPts.material.opacity>.01;   /* 白天星点透明度 0 还占一次绘制 (A155) */
    moonSpr.visible=sp.el<7&&mp.el>-1&&mp.illum>.03&&
      !(typeof weather!=="undefined"&&weather==="fog");
    if(moonSpr.visible&&typeof drawMoonPhase==="function")drawMoonPhase(mp.phase);
    moonSpr.material.opacity=.4+.6*mp.illum;
    moonSpr.position.copy(camera.position).addScaledVector(moonDir,690);
    sunSpr.visible=sp.el>-2.5&&!(typeof weather!=="undefined"&&weather==="rain");
    sunSpr.position.copy(camera.position).addScaledVector(dir,690);
    sunSpr.material.opacity=(typeof weather!=="undefined"&&weather==="fog")?.34:
      sp.el<4?.95:.55;   /* 雾里太阳是毛玻璃后面的一团白 */
    sunSpr.material.color.setHex(sp.el<4?0xffa470:0xffe4b0);
  }
  __leds.forEach(function(t){t.offset.x=(elapsed*.05)%1});
  if(typeof birdFlock!=="undefined"){
    birdFlock.visible=sp.el>-7&&!(typeof weather!=="undefined"&&(weather==="rain"||weather==="fog"))&&!snow;   /* 黄昏降高归巢后再隐, 不半空消失; 雾里鸟不飞 */
    leafPts.visible=sp.el>-8&&!snow&&!(typeof weather!=="undefined"&&(weather==="rain"||weather==="fog"))&&
    !(typeof indoor!=="undefined"&&indoor)&&   /* 教室里不飘叶 (A158) */
    (window.__leafFall==null||window.__leafFall>.03);   /* 冬天不飘叶 (A37) */
  }
  clouds.forEach(function(c){c.children.forEach(function(m){
    m.material.opacity=(typeof weather!=="undefined"&&weather==="rain")?.96:
      (typeof weather!=="undefined"&&weather==="fog")?.9:.22+(1-lamp)*.7;
    m.material.color.setHex((typeof weather!=="undefined"&&weather==="rain")?0x707c88:
      (typeof weather!=="undefined"&&weather==="fog")?0xb8c0c8:
      sp.el<4&&sp.el>-8?0xf0b8c4:0xffffff);
  })});
  return lamp;
}

/* ============ 入夜时分: 路灯逐盏亮 + 窗灯逐间亮 (2026-12-23 继续做) ============
   旧版天一黑全校灯齐刷刷一起亮。真实校园是光控逐盏起辉: 每盏灯按位置
   定一个点亮门槛, 黄昏 lamp 因子爬升时一盏盏亮(带钠灯起辉闪烁约 0.9 秒),
   清晨反着逐盏熄。门槛最高 .78, 雪/雨 lamp 托底 .85 保证雪夜雨天全亮。
   光晕靠缩放逐盏出现(共用材质只调透明度), 独立灯泡 mesh 同步起辉;
   实例化灯泡共用材质统一渐亮。教学楼/宿舍窗灯逐间亮(缩放长出来)。 */
/* __duskHelpersStart */
function __duskHash(x,z){var qx=Math.floor(x/4),qz=Math.floor(z/4);
  var s=Math.sin(qx*127.1+qz*311.7)*43758.5453;return s-Math.floor(s)}
function __hash3(x,y,z){var s=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;
  return s-Math.floor(s)}
function lampThreshold(x,z){return .08+.7*__duskHash(x,z)}
function flickerFactor(age,seed){
  if(age>=.9)return 1;
  var st=Math.floor(Math.max(0,age)*14), s=Math.sin(st*12.9898+seed*78.233)*43758.5453;
  return (s-Math.floor(s))<.3?.12:(.5+.5*(Math.max(0,age)/.9));
}
function winFactor(lamp,th){var k=(lamp-th)/.06;
  if(k<=0)return 0; if(k>=1)return 1; return k*k*(3-2*k)}
/* 亮窗跟作息走 (A138): 以前窗灯只看天黑不黑, 熄灯后宿舍整栋还亮、
   凌晨食堂大玻璃还亮一半。现在每类楼按真实作息表 (02a schedule:
   早读 6:20/晚自习到 22:00/回寝 22:00-22:20/熄灯 22:20) 给一个
   亮着的比例: 晚自习教学楼全亮、熄灯后宿舍只剩零星、食堂饭点
   最亮、行政楼夜里只剩值班室。比例边缘 20 分钟渐变, 不齐刷刷。 */
function __winRamp(t,a,b){var k=(t-a)/(b-a);k=k<0?0:k>1?1:k;
  return k*k*(3-2*k)}
function __winBand(t,a,b,edge){
  return __winRamp(t,a-edge,a+edge)*(1-__winRamp(t,b-edge,b+edge))}
function nightWinKindFactor(kind,tMin){
  var t=((tMin%1440)+1440)%1440;
  if(kind==="teach")return .07+.93*__winBand(t,360,1330,20);
  if(kind==="corr")return .25+.75*__winBand(t,360,1330,20);
  if(kind==="lab")return .1+.7*__winBand(t,360,1230,20);
  if(kind==="dorm"){
    var morning=.7*__winBand(t,330,395,15);
    var evening=.85*__winBand(t,1040,1340,12);
    return Math.max(.08,morning,evening,.25*__winBand(t,395,1040,30));
  }
  if(kind==="canteen"){
    var meal=Math.max(__winBand(t,415,460,12),__winBand(t,700,755,12),
      __winBand(t,1040,1100,12));
    return Math.max(.06,meal,.3*__winBand(t,360,1200,30));
  }
  if(kind==="admin")return .22+.48*__winBand(t,480,1140,30);
  return 1;
}
/* 比例落到每扇窗: hash 在比例内才亮, 边缘一小段渐变不跳 */
function winKindGate(h,factor){
  if(factor>=1)return 1; if(factor<=0)return 0;
  var k=(factor-h+.04)/.08; k=k<0?0:k>1?1:k; return k*k*(3-2*k);
}
/* __duskHelpersEnd */
var __duskInit=false,__winLampLast=-1,__winKindKey="",__duskV=null,__duskM=null,__duskQ=null,__duskS=null;
var __duskSettled=false,__duskLampLast=-1,__duskTimeLast=-1e9;
function updateDuskLamps(dt){
  var lamp=window.__lampF==null?1:window.__lampF;
  /* A152: 白天 lamp=0/夜里 lamp=1 长时间不变, 逐盏灯+逐扇窗每帧
     重算纯白算。全部起辉/熄灭稳定且 lamp/作息没变就整轮跳过;
     黄昏爬升、熄灯/饭点比例变化时照常逐盏走。 */
  if(__duskInit&&__duskSettled&&Math.abs(lamp-__duskLampLast)<.001&&
     Math.abs((typeof timeMin!=="undefined"?timeMin:0)-__duskTimeLast)<.5)return;
  if(!__duskInit){
    __duskInit=true; __duskV=new THREE.Vector3();
    lampGlows.forEach(function(sp){
      sp.getWorldPosition(__duskV);
      var u=sp.userData;
      u.th=lampThreshold(__duskV.x,__duskV.z); u.seed=__duskHash(__duskV.x,__duskV.z)*10;
      u.base=sp.scale.x; u.on=lamp>u.th; u.f=u.on?1:0; u.onAt=elapsed-2;   /* 开局已是夜里不闪 */
    });
    lampBulbs.forEach(function(m){
      if(!m.isMesh)return;
      m.getWorldPosition(__duskV);
      var u=m.userData;
      u.th=lampThreshold(__duskV.x,__duskV.z); u.seed=__duskHash(__duskV.x,__duskV.z)*10;
      u.on=lamp>u.th; u.f=u.on?1:0; u.onAt=elapsed-2;
    });
  }
  var _settled=true;
  lampGlows.forEach(function(sp){
    var u=sp.userData, want=lamp>u.th;
    if(want&&!u.on){u.on=true;u.onAt=elapsed}
    if(!want)u.on=false;
    var target=want?1:0;
    u.f+=(target-u.f)*Math.min(1,dt*7);
    if(Math.abs(target-u.f)<.002)u.f=target;
    if(u.f!==target||(want&&elapsed-u.onAt<.95))_settled=false;
    var fl=want?flickerFactor(elapsed-u.onAt,u.seed):1;
    var s=Math.max(.001,u.base*u.f*fl);
    sp.scale.set(s,s,1);
  });
  var bulbI=Math.pow(lamp,.65)*2.4;
  lampBulbs.forEach(function(m){
    if(!m.isMesh)return;
    var u=m.userData, want=lamp>u.th;
    if(want&&!u.on){u.on=true;u.onAt=elapsed}
    if(!want)u.on=false;
    var target=want?1:0;
    u.f+=(target-u.f)*Math.min(1,dt*7);
    if(Math.abs(target-u.f)<.002)u.f=target;
    if(u.f!==target||(want&&elapsed-u.onAt<.95))_settled=false;
    m.material.emissiveIntensity=bulbI*u.f*(want?flickerFactor(elapsed-u.onAt,u.seed):1);
  });
  /* 窗灯逐间: lamp 或作息比例变了才重算实例矩阵, 静止时零开销。
     黄昏按门槛逐间亮 (A19), 熄灯/饭点按 kind 比例逐间灭 (A138)。 */
  if(window.__nightWins&&window.__nightWinBase){
    var __kf={},__kKey="";
    ["teach","corr","lab","dorm","admin","canteen"].forEach(function(k){
      __kf[k]=nightWinKindFactor(k,typeof timeMin!=="undefined"?timeMin:1200);
      __kKey+=Math.round(__kf[k]*50)+",";
    });
    if(Math.abs(lamp-__winLampLast)>.003||__kKey!==__winKindKey){
      __winLampLast=lamp; __winKindKey=__kKey;
      __duskM=__duskM||new THREE.Matrix4(); __duskQ=__duskQ||new THREE.Quaternion();
      __duskS=__duskS||new THREE.Vector3();
      var base=window.__nightWinBase;
      for(var i=0;i<base.length;i++){
        var a=base[i];
        var f=winFactor(lamp,.12+.62*__hash3(a[0],a[1],a[2]))*
          winKindGate(__hash3(a[2],a[0],a[1]),__kf[a[6]]==null?1:__kf[a[6]]);
        __duskM.compose(__duskV.set(a[0],a[1],a[2]),__duskQ,
          __duskS.set(a[3]*Math.max(f,.001),a[4]*Math.max(f,.001),a[5]));
        window.__nightWins.setMatrixAt(i,__duskM);
      }
      window.__nightWins.instanceMatrix.needsUpdate=true;
    }
  }
  __duskSettled=_settled; __duskLampLast=lamp;
  __duskTimeLast=(typeof timeMin!=="undefined"?timeMin:0);
}

/* ============ input ============ */
var keys={}, joyVec={x:0,y:0};
/*__inputPureStart*/
/* 身高真生效 (A108): 捏人 152-192cm, 眼高=身高-11cm (174->1.63 与旧值一致),
   名牌挂头顶上方 25cm, 第三人称注视点按身高比例缩放, 不再全员 174 机位。 */
function eyeHeightFor(hCm){var h=Math.max(152,Math.min(192,hCm||174));return h/100-.11}
function nameTagYFor(hCm){var h=Math.max(152,Math.min(192,hCm||174));return h/100+.25}
function focusYFor(hCm,base){var h=Math.max(152,Math.min(192,hCm||174));return base*h/174}
/* 摇杆死区 (A109): 拇指轻搭/回中抖动不让人物自己挪, 死区外重新映射到 0-1 不跳变 */
function joyDeadzone(x,y,dz){
  var len=Math.hypot(x,y); dz=dz==null?.12:dz;
  if(len<=dz||len===0)return{x:0,y:0};
  var s=Math.min(1,(len-dz)/(1-dz))/len;
  return{x:x*s,y:y*s};
}
/* 动作键连发判定 (A107): 按住不放只触发一次, 移动键/空格蓄力不受影响 */
function isActionKey(k){return k==="e"||k==="v"||k==="m"||k==="p"||k==="n"||k==="h"}
/* 焦点收尾 (A114): 鼠标/手指点过的按钮不留焦点, 免得回游戏按空格跳跃时
   把刚才的暂停/地图/模式按钮又触发一遍; 键盘 Tab+Enter 的点击 detail=0,
   不动焦点, 键盘导航照常。面板关掉后藏起来的输入框/按钮若还占着焦点,
   WASD 会被当成打字吞掉, 按键前先把这种幽灵焦点清掉。 */
function shouldBlurPointerButton(detail,tag){return detail>0&&tag==="BUTTON"}
function isTypingTarget(tag,hidden){
  return /^(INPUT|TEXTAREA|SELECT)$/.test(tag||"")&&!hidden}
function isHiddenFocusable(tag,hidden){
  return !!hidden&&/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(tag||"")}
/* 快捷键/面板守卫 (A116): Ctrl/Meta/Alt 组合键归浏览器和系统 (Ctrl+P 打印、
   Ctrl+V 粘贴不该顺手切视角/拍照); 暂停面板开着时只许 M 关地图、
   P 从暂停菜单进/出拍照, 其余动作键不隔着面板生效 (N 不能在事件面板后快进作息);
   滚轮只在真游戏中缩放镜头, 面板里滚动列表不顺带改机位, 白模有自己的滚轮。 */
function hasShortcutModifier(ctrl,meta,alt){return !!(ctrl||meta||alt)}
function pausedActionAllowed(k,mapOpen,pauseOpen,photoOn){
  if(k==="m")return !!mapOpen;
  if(k==="p")return !!(pauseOpen||photoOn);
  return false;
}
function wheelZoomAllowed(modeName,pausedNow,overlayOpen,massingNow){
  return modeName!=="menu"&&!pausedNow&&!overlayOpen&&!massingNow}
/* 空格键归谁 (A139): 以前空格无条件 preventDefault+跳跃, 键盘玩家
   Tab 到主菜单/面板按钮上按空格, 按钮永远激活不了 (Enter 才行)。
   现在聚焦在可见按钮上空格归按钮 (浏览器原生激活); HUD 触控钮是
   指针控件、没有 click 动作, 聚焦在它们身上空格仍是跳跃; 菜单/
   暂停/面板里没聚焦按钮时空格不跳也不滚页。 */
function spaceKeyAction(focusTag,focusId,focusHidden,modeName,pausedNow,overlayOpen){
  var touchBtn=focusId==="btnJump"||focusId==="btnAct"||
    focusId==="btnRun"||focusId==="btnBino";
  if(focusTag==="BUTTON"&&!focusHidden&&!touchBtn)return "button";
  if(modeName==="menu"||pausedNow||overlayOpen)return "none";
  return "jump";
}
/* 面板焦点圈 (A119): 键盘玩家在面板里按 Tab, 焦点会溜到面板后面的
   HUD 按钮上 (地图/暂停/摇杆按钮), 回车就隔着面板误触。面板开着时
   Tab 只在最上面一层里循环; 返回 -1 表示走浏览器自然顺序。 */
function trapFocusIndex(count,idx,shift){
  if(count<=0)return -1;
  if(idx<0)return shift?count-1:0;
  if(shift&&idx===0)return count-1;
  if(!shift&&idx===count-1)return 0;
  return -1;
}
/* 状态同步 (A144-A146): 人物显隐只由无人机/第一人称决定, 切视角、
   进楼、回菜单再进游戏都走同一判定; 关掉地图/暂停/生活后只要还有
   任一面板开着就仍暂停; Esc 在没有必须做决定的面板时先退拍照。 */
function playerVisibleFor(droneOn,firstPersonOn){
  return !droneOn&&!firstPersonOn}
function overlayPausedAfterClose(openCount){return openCount>0}
function escapePhotoAllowed(photoOn,blockingOpen){
  return !!photoOn&&!blockingOpen}
function shouldFocusTopOverlay(openCount,activeInsideTop){
  return openCount>0&&!activeInsideTop}
/*__inputPureEnd*/
function playerHCm(){return (typeof custom!=="undefined"&&custom.h)?custom.h:174}
function __activeHiddenFocusable(){
  var a=document.activeElement;
  if(!a||!a.closest)return null;
  return isHiddenFocusable(a.tagName,!!a.closest(".hidden"))?a:null;
}
function __anyOverlayOpen(){
  return !!document.querySelector(".overlay:not(.hidden)")}
document.addEventListener("click",function(e){
  var b=e.target&&e.target.closest?e.target.closest("button"):null;
  if(b&&shouldBlurPointerButton(e.detail,b.tagName))b.blur();
});
addEventListener("keydown",function(e){
  if(e.isComposing)return; /* 中文输入法组词中, 按键归输入法不归游戏 */
  var ghost=__activeHiddenFocusable();
  if(ghost)ghost.blur();
  if(e.key==="Escape"){
    e.preventDefault(); resetTransientInput();
    if(typeof massing!=="undefined"&&massing&&typeof toggleMassing==="function"){
      toggleMassing(false); return;
    }
    escapeOverlay();
    var ae=document.activeElement;
    if(ae&&ae.blur&&ae!==document.body)ae.blur();
    return;
  }
  if(e.key==="Tab"){
    var ovs=document.querySelectorAll(".overlay:not(.hidden)");
    if(ovs.length){
      var top=ovs[ovs.length-1];
      var els=Array.prototype.filter.call(
        top.querySelectorAll("button,input,textarea,select,[tabindex]"),
        function(el){return !el.disabled&&el.tabIndex>=0&&
          !el.closest(".hidden")&&el.getClientRects().length});
      var ti=trapFocusIndex(els.length,els.indexOf(document.activeElement),e.shiftKey);
      if(ti>=0){e.preventDefault(); els[ti].focus()}
    }
    return;
  }
  var act=document.activeElement;
  if(act&&isTypingTarget(act.tagName,!!(act.closest&&act.closest(".hidden"))))
    return; /* 留言/粘码打字时别走路 */
  if(hasShortcutModifier(e.ctrlKey,e.metaKey,e.altKey))return;
  if(typeof massing!=="undefined"&&massing)return; /* 白模只转机位, 不隔层操作游戏 */
  keys[e.key.toLowerCase()]=true;
  if(e.key===" "){
    var __sa=spaceKeyAction(act&&act.tagName,act&&act.id,
      !!(act&&act.closest&&act.closest(".hidden")),
      mode,paused,__anyOverlayOpen());
    if(__sa==="button")return;      /* 空格激活聚焦按钮, 不抢 (A139) */
    e.preventDefault();
    if(__sa==="jump"&&!e.repeat)jump();
  }
  if(mode==="menu")return;
  var k=e.key.toLowerCase();
  if(k.indexOf("arrow")===0)e.preventDefault(); /* 方向键走路时别滚页面/面板 */
  if(e.repeat&&isActionKey(k))return; /* 按住 M/V/E 不连发: 地图不闪、视角不狂切、互动不刷屏 */
  if(paused&&isActionKey(k)&&!pausedActionAllowed(k,
      !$("mapOverlay").classList.contains("hidden"),
      !$("pauseOverlay").classList.contains("hidden"),
      document.body.classList.contains("photo")))return;
  if(k==="e")interact();
  if(k==="v")toggleView();
  if(k==="m")toggleMap();
  if(k==="p")togglePhoto();
  if(k==="n")skipToNext();
  if(k==="h"&&mode==="gao")setStatsOff(!$("statsWrap").classList.contains("off"));
});
addEventListener("keyup",function(e){keys[e.key.toLowerCase()]=false;
  if(e.key===" ")jumpRelease()});
function startJump(){
  pose=null;
  var spd=Math.hypot(_pv.x,_pv.z);                    /* 按起跳速度选动作套 */
  jumpAnim.kind=spd<1.3?"stand":(spd<4.6?"run":"sprint");
  /* 抽签袋轮换 (2026-12-23 用户反馈: 奔跑跳只有一套、总举同一只手):
     跑跳4套 (单臂上摆/双臂上摆/收腿跨/双臂后摆收腹)、冲刺2套、原地2套,
     一袋抽完才重洗, 不会连着同一套; 每套再随机左右镜像, 起跳腿和举手侧都换。 */
  var _counts={stand:2,run:4,sprint:2};
  jumpAnim.bags=jumpAnim.bags||{};
  var _bag=jumpAnim.bags[jumpAnim.kind];
  if(!_bag||!_bag.length){
    _bag=[]; for(var _i=0;_i<_counts[jumpAnim.kind];_i++)_bag.push(_i);
    for(var _j=_bag.length-1;_j>0;_j--){var _r=(Math.random()*(_j+1))|0;
      var _tmp=_bag[_j];_bag[_j]=_bag[_r];_bag[_r]=_tmp}
    /* 袋与袋交界也不连抽同一套: 新袋顶与上一套撞了就跟袋底换 */
    jumpAnim.lastVar=jumpAnim.lastVar||{};
    if(_bag.length>1&&_bag[_bag.length-1]===jumpAnim.lastVar[jumpAnim.kind]){
      var _t2=_bag[0];_bag[0]=_bag[_bag.length-1];_bag[_bag.length-1]=_t2}
    jumpAnim.bags[jumpAnim.kind]=_bag;
  }
  jumpAnim.variant=_bag.pop();
  jumpAnim.lastVar=jumpAnim.lastVar||{};
  jumpAnim.lastVar[jumpAnim.kind]=jumpAnim.variant;
  jumpAnim.mirror=Math.random()<.5;
  /* 蓄力: 原地跳蹲得深久一点, 跑跳单脚点地、冲刺几乎不停步, 不拖手感 */
  jumpAnim.preDur=jumpAnim.kind==="stand"?.12:(jumpAnim.kind==="run"?.07:.05);
  jumpAnim.pre=jumpAnim.preDur; jumpAnim.land=0;
  jumpAnim.held=true; jumpAnim.cut=false; jumpAnim.buffer=0; jumpAnim.coyote=0;
}
function jump(){
  if(mode==="menu"||paused||flying||jumpAnim.pre>0||
     (typeof massing!=="undefined"&&massing))return;
  if(airborne){
    jumpAnim.held=true;
    if(jumpAnim.coyote>0){airborne=false; velY=0; startJump()}  /* 刚走出台边一瞬还能蹬出去 */
    else jumpAnim.buffer=.15;                                   /* 落地前先按了, 一沾地就起跳 */
    return;
  }
  startJump();
}
function jumpRelease(){
  jumpAnim.held=false;
  /* 按住跳得高、轻点小跳: 上升中松手就收力, 跳多高由手决定 */
  if(airborne&&!jumpAnim.cut&&velY>2.4){velY*=.52; jumpAnim.cut=true}
}
var drag=null;
var observing=false;   /* 第三人称按住右键举望远镜看风景, 其他人称无此状态 */
var __resetJoystick=null, __binoPointerId=null;
/* 瞬时输入收尾 (A115): 失焦/切后台/按 Esc 时, 键盘、拖镜、摇杆、跳跃按住、
   飞行升降、望远按钮一起松开。旧版只清键盘, 手机按着摇杆切出去再回来
   人会自己走、按着跳回来跳满高、飞行升降也粘住。奔跑是点按开关, 不清。 */
function resetTransientInput(){
  keys={}; observing=false; drag=null; __binoPointerId=null;
  joyVec.x=joyVec.y=0;
  if(__resetJoystick)__resetJoystick();
  if(typeof jumpAnim!=="undefined"&&jumpAnim&&jumpAnim.held)jumpRelease();
  window.flyUp=false; window.flyDown=false;
  var b=$("btnBino"); if(b)b.classList.remove("on");
}
/* 鼠标锁定体验 (A147): 以前只有没锁时底部有一行小提示, 真锁上后
   画面上没有任何字说怎么放出来, 电脑玩家不知道按 Esc。进游戏先
   在顶栏下方露几秒「点画面锁定 / Esc 释放」, 第一次真锁上再露
   几秒「按 Esc 释放鼠标」, 都不挡画面、自己消失; 打开任何面板
   立刻释放 (MutationObserver + 看门狗双保险), 关掉面板点画面
   重新锁定; Esc 自己释放后留 1.8 秒宽限, 这期间点画面只拖动
   转视角、不抢回锁定, 免得想点右上角按钮点偏了又被锁回去
   (也正好盖住浏览器 Esc 后约1秒的重新锁定冷却)。面板打开的
   程序释放不设宽限, 关面板马上点画面就能锁。 */
var __lockGraceUntil=0, __lockIntentional=false, __lockHinted=false, __lockToastTimer=null;
function showLockToast(html,ms){
  var el=$("lockToast"); if(!el||!matchMedia("(pointer:fine)").matches)return;
  el.innerHTML=html; el.classList.add("on");
  if(__lockToastTimer)clearTimeout(__lockToastTimer);
  __lockToastTimer=setTimeout(function(){el.classList.remove("on")},ms||4000);
}
function hideLockToast(){ var el=$("lockToast");
  if(__lockToastTimer){clearTimeout(__lockToastTimer);__lockToastTimer=null}
  if(el)el.classList.remove("on"); }
function showLockEntryHint(){
  if(typeof camMode!=="undefined"&&camMode!==0)return;
  showLockToast("<b>点画面</b>锁定鼠标转视角 · 锁定后按 <b>Esc</b> 释放鼠标",5200);
}
function unlockMouse(){ observing=false; __binoPointerId=null;
  var b=$("btnBino"); if(b)b.classList.remove("on");
  hideLockToast();
  if(document.pointerLockElement){__lockIntentional=true;document.exitPointerLock()} }
function lockMouse(){
  if(typeof camMode==="undefined"||camMode!==0||mode==="menu"||paused)return;
  if(!matchMedia("(pointer:fine)").matches||document.pointerLockElement)return;
  if(document.body.classList.contains("photo"))return;
  if(__anyOverlayOpen())return;                 /* 面板开着不锁, 光标留给选项 */
  if(performance.now()<__lockGraceUntil)return; /* Esc 宽限内不抢回 (A147) */
  try{var _pl=renderer.domElement.requestPointerLock(); if(_pl&&_pl.catch)_pl.catch(function(){})}catch(_e){}
}
renderer.domElement.addEventListener("pointerdown",function(e){
  /* GTA式PC手感: 第三人称点画面锁定鼠标, 移动鼠标直接转视角(Esc退出); 其他人称不锁, 保持拖动 */
  if(e.button===2){
    if(typeof camMode!=="undefined"&&camMode===0&&mode!=="menu"&&!paused&&
       !document.body.classList.contains("photo")){ observing=true; lockMouse(); }
    return;
  }
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  lockMouse();
});
renderer.domElement.addEventListener("contextmenu",function(e){
  if(mode!=="menu")e.preventDefault();   /* 右键是望远镜, 不弹浏览器菜单 */
});
addEventListener("mousemove",function(e){
  if(!document.pointerLockElement||typeof camMode==="undefined"||camMode!==0||mode==="menu"||paused)return;
  var _bf=(typeof binoFov!=="undefined"?binoFov:25)/60;
  var _sens=observing?.0026*_bf:.0026;   /* 望远镜倍率越高转得越慢, 远景不飘 */
  yaw-=e.movementX*_sens;
  pitch=Math.max(observing?-.55:-.32,Math.min(observing?1.25:1.15,
    pitch+e.movementY*(observing?.0022*_bf:.0022)));  /* 举镜时可仰看楼顶/俯看操场 */
  if(typeof camManualAt!=="undefined")camManualAt=performance.now()/1000;
});
document.addEventListener("pointerlockchange",function(){
  if(document.pointerLockElement){
    __lockIntentional=false; __lockGraceUntil=0;
    if(!__lockHinted){__lockHinted=true;
      showLockToast("鼠标已锁定转视角 · 按 <b>Esc</b> 释放鼠标",4200)}
    return;
  }
  observing=false;
  /* 不是程序释放的 (Esc/浏览器收回) 才设宽限, 防点偏误锁 (A147) */
  if(!__lockIntentional)__lockGraceUntil=performance.now()+1800;
  __lockIntentional=false;
});
addEventListener("blur",resetTransientInput);
/* 切后台收尾: 松开全部瞬时输入 (A115), 停环境声; 回来重置帧时钟,
   不让隐藏期间的长间隔污染帧率统计、也不一回来就窜一步。 */
var __audioWasRunning=false;
document.addEventListener("visibilitychange",function(){
  resetTransientInput();
  try{
    if(document.hidden){
      __audioWasRunning=!!(AC&&AC.state==="running");
      if(__audioWasRunning)AC.suspend();
    }else{
      if(typeof last!=="undefined")last=performance.now();
      if(typeof __qLast!=="undefined")__qLast=0;
      if(__audioWasRunning&&AC&&AC.state!=="running")AC.resume();
      __audioWasRunning=false;
    }
  }catch(e){}
});
/* 锁定看门狗: 弹事件/地图/生活/拍照/结算等面板时必须释放鼠标, 否则光标被困住点不了选项;
   顺带维护锁定提示与望远镜遮罩的显隐。面板大多置 paused=true, 一处兜底全覆盖。 */
setInterval(function(){
  var inGame=typeof camMode!=="undefined"&&mode!=="menu";
  var overlayOpen=__anyOverlayOpen();
  var massingOn=typeof massing!=="undefined"&&massing;
  if(document.pointerLockElement&&(!inGame||paused||camMode!==0||overlayOpen||massingOn||
     document.body.classList.contains("photo")))unlockMouse();
  var hint=$("lockHint");
  if(hint){
    hint.classList.toggle("hidden",!(inGame&&camMode===0&&!paused&&!overlayOpen&&!massingOn&&
      !document.pointerLockElement&&!document.body.classList.contains("photo")&&
      matchMedia("(pointer:fine)").matches));
    /* Esc 宽限内如实说稍等, 不让人以为点画面坏了 (A147) */
    var tx=performance.now()<__lockGraceUntil?
      "鼠标已释放 · 稍等一下再<b>点画面</b>重新锁定":
      "<b>点画面</b>锁定鼠标转视角 · 按住<b>右键</b>望远镜 · <b>Esc</b> 释放鼠标";
    if(hint.__tx!==tx){hint.__tx=tx;hint.innerHTML=tx}
  }
  if(observing&&(!inGame||paused||camMode!==0||document.body.classList.contains("photo"))){
    observing=false; __binoPointerId=null;
    var bb2=$("btnBino"); if(bb2)bb2.classList.remove("on");
  }
  var bb=$("btnBino"); if(bb)bb.style.display=(inGame&&camMode===0)?"":"none";   /* 望远只给第三人称 */
  if(typeof binoFxUpdate==="function")binoFxUpdate();   /* 面板弹出/暂停时遮罩立刻收掉, 不糊在选项上 */
},160);
/* 面板一开立刻放鼠标 (A147): 不等看门狗那 160ms, 事件/地图/暂停
   弹出来光标马上能点选项; 关掉面板后点画面重新锁定。 */
if(window.MutationObserver){
  var __lockOverlayObserver=new MutationObserver(function(){
    if(document.pointerLockElement&&__anyOverlayOpen())unlockMouse();
  });
  document.querySelectorAll(".overlay").forEach(function(ov){
    __lockOverlayObserver.observe(ov,{attributes:true,attributeFilter:["class"]});
  });
}
addEventListener("pointermove",function(e){
  if(!drag||e.pointerId!==drag.id)return;
  var _dx=e.clientX-drag.x, _dy=e.clientY-drag.y;
  if(fakeLand){var _t=_dx; _dx=_dy; _dy=-_t}
  var _bs=observing?Math.max(.35,(typeof binoFov!=="undefined"?binoFov:25)/60):1;   /* 举镜滑动转头放慢, 倍率越高越慢 */
  yaw-=_dx*.0052*_bs;
  pitch=Math.max(observing?-.55:(typeof camMode!=="undefined"&&camMode===0)?-.32:-.12,
    Math.min(observing?1.25:1.15,pitch+_dy*.004*_bs));   /* 举镜可仰看楼顶/俯看操场, 与鼠标锁定一致 */
  if(typeof camManualAt!=="undefined")camManualAt=performance.now()/1000;
  drag.x=e.clientX; drag.y=e.clientY;
});
addEventListener("pointerup",function(e){
  if(e.button===2)observing=false;
  if(drag&&e.pointerId===drag.id)drag=null});
/* 多指各管各的 (A115): 摇杆/拖镜那根手指被系统取消, 不连带放下另一只手
   按着的望远镜; 只有望远按钮本身或右键取消才放镜。 */
addEventListener("pointercancel",function(e){
  if(drag&&e.pointerId===drag.id)drag=null;
  if(e.pointerId===__binoPointerId||(e.pointerType==="mouse"&&e.button===2)){
    observing=false; __binoPointerId=null;
    var b=$("btnBino"); if(b)b.classList.remove("on");
  }
});
addEventListener("wheel",function(e){
  if(!wheelZoomAllowed(mode,paused,__anyOverlayOpen(),
      typeof massing!=="undefined"&&massing))return;
  if(observing&&typeof camMode!=="undefined"&&camMode===0){
    /* 举镜时滚轮调倍率: FOV 36(约1.7x)..15(约4x), 默认25(约2.4x) */
    binoFov=Math.max(15,Math.min(36,binoFov+e.deltaY*.02));
    var _m=$("binoMag"); if(_m)_m.textContent=(60/binoFov).toFixed(1)+"×";
  }else camDist=Math.max(5,Math.min(22,camDist+e.deltaY*.012));
},{passive:true});
/* joystick */
(function(){
  var joy=$("joy"),knob=$("knob"),active=null;
  function set(e){
    var r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    var dx=e.clientX-cx,dy=e.clientY-cy;
    if(fakeLand){var _t2=dx; dx=dy; dy=-_t2}
    var len=Math.hypot(dx,dy),max=(fakeLand?r.height:r.width)/2-8;
    if(len>max){dx*=max/len;dy*=max/len}
    knob.style.transform="translate("+dx+"px,"+dy+"px)";
    var _jd=joyDeadzone(dx/max,dy/max); joyVec.x=_jd.x; joyVec.y=_jd.y;
  }
  joy.addEventListener("pointerdown",function(e){active=e.pointerId;
    try{joy.setPointerCapture(e.pointerId)}catch(_e){} set(e);e.stopPropagation()});
  joy.addEventListener("pointermove",function(e){if(e.pointerId===active)set(e)});
  function end(e){if(e.pointerId===active){active=null;joyVec.x=joyVec.y=0;knob.style.transform=""}}
  __resetJoystick=function(){active=null;joyVec.x=joyVec.y=0;knob.style.transform=""};
  joy.addEventListener("pointerup",end); joy.addEventListener("pointercancel",end);
  joy.addEventListener("lostpointercapture",end);
})();
/* 按住类按钮都抓指针 (A115): 手指滑出按钮再松开, 松手事件也回到按钮,
   跳跃不会粘成满高、飞行不会一直升降。 */
$("btnJump").addEventListener("pointerdown",function(e){e.preventDefault();
  try{this.setPointerCapture(e.pointerId)}catch(_e){} jump()});
$("btnJump").addEventListener("pointerup",function(e){e.preventDefault();jumpRelease()});
$("btnJump").addEventListener("pointercancel",function(){jumpRelease()});
$("btnJump").addEventListener("lostpointercapture",function(){jumpRelease()});
$("btnAct").addEventListener("pointerdown",function(e){e.preventDefault();interact()});
function syncRunToggle(){
  var b=$("btnRun"); if(!b)return;
  b.style.background=runToggle?"rgba(232,192,122,.85)":"";
  b.style.color=runToggle?"#16233c":"";
  b.setAttribute("aria-pressed",runToggle?"true":"false");
}
$("btnRun").onclick=function(){runToggle=!runToggle;syncRunToggle()};
syncRunToggle();
/* 手机举望远镜: 按住「望远」不放, 另一只手右半屏滑动看风景, 松开放下; 只给第三人称 */
(function(){
  var b=$("btnBino"); if(!b)return;
  function down(e){ e.preventDefault(); e.stopPropagation();
    if(typeof camMode!=="undefined"&&camMode===0&&mode!=="menu"&&!paused&&
       !document.body.classList.contains("photo")){
      observing=true; __binoPointerId=e.pointerId; b.classList.add("on");
      try{b.setPointerCapture(e.pointerId)}catch(_e){} } }
  function up(e){
    if(__binoPointerId!=null&&e.pointerId!==__binoPointerId)return;
    observing=false; __binoPointerId=null; b.classList.remove("on"); }
  b.addEventListener("pointerdown",down);
  b.addEventListener("pointerup",up); b.addEventListener("pointercancel",up);
  b.addEventListener("lostpointercapture",up);
  b.addEventListener("contextmenu",function(e){e.preventDefault()});
  function zoom(d){ return function(e){ e.preventDefault(); e.stopPropagation();
    if(typeof binoFov==="undefined")return;
    binoFov=Math.max(15,Math.min(36,binoFov+d));
    var m=$("binoMag"); if(m)m.textContent=(60/binoFov).toFixed(1)+"×"; } }
  $("binoIn").addEventListener("pointerdown",zoom(-3));
  $("binoOut").addEventListener("pointerdown",zoom(3));
  if(document.body.classList.contains("touch")){ var h=$("binoHow");
    if(h)h.textContent="右侧＋/－调倍率 · 松开「望远」放下"; }
})();

/* ============ actions ============ */
function nearMedal(){
  var best=null,bd=4.2;
  medals.forEach(function(m){if(m.got)return;
    var d=Math.hypot(player.position.x-m.def.x,player.position.z-m.def.z);
    if(d<bd){bd=d;best=m}});
  return best;
}
function medalCount(){return medals.filter(function(m){return m.got}).length}
function interact(){
  if(mode==="menu"||paused)return;
  var a=currentAct();
  if(a&&a.medal){
    var m=a.medal;
    m.got=true; m.g.visible=false; chime([784,988,1319]);
    $("medalN").textContent=medalCount()+"/14";
    if(medalCount()===14)toast("十四枚纪念章，集齐了","从东校门到西看台，从特快办公室到零食小山——这个校园你又走完了一遍。",true);
    else toast("纪念章 · "+m.def.n,m.def.t+"（"+medalCount()+"/14）",true);
    stats.mood=Math.min(100,stats.mood+4); recordLifeMedal(); renderStats(); checkAch(); return;
  }
  if(a&&a.fn){a.fn();return}
  if(mode==="gao")tryTask(true);
}

function tryTask(manual){
  if(dayOver||taskIdx>=schedule.length)return;
  var s=schedule[taskIdx], ep=effPos();
  var d=Math.hypot(ep.x-s.x,ep.z-s.z);
  if(s.alt)d=Math.min(d,Math.hypot(ep.x-s.alt.x,ep.z-s.alt.z));
  if(d>8.5)return;
  if(timeMin<s.t-20){ if(manual)toast("还没到时间",fmt(s.t)+" 才"+s.n+"，可以先逛逛、进楼看看，或把时间调快。"); return; }
  var late=taskIdx>0&&timeMin>s.t+12&&/节|早读|周测/.test(s.n)&&timeMin>leaveUntil;   /* 第一天早读不记迟到, 新手先认路 */
  var wasBreak=s.n==="大课间";
  ensureStats();
  Object.keys(s.fx).forEach(function(k){
    stats[k]=k==="money"?Math.max(0,(stats[k]||0)+s.fx[k]):Math.max(0,Math.min(100,(stats[k]||0)+s.fx[k]))});
  if(campaign){campaign.social=stats.social;campaign.money=stats.money}
  stats.mood=Math.min(100,stats.mood+3);
  var wrongNote="";
  if(!s.exam&&/节|早读/.test(s.n)){
    /* 上课涨学力, 效率看状态: 睡饱吃饱心情好才学得进去, 疲劳饥饿打折 */
    var eff=Math.max(.25,Math.min(1.25,.55+stats.sleep/220+stats.mood/330-stats.fatigue/260-stats.hunger/420));
    stats.study=Math.min(100,(stats.study||0)+.16*eff*(s.subjK||1));
    if(campaign)campaign.study=stats.study;
    if(s.subj){
      subjGain(s.subj,.55*eff*(s.subjK||1));
      if(eff<.55||stats.fatigue>82){
        addWrong(s.subj,1);
        wrongNote=" 状态太差，这节有道题没听懂——"+s.subj+"错题本 +1，记得在「校园生活」里订正。";
      }
    }
  }
  doneCount++; taskIdx++; chime([659,880]);
  recordLifeTask(s);
  toast(s.n+(s.subj?" · "+s.subj:"")+" · 完成",s.say+wrongNote); stateWarn();
  renderStats();
  if(s.exam)onExamDone(s);
  if(taskIdx>=schedule.length){finishDay();return}
  if(s.exam){/* 考试事件已弹, 不再叠迟到/跑操 */}
  else if(wasBreak){
    showEvent("大课间跑操","各班方块已经集合，队前红底黄字的班旗举得老高，橙马甲的体育老师掐着表。<br><br>口号声从操场这头传到那头。",
      [{label:"跟着队伍跑完",sub:"疲劳 +7 · 心情 +8",fn:function(){
          stats.fatigue=Math.min(100,stats.fatigue+7);stats.mood=Math.min(100,stats.mood+8);
          toast("跑完了",(myClass?myClass+"班":"大家")+"的口号最响。回教室的路上全是汗味和笑声。");}},
       {label:"在后面划水",sub:"疲劳 +2 · 可能被点名",fn:function(){
          stats.fatigue=Math.min(100,stats.fatigue+2);
          if(Math.random()<.4){stats.mood=Math.max(0,stats.mood-4);
            toast("被橙马甲点名了","「后面那个，胳膊摆起来！」全班都回头。");}
          else toast("划水成功","步子小一点，口号喊大一点，谁也没发现。");}},
       {label:"计时跑一圈",sub:"去金圈那儿冲一圈",fn:function(){startRace()}}]);
  }else if(maybeDayEvent(s)){
    /* 随机事件已弹 */
  }else if(late){
    lateCount++;
    showEvent("迟到了","推门的时候全班都抬起头。老师看了眼挂钟：「"+fmt(timeMin)+"。走廊里站五分钟，清醒清醒。」",
      [{label:"走廊罚站五分钟",sub:"心情 -5 · 站着把题听了",fn:function(){
          stats.mood=Math.max(0,stats.mood-5);
          toast("罚站结束","白柱、栏板金字、院子里的树池——这五分钟看得格外清楚。");}},
       {label:"解释两句",sub:"一半机会直接进班",fn:function(){
          if(Math.random()<.5)toast("放你进去了","「下不为例。回座位。」");
          else{stats.mood=Math.max(0,stats.mood-6);toast("解释无效","「理由留着早读说。先站着。」");}
          renderStats();}}]);
  }
}

function finishDay(){
  dayOver=true; marker.visible=false;
  ensureCampaign(); ensureStats(); ensureLife();
  if(life.day===campaign.day){
    life.progress.healthy=(stats.sleep>=42&&stats.fatigue<=78&&stats.hunger<=78)?1:0;
    checkLifeGoals(true);
  }
  campaign.study=stats.study||campaign.study;
  campaign.social=stats.social; campaign.money=stats.money;
  campaign.totalDone+=doneCount; campaign.totalLate+=lateCount;
  life.daysDone=(life.daysDone||0)+1;
  if(seasonForDay(campaign.day).wx==="snow")life.snowDay=1;
  if(!lateCount)life.noLateDays=(life.noLateDays||0)+1;
  campaign.carry={sleep:stats.sleep,mood:stats.mood};
  var who={boy:"男生住校生",girl:"女生住校生",commuter:"走读生"}[identity];
  var day=campaignDay(), isFinal=campaign.day>=CAMPAIGN_DAYS.length-1;
  var score=Math.round(Math.max(0,Math.min(100,
    doneCount/schedule.length*58+stats.mood*.14+stats.sleep*.1+
    (100-stats.fatigue)*.07+(100-stats.hunger)*.07+medalCount()*.6+
    lifeGoalsDone()*3-lateCount*2.5)));
  var grade=score>=90?"S":score>=78?"A":score>=64?"B":score>=48?"C":"D";
  if(score>(life.bestDay||0))life.bestDay=score;
  setTimeout(function(){checkAch()},1600);   /* 等结算面板先出来, 成就提示排在后面 */
  var title={S:"卷王本王",A:"稳稳的一天",B:"有惊无险",C:"勉强跟上",D:"重生第一天，先活下来"}[grade];
  var diaryPage=recordDiary(score,grade,title);
  if(isFinal){
    /* 高考算法: 学力分55% + 历次考试均分30% + 临场状态分15%, 缺考每场-15 */
    var priors=campaign.exams.filter(function(e){return e.name!=="高考"});
    var avg=priors.length?priors.reduce(function(a,e){return a+e.score},0)/priors.length:studyScore();
    var gk=Math.round(Math.max(0,Math.min(750,
      studyScore()*.55+avg*.30+stateScore()*.15+lifeBonus()-campaign.missedExams*15)));
    var ending=gk>=600?["金榜题名","分数够得着心仪的大学。查分那天全家围着手机，妈妈先哭了——这一世，没白重来。"]:
      gk>=500?["稳稳上岸","稳稳过线，志愿表填得踏踏实实。开学前去学校门口的牌坊下站了站：三年，就这么过来了。"]:
      gk>=400?["有惊无险","擦着线进了本科。谈不上圆满，但每一分都是自己一节节课熬出来的，认了，也值了。"]:
      ["复读，还是远方","分数不如意。复读一年再战，还是先去远方看看——这一世的故事没写完，选择权在你手里。"];
    campaign.finished=true; campaign.gk=gk; campaign.postStage="choose";
    $("endTitle").textContent="高考放榜 · "+ending[0];
    $("endTx").innerHTML=
      "<span style='font-family:Georgia,serif;font-size:56px;color:#f2c94c;line-height:1.1'>"+gk+"</span>"+
      "<span style='font-size:20px;color:#e8c07a'> 分 / 750 · "+ending[0]+"</span><br>"+ending[1]+"<br>"+
      "<span style='font-size:12.5px'>算法：学力分 "+Math.round(studyScore())+"（学力 "+Math.round(stats.study)+"）×55% + 历次考试均分 "+
      Math.round(avg)+"×30% + 临场状态分 "+Math.round(stateScore())+"×15%"+
      (lifeBonus()?" + 校园生活加成 "+lifeBonus():"")+
      (campaign.missedExams?" − 缺考 "+campaign.missedExams+" 场×15":"")+"<br>"+
      (campaign.exams.length?"考试记录："+campaign.exams.map(function(e){return escHtml(e.name)+" "+e.score}).join(" · ")+"<br>":"")+
      "从开学到高考，赶上了 "+campaign.totalDone+" 个作息节点，迟到 "+campaign.totalLate+" 次，人缘 "+Math.round(stats.social)+"，手里 ¥"+Math.round(stats.money)+"，纪念章 "+medalCount()+"/14"+
      (medalCount()>=10?"——校园的每个角落，你都替这一世记住了。":"。")+"</span>";
    $("endTx").innerHTML+="<br><span style='font-size:12.5px'>日记最后一页写好了：《"+escHtml(diaryPage.title)+"》，一共 "+life.diary.length+" 页，在「校园生活」里能从头翻。</span>";
    $("endTx").innerHTML+="<br><b style='color:#f2c94c'>接下来自己选：填志愿、复读、打工、创业——结局开放，一路走到大一开学。</b>";
    $("btnAgain").textContent="查分之后 · 选这个夏天怎么过";
  }else{
    var next=CAMPAIGN_DAYS[campaign.day+1];
    $("endTitle").textContent=day.label+" · 熄灯了";
    $("endTx").innerHTML=
      "<span style='font-family:Georgia,serif;font-size:52px;color:#f2c94c;line-height:1.1'>"+score+"</span>"+
      "<span style='font-size:20px;color:#e8c07a'> 分 · "+grade+" · "+title+"</span><br>"+
      who+"的一天：赶上了 <b style='color:#f2c94c'>"+doneCount+" / "+schedule.length+"</b> 个作息节点"+
      (lateCount?"，迟到 "+lateCount+" 次":"，一次没迟到")+"。<br>"+
      "学力 "+Math.round(stats.study)+" · 心情 "+Math.round(stats.mood)+" · 睡眠 "+Math.round(stats.sleep)+
      " · 疲劳 "+Math.round(stats.fatigue)+" · 饥饿 "+Math.round(stats.hunger)+" · 纪念章 "+medalCount()+"/14<br>"+
      "科目短板 <b style='color:#e8a13a'>"+weakestSubj().n+"</b>（掌握度 "+Math.round(subjMastery(weakestSubj().n))+
      "）· 错题本还剩 "+wrongTotal()+" 道 · 已订正 "+life.fixed+" 道<br>"+
      "今日小目标 "+lifeGoalsDone()+"/"+life.goals.length+" · 生活点 "+life.points+
      " · 朋友 "+friendCount()+" 位（校园生活面板里能看）<br>"+
      (campaign.exams.length?"已考："+campaign.exams.map(function(e){return escHtml(e.name)+" "+e.score+"分"}).join(" · ")+
        " · 最新位置估算约前 "+latestExamReport().topPct+"%（成绩单在「校园生活」里）<br>":"")+
      "下一站：<b style='color:#f2c94c'>"+next.label+"</b>（"+seasonForDay(campaign.day+1).name+" · "+
      seasonForDay(campaign.day+1).wxName+"，中间几周日常由你选怎么过）"+
      (next.exam?"，"+(next.exam.t===580?"上午第三节":"下午第三节")+"去实验楼"+next.exam.name+"——今晚早点睡，状态也是分数。":"，照常上课攒学力。")+
      "<br><span style='font-size:12.5px'>日记新添一页：《"+escHtml(diaryPage.title)+"》（共 "+life.diary.length+" 页），在「校园生活」里能翻。</span>";
    $("btnAgain").textContent="过完这段时间 · 进入"+next.label;
  }
  setTimeout(function(){$("endOverlay").classList.remove("hidden");paused=true},900);
}

var camMode=0;   /* 0 越肩跟随(GTA式) 1 近景过肩 2 第一人称 3 高空俯瞰, 四种保留 */
var CAM_MODES=["越肩跟随","近景过肩","第一人称","高空俯瞰"];
/* GTA式镜头 rig: 朝向/俯仰平滑跟随(转身时镜头滞后半拍)、注视点平滑、
   奔跑摆动相位与幅度、景深暗角强度。传送/进室内时吸附, 不甩镜头。 */
var camYaw=null, camPitchS=null, lookS=null, bobPhase=0, swayAmt=0, dofAmt=0;
var camManualAt=-9, sprintAmt=0, camYS=null, landDip=0, wasAirborne=false, velS={x:0,z:0};  /* 第三人称专用: 手动转镜时刻/冲刺量/镜头高度平滑/落地缓冲/速度预判 */
var binoAmt=0;   /* 举望远镜的平滑量 0..1, 只给第三人称 */
var binoFov=25;  /* 望远镜视场角, 滚轮调倍率 */
var __binoEl=null,__binoZoomEl=null,__binoLast=-1,__binoZoomOn=null;
function binoFxUpdate(){
  /* A153: 以前每帧 getElementById 两次+写 opacity+切 class, 望远镜没举
     也照写; 全屏遮罩层 opacity 0 还挂着合成。现在元素缓存、值变了才写,
     闲置时 visibility:hidden 把整层摘掉。 */
  if(!__binoEl){__binoEl=document.getElementById("binoWrap");
    __binoZoomEl=document.getElementById("binoZoom"); if(!__binoEl)return}
  var on=(typeof camMode!=="undefined"&&camMode===0&&mode!=="menu"&&!paused);
  var a=on?Math.min(1,Math.max(0,(binoAmt-.12)/.55)):0;   /* 遮罩比镜头推进稍快合拢 */
  var op=a*a*(3-2*a);
  if(Math.abs(op-__binoLast)>.002||(op===0)!==(__binoLast===0)){
    __binoLast=op;
    __binoEl.style.opacity=op.toFixed(3);
    __binoEl.style.visibility=op>.003?"visible":"hidden";
  }
  var zon=!!(on&&observing);
  if(zon!==__binoZoomOn){__binoZoomOn=zon;
    if(__binoZoomEl)__binoZoomEl.classList.toggle("on",zon)}
}
var moveVel={x:0,z:0}, actSpdS=0, turnLeanS=0, accelLeanS=0, lastPX=null, lastPZ=null;
var jumpAnim={kind:"stand",variant:0,pre:0,preDur:.12,land:0,landDur:.3,landAmt:0,
  airT:0,coyote:0,buffer:0,held:false,cut:false};   /* 跳跃动作状态: 套别/变体/蓄力/落地/滞空/预输入 */  /* 第三人称移动惯性: 实际速度/实测速度/转弯侧倾/起停前倾/传送检测 */
function angDiff(a,b){return ((a-b+Math.PI*3)%(Math.PI*2))-Math.PI}
function setDof(v){
  if(typeof IS_PHONE!=="undefined"&&IS_PHONE)return;   /* 手机暗角层已关 (A153), 不写 DOM */
  if(Math.abs(v-dofAmt)<.02)return; dofAmt=v;
  var el=document.getElementById("dofFx"); if(el)el.style.opacity=v;
}
function toggleView(){
  observing=false; binoAmt=0; binoProp.visible=false; binoFxUpdate();
  camMode=(camMode+1)%4;
  moveVel.x=0; moveVel.z=0; actSpdS=0; turnLeanS=0; accelLeanS=0;   /* 切视角清掉第三人称动量, 不带进其他人称 */
  if(camMode!==0){ unlockMouse();   /* 程序释放不设 Esc 宽限 (A147) */
    pitch=Math.max(-.12,pitch); camYS=null; landDip=0; sprintAmt=0; }
  firstPerson=(camMode===2);
  player.visible=playerVisibleFor(typeof drone!=="undefined"&&drone,firstPerson);
  $("viewSt").textContent=CAM_MODES[camMode];
  if(typeof toast==="function")toast("视角："+CAM_MODES[camMode],
    camMode===1?"贴近过肩，看清人物和前面。":camMode===2?"以你的眼睛看新郑二中。":
    camMode===3?"拉高俯瞰，认路和看全校布局用。":"越肩跟随：起步有加速、松手滑步停，跑久了镜头慢慢回到身后。点画面锁鼠标，按住右键举望远镜看风景，举镜时滚轮调倍率。");
}
function closeOverlays(){
  ["mapOverlay","pauseOverlay","lifeOverlay"].forEach(function(id){$(id).classList.add("hidden")});
  /* A145: 以前只看结算面板, 事件/存档/留言等还开着时关地图或暂停
     也会把游戏放行。现在只要还有任一 overlay 没关就保持暂停。 */
  paused=overlayPausedAfterClose(
    document.querySelectorAll(".overlay:not(.hidden)").length);
}
/* Esc 关最上面一层, 走各面板自己的关闭按钮逻辑 (班级回上一层、
   存档/留言恢复暂停状态、黑板不写入)。事件选择/摸兜/结算必须做决定,不关;
   没有面板时先退拍照, 不让 Esc 在拍照模式里按了没反应 (A145)。 */
function escapeOverlay(){
  var top=[["classOverlay","btnClassOk"],["saveOverlay","btnSaveClose"],
    ["msgOverlay","btnMsgClose"],["boardOverlay","btnBoardCancel"],
    ["dirOverlay","btnDirClose"],["charOverlay","btnCharBack"]];
  for(var i=0;i<top.length;i++){
    var o=$(top[i][0]), b=$(top[i][1]);
    if(o&&!o.classList.contains("hidden")){if(b)b.click();return}
  }
  var blocking=!$("eventOverlay").classList.contains("hidden")||
     !$("snackOverlay").classList.contains("hidden")||
     !$("endOverlay").classList.contains("hidden");
  if(blocking)return;
  if(escapePhotoAllowed(document.body.classList.contains("photo"),blocking)&&
     typeof togglePhoto==="function"){togglePhoto();return}
  closeOverlays();
}
document.querySelectorAll("[data-close]").forEach(function(b){b.onclick=closeOverlays});
$("btnPause").onclick=function(){
  paused=true;
  /* A145: 时间在游戏里一直走, 暂停菜单的时间滑杆/天气选中态打开时
     先跟当前状态对齐, 不然一碰滑杆就跳回旧时刻。 */
  if(typeof syncTimeUI==="function")syncTimeUI();
  if(typeof syncWeatherRow==="function"&&typeof weather!=="undefined")
    syncWeatherRow(weather);
  $("snowSt").textContent=snow?"开":"关";
  $("pauseOverlay").classList.remove("hidden");
};
$("btnView").onclick=toggleView;
var labelsOn=true;
$("btnLabels").onclick=function(){
  labelsOn=!labelsOn;
  labelSprites.forEach(function(s){s.visible=labelsOn}); $("labSt").textContent=labelsOn?"开":"关";
};
function setSnow(on,quiet,keepWeather){
  /* A143: 暂停菜单单独开雪以前只切雪景, weather 还停在下雨/晴天,
     雨点雨声和天气行选中态都不跟着变; 漫游里拨到 20:25 却没切
     手动时间, 下一帧又被现实钟拽回去。直接开关统一走天气状态。 */
  if(!keepWeather&&typeof syncWeatherState==="function"){
    syncWeatherState(weatherForSnowToggle(!!on));
    if(on&&!quiet){
      if(snowToggleManualTime(mode,true)){
        manualTime=true; timeMin=20*60+25;
        if(typeof syncTimeUI==="function")syncTimeUI();
      }
      toast("雪夜","就是你照片里那晚：教学楼走廊一排亮灯、院落树池积雪、双头路灯。站到走廊栏板边看看。");
      applySky();
    }
    return;
  }
  snow=!!on; snowPts.visible=snow; snowGround.visible=snow; snowCover.visible=snow;
  (window.__barrelSnow||[]).forEach(function(c){c.visible=snow});
  if(window.__grassTufts)__grassTufts.visible=!snow;
  (window.__treeSnow||[]).forEach(function(c){c.visible=snow});
  $("snowSt").textContent=snow?"开":"关";
  if(snow)__hedges.forEach(function(h){h.material.color.setHex(0xdde6ee)});
  /* 关雪绿篱回季节色、落叶积层从雪下露出来 (A38), 不再一律刷回夏绿 */
  if(window.__treeLookCur&&typeof __applyTreeLook==="function")__applyTreeLook(window.__treeLookCur);
  else if(!snow)__hedges.forEach(function(h){h.material.color.setHex(0x3d5c33)});
  /* 开雪就是冬景: 落叶树收冠、海棠花收; 关雪回真实月份。高三里手动开雪
     不动树, 季节以关键日为准 (A37) */
  if(mode!=="gao"&&typeof applyTreeSeason==="function")
    applyTreeSeason(snow?seasonTreeLook("winter"):treeLookForMonth(shanghaiNow().m));
  if(snow&&!quiet){
    if(typeof snowToggleManualTime==="function"&&snowToggleManualTime(mode,true)){
      manualTime=true; timeMin=20*60+25;
    }
    toast("雪夜","就是你照片里那晚：教学楼走廊一排亮灯、院落树池积雪、双头路灯。站到走廊栏板边看看。");
  }
  applySky();
}
$("btnSnow").onclick=function(){setSnow(!snow)};
function goMenu(){
  observing=false; binoAmt=0; binoProp.visible=false;
  unlockMouse();   /* 程序释放不设 Esc 宽限 (A147) */
  /* A144: 回主菜单把开放世界/导航网格/拍照/奔跑开关一并收掉。
     以前飞行、无人机、穿墙、变速和 nav 网格会带进下一局, 出生点
     在地面却还飞着, 按钮文字也跟实际状态对不上。天气与手动时间
     仍按 A121 保留, 进漫游时如实提示。 */
  if(typeof stopNavPilot==="function"&&typeof navPilotOn!=="undefined"&&navPilotOn)
    stopNavPilot();
  if(typeof setFree==="function"&&typeof freeMode!=="undefined"&&freeMode)
    setFree(false);
  document.body.classList.remove("photo","flying");
  resetTransientInput();
  runToggle=false; syncRunToggle();
  player.visible=true;   /* 主菜单背景里能看见人物; 进游戏再按视角同步 */
  if(typeof npcs!=="undefined")npcs.forEach(function(n){n.present=true});   /* A150: 高三进楼的同学回菜单背景照常逛 */
  mode="menu"; paused=false; marker.visible=false; dayOver=false;
  $("hud").classList.add("hidden"); $("menu").classList.remove("hidden");
  $("endOverlay").classList.add("hidden"); closeOverlays(); paused=false;
  document.body.classList.remove("playing");
  if(typeof resetWorld==="function")resetWorld();
  if(!snow){manualTime=true; timeMin=sunEvent("set")-24;
    if(typeof applyTreeSeason==="function")applyTreeSeason(treeLookForMonth(shanghaiNow().m));}
  applySky(); /* 菜单黄昏定格, 进漫游再回现实时间 */
}
$("btnHome").onclick=goMenu; $("btnEndHome").onclick=goMenu;
$("btnAgain").onclick=function(){
  if(campaign&&campaign.postStage==="choose"){postGaokao();return}
  $("endOverlay").classList.add("hidden");
  if(campaign&&campaign.postStage==="done"){campaign=newCampaign();life=newLife();startGao();return}
  if(campaign&&campaign.finished){campaign=newCampaign();life=newLife();startGao();return}
  if(campaign&&campaign.day<CAMPAIGN_DAYS.length-1){
    var next=CAMPAIGN_DAYS[campaign.day+1];
    stageChoice(next,function(){
      campaign.day=Math.min(campaign.day+1,CAMPAIGN_DAYS.length-1);
      startGao();
    });
    return;
  }
  startGao();
};

/* map */
function toggleMap(){
  if(mode==="menu")return;
  var o=$("mapOverlay");
  if(!o.classList.contains("hidden")){closeOverlays();return}
  paused=true; o.classList.remove("hidden"); drawMap();
}
$("btnMap").onclick=toggleMap;
/* 地图朝向 (A126): 人物模型前向 = (sin ry, cos ry) (大门口 ry=-90° 面朝西验证),
   地图 x 向东、z 向南(下), 红点外加一圈朝向扇形, 开地图先知道自己面朝哪 */
function mapFacing(ry){return {x:Math.sin(ry),z:Math.cos(ry)}}
function drawMap(){
  var c=$("mapCv"),g=c.getContext("2d"),W=c.width,H=c.height;
  var X=function(x){return (x+172)/372*W}, Z=function(z){return (z+196)/396*H}, S=W/372;
  g.fillStyle="#26382a";g.fillRect(0,0,W,H);
  g.strokeStyle="#4a5568";g.lineWidth=16;
  g.beginPath();g.moveTo(X(155),0);g.lineTo(X(155),H);g.stroke();
  g.beginPath();g.arc(X(40),Z(-20),225*S,Math.PI*.3,Math.PI*1.15);g.stroke();
  g.fillStyle="#8d99ad";g.font="600 19px sans-serif";g.textAlign="center";
  g.save();g.translate(X(155)+4,H/2);g.rotate(Math.PI/2);g.fillText("凤 台 路",0,0);g.restore();
  g.fillText("西环路",X(-120),Z(150));
  g.strokeStyle="#5c6066";g.lineWidth=8;
  [[60,8,136,8],[-18,-160,-18,160],[-36,-44,132,-44],[-138,58,132,58],[66,-158,66,-44],[127,-160,127,160],[-32,-158,132,-158],[-90,160,130,160]].forEach(function(r){
    g.beginPath();g.moveTo(X(r[0]),Z(r[1]));g.lineTo(X(r[2]),Z(r[3]));g.stroke()});
  g.fillStyle="#8d8271";g.fillRect(X(66),Z(-29),62*S,74*S);
  mapRects.forEach(function(r){
    g.fillStyle=r.c;
    if(r.oval){g.beginPath();g.ellipse(X(r.x),Z(r.z),r.w/2*S,r.d/2*S,0,0,7);g.fill();
      g.fillStyle="#3f7a3c";g.beginPath();g.ellipse(X(r.x),Z(r.z),r.w/3.4*S,r.d/2.7*S,0,0,7);g.fill()}
    else g.fillRect(X(r.x-r.w/2),Z(r.z-r.d/2),r.w*S,r.d*S);
    g.strokeStyle="rgba(240,230,210,.5)";g.lineWidth=1.5;
    if(!r.oval)g.strokeRect(X(r.x-r.w/2),Z(r.z-r.d/2),r.w*S,r.d*S);
  });
  /* 辨识度 (2026-12-21 同学: 地图认不出来哪儿是哪儿): 每栋楼单独标名+相对位置,
     大门金星, 金虚线=从大门到立德楼的走法, 连廊/取物架/主路都标出来 */
  g.strokeStyle="#f2c94c"; g.lineWidth=4; g.setLineDash([10,8]);
  g.beginPath(); g.moveTo(X(129),Z(8)); g.lineTo(X(66),Z(8)); g.lineTo(X(66),Z(-44));
  g.lineTo(X(26),Z(-44)); g.lineTo(X(26),Z(-60)); g.stroke(); g.setLineDash([]);
  g.fillStyle="#f2c94c"; g.font="700 17px 'PingFang SC',sans-serif"; g.textAlign="center";
  g.fillText("进校主路 →",X(96),Z(2));
  g.save(); g.translate(X(-4),Z(-104)); g.rotate(-Math.PI/2);
  g.fillStyle="#cfe0f2"; g.fillText("西侧连廊 · 厕所（男厕靠行政楼）",0,0); g.restore();
  g.fillStyle="#cfe0f2"; g.font="600 15px 'PingFang SC',sans-serif";
  g.fillText("取物架·保安亭",X(118),Z(-14));
  g.fillText("红跑道",X(-83),Z(-146)); g.fillText("食堂三层",X(-81),Z(105));
  (function(){var cx=X(136),cy=Z(8); g.fillStyle="#f2c94c"; g.beginPath();
    for(var i=0;i<10;i++){var r=i%2?9:22,a=-Math.PI/2+i*Math.PI/5;
      g[i?"lineTo":"moveTo"](cx+Math.cos(a)*r,cy+Math.sin(a)*r)}
    g.closePath(); g.fill(); g.strokeStyle="#7a5200"; g.lineWidth=2; g.stroke()})();
  g.font="600 20px 'PingFang SC',sans-serif";
  [["行政楼",50,8],["行政楼西侧附楼",28,-10],[myClass?"立德楼·高三"+myClass+"班":"立德楼（高三）",28,-72],["第二栋教学楼",28,-104],["北栋教学楼",28,-136],
   ["实验楼南栋",94,-104],["实验楼北栋",94,-136],["艺术馆·报告厅",98,-70],["体育馆",98,78],
   ["男生宿舍一栋",92,118],["男生宿舍二栋",92,152],["女生宿舍一栋",26,82],["女生宿舍二栋",26,118],
   ["教师公寓",-36,118],["浴室",-35,69],["食堂",-81,80],["操场",-83,-80],["篮球场",-83,21],["★ 学校大门",122,24]].forEach(function(p){
    g.fillStyle="rgba(8,14,26,.78)";var w=g.measureText(p[0]).width+14;
    g.beginPath();g.roundRect(X(p[1])-w/2,Z(p[2])-15,w,30,7);g.fill();
    g.fillStyle=p[0].indexOf("大门")>=0?"#f2c94c":"#f4efe4";g.fillText(p[0],X(p[1]),Z(p[2])+7);
  });
  medals.forEach(function(m){ if(m.got)return;
    g.fillStyle="#f2c94c";g.beginPath();g.arc(X(m.def.x),Z(m.def.z),7,0,7);g.fill();
    g.strokeStyle="#7a5200";g.lineWidth=2;g.stroke()});
  if(mode==="gao"&&taskIdx<schedule.length){var s=schedule[taskIdx];
    g.strokeStyle="#5ec8e8";g.lineWidth=4;g.beginPath();g.arc(X(s.x),Z(s.z),17,0,7);g.stroke()}
  var __ep=(typeof effPos==="function")?effPos():player.position;
  var __fc=mapFacing(player.rotation.y),__fa=Math.atan2(__fc.z,__fc.x);
  g.fillStyle="rgba(232,64,44,.35)";g.beginPath();g.moveTo(X(__ep.x),Z(__ep.z));
  g.arc(X(__ep.x),Z(__ep.z),34,__fa-.42,__fa+.42);g.closePath();g.fill();
  g.fillStyle="#e8402c";g.beginPath();g.arc(X(__ep.x),Z(__ep.z),10,0,7);g.fill();
  g.strokeStyle="#fff";g.lineWidth=3.5;g.stroke();
  g.fillStyle="#f4efe4";g.font="700 22px sans-serif";g.fillText("N ↑",W-46,36);
  $("placeList").innerHTML=places.map(function(p,i){
    var d=Math.round(Math.hypot(__ep.x-p.x,__ep.z-p.z));   /* 室内按楼栋锚点算 (A126), 与红点同一位置 */
    return "<span><i>"+(i+1)+"</i>"+p.n+"<span style='float:right;color:#93a0ba'>"+d+" 米</span></span>";
  }).join("");
  $("floorPlan").innerHTML=[4,3,2,1,0].map(function(fi){
    return '<span class="fl">'+["一","二","三","四","五"][fi]+'楼</span>'+GAO3_FLOORS[fi].map(function(n){
      var cls=myClass>0&&n===myClass+"班"?"mine":n==="空教室"?"empty":n.indexOf("办公室")>=0?"off":"";
      return '<span class="'+cls+'">'+(myClass>0&&n===myClass+"班"?"★"+n:n)+'</span>';
    }).join("");
  }).join("");
  if(typeof renderTeleports==="function")renderTeleports();
  $("schedList").innerHTML=schedule.map(function(x,i){
    var cur=(mode==="gao"&&i===taskIdx);
    return "<span"+(cur?" style='color:#ffe2a0;font-weight:700'":"")+"><i>"+fmt(x.t)+"–"+fmt(x.e)+"</i>"+x.n+"</span>";
  }).join("");
}


/* ============ 保安亭零食小山 (学校梗: 走读生进大门先摸兜) ============ */
var snackPile=new THREE.Group(); snackPile.position.set(125.5,0,-2.2); scene.add(snackPile);
var __snackMats=[0xc0271c,0xe87e1e,0xf2c94c,0x2e7a4c,0x2b5f9e,0xc96a8a,0x7a4a9e,0xe8e2d2,0x8a4a26,0x1e8a8a].map(function(c){
  return __stdMat({color:c,roughness:.55})});
function addSnack(x,y,z,i){
  var kind=i%4, m=__snackMats[i%__snackMats.length], g;
  if(kind===0)g=box(.42,.13,.3,m,x,y,z,snackPile);                        /* 零食袋 */
  else if(kind===1)g=box(.3,.38,.14,m,x,y+.08,z,snackPile);              /* 盒子 */
  else if(kind===2){ g=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.42,9),m);
    g.position.set(x,y+.12,z); g.castShadow=true; snackPile.add(g); }    /* 饮料瓶 */
  else g=box(.36,.09,.36,m,x,y,z,snackPile);                              /* 干脆面 */
  g.rotation.y=(i*2.39)%3.1; g.rotation.z=((i*7)%5-2)*.09; g.castShadow=false;
  return g;
}
(function(){
  box(3.4,.14,1.9,0x6a7076,0,.82,0,snackPile);                           /* 长桌 */
  [[-1.55,-.8],[1.55,-.8],[-1.55,.8],[1.55,.8]].forEach(function(l){box(.09,.82,.09,0x4a5058,l[0],.41,l[1],snackPile)});
  var i=0;
  for(var layer=0;layer<6;layer++){                                       /* 堆成小山 */
    var n=26-layer*4, spread=1.45-layer*.22;
    for(var q=0;q<n;q++){
      var a=q*2.4+layer, r=spread*(0.25+((q*37)%10)/13);
      addSnack(Math.cos(a)*r,.98+layer*.21,Math.sin(a)*r*.52,i++);
    }
  }
  for(var b=0;b<7;b++)addSnack(-1.9+b*.34,.16,1.25+(b%2)*.3,i++);        /* 桌边地上还有 */
  colliders.push({x1:123.7,x2:127.3,z1:-3.3,z2:-1.1});
  var s=nameSprite("保安亭 · 零食小山",7.5,"#f2c94c"); s.position.set(125.5,4.4,-2.2); scene.add(s); labelSprites.push(s);
})();
var snackDone=false, snackArmed=true;
function snackEvent(){
  if(mode==="menu"||paused||indoor||onRoof)return;
  if(mode==="gao"&&identity!=="commuter")return;      /* 住校生不查, 走读生/漫游随机 */
  var d=Math.hypot(player.position.x-130,player.position.z-8);
  if(d>20){snackArmed=true;return}
  if(!snackArmed||d>10.5)return;
  snackArmed=false;
  if(Math.random()<.5){paused=true; $("snackOverlay").classList.remove("hidden"); chime([392,392]);}
  else{
    stats.mood=Math.min(100,stats.mood+4); renderStats();
    toast("今天运气好，保安没查你","大叔正低头登记，你揣着零食大摇大摆进了门。零食小山今天没长高。");
  }
}

function snackClose(){ $("snackOverlay").classList.add("hidden"); paused=false; renderStats(); }
$("btnSnackGive").onclick=function(){
  stats.mood=Math.max(0,stats.mood-5);
  for(var i=0;i<3;i++)addSnack((i-1)*.3,2.35+i*.12,(i%2)*.2,90+i);
  snackClose(); toast("零食归小山了","保安大叔点点头：「这就对了。放学再来拿。」小山又高了一点。");
};
$("btnSnackHide").onclick=function(){
  if(Math.random()<.5){
    stats.mood=Math.min(100,stats.mood+7); stats.hunger=Math.max(0,stats.hunger-8);
    snackClose(); chime([784,988]); toast("蒙混过关！","兜摸了个寂寞。零食贴身藏着，心跳得比早读还响。");
  }else{
    stats.mood=Math.max(0,stats.mood-8);
    for(var i=0;i<3;i++)addSnack((i-1)*.3,2.35+i*.12,(i%2)*.2,95+i);
    snackClose(); toast("被摸出来了","「兜里鼓鼓囊囊的，还想藏？」零食进了小山，山顶就是你的那包。");
  }
};


