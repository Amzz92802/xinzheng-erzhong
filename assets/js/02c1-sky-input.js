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
/* 静音真停 (A224): 旧版「关」只是总增益归零, 风/蝉/虫/人声/
   雨声十来个振荡器和噪声源照常跑, 手机发烫时关声音也省不下
   电。现在关档直接 suspend 整个音频图, 开/小档再 resume;
   静音期间 chime/点击解锁不许把图又唤醒。 */
function soundShouldRun(level,hidden){return level!==2&&!hidden}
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
  if(AC){
    if(!soundShouldRun(level,document.hidden)){
      if(AC.state==="running")AC.suspend();
    }else if(AC.state!=="running")AC.resume();
  }
  /* 静音期间开始下的雨没建雨声, 取消静音时补上 (A224) */
  if(level!==2&&typeof weather!=="undefined"&&weather==="rain"&&
     typeof setRainAudio==="function")setRainAudio(true,true);
  var st=$("soundSt"); if(st)st.textContent=soundLevelName(level);
}
function chime(notes){
  if(__soundLevel===2)return;   /* 静音不建/不唤醒音频图 (A224) */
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
var toastTimer=null, __toastQ=[], __toastOn=false, __toastTitle="", __toastKey=null;
var __toastRemain=3400, __toastShownAt=0, __toastFrozen=false, __toastPending=[];
/*__toastPureStart*/
/* 面板开着/暂停时提示被 overlay 盖住 (A194): 先排队, 关面板再播,
   不再播完 3.4 秒玩家什么都没看见。主菜单不拦 (HUD 本就藏着,
   回菜单/进游戏由 clearToasts 清掉, A193)。拍照时 HUD 整层藏起、
   白模时 HUD 也藏起 (A195), 同样先排队, 退出再播。 */
function toastHeld(mode,paused,overlayOpen,photoOn,massingOn){
  return mode!=="menu"&&(!!paused||!!overlayOpen||!!photoOn||!!massingOn)}
/* 正在播的提示被面板盖住时冻结剩余时长 (A195): 关面板后至少
   还留 900ms 够看清, 不多于整条 3400ms。 */
function toastRemainAfterFreeze(remain,elapsed){
  return Math.max(900,Math.min(3400,(remain||3400)-(elapsed||0)))}
/* 延迟提示到点时该播还是攒着 (A196): 在菜单里、或只认高三的
   提示落在漫游里, 都攒到进对应模式再补播, 不静默吞掉。 */
function toastPendingAction(mode,onlyMode){
  if(mode==="menu")return "stash";
  if(onlyMode&&mode!==onlyMode)return "stash";
  return "show"}
/*__toastPureEnd*/
function __toastHeldNow(){
  return typeof mode!=="undefined"&&toastHeld(mode,paused,__anyOverlayOpen(),
    document.body.classList.contains("photo"),
    typeof massing!=="undefined"&&massing)}
function __toastExpire(){
  var t=$("toast"); if(t)t.classList.remove("on");
  __toastOn=false; __toastTitle=""; __toastKey=null; __toastFrozen=false;
  toastTimer=null;
  if(__toastQ.length)setTimeout(__toastPump,280);
}
function __toastArm(ms){
  clearTimeout(toastTimer);
  __toastShownAt=performance.now();
  toastTimer=setTimeout(__toastExpire,ms);
}
function __toastPump(){
  if(__toastOn){
    /* 播到一半开面板/拍照/白模 (A195): 冻结计时, 关掉再接着播;
       旧版计时照走, 面板关掉提示已经过期消失。 */
    if(__toastHeldNow()){
      if(!__toastFrozen){
        __toastFrozen=true; clearTimeout(toastTimer); toastTimer=null;
        __toastRemain=toastRemainAfterFreeze(__toastRemain,
          performance.now()-__toastShownAt);
      }
    }else if(__toastFrozen){
      __toastFrozen=false; __toastArm(__toastRemain);
    }
    return;
  }
  if(!__toastQ.length)return;
  if(__toastHeldNow())return;
  var n=__toastQ.shift(); __toastShow(n[0],n[1],n[2]);
}
/* 回主菜单/进新一局清掉上一局没播完的提示 (A193): 旧版队列在
   HUD 藏起来时照样计时, 快速重进会把上一局的过期提示播出来,
   还排在进场提示前面。__toastPending 是菜单期间攒的补播 (A196),
   不在这里清, 进游戏 flushToastPending 播。 */
function clearToasts(){
  __toastQ=[]; clearTimeout(toastTimer); toastTimer=null;
  __toastOn=false; __toastTitle=""; __toastKey=null; __toastFrozen=false;
  var t=$("toast"); if(t)t.classList.remove("on");
}
function __toastShow(title,sub,key){
  var t=$("toast"); t.querySelector("b").textContent=title; t.querySelector("span").textContent=sub||"";
  t.classList.add("on"); __toastOn=true; __toastTitle=title; __toastKey=key||null;
  __toastRemain=3400; __toastFrozen=false;
  __toastArm(3400);
  __toastPump();   /* 同类提示在面板盖着时被换新: 立刻冻结, 不在面板后过期 (A195) */
}
/* 延迟提示统一入口 (A196): 状态警告/小目标/好感升阶/篮球完成
   以前各自 setTimeout 加 mode 守卫, 期间回菜单就静默吞掉 (警告
   还已记 dayWarned, 当天不再提醒)。现在到点在菜单或错模式就
   攒进 __toastPending (按标题去重, 最多四条), 进对应模式补播。 */
function delayedToast(title,sub,ms,onlyMode){
  setTimeout(function(){
    if(toastPendingAction(mode,onlyMode)==="show"){toast(title,sub);return}
    for(var i=0;i<__toastPending.length;i++)
      if(__toastPending[i][0]===title)return;
    if(__toastPending.length>=4)__toastPending.shift();
    __toastPending.push([title,sub,onlyMode||null]);
  },ms);
}
function flushToastPending(){
  if(mode==="menu"||!__toastPending.length)return;
  var keep=[];
  __toastPending.forEach(function(p){
    if(toastPendingAction(mode,p[2])==="show")toast(p[0],p[1]);
    else keep.push(p);
  });
  __toastPending=keep;
}
/* 同类提示只留最新一条 (A187): 连按 V 切视角以前排队四条
   「视角：…」逐条播十四秒, 播的全是过期状态。带 key 的提示
   把排队里的同类顶掉, 正在播的同类直接换成最新。 */
var __toastLastAt={};
function toast(title,sub,urgent,key){
  /* A506 低打扰: 同一提示 25 秒内不重复刷, 队列最多 2 条,
     不一直弹提示让点击; urgent 大事不受限 */
  if(!urgent){
    var _now=performance.now();
    if(_now-(__toastLastAt[title]||-99999)<25000)return;
    __toastLastAt[title]=_now;
    if(__toastQ.length>=2)return;
  }
  if(key){
    __toastQ=__toastQ.filter(function(q){return q[2]!==key});
    if(__toastOn&&__toastKey===key){__toastShow(title,sub,key);return}
  }
  if(title===__toastTitle)return;
  for(var i=0;i<__toastQ.length;i++)if(__toastQ[i][0]===title)return;
  if(__toastQ.length>=2)__toastQ.shift();
  /* urgent 照旧插队立刻显示 (A101); 只有面板盖着时才排队首等关面板 (A194) */
  if(urgent&&!__toastHeldNow()){
    __toastShow(title,sub,key); return;
  }
  if(urgent)__toastQ.unshift([title,sub,key]); else __toastQ.push([title,sub,key]);
  __toastPump();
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
$("statsToggle").onclick=function(e){   /* 键盘回车/空格 (A181): 指针的 click 已在 pointerdown 切过, 不重复切 */
  if(e.detail===0)setStatsOff(!$("statsWrap").classList.contains("off"))};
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
  /* mix 内联 (A176): applySky 每 .12s 跑一遍, 不再每遍建闭包 */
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
  { /* 阴影预算: 游戏里只罩人物周围140m, 影子才实; 主菜单罩全校 (A176 去 IIFE) */
    var menu=(typeof mode==="undefined"||mode==="menu"), R=menu?205:(IS_PHONE?56:64);   /* 手机阴影罩再收一圈 (A149): 阴影遍少画远处投射体 */
    var cx=menu||typeof player==="undefined"?0:Math.round(player.position.x/24)*24;
    var cz=menu||typeof player==="undefined"?0:Math.round(player.position.z/24)*24;
    if(window.__shKey!==R+"|"+cx+"|"+cz){window.__shKey=R+"|"+cx+"|"+cz;
      sun.shadow.camera.left=-R;sun.shadow.camera.right=R;
      sun.shadow.camera.top=R;sun.shadow.camera.bottom=-R;
      sun.shadow.camera.updateProjectionMatrix();
      sun.target.position.set(cx,0,cz); window.__shC=[cx,cz];
      __requestShadow();}
  }
  sun.color.copy(_c1.setHex(a.sun).lerp(_c2.setHex(b.sun),k));
  sun.intensity=(a.si+(b.si-a.si)*k)*((typeof weather!=="undefined"&&weather==="rain")?.42:
    (typeof weather!=="undefined"&&weather==="fog")?.36:1);   /* 雾里太阳只剩一团白光 */
  hemi.intensity=(a.hi+(b.hi-a.hi)*k)*(IS_PHONE?1.14:1.02);   /* 手机补环境漫反射 (A156) */
  window.__hemiBase=hemi.intensity; window.__sunBase=sun.intensity;  /* 雷闪逐帧叠加的底 (A57) */
  if(window.__flashF>0){   /* 夏日远雷闪 (A57): 天光抬一截, 压着亮度不刺眼 */
    hemi.intensity+=window.__flashF*.55;
    sun.intensity+=window.__flashF*.4;
    skyDome.material.uniforms.top.value.lerp(_c3.setHex(0xbcc8dc),window.__flashF*.45);
    skyDome.material.uniforms.hor.value.lerp(_c3.setHex(0xd4dce8),window.__flashF*.4);
  }
  renderer.toneMappingExposure=a.exp+(b.exp-a.exp)*k;
  var lamp=a.lamp+(b.lamp-a.lamp)*k;
  if(snow||(typeof weather!=="undefined"&&weather==="rain"))lamp=Math.max(lamp,.85);
  if(typeof weather!=="undefined"&&weather==="fog")lamp=Math.max(lamp,.9);   /* 雾天路灯不灭, 一盏盏晕在雾里 */
  window.__lampF=lamp; window.__sunEl=sp.el; window.__sunAz=sp.az;   /* 入夜逐盏点亮/鸟群归巢/彩虹云影读这些 */
  /* 共用材质的实例化灯泡统一调; 独立 mesh 的灯泡(高杆灯/标语杆/街灯)逐盏起辉,
     在 updateDuskLamps 里按各自门槛调, 这里不碰免得每 0.12s 闪一下 */
  for(var _lbi=0;_lbi<lampBulbs.length;_lbi++){var _lb=lampBulbs[_lbi];
    if(!_lb.isMesh)_lb.emissiveIntensity=Math.pow(lamp,.65)*2.4}
  if(window.__gateWarn)for(var _gwi=0;_gwi<window.__gateWarn.length;_gwi++)
    window.__gateWarn[_gwi].emissiveIntensity=.25+lamp*2.6;
  if(window.__guardWin)window.__guardWin.emissiveIntensity=lamp*1.15;
  for(var _lgi=0;_lgi<lampGlows.length;_lgi++){var _lg=lampGlows[_lgi];
    _lg.material.opacity=Math.pow(lamp,.6)*.55*(_lg.userData.gain||1);
    _lg.visible=glowVisible(_lg.userData.__near,lamp)}   /* 白天光晕整层不画 (A155), 距离条件 zoneLOD 记 */
  if(window.__nightWins){__nightWins.visible=lamp>.05;__nightWins.material.color.setScalar(.3+lamp*1.35)}   /* Basic 亮窗: 标量乘 instanceColor 的冷白/暖光逐窗色 */
  if(window.__trackMat)__trackMat.emissiveIntensity=lamp*.30;   /* 夜景照片: 高杆灯把球场照成翠绿条纹 (光池再叠近灯亮区) */
  if(window.__nightPools)for(var _npi=0;_npi<window.__nightPools.length;_npi++){   /* 高杆灯光池: 雪夜压低防爆白 */
    var _np=window.__nightPools[_npi];
    _np.material.opacity=lamp*_np.userData.gain*(snow?.35:1); _np.visible=lamp>.03}
  if(window.__nightShadows)for(var _nsi=0;_nsi<window.__nightShadows.length;_nsi++){ /* 行道树长影横过球场 */
    var _ns=window.__nightShadows[_nsi];
    _ns.material.opacity=lamp*(snow?.4:.9); _ns.visible=lamp>.03}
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
  for(var _ledi=0;_ledi<__leds.length;_ledi++)__leds[_ledi].offset.x=(elapsed*.05)%1;
  if(typeof birdFlock!=="undefined"){
    birdFlock.visible=sp.el>-7&&!(typeof weather!=="undefined"&&(weather==="rain"||weather==="fog"))&&!snow;   /* 黄昏降高归巢后再隐, 不半空消失; 雾里鸟不飞 */
    leafPts.visible=sp.el>-8&&!snow&&!(typeof weather!=="undefined"&&(weather==="rain"||weather==="fog"))&&
    !(typeof indoor!=="undefined"&&indoor)&&   /* 教室里不飘叶 (A158) */
    (window.__leafFall==null||window.__leafFall>.03);   /* 冬天不飘叶 (A37) */
  }
  for(var _cli2=0;_cli2<clouds.length;_cli2++){
    var _cch=clouds[_cli2].children;
    for(var _cmi2=0;_cmi2<_cch.length;_cmi2++){var _cm=_cch[_cmi2];
      _cm.material.opacity=(typeof weather!=="undefined"&&weather==="rain")?.96:
        (typeof weather!=="undefined"&&weather==="fog")?.9:.22+(1-lamp)*.7;
      _cm.material.color.setHex((typeof weather!=="undefined"&&weather==="rain")?0x707c88:
        (typeof weather!=="undefined"&&weather==="fog")?0xb8c0c8:
        sp.el<4&&sp.el>-8?0xf0b8c4:0xffffff);
    }
  }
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
  if(kind==="lab")return .06;   /* 实验楼只有考试时才去, 平时夜里不整栋亮灯 (A480) */
  if(kind==="dorm"){
    var morning=.7*__winBand(t,330,395,15);
    var evening=.85*__winBand(t,1040,1340,12);
    return Math.max(.08,morning,evening,.25*__winBand(t,395,1040,30));
  }
  if(kind==="canteen"){
    if(t>=1340||t<350)return 0;   /* 食堂没有夜宵, 深夜全关一扇不亮 (A487) */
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
  var lamp=(window.__lampF==null?1:window.__lampF)*(window.__powerF==null?1:window.__powerF); /* A486 停电: 路灯窗灯一起灭 */
  /* A152: 白天 lamp=0/夜里 lamp=1 长时间不变, 逐盏灯+逐扇窗每帧
     重算纯白算。全部起辉/熄灭稳定且 lamp/作息没变就整轮跳过;
     黄昏爬升、熄灯/饭点比例变化时照常逐盏走。 */
  if(__duskInit&&__duskSettled&&Math.abs(lamp-__duskLampLast)<.001&&
     Math.abs((typeof timeMin!=="undefined"?timeMin:0)-__duskTimeLast)<.5&&
     (window.__powerF==null?1:window.__powerF)===window.__duskPowerLast)return;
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
      __kKey+=Math.round(__kf[k]*50)+","; __kKey+="p"+(window.__powerF==null?1:window.__powerF);
    });
    if(Math.abs(lamp-__winLampLast)>.003||__kKey!==__winKindKey){
      __winLampLast=lamp; __winKindKey=__kKey;
      __duskM=__duskM||new THREE.Matrix4(); __duskQ=__duskQ||new THREE.Quaternion();
      __duskS=__duskS||new THREE.Vector3();
      var base=window.__nightWinBase;
      for(var i=0;i<base.length;i++){
        var a=base[i];
        var f=winFactor(lamp,.12+.62*__hash3(a[0],a[1],a[2]))*
          winKindGate(__hash3(a[2],a[0],a[1]),(__kf[a[6]]==null?1:__kf[a[6]])*(window.__powerF==null?1:window.__powerF));
        __duskM.compose(__duskV.set(a[0],a[1],a[2]),__duskQ,
          __duskS.set(a[3]*Math.max(f,.001),a[4]*Math.max(f,.001),a[5]));
        window.__nightWins.setMatrixAt(i,__duskM);
      }
      window.__nightWins.instanceMatrix.needsUpdate=true;
    }
  }
  __duskSettled=_settled; __duskLampLast=lamp; window.__duskPowerLast=(window.__powerF==null?1:window.__powerF);
  __duskTimeLast=(typeof timeMin!=="undefined"?timeMin:0);
}

/* ============ input ============ */
var keys={}, joyVec={x:0,y:0};
var __keySuppress={};   /* 面板/菜单里按下的移动键抑制表 (A203), 抬起才解除 */
/*__inputPureStart*/
/* 身高真生效 (A108): 捏人 152-192cm, 眼高=身高-11cm (174->1.63 与旧值一致),
   名牌挂头顶上方 25cm, 第三人称注视点按身高比例缩放, 不再全员 174 机位。 */
function eyeHeightFor(hCm){var h=Math.max(152,Math.min(192,hCm||174));return h/100-.11}
function nameTagYFor(hCm){var h=Math.max(152,Math.min(192,hCm||174));return h/100+.25}
function focusYFor(hCm,base){var h=Math.max(152,Math.min(192,hCm||174));return base*h/174}
/* 摇杆死区 (A109): 拇指轻搭/回中抖动不让人物自己挪, 死区外重新映射到 0-1 不跳变 */
function joyDeadzone(x,y,dz){
  var len=Math.hypot(x,y); dz=dz==null?(window.__joyDz==null?.12:window.__joyDz):dz; /* A521 死区可调 */
  if(len<=dz||len===0)return{x:0,y:0};
  var s=Math.min(1,(len-dz)/(1-dz))/len;
  return{x:x*s,y:y*s};
}
/* 摇杆钳制+浮动原点 (A164): 手指滑出圈外方向钳到圈边继续走,
   超出的部分记为 excess, 原点跟着手指漂移 (浮动摇杆), 拇指
   自然滑动时方向不拧巴、不用回中重推。 */
function joyClampVector(dx,dy,max){
  var len=Math.hypot(dx,dy);
  if(len<=max||len===0)return{x:dx,y:dy,excessX:0,excessY:0};
  var s=max/len;
  return{x:dx*s,y:dy*s,excessX:dx-dx*s,excessY:dy-dy*s};
}
/* 断触续接 (A164): 系统取消触摸后短时间内手指在同位置再落下,
   原点按「落点-上次方向向量」反推, 方向无缝接上不回中。 */
function joyResumeOrigin(fx,fy,vx,vy){return{x:fx-vx,y:fy-vy}}
/* 左下浮动摇杆 (A166): 游戏坐标 (转屏后) 左下 46%×48% 都是摇杆区,
   圈心跟到拇指底下但离边留一圈半径, 不贴屏幕边 (贴边会被系统
   边缘手势抢走触摸, 也是断触来源)。client<->游戏坐标互换与
   layoutViewport 的 rotate(90deg) 对应: gx=clientY, gy=innerW-clientX。 */
function joyGamePoint(cx,cy,fake,iw){return fake?{x:cy,y:iw-cx}:{x:cx,y:cy}}
function joyClientPoint(gx,gy,fake,iw){return fake?{x:iw-gy,y:gx}:{x:gx,y:gy}}
function joyBaseClamp(gx,gy,vw,vh,r){
  return{x:Math.max(r+6,Math.min(vw*.46,gx)),
         y:Math.max(vh*.52,Math.min(vh-r-6,gy))};
}
/* cancel 宽限续接区 (A175): 系统抢走触摸后手指再落下, 落点常比
   原来偏上/偏中 (拇指滑出摇杆区上沿), 旧版只认左下摇杆区和圈,
   落偏就变成转视角、摇杆随后回中, 还是断触。宽限内左 62% 落指
   都算摇杆续接 (方向按落点反推不回中); 右边是转视角和按钮的
   地盘不抢, 宽限过了照常。 */
function joyGraceResumeAt(gx,vw){return gx<vw*.62}
/* 摇杆行程 (A178): 旧版推满要滑 54px（横屏 46px），拇指得一路
   顶到圈外才全速，滑远了容易脱手像断触；行程收一截，横屏 38px、
   竖屏 46px 就推满，钮也不再大半个探出圈外。 */
function joyTravelRadius(diameter){
  return Math.max(34,Math.min(48,(diameter||124)/2-16));
}
/* 主指僵死接管 (A178): 落在圈上的新指 1.4 秒没动静就接管；
   左下区新指平时归转视角（A177），要等主指 2.2 秒没动静才
   认定是抬手事件丢了/拇指换位，接管摇杆不让人物自己走。 */
function joyStaleTakeover(floating,silentMs){
  return silentMs>(floating?2200:1400);
}
/* 触控僵死接管 (A179): 系统把抬手事件丢了以后, 转视角/按钮的
   主指登记会一直占位, 新手指再怎么按都只是备指或被忽略, 体感
   就是断触。主指够久没动静、新指真落下或真滑动时才接管; 短时
   双指仍按旧规矩不连发、不抢。 */
function touchStaleTakeover(silentMs,threshold){
  return silentMs>(threshold||1400);
}
/* 按住不动不误判僵死 (A180): 推满摇杆稳住不动、按住转视角不动
   都不产生 pointermove, 活动时刻只靠移动刷新就会把活手指误判
   成「抬手事件丢了」, 第二根手指一落就抢走主指——左手稳住直行、
   右手在左下区落指转视角, 镜头纹丝不动、摇杆还被抢, 正是断触
   体感。touch 事件的 touches 是当前所有手指的名单: 另一根手指
   落下/滑动时名单里还有主指 (主指位置附近有触点且名单里不止
   一根), 就刷新活动时刻; 主指真没了名单里没有它, 僵死接管
   照常。落指那一下 pointerdown 比 touchstart 先到, 名单里还没有
   新指, 那时 minCount=1 只查主指在不在。坐标系: 名单、摇杆
   lastPos、转视角 drag.x/y 全是原始 client 坐标 (pointerPoint
   只取合并事件最新点、不换算), 伪横屏的旋转只在 apply 里换算
   方向向量, 位置比较在同一坐标系, 转不转屏都对得上。 */
function touchAliveNear(touches,x,y,r,minCount){
  if(!touches||touches.length<(minCount||2))return false;
  for(var i=0;i<touches.length;i++){
    var t=touches[i];
    if(Math.hypot(t.clientX-x,t.clientY-y)<=r)return true;
  }
  return false;
}
/* 备指接替资格 (A182 摇杆先行, A183 推广到转视角/跳/望远/飞行):
   备指 2.5 秒内动过、或活手指名单里真还在, 才接得上主指。抬手
   事件被系统丢了的僵死备指两样都不占, 主指一抬不许它复活占位
   ——飞行升降一直升、望远镜放不下、跳的按住粘住, 都是它。 */
function standbyPromotable(t,now,alive){
  return !!alive||now-(t||0)<=2500;
}
/* 摇杆漂移封顶 (A179): 圈被左下区钳住时只报实际挪了多少,
   原点也只跟实际量走。旧版圈停了原点还跟着拇指往外漂, 回拉
   要先走完漂出去那截死行程人物才减速转向, 像摇杆断了。 */
function joyBaseDrift(base,dx,dy,vw,vh,r){
  var b=joyBaseClamp(base.x+dx,base.y+dy,vw,vh,r);
  return{x:b.x,y:b.y,dx:b.x-base.x,dy:b.y-base.y};
}
/* 失焦孤指回焦续接 (A178): 通知横幅闪一下回来、手指还按着不动，
   以前要等拇指再动一下人物才走，像断触。回焦够快（1.2 秒内）
   直接按原方向续上；拖太久多半手指已经抬了，只留移动续接。 */
function joyFocusResumeDue(now,until){return until-now>=1300}
/* 合并事件取最新点 (A178): 手机卡顿时 pointermove 排队，逐个
   处理旧位置方向就慢半拍；有 coalesced 样本直接用最新那个。 */
function pointerPoint(e){
  try{
    var c=e.getCoalescedEvents&&e.getCoalescedEvents();
    if(c&&c.length)return c[c.length-1];
  }catch(_e){}
  return e;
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
/* 拍照模式动作键守卫 (A206): 拍照时 HUD 整层藏起, 但 E/M/N/H
   以前照常生效——看不见提示却能盲互动收纪念章、弹事件面板盖住
   取景、M 开地图、N 快进作息。拍照只留 P 退出、V 换视角取景,
   移动/跳跃/拖镜/滚轮照常挪机位。 */
function photoActionAllowed(k,photoOn){
  return !photoOn||k==="p"||k==="v";
}
/* 自动事件面板排队 (A209): A206 只堵了拍照时按键盲互动和摸兜,
   作息完成/考试交卷/大课间/随机事件/夜巡逮人/计时跑冲线仍会
   在拍照取景时直接弹面板盖画面; 白模里迟到的开场/结算同理。
   拍照/白模期间事件先排队, 退出后逐个播, 选择和加成不丢。 */
function eventHeld(photoOn,massingOn){return !!photoOn||!!massingOn}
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
/* 结算面板迟到 900ms 弹 (A202): 这期间玩家开了存档/留言/地图等
   面板, 旧版直接叠上去, 关底下面板还会把世界放行 (A199)。现在
   面板开着就等关了再弹 (同开场事件 A197, 最多等约 14 秒, 超时
   照样叠——关闭路径已统一重算暂停, 不会放行); 回了主菜单/切了
   模式就不弹, 成绩日记已记账 (A186)。 */
function endOverlayAction(modeName,overlayOpen,tries,held){
  if(modeName!=="gao")return "drop";
  if(held)return "wait";   /* 拍照/白模/事件排队中不等超时硬叠 (A210) */
  if(overlayOpen&&tries<20)return "wait";
  return "show"}
function escapePhotoAllowed(photoOn,blockingOpen){
  return !!photoOn&&!blockingOpen}
function shouldFocusTopOverlay(openCount,activeInsideTop){
  return openCount>0&&!activeInsideTop}
/* 桌面鼠标连续性 (A184, 摇杆断触的桌面版): ①滚轮单位各浏览器
   不一——Chrome 一格 deltaY≈100 (像素, deltaMode=0), Firefox
   一格 deltaY=3 (行, deltaMode=1), 旧版直接乘系数, Firefox 里
   滚轮缩放镜头/调望远镜倍率几乎没反应。行按 33px、页按 400px
   折算回像素。②拖动转视角/按住右键举镜时把鼠标拖出浏览器
   窗口再松手, pointerup 送不回来, 回窗口悬停一动镜头也跟着
   转、望远镜举着放不下。pointermove 查 buttons: 左键没按着
   拖动结束, 右键没按着镜子放下; 手指举的镜子
   (__binoPointerId 有登记) 不归鼠标管, 混用设备上鼠标悬停
   不许把手指举的镜子放下。 */
function wheelDeltaPx(deltaY,deltaMode){
  return (deltaY||0)*(deltaMode===1?33:deltaMode===2?400:1)}
function mouseDragReleased(pointerType,buttons){
  return pointerType==="mouse"&&!(buttons&1)}
function mouseBinoReleased(pointerType,buttons,binoPointerId){
  return pointerType==="mouse"&&binoPointerId===null&&!(buttons&2)}
/* 键盘移动键登记守卫 (A203, 摇杆断触的键盘版): 旧版 keydown 无条件
   keys[k]=true, 在主菜单/暂停/地图/留言面板里按住 W(或 Shift/空格/
   方向键), 鼠标点「继续」/关面板/进游戏时键还按着, 人立刻自己走/
   奔跑/飞行上升; 空格聚焦在按钮上时 keys[" "] 也照样登记, 飞行中
   空格激活按钮顺带上升。现在移动键只在真游戏中登记; 在菜单/面板/
   白模/打字/组合键状态下按下的移动键记进抑制表, 关面板后 key repeat
   也不复活, 必须真抬起再按。游戏里先按住 W 再开地图、关地图还按着
   照常接着走 (登记在先, 不抑制)。失焦收尾清抑制表, 免得 keyup 丢在
   窗口外抑制表永久锁死这个键。 */
function isMovementKey(k){
  return k==="w"||k==="a"||k==="s"||k==="d"||k==="c"||k==="shift"||k===" "||
    (typeof k==="string"&&k.indexOf("arrow")===0)}
function movementKeysAllowed(modeName,pausedNow,overlayOpen,massingNow){
  return modeName!=="menu"&&!pausedNow&&!overlayOpen&&!massingNow}
/* 鼠标/拖动视角跳变钳制 (A204): 指针锁定刚接上或系统卡顿后, 第一记
   movementX 能窜出几百上千像素, 镜头瞬间甩到背后; 拖动转视角同理
   (coalesced 队列/手指瞬移)。单记增量钳住, 正常快速甩鼠标一记也就
   几十像素, 手感不变。 */
function clampLookDelta(d,max){
  d=typeof d==="number"&&isFinite(d)?d:0;
  return Math.max(-max,Math.min(max,d))}
/* 面板刚弹出时的连点误触 (A229): 事件选择点完立刻又弹下一层
   (查分→填志愿→冲稳保、结算→这几天怎么过), 手机双击的第二下
   正好落在新面板同一位置的选项上, 还没看清就替你选了; 摸兜/
   结算面板是自己弹出来的, 正点着互动/跳跃的手指也可能落在
   按钮上。面板出现后 300ms 内的指针点击不算数 (键盘 detail=0
   是有意操作, 不拦), 看清了再点照常。 */
function panelClickTooSoon(shownAt,now,detail){
  return detail>0&&now-(shownAt||0)<300}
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
  var __k=(e.key||"").toLowerCase();   /* 个别虚拟键盘 e.key 缺失, 不抛错带停处理 (A203) */
  if(act&&isTypingTarget(act.tagName,!!(act.closest&&act.closest(".hidden")))){
    if(isMovementKey(__k))__keySuppress[__k]=true;   /* 打字时按住的 W 点出输入框不带人走 (A203) */
    return; /* 留言/粘码打字时别走路 */
  }
  if(hasShortcutModifier(e.ctrlKey,e.metaKey,e.altKey)){
    if(isMovementKey(__k))__keySuppress[__k]=true;
    return;
  }
  if(typeof massing!=="undefined"&&massing){
    if(isMovementKey(__k))__keySuppress[__k]=true;   /* 退白模还按着不带人走 (A203) */
    return; /* 白模只转机位, 不隔层操作游戏 */
  }
  /* 移动键只在真游戏中登记 (A203): 菜单/暂停/面板里按下的记抑制,
     关面板后 repeat 不复活; 先登记后开面板的照常接着走。 */
  if(isMovementKey(__k)){
    if(__keySuppress[__k]){ /* 抑制中: 等真抬起 */ }
    else if(movementKeysAllowed(mode,paused,__anyOverlayOpen(),false))
      keys[__k]=true;
    else __keySuppress[__k]=true;
  }else keys[__k]=true;
  if(e.key===" "){
    var __sa=spaceKeyAction(act&&act.tagName,act&&act.id,
      !!(act&&act.closest&&act.closest(".hidden")),
      mode,paused,__anyOverlayOpen());
    if(__sa==="button"){keys[" "]=false;return}  /* 空格归按钮时不登记, 飞行不误升 (A203) */
    e.preventDefault();
    if(__sa==="jump"&&!e.repeat&&!__keySuppress[" "])jump();
  }
  if(mode==="menu")return;
  var k=__k;   /* 同上 e.key 守卫 (A203) */
  /* 方向键只在真游戏中拦滚动 (A203): 面板开着时归面板列表滚动,
     旧版暂停/地图里方向键也被 preventDefault, 长面板键盘滚不动。 */
  if(k.indexOf("arrow")===0&&movementKeysAllowed(mode,paused,__anyOverlayOpen(),false))
    e.preventDefault();
  if(e.repeat&&isActionKey(k))return; /* 按住 M/V/E 不连发: 地图不闪、视角不狂切、互动不刷屏 */
  if(paused&&isActionKey(k)&&!pausedActionAllowed(k,
      !$("mapOverlay").classList.contains("hidden"),
      !$("pauseOverlay").classList.contains("hidden"),
      document.body.classList.contains("photo")))return;
  if(isActionKey(k)&&!photoActionAllowed(k,
      document.body.classList.contains("photo")))return;   /* 拍照不盲互动/开地图/快进 (A206) */
  if(k==="e")interact();
  if(k==="v")toggleView();
  if(k==="m")toggleMap();
  if(k==="p")togglePhoto();
  if(k==="n")skipToNext();
  if(k==="h"&&mode==="gao")setStatsOff(!$("statsWrap").classList.contains("off"));
});
addEventListener("keyup",function(e){
  var __k=(e.key||"").toLowerCase();
  keys[__k]=false; delete __keySuppress[__k];   /* 真抬起解除抑制 (A203) */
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
  jumpAnim.preDur=jumpAnim.kind==="stand"?.16:(jumpAnim.kind==="run"?.08:.05); /* A513 原地跳屈膝蓄力看得见 */
  jumpAnim.pre=jumpAnim.preDur; jumpAnim.land=0;
  jumpAnim.held=true; jumpAnim.cut=false; jumpAnim.buffer=0; jumpAnim.coyote=0;
}
function jump(){
  if(typeof __ride!=="undefined"&&__ride.bike){rideBell();return}  /* A516 骑车时跳键=铃铛 */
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
var drag=null, __dragStandby={}, __dragOrphan=null;   /* 转视角备指/失焦孤指 (A164/A165) */
var observing=false;   /* 第三人称按住右键举望远镜看风景, 其他人称无此状态 */
var __resetJoystick=null, __joyTryResume=null, __joyFocusResume=null;
var __joyTouchAlive=null, __liveTouches=null;   /* 活手指名单 (A180) */
/*__touchAliveStart*/
/* 用最近一份 touches 名单刷新主指活动时刻 (A180): 名单在 touch
   事件里更新 (含新落的指, minCount=2); pointerdown 时名单还是
   上一份 (不含新指, minCount=1)。主指真抬了名单里没有它, 不
   刷新, 僵死接管阈值照常生效。 */
function __refreshTouchAlive(minCount){
  if(!__liveTouches)return;
  var _now=performance.now();
  if(__joyTouchAlive)__joyTouchAlive(__liveTouches,minCount);
  if(drag&&touchAliveNear(__liveTouches,drag.x,drag.y,36,minCount))
    drag.t=_now;
  /* 按钮主指同理 (A183): 望远按住不动看风景、跳蓄力按住不动
     都不产生 pointermove, 以前只有摇杆/转视角刷新活动时刻,
     按钮主指 0.8~1.4 秒就被误判僵死, 第二根手指落同一按钮
     抢走并重复触发 (互动连发/跳重触发/奔跑多切一次)。主指
     位置记在 __jumpPos 等变量里, 名单里还在就刷新。 */
  if(__jumpPos&&touchAliveNear(__liveTouches,__jumpPos.x,__jumpPos.y,36,minCount))
    __jumpAt=_now;
  if(__actPos&&touchAliveNear(__liveTouches,__actPos.x,__actPos.y,36,minCount))
    __actAt=_now;
  if(__runPos&&touchAliveNear(__liveTouches,__runPos.x,__runPos.y,36,minCount))
    __runAt=_now;
  if(__binoPos&&touchAliveNear(__liveTouches,__binoPos.x,__binoPos.y,36,minCount))
    __binoAt=_now;
  if(typeof __flyBtnState!=="undefined")
    for(var _fk in __flyBtnState){
      var _fs=__flyBtnState[_fk];
      if(_fs.id!==null&&_fs.x!=null&&
         touchAliveNear(__liveTouches,_fs.x,_fs.y,36,minCount))
        _fs.at=_now;
    }
}
/*__touchAliveEnd*/
var __joyMaybeZoneTakeover=null, __binoPointerId=null, __binoStandby={}, __binoAt=0;
var __jumpPointerId=null, __jumpStandby={}, __jumpAt=0;
var __actPointerId=null, __actAt=0, __runPointerId=null, __runAt=0;
/* 按钮主指位置 (A183): 活手指名单刷新活动时刻要认位置, 同摇杆
   lastPos/转视角 drag.x。备指登记也改 {t,x,y}, 接替资格查名单。 */
var __jumpPos=null, __actPos=null, __runPos=null, __binoPos=null;
var __runClickSuppressUntil=0;
var __resetFlyButtons=null;
/* 瞬时输入收尾 (A115): 失焦/切后台/按 Esc 时, 键盘、拖镜、摇杆、跳跃按住、
   飞行升降、望远按钮一起松开。旧版只清键盘, 手机按着摇杆切出去再回来
   人会自己走、按着跳回来跳满高、飞行升降也粘住。奔跑是点按开关, 不清。
   A165 分软硬两档: 失焦/切后台是软收尾——移动立刻停, 但摇杆和转视角
   那根手指记成「孤指」留 2.5 秒, 回来手指还按着一动就续上, 不用抬手
   重按 (通知栏拉下又推回、来电横幅闪一下都走这条); Esc/回菜单/进游戏
   是硬收尾, 孤指一并清掉。跳/望远/飞行不续, 回来要重新按, 免得粘住。 */
function resetTransientInput(soft){
  keys={}; __keySuppress={}; observing=false;   /* keyup 可能丢在窗口外, 抑制表不锁死 (A203) */
  if(soft&&drag)__dragOrphan={id:drag.id,x:drag.x,y:drag.y,
    until:performance.now()+2500};
  else if(!soft)__dragOrphan=null;
  drag=null; __dragStandby={};
  __binoPointerId=null; __binoStandby={}; __binoAt=0; __binoPos=null;
  __jumpPointerId=null; __jumpStandby={}; __jumpAt=0; __jumpPos=null;
  __actPointerId=null; __actAt=0; __actPos=null; __runPos=null;
  __liveTouches=null;   /* 名单是收尾前的旧账 (A183): 回来手指真还在, 下一记 touch 事件重建, 不拿旧名单判活 */
  if(__runPointerId!==null)
    __runClickSuppressUntil=performance.now()+600;
  __runPointerId=null; __runAt=0;
  joyVec.x=joyVec.y=0;
  if(__resetJoystick)__resetJoystick(!!soft);
  if(typeof jumpAnim!=="undefined"&&jumpAnim&&jumpAnim.held)jumpRelease();
  window.flyUp=false; window.flyDown=false;
  if(__resetFlyButtons)__resetFlyButtons();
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
function unlockMouse(){ observing=false; __binoPointerId=null; __binoStandby={}; __binoAt=0; __binoPos=null;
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
  /* 白模有自己的拖镜 (A182): 游戏转视角不许同时登记, 不然
     白模里转一圈机位, 游戏 yaw 也跟着转, 退出白模镜头跳一截。 */
  if(typeof massing!=="undefined"&&massing)return;
  /* GTA式PC手感: 第三人称点画面锁定鼠标, 移动鼠标直接转视角(Esc退出); 其他人称不锁, 保持拖动 */
  if(e.button===2){
    if(typeof camMode!=="undefined"&&camMode===0&&mode!=="menu"&&!paused&&
       !document.body.classList.contains("photo")){ observing=true; lockMouse(); }
    return;
  }
  /* cancel 宽限内左半屏落指先续摇杆 (A175): 系统刚抢走摇杆触摸,
     这一下大概率是同一根拇指再落下, 落偏到摇杆区上沿外也接上,
     不许变成转视角把摇杆晾到回中。 */
  if(e.pointerType!=="mouse"&&__joyTryResume&&__joyTryResume(e))return;
  /* 转视角不被第二指抢 (A164): 已有手指在拖时新手指只登记备选,
     主指抬起后备指从它当前位置接替, 视角不跳也不断。摇杆手指
     落在摇杆上不进这里, 两只手各管各的。
     A179: 主指 1.4 秒没动静多半抬手事件丢了, 新落指直接接管
     (旧指降备指, 还按着能再接回), 不让新指永远只是备指。
     A180: 先查活手指名单——主指按住不动没产生移动但名单里
     还在, 不是僵死, 不许新指抢。 */
  __refreshTouchAlive(1);
  if(drag){
    var _now=performance.now();
    if(e.pointerId!==drag.id&&e.pointerType!=="mouse"&&
       touchStaleTakeover(_now-(drag.t||0),1400)){
      /* 降备指记最后真动静不记接管时刻 (A182): 记接管时刻
         僵死指永远新鲜, 新指一抬它复活占位, 下一根手指
         又被它挡 1.4 秒转不动视角。 */
      __dragStandby[drag.id]={x:drag.x,y:drag.y,t:drag.t||0,
        fake:drag.fake,land:drag.land};
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:_now,
        fake:fakeLand,land:innerWidth>innerHeight};
      return;
    }
    __dragStandby[e.pointerId]={x:e.clientX,y:e.clientY,t:_now,
      fake:fakeLand,land:innerWidth>innerHeight};return}
  __dragOrphan=null;   /* 新手指落下, 旧孤指作废 (A165) */
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),
    fake:fakeLand,land:innerWidth>innerHeight};
  lockMouse();
});
renderer.domElement.addEventListener("contextmenu",function(e){
  if(mode!=="menu"||(typeof massing!=="undefined"&&massing))
    e.preventDefault();   /* 右键是望远镜, 不弹浏览器菜单; 白模同理 (A182) */
});
addEventListener("mousemove",function(e){
  if(!document.pointerLockElement||typeof camMode==="undefined"||camMode!==0||mode==="menu"||paused)return;
  var _bf=(typeof binoFov!=="undefined"?binoFov:25)/60;
  var _sens=observing?.0026*_bf:.0026;   /* 望远镜倍率越高转得越慢, 远景不飘 */
  yaw-=clampLookDelta(e.movementX,120)*_sens;   /* 锁定接上/卡顿后首记大跳变钳住 (A204) */
  pitch=Math.max(observing?-.55:-.32,Math.min(observing?1.25:1.15,
    pitch+clampLookDelta(e.movementY,120)*(observing?.0022*_bf:.0022)));  /* 举镜时可仰看楼顶/俯看操场 */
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
addEventListener("blur",function(){resetTransientInput(true)});
/* 回焦续摇杆 (A178): 横幅闪一下就回来、拇指还按着没动，不等
   下一次 pointermove 就按原方向接着走；拖太久的孤指不续。 */
addEventListener("focus",function(){
  if(__joyFocusResume)__joyFocusResume();
});
/* 切后台收尾: 松开全部瞬时输入 (A115), 停环境声; 回来重置帧时钟,
   不让隐藏期间的长间隔污染帧率统计、也不一回来就窜一步。
   A165: 只在切走时软收尾, 回来不再硬清——不然刚记下的孤指
   还没等手指动就被回来这一下清掉, 续接永远等不到。 */
var __audioWasRunning=false;
document.addEventListener("visibilitychange",function(){
  if(document.hidden)resetTransientInput(true);
  try{
    if(document.hidden){
      __audioWasRunning=!!(AC&&AC.state==="running");
      if(__audioWasRunning)AC.suspend();
    }else{
      if(typeof last!=="undefined")last=performance.now();
      if(typeof __qLast!=="undefined")__qLast=0;
      if(__audioWasRunning&&AC&&AC.state!=="running")AC.resume();
      __audioWasRunning=false;
      /* 回前台续摇杆 (A182): 内嵌浏览器切回来不一定发 focus,
         只靠 focus 续接时拇指还按着不动人物也不走, 像断触。
         与 focus 同一判定: 快速回来才续, 拖太久只留移动续接。 */
      if(__joyFocusResume)__joyFocusResume();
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
    observing=false; __binoPointerId=null; __binoStandby={}; __binoAt=0; __binoPos=null;
    var bb2=$("btnBino"); if(bb2)bb2.classList.remove("on");
  }
  var bb=$("btnBino"); if(bb)bb.style.display=(inGame&&camMode===0)?"":"none";   /* 望远只给第三人称 */
  if(typeof binoFxUpdate==="function")binoFxUpdate();   /* 面板弹出/暂停时遮罩立刻收掉, 不糊在选项上 */
  __toastPump();   /* 面板关掉后播排队的提示、恢复被盖住冻结的那条 (A194/A195) */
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
  var _p=pointerPoint(e);
  /* 鼠标在窗口外松手 (A184): pointerup 没送回来, 回窗口第一下
     悬停就把拖动收尾, 不转视角; 右键同理放下望远镜。备指还
     按着时 __dragEnd 照常让备指接替。 */
  if(drag&&e.pointerId===drag.id&&mouseDragReleased(e.pointerType,e.buttons)){
    __dragEnd(e); return;
  }
  if(observing&&mouseBinoReleased(e.pointerType,e.buttons,__binoPointerId)){
    observing=false; var _bb=$("btnBino"); if(_bb)_bb.classList.remove("on");
  }
  __refreshTouchAlive(2);   /* 主指按住不动但名单里还在就不算僵死 (A180) */
  /* 左下区第二指先归转视角 (A177)，但摇杆主指僵死够久时它
     接管摇杆 (A178)，不许人物按旧方向自己走、镜头还跟着转。 */
  if(__joyMaybeZoneTakeover&&__joyMaybeZoneTakeover(e,_p))return;
  if(__dragStandby[e.pointerId]){
    var _dNow=performance.now();
    __dragStandby[e.pointerId]={x:_p.clientX,y:_p.clientY,t:_dNow,
      fake:fakeLand,land:innerWidth>innerHeight};
    /* 备指真在滑、主指僵死 (A179): 正在动的手指接管转视角,
       旧主指降备指; 主指还活着时备指照旧不抢 (A164)。 */
    if(drag&&e.pointerId!==drag.id&&
       touchStaleTakeover(_dNow-(drag.t||0),1400)){
      __dragStandby[drag.id]={x:drag.x,y:drag.y,t:drag.t||0,   /* A182 同上 */
        fake:drag.fake,land:drag.land};
      delete __dragStandby[e.pointerId];
      drag={id:e.pointerId,x:_p.clientX,y:_p.clientY,t:_dNow,
        fake:fakeLand,land:innerWidth>innerHeight};
      return;
    }
  }
  /* 失焦孤指续接 (A165): 回来手指还按着, 第一一下移动只重新锚定
     不转视角 (免得把失焦期间手指的漂移算成一甩), 之后照常拖。
     鼠标没按住的悬停移动不算, 孤指直接作废。 */
  if(!drag&&__dragOrphan&&e.pointerId===__dragOrphan.id){
    if(performance.now()>__dragOrphan.until||
       (e.pointerType==="mouse"&&!(e.buttons&1))){__dragOrphan=null;return}
    drag={id:e.pointerId,x:_p.clientX,y:_p.clientY,t:performance.now(),
      fake:fakeLand,land:innerWidth>innerHeight}; __dragOrphan=null;
    return;
  }
  if(!drag||e.pointerId!==drag.id)return;
  drag.t=performance.now();
  /* 按着转视角真转屏 (A178): 旧坐标系的差值会把镜头甩一大截，
     第一下只重新锚定，之后照常拖。 */
  if(fakeLand!==drag.fake||(innerWidth>innerHeight)!==drag.land){
    drag.x=_p.clientX; drag.y=_p.clientY;
    drag.fake=fakeLand; drag.land=innerWidth>innerHeight;
    return;
  }
  var _dx=clampLookDelta(_p.clientX-drag.x,160),   /* 队列旧点/手指瞬移不甩镜头 (A204) */
      _dy=clampLookDelta(_p.clientY-drag.y,160);
  if(fakeLand){var _t=_dx; _dx=_dy; _dy=-_t}
  var _bs=observing?Math.max(.35,(typeof binoFov!=="undefined"?binoFov:25)/60):1;   /* 举镜滑动转头放慢, 倍率越高越慢 */
  yaw-=_dx*.0059*(window.__camSens||1)*_bs; /* A515/A521 视角跟手+可调 */
  pitch=Math.max(observing?-.55:(typeof camMode!=="undefined"&&camMode===0)?-.32:-.12,
    Math.min(observing?1.25:1.15,pitch+_dy*.004*_bs));   /* 举镜可仰看楼顶/俯看操场, 与鼠标锁定一致 */
  if(typeof camManualAt!=="undefined")camManualAt=performance.now()/1000;
  drag.x=_p.clientX; drag.y=_p.clientY;
});
function __dragEnd(e){
  if(__dragStandby[e.pointerId]){delete __dragStandby[e.pointerId];return}
  if(__dragOrphan&&e.pointerId===__dragOrphan.id){__dragOrphan=null;return}
  if(!drag||e.pointerId!==drag.id)return;
  drag=null;
  /* 备指接替 (A164) 选最近动过的那根 (A179), 从它当前位置拖起;
     它的活动时刻原样保留, 若其实是僵死残影, 新指落下/滑动
     能立刻按僵死规矩接管, 不再等一轮。 */
  var _bestId=null,_bestT=-1,_dNow2=performance.now();
  for(var id in __dragStandby){
    var _bp=__dragStandby[id], _bt=_bp.t||0;
    /* 僵死备指不接替 (A183, 同摇杆 A182): 抬手事件丢了的备指
       几分钟后复活占位, 新手指落下先被它挡一截转不动视角。 */
    if(!standbyPromotable(_bt,_dNow2,
       touchAliveNear(__liveTouches,_bp.x,_bp.y,36,1)))continue;
    if(_bt>_bestT){_bestT=_bt;_bestId=id}
  }
  if(_bestId!==null){
    var p=__dragStandby[_bestId]; delete __dragStandby[_bestId];
    drag={id:isNaN(+_bestId)?_bestId:+_bestId,x:p.x,y:p.y,t:p.t||0,
      fake:p.fake===undefined?fakeLand:p.fake,
      land:p.land===undefined?(innerWidth>innerHeight):p.land};
  }
}
addEventListener("pointerup",function(e){
  /* 鼠标右键抬起只放鼠标举的镜子 (A205, 同 mouseBinoReleased):
     手指按着望远按钮时混用鼠标右键一抬, 旧版把手指的镜子也放下。 */
  if(e.button===2&&__binoPointerId===null)observing=false;
  __dragEnd(e)});
/* 多指各管各的 (A115): 摇杆/拖镜那根手指被系统取消, 不连带放下另一只手
   按着的望远镜; 望远按钮那根手指的取消由按钮自己按 id 处理 (A165,
   含备指接替), 这里只管鼠标右键。 */
addEventListener("pointercancel",function(e){
  __dragEnd(e);
  if(e.pointerType==="mouse"&&e.button===2&&__binoPointerId===null){
    observing=false; __binoStandby={}; __binoAt=0; __binoPos=null;
    var b=$("btnBino"); if(b)b.classList.remove("on");
  }
});
addEventListener("wheel",function(e){
  if(!wheelZoomAllowed(mode,paused,__anyOverlayOpen(),
      typeof massing!=="undefined"&&massing))return;
  /* 触控板捏合 (ctrl+滚轮) 归镜头缩放, 不让浏览器把整页放大;
     面板里不拦, 列表滚动和页面缩放照常 (A184)。 */
  if(e.ctrlKey)e.preventDefault();
  var dy=wheelDeltaPx(e.deltaY,e.deltaMode);   /* Firefox 行模式折算 (A184) */
  if(observing&&typeof camMode!=="undefined"&&camMode===0){
    /* 举镜时滚轮调倍率: FOV 36(约1.7x)..15(约4x), 默认25(约2.4x) */
    binoFov=Math.max(15,Math.min(36,binoFov+dy*.02));
    var _m=$("binoMag"); if(_m)_m.textContent=(60/binoFov).toFixed(1)+"×";
  }else camDist=Math.max(5,Math.min(22,camDist+dy*.012));
},{passive:false});
/* joystick (A164 断触根治): 用户真机反馈横屏摇杆光断触——手指还
   按着移动就停、摇杆回中。旧版四处会误放: ①第二根手指落在摇杆上
   直接抢走 active, 它一抬就清零, 第一指还按着也停; ②lostpointer-
   capture 当成松手, iOS 抓取被收回就清零; ③move/up 只听摇杆元素,
   抓取失效后手指滑出圈外事件就丢; ④长按呼出菜单/双指手势被
   系统抢走触摸 (pointercancel) 立刻清零。
   新状态机: 落在摇杆上的手指全登记, 第一指是主指、其余是备指,
   主指不被抢; 主指真抬起且还有备指按着, 备指无缝接替 (方向
   不变); move/up/cancel 听 window 按 pointerId 过滤, 滑到哪都
   跟; lostpointercapture 不再当松手; 系统 cancel 先留 520ms 宽限
   保持方向, 手指在左半屏再落下无缝续上 (A175), 超时才回中; 滑出圈外
   方向钳制+浮动原点继续走。奔跑/跳/互动/转视角是别的 pointerId,
   互不干扰。
   A177 补三洞: ①摇杆按着时左下区再落一指, 以前登记成摇杆备指——
   右手想转视角却纹丝不动, 左手一抬它还接替成摇杆, 像断触。现在
   区里第二指直接归转视角, 只有落在圈上的才算摇杆备指。②系统丢了
   抬手事件时主指僵死, 新按压永远只是备指、人物再也不走; 主指
   1.4 秒没动静又有新指落圈上, 新指接管 (方向原样保留), 旧指降备指,
   还按着就能再接替回来。③按着摇杆转屏 (点「横」/手机自动转),
   client 坐标轴翻转会让方向拧 90°; lastVec 改记游戏坐标, 转屏后
   第一下移动按原方向重新锚定原点、圈跟到指下。
   A178 再补: ①浮动落指原点认拇指本身, 落在左/下边缘不再被
   钳回的圈心推着往左后走; 行程收短推满不用顶到圈外。②主指
   僵死时左下区新指/已落下的区内第二指也能接管, 备指移动同样
   接管; 备指不因失焦被清掉, 僵死备指动一下还能在宽限内接上。
   ③横幅失焦快速回焦、拇指还按着不动就续走。④真转屏 (不只
   假横屏) 第一下移动重新锚定, 摇杆和转视角都不拧不甩。 */
/*__joystickStart*/
(function(){
  var joy=$("joy"),knob=$("knob");
  var active=null;                 /* 主指 pointerId */
  var standby={};                  /* 备指 id -> {x,y,t} 最新位置与时刻 */
  var origin=null;                 /* 浮动原点 (client 坐标) */
  var lastVec={x:0,y:0};           /* 上次钳制向量 (游戏坐标, A177 转屏不拧) */
  var lastVecMax=0;                /* lastVec 对应的行程 (A178 转屏等比缩放) */
  var lastPos=null;                /* 主指最新位置 (孤指转备指用, A165) */
  var lastActiveAt=0;              /* 主指最近一次动静 (僵死判定, A177) */
  var activeFakeLand=false;        /* 主指落下时的转屏状态 (A177) */
  var activeLandscape=false;       /* 主指落下时真横竖屏 (A178 真转屏重锚) */
  var zoneDrag={};                 /* 左下区第二指暂归转视角的登记 (A178 僵死接管) */
  /* 游戏向量 -> client 向量: apply 里 lx=v.y,ly=-v.x 的逆运算 */
  function clientVec(gv){return fakeLand?{x:-gv.y,y:gv.x}:{x:gv.x,y:gv.y}}
  var graceTimer=null, graceUntil=0;
  /* 失焦孤指 (A165): 软收尾时主指转孤指留 2.5 秒, 回来同指一动
     按原方向续上; 超时/抬起/硬收尾才真回中。 */
  var orphanId=null, orphanVec={x:0,y:0}, orphanPos=null;
  var orphanUntil=0, orphanTimer=null;
  /* 半径只在按下时量一次 (A167): 以前每次 pointermove 都
     getBoundingClientRect, 拇指一滑就强制重排一次布局, 手机
     本来就卡, 摇杆跟着一顿一顿像断触。按下量好缓存, 转屏/
     改窗口尺寸时若还按着再重量。 */
  var cachedMax=0;
  /* 圈心缓存 (A168): 原点漂移时圈要跟着走, 位置只认缓存不量布局,
     滑动中零 getBoundingClientRect (A167 的规矩不破)。
     漂移走 transform 不写 left/top (A171): 以前拇指滑出圈外每一下
     pointermove 都写 left/top/bottom, 浏览器每下重排一遍 HUD 布局,
     手机本来就卡、摇杆跟着一顿一顿像断触。现在 left/top 只在落指
     时定一次锚点, 漂移量写 transform (合成器直接挪, 不碰布局),
     圈在旋转的 #app 里 transform 轴向与 left/top 一致, 位置不变。 */
  var basePos=null, baseR=0, baseAnchor=null;
  var fixedOrigin=null;   /* A501 摇杆固定: 底座钉在左下, 原点恒为固定圈心, 手指在哪按都不漂 */
  var lastKnobTx=null, lastBaseTx=null;
  /* 钮/圈 transform 只在真变了才写 (A178): pointermove 频率比
     帧率高, 同一个位置反复写样式白占主线程。半像素取整肉眼无差。 */
  function setKnob(x,y){
    var tx="translate("+(Math.round(x*2)/2)+"px,"+(Math.round(y*2)/2)+"px)";
    if(tx!==lastKnobTx){lastKnobTx=tx; knob.style.transform=tx}
  }
  function setBaseTx(x,y){
    var tx="translate("+(Math.round(x*2)/2)+"px,"+(Math.round(y*2)/2)+"px)";
    if(tx!==lastBaseTx){lastBaseTx=tx; joy.style.transform=tx}
  }
  function measureMax(){
    var r=joy.getBoundingClientRect();
    fixedOrigin={x:r.left+r.width/2,y:r.top+r.height/2};
    cachedMax=joyTravelRadius(fakeLand?r.height:r.width);
    baseR=(fakeLand?r.height:r.width)/2;
    return cachedMax;
  }
  function maxR(){return cachedMax||measureMax()}
  /* 转屏后圈径变了 (横108/竖124), 旧向量按新行程等比缩放,
     方向和推力都不变, 不会转完屏人物自己慢一截 (A178)。 */
  function scaledVec(v){
    var m=maxR();
    if(lastVecMax&&m!==lastVecMax){
      var s=m/lastVecMax;
      return{x:v.x*s,y:v.y*s};
    }
    return{x:v.x,y:v.y};
  }
  addEventListener("resize",function(){
    if(active===null){cachedMax=0;return}
    measureMax();
    /* 视口变了圈跟回拇指下 (A182): 内嵌浏览器栏伸缩/转屏时
       左下区钳制界跟着变, 旧版只重量半径, 圈停在旧钳制位、
       钮离拇指一截, 看着像摇杆断了。按当前方向重锚原点,
       joyVec 不变; 活动时刻不刷新, resize 不算手指动静,
       僵死判定不被浏览器栏伸缩续命。 */
    if(lastPos&&origin){
      var _at=lastActiveAt;
      lastVec=scaledVec(lastVec); lastVecMax=cachedMax;
      moveBaseTo(lastPos.x,lastPos.y);
      var _cv=clientVec(lastVec);
      origin=fixedOrigin||center();
      apply(lastPos.x,lastPos.y);
      lastActiveAt=_at;
    }
  });
  function center(){
    var r=joy.getBoundingClientRect();
    return{x:r.left+r.width/2,y:r.top+r.height/2};
  }
  /* 圈跟原点一起漂 (A168): 以前只有原点漂、圈留在落指处, 拇指
     滑远了摇杆钮离拇指越来越远, 方向看着拧巴、像断触。现在超出
     圈外的部分圈也跟着挪, 钮始终在拇指底下; 圈心仍钳在左下区
     (joyBaseClamp), 不漂到屏幕中间挡画面、也不压到右边按钮上。 */
  function shiftBase(ex,ey){return{dx:0,dy:0}}   /* A501 底座固定不漂 */
  function apply(x,y){
    lastPos={x:x,y:y};
    lastActiveAt=performance.now();
    /* 按着摇杆转了屏 (A177/A178): 假横屏开关和真横竖屏都会翻
       坐标轴, 原点还留在旧坐标系里方向会拧。按转屏前的游戏
       方向重新锚定, 圈跟到指下, 人物方向不变, 手指不用抬。 */
    if(active!==null&&(fakeLand!==activeFakeLand||
       (innerWidth>innerHeight)!==activeLandscape)){
      activeFakeLand=fakeLand;
      activeLandscape=innerWidth>innerHeight;
      measureMax();
      lastVec=scaledVec(lastVec); lastVecMax=cachedMax;
      moveBaseTo(x,y);
      var cv0=clientVec(lastVec);
      origin=fixedOrigin||center();
    }
    var max=maxR();
    origin=fixedOrigin||center();   /* A501 原点恒为固定圈心 */
    var v=joyClampVector(x-origin.x,y-origin.y,max);
    var lx=v.x,ly=v.y;
    if(fakeLand){lx=v.y;ly=-v.x}                /* 转屏坐标换算同旧版 */
    lastVec={x:lx,y:ly}; lastVecMax=max;        /* 游戏坐标 (A177) */
    setKnob(lx,ly);
    var jd=joyDeadzone(lx/max,ly/max); joyVec.x=jd.x; joyVec.y=jd.y;
  }
  function clearGrace(){if(graceTimer){clearTimeout(graceTimer);graceTimer=null}
    graceUntil=0}
  function clearOrphan(){
    if(orphanTimer){clearTimeout(orphanTimer);orphanTimer=null}
    orphanId=null; orphanVec={x:0,y:0}; orphanPos=null; orphanUntil=0;
  }
  function release(){
    clearGrace(); clearOrphan();
    active=null; standby={}; origin=null; lastVec={x:0,y:0}; lastVecMax=0; lastPos=null;
    lastActiveAt=0;
    basePos=null; baseAnchor=null;
    joyVec.x=joyVec.y=0; knob.style.transform=""; lastKnobTx=null;
    joy.classList.remove("on");
    joy.style.transform=""; lastBaseTx=null;
    joy.style.left=""; joy.style.top=""; joy.style.bottom="";  /* 浮动圈回老家 (A166) */
  }
  /* 圈跟到拇指底下 (A166): 位置用游戏坐标写 left/top, 转屏时
     元素本身在旋转的 #app 里, 写法与不转屏一致。 */
  function moveBaseTo(cx,cy){
    /* A501 摇杆固定别乱跑: 底座不跟手指, 只返回固定圈心 */
    joy.style.transform=""; joy.style.left=""; joy.style.top=""; joy.style.bottom="";
    measureMax();
    return fixedOrigin;
  }
  function hasStandby(){
    for(var id in standby)return true;
    return false;
  }
  /* 宽限 (A164/A178): 系统 cancel 或只剩僵死备指时方向先保持
     520ms。僵死备指若真还按着, 动一下就在宽限内接管; 没动静
     就回中, 不粘人。真松手且没备指不进这里, 立刻停。 */
  function beginGrace(){
    clearGrace();
    graceUntil=performance.now()+520;
    graceTimer=setTimeout(function(){graceTimer=null;
      if(active===null)release()},520);
  }
  function expireOrphan(){
    clearOrphan();
    if(promote())return;
    if(hasStandby())beginGrace(); else release();
  }
  /* 僵死主指接管 (A178): 新指/备指/区内第二指接管时方向原样
     保留, 旧主指降备指——万一它还按着, 新指抬起它还能接回。
     A182: 降备指时活动时刻记它最后一次真动静、并标 stale,
     不记接管时刻——旧版记接管时刻, 僵死指在 promote 的
     2.5 秒窗口里永远新鲜, 新指一抬它就复活带着人物自己走;
     现在它要么在活手指名单里、要么真动一下, 才接得回。 */
  function takeover(id,x,y){
    standby[active]={x:lastPos?lastPos.x:x,y:lastPos?lastPos.y:y,
      t:lastActiveAt,stale:true,fake:activeFakeLand,land:activeLandscape};
    active=id;
    activeFakeLand=fakeLand;
    activeLandscape=innerWidth>innerHeight;
    moveBaseTo(x,y);
    var cv=clientVec(scaledVec(lastVec));
    origin=fixedOrigin||center();
    apply(x,y);
  }
  function promote(){
    /* 备指接替选最近动过的 (A182, 同转视角/跳/望远 A179):
       旧版选先登记的, 两根备指时接替的是早就不动的那根,
       真在滑的那根反而成备指, 方向纹丝不动像断触。
       资格: 2.5 秒内动过, 或活手指名单里真还在 (按住不动
       的备指不因超时被判死, A180 同理); 僵死降级的旧指
       (stale) 光靠时间新鲜不算, 必须名单里在——它真动一下
       时 standby 移动会把 stale 洗掉。没资格的先留着
       (A178), 宽限内一动还能接管, 不动宽限到点回中。 */
    var _bestId=null,_bestT=-1,_now=performance.now();
    for(var id in standby){
      var p0=standby[id];
      var _alive=touchAliveNear(__liveTouches,p0.x,p0.y,36,1);
      if(p0.stale&&!_alive)continue;
      if(!standbyPromotable(p0.t,_now,_alive))continue;   /* A183 抽共用判定 */
      if((p0.t||0)>_bestT){_bestT=p0.t||0;_bestId=id}
    }
    if(_bestId!==null){
      var id=_bestId, p=standby[id];
      delete standby[id];
      active=isNaN(+id)?id:+id;
      activeFakeLand=p.fake===undefined?fakeLand:p.fake;
      activeLandscape=p.land===undefined?(innerWidth>innerHeight):p.land;
      var cv=clientVec(scaledVec(lastVec));
      origin=fixedOrigin||center();
      if(activeFakeLand!==fakeLand||
         activeLandscape!==(innerWidth>innerHeight)){
        /* 备指位置还是转屏前的坐标 (A178): 先按原方向走, 第一下
           真移动在 apply 里重新锚定, 不拿旧坐标算方向。 */
        lastPos={x:p.x,y:p.y};
        lastActiveAt=performance.now();
        setKnob(lastVec.x,lastVec.y);
        var jd=joyDeadzone(lastVec.x/(lastVecMax||maxR()),
          lastVec.y/(lastVecMax||maxR()));
        joyVec.x=jd.x; joyVec.y=jd.y;
      }else{
        moveBaseTo(p.x,p.y);   /* 圈跟到接替的拇指下 (A167) */
        apply(p.x,p.y);
      }
      return true;
    }
    return false;
  }
  function start(e,floating){
    e.preventDefault(); e.stopPropagation();
    var stealVec=null;
    if(active!==null){
      if(e.pointerId===active)return;
      __refreshTouchAlive(1);   /* 主指按住不动但名单里还在就不算僵死 (A180) */
      if(joyStaleTakeover(floating,performance.now()-lastActiveAt)){
        /* 主指僵死 (A177/A178): 系统把抬手事件丢了, 它再也不会
           动。新指接管、方向原样保留, 旧指降备指——万一它还
           按着, 新指抬起它还能接替回来。圈上新指等 1.4 秒,
           左下区新指等 2.2 秒: 直行时左手稳住不动、右手在区里
           落指转视角是常事, 不能太早误判成接管。 */
        standby[active]={x:lastPos?lastPos.x:e.clientX,
          y:lastPos?lastPos.y:e.clientY,t:lastActiveAt,stale:true,   /* A182 同 takeover */
          fake:activeFakeLand,land:activeLandscape};
        stealVec={x:lastVec.x,y:lastVec.y};
        active=null;
      }else if(floating){
        /* 左下区第二指归转视角 (A177): 摇杆已经有主指了, 这根
           多半是右手伸过来转镜头的。登记成摇杆备指会让视角
           纹丝不动、左手一抬它还接替成摇杆, 正是「光断触」。
           落在圈上的才算摇杆备指 (下面分支)。先登记 zoneDrag,
           主指后来僵死时它移动就能接管摇杆 (A178)。 */
        zoneDrag[e.pointerId]=true;
        if(drag)__dragStandby[e.pointerId]={x:e.clientX,y:e.clientY,
          t:performance.now(),fake:fakeLand,land:innerWidth>innerHeight};
        else{__dragOrphan=null;
          drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),
            fake:fakeLand,land:innerWidth>innerHeight}}
        return;
      }else{
        standby[e.pointerId]={x:e.clientX,y:e.clientY,t:performance.now(),
          fake:fakeLand,land:innerWidth>innerHeight};
        try{joy.setPointerCapture(e.pointerId)}catch(_e){}
        return;                     /* 主指不被第二指抢走 */
      }
    }
    try{joy.setPointerCapture(e.pointerId)}catch(_e){}
    /* 孤指过期不续旧方向 (A180): 切后台定时器被节流, 孤指的
       2.5 秒定时器没来得及清, 几分钟后回来第一下落指还按失焦
       前的方向续走, 人物自己窜出去。宽限路径 A165 查了时间戳,
       孤指路径漏了——过期就整套收尾, 按新落指算。 */
    if(orphanId!==null&&performance.now()>orphanUntil)release();
    /* 孤指还在按着又有新手指落摇杆 (A165): 新指当主指, 孤指转备指,
       新指抬起孤指还能接替, 两根都不丢。 */
    var resumeVec=null;
    if(orphanId!==null&&e.pointerId!==orphanId){
      var op=orphanPos||{x:e.clientX,y:e.clientY};
      standby[orphanId]={x:op.x,y:op.y,t:performance.now(),stale:true,   /* A182: 孤指可能已抬, 名单里在/真动才接回 */
        fake:op.fake,land:op.land};
      resumeVec={x:orphanVec.x,y:orphanVec.y};
      clearOrphan();
    }else if(orphanId!==null){     /* 孤指自己重新落下 */
      resumeVec={x:orphanVec.x,y:orphanVec.y};
      clearOrphan();
    }
    /* cancel 宽限内续接: 原点按落点反推方向不回中; 宽限已过
       (后台定时器被节流没来得及清) 就按正常按下以圈心为原点,
       不拿几分钟前的方向续 (A165)。 */
    if(!resumeVec&&stealVec)resumeVec=stealVec;
    if(!resumeVec&&(lastVec.x||lastVec.y)&&
       performance.now()<=graceUntil)
      resumeVec={x:lastVec.x,y:lastVec.y};
    clearGrace();
    active=e.pointerId;
    activeFakeLand=fakeLand;
    activeLandscape=innerWidth>innerHeight;
    measureMax();            /* 按下量一次半径, 滑动中不再量布局 (A167) */
    joy.classList.add("on");
    if(resumeVec){
      /* 续接/接管都把圈挪到拇指下; resumeVec 是游戏坐标 (A177) */
      moveBaseTo(e.clientX,e.clientY);
      var cv=clientVec(scaledVec(resumeVec));
      origin=fixedOrigin||center();
    }
    else if(floating){
      /* 原点认拇指本身 (A178): 圈心会被钳回屏幕内, 以前原点
         跟着钳, 拇指落在左/下边缘一落指人物就往左后漂。 */
      moveBaseTo(e.clientX,e.clientY);
      origin=fixedOrigin||center();
    }
    else origin=center();
    /* 固定圈按下时圈心就是原点 (A168): 记下缓存, 滑出圈外圈才
       能跟着漂; 续接/浮动路径 moveBaseTo 已记, 不覆盖。锚点同记
       (A171): 固定圈没写 left/top, transform 从老家位置起算漂移。 */
    if(!basePos){basePos=joyGamePoint(origin.x,origin.y,fakeLand,innerWidth);
      baseAnchor={x:basePos.x,y:basePos.y}}
    apply(e.clientX,e.clientY);
  }
  joy.addEventListener("pointerdown",function(e){start(e,false)});
  /* 左下整片都是摇杆 (A166): 落偏不用抬手重瞄; 游戏外/面板/白模/
     拍照时不抢, 那时这片该归转视角或面板。 */
  var zone=$("joyZone");
  if(zone)zone.addEventListener("pointerdown",function(e){
    if(e.pointerType==="mouse")return;
    if(typeof mode!=="undefined"&&(mode==="menu"||paused))return;
    if(typeof massing!=="undefined"&&massing)return;
    if(document.body.classList.contains("photo"))return;
    start(e,true);
  });
  addEventListener("pointermove",function(e){
    var p=pointerPoint(e);
    if(e.pointerId===active){apply(p.clientX,p.clientY);return}
    /* 孤指续接 (A165): 回来同指还按着一动就恢复主指, 原点按
       当前位置反推, 方向跟失焦前一致; 超时或鼠标没按住就作废,
       还有备指按着先让备指接 (A178)。 */
    if(orphanId!==null&&e.pointerId===orphanId){
      if(performance.now()>orphanUntil||
         (e.pointerType==="mouse"&&!(e.buttons&1))){expireOrphan();return}
      active=orphanId;
      activeFakeLand=fakeLand;
      activeLandscape=innerWidth>innerHeight;
      moveBaseTo(p.clientX,p.clientY);
      var cv=clientVec(scaledVec(orphanVec));   /* orphanVec 是游戏坐标 (A177) */
      origin=fixedOrigin||center();
      clearOrphan();
      apply(p.clientX,p.clientY);
      return;
    }
    if(standby[e.pointerId]){
      standby[e.pointerId]={x:p.clientX,y:p.clientY,t:performance.now(),
        fake:fakeLand,land:innerWidth>innerHeight};
      if(active!==null&&joyStaleTakeover(false,
         performance.now()-lastActiveAt)){
        /* 备指一动接管僵死主指 (A178): 主指抬手事件丢了, 备指
           还在滑就该由它说了算, 不等它抬起重按。 */
        delete standby[e.pointerId];
        takeover(e.pointerId,p.clientX,p.clientY);
      }else if(active===null&&graceTimer){
        /* 宽限内僵死备指动了 (A178): 它真还按着, 直接接管,
           方向按宽限前的 lastVec 反推不回中。宽限早过期了
           (后台定时器被节流没清, A180) 就按新落指算, 原点认
           拇指本身, 不拿几分钟前的方向续。 */
        var _graceAlive=performance.now()<=graceUntil;
        clearGrace();
        delete standby[e.pointerId];
        active=e.pointerId;
        activeFakeLand=fakeLand;
        activeLandscape=innerWidth>innerHeight;
        measureMax();
        moveBaseTo(p.clientX,p.clientY);
        if(_graceAlive){
          var cv2=clientVec(scaledVec(lastVec));
          origin=fixedOrigin||center();
        }else origin=fixedOrigin||center();
        joy.classList.add("on");
        apply(p.clientX,p.clientY);
      }
    }
  });
  function end(e,cancelled){
    if(zoneDrag[e.pointerId])delete zoneDrag[e.pointerId];
    if(standby[e.pointerId]){delete standby[e.pointerId];return}
    if(orphanId!==null&&e.pointerId===orphanId){expireOrphan();return}
    if(e.pointerId!==active)return;
    active=null;
    if(promote())return;            /* 还有手指按着, 无缝接替 */
    /* 系统抢走触摸不是玩家松手 (A175), 或只剩僵死备指 (A178):
       方向先保持 520ms, 手指再落下/备指动一下就续上。真松手
       且没备指立刻停, 不粘人。 */
    if(cancelled||hasStandby())beginGrace();
    else release();
  }
  addEventListener("pointerup",function(e){end(e,false)});
  addEventListener("pointercancel",function(e){end(e,true)});
  /* 活手指刷新 (A180): 名单里主指位置附近还有触点, 说明拇指
     还按着只是没动, 刷新活动时刻不误判僵死。 */
  __joyTouchAlive=function(touches,minCount){
    if(active!==null&&lastPos&&
       touchAliveNear(touches,lastPos.x,lastPos.y,36,minCount))
      lastActiveAt=performance.now();
  };
  /* 宽限续接入口 (A175): 画布落指先问这里, 左 62% 内就按浮动
     摇杆续上 (圈挪到指下、方向反推不回中), 右边不抢转视角。 */
  __joyTryResume=function(e){
    if(active!==null||!graceTimer)return false;
    if(performance.now()>graceUntil)return false;
    if(typeof mode!=="undefined"&&(mode==="menu"||paused))return false;
    if(typeof massing!=="undefined"&&massing)return false;
    if(document.body.classList.contains("photo"))return false;
    var g=joyGamePoint(e.clientX,e.clientY,fakeLand,innerWidth);
    if(!joyGraceResumeAt(g.x,VW()))return false;
    start(e,true);
    return true;
  };
  /* 区内第二指接管僵死主指 (A178): 它先归转视角 (A177), 但
     摇杆主指 2.2 秒没动静、它还在滑, 说明主指抬手事件丢了
     或拇指换了位——把它从转视角里摘出来接管摇杆。 */
  __joyMaybeZoneTakeover=function(e,p){
    if(!zoneDrag[e.pointerId]||active===null)return false;
    if(!joyStaleTakeover(true,performance.now()-lastActiveAt))
      return false;
    delete zoneDrag[e.pointerId];
    if(drag&&drag.id===e.pointerId)drag=null;
    if(__dragStandby[e.pointerId])delete __dragStandby[e.pointerId];
    takeover(e.pointerId,p.clientX,p.clientY);
    return true;
  };
  /* 回焦续摇杆 (A178): 横幅闪一下快速回来、拇指还按着不动,
     不等下一次移动就按原方向接着走。拖太久不续, 只留移动
     续接; 面板/菜单/白模/拍照时不续, 免得隔着面板自己走。 */
  __joyFocusResume=function(){
    if(active!==null||orphanId===null||!orphanPos)return;
    if(!joyFocusResumeDue(performance.now(),orphanUntil))return;
    if(typeof mode!=="undefined"&&(mode==="menu"||paused))return;
    if(typeof massing!=="undefined"&&massing)return;
    if(document.body.classList.contains("photo"))return;
    active=orphanId;
    activeFakeLand=orphanPos.fake===undefined?fakeLand:orphanPos.fake;
    activeLandscape=orphanPos.land===undefined?
      (innerWidth>innerHeight):orphanPos.land;
    var cv=clientVec(scaledVec(orphanVec));
    origin=fixedOrigin||center();
    var pos=orphanPos;
    clearOrphan();
    if(activeFakeLand!==fakeLand||
       activeLandscape!==(innerWidth>innerHeight)){
      lastPos={x:pos.x,y:pos.y};
      lastActiveAt=performance.now();
      setKnob(lastVec.x,lastVec.y);
      var jd=joyDeadzone(lastVec.x/(lastVecMax||maxR()),
        lastVec.y/(lastVecMax||maxR()));
      joyVec.x=jd.x; joyVec.y=jd.y;
    }else{
      moveBaseTo(pos.x,pos.y);
      apply(pos.x,pos.y);
    }
  };
  /* lostpointercapture 不当松手 (A164): 抓取被收回时手指可能还
     按着, window 上的 move/up 照样收得到, 以它们为准。 */
  joy.addEventListener("contextmenu",function(e){e.preventDefault()});
  /* 软收尾 (失焦/切后台, A165): 移动停下 (joyVec 已被 reset 清零),
     主指转孤指留 2.5 秒等续接, 摇杆钮先不回中; 重复软收尾
     (blur 后又 hidden) 不许把刚记下的孤指清掉。硬收尾全清。 */
  __resetJoystick=function(soft){
    zoneDrag={};   /* 转视角登记随收尾一起清, 不留僵死接管入口 */
    if(soft&&(active!==null||orphanId!==null||graceTimer)){
      if(active!==null){
        orphanId=active;
        orphanVec={x:lastVec.x,y:lastVec.y};
        orphanPos=lastPos?{x:lastPos.x,y:lastPos.y,
          fake:activeFakeLand,land:activeLandscape}:null;
        orphanUntil=performance.now()+2500;
        if(orphanTimer)clearTimeout(orphanTimer);
        orphanTimer=setTimeout(function(){orphanTimer=null;
          if(active===null&&orphanId!==null)expireOrphan()},2500);
        /* 备指保留 (A178): 主指回来续不上时, 还按着的备指能接 */
        active=null; origin=null;
        joyVec.x=joyVec.y=0;
      }
      return;
    }
    release();
  };
})();
/*__joystickEnd*/
/* iOS 双指手势不抢触摸 (A164): 左手摇杆+右手转视角在 Safari 眼里
   是捏合缩放, gesturestart 一触发两根手指一起 pointercancel,
   就是「光断触」。游戏中拦掉, 主菜单不拦。长按菜单同理。 */
["gesturestart","gesturechange","gestureend"].forEach(function(t){
  document.addEventListener(t,function(e){
    /* 白模从主菜单进时 mode 还是 menu (A182): 只看 mode 的
       守卫在白模里全失效, 双指捏合/长按照样抢触摸。 */
    if((typeof mode!=="undefined"&&mode!=="menu")||
       (typeof massing!=="undefined"&&massing))e.preventDefault()});
});
/* 触摸移动不许变成页面滚动/下拉刷新 (A166): touch-action:none 在
   微信等内嵌浏览器里偶尔不被认, 手指一滑页面就想滚、触摸被取消,
   摇杆和转视角一起断。游戏画面和 HUD 上直接拦; 面板是 overlay
   不在 #hud 里, 列表滚动不受影响。 */
document.addEventListener("touchmove",function(e){
  if(typeof mode==="undefined"||
     (mode==="menu"&&!(typeof massing!=="undefined"&&massing)))return;   /* A182 白模同上 */
  var t=e.target;
  if(t&&(t===renderer.domElement||
     (t.closest&&t.closest("#hud,#massBar,#rotateHint,#photoExit"))))
    e.preventDefault();
},{passive:false});
/* 活手指名单 (A180): touch 事件的 touches 是当前所有手指,
   抄一份坐标留着——pointerdown 比 touchstart 先到, 落指那一下
   查的是上一份名单 (主指在不在); 落指/滑动后名单更新, 主指
   还在就刷新活动时刻, 按住不动不误判僵死。只听不拦, passive
   不挡浏览器的滚动判定。 */
["touchstart","touchmove","touchend","touchcancel"].forEach(function(t){
  document.addEventListener(t,function(e){
    /* 白模从主菜单进 mode 还是 menu (A183, 同 A182 守卫): 名单
       不更新的话白模里判活全靠旧账, 退出白模还带着进游戏。 */
    if(typeof mode==="undefined"||
       (mode==="menu"&&!(typeof massing!=="undefined"&&massing)))return;
    var list=[];
    for(var i=0;i<e.touches.length;i++)
      list.push({clientX:e.touches[i].clientX,clientY:e.touches[i].clientY});
    __liveTouches=list;
    if(t==="touchstart"||t==="touchmove")__refreshTouchAlive(2);
  },{passive:true});
});
/* 长按菜单不抢触摸 (A181): 摇杆圈/触控按钮早拦了 contextmenu,
   左下浮动区、顶栏按钮、状态小签、白模栏没拦——安卓长按弹出
   菜单就把触摸取消, 摇杆按着不动正好是长按。游戏中 HUD 与
   白模栏一律拦, 主菜单不拦。 */
document.addEventListener("contextmenu",function(e){
  if(typeof mode==="undefined"||
     (mode==="menu"&&!(typeof massing!=="undefined"&&massing)))return;   /* A182 白模同上 */
  var t=e.target;
  if(t&&t.closest&&t.closest("#hud,#massBar,#rotateHint,#photoExit"))
    e.preventDefault();
});
$("touchBtns").addEventListener("contextmenu",function(e){e.preventDefault()});
/* A515 按下即时反馈: 轻震一下 (不支持的设备静默), 视觉缩放走 CSS :active */
document.addEventListener("pointerdown",function(e){
  if(e.target&&e.target.closest&&e.target.closest(".tbtn,.iconbtn")&&
     navigator.vibrate)try{navigator.vibrate(8)}catch(_e){}
},true);
/* 按住类按钮都抓指针 (A115): 手指滑出按钮再松开, 松手事件也回到按钮,
   跳跃不会粘成满高、飞行不会一直升降。
   A164: 跳按钮按 pointerId 认手指——另一根手指在按钮上按下/抬起
   不许把按住的那根的跳跃放掉; lostpointercapture 同摇杆, 不当松手,
   松手听 window。
   A179: 按钮主指也记活动时刻。抬手事件被系统丢了时旧登记会
   一直占位、再按跳/互动/奔跑全没反应; 主指够久没动静后新按压
   接管触发, 短时双指仍不连发。滑动也算活动, 按住滑出按钮的
   手指不会被误判僵死。 */
addEventListener("pointermove",function(e){
  var _now=performance.now();
  if(e.pointerId===__jumpPointerId){__jumpAt=_now;
    __jumpPos={x:e.clientX,y:e.clientY}}
  else if(__jumpStandby[e.pointerId])
    __jumpStandby[e.pointerId]={t:_now,x:e.clientX,y:e.clientY};
  if(e.pointerId===__actPointerId){__actAt=_now;
    __actPos={x:e.clientX,y:e.clientY}}
  if(e.pointerId===__runPointerId){__runAt=_now;
    __runPos={x:e.clientX,y:e.clientY}}
  if(e.pointerId===__binoPointerId){__binoAt=_now;
    __binoPos={x:e.clientX,y:e.clientY}}
  else if(__binoStandby[e.pointerId]){
    __binoStandby[e.pointerId]={t:_now,x:e.clientX,y:e.clientY};
    if(__binoPointerId!==null&&
       touchStaleTakeover(_now-__binoAt,1400)){
      /* A182: 降备指记最后真动静; A183: 位置一并记, 接替查名单 */
      __binoStandby[__binoPointerId]={t:__binoAt,
        x:__binoPos?__binoPos.x:e.clientX,
        y:__binoPos?__binoPos.y:e.clientY};
      delete __binoStandby[e.pointerId];
      __binoPointerId=e.pointerId; __binoAt=_now;
      __binoPos={x:e.clientX,y:e.clientY};
    }
  }
});
$("btnJump").addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
  var _now=performance.now();
  __refreshTouchAlive(1);   /* 蓄力按住不动的主指名单里还在就不算僵死 (A183) */
  if(__jumpPointerId!==null&&e.pointerId!==__jumpPointerId){
    if(!touchStaleTakeover(_now-__jumpAt,800)){
      __jumpStandby[e.pointerId]={t:_now,x:e.clientX,y:e.clientY};
      try{this.setPointerCapture(e.pointerId)}catch(_e){}
      return;
    }
    __jumpStandby[__jumpPointerId]={t:__jumpAt,   /* 旧指降备指, 还按着能接回 */
      x:__jumpPos?__jumpPos.x:e.clientX,
      y:__jumpPos?__jumpPos.y:e.clientY};
  }
  __jumpPointerId=e.pointerId; __jumpAt=_now;
  __jumpPos={x:e.clientX,y:e.clientY};
  delete __jumpStandby[e.pointerId];
  try{this.setPointerCapture(e.pointerId)}catch(_e){} jump()});
function __jumpEnd(e){
  if(__jumpStandby[e.pointerId]){delete __jumpStandby[e.pointerId];return}
  if(e.pointerId!==__jumpPointerId)return;
  __jumpPointerId=null; __jumpPos=null;
  var _bestId=null,_bestT=-1,_jNow=performance.now();
  for(var id in __jumpStandby){
    var _jp=__jumpStandby[id];
    /* 僵死备指不接替 (A183): 不然 held 粘住, 跳多高不再由手决定 */
    if(!standbyPromotable(_jp.t,_jNow,
       touchAliveNear(__liveTouches,_jp.x,_jp.y,36,1)))continue;
    if(_jp.t>_bestT){_bestT=_jp.t;_bestId=id}
  }
  if(_bestId!==null){   /* 还有手指按着跳, 按住状态不放掉 */
    var _jbp=__jumpStandby[_bestId];
    delete __jumpStandby[_bestId];
    __jumpPointerId=isNaN(+_bestId)?_bestId:+_bestId;
    __jumpAt=_bestT; __jumpPos={x:_jbp.x,y:_jbp.y};
    if(typeof jumpAnim!=="undefined"&&jumpAnim)jumpAnim.held=true;
    return;
  }
  __jumpAt=0; jumpRelease();
}
addEventListener("pointerup",__jumpEnd);
addEventListener("pointercancel",__jumpEnd);
/* 互动按手指认人 (A165): 一根手指按住没抬, 第二根再落按钮不连发
   (免得纪念章和作息任务一口气触发两个); 抬起/取消后才能再按。
   A179: 主指僵死 900ms 后新按压接管, 不被丢失的抬手事件锁死。 */
$("btnAct").addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
  var _now=performance.now();
  __refreshTouchAlive(1);   /* 按住不动的主指名单里还在就不连发 (A183) */
  if(__actPointerId!==null&&e.pointerId!==__actPointerId&&
     !touchStaleTakeover(_now-__actAt,900))return;
  __actPointerId=e.pointerId; __actAt=_now;
  __actPos={x:e.clientX,y:e.clientY};
  try{this.setPointerCapture(e.pointerId)}catch(_e){}   /* 同跳/望远抓指针 (A181) */
  interact()});
$("btnAct").onclick=function(e){if(e.detail===0)interact()};   /* 键盘回车 (A181), 指针的 click 已在 pointerdown 触发过 */
addEventListener("pointerup",function(e){
  if(e.pointerId===__actPointerId){__actPointerId=null;__actAt=0;__actPos=null}});
addEventListener("pointercancel",function(e){
  if(e.pointerId===__actPointerId){__actPointerId=null;__actAt=0;__actPos=null}});
function syncRunToggle(){
  var b=$("btnRun"); if(!b)return;
  b.style.background=runToggle?"rgba(232,192,122,.85)":"";
  b.style.color=runToggle?"#16233c":"";
  b.setAttribute("aria-pressed",runToggle?"true":"false");
}
/* 奔跑按下即切换 (A165): 旧版等松手 click 才切, 左手摇杆按着、
   右手点奔跑, 松手稍滑出按钮 click 就不来、奔跑没切上还以为断触。
   现在 pointerdown 立刻切, 松手补来的 click 抑制掉不许切回去
   (按住多久都一样); 键盘 Enter/空格的 click 没有 pointerdown,
   照常走 onclick。 */
function toggleRun(){runToggle=!runToggle;syncRunToggle()}
$("btnRun").addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
  var _now=performance.now();
  __refreshTouchAlive(1);   /* 按住不动的主指名单里还在就不多切一次 (A183) */
  /* A179: 主指僵死 900ms 后新按压接管切换, 不被丢失的抬手锁死 */
  if(__runPointerId!==null&&e.pointerId!==__runPointerId&&
     !touchStaleTakeover(_now-__runAt,900))return;
  __runPointerId=e.pointerId; __runAt=_now;
  __runPos={x:e.clientX,y:e.clientY};
  try{this.setPointerCapture(e.pointerId)}catch(_e){}   /* 同跳/望远抓指针 (A181) */
  toggleRun()});
function __runEnd(e){
  if(e.pointerId===__runPointerId){__runPointerId=null;__runAt=0;__runPos=null;
    __runClickSuppressUntil=performance.now()+600}}
addEventListener("pointerup",__runEnd);
addEventListener("pointercancel",__runEnd);
$("btnRun").onclick=function(){
  /* 指针按压已经在 pointerdown 切过; 还登记着主指时补来的
     click (含僵死旧指迟到的 click) 不许再切回去 (A179)。 */
  if(__runPointerId!==null||
     performance.now()<__runClickSuppressUntil)return;
  toggleRun()};
syncRunToggle();
/* 手机举望远镜: 按住「望远」不放, 另一只手右半屏滑动看风景, 松开放下; 只给第三人称 */
(function(){
  var b=$("btnBino"); if(!b)return;
  function down(e){ e.preventDefault(); e.stopPropagation();
    if(typeof camMode!=="undefined"&&camMode===0&&mode!=="menu"&&!paused&&
       !document.body.classList.contains("photo")){
      /* 第二根手指落望远只登记备指 (A165), 不抢主指; 主指抬起
         备指还按着就接替, 镜子不放下。A179: 主指僵死 1.4 秒后
         新落指接管 (旧指降备指), 抬手事件丢了镜子也不锁死。 */
      var _now=performance.now();
      __refreshTouchAlive(1);   /* 举镜按住不动的主指名单里还在就不算僵死 (A183) */
      if(__binoPointerId!==null&&e.pointerId!==__binoPointerId){
        if(!touchStaleTakeover(_now-__binoAt,1400)){
          __binoStandby[e.pointerId]={t:_now,x:e.clientX,y:e.clientY};
          return;
        }
        __binoStandby[__binoPointerId]={t:__binoAt,
          x:__binoPos?__binoPos.x:e.clientX,
          y:__binoPos?__binoPos.y:e.clientY};
      }
      observing=true; __binoPointerId=e.pointerId; __binoAt=_now;
      __binoPos={x:e.clientX,y:e.clientY};
      delete __binoStandby[e.pointerId];
      b.classList.add("on");
      try{b.setPointerCapture(e.pointerId)}catch(_e){} } }
  function up(e){
    if(__binoStandby[e.pointerId]){delete __binoStandby[e.pointerId];return}
    if(e.pointerId!==__binoPointerId)return;
    __binoPointerId=null; __binoPos=null;
    var _bestId=null,_bestT=-1,_bNow=performance.now();
    for(var id in __binoStandby){
      var _bp2=__binoStandby[id];
      /* 僵死备指不接替 (A183): 不然镜子举着放不下 */
      if(!standbyPromotable(_bp2.t,_bNow,
         touchAliveNear(__liveTouches,_bp2.x,_bp2.y,36,1)))continue;
      if(_bp2.t>_bestT){_bestT=_bp2.t;_bestId=id}
    }
    if(_bestId!==null){   /* 最近动过的备指接替, 镜子不放下 */
      var _bbp=__binoStandby[_bestId];
      delete __binoStandby[_bestId];
      __binoPointerId=isNaN(+_bestId)?_bestId:+_bestId;
      __binoAt=_bestT; __binoPos={x:_bbp.x,y:_bbp.y};
      return;
    }
    __binoAt=0;
    observing=false; b.classList.remove("on"); }
  b.addEventListener("pointerdown",down);
  /* 松手听 window 按 id 过滤, lostpointercapture 不当松手 (A165,
     同摇杆 A164): 抓取被 iOS 收回时手指可能还按着, 以 window
     的 up/cancel 为准。 */
  addEventListener("pointerup",up);
  addEventListener("pointercancel",up);
  b.addEventListener("contextmenu",function(e){e.preventDefault()});
  /* 倍率按住连调 (A183): 以前只能一下一下点 ＋/－, 举着镜子
     另一只手还要转视角, 点三下调一档太费手。落指先走一档,
     按住 350ms 后每 90ms 连走; 松手/取消/失焦/放下镜子都停,
     第二根手指落另一档直接换向不叠加。 */
  var __zoomId=null,__zoomDelay=null,__zoomTick=null;
  function zoomStep(d){
    if(typeof binoFov==="undefined")return;
    binoFov=Math.max(15,Math.min(36,binoFov+d));
    var m=$("binoMag"); if(m)m.textContent=(60/binoFov).toFixed(1)+"×";
  }
  function zoomStop(id){
    if(id!==undefined&&id!==__zoomId)return;
    __zoomId=null;
    if(__zoomDelay){clearTimeout(__zoomDelay);__zoomDelay=null}
    if(__zoomTick){clearInterval(__zoomTick);__zoomTick=null}
  }
  function zoom(d){ return function(e){ e.preventDefault(); e.stopPropagation();
    zoomStop();
    __zoomId=e.pointerId;
    zoomStep(d);
    __zoomDelay=setTimeout(function(){__zoomDelay=null;
      __zoomTick=setInterval(function(){
        if(!observing){zoomStop();return}   /* 镜子放下了不空调 */
        zoomStep(d)},90)},350);
  } }
  $("binoIn").addEventListener("pointerdown",zoom(-3));
  $("binoOut").addEventListener("pointerdown",zoom(3));
  addEventListener("pointerup",function(e){zoomStop(e.pointerId)});
  addEventListener("pointercancel",function(e){zoomStop(e.pointerId)});
  addEventListener("blur",function(){zoomStop()});
  if(document.body.classList.contains("touch")){ var h=$("binoHow");
    if(h)h.textContent="右侧＋/－调倍率 · 松开「望远」放下"; }
})();

/* ============ actions ============ */
function nearMedal(){
  if(!groundActOk(player.position.y))return null;   /* 天上不收章 (A233) */
  var best=null,bd=4.2;
  medals.forEach(function(m){if(m.got)return;
    var d=Math.hypot(player.position.x-m.def.x,player.position.z-m.def.z);
    if(d<bd){bd=d;best=m}});
  return best;
}
function medalCount(){return medals.filter(function(m){return m.got}).length}
function interact(){
  if(mode==="menu"||paused||document.body.classList.contains("photo"))return;   /* 拍照不盲互动 (A206) */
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

/*__taskIndoorPureStart*/
/* 人在对的楼里就算赶上 (A225): 作息点是楼栋中心/门口一个点,
   锚点修回真实坐标后大半楼里能完成, 但实验楼北栋 (考场在
   南栋点位 32 米外)、男生宿舍二栋/女生宿舍二栋 (离回寝点
   34/36 米) 人明明在楼里、锚点距离还是超 8.5 米——考试记
   缺考、熄灯记错过。按作息点坐标认楼: 点位对上哪栋、人在
   哪栋 (含同组另一栋) 就算到, 引导距离同判定。 */
function taskBuildingMatch(s,bid){
  if(!s||!bid)return false;
  /* 教室节点选了班后点位挪到自己班 x (3..53), 离楼栋锚点最远
     27 米: 西头/东头班坐在自己教室里照样超距, 按 cls 认楼 */
  if(s.cls&&bid==="lide")return true;
  var pts=[[s.x,s.z]]; if(s.alt)pts.push([s.alt.x,s.alt.z]);
  for(var i=0;i<pts.length;i++){
    var x=pts[i][0],z=pts[i][1];
    if(x===28&&z===-59&&bid==="lide")return true;
    if(x===-56&&z===80&&bid==="canteen")return true;
    if(x===94&&z===-92&&(bid==="lab"||bid==="labW"))return true;
    if(x===92&&z===104&&(bid==="boy1"||bid==="boy2"))return true;
    if(x===26&&z===68&&(bid==="girl1"||bid==="girl2"))return true;
  }
  return false;
}
/*__taskIndoorPureEnd*/
function tryTask(manual){
  if(dayOver||taskIdx>=schedule.length)return;
  /* 楼顶/天上不算赶上 (A233): 作息点是平面坐标, 站立德楼楼顶
     正下方就是教室点位, 旧版在楼顶把课「上完」、食堂楼顶吃
     完饭、实验楼楼顶考完试。楼里的人 indoor 放行 (楼层高度
     不看), 室外离地 3 米内才算到; 没赶上照常走错过判定。 */
  if(onRoof||(!indoor&&!groundActOk(player.position.y)))return;
  var s=schedule[taskIdx], ep=effPos();
  var d=Math.hypot(ep.x-s.x,ep.z-s.z);
  if(s.alt)d=Math.min(d,Math.hypot(ep.x-s.alt.x,ep.z-s.alt.z));
  if(indoor&&taskBuildingMatch(s,indoor.b.id))d=0;   /* 在对的楼里就算到 (A225) */
  if(d>8.5)return;
  if(timeMin<s.t-20){ if(manual)toast("还没到时间",fmt(s.t)+" 才"+s.n+"，可以先逛逛、进楼看看，或把时间调快。"); return; }
  var late=taskIdx>0&&timeMin>s.t+12&&/节|早读|周测/.test(s.n)&&timeMin>leaveUntil;   /* 第一天早读不记迟到, 新手先认路 */
  var wasBreak=s.n==="大课间";
  ensureStats(); ensureLife();
  /* 作息数值同一天只结算一次 (A231): 重过同一关键日照常赶上
     每一节, 但学力/科目/人缘/状态数值不再叠第二遍——以前回
     菜单重进把一天的课刷几遍就能把学力科目刷到顶。考试照常
     考、成绩以最新一遍为准 (A223), 小目标进度也不重复记。 */
  var firstGain=typeof taskGainOnce==="function"
    ?taskGainOnce(life.taskDone,gaoStamp(campaign.repeat,campaign.day),taskIdx)
    :true;
  if(firstGain){
  Object.keys(s.fx).forEach(function(k){
    stats[k]=k==="money"?Math.max(0,(stats[k]||0)+s.fx[k]):Math.max(0,Math.min(100,(stats[k]||0)+s.fx[k]))});
  if(campaign){campaign.social=stats.social;campaign.money=stats.money}
  stats.mood=Math.min(100,stats.mood+3);
  }
  var wrongNote=firstGain?"":"（这一项今天已经赶上过一遍了，数值不重复算。）";
  if(firstGain&&!s.exam&&/节|早读/.test(s.n)){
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
  if(firstGain)recordLifeTask(s);   /* 小目标进度不重复记 (A231) */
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

var __endShownAt=0;   /* 结算面板弹出时刻, 连点守卫用 (A230) */
function finishDay(){
  dayOver=true; marker.visible=false;
  ensureCampaign(); ensureStats(); ensureLife();
  if(life.day===campaign.day){
    life.progress.healthy=(stats.sleep>=42&&stats.fatigue<=78&&stats.hunger<=78)?1:0;
    checkLifeGoals(true);
  }
  campaign.study=stats.study||campaign.study;
  campaign.social=stats.social; campaign.money=stats.money;
  /* 重过同一天结算总账只记一次 (A223): 日记页已在说明这一天
     结过账, totalDone/daysDone/noLateDays 不再累加, 日记页
     本身照常换成最新一遍。 */
  if(!dayAlreadyCounted(life.diary,campaign.repeat,campaign.day)){
    campaign.totalDone+=doneCount; campaign.totalLate+=lateCount;
    life.daysDone=(life.daysDone||0)+1;
    if(!lateCount)life.noLateDays=(life.noLateDays||0)+1;
  }
  if(seasonForDay(campaign.day).wx==="snow")life.snowDay=1;
  campaign.carry={sleep:stats.sleep,mood:stats.mood};
  var who={boy:"男生住校生",girl:"女生住校生",commuter:"走读生"}[identity];
  var day=campaignDay(), isFinal=campaign.day>=CAMPAIGN_DAYS.length-1;
  var score=Math.round(Math.max(0,Math.min(100,
    doneCount/schedule.length*58+stats.mood*.14+stats.sleep*.1+
    (100-stats.fatigue)*.07+(100-stats.hunger)*.07+medalCount()*.6+
    lifeGoalsDone()*3-lateCount*2.5)));
  var grade=score>=90?"S":score>=78?"A":score>=64?"B":score>=48?"C":"D";
  if(score>(life.bestDay||0))life.bestDay=score;
  setTimeout(function(){checkAch()},1600);   /* 等结算面板先出来, 成就提示排在后面; 回菜单由 checkAch 攒着补播 (A186/A192/A196), 旧版 mode 守卫让它连记账都跳过 */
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
  /* 结算面板迟到 900ms 弹 (A186/A202): 回了主菜单/切了模式不弹;
     这期间开了别的面板就等关了再弹, 不叠上去。成绩日记已记账。 */
  var _endTries=0;
  (function _showEnd(){
    setTimeout(function(){
      var act=endOverlayAction(mode,__anyOverlayOpen(),_endTries,
        eventHeld(document.body.classList.contains("photo"),
          typeof massing!=="undefined"&&massing)||
        (typeof __eventQueue!=="undefined"&&__eventQueue.length>0));
      if(act==="drop")return;
      if(act==="wait"){_endTries++;_showEnd();return}
      __endShownAt=performance.now();
      $("endOverlay").classList.remove("hidden");paused=true;
    },_endTries?700:900);
  })();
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
/* 传送/进出楼/进场落地动量清理 (A207/A208): 以前只有 enterRoom/
   goRoof 清 velY, 地图传送、验收机位、出楼、回菜单再进游戏都
   不清——半空开地图传送到地面, 落地先砸一下镜头下沉; 冲刺中
   传送/重进, 人物带着旧速度在新地点滑一截。统一一处清:
   竖直速度、腾空标记、水平动量、实测速度、落地缓冲全归零。 */
function clearLandingMotion(){
  velY=0; airborne=false; wasAirborne=false;
  moveVel.x=0; moveVel.z=0; actSpdS=0; turnLeanS=0;
  velS.x=0; velS.z=0; landDip=0; sprintAmt=0;
  if(typeof jumpAnim!=="undefined"&&jumpAnim&&jumpAnim.held)jumpRelease();
}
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
    camMode===3?"拉高俯瞰，认路和看全校布局用。":"越肩跟随：起步有加速、松手滑步停，跑久了镜头慢慢回到身后。点画面锁鼠标，按住右键举望远镜看风景，举镜时滚轮调倍率。",false,"view");   /* 连按 V 只留最新一条 (A187) */
}
/* 关面板后暂停状态统一重算 (A199): 以前各面板关闭按钮无条件
   paused=false (生活/存档/留言/黑板/班级/楼栋目录/摸兜/传送),
   结算或事件叠在上面时关底下那层就把世界放行、WASD 在面板后
   挪人 (A198 只修了事件选择那一条)。主菜单里开存档/留言会置
   paused=true, 旧关闭在菜单里又不复位, 菜单背景一直冻着。现在
   所有关闭路径都走这里: 游戏里还有任一面板开着就保持暂停,
   全关了才放行; 菜单里一律不暂停。 */
function syncPausedAfterClose(){
  paused=mode!=="menu"&&overlayPausedAfterClose(
    document.querySelectorAll(".overlay:not(.hidden)").length);
}
function closeOverlays(){
  ["mapOverlay","pauseOverlay","lifeOverlay","wheelOverlay","miniOverlay"].forEach(function(id){$(id).classList.add("hidden")}); /* A514 选完动作轮盘要关 */
  if(window.__wheelSlideCleanup)window.__wheelSlideCleanup();
  /* A145/A199: 只要还有任一 overlay 没关就保持暂停。 */
  syncPausedAfterClose();
}
/* Esc 关最上面一层, 走各面板自己的关闭按钮逻辑 (班级回上一层、
   存档/留言恢复暂停状态、黑板不写入)。事件选择/摸兜/结算必须做决定,不关;
   没有面板时先退拍照, 不让 Esc 在拍照模式里按了没反应 (A145)。 */
function escapeOverlay(){
  /* 必须做决定的面板在上面时 Esc 谁都不关 (A200): 旧版先查可关
     列表, 事件/结算叠在存档/留言上时 Esc 先把底下那层关掉并
     放行世界, 上面那层还盖着。 */
  var blocking=!$("eventOverlay").classList.contains("hidden")||
     !$("snackOverlay").classList.contains("hidden")||
     !$("endOverlay").classList.contains("hidden");
  if(blocking)return;
  var top=[["classOverlay","btnClassOk"],["saveOverlay","btnSaveClose"],
    ["msgOverlay","btnMsgClose"],["boardOverlay","btnBoardCancel"],
    ["dirOverlay","btnDirClose"],["charOverlay","btnCharBack"]];
  for(var i=0;i<top.length;i++){
    var o=$(top[i][0]), b=$(top[i][1]);
    if(o&&!o.classList.contains("hidden")){if(b)b.click();return}
  }
  if(escapePhotoAllowed(document.body.classList.contains("photo"),blocking)&&
     typeof togglePhoto==="function"){togglePhoto();return}
  closeOverlays();
}
document.querySelectorAll("[data-close]").forEach(function(b){b.onclick=closeOverlays});
$("mapOverlay").addEventListener("pointerdown",function(e){
  if(e.target===this)closeOverlays(); /* 点地图面板外直接关 */
});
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
  if(snow&&typeof __buildCanopySnow==="function")__buildCanopySnow(); /* 棚顶积雪 (A327) */
  if(snow&&typeof __buildOutdoorSnow==="function")__buildOutdoorSnow(); /* 露天家具雪盖 (A329) */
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
$("btnCamTour").onclick=function(){
  closeOverlays();
  if(typeof startCamTour==="function"&&startCamTour(false))
    toast("预设镜头漫游","六个机位慢慢推——动一下摇杆或按键就退出，回到你手里。");
  else toast("预设镜头漫游","先到室外再看，楼里推不了。");
};
$("btnScenic").onclick=function(){
  setScenic(!__scenic);
  $("scenicSt").textContent=__scenic?"开":"关";
};
$("btnCompanion").onclick=function(){
  setCompanion(__companion<0);
  $("companionSt").textContent=__companion>=0?"同行中":"关";
};
$("btnBgm").onclick=function(){
  setBgm(!__bgm.on);
  $("bgmSt").textContent=__bgm.on?"开":"关";
};
/* A514 动作按钮真机点不了: 以前只有 onclick, 手机上 click 被
   触摸手势/多指状态吃掉就没反应; 其他按钮全是 pointerdown 立刻触发,
   动作键同规矩。打开时暂停世界, 选完/关掉恢复 (closeOverlays 同步)。 */
function openWheel(){
  if(mode==="menu"||paused)return;
  var g=$("wheelGrid"); g.innerHTML="";
  WHEEL_ACTS.forEach(function(a){
    var b=document.createElement("button");
    b.className="choice"; b.textContent=a[1];
    b.onclick=function(){
      if(b.dataset.slidePick&&b.dataset.slideDone)return;
      if(b.dataset.slidePick)b.dataset.slideDone="1";
      doWheelAct(a[0])};
    g.appendChild(b);
  });
  paused=true;
  $("wheelOverlay").classList.remove("hidden");
  /* A515 长按滑动选 (GTA 轮盘式): 按住动作键滑到选项上松手即选;
     轻点打开再点选项的老路照常。 */
  var _sx=null,_sy=null,_slid=false;
  var _slideMove=function(e){
    if(_sx===null){_sx=e.clientX;_sy=e.clientY}
    if(Math.hypot(e.clientX-_sx,e.clientY-_sy)>=28)_slid=true;
    var el=document.elementFromPoint(e.clientX,e.clientY);
    var ch=el&&el.closest?el.closest("#wheelGrid .choice"):null;
    g.querySelectorAll(".choice").forEach(function(c){
      c.classList.toggle("sel",c===ch)});
  };
  var _slideDone=false;
  var _slideCleanup=function(){
    document.removeEventListener("pointermove",_slideMove);
    document.removeEventListener("pointerup",_slideUp);
    document.removeEventListener("pointercancel",_slideCancel);};
  var _slideUp=function(e){
    if(_slideDone)return; _slideDone=true; _slideCleanup();
    if(!_slid)return; /* 轻点松手不选, 面板保持打开等点选 */
    var el=document.elementFromPoint(e.clientX,e.clientY);
    var ch=el&&el.closest?el.closest("#wheelGrid .choice"):null;
    if(ch){ch.dataset.slidePick="1";ch.click();
      setTimeout(function(){delete ch.dataset.slidePick},350);}
  };
  var _slideCancel=function(){_slideDone=true;_slideCleanup()};
  window.__wheelSlideCleanup=_slideCleanup;
  document.addEventListener("pointermove",_slideMove);
  document.addEventListener("pointerup",_slideUp);
  document.addEventListener("pointercancel",_slideCancel);
}
$("btnWheel").addEventListener("pointerdown",function(e){
  e.preventDefault(); e.stopPropagation(); openWheel();});
$("btnWheel").onclick=function(e){if(e.detail===0)openWheel()}; /* 键盘回车 */
addEventListener("keydown",function(e){
  if(mode==="menu"||paused)return;
  var k=(e.key||"").toLowerCase();
  if(k==="x")openWheel();
  else if(k==="f")fightAct("punch");
  else if(k==="g")doWheelAct("dodge");
});
var __evTestKinds=["power","smoke","fire","water","leak","flu",
  "gatecheck","contraband","storm","snowday"];
var __evTestIdx=0;
$("btnNightEv").onclick=function(){   /* A486/A496 随机事件测试入口, 全部轮换预览 */
  var kind=__evTestKinds[__evTestIdx%__evTestKinds.length];
  if(typeof window.__triggerNightEvent==="function"&&window.__triggerNightEvent(kind)){
    toast("随机事件触发",{power:"停电：全校灯灭，宿舍楼下有人，查寝老师巡查。",
      smoke:"宿舍有烟：随机一栋冒烟，出事那栋去教室趴桌睡，另一边照常睡觉不点名。",
      fire:"火警：男生宿舍楼下冒烟，操场疏散集合。",
      water:"停水：宿舍洗漱凉水停了，楼下排队接水。",
      leak:"水管漏水：走廊积水，维修师傅拆管子。",
      flu:"流感高发：请假人多，开窗通风消毒。",
      gatecheck:"校门口临时检查：进校排队，零食小山又添战利品。",
      contraband:"查寝小风波：查到违禁品，走廊一阵骚动。",
      storm:"暴雨积水：真下雨，操场东路水洼变大，躲连廊底下。",
      snowday:"大雪扫雪：真下雪，早读推迟先扫雪。"}[kind]);
    __evTestIdx++;
  }else toast("随机事件","已经在进行中，或主菜单里不能触发——进漫游/高三再试。");
};
function goMenu(){
  if(window.__autoSave)window.__autoSave();
  if(window.__syncContinue)window.__syncContinue();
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
  clearToasts();   /* 上一局没播完的提示不带回菜单/下一局 (A193) */
  if(typeof clearQueuedEvents==="function")clearQueuedEvents();   /* 排队事件不串局 (A209) */
  if(typeof window.__clearNightEvent==="function")window.__clearNightEvent();   /* A487 大事件不串局 */
  mode="menu"; paused=false; marker.visible=false; dayOver=false;
  $("hud").classList.add("hidden"); $("menu").classList.remove("hidden");
  /* 回菜单关全部面板 (A201): 旧版只关地图/暂停/生活/结算, 结算
     底下压着的存档/留言/班级面板还留在菜单上盖着按钮, 班级点
     「就这样」还会把暂停菜单重新打开在主菜单上。 */
  document.querySelectorAll(".overlay").forEach(function(o){o.classList.add("hidden")});
  paused=false;
  document.body.classList.remove("playing");
  if(typeof resetWorld==="function")resetWorld();
  if(!snow){manualTime=true; timeMin=sunEvent("set")-24;
    if(typeof applyTreeSeason==="function")applyTreeSeason(treeLookForMonth(shanghaiNow().m));}
  applySky(); /* 菜单黄昏定格, 进漫游再回现实时间 */
}
$("btnHome").onclick=goMenu;
/* 结算面板连点守卫 (A230): 面板自己弹出来时正点的手指可能误触
   「下一站/回主菜单」; 点完面板藏起来, 按住回车连发也不许把
   「这几天怎么过」开两遍、关键日多跳一天。 */
function endChoiceBlocked(e){
  return $("endOverlay").classList.contains("hidden")||
    panelClickTooSoon(__endShownAt,performance.now(),e&&e.detail);
}
$("btnEndHome").onclick=function(e){if(!endChoiceBlocked(e))goMenu()};
$("btnAgain").onclick=function(e){
  if(endChoiceBlocked(e))return;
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
    /* roundRect 老 Safari (<16) 没有 (A187): 直接调会抛错, 地图
       画一半停住、下面的地点列表和楼层分布也跟着没了。 */
    __rr(g,X(p[1])-w/2,Z(p[2])-15,w,30,7);
    g.fill();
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
  addSnowSlab(125.5,2.14,-2.2,1.3,.8,.3);   /* 零食小山山顶积雪 (A329) */
  var s=nameSprite("保安亭 · 零食小山",7.5,"#f2c94c"); s.position.set(125.5,4.4,-2.2); scene.add(s); labelSprites.push(s);
})();
var snackDone=false, snackArmed=true, __snackShownAt=0;
function snackEvent(){
  /* 拍照取景时摸兜面板不许弹出来盖画面 (A206); armed 不动,
     退出拍照还站在大门边照常触发, 走远了照常重新武装。 */
  if(mode==="menu"||paused||indoor||onRoof||
     !groundActOk(player.position.y)||   /* 飞过校门不摸兜, 落地再查 (A233) */
     document.body.classList.contains("photo"))return;
  if(mode==="gao"&&identity!=="commuter")return;      /* 住校生不查, 走读生/漫游随机 */
  var d=Math.hypot(player.position.x-130,player.position.z-8);
  if(d>20){snackArmed=true;return}
  if(!snackArmed||d>10.5)return;
  /* 摸兜一天只查一次 (A212): 旧版走远 20 米回来就重新武装,
     来回走赌零食能把心情和饱腹刷满。查过一次, 今天大叔就认你了。 */
  if(!smallGain("snack"))return;
  snackArmed=false;
  if(Math.random()<.5){paused=true; __snackShownAt=performance.now();
    $("snackOverlay").classList.remove("hidden"); chime([392,392]);}
  else{
    stats.mood=Math.min(100,stats.mood+4); renderStats();
    toast("今天运气好，保安没查你","大叔正低头登记，你揣着零食大摇大摆进了门。零食小山今天没长高。");
  }
}

function snackClose(){ $("snackOverlay").classList.add("hidden"); syncPausedAfterClose(); renderStats(); }
/* 摸兜只结算一次 (A230): 面板是走着走着自己弹的, 正点互动的手指
   可能误触; 点完按钮还留着焦点, 按住回车能反复交零食/赌一把,
   心情和饥饿刷来刷去。藏起来或刚弹出 300ms 内的指针点击不算。 */
function snackChoiceBlocked(e){
  return $("snackOverlay").classList.contains("hidden")||
    panelClickTooSoon(__snackShownAt,performance.now(),e&&e.detail);
}
$("btnSnackGive").onclick=function(e){
  if(snackChoiceBlocked(e))return;
  stats.mood=Math.max(0,stats.mood-5);
  for(var i=0;i<3;i++)addSnack((i-1)*.3,2.35+i*.12,(i%2)*.2,90+i);
  snackClose(); toast("零食归小山了","保安大叔点点头：「这就对了。放学再来拿。」小山又高了一点。");
};
$("btnSnackHide").onclick=function(e){
  if(snackChoiceBlocked(e))return;
  if(Math.random()<.5){
    stats.mood=Math.min(100,stats.mood+7); stats.hunger=Math.max(0,stats.hunger-8);
    snackClose(); chime([784,988]); toast("蒙混过关！","兜摸了个寂寞。零食贴身藏着，心跳得比早读还响。");
  }else{
    stats.mood=Math.max(0,stats.mood-8);
    for(var i=0;i<3;i++)addSnack((i-1)*.3,2.35+i*.12,(i%2)*.2,95+i);
    snackClose(); toast("被摸出来了","「兜里鼓鼓囊囊的，还想藏？」零食进了小山，山顶就是你的那包。");
  }
};



/* A519 HUD 布局可调 + 小地图点开大地图 (圣安地列斯手机版) */
var __hudSizeI=1,__hudAlphaI=1;
(function(){
  var sizes=[["小",.85],["中",1],["大",1.18]],alphas=[["淡",.55],["中",.82],["浓",1]];
  var bs=$("btnHudSize"),ba=$("btnHudAlpha");
  if(bs)bs.addEventListener("click",function(){__hudSizeI=(__hudSizeI+1)%3;
    document.documentElement.style.setProperty("--hudScale",sizes[__hudSizeI][1]);
    $("hudSizeSt").textContent=sizes[__hudSizeI][0];});
  if(ba)ba.addEventListener("click",function(){__hudAlphaI=(__hudAlphaI+1)%3;
    document.documentElement.style.setProperty("--hudAlpha",alphas[__hudAlphaI][1]);
    $("hudAlphaSt").textContent=alphas[__hudAlphaI][0];});
  var mm=$("minimap");
  if(mm){mm.style.pointerEvents="auto";mm.style.cursor="pointer";
    mm.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
      if(typeof toggleMap==="function")toggleMap();
      else{var b=$("btnMap");if(b)b.click();}});}
})();

/* A520 攻击键常驻右侧 (校园版 GTA): 点按出拳、连按连招、长按蓄力推人;
   躲闪键打架情境浮现; 油门滑条骑车时出现。打架后果见 fightAct。 */
(function(){
  var atk=$("btnAtk"),dodge=$("btnDodge"),thr=$("thrSlider");
  if(atk){var t0=0,combo=0,lastTap=0,atkId=null;
    /* A256 每指分工+一帧锁存(触控清单): 认第一根手指, 第二根落攻击键不抢不连发;
       松手/被系统取消都把动作锁存进队列, 下一帧 tick 开头补触发——
       快速轻点、滑出按钮、通知栏打断都不丢按。长按>420ms 仍是蓄力推人。 */
    function atkEnd(e){
      if(e.pointerId!==atkId)return;
      atkId=null;
      var held=performance.now()-t0; t0=0;
      window.__latchedActs=window.__latchedActs||[];
      if(held>420){window.__latchedActs.push("push");combo=0;return}
      var now=performance.now();
      combo=(now-lastTap<650)?combo+1:1; lastTap=now;    /* 连按连招 */
      window.__latchedActs.push(combo%3===0?"push":"punch");
    }
    atk.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
      if(atkId!==null)return;
      atkId=e.pointerId; t0=performance.now();
      try{atk.setPointerCapture(e.pointerId)}catch(_e){}
      if(navigator.vibrate)try{navigator.vibrate(8)}catch(_e){}});
    atk.addEventListener("pointerup",function(e){e.preventDefault();e.stopPropagation();atkEnd(e)});
    atk.addEventListener("pointercancel",atkEnd);}
  if(dodge)dodge.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
    if(typeof doWheelAct==="function")doWheelAct("dodge");
    if(navigator.vibrate)try{navigator.vibrate(8)}catch(_e){}});
  if(thr){window.__thrSlider=0;
    thr.addEventListener("input",function(){window.__thrSlider=thr.value/100});
    var reset=function(){thr.value=0;window.__thrSlider=0};
    thr.addEventListener("pointerup",reset);thr.addEventListener("pointercancel",reset);}
})();

/* A521 左手模式/灵敏度 + A522 麻烦值 (恶霸鲁尼手法中国高中化) */
(function(){
  var lh=$("btnLeftHand"),se=$("btnSens"),si=1;
  if(lh)lh.addEventListener("click",function(){
    var on=document.body.classList.toggle("lefthand");
    $("leftHandSt").textContent=on?"开":"关";});
  var levels=[["稳",.16,.75],["中",.12,1],["灵",.07,1.35]];
  if(se)se.addEventListener("click",function(){si=(si+1)%3;
    window.__joyDz=levels[si][1]; window.__camSens=levels[si][2];
    $("sensSt").textContent=levels[si][0];});
})();
var __trouble={v:0,cool:0};
function addTrouble(n,why){
  /* A255 道歉脱身/打架扣被打者圈子统一在 06b 整改层最外层结算:
     旧版道歉在这里 return, 外层信任包装却已先扣 3 点, 道歉成功
     也掉信任; 打架无条件扣普通同学, 世界不认被打的是谁。 */
  __trouble.v=Math.min(5,__trouble.v+n);
  var tag=$("troubleTag");
  if(tag){tag.textContent="麻烦值 "+"●".repeat(__trouble.v)+"○".repeat(5-__trouble.v);
    tag.classList.toggle("hidden",__trouble.v<=0);}
}
function updateTrouble(dt){
  if(__trouble.v<=0)return;
  __trouble.cool-=dt;
  if(__trouble.cool<-45){__trouble.v=Math.max(0,__trouble.v-1);__trouble.cool=0;
    var tag=$("troubleTag");
    if(tag){tag.textContent="麻烦值 "+"●".repeat(__trouble.v)+"○".repeat(5-__trouble.v);
      tag.classList.toggle("hidden",__trouble.v<=0);} return;}
  if(__trouble.v>=2&&typeof npcs!=="undefined"){
    for(var i=0;i<npcs.length;i++){var n=npcs[i];
      if(!n.teacher||!n.g.visible)continue;
      var d=Math.hypot(n.g.position.x-player.position.x,n.g.position.z-player.position.z);
      if(d<(__trouble.v>=4?7:4)&&__trouble.cool<=0){__trouble.cool=20;
        if(window.__onCaught)window.__onCaught(n); /* A255 被抓后果链 */
        if(typeof toast==="function")toast("被老师逮住了",
          "「刚才的事我都看见了。跟我去办公室，把课文抄一遍再说。」麻烦值清零，下次躲着点老师。",true);
        __trouble.v=0; var t2=$("troubleTag"); if(t2)t2.classList.add("hidden");
        if(typeof stats!=="undefined"){stats.mood=Math.max(0,stats.mood-6);
          if(typeof renderStats==="function")renderStats();}
        break;}}}
}

/* A523 课程/课间小游戏 + A524 趣味随机小事件 (恶霸鲁尼手法中国高中化) */
(function(){
  var grid=$("miniGrid"),body=$("miniBody"),note=$("miniNote");
  if(!grid)return;
  function reward(study,mood,msg){
    if(typeof stats!=="undefined"){stats.study=Math.min(999,(stats.study||0)+study);
      stats.mood=Math.min(100,(stats.mood||50)+mood);
      if(typeof renderStats==="function")renderStats();}
    note.textContent=msg; if(window.__miniWin)window.__miniWin(study>0||mood>=5);
    if(typeof chime==="function")chime(study>0?[659,784,988]:[330,262]);
  }
  function choices(list,answer,okMsg,badMsg){
    body.innerHTML="";
    list.forEach(function(c){
      var b=document.createElement("button");b.className="rowbtn";b.textContent=c;
      b.onclick=function(){reward(c===answer?2:0,c===answer?4:-2,c===answer?okMsg:badMsg);body.innerHTML="";};
      body.appendChild(b);});
  }
  var GAMES=[
   ["数学速算",function(){var a=12+Math.floor(Math.random()*40),b=3+Math.floor(Math.random()*9);
     note.textContent=a+" × "+b+" = ? 限时想，选对加学力";
     var ans=a*b;choices([ans,ans+a,ans-b,ans+10].sort(function(){return Math.random()-.5}).map(String),String(ans),
       "对了！"+a+"×"+b+"="+ans+"，数学老师路过点点头。","算错了，正确答案 "+ans+"。草稿纸上再练两道。");}],
   ["英语拼词",function(){var ws=[["campus","校园"],["library","图书馆"],["homework","作业"],["teacher","老师"],["basketball","篮球"]];
     var w=ws[Math.floor(Math.random()*ws.length)];
     var scrambled=w[0].split("").sort(function(){return Math.random()-.5}).join("");
     note.textContent="把字母拼成单词（"+w[1]+"）："+scrambled;
     var opts=[w[0],w[0].slice(1)+w[0][0],w[0].split("").reverse().join("")];
     choices(opts.sort(function(){return Math.random()-.5}),w[0],
       "拼对了："+w[0]+"。英语老师说这词考试常考。","不对，正确拼写 "+w[0]+"，记本子上。");}],
   ["语文默写",function(){note.textContent="「落霞与孤鹜齐飞，」下一句是？";
     choices(["秋水共长天一色","孤舟蓑笠翁","明月松间照","白日依山尽"],"秋水共长天一色",
       "默对了，语文老师最爱考这句。","错了，是「秋水共长天一色」，早读再背一遍。");}],
   ["化学实验",function(){note.textContent="稀释浓硫酸的正确顺序是？";
     choices(["酸入水，沿器壁慢慢倒","水入酸，直接倒","一起倒，快","先加热再倒"],"酸入水，沿器壁慢慢倒",
       "对了：酸入水。化学老师说这条保命。","危险！记住：酸入水，千万别反过来。");}],
   ["地理标图",function(){note.textContent="新郑二中大门朝哪个方向开？（凤台路在学校哪边）";
     choices(["东边","西边","南边","北边"],"东边",
       "对了，大门在东边凤台路。地理老师表示满意。","不对，大门朝东，凤台路在学校东边。");}],
   ["音乐节奏",function(){note.textContent="跟着节拍点：等圆圈变金色的一瞬间点它！";
     body.innerHTML='<button class="rowbtn" id="beatBtn" style="justify-content:center;font-size:22px">●</button>';
     var btn=$("beatBtn"),gold=false,t0=performance.now();
     var iv=setInterval(function(){gold=!gold;btn.style.color=gold?"#ffd76a":"#8a94a8";},520);
     btn.onclick=function(){clearInterval(iv);
       reward(gold?1:0,gold?5:0,gold?"卡上拍了！音乐老师说你节奏感不错。":"差一点，拍子溜走了。再来一次。");
       body.innerHTML="";};}],
   ["投篮",function(){note.textContent="力量条来回摆，停在中间金色区出手！";
     body.innerHTML='<div style="height:16px;background:linear-gradient(90deg,#3a4a6a 40%,#ffd76a 45%,#ffd76a 55%,#3a4a6a 60%);border-radius:8px;position:relative"><i id="shotMark" style="position:absolute;top:-3px;width:4px;height:22px;background:#fff;left:0"></i></div><button class="rowbtn" id="shotBtn" style="justify-content:center;margin-top:10px">出手！</button>';
     var mark=$("shotMark"),pos=0,dir=1;
     var iv=setInterval(function(){pos+=dir*2.4;if(pos>98||pos<0)dir*=-1;mark.style.left=pos+"%";},16);
     $("shotBtn").onclick=function(){clearInterval(iv);
       var hit=pos>43&&pos<57;
       reward(0,hit?8:1,hit?"空心入网！操场边同学喊了声好球。":"砸筐弹出，差一点。捡球再投。");
       body.innerHTML="";};}]
  ];
  GAMES.forEach(function(g){
    var b=document.createElement("button");b.className="choice";b.textContent=g[0];
    b.onclick=function(){window.__curMini=g[0];g[1]()};grid.appendChild(b);});
  var open=$("btnMini"),close=$("btnMiniClose");
  if(open)open.addEventListener("click",function(){
    $("pauseOverlay").classList.add("hidden");
    $("miniOverlay").classList.remove("hidden");paused=true;});
  if(close)close.addEventListener("click",function(){
    $("miniOverlay").classList.add("hidden");body.innerHTML="";
    if(typeof closeOverlays==="function")closeOverlays();});
})();
/* 趣味随机小事件: 每分钟左右一件小事, 只报不催 */
var __funT=35;
function funTick(dt){
  if(typeof mode==="undefined"||mode==="menu"||paused)return;
  __funT-=dt; if(__funT>0)return;
  __funT=45+Math.random()*40;
  var evs=[
   "一只橘猫从花坛边溜过去，几个同学蹲下来逗它，它头也不回。",
   "广播响了：「请高三各班班长课间到政教处领材料。」",
   "有人在操场边喊：「谁的饭卡丢了？……哦不对，咱们扫脸。」全班笑出声。",
   "后排同学把笔转飞了，滚到讲台边，他装作没事人一样去捡。",
   "窗外有人练颠球，颠了二十多个，围观的开始数数。",
   "同桌小声说：「晚自习后去操场走两圈？」",
   "一只麻雀落在窗台上，歪头看教室里的人，铃一响就飞了。",
   "有人把橡皮切成小块当骰子，课间玩得不亦乐乎。",
   "班主任从后门小窗往里看了一眼，全班瞬间坐直，翻书声齐刷刷的。",
   "下课铃响了老师还没停：「再讲最后一道题。」全班趴倒一片。",
   "成绩大榜贴出来了，围了一圈人，有人踮脚找自己名字，有人看完默默回座位。",
   "同桌桌上垒着书墙，五三摞得比人高，风油精就放在手边。",
   "有人念叨寒假计划：「双减之后寒暑假都正常放，回家过年，开学再回来拼。」",
   "大考前有人散布假消息说考试范围变了，班干部站出来辟谣——挑拨的人最怕当面说清。"];
  if(typeof landmarkCaption==="function")
    landmarkCaption("",evs[Math.floor(Math.random()*evs.length)]);
}

/* A525 圈子好感 + 课程等级成长线 + 更多小游戏 + 布局拖动 + 操作速览
   (恶霸鲁尼系统手法中国高中化, 原创实现) */
window.__circles={"学霸":50,"体育生":50,"艺术生":50,"班干部":50,"普通同学":50};
window.__subjLv={"语文":0,"数学":0,"英语":0,"化学":0,"地理":0,"物理":0,"生物":0,"美术":0,"音乐":0,"体育":0};
window.__circleAdd=function(name,d){if(name in window.__circles)
  window.__circles[name]=Math.max(0,Math.min(100,window.__circles[name]+d));};
var __miniMap={"数学速算":["数学","学霸"],"英语拼词":["英语","学霸"],"语文默写":["语文","学霸"],
 "化学实验":["化学","学霸"],"地理标图":["地理","班干部"],"音乐节奏":["音乐","艺术生"],"投篮":["体育","体育生"],
 "物理电路":["物理","学霸"],"生物观察":["生物","学霸"],"美术涂鸦":["美术","艺术生"],
 "食堂抢饭":["体育","普通同学"],"起跑反应":["体育","体育生"]};
var __perkTx={"英语":"2 级解锁：整蛊被发现能道歉脱身","体育":"2 级解锁：抢饭竞速手速判定放宽",
 "数学":"2 级解锁：速算过关学力翻倍","语文":"2 级解锁：默写过关心情翻倍"};
window.__miniWin=function(win){
  var m=__miniMap[window.__curMini]; if(!m||!win)return;
  var subj=m[0],before=window.__subjLv[subj]||0;
  window.__subjLv[subj]=Math.min(5,before+1);
  window.__circleAdd(m[1],3);
  if(window.__subjLv[subj]>before&&typeof toast==="function")
    toast(subj+" Lv"+window.__subjLv[subj],
      (__perkTx[subj]&&window.__subjLv[subj]===2)?__perkTx[subj]:
      m[1]+"圈子对你更亲近了（"+window.__circles[m[1]]+"）。");
  if(subj==="数学"&&before>=2&&typeof stats!=="undefined"){stats.study=Math.min(999,(stats.study||0)+2);renderStats()}
  if(subj==="语文"&&before>=2&&typeof stats!=="undefined"){stats.mood=Math.min(100,(stats.mood||50)+4);renderStats()}
};
(function(){
  var grid=$("miniGrid"),body=$("miniBody"),note=$("miniNote"); if(!grid)return;
  function reward(study,mood,msg){ if(typeof stats!=="undefined"){
      stats.study=Math.min(999,(stats.study||0)+study);
      stats.mood=Math.min(100,(stats.mood||50)+mood); renderStats();}
    note.textContent=msg; if(window.__miniWin)window.__miniWin(study>0||mood>=5);
    if(typeof chime==="function")chime(study>0||mood>=5?[659,784,988]:[330,262]); }
  function choices(list,answer,ok,bad){ body.innerHTML="";
    list.forEach(function(c){var b=document.createElement("button");
      b.className="rowbtn";b.textContent=c;
      b.onclick=function(){reward(c===answer?2:0,c===answer?4:-2,c===answer?ok:bad);body.innerHTML=""};
      body.appendChild(b)}); }
  var EXTRA=[
   ["物理电路",function(){note.textContent="两个小灯泡串联，其中一个拧下来，另一个会？";
     choices(["也灭了","更亮","不变","闪一下"],"也灭了","对了，串联一断全断。物理老师点点头。","不对，串联电路断一处全灭。");}],
   ["生物观察",function(){note.textContent="显微镜下看洋葱表皮，先用低倍镜还是高倍镜？";
     choices(["先低倍找视野","直接高倍","随便","不用镜子"],"先低倍找视野","对了，先低后高。生物老师说这是基本功。","记住：先低倍找到，再换高倍。");}],
   ["美术涂鸦",function(){note.textContent="红+黄调出来是什么颜色？";
     choices(["橙色","紫色","绿色","棕色"],"橙色","对了。美术老师说你色感不错。","是橙色，红黄是邻居。");}],
   ["食堂抢饭",function(){var need=(window.__subjLv["体育"]>=2)?16:22;
     note.textContent="下课铃响！5 秒内连点按钮冲到窗口，点满 "+need+" 下抢到鸡腿！";
     body.innerHTML='<button class="rowbtn" id="rushBtn" style="justify-content:center;font-size:18px">冲！0/'+need+'</button>';
     var n=0,t0=performance.now(),btn=$("rushBtn");
     btn.onclick=function(){n++;btn.textContent="冲！"+n+"/"+need;
       if(n>=need){var sec=((performance.now()-t0)/1000).toFixed(1);
         reward(0,8,"抢到了！"+sec+" 秒冲到窗口，鸡腿到手，排你后面的人直叹气。");body.innerHTML=""}};
     setTimeout(function(){if(body.contains(btn)){reward(0,1,"慢了一步，鸡腿卖完了，只剩青菜。");body.innerHTML=""}},5000);}],
   ["起跑反应",function(){note.textContent="各就位……预备……等按钮变金色写「跑！」再点，抢跑犯规！";
     body.innerHTML='<button class="rowbtn" id="startBtn" style="justify-content:center;font-size:18px">预备……</button>';
     var btn=$("startBtn"),go=false,t0=0;
     var timer=setTimeout(function(){go=true;t0=performance.now();
       btn.textContent="跑！";btn.style.color="#ffd76a"},1200+Math.random()*2200);
     btn.onclick=function(){clearTimeout(timer);
       if(!go){reward(0,-2,"抢跑了！体育老师吹哨：「回来重跑。」");}
       else{var ms=Math.round(performance.now()-t0);
         reward(0,ms<380?8:4,"反应 "+ms+" 毫秒，"+(ms<380?"起跑像离弦的箭！":"还行，再练练爆发。"));}
       body.innerHTML=""};}]
  ];
  EXTRA.forEach(function(g){var b=document.createElement("button");
    b.className="choice";b.textContent=g[0];
    b.onclick=function(){window.__curMini=g[0];g[1]()};grid.appendChild(b)});
  /* 圈子面板 */
  var bc=$("btnCircles");
  if(bc)bc.addEventListener("click",function(){
    function att(v){return v>=75?"很亲近":v>=60?"友善":v>=40?"平常":v>=25?"冷淡":"躲着你"}
    var html=Object.keys(window.__circles).map(function(k){
      var v=window.__circles[k];
      return k+" <b>"+v+"</b>（"+att(v)+"）<div style='height:8px;background:rgba(255,255,255,.12);border-radius:4px;margin:3px 0 9px'><i style='display:block;height:8px;border-radius:4px;background:#ffd76a;width:"+v+"%'></i></div>"}).join("")+
      "<br>课程等级："+Object.keys(window.__subjLv).map(function(k){
        return k+" Lv"+window.__subjLv[k]}).join(" · ")+
      "<br><small>上课小游戏过关涨对应课程等级和圈子好感；打架掉普通同学好感、涨麻烦值。英语 2 级能道歉脱身，体育 2 级抢饭更快。</small>";
    $("pauseOverlay").classList.add("hidden");
    if(typeof showEvent==="function")showEvent("同学圈子 · 课程等级",html,[{label:"知道了",fn:function(){}}]);
  });
  /* 操作速览 */
  var bg=$("btnGuide");
  if(bg)bg.addEventListener("click",function(){
    $("pauseOverlay").classList.add("hidden");
    if(typeof showEvent==="function")showEvent("操作速览",
      "<b>步行</b>：左下摇杆推多少走多快、推满自动跑；右半屏滑动转视角。<br>"+
      "<b>攻击</b>：右侧大键点按出拳、连按连招、长按蓄力推人；同学近身浮现躲闪键。打架涨麻烦值，老师近身会逮你去办公室抄课文，躲开老师过一会儿自己消。<br>"+
      "<b>骑车</b>：靠近自行车/电动车点「骑车」，摇杆上下油门刹车、左右转向，右侧竖条也能推油门，跳键变铃铛，互动键下车。<br>"+
      "<b>动作</b>：点「动作」开轮盘，挥手比心蹲坐躺、掰手腕五子棋、贴纸条整蛊都在里面；长按滑动松手即选。<br>"+
      "<b>小地图</b>点开大地图；按钮大小、透明度、左手模式、灵敏度、布局拖动都在暂停菜单调。",
      [{label:"知道了",fn:function(){}}]);
  });
  /* 布局拖动: 开后拖右侧按钮, 偏移记在 dataset, 双击回原位 */
  var dragOn=false,bl=$("btnLayoutDrag");
  if(bl)bl.addEventListener("click",function(){
    dragOn=!dragOn; document.body.classList.toggle("layoutdrag",dragOn);
    $("layoutDragSt").textContent=dragOn?"开":"关";
    if(dragOn){$("pauseOverlay").classList.add("hidden");
      if(typeof closeOverlays==="function")closeOverlays();
      if(typeof toast==="function")toast("拖动布局","按住右侧按钮拖到顺手位置，松手定住；双击回原位。摆好回暂停菜单关掉锁定。");}
  });
  document.querySelectorAll("#touchBtns .tbtn").forEach(function(b){
    var sx=0,sy=0,ox=0,oy=0,dragging=false;
    b.addEventListener("pointerdown",function(e){
      if(!dragOn)return; e.preventDefault();e.stopPropagation();
      dragging=true;sx=e.clientX;sy=e.clientY;
      ox=+(b.dataset.dx||0);oy=+(b.dataset.dy||0);
      try{b.setPointerCapture(e.pointerId)}catch(_e){}},true);
    b.addEventListener("pointermove",function(e){
      if(!dragging)return; e.preventDefault();e.stopPropagation();
      var dx=ox+e.clientX-sx,dy=oy+e.clientY-sy;
      b.dataset.dx=dx;b.dataset.dy=dy;
      b.style.translate=dx+"px "+dy+"px";},true);
    var end=function(e){if(dragging){dragging=false;e.preventDefault();e.stopPropagation()}};
    b.addEventListener("pointerup",end,true);
    b.addEventListener("pointercancel",end,true);
    b.addEventListener("dblclick",function(){if(!dragOn)return;
      b.dataset.dx=0;b.dataset.dy=0;b.style.translate=""});
  });
})();

/* A526 恶霸鲁尼手机版融合: 敌人名字血条/抓握嘲讽/NPC状态光圈/
   场景道具拾取/任务计数HUD/指北针/化学时机/骑车竞速/放弃课程/六章故事 */
(function(){
  var foe=null,foeHp=100,collect=0,holding=null;
  window.__foeHit=function(heavy){ if(!foe)return;
    foeHp=Math.max(0,foeHp-(heavy?26:14));
    if(foeHp<=0){ if(typeof landmarkCaption==="function")
      landmarkCaption("",(foe.name||"同学")+"摆摆手：「行行行，不打了。」围观的人散了——赢了也涨麻烦值，关系还僵了。");
      foeHp=100; } };
  var _addT=addTrouble;
  addTrouble=function(n,why){ if(why==="打架")window.__foeHit(false); _addT(n,why); };
  function nearestNpc(maxD,studentsOnly){ if(typeof npcs==="undefined")return null;
    var best=null,bd=maxD;
    npcs.forEach(function(n){ if(!n.g.visible||(studentsOnly&&n.teacher))return;
      var d=Math.hypot(n.g.position.x-player.position.x,n.g.position.z-player.position.z);
      if(d<bd){bd=d;best=n} }); return best; }
  /* 抓握 / 嘲讽 (打架情境键) */
  var gb=$("btnGrab"),tb=$("btnTaunt");
  if(gb)gb.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
    var n=nearestNpc(3.2,true); if(!n)return;
    if(typeof landmarkCaption==="function")
      landmarkCaption("","你一把拽住"+(n.name||"同学")+"的袖子，他挣了两下没挣开：「松手！有话好好说！」");
    if(window.__circleAdd)window.__circleAdd("普通同学",-2);
    addTrouble(1,"打架");});
  if(tb)tb.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
    var n=nearestNpc(4,true);
    if(typeof landmarkCaption==="function")
      landmarkCaption("","你冲"+(n?(n.name||"同学"):"空气")+"勾勾手指：「就这？」对方脸涨得通红，周围人起哄。");
    if(typeof stats!=="undefined"){stats.mood=Math.min(100,(stats.mood||50)+2);renderStats()}});
  /* 场景道具: 纸团/矿泉水瓶/粉笔头/橘子, 走近拾取计入收集 */
  var props=[];
  try{
    var spots=[[124,4,"纸团"],[66,2,"矿泉水瓶"],[30,-52,"粉笔头"],[-80,16,"篮球"],
      [96,-64,"纸团"],[-40,64,"橘子"],[52,74,"矿泉水瓶"],[-84,-72,"纸团"]];
    spots.forEach(function(sp,i){
      var m=new THREE.Mesh(new THREE.SphereGeometry(sp[2]==="篮球"?.24:.11,10,8),
        new THREE.MeshStandardMaterial({color:[0xf2f0ea,0x7ab8e8,0xffffff,0xe87a2c][i%4],roughness:.6}));
      m.position.set(sp[0],sp[2]==="篮球"?.24:.11,sp[1]); scene.add(m);
      props.push({m:m,name:sp[2],got:false});});
  }catch(_e){}
  /* NPC 脚下状态光圈: 同学绿/老师红/对手黄, 池化 14 个 */
  var rings=[];
  try{ for(var i=0;i<14;i++){
    var r=new THREE.Mesh(new THREE.RingGeometry(.42,.55,28),
      new THREE.MeshBasicMaterial({color:0x53d769,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false}));
    r.rotation.x=-Math.PI/2; r.position.y=.06; r.visible=false; scene.add(r); rings.push(r);} }catch(_e){}
  setInterval(function(){
    if(typeof mode==="undefined"||mode==="menu"||typeof player==="undefined")return;
    /* 指北针随视角转 */
    var cn=$("compassN");
    if(cn&&typeof yaw!=="undefined")cn.style.transform="rotate("+(-yaw*180/Math.PI)+"deg)";
    /* 敌人血条 */
    var n=nearestNpc(3.5,true),bar=$("foeBar");
    if(n!==foe){foe=n;foeHp=100}
    if(bar){bar.classList.toggle("hidden",!foe);
      if(foe){$("foeName").textContent=foe.name||"同学";
        $("foeHp").style.width=foeHp+"%";}}
    /* 任务计数 HUD */
    var tc=$("taskCount");
    if(tc){var tx="收集 "+collect+"/"+props.length+(holding?" · 手里："+holding:"")+
        (typeof __trouble!=="undefined"&&__trouble.v>0?" · 麻烦值 "+__trouble.v+"/5":"");
      tc.textContent=tx; tc.classList.toggle("hidden",collect===0&&!holding&&
        !(typeof __trouble!=="undefined"&&__trouble.v>0));}
    /* 道具拾取 */
    props.forEach(function(p){ if(p.got)return;
      if(Math.hypot(p.m.position.x-player.position.x,p.m.position.z-player.position.z)<1.4&&
         Math.abs(player.position.y)<3){
        p.got=true;p.m.visible=false;collect++;holding=p.name;
        window.__propCount=collect;window.__propsTotal=props.length;window.__holdingProp=holding;
        if(window.__dailyMark)window.__dailyMark("prop");
        if(typeof toast==="function")toast("捡到"+p.name,
          "收集 "+collect+"/"+props.length+"。校园小道具，拿着玩别乱扔——砸到人涨麻烦值。");
        if(collect>=props.length&&typeof toast==="function")
          setTimeout(function(){toast("收集齐了","八个小道具全找到，校园边边角角你都摸熟了。",true)},900);
      }});
    /* 光圈跟随最近 NPC */
    if(typeof npcs!=="undefined"&&rings.length){
      var near=npcs.filter(function(x){return x.g.visible}).sort(function(a,b){
        return Math.hypot(a.g.position.x-player.position.x,a.g.position.z-player.position.z)-
               Math.hypot(b.g.position.x-player.position.x,b.g.position.z-player.position.z)}).slice(0,rings.length);
      rings.forEach(function(r,i){ var x=near[i];
        if(!x||Math.hypot(x.g.position.x-player.position.x,x.g.position.z-player.position.z)>26){r.visible=false;return}
        r.visible=true; r.position.x=x.g.position.x; r.position.z=x.g.position.z;
        r.material.color.setHex(x===foe?0xffd76a:(x.teacher?0xe8402c:0x53d769)); });
    }
  },220);
  /* 化学时机 + 骑车竞速小游戏 */
  var grid=$("miniGrid"),body=$("miniBody"),note=$("miniNote");
  if(grid&&body&&note){
    function reward(study,mood,msg){ if(typeof stats!=="undefined"){
        stats.study=Math.min(999,(stats.study||0)+study);
        stats.mood=Math.min(100,(stats.mood||50)+mood); renderStats();}
      note.textContent=msg; if(window.__miniWin)window.__miniWin(study>0||mood>=5);
      if(typeof chime==="function")chime(study>0||mood>=5?[659,784,988]:[330,262]); }
    var MORE=[
     ["化学时机",function(){window.__curMini="化学实验";
       note.textContent="滴定管一滴一滴落，溶液变粉的瞬间点「停」！停在金色区最准。";
       body.innerHTML='<div style="height:16px;background:linear-gradient(90deg,#3a4a6a 38%,#ffd76a 46%,#ffd76a 54%,#3a4a6a 62%);border-radius:8px;position:relative"><i id="chemMark" style="position:absolute;top:-3px;width:4px;height:22px;background:#fff;left:0"></i></div><button class="rowbtn" id="chemBtn" style="justify-content:center;margin-top:10px">停！</button>';
       var mark=$("chemMark"),pos=0,dir=1;
       var iv=setInterval(function(){pos+=dir*1.9;if(pos>98||pos<0)dir*=-1;mark.style.left=pos+"%"},16);
       $("chemBtn").onclick=function(){clearInterval(iv);
         var hit=pos>44&&pos<56;
         reward(hit?2:0,hit?5:-1,hit?"刚好变粉，滴定终点！化学老师说这手稳。":"过头了，溶液颜色太深，重新滴。");
         body.innerHTML=""};}],
     ["骑车竞速",function(){window.__curMini="投篮";
       note.textContent="绕操场一圈：左右脚交替踩！6 秒内左右交替点满 24 下，点错边不算。";
       body.innerHTML='<div style="display:flex;gap:10px"><button class="rowbtn" id="pedL" style="flex:1;justify-content:center;font-size:18px">左脚</button><button class="rowbtn" id="pedR" style="flex:1;justify-content:center;font-size:18px">右脚</button></div><div id="pedN" style="text-align:center;margin-top:8px">0/24</div>';
       var n=0,side="L",t0=performance.now();
       function pedal(s){ if(s!==side)return; side=(s==="L"?"R":"L"); n++;
         $("pedN").textContent=n+"/24";
         if(n>=24){var sec=((performance.now()-t0)/1000).toFixed(1);
           reward(0,8,"冲线！"+sec+" 秒绕完一圈，体育生在旁边喊：「可以啊！」");body.innerHTML=""} }
       $("pedL").onclick=function(){pedal("L")};
       $("pedR").onclick=function(){pedal("R")};
       setTimeout(function(){if($("pedN")){reward(0,1,"差一截，腿先酸了。慢慢骑也到终点。");body.innerHTML=""}},6000);}]
    ];
    MORE.forEach(function(g){var b=document.createElement("button");
      b.className="choice";b.textContent=g[0];b.onclick=g[1];grid.appendChild(b)});
  }
  /* 放弃课程: 二次确认弹窗 */
  var q=$("btnMiniQuit");
  if(q)q.addEventListener("click",function(){
    if(q.dataset.arm){q.dataset.arm="";q.textContent="放弃这节课";
      if(body)body.innerHTML="";
      note.textContent="这节课先放弃了。老师没说什么，下节课再来——逃课多了麻烦值会涨。";
      if(typeof addTrouble==="function"&&Math.random()<.4)addTrouble(1,"逃课");
    }else{q.dataset.arm="1";q.textContent="真放弃？再点一次确认";
      setTimeout(function(){q.dataset.arm="";q.textContent="放弃这节课"},3000);} });
  /* 六章故事 (结构借鉴, 人物情节原创) */
  var bs=$("btnStory");
  if(bs)bs.addEventListener("click",function(){
    $("pauseOverlay").classList.add("hidden");
    if(typeof showEvent==="function")showEvent("这一年的故事 · 六章",
      "<b>第一章 · 空降</b>：高三开学，你睁开眼，谁都不认识，先在各圈子露个脸。<br>"+
      "<b>第二章 · 分立</b>：学霸、体育生、艺术生、普通同学各有各的地盘和规矩，帮谁都会得罪谁。<br>"+
      "<b>第三章 · 结盟</b>：逐个帮圈子解决内部矛盾——借笔记、球场救场、晚会救场——一个个把关系处好。<br>"+
      "<b>第四章 · 失信</b>：你成了校园红人，却被一句话挑拨得各圈子都不再信你，赢来的风光一夜没了。<br>"+
      "<b>第五章 · 联合</b>：校外的人来闹事、运动会要输给外校，各圈子被迫放下成见站到一起。<br>"+
      "<b>第六章 · 揭穿</b>：查清挑拨者是谁，当面把话说开。胜利有代价：道歉、抄课文、关系慢慢修。<br>"+
      "<small>玩法：上课小游戏涨课程等级和圈子好感，跑腿收集、课间挑战填日常；圈子面板看进度，打架涨麻烦值。</small>",
      [{label:"知道了",fn:function(){}}]);
  });
})();

/* A527 河南高三元素专项 + 280天主线时间线 (已确认作息优先, 氛围中性) */
(function(){
  var bh=$("btnHenan");
  if(bh)bh.addEventListener("click",function(){
    $("pauseOverlay").classList.add("hidden");
    if(typeof showEvent==="function")showEvent("河南高三的一天",
      "<b>6:20 到班</b>：天没全亮，教室里已经一片背书声，站着背、走廊里背，声音越大越清醒。<br>"+
      "<b>课间十分钟</b>：一半人趴桌补觉，试卷当枕头；另一半排队接热水、去连廊厕所、趴栏杆放空。<br>"+
      "<b>食堂抢饭</b>：下课铃一响全楼往食堂冲，扫脸支付，狼吞虎咽，鸡腿靠抢（小游戏里能练）。<br>"+
      "<b>午休</b>：趴桌二十多分钟，醒来脸上有试卷印子。<br>"+
      "<b>晚自习到 22:00</b>：教室安静得只剩翻卷子声，错题本、背单词小册子轮着来；22:20 熄灯，查寝老师敲门。<br>"+
      "<b>周循环</b>：周一到周五上课，周五 17:00 放假离校，周六全天周日白天在家补觉洗衣服补作业，周日 17:00 返校晚自习。寒暑假正常放，回家过年。<br><b>跑操</b>：全校集合按班列队绕操场跑，喊口号，有人边跑边看背单词小册子，掉队被老师喊，装病请假的在旁边站着（具体时段待确认）。<br>"+
      "<b>越临近高考越安静</b>：倒计时牌一天天变小，月考模考排名贴出来又撕掉，百日誓师后没人再大声说笑。<br>"+
      "<small>主线：高三开学倒计时 280 天 → 月考模考 → 百日 → 高考 → 查分填志愿 → 录取通知书 → 暑假 → 大一开学离校。自由探索与主线并行，不强制；结局按高考成绩分填志愿/复读/打工/创业。</small>",
      [{label:"知道了",fn:function(){}}]);
  });
  /* 倒计时牌进任务计数 HUD: 高三模式显示距高考天数(280天主线) */
  setInterval(function(){
    var tc=$("taskCount"); if(!tc||typeof mode==="undefined"||mode!=="gao")return;
    try{ if(typeof campaign!=="undefined"&&campaign&&typeof CAMPAIGN_DAYS!=="undefined"){
      var d=CAMPAIGN_DAYS[campaign.day];
      if(d&&typeof d.left==="number"&&tc.textContent.indexOf("倒计时")<0){
        tc.textContent="高考倒计时 "+d.left+" 天 · "+tc.textContent;
        tc.classList.remove("hidden"); } } }catch(_e){}
  },900);
})();

/* A528 方案v2: 章节骨架/偏科抉择/三系统联动/老师信任双轨/成长档案/高考策略 */
window.__trust=60;
(function(){
  var _addT2=addTrouble;
  addTrouble=function(n,why){ window.__trust=Math.max(0,window.__trust-3*n); _addT2(n,why); };
  var _mw=window.__miniWin;
  window.__miniWin=function(win){ if(win)window.__trust=Math.min(100,window.__trust+1); if(_mw)_mw(win); };
  function chapterNow(){
    var left=280;
    try{ if(typeof campaign!=="undefined"&&campaign&&typeof CAMPAIGN_DAYS!=="undefined")
      left=CAMPAIGN_DAYS[campaign.day].left; }catch(_e){}
    if(left>240)return ["第一章 · 空降","先在五大圈子露个脸"];
    if(left>200)return ["第二章 · 分立","帮谁都会得罪谁，想清楚再站队"];
    if(left>100)return ["第三章 · 结盟","逐个帮圈子解决内部矛盾"];
    if(left>30)return ["第四章 · 失信","百日之后，挑拨的话最伤人"];
    if(left>0)return ["第五章 · 联合","临考前各圈子放下成见"];
    return ["第六章 · 揭穿","高考后把话说开，胜利有代价"];
  }
  window.__chapterNow=chapterNow;
  var ba=$("btnArchive");
  if(ba)ba.addEventListener("click",function(){
    $("pauseOverlay").classList.add("hidden");
    var lv=window.__subjLv||{},keys=Object.keys(lv);
    var strong=keys.slice().sort(function(a,b){return lv[b]-lv[a]})[0];
    var weak=keys.slice().sort(function(a,b){return lv[a]-lv[b]})[0];
    var ch=chapterNow();
    var html="<b>"+ch[0]+"</b>："+ch[1]+"<br>"+
      "学习：学力 "+(typeof stats!=="undefined"?Math.round(stats.study||0):0)+
      " · 强项 "+strong+" Lv"+lv[strong]+" · 短板 "+weak+" Lv"+lv[weak]+"<br>"+
      "麻烦：麻烦值 "+(typeof __trouble!=="undefined"?__trouble.v:0)+"/5 · 老师信任 "+window.__trust+"/100"+
      (window.__trust>=75?"（老师愿意替你说话）":window.__trust<35?"（老师盯上你了）":"")+"<br>"+
      "社交："+Object.keys(window.__circles||{}).map(function(k){
        return k+" "+window.__circles[k]}).join(" · ")+"<br>"+
      "<small>偏科抉择：补短板涨分稳，冲强项解锁本事快——时间就这么多，你自己选。三系统联动：打架涨麻烦掉信任和圈子好感，上课过关涨学力、圈子和信任。</small>";
    if(typeof showEvent==="function")showEvent("成长档案",html,[{label:"知道了",fn:function(){}}]);
  });
  /* 高考答题策略化小游戏 */
  var grid=$("miniGrid"),body=$("miniBody"),note=$("miniNote");
  if(grid&&body&&note){
    var b=document.createElement("button");b.className="choice";b.textContent="高考策略";
    b.onclick=function(){window.__curMini="数学速算";
      note.textContent="高考数学最后一道大题卡住了，还剩 20 分钟，你怎么办？";
      body.innerHTML="";
      [["先跳过，回头检查前面会做的",true,"对了：保住会做的分，比死磕一道题划算。老师说这叫策略。"],
       ["死磕到底，不做出来不走",false,"时间全耗在这道题上，前面粗心的分也没检查回来。"],
       ["空着交卷",false,"步骤分也是分，写几步就有几分。"]].forEach(function(o){
        var x=document.createElement("button");x.className="rowbtn";x.textContent=o[0];
        x.onclick=function(){ if(typeof stats!=="undefined"){
            stats.study=Math.min(999,(stats.study||0)+(o[1]?2:0));
            stats.mood=Math.min(100,(stats.mood||50)+(o[1]?4:-2)); renderStats();}
          note.textContent=o[2]; if(window.__miniWin)window.__miniWin(o[1]); body.innerHTML=""; };
        body.appendChild(x);});};
    grid.appendChild(b);
  }
})();

/* A529 NPC全部生成(原创虚构) + 名字集中配置可改 + 跑操/周循环 */
window.__roster=[
 {id:"xueba1",name:"沈一诺",circle:"学霸",role:"圈子核心",trait:"错题本比课本厚",line:"这道题我有三种解法。",day:"6:20到班背书，课间刷题，晚自习最后一个走",grudge:"和体育生争操场边背书角落"},
 {id:"xueba2",name:"顾子昂",circle:"学霸",role:"数学课代表",trait:"口算比计算器快",line:"先保会做的分。",day:"早读站走廊，午休趴桌，晚自习讲题",grudge:"被挑拨者传过假考试范围"},
 {id:"tiyu1",name:"高天宇",circle:"体育生",role:"圈子核心",trait:"篮球场常客",line:"跑操别掉队，跟上！",day:"跑操领队，饭点冲食堂，晚饭后球场",grudge:"和学霸争背书角落，后来和好"},
 {id:"tiyu2",name:"马小跳",circle:"体育生",role:"壮汉·被利用",trait:"个子大心眼实",line:"谁说我兄弟坏话？",day:"操场训练，宿舍楼下集合",grudge:"被挑拨者当枪使，揭穿后道歉"},
 {id:"yishu1",name:"苏晚晴",circle:"艺术生",role:"圈子核心",trait:"黑板报主力",line:"这期板报主题我包了。",day:"艺术馆练琴，课间画速写",grudge:"晚会节目被临时换下"},
 {id:"yishu2",name:"陆星野",circle:"艺术生",role:"摄影爱好者",trait:"总在拍晚霞",line:"等我拍完这张。",day:"操场边拍照，晚自习修图",grudge:"照片被挑拨者拿去造谣"},
 {id:"bangan1",name:"程雨桐",circle:"班干部",role:"圈子核心·班长",trait:"管纪律也护短",line:"都坐好，老师快来了。",day:"早读点名，跑操整队，晚自习维持秩序",grudge:"和普通同学因查寝记录闹误会"},
 {id:"bangan2",name:"何俊杰",circle:"班干部",role:"学习委员",trait:"收作业不留情",line:"作业交齐了没？",day:"课间收作业，接热水排队",grudge:"被传收作业针对人"},
 {id:"putong1",name:"王小满",circle:"普通同学",role:"同桌",trait:"零食藏得最深",line:"分你一半，别告诉别人。",day:"课间趴桌，食堂抢饭，宿舍聊天",grudge:"零食被保安没收过一次"},
 {id:"putong2",name:"刘子涵",circle:"普通同学",role:"室友",trait:"睡前必聊十分钟",line:"熄灯了还聊？查寝来了！",day:"宿舍洗衣服，周五17点回家",grudge:"和班干部查寝误会"},
 {id:"tiaobo",name:"赵天骄",circle:"普通同学",role:"幕后挑拨者",trait:"话不多，句句带刺",line:"我可什么都没说。",day:"各圈子之间传话，大考前出手",grudge:"挑拨五大圈子，最后被当面揭穿"},
 {id:"teacher1",name:"岳主任",circle:"老师",role:"政教处",trait:"后门窥视专业户",line:"都坐好！",day:"巡楼查寝，跑操站操场边",grudge:"无"},
 {id:"teacher2",name:"班主任",circle:"老师",role:"班主任",trait:"拖堂最后一道题",line:"再讲最后一道题。",day:"早读到班，晚自习坐班",grudge:"无"}
];
window.__rosterName=function(id){var r=window.__roster.filter(function(x){return x.id===id})[0];
  return r?r.name:id;};
(function(){
  var br=$("btnRoster");
  function showRoster(){
    $("pauseOverlay").classList.add("hidden");
    var html=window.__roster.map(function(r){
      return "<b>"+r.name+"</b>（"+r.circle+"·"+r.role+"）"+r.trait+"<br><small>「"+r.line+"」日程："+r.day+"；恩怨："+r.grudge+"</small>"}).join("<br><br>")+
      "<br><small>名字都是占位生成名，点下面选人改名，改完名册/对话/档案同步。</small>";
    var choices=window.__roster.slice(0,6).map(function(r){
      return {label:"改名："+r.name,fn:function(){rename(r)}}});
    choices.push({label:"知道了",fn:function(){}});
    if(typeof showEvent==="function")showEvent("校园人物名册",html,choices);
  }
  function rename(r){
    if(typeof showEvent!=="function")return;
    showEvent("改名 · "+r.name,
      "新名字：<input class='txtin' id='renameIn' maxlength='8' value='"+r.name+"'>",
      [{label:"就叫这个",fn:function(){
          var v=($("renameIn")||{}).value;
          if(v&&v.trim()){r.name=v.trim().slice(0,8);
            if(typeof toast==="function")toast("改名完成","以后就叫「"+r.name+"」，名册和档案已同步。");}
          showRoster();}},
       {label:"不改了",fn:function(){showRoster()}}]);
  }
  if(br)br.addEventListener("click",showRoster);
})();

/* A531 方案v3落地: 每日任务链真追踪/第一小时里程碑/名场面相册真存图/
   结局收集真记录 (a252 只有面板文案, 这轮全部做成机制) */
window.__daily={key:"",mini:false,talk:false,prop:false,rewarded:false};
window.__mile={talk:false,mini:false,prop:false,photo:false,trouble:false,bike:false};
window.__album=[]; window.__endings={};
function __dailyKey(){
  try{ if(typeof mode!=="undefined"&&mode==="gao"&&typeof campaign!=="undefined"&&campaign)
    return "gao"+campaign.day; }catch(_e){}
  var d=new Date(); return "roam"+d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
}
function __dailySync(){ var k=__dailyKey();
  if(window.__daily.key!==k)window.__daily={key:k,mini:false,talk:false,prop:false,rewarded:false}; }
window.__dailyMark=function(kind){
  __dailySync();
  var labels={mini:"上课小游戏过关一科",talk:"和同学认真说一次话",prop:"收集一个校园小道具"};
  if(kind in window.__mile)window.__mile[kind]=true;
  if(!(kind in labels)||window.__daily[kind])return;
  window.__daily[kind]=true;
  var n=(window.__daily.mini?1:0)+(window.__daily.talk?1:0)+(window.__daily.prop?1:0);
  if(n>=3&&!window.__daily.rewarded){ window.__daily.rewarded=true;
    if(typeof stats!=="undefined"){stats.mood=Math.min(100,(stats.mood||50)+6);
      stats.social=Math.min(999,(stats.social||50)+3); if(typeof renderStats==="function")renderStats();}
    window.__trust=Math.min(100,(window.__trust||60)+2);
    if(typeof chime==="function")chime([659,784,988,1319]);
    if(typeof toast==="function")toast("今日任务链完成 3/3","心情 +6 · 人缘 +3 · 老师信任 +2。这一天没白过。",true);
  }else if(typeof toast==="function")
    toast("今日任务 "+n+"/3","✓ "+labels[kind]+"。还差 "+(3-n)+" 件，暂停菜单「第一小时」能看进度。");
};
(function(){
  /* 小游戏过关 -> 任务链 (在 A528 信任包装之后再包一层) */
  var _mw2=window.__miniWin;
  window.__miniWin=function(win){ if(win)window.__dailyMark("mini"); if(_mw2)_mw2(win); };
  /* 麻烦值第一次涨 -> 里程碑 */
  if(typeof addTrouble==="function"){ var _at3=addTrouble;
    addTrouble=function(n,why){ if(n>0)window.__mile.trouble=true; _at3(n,why); }; }
  /* 结局收集: 四条路真选了才记 (02b2 已加载, 全局函数可包装) */
  [["volunteerFlow","填志愿去远方"],["repeatFlow","复读再战一年"],
   ["workFlow","打工攒学费"],["bizFlow","创业摆摊"]].forEach(function(pair){
    var orig=window[pair[0]];
    if(typeof orig==="function")window[pair[0]]=function(){
      if(!window.__endings[pair[1]]){window.__endings[pair[1]]=true;
        var got=Object.keys(window.__endings).length;
        if(typeof toast==="function")setTimeout(function(){
          toast("结局收集 "+got+"/4","解锁「"+pair[1]+"」"+(got>=4?"，四种人生都过了一遍。":"，多周目把剩下 "+(4-got)+" 种也过一遍。"),true);},600);}
      return orig.apply(this,arguments); };
  });
  /* 说话 -> 任务链: talkNPC 在 04a 定义 (后加载), 懒包装等它出现 */
  var talkWrapped=false;
  var iv=setInterval(function(){
    if(talkWrapped){clearInterval(iv);return}
    if(typeof talkNPC==="function"){ talkWrapped=true; clearInterval(iv);
      var _talk=talkNPC;
      talkNPC=function(n){ window.__dailyMark("talk"); return _talk(n); }; }
  },800);
  /* 名场面相册: 拍照模式里多一个「存入相册」键, 真截当前画面存缩略图 */
  var capBtn=document.createElement("button");
  capBtn.id="albumCap"; capBtn.textContent="存入名场面相册";
  capBtn.style.cssText="position:fixed;z-index:40;left:14px;top:calc(12px + env(safe-area-inset-top,0px));"+
    "background:rgba(10,18,34,.55);border:1px solid rgba(232,192,122,.65);color:#e8c07a;"+
    "border-radius:18px;padding:7px 14px;font-size:12px;display:none;touch-action:none";
  document.body.appendChild(capBtn);
  new MutationObserver(function(){
    capBtn.style.display=document.body.classList.contains("photo")?"block":"none";
  }).observe(document.body,{attributes:true,attributeFilter:["class"]});
  capBtn.addEventListener("click",function(){
    try{
      renderer.render(scene,camera); /* 无 preserveDrawingBuffer: 同帧渲染后立刻取图 */
      var src=renderer.domElement, cv=document.createElement("canvas");
      var w=480,h=Math.max(1,Math.round(480*src.height/src.width));
      cv.width=w; cv.height=h;
      cv.getContext("2d").drawImage(src,0,0,w,h);
      var place=(($("place")||{}).textContent||"").trim()||"校园";
      window.__album.unshift({img:cv.toDataURL("image/jpeg",.82),place:place,
        when:new Date().toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})});
      if(window.__album.length>12)window.__album.length=12;
      window.__mile.photo=true;
      capBtn.textContent="已存入相册（"+window.__album.length+" 张）";
      setTimeout(function(){capBtn.textContent="存入名场面相册"},1600);
    }catch(_e){ capBtn.textContent="这张没存上，再点一次"; }
  });
  /* 第一小时面板: 全部显示真实进度 */
  var bf=$("btnFirstHour");
  if(bf)bf.addEventListener("click",function(){
    $("pauseOverlay").classList.add("hidden");
    __dailySync();
    var ch=window.__chapterNow?window.__chapterNow():["第一章 · 空降",""];
    var d=window.__daily, m=window.__mile;
    function ck(b){return b?"<b style='color:#7ee2a0'>✓</b> ":"<span style='color:#93a0ba'>○</span> "}
    var dn=(d.mini?1:0)+(d.talk?1:0)+(d.prop?1:0);
    var ends=["填志愿去远方","复读再战一年","打工攒学费","创业摆摊"];
    var html="<b>第一小时里程碑</b>（真打勾，做到哪步亮哪步）<br>"+
      ck(m.talk)+"和一位同学认真说话　"+ck(m.mini)+"上课小游戏过关一科<br>"+
      ck(m.prop)+"捡一个校园小道具　"+ck(m.photo)+"拍照存一张名场面<br>"+
      ck(m.trouble)+"第一次惹上麻烦值（打架/整蛊/逃课都算）<br>"+
      "<b>今日任务链 "+dn+"/3</b>"+(d.rewarded?"（奖励已领：心情+6 人缘+3 信任+2）":"，三件做完有奖励")+"<br>"+
      ck(d.mini)+"①上课小游戏过关一科　"+ck(d.talk)+"②和同学认真说一次话　"+ck(d.prop)+"③收集一个校园小道具<br>"+
      "<small>周五 17:00 放假离校、周日 17:00 返校；任务链按游戏日刷新。</small><br>"+
      "<b>当前章节</b>："+ch[0]+"——"+ch[1]+"<br>"+
      "<b>名场面相册</b>（"+window.__album.length+"/12）：拍照模式（P）左上角点「存入名场面相册」真截屏存图，点下面缩略图下载原图发同学。<br>"+
      (window.__album.length?window.__album.map(function(a,i){
        /* A257 换设备粘码只有清单没图片: 显示地点字牌不挂破图 */
        if(!a.img)return "<span style='display:inline-block;width:31%;margin:2px 1%;padding:14px 0;text-align:center;border:1px dashed rgba(232,192,122,.5);border-radius:8px;vertical-align:top;font-size:12px'>"+escHtml(a.place)+"<br><small>"+escHtml(a.when)+" · 图在原设备</small></span>";
        return "<img src='"+a.img+"' data-album='"+i+"' title='"+escHtml(a.place)+" "+escHtml(a.when)+
          "' style='width:31%;border-radius:8px;margin:2px 1%;vertical-align:top;cursor:pointer'>";}).join("")+"<br>"
        :"<small>相册还空着——雪夜、晚霞、跑操方阵，先去拍一张。</small><br>")+
      "<b>结局收集 "+Object.keys(window.__endings).length+"/4</b>："+
      ends.map(function(e){return ck(!!window.__endings[e])+e}).join("　")+
      "<br><small>高考查分后真选了哪条路才点亮哪格，多周目集齐四种人生。留言箱的意见会变成课桌上的纸条，作者汇总后改。</small>";
    if(typeof showEvent==="function")showEvent("第一小时 · 每日任务链",html,[
      {label:"复制成长分享卡",fn:function(){
        var tx="《重生之我在新郑二中上高三》"+ch[0]+" · 今日任务 "+dn+"/3"+
          " · 名场面 "+window.__album.length+" 张 · 结局 "+Object.keys(window.__endings).length+"/4"+
          " · 老师信任 "+(window.__trust||60)+
          " · 圈子 "+Object.keys(window.__circles||{}).map(function(k){return k+window.__circles[k]}).join("/")+
          " · 课程 "+Object.keys(window.__subjLv||{}).map(function(k){return k+"Lv"+window.__subjLv[k]}).join(" ");
        if(navigator.clipboard)navigator.clipboard.writeText(tx).catch(function(){});
        if(typeof toast==="function")toast("分享卡已复制","粘贴发给同学，角色码在存档面板里能互访。");}},
      {label:"知道了",fn:function(){}}]);
    /* 缩略图点击下载 */
    setTimeout(function(){
      document.querySelectorAll("[data-album]").forEach(function(im){
        im.onclick=function(){ var a=window.__album[+im.dataset.album]; if(!a)return;
          var lk=document.createElement("a"); lk.href=a.img;
          lk.download="新郑二中名场面-"+a.place+".jpg"; lk.click(); }; });
    },60);
  });
})();

/* A254 恶霸鲁尼化系统进存档: 圈子/课程/麻烦/信任/每日/里程碑/结局/名册名
   以前只活内存, 刷新全清零; 现在进存档码 + localStorage 自动存档。 */
window.__bullyState=function(){
  return {circles:window.__circles||null,subjLv:window.__subjLv||null,
    trouble:(typeof __trouble!=="undefined")?__trouble.v:0,
    trust:window.__trust,daily:window.__daily||null,mile:window.__mile||null,
    endings:window.__endings||null,
    roster:(window.__roster||[]).map(function(r){return r.name})};
};
window.__bullyRestore=function(b){
  if(!b||typeof b!=="object")return;
  function num(o,lo,hi){if(!o||typeof o!=="object")return null;var r={};
    Object.keys(o).forEach(function(k){var v=+o[k];
      if(isFinite(v))r[k]=Math.max(lo,Math.min(hi,v))});return r}
  var c=num(b.circles,0,100); if(c&&window.__circles)
    Object.keys(window.__circles).forEach(function(k){if(k in c)window.__circles[k]=c[k]});
  var s=num(b.subjLv,0,5); if(s&&window.__subjLv)
    Object.keys(window.__subjLv).forEach(function(k){if(k in s)window.__subjLv[k]=s[k]|0});
  if(typeof __trouble!=="undefined")__trouble.v=Math.max(0,Math.min(5,b.trouble|0));
  if(isFinite(+b.trust))window.__trust=Math.max(0,Math.min(100,+b.trust));
  if(b.daily&&typeof b.daily==="object")window.__daily=b.daily;
  if(b.mile&&typeof b.mile==="object")window.__mile=b.mile;
  if(b.endings&&typeof b.endings==="object")window.__endings=b.endings;
  if(Array.isArray(b.roster)&&window.__roster)
    b.roster.forEach(function(n,i){if(window.__roster[i]&&typeof n==="string"&&n.trim())
      window.__roster[i].name=n.trim().slice(0,8)});
};
/* 自动存档: 玩着每10秒+切后台时存本机, 主菜单「继续」直接回上次位置 */
window.__autoSave=function(){
  try{
    if(typeof mode==="undefined"||mode==="menu")return;
    if(typeof saveData!=="function"||typeof encodeCode!=="function")return;
    localStorage.setItem("xzez-auto",encodeCode(saveData()));
  }catch(e){}
};
setInterval(function(){window.__autoSave()},10000);
document.addEventListener("visibilitychange",function(){
  if(document.hidden)window.__autoSave()});
addEventListener("pagehide",function(){window.__autoSave()});

/* 继续按钮: 有自动存档才露面, 点了走读档同一条路 */
(function(){
  var b=$("btnContinue"); if(!b)return;
  window.__syncContinue=function(){
    var code=null; try{code=localStorage.getItem("xzez-auto")}catch(e){}
    b.classList.toggle("hidden",!code);};
  window.__syncContinue();
  b.onclick=function(){
    var c=null; try{c=localStorage.getItem("xzez-auto")}catch(e){}
    if(!c)return;
    $("saveIn").value=c;
    $("saveOverlay").classList.remove("hidden");
    $("btnLoadCode").click();
  };
})();
