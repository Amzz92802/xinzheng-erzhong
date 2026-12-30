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
  /* 静音/切后台不建/不唤醒音频图 (A224/A633): 切后台时
     visibilitychange 已把音频图 suspend, 旧版 chime 只认
     静音档——后台延迟结算 (小游戏超时/投篮补结) 一响,
     resume 把整张图唤醒, 风声虫鸣雨声跟着在后台播。
     与 setSoundLevel 同一把尺 soundShouldRun, 后台的铃
     直接不响, 结算提示本身有 toast 冻结/攒播兜底。 */
  if(!soundShouldRun(__soundLevel,document.hidden))return;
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
   白模时 HUD 也藏起 (A195), 同样先排队, 退出再播。切后台同理
   (A627): 字幕 A625 已冻, 提示条旧版没认 hidden——切去微信十秒,
   3.4 秒计时在后台照样到期, 排队的还一条条接着烧完, 回来什么
   都没看见, 25 秒去重 (A625) 还压着不让同一条重播。 */
function toastHeld(mode,paused,overlayOpen,photoOn,massingOn,hidden){
  return mode!=="menu"&&(!!paused||!!overlayOpen||!!photoOn||
    !!massingOn||!!hidden)}
/* 正在播的提示被面板盖住时冻结剩余时长 (A195): 关面板后至少
   还留 900ms 够看清, 不多于整条 3400ms。 */
function toastRemainAfterFreeze(remain,elapsed){
  return Math.max(900,Math.min(3400,(remain||3400)-(elapsed||0)))}
/* 锁鼠提示同理 (A628): 进场 5.2 秒「点画面锁定」刚出来就开
   暂停/地图/拍照/切后台, 旧版裸 setTimeout 在面板后照样到期,
   回来什么都没看见、还以为点画面没用。与提示条同一把尺
   (toastHeld) 冻结剩余时长, 看得见了接着播, 至少留 900ms。 */
function lockToastRemainAfterFreeze(remain,elapsed,total){
  var t=total||5200;
  return Math.max(900,Math.min(t,(remain||t)-(elapsed||0)))}
/* 镜头自动回正宽限认世界时钟 (A628): 手动转镜后 2.5/2.8 秒
   不抢镜头, 旧版记 performance.now() 真实时钟——转头看侧面
   开暂停/拍照/切后台挂一会儿, 回来一冲刺镜头立刻被拽回正
   后方。manualAt/worldNow 都是世界时钟毫秒 (A623), 暂停/
   菜单/拍照/白模/切后台全冻, 回到游戏接着算宽限。 */
function camGraceOver(manualAt,worldNow,spanMs){
  return worldNow-manualAt>spanMs}
/* 延迟提示到点时该播还是攒着 (A196): 在菜单里、或只认高三的
   提示落在漫游里, 都攒到进对应模式再补播, 不静默吞掉。 */
function toastPendingAction(mode,onlyMode){
  if(mode==="menu")return "stash";
  if(onlyMode&&mode!==onlyMode)return "stash";
  return "show"}
/* 攒着的延迟提示入队 (A629): 按标题去重、最多四条顶最旧,
   与旧版 delayedToast 内联逻辑逐条一致, 抽出来可测。 */
function toastPendingPush(pending,entry){
  var out=(pending||[]).slice();
  for(var i=0;i<out.length;i++)if(out[i][0]===entry[0])return out;
  if(out.length>=4)out.shift();
  out.push(entry);
  return out}
/* 补播一次只放一条 (A629): 旧版 flush 把攒下的四条一口气
   全塞进 toast 队列, 队列上限 2 条, 中间几条被 shift 顶掉
   静默消失——新手引导三步在菜单里攒齐再进游戏, 第二步
   就没了。现在一次放行一条、其余留队等下一轮, 认错模式
   的原样留着等进对应模式。 */
function toastFlushPlan(pending,mode){
  var show=null,keep=[];
  (pending||[]).forEach(function(p){
    if(!show&&toastPendingAction(mode,p[2])==="show")show=p;
    else keep.push(p);
  });
  return {show:show,keep:keep}}
/*__toastPureEnd*/
function __toastHeldNow(){
  return typeof mode!=="undefined"&&toastHeld(mode,paused,__anyOverlayOpen(),
    document.body.classList.contains("photo"),
    typeof massing!=="undefined"&&massing,document.hidden)}
/* 冻结正在播的提示 (A195/A627 一处): 记下剩余时长停表,
   关面板/退拍照/回前台由 __toastPump 接着播。 */
function __toastFreeze(){
  if(!__toastOn||__toastFrozen)return;
  __toastFrozen=true; clearTimeout(toastTimer); toastTimer=null;
  __toastRemain=toastRemainAfterFreeze(__toastRemain,
    performance.now()-__toastShownAt);
}
function __toastExpire(){
  /* 计时器抢在看门狗前面到期、这会儿正被盖着/在后台 (A627):
     不过期, 转冻结等看得见再接着播, 排队的也不跟着烧。 */
  if(__toastOn&&__toastHeldNow()){__toastFreeze();return}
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
      __toastFreeze();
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
  __toastQ=[]; __toastLastAt={}; clearTimeout(toastTimer); toastTimer=null;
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
/* A629 urgent/key 跟着一起攒: 收集齐了/结局收集是 urgent,
   新手引导带 key 去重, 旧版裸 setTimeout 到点在菜单里直接
   toast——HUD 藏着照样计时烧完, 回来什么都没看见。 */
function delayedToast(title,sub,ms,onlyMode,urgent,key){
  setTimeout(function(){
    if(toastPendingAction(mode,onlyMode)==="show"){
      toast(title,sub,urgent,key);return}
    __toastPending=toastPendingPush(__toastPending,
      [title,sub,onlyMode||null,!!urgent,key||null]);
  },ms);
}
var __toastFlushTimer=null;
function __toastFlushLater(ms){
  if(__toastFlushTimer)return;
  __toastFlushTimer=setTimeout(function(){
    __toastFlushTimer=null;flushToastPending()},ms);
}
function flushToastPending(){
  if(mode==="menu"||!__toastPending.length)return;
  /* 面板/拍照/白模/后台盖着, 或队列里已经排了一条 (A629):
     先等, 不把攒下的提示塞进队列被上限顶掉。 */
  if(__toastHeldNow()||__toastQ.length>=1){
    __toastFlushLater(700);return}
  var plan=toastFlushPlan(__toastPending,mode);
  __toastPending=plan.keep;
  if(plan.show)toast(plan.show[0],plan.show[1],plan.show[3],plan.show[4]);
  /* 还有认当前模式的等下一轮逐条放 (A629), 一条播 3.4 秒,
     隔 3.6 秒再放下一条; 只剩认错模式的等进对应模式时
     enterGame 再 flush, 不空转计时器。 */
  for(var i=0;i<__toastPending.length;i++)
    if(toastPendingAction(mode,__toastPending[i][2])==="show"){
      __toastFlushLater(3600);break}
}
/* 同类提示只留最新一条 (A187): 连按 V 切视角以前排队四条
   「视角：…」逐条播十四秒, 播的全是过期状态。带 key 的提示
   把排队里的同类顶掉, 正在播的同类直接换成最新。 */
var __toastLastAt={};
function toast(title,sub,urgent,key){
  /* A506 低打扰: 同一提示 25 秒内不重复刷, 队列最多 2 条,
     不一直弹提示让点击; urgent 大事不受限。A625 这 25 秒
     认世界时钟: 暂停/菜单/拍照/切后台挂半分钟回来, 同一条
     不该立刻再刷; clearToasts 一并清账, 新一局不被上一局压住。 */
  if(!urgent){
    var _now=window.__cdNow?window.__cdNow():null;
    if(_now!=null){
      var _last=__toastLastAt[title];
      if(_last!=null&&_now-_last<25000)return;
      __toastLastAt[title]=_now;
    }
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
/* 状态签箭头认面板在哪边 (A691): 右手面板在左, 收起朝左
   (‹)、展开朝右 (›); 左手面板镜像到右, 箭头跟着反,
   不然指着画面中间像往里收。右手逐字同旧版 */
function statsToggleLabel(off,leftHand){
  return off?(leftHand?"状态 ‹":"状态 ›"):(leftHand?"收起 ›":"收起 ‹")}
function setStatsOff(off){
  statsPref=!!off;
  $("statsWrap").classList.toggle("off",!!off);
  $("statsToggle").textContent=statsToggleLabel(off,
    document.body.classList.contains("lefthand"));
  $("statsToggle").setAttribute("aria-expanded",off?"false":"true");
}
/* 状态面板收起键认连点 (A656): A653–A655 给快进/时间速度行/
   加速键记账了, 状态面板顶上这颗收起键漏着——手机上以为
   没点上连点两下, 第一下面板收起 (键面变「状态 ›」), 第二
   下又展开挡回画面, 还以为断触; 展开时连点同理收回去。
   真切了就给它记账, 300ms 内指针连点不算数, 同一把尺;
   看清键面再点照常收放, 键盘回车 detail=0 与 H 键是有意
   操作照常不拦。开机恢复偏好/进高三默认收放走 setStatsOff
   不经这里, 不记账不误伤进游戏头一下。 */
function toggleStats(){
  setStatsOff(!$("statsWrap").classList.contains("off"));
  if(window.__uiPrefsChanged)window.__uiPrefsChanged();   /* A571 收没收下次打开也记得 */
  /* A664 收起/展开整列记账: 收起后任务条露出来、展开后
     快进/生活键顶上来, 连点第二下滑过去不接 */
  if(window.__ctxRestamp)window.__ctxRestamp(hudTapIds());
}
$("statsToggle").addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
  toggleStats()});
$("statsToggle").onclick=function(e){   /* 键盘回车/空格 (A181): 指针的 click 已在 pointerdown 切过, 不重复切 */
  if(e.detail===0)toggleStats()};
$("lifeBtn").onclick=openLife;
/* 时间速度行认连点 (A654): A653 给同面板的快进键记账了,
   紧挨着的减速/加速/暂停三键漏着——以为没点上连点两下
   暂停, 第一下时间停住、第二下又放开, 人还以为停着,
   作息照走可能错过课; 连点加速连跳两档, 暂停中连点
   加速还顺手把暂停解了; 三键挤在一行, 第二下手指滑
   到邻键 (暂停滑到加速) 同样把刚停的时间放开。任一键
   真动了就整行记账, 300ms 内指针连点不算数, 同一把
   尺; 看清档位再点照常连调, 键盘回车 detail=0 不拦。 */
function speedRowRestamp(){
  /* A664 速度行整列记账: 紧挨着的快进/生活键同组, 连点
     暂停滑到快进不许把时间跳走 (见 hudTapIds) */
  if(window.__ctxRestamp)
    window.__ctxRestamp(hudTapIds())}
$("spMinus").onclick=function(){speedIdx=Math.max(0,speedIdx-1);timePaused=false;renderStats();speedRowRestamp()};
$("spPlus").onclick=function(){speedIdx=Math.min(speeds.length-1,speedIdx+1);timePaused=false;renderStats();speedRowRestamp()};
$("spPause").onclick=function(){timePaused=!timePaused;renderStats();speedRowRestamp()};
function skipToNext(){
  if(paused||document.body.classList.contains("photo")||
     (typeof massing!=="undefined"&&massing))return;   /* A588 面板/取景/白模后不快进作息 */
  if(mode!=="gao"||dayOver||taskIdx>=schedule.length){toast("没有下一项了","今天的作息已经走完，或者你不在重回高三模式里。");return}
  var s=schedule[taskIdx];
  if(timeMin>=s.t){toast("已经到点了",s.n+" · 去"+s.p+"，蓝光柱指着，地图按 M。");return}
  /* A597 快进认现场: 麻烦值/打架/计时跑没处理完不跳时间 */
  var _skipGate=skipSceneGate(
    typeof __trouble!=="undefined"?__trouble.v:0,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")));
  if(_skipGate){toast("先别快进",skipGateNote(_skipGate)+"。");return}
  var _prevT=timeMin, dm=s.t-timeMin; timeMin=s.t;
  var _sd=skipStatDelta(dm);   /* A597 状态账与真等同一本 */
  stats.hunger=Math.min(100,stats.hunger+_sd.hunger);
  stats.fatigue=Math.min(100,stats.fatigue+_sd.fatigue);
  stats.sleep=Math.max(0,stats.sleep+_sd.sleep);
  stats.mood=Math.max(0,Math.min(100,stats.mood+_sd.mood));
  renderStats();
  if(typeof bellCross==="function"&&typeof schoolBell==="function"){
    var _bk=bellCross(_prevT,timeMin); if(_bk)schoolBell(_bk)}
  tryTask(false);
  if(taskIdx<schedule.length&&schedule[taskIdx]===s)
    toast("快进到 "+fmt(s.t),s.n+" · 去"+s.p+"，蓝光柱指着，地图按 M。");
  /* 快进键认连点 (A653): A649–A652 情境键/互动翻义/轮盘
     换组/存图键都记账了, 状态面板这颗快进键漏着——站在
     教室里以为没点上连点两下, 第一下跳到上课当场结算,
     第二下又跳到下一节再结算一遍, 状态账跟着扣两遍,
     一节课没上就过去了。真跳了时间就给它记账, 300ms 内
     指针连点不算数, 同一把尺; 没跳成 (没有下一项/已经
     到点/先别快进) 上面早返回不记账, 立刻重试照常;
     键盘 N 是有意操作, 连按 N 逐节快进照旧不拦。 */
  /* A664 快进整列记账: 滑回速度行/生活键同样不接连点 */
  if(window.__ctxRestamp)window.__ctxRestamp(hudTapIds());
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
function flickerFactorCalm(age){                    /* A721 减动效版: 只缓亮, 不起辉闪 */
  /* 钠灯起辉是 14 步/秒随机跳 .12/爬升值, 黄昏逐盏亮时满校
     路灯都在闪; 系统开减少动态的人同 A720 雷闪一把尺——不
     关灯, 改 .9 秒 smoothstep 单调爬满 (起步 .25 不全黑跳亮,
     每帧变化封顶约 .022), 逐盏点亮的门槛与次序全不动。 */
  if(!(age>=0))return .25;
  if(age>=.9)return 1;
  var k=age/.9; return .25+.75*k*k*(3-2*k);
}
function powerRestoreFactor(age,calm){              /* A721 来电恢复: 真闪两下/缓亮 */
  /* 旧版 phase1 四秒里每帧 Math.random()<.5?.25:1, 注释与
     toast 写「闪两下」, 实际是全校路灯窗灯以帧率随机频闪
     四秒——普通模式也远超闪光安全线, 更别说减动效。现在
     普通模式按字面来: 亮一下→暗到 .25 (平底 .18 秒)→
     再亮→再暗一下→稳住, 两次下陷、边沿 60ms 斜坡不硬跳,
     1.26 秒后恒 1 (事件照旧 46 秒收尾); 减动效不下陷,
     1.6 秒 smoothstep 从 0 单调爬满, 每帧变化封顶约 .016。
     age<0 是还没来电 (0), NaN 兜底 1 不把灯卡灭。 */
  if(age!==age)return 1;
  if(age<0)return 0;
  if(calm){
    if(age>=1.6)return 1;
    var k=age/1.6; return k*k*(3-2*k);
  }
  if(age>=1.26)return 1;
  var dip=function(c){var d=Math.abs(age-c);
    if(d>=.15)return 0; if(d<=.09)return .75;
    var u=(.15-d)/.06; return .75*u*u*(3-2*u)};
  return 1-dip(.54)-dip(1.11);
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
  /* A721 减动效认起辉: __reducedMotion 在 06b 定义、运行时才读,
     typeof 守卫防加载顺序; 每轮现读, 系统中途开关下一盏就跟上 */
  var _calmLamp=(typeof __reducedMotion!=="undefined"&&__reducedMotion&&
    __reducedMotion.matches);
  lampGlows.forEach(function(sp){
    var u=sp.userData, want=lamp>u.th;
    if(want&&!u.on){u.on=true;u.onAt=elapsed}
    if(!want)u.on=false;
    var target=want?1:0;
    u.f+=(target-u.f)*Math.min(1,dt*7);
    if(Math.abs(target-u.f)<.002)u.f=target;
    if(u.f!==target||(want&&elapsed-u.onAt<.95))_settled=false;
    var fl=want?(_calmLamp?flickerFactorCalm(elapsed-u.onAt):
      flickerFactor(elapsed-u.onAt,u.seed)):1;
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
    m.material.emissiveIntensity=bulbI*u.f*(want?(_calmLamp?
      flickerFactorCalm(elapsed-u.onAt):flickerFactor(elapsed-u.onAt,u.seed)):1);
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
   地盘不抢, 宽限过了照常。
   A690 左手模式摇杆在右边, 续接区跟着镜像到右 62% (gx>vw*.38),
   不然左手拇指在右边再落下被当转视角、左边按钮缝里落指反倒
   续上摇杆; 右手模式逐值同旧版, 坏数不续。 */
function joyGraceResumeAt(gx,vw,leftHand){
  if(!isFinite(+gx)||!isFinite(+vw)||+vw<=0)return false;
  return leftHand?+gx>+vw*.38:+gx<+vw*.62}
/* 摇杆行程 (A178): 旧版推满要滑 54px（横屏 46px），拇指得一路
   顶到圈外才全速，滑远了容易脱手像断触；行程收一截，横屏 38px、
   竖屏 46px 就推满，钮也不再大半个探出圈外。 */
function joyTravelRadius(diameter){
  return Math.max(34,Math.min(48,(diameter||124)/2-16));
}
/* 摇杆钮认按钮大小缩放 (A695): 圈跟 --hudScale 缩放
   (A519), 钮是圈的孩子, translate 写的是缩放前的本地
   像素, 视觉位移=本地位移×hudScale; 可 apply 传进来的
   是拇指在屏幕上的像素位移。旧版直接写进去: 大档
   (×1.18) 钮跑在拇指前面 18%、推满钮心视觉走 53px
   大半个探出圈外; 小档 (×0.85) 钮拖在拇指后面 15%、
   推满也够不着圈边。同 A686 布局拖动跟手一把尺: 写
   之前先除 hudScale, 钮心与拇指 1:1, 向量/速度算法
   不动。坏缩放按 1 算。 */
function joyKnobLocal(x,y,scale){
  var s=+scale; if(!isFinite(s)||s<=0)s=1;
  return{x:(+x||0)/s,y:(+y||0)/s};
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
/* 动作键连发判定 (A107/A550): 按住不放只触发一次, 移动键/空格
   蓄力不受影响。PC 键位预设的互动/地图/轮盘/攻击/躲闪/望远
   也算动作键——旧版只认默认 E/M, 换左手预设后 U/I 按住连发、
   暂停和拍照时还能隔层触发, 预设等于半套假的。 */
function keyMapAction(k,map){
  if(!map)return null;
  var names=["interact","map","wheel","attack","dodge","bino"];
  for(var i=0;i<names.length;i++)if(map[names[i]]===k)return names[i];
  return null}
function isActionKey(k,map){
  return k==="v"||k==="p"||k==="n"||k==="h"||k==="r"||k==="t"||
    !!keyMapAction(k,map)||(!map&&(k==="e"||k==="m"))}
/* 焦点收尾 (A114): 鼠标/手指点过的按钮不留焦点, 免得回游戏按空格跳跃时
   把刚才的暂停/地图/模式按钮又触发一遍; 键盘 Tab+Enter 的点击 detail=0,
   不动焦点, 键盘导航照常。面板关掉后藏起来的输入框/按钮若还占着焦点,
   WASD 会被当成打字吞掉, 按键前先把这种幽灵焦点清掉。 */
function shouldBlurPointerButton(detail,tag){return detail>0&&tag==="BUTTON"}
function isTypingTarget(tag,hidden){
  return /^(INPUT|TEXTAREA|SELECT)$/.test(tag||"")&&!hidden}
/* Esc 认打字 (A630): 留言写一半/黑板字打一半按 Esc, 旧版直接
   把面板关了 (草稿虽还在 DOM 里, 人却以为白写了); 改名框里
   Esc 又被事件面板的必须做决定挡死、焦点还留在框里。现在
   正在打字时第一下 Esc 只退出编辑 (blur), 第二下才关面板,
   同手柄 A 键在文本框上的规矩。滑杆/按钮不算打字, Esc 照常
   关面板不先 blur。 */
function escBlurFirst(tag,type,hidden){
  if(hidden)return false;
  if(tag==="TEXTAREA")return true;
  return tag==="INPUT"&&
    !/^(range|checkbox|radio|button|submit|reset|file|hidden)$/
      .test(type||"text");
}
/* Esc 认一次按下 (A637): 动作键 A107/A550 早就按住不连发,
   Esc 漏了——长按 Esc 关地图, repeat 接着把底下每层面板
   一层层关掉, 关完 06b 那边又当新按下把暂停菜单打开,
   再 repeat 关掉、再打开, 暂停菜单按键盘 repeat 速率闪,
   松手那一刻停在哪全看运气; 打字时第一下只退出编辑
   (A630) 也被长按的 repeat 顺手关了面板。现在同动作键
   一把尺: repeat 只吞掉并标记已消费, 松手再按才算下
   一下。轮盘 Q/数字键、对话数字直选同理不连发 (方向键
   选焦点照常 repeat)。 */
function escPressSwallowed(repeat){return !!repeat}
/* 回车认一次按下 (A638): Esc/动作键/数字直选都收口了
   (A637), 唯独按钮上的回车走原生激活, 长按 keydown repeat
   一下一下补 click——存档槽「覆盖」第一下武装、repeat 第二
   下就「确认覆盖」真盖了, 二次确认 (A577/A635) 被一次长按
   点穿; 粘码读档/相册删图/送走同学/放弃小游戏同理。暂停
   菜单的画质/声音/视角长按回车按 repeat 速率连切, Tab 到
   地图/暂停按钮长按回车面板闪开闪关 (同 A637 的 Esc)。
   现在按钮上的回车 repeat 只吞 (preventDefault 拦原生
   click), 松手再按才算下一下; 留言/黑板/改名框是 INPUT/
   TEXTAREA 不吞, 长按回车换行、跳框照常, 组词中不碰。 */
function enterRepeatSwallowed(key,repeat,tag){
  return key==="Enter"&&!!repeat&&tag==="BUTTON"}
/* 主菜单认一次按下 (A640): 轮盘/对话的数字直选 A637 防了
   长按连发, 按钮回车 A638 防了, 唯独主菜单 1–7 直达和
   焦点不在选中按钮时的回车确认没防——游戏里按住回车或
   数字键, 另一只手点暂停「回到主菜单」, 键还按着 repeat
   就替你把「继续上次」/对应那项点了, 人还没看清菜单。
   现在主菜单的确认键 repeat 只吞, 松手再按才算下一下;
   上下/W/S 选焦点照常 repeat (同面板方向键)。 */
function menuActivateSwallowed(key,repeat){
  return !!repeat&&(key==="Enter"||/^[1-7]$/.test(key||""))}
function isHiddenFocusable(tag,hidden){
  return !!hidden&&/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(tag||"")}
/* 快捷键/面板守卫 (A116): Ctrl/Meta/Alt 组合键归浏览器和系统 (Ctrl+P 打印、
   Ctrl+V 粘贴不该顺手切视角/拍照); 暂停面板开着时只许 M 关地图、
   P 从暂停菜单进/出拍照, 其余动作键不隔着面板生效 (N 不能在事件面板后快进作息);
   滚轮只在真游戏中缩放镜头, 面板里滚动列表不顺带改机位, 白模有自己的滚轮。 */
function hasShortcutModifier(ctrl,meta,alt){return !!(ctrl||meta||alt)}
function pausedActionAllowed(k,mapOpen,pauseOpen,photoOn,map){
  if(k===((map&&map.map)||"m"))return !!mapOpen;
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
/* 状态面板真滚动 (A715): 横屏/假横屏才给 #stats 限高开滚
   (style.css A565/A566), 竖屏整块摊开不滚。滚轮与触摸移动
   两道全局守卫共用这一把尺: 落在面板里且是横屏画面时归
   面板自己滚, 不缩放镜头、不被 HUD 的 touchmove 拦截吃掉;
   竖屏与面板外逐值同旧版。 */
function statsPanelScrollAllowed(inStats,land,fakeLand){
  return !!inStats&&(!!land||!!fakeLand)}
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
/* Tab 归谁 (A579): 旧版两处各判各的——这里面板开着就陷焦点,
   06b 那边地图开着就关地图, 地图开着按 Tab 两边都响, 焦点先
   跳进马上要藏起来的地图面板; 地图上再叠一层面板时 06b 还会
   把全部面板一起关掉。现在一把尺: 有别的面板开着归焦点陷阱,
   只开地图或真游戏中归地图开关, 菜单/拍照/白模不动作 (菜单
   Tab 走浏览器自然顺序选按钮)。 */
function tabKeyAction(mapOpen,otherOverlayOpen,photoOn,massingOn,modeName){
  if(otherOverlayOpen)return "trap";
  if(modeName==="menu")return "none";
  if(mapOpen)return "map";
  if(photoOn||massingOn)return "none";
  return "map";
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
function endOverlayAction(modeName,overlayOpen,tries,held,hidden){
  if(modeName!=="gao")return "drop";
  if(held||hidden)return "wait";   /* 拍照/白模/事件排队/切后台不等超时硬叠 (A210/A633) */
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
/* 滚轮选动作认刻度 (A592): 旧版逐事件跳一格——鼠标一格一个
   事件没事, 触控板一滑几十个小事件, 常用动作连跳十几格根本
   停不在想要的那个上; 横向滑动 deltaY=0 还被判成往上跳一格。
   现在大事件 (鼠标一格/Firefox 三行) 一步, 小事件累计满
   50px 一步, 换方向或停 280ms 余量作废, 横向为主不跳。 */
function wheelCycleStep(acc,dy,dx,now,lastAt){
  if(!dy||!isFinite(dy)||Math.abs(dx||0)>Math.abs(dy))
    return {steps:0,acc:acc||0};
  if(Math.abs(dy)>=50)return {steps:dy>0?1:-1,acc:0};
  if(now-(lastAt||0)>280||(acc&&((acc>0)!==(dy>0))))acc=0;
  acc=(acc||0)+dy;
  if(Math.abs(acc)>=50)return {steps:acc>0?1:-1,acc:0};
  return {steps:0,acc:acc};
}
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
function isMovementKey(k,map){
  if(k==="c"||k==="shift"||k===" "||
     (typeof k==="string"&&k.indexOf("arrow")===0))return true;
  var mv=(map&&map.move)||{up:"w",left:"a",down:"s",right:"d"};
  return k===mv.up||k===mv.left||k===mv.down||k===mv.right||
    k==="w"||k==="a"||k==="s"||k==="d"||
    k==="i"||k==="j"||k==="k"||k==="l"}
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
/*__overlayGuardPureStart*/
/* 连点穿透认所有面板 (A641): A229 的 300ms 守卫只装在事件/
   结算/摸兜三处, 其余面板全漏——主菜单双击「新游戏」第二下
   落在捏人面板的身份/「睁眼」上, 双击暂停/地图图标第二下落
   在暂停菜单行/地图传送格上, 双击「动作」第二下落在轮盘扇区
   上当场做动作, 暂停里双击「回到主菜单」第二下落在菜单项上
   直接进游戏 (键盘版 A640 早防了, 指针版没防)。现在一处收:
   观察每个 .overlay 与主菜单从藏到露的时刻, 露面 300ms 内的
   真人指针 click/pointerdown 不算数 (轮盘扇区认 pointerdown,
   只拦 click 拦不住它); 键盘/手柄/程序派发的 detail=0 或
   非 trusted 事件是有意操作, 不拦——滑选松手派发的扇区
   pointerdown、数字键直选、手柄 A 键确认照常。 */
function overlayTapSwallowed(shownAt,now,type,detail,isTrusted){
  if(!isTrusted)return false;
  /* 键盘回车/空格激活按钮的 click 也是 trusted, 但 detail=0,
     是有意操作不拦; pointerdown 的 detail 本就可能为 0,
     按指针事件照拦 (同 panelClickTooSoon 的 detail 规矩) */
  if(type==="click"&&!(detail>0))return false;
  return panelClickTooSoon(shownAt,now,detail>0?detail:1)}
/* 原地重渲染认看清 (A642): A641 只观察 hidden 从有到无,
   校园生活面板订正错题/买加餐/定目标后 openLife 原地重画
   (面板没藏没露, 还滚回顶部报结果), 双击第二下正好落在
   滚上来顶替原位置的订正/目标按钮上, 没看清就替你再结
   一笔 (多花 15 分钟订正别科、多买一份)。重画前已经露着
   的面板, 重画完重新记账, 同一把 300ms 尺; 本来藏着的
   照旧等露面观察记账, 不提前。 */
function overlayRestampDue(wasVisible){return !!wasVisible}
/* 小游戏面板认连点 (A644): A642/A643 原地重渲染补了生活/
   地图, 小游戏还漏着——选科后题目区在原地换上、答完/超时/
   放弃后题目区原地清空, 面板没藏没露, 可 sheet 高度一变
   居中位置跟着挪: 双击选科第二下可能落在顶上来的答案/
   「跑！」上还没看清就答了或抢跑, 双击答案第二下可能
   落在挪上来的「放弃这节课/回校园」上。题目区子节点一
   变就重新记账, 同一把 300ms 尺。抢饭/骑车竞速例外:
   连点本身就是玩法、计时已经在走, 拦 300ms 等于白扣
   两下, 双击选科落上去也只多算一下, 不结账不闯祸。 */
function miniTapExempt(id){
  return id==="rushBtn"||id==="pedL"||id==="pedR"}
/* 关面板连点认落点 (A647): A641–A646 只拦第二下落在新露面/
   原地重画的面板里, 面板关掉后底下露出来的没人管——双击
   轮盘扇区做完动作, 第二下落在右下攻击/跳/互动上; 双击
   地图传送格, 传送完第二下落在 HUD 上; 双击事件选项/
   「回到校园」/主菜单「漫游校园」, 第二下落在画面上锁
   鼠标或摇杆上。关面板那一下的坐标记下来, 300ms 内同
   位置 (48px 内) 的真人指针 down/click 不算数, 同一把
   尺; 点别处是关面板后立刻操作, 照常放行, 键盘/手柄
   detail=0 与程序派发照旧不拦。 */
function overlayCloseTapSwallowed(closedAt,now,type,detail,
    isTrusted,dx,dy){
  return overlayTapSwallowed(closedAt,now,type,detail,isTrusted)&&
    Math.hypot(dx||0,dy||0)<=48}
/* 拍照/白模层退出认连点 (A648): A647 只观察 .overlay 与
   主菜单的 hidden, 拍照 (body.photo) 与白模 (massBar.on)
   两层不是 overlay, 没人管——「退出拍照」正压在顶栏
   「停/横」上方, 双击退出第二下落在暂停/横屏按钮上;
   「退出白模」双击第二下落在顶栏/HUD 上; 反过来刚进
   拍照/白模 300ms 内连点第二下落在退出钮上又当场退
   出去。这两层出现/消失同样记账, 同一把 300ms 尺。
   关层坐标只认刚点在这一层里的那一下 (1 秒内), 按
   P/Esc 键盘退出的落点对不上层, 不记账不误伤。 */
function closeTapArmDue(lastHostId,hostId,ageMs){
  return !!hostId&&lastHostId===hostId&&ageMs>=0&&ageMs<=1000}
/* 情境键认连点 (A649): A641–A648 管面板与拍照/白模层, HUD
   情境键原地出现没人管——点挑衅惹出麻烦值, fightctx 一开
   夸一句/挑衅当场换成同位置的抓握/嘲讽, 双击挑衅第二下
   正好落在嘲讽上; 打完 fightctx 一关社交键同位置回来,
   连点抓握的第二下落在夸一句上; 上车油门滑条/加速键、
   起飞升降键同理冒出来接连点。情境类一进一出就给新露面
   的那组键记账, 露面 300ms 内点它们不算数, 同一把尺;
   常驻的攻击/互动/跳不记账, 连招连跳照常。 */
function ctxButtonsFor(cls){
  if(cls==="socialctx")return ["btnSocialGood","btnSocialBad"];
  if(cls==="fightctx")return ["btnGrab","btnTaunt","btnDodge"];
  if(cls==="riding")return ["btnRun","thrSlider","btnAct","btnJump"];
  if(cls==="flying")return ["btnUp","btnDown"];
  return []}
function ctxStampIds(cls,turnedOn,socialOn){
  if(turnedOn)return ctxButtonsFor(cls);
  if(cls==="fightctx"&&socialOn)return ctxButtonsFor("socialctx");
  /* A650 下车步行键整组回来: 动作/攻击/望远重新露面还把
     跳键顶回原位, 同样记账 (上车那侧见 ctxButtonsFor) */
  if(cls==="riding")return ["btnAct","btnJump","btnWheel","btnAtk","btnBino"];
  return []}
/* 互动键换义认连点 (A650): A649 只给新露面的情境键记账,
   常驻互动键原地翻义没人管——它贴在右下角不动, 上车后
   键面当场从「骑车」变「下车」, 连点上车的第二下正好
   把人又卸下来; 下车连点第二下又上车; 快骑时键面是
   「刹车」, 一下刹到慢速键面变「下车」, 连刹的第二下
   直接下车。riding 类还要等 hudTick (最迟 120ms) 才切,
   光靠类观察记账, 第二下抢在切类前落下照样翻义。所以
   互动结算完当场判: 这一下真把键面翻成反义 (上车成功/
   下车成功/刹到能下车) 就给互动键和跳键 (跳↔铃铛同
   时换义挪位) 记账, 300ms 内指针连点不算数, 同一把尺;
   刹车还没刹慢、上下车被守卫挡下没真翻义, 不记账,
   连刹照常; 键盘 E/手柄确认是有意操作, 照旧不拦。 */
function rideFlipStamp(beforeLabel,ridingAfter,speedAfter){
  var l=beforeLabel||"";
  if(/骑|上车/.test(l))return !!ridingAfter;
  if(/下车/.test(l)&&!/刹车/.test(l))return !ridingAfter;
  if(/刹车/.test(l))
    return !!ridingAfter&&Math.abs(speedAfter||0)<=2.2;
  return false}
/* 设置行认连点 (A657): A641 只拦面板刚露面那 300ms,
   A653–A656 把 HUD 快进/速度行/加速/收起键记账了, 暂停
   菜单里的开关与循环档位行还漏着——面板开稳后以为没点上
   连点两下, 画质/声音/视角/灵敏度连跳两档, 名牌/BGM/
   赏景/同行/雪夜/开放模式等开关当场切回去, 还以为断触;
   行高或展开区一变, 第二下滑到邻行同样多改一处。真人
   指针第一下 click 放行并给整组设置行记账, 300ms 内
   第二下 pointerdown/click 不算数, 同一把尺; 看清状态字
   再点照常连调。键盘回车 detail=0、手柄确认与主菜单
   设置程序派发的 click 不记账不拦; 天气直选、关闭行
   当时不在组里 (打开说明/面板的行 A665 并组、天气与
   「继续」A666 并组, 见下)。 */
function settingTapIds(){
  return ["btnNavPilot","btnLide","btnQuality","btnSound",
    "btnRig","btnProc","btnHudSize","btnHudAlpha",
    "btnLayoutDrag","btnLeftHand","btnSens","btnSnow",
    "btnView","btnLabels","btnFree","btnFly","btnDrone",
    "btnNoclip","btnSpeedMul","btnScenic","btnCompanion",
    "btnBgm","btnAdult","btnKeyPreset","btnNightEv",
    "btnLideCam","btnCamTour","btnPhoto","btnExitIndoor",
    /* A665 开面板/回菜单行并组 (见 hudTapIds 前注释) */
    "btnClassPause","btnLifePause","btnCircles","btnStory",
    "btnArchive","btnRoster","btnFirstHour","btnHenan",
    "btnGuide","btnMini","btnSavePause","btnMsgPause",
    "btnMassPause","btnHome",
    /* A666 「继续」关闭行并组 (天气行在 tapGroupIds 并账) */
    "btnPauseClose"]}
function settingTapStampDue(id,type,detail,isTrusted){
  return !!isTrusted&&type==="click"&&detail>0&&
    settingTapIds().indexOf(id)>=0}
/* 捏人/选班选择格认连点 (A658): A657 给暂停菜单设置行
   记账了, 开局捏人页与选班页的选择格还漏着——眼镜/书包
   是开关, 以为没点上连点两下当场切回去; 身份/衣服/发型/
   发色/班级是直选格挤在一起, 第二下手指滑到邻格, 还没
   看清选中框落在哪就换了人/换了班, 点「睁眼」才发现。
   与设置行同一把尺: 真人指针第一下 click 放行并给整组
   选择格记账, 300ms 内第二下 pointerdown/click 不算数;
   看清选中态再点照常改, 键盘回车 detail=0 与程序派发
   不记账不拦; 打开选班/确认/取消当时不在组里 (A667
   并组, 见下), 身高滑杆当时不在组里 (A671 并组)。 */
function charTapIds(){
  var ids=["charIdBoy","charIdGirl","charIdCommuter",
    "charOutfit0","charOutfit1","charOutfit2","charOutfit3",
    "charHairShort","charHairBuzz","charHairMiddle",
    "charHairPony","charHairBun",
    "charHairC0","charHairC1","charHairC2","charHairC3",
    "btnGlasses","btnPack","btnClassNone",
    /* A667 打开选班/确认/取消并组 (见 hudTapIds 前注释) */
    "btnClassChar","btnStartDay","btnCharBack","btnClassOk"];
  for(var i=1;i<=20;i++)ids.push("classPick"+i);
  return ids}
/* 直选小格认连点 (A659): A657/A658 给设置行与捏人选班格
   记账了, 还剩三组没 id 的直选小格漏着——暂停菜单天气行
   (A657 当时明说不在组里) 五格挤一排, 双击「下雨」第二下
   滑到「晨雾」, 天气和钟一起拨走还没看清选中态; 天气行
   下面动态生成的「回到新郑现实时间」同理接连点。黑板预设
   四格同病: 双击「高考加油」滑到邻格, 输入框里的字悄悄
   换了, 点「写上去」才发现写错句。白模机位四格: 双击
   「教学楼群」滑到「宿舍食堂」, 机位跳走还以为没点上。
   三组当时各记各的账 (天气与暂停菜单同面板, A666 并账;
   黑板/白模不同面板/层, 互不牵连), 同一把 300ms
   尺; 放大/缩小与望远镜 +/− 是连点玩法, 不在组里照常
   连按; 写上去/取消当时不在组里 (A667 并组, 见下),
   退出白模当时不在组里 (A670 并组, 见下); 键盘回车
   detail=0 与程序派发不记账不拦。 */
function weatherTapIds(){
  return ["wxClear","wxDusk","wxSnow","wxRain","wxFog",
    "btnRealTime"]}
function boardTapIds(){
  /* A667 写上去/取消并组 (见 hudTapIds 前注释) */
  return ["boardPreset0","boardPreset1","boardPreset2",
    "boardPreset3","btnBoardOk","btnBoardCancel"]}
/* 白模行认连点 (A670): A659 只给白模机位四格记账, 同一排
   紧挨着的放大/缩小/退出白模划在组外——A667 当时明说
   「白模退出/缩放连点玩法照旧不在组里」, 可 A665–A667
   已把同一理由推翻三次: 同一排就是一本账。双击「宿舍
   食堂」以为没点上, 第二下手指滑过放大缩小落到「退出
   白模」, 白模当场退掉, 机位一眼没看上; 反过来连点放大
   想看清一栋楼, 第二下滑到退出/机位, 层退了或机位跳走。
   现在退出并进机位组同组记账, 同一把 300ms 尺; 放大/
   缩小是连点玩法本身不进被拦名单 (连按照常缩放), 但它
   第一下 click 给机位与退出记账 (tapGroupIds), 滑过去的
   第二下不算数; 双击机位滑到放大只多缩一档、可逆, 照旧
   放行。看清再点照常退出/换机位, 键盘回车 detail=0 与
   Esc 程序派发不记账不拦。 */
function massCamTapIds(){
  return ["massCamTop","massCamGate","massCamTeach",
    "massCamDorm","massExit"]}
/* 横屏键认连点 (A660): A657–A659 给面板里的设置行/选择格/
   直选小格记账了, HUD 顶栏「横」与竖屏提示条漏着——它俩
   不在任何面板里, 守卫走到 hostOn 就返回、从不记账。全屏
   转横要等一会儿才落定, 以为没点上连点两下: 还在竖屏时
   第二下把第一下的请求作废重发 (01a 在途锁另管), 已经
   横过来全屏时第二下正好把全屏退掉, 画面缩回去还以为
   横屏坏了。四个横屏入口同组记账, 同一把 300ms 尺;
   键盘回车 detail=0 与 autoLandscape 程序调用不记账不拦,
   看清画面再点照常进出全屏。 */
function landTapIds(){
  /* A664 顶栏三键同组: 「图/横/停」三颗 42px 图标键紧挨着,
     双击「横」第二下滑到「图/停」当场开地图/暂停, 还没看清
     横过来没有; 反过来双击「图/停」第一下就开面板盖住顶栏,
     第二下有露面守卫接着。横屏入口与顶栏邻键一本账, 同一
     把 300ms 尺; 键盘 M/Tab/Esc 直调不开 click, 手柄程序
     派发的 click 非 trusted, 都不记账不拦。 */
  return ["btnLand","btnLandMenu","btnLandPause",
    "rotateHint","btnMap","btnPause"]}
/* 动作键认连点 (A661): A657–A660 给开关/循环/直选/横屏
   记账了, 面板不关的动作键还漏三组——暂停菜单「随机事件
   测试触发」点完面板还开着, 以为没点上连点两下, 第二下
   撞上「已经在进行中」把事件字幕顶掉, 手指滑到邻行还多
   改一处设置 (它与设置行同面板, 并进 settingTapIds 同组);
   存档面板「复制我的码/存成文件」并排, 双击复制滑到下载
   多存一份文件、双击下载滑回复制把剪贴板换掉; 留言箱
   「发给作者/复制留言」并排最险: 只想复制的双击滑到发送,
   留言当场发走收不回, 双击发送滑到复制又把「收到了」的
   回执顶掉。存档/留言各记各的账 (存档内复制/粘码/关闭
   A667 并账, 见下), 同一把 300ms 尺; 键盘回车
   detail=0 与程序派发不记账不拦, 看清回执再点照常
   (粘码双键见 A662)。 */
function saveTapIds(){
  /* A667 「好」关闭行并组 (见 hudTapIds 前注释) */
  return ["btnCopyCode","btnDlCode","btnSaveClose"]}
function msgTapIds(){
  /* A667 「关上」并组 (见 hudTapIds 前注释) */
  return ["btnMsgSend","btnMsgCopy","btnMsgClose"]}
/* 粘码双键认连点 (A662): A661 把读档/请同学划在组外, 理由
   是「有二次确认看清线」——可只有读档有武装确认, 请同学
   一点就把人请进来关面板, 没有第二下。两键并排在粘码框
   下: 双击读档第一下武装(键面变「确认读取」), 第二下手
   指滑到「这是同学」, 同学当场进校园、面板关了, 还没看
   清武装提示; 反过来双击请同学, 码读不出来/人已在校园/
   名单满了面板没关, 第二下滑到读档替它武装, 下一下顺手
   点下去就换掉当前这一局。武装只换键面和提示字, 面板不
   重画, A645 的重画记账也接不住。现在两键同组记账, 同
   一把 300ms 尺; 看清键面再点照常确认读档/请人, 键盘
   回车 detail=0 与槽位读取程序派发的 click 不记账不拦
   (与复制/下载/关闭同面板并账见 A667)。 */
function codeTapIds(){
  return ["btnLoadCode","btnFriendCode"]}
/* 暂停菜单动作行认连点 (A663): A657/A661 把开关/循环档位
   与随机事件行记账了, 同面板里一按就走、不开新面板看的
   四行还漏着——「深度层验收机位」夹在深度层与画质两行
   设置中间, 双击深度层第二下滑到它, 人当场传送到验收
   机位、面板关了, 还没看清就换了地方; 它本身是十一
   机位轮换, 被现场守卫拦下时面板留着, 双击第二下滑到
   画质又多改一档。「预设镜头漫游」紧挨赏景行, 双击赏
   景滑上去镜头自己逛起来; 「拍照模式」紧挨 BGM 行,
   双击 BGM 滑下去当场进拍照层; 「离开室内」同理是
   传送出楼。四行并进 settingTapIds 同组记账, 同一把
   300ms 尺; 打开说明/面板的行与「回到主菜单」当时
   不在组里 (A665 并组, 见下), 键盘回车 detail=0 与
   程序派发不记账不拦。 */
/* HUD 状态列认连点 (A664): A653–A656 给快进/速度行/收起键
   各记各的账, 互不牵连——可它们竖排挤在同一列 (速度行、
   快进、生活键只隔 6px, 任务条紧贴列下): 双击暂停第二下
   滑到快进, 时间当场跳到下一项、状态账跟着扣, 还以为只
   是停了时间; 双击快进滑到生活键/滑回速度行同理; 双击
   收起键面板一收, 任务条露出来接第二下开主线面板。现在
   整列七键同组记账, 同一把 300ms 尺: 守卫在非面板路径
   给第一下指针 click 记账 (生活键/任务条靠这条, 它俩点完
   开面板), 收起/速度/快进三处 handler 记账也扩到整列
   (收起键认 pointerdown, click 被自己记的账拦在守卫里,
   靠 handler 这条)。看清再点照常, 键盘 N/H、回车
   detail=0 与程序派发不记账不拦 (handler 记账同旧规矩:
   真动了才记, 没跳成的快进不记、立刻重试照常)。 */
/* 暂停菜单开面板行认连点 (A665): A663 把打开说明/面板的
   行与「回到主菜单」划在组外, 理由是开了有新面板露面
   守卫接着——那只接得住第一下就点在开面板行上的双击,
   接不住反过来的: 它们与设置行交错排在同一列 (生活行
   贴着导航网格、圈子行贴着按钮透明度、小游戏贴着左手
   模式、存档/留言/白模/回菜单贴着拍照与键位行), 双击
   设置行以为没点上, 第二下手指滑到邻行, 当场开圈子/
   生活/小游戏面板, 双击键位行滑上去更是直接回主菜单,
   还没看清状态字就换了地方。A664 已把开面板的生活键/
   任务条并进 HUD 列同组, 暂停菜单照同一把尺: 十四行
   开面板/回菜单行并进 settingTapIds 整组记账, 300ms
   内滑过去的第二下不算数; 看清再点照常开, 键盘回车
   detail=0、手柄与程序派发 click 不记账不拦, 天气行
   与「继续」关闭行当时不在组里 (A666 并组, 见下)。 */
/* 暂停菜单天气行与「继续」认连点 (A666): A659 把天气行
   单记一本账、A665 又把天气与「继续」划在设置组外, 理由
   是点完设置立刻关菜单照常——可天气行就夹在设置行中间
   (上贴下雪版行、下贴「回到新郑现实时间」与切换视角):
   双击下雪版第二下滑进天气行, 天气和钟一起拨走; 双击
   「下雨」第二下滑到切换视角/现实时间, 视角换了或钟拨
   回现实, 还没看清选中态; 双击回主菜单上一行滑到「继
   续」, 菜单当场关了, 状态字一眼没看上。A664/A665 同一
   把尺: 同一列就一本账, tapGroupIds 把天气组与设置组
   并账、「继续」并进 settingTapIds, 300ms 内滑过去的
   第二下不算数; 看清再点照常切天气/关菜单, 键盘回车
   detail=0、手柄与程序派发 click 不记账不拦, 黑板预设
   与白模机位在别的面板/层, 账目不牵连。 */
/* 确认/关闭键认连点 (A667): A658/A659 把捏人选班的打开
   选班/确认/取消、黑板的写上去/取消划在组外, 理由是
   选完立刻确认照常; A661/A662 又把存档的复制/下载与
   粘码双键分记两本账、留言「关上」和存档「好」不在
   任何组里。A665/A666 已把同一理由推翻两次: 同一面板
   一列就是一本账, 露面守卫只接得住第一下就点在确认行
   上的双击, 接不住反过来的——双击身份/衣服第二下滑到
   「班级」行当场开选班、滑到「睁眼」没看清选中框就开
   局; 双击班级格滑到「就这样」替你定班; 双击黑板预设
   滑到「写上去」, 字还没看清就写上墙; 双击「发给作者」
   滑到「关上」, 回执一眼没看上留言箱就关了; 双击请同
   学报错面板没关, 第二下滑到「好」关掉, 武装提示同理
   没看上。现在四处并账: 捏人选班组补打开选班/睁眼/
   再想想/就这样, 黑板组补写上去/取消, 留言组补关上,
   存档复制/下载/关闭与粘码双键 tapGroupIds 并账,
   300ms 内滑过去的第二下不算数; 看清再点照常确认/
   关闭, 键盘回车 detail=0、Esc 程序派发的关闭 click
   与手柄确认不记账不拦, 缩放连点玩法照旧不在组里
   (白模退出 A670 并组、身高滑杆 A671 并组, 见下)。 */
/* A667 存档同面板并账在 tapGroupIds: 复制/下载/关闭与
   粘码双键一本账 (同 A666 天气与设置并账) */
/* 小游戏放弃/回校园认连点 (A668): A644 给题目区原地换题
   记账、A667 把各面板确认/关闭并账, 小游戏底部两键还
   漏着——选科/答题后题目区一变有重画记账接着, 可「放弃
   这节课」第一下只武装成「真放弃？」(只换键面, miniBody
   没变, A644 不记账), 以为没点上连点第二下手指滑到紧
   挨着的「回校园」, 面板当场关了, 武装提示一眼没看上;
   没选科时点放弃只报一句「还没开始上课」同理, 第二下
   滑到回校园直接走人。现在两键同组记账, 同一把 300ms
   尺; 看清键面再点照常确认放弃/回校园, 抢饭/骑车连点
   豁免照旧, 键盘回车 detail=0 与程序派发不记账不拦。 */
function miniTapIds(){
  return ["btnMiniQuit","btnMiniClose"]}
/* 小游戏连点玩法键认邻键 (A675): A668 把放弃/回校园同组
   记账、A644 给题目区换题重画记账, 可抢饭「冲！」与骑车
   左脚/右脚是连点玩法本身, 点完只改计数文字、题目区子
   节点没变不重画, 守卫又在 miniTapExempt 处直接放行不
   记账——连点冲刺手指滑到紧挨题目区下面的「回校园」,
   面板当场关了、这节课白抢; 滑到「放弃这节课」替它武
   装成「真放弃？」, 没看清再顺手一点真放弃了。节拍/
   出手/停/预备是一下定胜负、点完题目区清空重画, 有
   A644 接着, 不在此列。玩法键不对称记账 (同 A670 白模
   缩放): 自己不进被拦名单、连点照常计数, 第一下 click
   只给放弃/回校园记账, 滑过去的第二下 300ms 内不算数,
   同一把尺; 停手看清再点照常放弃/回校园, 键盘回车
   detail=0 与程序派发不记账不拦。 */
function miniPlayTapIds(){
  return ["rushBtn","pedL","pedR"]}
/* 小地图认连点 (A669): A664 把 HUD 左列七键同组记账, 可列
   顶的小地图是 canvas 不是 button, 守卫只认按钮与油门滑条,
   它一直漏在组外——双击状态收起键以为没点上, 第二下手指
   滑上小地图当场开大地图, 还没看清面板收没收就换了地方;
   速度/快进/生活/任务条同列记账也拦不住它。左手模式小地
   图与状态列一起镜像到右边, 还是同一列。现在小地图并进
   hudTapIds 同组记账, 同一把 300ms 尺; 它认 pointerdown
   开地图 (不是 click), 第一下落指就给整列记账, 第二下滑
   到收起键同样不接。键盘 M/Tab 与手柄程序派发不记账不
   拦, 看清再点照常开地图, 攻击等常驻键不在组里照常。 */
function hudTapIds(){
  return ["minimap","statsToggle","spMinus","spPlus","spPause",
    "spSkip","lifeBtn","questHud"]}
/* 面板滑杆认连点 (A671): A658/A667 把身高滑杆划在捏人组
   外、理由是拖动照常, 可它就夹在眼镜/书包行与「睁眼」
   之间, 守卫只认按钮、滑杆一直漏着——双击眼镜以为没点
   上, 第二下手指滑到滑杆上, 身高当场跳到落指处, 点
   「睁眼」才发现人矮了一截; 反过来点滑杆定身高, 第二
   下滑到「睁眼」没看清 cm 数就开局。暂停菜单开放世界
   区的时间滑杆同病: 夹在移动速度行与镜头漫游行之间,
   双击速度行第二下滑上滑杆, 钟当场拨走、作息目标跟着
   跳; 点滑杆拨钟第二下滑到邻行, 镜头自己逛起来。同一
   面板一列一本账: 身高滑杆并捏人组、时间滑杆并设置/
   天气组, 同一把 300ms 尺。滑杆落指就改值, 认
   pointerdown 记账 (同小地图), 拖满 300ms 松手再点
   确认行照常、不多锁一截; 键盘方向键调值、回车确认
   detail=0 与程序派发不记账不拦, 油门滑条是骑行玩法
   本身不在此列 (上车记账见 A649)。 */
function sliderTapIds(){
  return ["hSlider","timeSlider"]}
/* 面板输入框认连点 (A672): A671 把滑杆并账后, 面板里只剩
   输入框还漏在组外——守卫只认按钮/滑杆/小地图, 输入框
   落指不记账也不接账。留言箱最险: 双击留言框选词/唤粘贴,
   第二下手指滑到紧挨着的「发给作者」, 没写完的留言当场
   发走收不回; 粘码框双击滑到读档/请同学同理; 黑板输入框
   双击滑到「写上去」, 字没看清就上墙; 捏人名字框双击滑
   到发型格/「睁眼」, 人换了还不知道。反过来双击发送/
   预设/选择格第二下滑到输入框, 键盘当场弹起来挡住面板。
   同一面板一列一本账: 名字框并捏人组、黑板框并黑板组、
   昵称/留言框并留言组、我的码/粘码框并存档组, 同一把
   300ms 尺。记账不对称: 点输入框只给邻键记账、不给输入
   框自己记 (tapStampTargets), 双击选词、长按粘贴照常,
   只是滑到邻键的第二下不算数; 点邻键给整组记账含输入
   框, 滑过去不聚焦不弹键盘。输入框落指就聚焦, 认
   pointerdown 记账 (同滑杆), 松手 click 不续账; 键盘
   Tab 进框、回车确认 detail=0 与程序聚焦不记账不拦。 */
function inputTapIds(){
  return ["customName","boardInput","msgName","msgText",
    "saveIn","saveOut",
    /* A673 动态生成的两个输入框 (见下) */
    "renameIn255","shareCardTx"]}
/* 动态输入框认连点 (A673): A672 只并了 index.html 里写死的
   六个输入框, 事件面板正文里动态生成的两个还漏着——名册
   改名框双击选词/唤粘贴, 第二下手指滑到「就叫这个」,
   名字还没改完就确认了、滑到「不改了」改了一半白改;
   分享卡复制被拦时摆出来的手动复制框同理, 双击长按选
   文字第二下滑到「知道了」, 卡还没复制上面板就关了,
   还得重开再复制一遍。两框的邻键是 showEvent 动态生成
   的选项钮、原本没 id, 现在选项可带 id (04b showEvent),
   改名两键与分享卡「知道了」各带一个, 与各自输入框同
   组记账, 同一把 300ms 尺; 记账不对称同 A672: 点输入
   框只给邻键记账, 双击选词/长按粘贴照常。键盘回车
   detail=0 (改名框回车程序派发 click) 与程序聚焦不记
   账不拦。 */
function renameTapIds(){
  return ["renameIn255","evRenameOk","evRenameCancel"]}
function shareTapIds(){
  return ["shareCardTx","evShareOk"]}
/* 相册缩略图认连点 (A674): A646 给相册格子重画记账、
   A672/A673 把输入框并账后, 缩略图是全游戏只剩的可点
   非按钮元素 (cursor:pointer 的 img, 没 id, 守卫只认
   按钮/滑杆/输入框/小地图)——点图下载不重画不记账,
   以为没点上连点两下同一张下载两份, 第二下手指滑到
   紧贴图下的「删掉这张」还替它武装成「确认删掉？」,
   没看清再顺手一点照片就没了。缩略图与删图键各带
   下标 id (albumImg{i}/albumDel{i}, 渲染处补), 十二格
   同组记账, 同一把 300ms 尺; 删图武装/确认原有重画
   记账与 A639 看清线照旧, 键盘回车 detail=0 与程序
   派发的下载 click 不记账不拦。 */
function albumTapIds(){
  var ids=[];
  for(var i=0;i<12;i++)ids.push("albumImg"+i,"albumDel"+i);
  return ids}
function tapGroupIds(id){
  /* A666 天气行与设置行同在暂停菜单一列, 并账记账;
     A671 时间滑杆同列并账 */
  if(settingTapIds().indexOf(id)>=0||
     weatherTapIds().indexOf(id)>=0||id==="timeSlider")
    return settingTapIds().concat(weatherTapIds(),
      ["timeSlider"]);
  if(hudTapIds().indexOf(id)>=0)return hudTapIds();
  /* A671 身高滑杆与捏人选择格同列并账; A672 名字框同列 */
  if(charTapIds().indexOf(id)>=0||id==="hSlider"||
     id==="customName")
    return charTapIds().concat(["hSlider","customName"]);
  /* A672 黑板输入框与预设/写上去同列并账 */
  if(boardTapIds().indexOf(id)>=0||id==="boardInput")
    return boardTapIds().concat(["boardInput"]);
  /* A670 白模放大/缩小不进被拦名单, 但给机位与退出记账 */
  if(massCamTapIds().indexOf(id)>=0||
     id==="massZoomIn"||id==="massZoomOut")
    return massCamTapIds();
  if(landTapIds().indexOf(id)>=0)return landTapIds();
  /* A672 我的码/粘码框与复制/粘码双键同面板并账 */
  if(saveTapIds().indexOf(id)>=0||
     codeTapIds().indexOf(id)>=0||
     id==="saveIn"||id==="saveOut")
    return saveTapIds().concat(codeTapIds(),
      ["saveIn","saveOut"]);
  /* A672 昵称/留言框与发送/复制/关上同面板并账 */
  if(msgTapIds().indexOf(id)>=0||
     id==="msgName"||id==="msgText")
    return msgTapIds().concat(["msgName","msgText"]);
  /* A675 连点玩法键不进被拦名单, 但给放弃/回校园记账 */
  if(miniTapIds().indexOf(id)>=0||
     miniPlayTapIds().indexOf(id)>=0)return miniTapIds();
  /* A673 动态输入框与各自邻键同组 (见 renameTapIds 前注释) */
  if(renameTapIds().indexOf(id)>=0)return renameTapIds();
  if(shareTapIds().indexOf(id)>=0)return shareTapIds();
  /* A674 相册缩略图与删图键同组 (见 albumTapIds 前注释) */
  if(albumTapIds().indexOf(id)>=0)return albumTapIds();
  return null}
function tapStampDue(id,type,detail,isTrusted){
  if(!isTrusted||!tapGroupIds(id))return false;
  /* A669 小地图落指就开地图, 只认 pointerdown 记账; 它随后
     的 click 不再续账, 免得一次点按把整列多锁一截。
     A671 面板滑杆落指就改值, 同样只认 pointerdown 记账,
     拖完松手的 click 不续账。
     A672 面板输入框落指就聚焦, 同样只认 pointerdown 记账 */
  if(id==="minimap"||sliderTapIds().indexOf(id)>=0||
     inputTapIds().indexOf(id)>=0)
    return type==="pointerdown";
  return type==="click"&&detail>0}
/* A672 记账不对称: 点输入框只给邻键记账, 输入框自己不进
   被拦名单 (双击选词/长按粘贴照常); 点邻键整组记账含
   输入框, 滑过去的第二下不聚焦不弹键盘 */
function tapStampTargets(id){
  var g=tapGroupIds(id);
  if(!g)return [];
  if(inputTapIds().indexOf(id)>=0)
    return g.filter(function(x){
      return inputTapIds().indexOf(x)<0});
  return g}
/*__overlayGuardPureEnd*/
/* 相册面板认连点 (A646): A642–A645 原地重渲染补了生活/
   地图/小游戏/存档, 名场面相册还漏着——它长在事件面板
   正文里, 确认删掉一张格子当场收缩, 下面照片的「删掉
   这张」和面板选项一起顶上来, 双击确认删图的第二下
   正好落在下一张的删图键上替它武装、或落在顶上来的
   「知道了」上把面板关了; 武装 3.5 秒过期定时器原地
   重画「确认删掉？」缩回「删掉这张」同理。格子一重画
   就重新记账, 同一把 300ms 尺; 面板藏着重画 (关掉后
   定时器才到点) 不记、等露面观察, 键盘回车/手柄确认
   照常不拦, 武装确认仍认 A639 的 400ms 看清线。 */
function albumGridRestamp(){
  if(typeof overlayRestampDue==="function"&&
     overlayRestampDue(!$("eventOverlay").classList.contains("hidden"))&&
     window.__overlayRestamp)
    window.__overlayRestamp("eventOverlay");
}
(function(){
  var shownAt={},lastTap=null,closeTap=null,ctxShownAt={};
  /* A642 原地重渲染的记账口 (openLife 用); 没有
     MutationObserver 时守卫不装, 记账也只是写个表无害 */
  window.__overlayRestamp=function(id){
    if(id)shownAt[id]=performance.now()};
  /* A650 互动键翻义当场记账口 (interact 用, 不等 hudTick 切类) */
  window.__ctxRestamp=function(ids){
    (ids||[]).forEach(function(id){
      ctxShownAt[id]=performance.now()})};
  if(!window.MutationObserver)return;
  function stamp(el){
    if(el&&el.id)shownAt[el.id]=performance.now();
  }
  /* A647 面板/主菜单从露到藏: 若是刚点完那一下关的
     (1 秒内真人指针落点就在刚关的这层面板/主菜单里,
     同步处理再慢也够), 把落点记成关面板坐标, 连点
     第二下同位置不穿透到 HUD/画面; 先点 HUD/画面、
     面板再自己关的落点对不上这层, 不记账不误伤。 */
  function armCloseTap(el){
    if(!el||!lastTap)return;
    var now=performance.now();
    if(closeTapArmDue(lastTap.hostId,el.id,now-lastTap.at))
      closeTap={at:now,x:lastTap.x,y:lastTap.y};
  }
  /* A648 拍照/白模两层露没露不认 hidden: 拍照认 body.photo
     (记账记在退出钮上), 白模认 massBar.on */
  function layerHostVisible(el){
    if(el.id==="photoExit")
      return document.body.classList.contains("photo");
    if(el.id==="massBar")return el.classList.contains("on");
    return !el.classList.contains("hidden");
  }
  function classHad(v,c){
    return new RegExp("(^|\\s)"+c+"(\\s|$)").test(v||"")}
  var obs=new MutationObserver(function(muts){
    muts.forEach(function(m){
      var el=m.target;
      if(el===document.body){   /* A648 拍照层进出 */
        var wasPhoto=classHad(m.oldValue,"photo"),
            nowPhoto=el.classList.contains("photo");
        if(!wasPhoto&&nowPhoto)stamp($("photoExit"));
        else if(wasPhoto&&!nowPhoto)armCloseTap($("photoExit"));
        /* A649 情境键进出: 新露面的那组键记账, 300ms 内
           连点第二下落上去不算数 (常驻键不记) */
        ["socialctx","fightctx","riding","flying"].forEach(
          function(cls){
            var was=classHad(m.oldValue,cls),
                nowOn=el.classList.contains(cls);
            if(was===nowOn)return;
            ctxStampIds(cls,nowOn,
              el.classList.contains("socialctx")).forEach(
              function(id){ctxShownAt[id]=performance.now()});
          });
        return;
      }
      if(el.id==="massBar"){   /* A648 白模层进出 */
        var wasOn=classHad(m.oldValue,"on"),
            nowOn=el.classList.contains("on");
        if(!wasOn&&nowOn)stamp(el);
        else if(wasOn&&!nowOn)armCloseTap(el);
        return;
      }
      var wasHidden=classHad(m.oldValue,"hidden");
      if(wasHidden&&!el.classList.contains("hidden"))stamp(el);
      else if(!wasHidden&&el.classList.contains("hidden"))
        armCloseTap(el);
    });
  });
  document.querySelectorAll(".overlay,#menu").forEach(function(el){
    obs.observe(el,{attributes:true,attributeFilter:["class"],
      attributeOldValue:true});
  });
  obs.observe(document.body,{attributes:true,
    attributeFilter:["class"],attributeOldValue:true});
  var massBarEl=$("massBar");
  if(massBarEl)obs.observe(massBarEl,{attributes:true,
    attributeFilter:["class"],attributeOldValue:true});
  /* A644 小游戏题目区原地换题/结算清空: 面板露着时子节点
     一变就重新记账; 藏着清空 (关面板收尾) 不记, 等下次
     露面观察。只认直接子节点, 抢饭计数/踩踏计数那种
     按钮内部文字变化不触发。 */
  var miniBody=$("miniBody"),miniOverlay=$("miniOverlay");
  if(miniBody&&miniOverlay){
    new MutationObserver(function(){
      if(overlayRestampDue(!miniOverlay.classList.contains("hidden")))
        stamp(miniOverlay);
    }).observe(miniBody,{childList:true});
  }
  function guard(e){
    if(!e.isTrusted||!e.target||!e.target.closest)return;
    var btn=e.target.closest("button");
    var now=performance.now();
    if(btn&&miniTapExempt(btn.id)){
      /* A644 连点玩法不拦; A675 第一下 click 给紧挨着的
         放弃/回校园记账, 滑过去的第二下不算数 */
      if(tapStampDue(btn.id,e.type,e.detail,e.isTrusted))
        tapStampTargets(btn.id).forEach(function(id){
          ctxShownAt[id]=now});
      return;
    }
    /* A649 刚露面的情境键 (含油门滑条) 300ms 内不接连点;
       滑条 pointerdown 也要 preventDefault, 不然值先被拖走。
       A669 小地图是 canvas 不是按钮, 同样认 id 进守卫;
       A671 身高/时间滑杆不是按钮, 同样认 id, 滑过去的
       第二下不许把值跳走;
       A672 面板输入框不是按钮, 同样认 id, 双击邻键滑过去
       的第二下不许聚焦弹键盘;
       A674 相册缩略图不是按钮, 同样认 id, 双击下载的
       第二下与滑到删图键的第二下都不算数 */
    var ctxId=btn?btn.id:
      (e.target.id==="thrSlider"||e.target.id==="minimap"||
       sliderTapIds().indexOf(e.target.id)>=0||
       inputTapIds().indexOf(e.target.id)>=0||
       albumTapIds().indexOf(e.target.id)>=0 ?
        e.target.id:null);
    if(ctxId&&ctxShownAt[ctxId]&&overlayTapSwallowed(
        ctxShownAt[ctxId],now,e.type,e.detail,e.isTrusted)){
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    /* A647 关面板那一下的同位置连点: 不管第二下落在
       HUD、画面还是底下另一层面板, 都不算数; 点别处
       照常。被拦的这一下不记落点, 免得它又给下一次
       关面板当坐标。 */
    if(closeTap&&overlayCloseTapSwallowed(closeTap.at,now,
        e.type,e.detail,e.isTrusted,
        e.clientX-closeTap.x,e.clientY-closeTap.y)){
      /* A671 滑杆落指就改值: 只截断不 preventDefault,
         底下露出来的滑杆照样被这一指跳走。
         A672 输入框落指就聚焦: 同理不 preventDefault,
         底下露出来的输入框照样弹键盘 */
      if(e.type==="click"||
         sliderTapIds().indexOf(e.target.id)>=0||
         inputTapIds().indexOf(e.target.id)>=0)
        e.preventDefault();
      e.stopPropagation();
      return;
    }
    var host=e.target.closest(".overlay,#menu,#photoExit,#massBar");
    var hostOn=!!host&&layerHostVisible(host);
    lastTap={at:now,x:e.clientX,y:e.clientY,
      hostId:hostOn?host.id:null};
    if(!hostOn){
      /* A660/A664 横屏/顶栏键与 HUD 状态列不在面板中: 第一
         下指针 click 在这里给整组记账, 第二下走上面 ctx 守卫
         拦下; 其余面板组不在露面时不记, 免得藏着的格子
         带账露面。A669 小地图落指开地图, pointerdown 记账 */
      var tapId=btn?btn.id:
        (e.target.id==="minimap"?"minimap":null);
      if(tapId&&(landTapIds().indexOf(tapId)>=0||
          hudTapIds().indexOf(tapId)>=0)&&
         tapStampDue(tapId,e.type,e.detail,e.isTrusted))
        tapStampTargets(tapId).forEach(function(id){
          ctxShownAt[id]=now});
      return;
    }
    if(overlayTapSwallowed(shownAt[host.id],now,
        e.type,e.detail,e.isTrusted)){
      /* pointerdown 只截断不 preventDefault: 面板列表滚动
         照常, 只是按钮/扇区不接这一下。
         A671 滑杆例外: 落指就改值, 双击「新游戏」第二下
         落在身高滑杆上不 preventDefault, 身高当场跳走。
         A672 输入框例外: 落指就聚焦, 双击开面板第二下
         落在输入框上不 preventDefault, 键盘当场弹起来 */
      if(e.type==="click"||
         sliderTapIds().indexOf(e.target.id)>=0||
         inputTapIds().indexOf(e.target.id)>=0)
        e.preventDefault();
      e.stopPropagation();
      return;
    }
    /* A657–A675 设置行/捏人选班/直选小格/横屏顶栏/动作/粘码/暂停动作行/HUD 状态列与小地图/暂停开面板行/天气与继续/确认关闭/小游戏放弃回校园(含连点玩法键记账)/白模行/面板滑杆/面板输入框(含动态改名/分享卡框)/相册缩略图第一下
       放行后整组记账: 上面 ctx 守卫拦第二下, 被面板露面
       守卫挡下的这一下不记, 免得没改成的选择还要再等
       一轮。按钮只在 click 记, 不在 pointerdown 记, 不然
       第一下自己的 click 会被拦掉; 滑杆落指就改值、
       输入框落指就聚焦, pointerdown 记账、松手 click
       不续账 (A671/A672); 输入框记账不对称, 只记邻键
       不记自己 (tapStampTargets)。 */
    var stampId=btn?btn.id:
      (sliderTapIds().indexOf(e.target.id)>=0||
       inputTapIds().indexOf(e.target.id)>=0||
       albumTapIds().indexOf(e.target.id)>=0?
        e.target.id:null);
    if(stampId&&tapStampDue(stampId,e.type,e.detail,e.isTrusted))
      tapStampTargets(stampId).forEach(function(id){
        ctxShownAt[id]=now});
  }
  document.addEventListener("pointerdown",guard,true);
  document.addEventListener("click",guard,true);
})();
/* 入口认白模/拍照/面板 (A588): 键盘/触屏/鼠标各入口早守了
   白模, 唯独手柄轮询 padLoop 只认菜单/暂停——白模里 paused
   是 false (closeOverlays 重算), 左摇杆照写 joyVec、右摇杆
   照转 yaw/pitch、Y 互动隔层收纪念章跟同学说话开伸缩门、
   B 躲闪在白模后面真挪人、LT 架格挡、Start 把暂停面板叠
   到白模上、Back 把地图叠上去。interact/doWheelAct 本身也
   没有中央守卫 (fightAct A586 早补了), 全靠各入口自觉。
   现在手柄白模里只认 Start/Back 退出 (同 Esc), 其余按键
   只记边沿不生效, 退出时还按着不补触发; 互动与轮盘动作
   中央兜底, 轮盘自己那层不算隔层 (选完先关轮盘再做),
   轮盘上再叠别的面板就不许选。 */
function padMassingAction(startEdge,backEdge){
  return (startEdge||backEdge)?"exit":"hold"}
function interactBlocked(modeName,pausedNow,overlayOpen,photoOn,massingOn){
  return modeName==="menu"||!!pausedNow||!!overlayOpen||
    !!photoOn||!!massingOn}
function wheelActBlocked(modeName,pausedNow,otherOverlayOpen,photoOn,massingOn,wheelOpen){
  if(modeName==="menu"||photoOn||massingOn)return true;
  if(wheelOpen)return !!otherOverlayOpen;
  return !!pausedNow||!!otherOverlayOpen}
/* 望远镜与蹲下认身体 (A593): 手柄 A590 早把举镜规矩定全了
   (越肩视角/不格挡/不骑车/不飞行/没占家具), 可 B 键只认
   格挡、触屏「望远」与非 PC 右键只认视角——第一人称按 B、
   骑车/飞行/坐着/躺草坪举镜, observing 照样置位: 镜头不
   推进 (binoAmt 只认越肩没占家具), 人却被限速、出不了拳、
   俯仰范围变宽, 站起来/落地/切回越肩又突然变焦。蹲下同病:
   C 键只认飞行、手势只认骑车、轮盘只认半空飞行家具, 骑车/
   坐家具/躺着/举镜/格挡时按 C 都能蹲, 蹲标志还带上车带进
   飞行。现在四入口共用一把尺: 举镜与蹲下都只在身体真空着
   时开始 (蹲着举镜照旧, 躲闪那一下不举不蹲), 放下镜子与
   站起来永远放行不看状态。 */
function bodyBusyAct(actId){
  return actId==="sit"||actId==="lie"||actId==="lean"||
    actId==="pushup"||actId==="legpress"||actId==="dodge"}
function binoRaiseOk(camModeNow,blocking,riding,flyingNow,posed,
    airborneNow,actId){
  return camModeNow===0&&!blocking&&!riding&&!flyingNow&&!posed&&
    !airborneNow&&!bodyBusyAct(actId)}
function binoToggleAction(observingNow,camModeNow,blocking,riding,
    flyingNow,posed,airborneNow,actId){
  if(observingNow)return "lower";
  return binoRaiseOk(camModeNow,blocking,riding,flyingNow,posed,
    airborneNow,actId)?"raise":"blocked"}
function crouchStartOk(riding,flyingNow,posed,airborneNow,
    observingNow,blocking,actId){
  return !riding&&!flyingNow&&!posed&&!airborneNow&&
    !observingNow&&!blocking&&!bodyBusyAct(actId)}
/* 轮盘与社交认身体占着 (A594): 出拳/格挡/举镜/蹲下早认
   身体了, 可轮盘其余动作与夸挑衅抓握嘲讽只认举镜骑车——
   躺草坪/俯卧撑/压腿时表白抽烟掰手腕贴纸条照样结算,
   躲闪躺着侧后滑一步, 翻墙逃课坐在家具上窜起来, 半空/
   飞行中抽烟表白看手机照样滚风险结账; 架着格挡夸人抓
   袖子, 动作顶掉格挡姿势 __blocking 还挂着照样免反击
   (轮盘动作 A554 早守、社交漏网)。现在一把尺: 地面姿势
   占着身体时非地面动作一律先站起来 (坐躺靠俯卧撑压腿
   之间互换照旧, 出拳走 fightBodyOk 不变); 躲闪/翻墙/
   逃课要脚踏实地没占家具; 结算类 (表白/贴纸条/抽烟/
   传纸条/掰手腕/五子棋/看手机/撑伞) 半空飞行不结账,
   躺床趴桌不做、坐着照旧 (考场坐着传纸条正是本分);
   纯手势 (挥手点头比心等) 半空飞行照做不拦。社交同尺
   另认格挡。返回 "" 放行, 其余是拦下原因。 */
function groundPostureId(actId){
  return actId==="sit"||actId==="lie"||actId==="lean"||
    actId==="pushup"||actId==="legpress"}
function wheelActBodyGate(id,poseKind,airborneNow,flyingNow,actId){
  if(groundPostureId(id)||id==="crouch"||
     id==="push"||id==="punch")return "";
  if(groundPostureId(actId))return "busy";
  if(id==="dodge"||id==="climb"||id==="skip"){
    if(poseKind)return "posed";
    if(airborneNow||flyingNow)return "air";
    return "";
  }
  if(id==="confess"||id==="prank"||id==="smoke"||id==="cheat"||
     id==="armwrestle"||id==="gomoku"||id==="phone"||
     id==="umbrella"){
    if(poseKind==="lie"||poseKind==="nap")return "posed";
    if(airborneNow||flyingNow)return "air";
  }
  return "";
}
function socialBodyGate(poseKind,airborneNow,flyingNow,actId,blocking){
  if(blocking)return "block";
  if(groundPostureId(actId))return "busy";
  if(poseKind==="lie"||poseKind==="nap")return "posed";
  if(airborneNow||flyingNow)return "air";
  return "";
}
/* 互动认身体占着 (A595): 出拳/格挡/举镜/蹲下/轮盘/社交
   都认身体了, 唯独互动键 (E/互动钮/手柄 Y) 只认菜单面板
   拍照白模——躺草坪/俯卧撑/压腿时按 E 照样和同学说话、
   收纪念章、摸猫、开关伸缩门、翻围栏、上车、回家换装;
   架着格挡/举着望远镜双手占着照样推门进教室、跟老师
   说话 (对话开完格挡标志还挂着免反击); 跳到半空按 E
   说话开门翻围栏 (翻围栏还重置竖直速度, 等于二段跳),
   低空飞行掠过也能办; 躺床上趴桌上照样点衣柜窗口。
   现在与社交同一把尺: 格挡/举镜先松手放下, 半空飞行
   先落地, 躺靠俯卧撑压腿与躲闪那一下先站稳, 躺床趴
   桌先起身; 坐着互动照旧 (坐课桌前跟同桌说话、食堂
   坐着点餐、轮盘坐草坪上聊天收章正是本分, 家具 pose
   与轮盘 sit 都不拦), 蹲着摸猫说话照旧, 跳起来够纪
   念章照旧 (飞行悬停不算), 骑车时互动只有刹车/下车
   照旧。返回 "" 放行, 其余是拦下原因。 */
function interactBodyGate(kind,poseKind,airborneNow,flyingNow,
    actId,blocking,observingNow,riding){
  if(riding)return "";
  if(blocking)return "block";
  if(observingNow)return "bino";
  if(flyingNow)return "air";
  if(airborneNow&&kind!=="medal")return "air";
  if((groundPostureId(actId)&&actId!=="sit")||actId==="dodge")
    return "busy";
  if(poseKind==="lie"||poseKind==="nap")return "posed";
  return "";
}
function interactGateNote(reason){
  if(reason==="block")return "双手架着格挡呢——松开再互动";
  if(reason==="bino")return "双手举着望远镜呢——先放下再互动";
  if(reason==="air")return "脚还没落地——站稳再互动";
  if(reason==="busy"||reason==="posed")return "先站起来再互动";
  return "";
}
/* 作息赶上认身体 (A597): 互动/轮盘/社交都认身体了, 可作息
   完成判定 tryTask 只认平面距离和离地 3 米——骑车冲到立德
   楼院落点位, 课照样算上完 (骑行高度 .5 米过得了地面判定);
   躺草坪/俯卧撑/压腿/靠墙在点位上、架着格挡、举着望远镜、
   跳在半空、低空飞行悬停, 全都自动赶上, 考试也能骑车赶上。
   现在与互动同一把尺: 骑车先下车、飞行半空先落地、格挡望
   远镜先松手、地面姿势先站起来, 才算赶上; 坐课桌/趴桌午
   休/躺床熄灯是家具 pose 不进这把尺, 照常算到 (那正是本
   分), 轮盘坐草坪、蹲着、挥手点头等手势照常。被拦不结算
   也不记错过——站稳下车了还来得及, 拖到这一项结束才走
   错过判定。返回 "" 放行, 其余是拦下原因。 */
function taskBodyGate(actId,airborneNow,flyingNow,riding,
    blocking,observingNow){
  if(riding)return "ride";
  if(flyingNow)return "fly";
  if(airborneNow)return "air";
  if(blocking)return "block";
  if(observingNow)return "bino";
  if(actId==="lie"||actId==="lean"||actId==="pushup"||
     actId==="legpress"||actId==="dodge")return "busy";
  return "";
}
function taskGateNote(reason){
  if(reason==="ride")return "先下车停好，才算赶上";
  if(reason==="fly"||reason==="air")return "先落地站稳，才算赶上";
  if(reason==="block")return "双手架着格挡呢——松开才算赶上";
  if(reason==="bino")return "双手举着望远镜呢——先放下才算赶上";
  if(reason==="busy")return "先站起来，才算赶上";
  return "";
}
/* 快进认现场 (A597): 快进到下一项旧版只认面板/拍照/白模——
   麻烦值挂着老师正盯、跟同学打到一半、计时跑表还走着, 按
   N/点快进时间直接跳到下一节, 老师同学按新作息瞬移, 追捕
   和打架现场被时间跳没了; 跳过去的状态账还比真等少扣
   (饥饿疲劳打折、睡眠心情不扣), 快进等于白捡状态。现在眼
   前的事没处理完不许跳时间, 明说先干什么; 真跳时状态按
   正常等待同一本账 (与 tick 每分钟扣法逐值一致), 到点铃
   照常响。 */
function skipSceneGate(troubleV,raceOn,foeOn){
  if(troubleV>0)return "trouble";
  if(foeOn)return "foe";
  if(raceOn)return "race";
  return "";
}
function skipGateNote(reason){
  if(reason==="trouble")return "老师还盯着你呢——先躲开或道歉，再快进";
  if(reason==="foe")return "正跟同学动手呢——先把眼前的事处理完，再快进";
  if(reason==="race")return "计时跑的表还走着——先跑完这一圈，再快进";
  return "";
}
/* 面板结算认现场 (A598): 快进 A597 已经认了麻烦值/打架/
   计时跑, 可暂停菜单里的三处结算——课程小游戏、订正错题、
   食堂加餐——只认考试/熄灯/饭点地点: 老师正盯着、跟同学
   打到一半、计时跑表走着, 开暂停世界一冻, 小游戏照样涨
   学力等级圈子、错题照样订正还推进 15 分钟、加餐照样扫脸
   推进 10 分钟, 眼前的现场被面板跳过去了; 骑车冲到食堂
   门口不下车就能买加餐, 飞行悬停/半空/躺草坪/俯卧撑/
   架着格挡举着望远镜也能开小游戏订正错题。现在与快进
   同一把尺再认身体: 现场没处理完、车上天上、双手占着、
   躺床趴桌与地面姿势占着时不结算并明说先干什么; 坐课
   桌订正、坐草坪玩小游戏、蹲着照常 (那正是本分), 生活
   面板看目标日记不受影响, 只拦结算按钮。返回 "" 放行。 */
function panelSettleGate(troubleV,raceOn,foeOn,riding,flyingNow,
    airborneNow,poseKind,actId,blocking,observingNow){
  if(troubleV>0)return "trouble";
  if(foeOn)return "foe";
  if(raceOn)return "race";
  if(riding)return "ride";
  if(flyingNow||airborneNow)return "air";
  if(blocking)return "block";
  if(observingNow)return "bino";
  if(poseKind==="lie"||poseKind==="nap")return "posed";
  if((groundPostureId(actId)&&actId!=="sit")||actId==="dodge")
    return "busy";
  return "";
}
function panelSettleNote(reason){
  if(reason==="trouble")return "老师还盯着你呢——先躲开或道歉";
  if(reason==="foe")return "正跟同学动手呢——先把眼前的事处理完";
  if(reason==="race")return "计时跑的表还走着——先跑完这一圈";
  if(reason==="ride")return "还在车上呢——先下车停好";
  if(reason==="air")return "脚还没落地——先落地站稳";
  if(reason==="block")return "双手架着格挡呢——先松开";
  if(reason==="bino")return "双手举着望远镜呢——先放下";
  if(reason==="posed"||reason==="busy")return "先站起来";
  return "";
}
/* 逃逸口认现场 (A599): 快进/面板结算都认麻烦值/打架/计时跑
   了, 可暂停菜单里还有四个不经开放模式就能跳出现场的入口
   ——赏景模式一开全校人变不可见, 抓捕判定跳过不可见老师,
   麻烦值还自己往下消, 打架对手也藏没了; 深度层验收机位
   和导航网格直接把人传送到别处 (导航还顺手进楼躲藏加速
   衰减); 预设镜头漫游把镜头带走六个机位慢慢推, 人站在
   原地挨抓挨打看不见。开放模式里的传送/飞行是明说的作弊
   面板, 不在这把尺里; 这四个是日常暂停项, 现场没处理完
   不许开/不许跳, 明说先干什么。关赏景/停导航照常放行,
   镜头漫游中途现场起事 (延迟结算添麻烦值) 也当场停。判
   定复用 skipSceneGate 同一把尺, 这里只管把话说对。 */
function sceneGateNote(reason,verb){
  if(reason==="trouble")return "老师还盯着你呢——先躲开或道歉，再"+verb;
  if(reason==="foe")return "正跟同学动手呢——先把眼前的事处理完，再"+verb;
  if(reason==="race")return "计时跑的表还走着——先跑完这一圈，再"+verb;
  return "";
}
/* 对话认现场 (A600): 面板结算 A598 把小游戏/订正/加餐都拦
   在现场外了, 可跟同学说话这条结算路没人管——对话面板一开
   世界冻结, 老师正盯着、跟人打到一半、计时跑表走着, 都能
   转头跟第三个同学聊卷子借笔记接跑腿交差, 学力心情圈子
   熟悉度跑腿钱照结, 计时跑的表还冻着等于中途歇脚。跟老师
   说话是道歉闭环、跟对手本人说话是赔不是收场, 两条放行;
   计时跑谁都不聊, 表走着就先跑完。麻烦值挂着时跟同学聊
   天同面板结算一把尺, 先躲开或道歉。返回 "" 放行。 */
function talkSceneGate(troubleV,raceOn,foeOn,isTeacher,isFoe){
  if(raceOn)return "race";
  if(isTeacher||isFoe)return "";
  if(foeOn)return "foe";
  if(troubleV>0)return "trouble";
  return "";
}
function talkSceneNote(reason,name){
  if(reason==="race")
    return "计时跑的表还走着——先跑完这一圈，再跟"+name+"说话";
  if(reason==="foe")
    return "正跟同学动手呢——先把眼前的事处理完，再跟"+name+"说话";
  if(reason==="trouble")
    return "老师还盯着你呢——先躲开或道歉，再跟"+name+"说话";
  return "";
}
/* 传送出楼与事件测试认现场 (A601): 逃逸口 A599 把赏景/机位/
   导航/镜头漫游都拦在现场外了, 可暂停菜单里还有两个日常入口
   没人管——「离开室内 / 下楼顶」一点, 人从五楼教室/楼顶直接
   传送到楼门口, 老师正盯着不用走楼梯躲巡楼、跟同学打到一半
   对手被甩在楼里; 「随机事件 · 测试触发」一点, 集合的人被
   挪去疏散点 (对手可能就在里面)、暴雨大雪天气说换就换, 现场
   被手动事件冲散。判定复用 skipSceneGate 同一把尺: 现场没处
   理完不许传送出楼、不许手动触发, 且不推进事件轮换序号;
   步行推门出楼、自然发生的随机事件、开放模式作弊面板不在
   这把尺里。出楼文案单独说: 人在楼里躲着, 话不能说成「先
   躲开再离开」。 */
function exitSceneNote(reason){
  if(reason==="trouble")
    return "老师还盯着你呢——在楼里躲到麻烦值消了，或出去道歉，再点「离开室内」";
  if(reason==="foe")
    return "正跟同学动手呢——先把眼前的事处理完，再点「离开室内」";
  if(reason==="race")
    return "计时跑的表还走着——先跑完这一圈，再点「离开室内」";
  return "";
}
/* 日常互动结算认现场 (A602): 面板结算/对话/逃逸口都认
   麻烦值/打架/计时跑了, 可站在跟前按 E 的日常结算没人管
   ——老师正盯着、跟同学打到一半, 转身进食堂窗口点餐
   饥饿 -52、回宿舍躺床睡眠 +12、开请假条免迟到、偷吃
   薯片、跟同桌室友小猴子聊天领心情, 校园生活活动面板
   一开世界冻结还推进 5-12 分钟涨学力生活点 (旧版只躲
   计时跑); 楼顶按 E「下楼回门口」还是传送, A601 只拦了
   暂停菜单那颗按钮。现在结算类互动打标 kind:"settle"、
   楼顶传送 kind:"exit", 与快进同一把尺: 现场没处理完
   不结账不传送并明说先干什么, 提示条同步改口不承诺。
   推门回走廊/上车下车/翻围栏/开关伸缩门/按灯开关/看
   倒计时牌这类连续移动与观看不打标照常, 跟老师道歉
   (对话 A600) 照常是收场路。返回 "" 放行。 */
function actSettleGate(troubleV,raceOn,foeOn,kind){
  if(kind!=="settle"&&kind!=="exit")return "";
  return skipSceneGate(troubleV,raceOn,foeOn);
}
function actSettleNote(reason,kind){
  if(kind==="exit")return exitSceneNote(reason);
  if(reason==="trouble")
    return "老师还盯着你呢——先躲开或道歉，再忙日常的事";
  if(reason==="foe")
    return "正跟同学动手呢——先把眼前的事处理完，再忙日常的事";
  if(reason==="race")
    return "计时跑的表还走着——先跑完这一圈，再忙日常的事";
  return "";
}
/* 轮盘社交与天气时钟认现场 (A603): 面板/对话/日常互动结算
   都认麻烦值/打架/计时跑了, 可不经面板的结算还漏着——
   老师正盯着、跟同学打到一半、计时跑表走着, 轮盘里表白
   定对象、贴纸条领心情、掰手腕五子棋涨圈子, 夸一句涨
   圈子心情, 照样结账; 漫游里点天气/雪夜不只是换天空,
   晴天拨到 10:20、黄昏拨到日落、雪夜拨到 20:25, 钟一
   跳老师同学按新作息瞬移, 现场被拨没了 (与快进 A597 同
   一回事, 只是入口藏在天气行里)。现在结算类轮盘动作与
   夸一句走同一把尺; 挑衅/抓握/嘲讽/出拳是打架本身、
   抽烟看手机传纸条是自担风险、翻墙逃课躲闪是逃跑,
   都不在这把尺里照常。天气只拦漫游里真拨钟的那几档,
   高三换天气不动钟表照常, 下雨不拨钟照常, 程序里事件
   天气/雪夜入口 quiet 调用不拦。返回 "" 放行。 */
function wheelSettleSceneGate(id,troubleV,raceOn,foeOn){
  if(id!=="confess"&&id!=="prank"&&id!=="armwrestle"&&
     id!=="gomoku")return "";
  return skipSceneGate(troubleV,raceOn,foeOn);
}
function socialSceneGate(good,troubleV,raceOn,foeOn){
  if(!good)return "";
  return skipSceneGate(troubleV,raceOn,foeOn);
}
function weatherClockJump(modeName,w){
  return modeName==="roam"&&(w==="clear"||w==="dusk"||
    w==="fog"||w==="snow");
}
/* 漏标互动/自动摸兜/换班级认现场 (A604): A602 打标只扫了
   03c/03d/室外, 05a 走进式房间三处结算漏了——厕所洗把脸
   睡眠+5心情+3、岳主任逮人现场凑近听开面板领心情、浴室
   长凳心情+4, 被盯/打到一半/计时跑照样结账; 保安亭摸兜
   是走着走着自己弹的面板, 逃老师追到校门口反被摸兜面板
   冻住世界还结心情账, 没查那档也白领心情+4; 暂停菜单换
   班级把作息目标/纪念章/亮灯窗一起搬走, 站在新班门口换
   班等于作息凭空赶上。现在三处互动补 actS 打标走中央闸门,
   摸兜触发先认现场 (不弹不结账、今日额度不消耗, 处理完
   还在校门口照常查), 游戏里换到别的班先处理现场 (菜单里
   选班/读档 quiet 恢复/点回自己班照常)。返回 "" 放行。 */
function snackSceneGate(troubleV,raceOn,foeOn){
  return skipSceneGate(troubleV,raceOn,foeOn);
}
function classChangeSceneGate(target,cur,troubleV,raceOn,foeOn){
  if(target===cur)return "";
  return skipSceneGate(troubleV,raceOn,foeOn);
}
/* 拍照/白模认现场 (A605): 逃逸口 A599 把赏景/机位/导航/镜头
   漫游都拦在现场外了, 可拍照和白模没人管——拍照一开 HUD 整
   层藏起, 抓捕判定与对手反击被拍照守卫停住, 世界却照常走,
   人还能 WASD/手柄走路, 老师正盯着、跟同学打到一半都能进
   取景里走开躲掉, 计时跑表走着 HUD 藏起看不见还照样冲线存
   相册; 白模把镜头整台带到俯视全校, 同镜头漫游一样人站在
   原地挨抓挨打看不见。现在进拍照/进白模与快进同一把尺:
   现场没处理完不许进并明说先干什么, 退出永远放行; 拍照中
   途延迟结算添了麻烦值等现场起事, 当场退回 HUD 处理 (同镜
   头漫游 A599 中途停)。返回 "" 放行。 */
function viewSceneGate(entering,troubleV,raceOn,foeOn){
  if(!entering)return "";
  return skipSceneGate(troubleV,raceOn,foeOn);
}
/* 作息赶上认现场 (A606): A597 给作息完成判定认了身体
   (骑车/躺草坪/架格挡不算赶上), 可现场没认——老师正
   盯着追、跟同学打到一半、计时跑表走着, 人站到作息
   点位上课照样上完涨学力、考试照样考完、食堂饭照样
   吃完、熄灯回寝照样结一整天, 面板小游戏/订正/加餐
   早被 A598 拦在现场外, 自动赶上这条结算路反而没人
   管。现在与快进同一把尺: 现场没处理完不结算也不记
   错过 (同身体闸门), 处理完人还在点位上自动赶上, 拖
   到这一项结束才走错过判定; 手动按/任务条/互动提示
   同步明说先干什么。返回 "" 放行。 */
function taskSceneGate(troubleV,raceOn,foeOn){
  return skipSceneGate(troubleV,raceOn,foeOn);
}
function taskSceneNote(reason){
  if(reason==="trouble")
    return "老师还盯着你呢——先躲开或道歉，才算赶上";
  if(reason==="foe")
    return "正跟同学动手呢——先把眼前的事处理完，才算赶上";
  if(reason==="race")
    return "计时跑的表还走着——先跑完这一圈，才算赶上";
  return "";
}
/* 主线/完成度自动结算认现场 (A607): 作息赶上 A606 认了
   现场, 可主线 checkQuest 每 1.2 秒自己结、完成度里程碑
   每 4 秒自己发钱, 只认暂停/拍照/白模——跟对手赔不是
   圈子 +6 顶满门槛、跟老师道歉班干部涨一截、收章交差
   后 1.2 秒内惹上麻烦值, 章节完成弹窗照样弹出来把世界
   冻住 (showEvent 置 paused), 追捕打架计时跑全被弹窗
   按停, 心情零花钱先入账; 完成度跨档的钱也在现场里
   到账。现在与快进同一把尺: 现场没处理完不结算不发钱,
   也不记已领——步骤条件和完成度都还在, 定时器下一轮
   处理完现场自动补结; 拖到圈子又跌回门槛下, 那就是
   真没达到, 不结。直接调用 (对话选项/小游戏过关) 同样
   先攒着, 不弹提示打扰现场。返回 "" 放行。 */
function questSceneGate(troubleV,raceOn,foeOn){
  return skipSceneGate(troubleV,raceOn,foeOn);
}
/* 自动结算认现场 (A610): 主线/完成度 A607 已经先攒着, 可
   另外几笔不用玩家点、自己到点就结的账还没人管——22:34
   熄灯结算不管老师正追/跟同学打到一半/计时跑表还走着,
   直接结一整天并弹结算面板把现场冻住; 开场事件 700ms 后
   照样弹出来盖住刚惹上的麻烦; 小目标与每日任务链在赔不
   是/道歉当口把生活点、心情、圈子、信任先发了; 成就提示
   和铃声也在打架追捕时插进来。现在同一把尺: 熄灯结算与
   开场事件先等, 小目标/任务链奖励处理完现场补结, 成就
   照常记账解锁、只把提示排队。返回 "" 放行。
   A612 补两笔延迟结算: 投篮出手时没事、球飞这一秒里
   现场起事 (转身跟人动手/被老师盯上), 球到筐口照样
   结心情、记生活活动、弹提示; 计时跑带着麻烦值/跟
   人动手冲线, 「冲线！」面板照样弹出来冻住追捕打架、
   心情先入账。现在 ball/racefinish 同一把尺先攒着,
   处理完现场补结 (冲线那一刻表已停, raceOn 认的是
   又新开的一圈——面板不能冻住新表)。 */
function autoSettleSceneGate(kind,troubleV,raceOn,foeOn){
  if(kind!=="finish"&&kind!=="intro"&&kind!=="goals"&&
     kind!=="daily"&&kind!=="ach"&&kind!=="ball"&&
     kind!=="racefinish")return "";
  return skipSceneGate(troubleV,raceOn,foeOn);
}
/* 延迟结算认看得见 (A633): 成就提示 A632 已与提示条同
   一把尺 (toastHeld), 可投篮/冲线/任务链三笔延迟结算
   还只认现场——现场刚处理完立刻开地图, 700ms 重试在
   地图后照样结: 冲线面板直接叠到地图上, 投篮/任务链
   的铃在面板后/后台响 (chime 还把 suspend 的音频图
   唤醒, 环境声跟着在后台播); 任务链第三件是小游戏
   过关时, 奖励在小游戏面板还开着时就结了。现在与成
   就同一把尺: 菜单攒着进场补结 (不空转计时器), 现
   场没处理完或被暂停/面板/拍照/白模/切后台盖着先等,
   看得见才结账发提示。返回 stash/wait/show。 */
function autoSettleWait(menu,sceneBusy,held){
  if(menu)return "stash";
  if(sceneBusy||held)return "wait";
  return "show";
}
/* 身边人/字幕/躲藏认现场 (A611): 入口 A600 早拦了被盯/打架/
   计时跑时叫同行, 可现场是同行之后才起的——同行同学照样
   贴在旁边陪逛, 对象照样陪走还提醒装作讨论题, 趣闻/地标/
   身体感受字幕照样插进来烧冷却; 更要紧的是麻烦值衰减:
   在人群里跟人动手、绕跑道计时跑, 躲藏快消和 45 秒慢消
   照常走, 等于当众打架跑圈就能把麻烦值消掉。现在同一把
   尺分两档: 同行/陪走/字幕三样现场没处理完先停 (字幕冻
   计时不烧冷却, 处理完接着算); 躲藏/慢消/生物心情缓回只
   认打架与计时跑——麻烦值本身正是要消的东西, 躲着喘口
   气照常消。返回 "" 放行。 */
function ambientSceneGate(kind,troubleV,raceOn,foeOn){
  /* A614 橘猫跟随同档: 同行/对象/字幕都认现场了, 摸熟跟
     50 秒的橘猫还贴脚边跟进打架追捕计时跑 (判定在 01c
     catSceneAction, 这里只管同一把尺) */
  if(kind==="companion"||kind==="partner"||kind==="caption"||
     kind==="cat")
    return skipSceneGate(troubleV,raceOn,foeOn);
  if(kind==="hide"||kind==="decay"||kind==="bio")
    return foeOn?"foe":raceOn?"race":"";
  return "";
}
function skipStatDelta(dm){
  dm=(typeof dm==="number"&&isFinite(dm)&&dm>0)?dm:0;
  return {hunger:dm*.07,fatigue:dm*.034,
    sleep:-dm*.03,mood:-dm*.007};
}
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
  /* A638 按钮上长按回车不连发 click: 二次确认不被一次
     长按点穿, 设置不连切, 地图/暂停不闪 (纯函数在上面) */
  var _aeEnter=document.activeElement;
  if(enterRepeatSwallowed(e.key,e.repeat,_aeEnter&&_aeEnter.tagName)){
    e.preventDefault(); return;
  }
  if(e.key==="Escape"){
    e.preventDefault();
    /* A637 长按 Esc 的 repeat 只吞: 不逐层关面板、不让 06b
       当新按下把暂停菜单闪开闪关, 松手再按才算下一下 */
    if(escPressSwallowed(e.repeat)){e.__escConsumed=true;return}
    resetTransientInput();
    /* A265 标记本次 Esc 已被面板/拍照消费: PC 监听在后面, 不标记
       它看到面板刚关、paused 已复位, 会立刻把暂停菜单再打开,
       地图/轮盘/暂停全都 Esc 关不掉。 */
    e.__escConsumed=__anyOverlayOpen()||
      document.body.classList.contains("photo")||
      (typeof massing!=="undefined"&&massing);
    /* A630 正在打字第一下 Esc 只退出编辑, 不关面板丢现场 */
    var _ae0=document.activeElement;
    if(_ae0&&escBlurFirst(_ae0.tagName,_ae0.type,
        !!(_ae0.closest&&_ae0.closest(".hidden")))){
      e.__escConsumed=true; _ae0.blur(); return;
    }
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
    var _mapOpen=!$("mapOverlay").classList.contains("hidden"),
        _otherOv=false;
    for(var _oi=0;_oi<ovs.length;_oi++)
      if(ovs[_oi].id!=="mapOverlay")_otherOv=true;
    /* A579 Tab 一把尺: 归地图时这里不陷焦点, 06b 那边开关地图 */
    if(ovs.length&&tabKeyAction(_mapOpen,_otherOv,
        document.body.classList.contains("photo"),
        typeof massing!=="undefined"&&massing,mode)==="trap"){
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
  var __km=window.__keyMap||null;
  if(act&&isTypingTarget(act.tagName,!!(act.closest&&act.closest(".hidden")))){
    if(isMovementKey(__k,__km))__keySuppress[__k]=true;   /* 打字时按住的 W 点出输入框不带人走 (A203) */
    return; /* 留言/粘码打字时别走路 */
  }
  if(hasShortcutModifier(e.ctrlKey,e.metaKey,e.altKey)){
    if(isMovementKey(__k,__km))__keySuppress[__k]=true;
    return;
  }
  if(typeof massing!=="undefined"&&massing){
    if(isMovementKey(__k,__km))__keySuppress[__k]=true;   /* 退白模还按着不带人走 (A203) */
    return; /* 白模只转机位, 不隔层操作游戏 */
  }
  /* 移动键只在真游戏中登记 (A203): 菜单/暂停/面板里按下的记抑制,
     关面板后 repeat 不复活; 先登记后开面板的照常接着走。 */
  if(isMovementKey(__k,__km)){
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
  if(e.repeat&&isActionKey(k,__km))return; /* 按住动作键不连发: 地图不闪、视角不狂切、互动不刷屏 */
  if(paused&&isActionKey(k,__km)&&!pausedActionAllowed(k,
      !$("mapOverlay").classList.contains("hidden"),
      !$("pauseOverlay").classList.contains("hidden"),
      document.body.classList.contains("photo"),__km))return;
  if(isActionKey(k,__km)&&!photoActionAllowed(k,
      document.body.classList.contains("photo")))return;   /* 拍照不盲互动/开地图/快进 (A206) */
  if(k===(window.__keyMap?window.__keyMap.interact:"e"))interact();
  if(k==="v")toggleView();
  if(k===(window.__keyMap?window.__keyMap.map:"m"))toggleMap();
  if(k==="p")togglePhoto();
  if(k==="n")skipToNext();
  if(k==="h"&&mode==="gao"){setStatsOff(!$("statsWrap").classList.contains("off"));
    if(window.__uiPrefsChanged)window.__uiPrefsChanged()}
});
addEventListener("keyup",function(e){
  var __k=(e.key||"").toLowerCase();
  keys[__k]=false; delete __keySuppress[__k];   /* 真抬起解除抑制 (A203) */
  if(e.key===" ")jumpRelease()});
function startJump(){
  pose=null; __glide=false;   /* A578 真起跳不带缓降, 跳跃弧线照常 */
  __clearBodyStance();   /* A593 起跳先放下望远镜/站直/松格挡, 不举镜蹲着飞 */
  /* A585 躺着/坐着/俯卧撑起跳先收姿势, 不躺着窜上天 */
  if(typeof __actAnim!=="undefined"&&__actAnim&&
     typeof actMoveCancels==="function"&&actMoveCancels(__actAnim.id)&&
     window.__endActPose)window.__endActPose(__actAnim.id);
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
/* A593 举镜身体判定一处取数 (binoRaiseOk 纯函数在上面输入
   纯逻辑块): B 键/触屏/非 PC 右键/手柄/看门狗全走这里,
   不再各入口各判各的。__ride/__actAnim 在 06b 才声明,
   typeof 守卫让本文件先加载时调用也不炸。 */
function __binoBodyOk(){
  return binoRaiseOk(
    typeof camMode!=="undefined"?camMode:0,!!window.__blocking,
    typeof __ride!=="undefined"&&!!__ride.bike,
    typeof flying!=="undefined"&&!!flying,
    typeof pose!=="undefined"&&!!pose,
    typeof airborne!=="undefined"&&!!airborne,
    typeof __actAnim!=="undefined"&&__actAnim?__actAnim.id:null)}
function __lowerBino(){
  observing=false; __binoPointerId=null; __binoStandby={};
  __binoAt=0; __binoPos=null;
  var b=$("btnBino"); if(b)b.classList.remove("on")}
/* A593 身体被别的事占走时收掉长驻姿势: 起跳/坐家具/上车/
   开飞行旧版只清 pose, 举镜/蹲/格挡标志原样带过去——骑车
   还变焦、坐着还免反击、飞着还蹲着, 落地/下车/站起来又
   突然恢复。现在一处收干净, 平滑收招照旧。 */
function __clearBodyStance(){
  __lowerBino();
  if(window.__crouchOn&&typeof toggleCrouch==="function")
    toggleCrouch(false);
  if(window.__blocking){window.__blocking=false;
    if(window.__endActPose)window.__endActPose("block")}}
/* A596 跳场景认身体: 传送/地图直达房间楼顶走廊/验收机位/
   导航网格/读档/暂停离开室内/开飞行无人机, 旧版只清 pose
   和车, 轮盘地面姿势 (躺草坪/俯卧撑/压腿/坐下/靠墙, 暂停
   时冻结不走表) 原样带到新地点接着演——躺着进教室、俯卧
   撑上楼顶、坐家具开飞行悬在半空; 抽烟看手机掰手腕的延
   迟结算也跟着传送到新地点才结。跳场景一律站直了到: 长
   驻姿势 + 动作姿势 + 伞 + 没结的延迟动作一处收干净
   (__clearActPose 在 06b, 同回菜单/进游戏那套)。推门走进
   走出/走楼梯/回走廊是连续移动, 不走这里——蹲着进门照
   旧, 抽烟后走进教室该结的麻烦账也照结。 */
function __clearBodyForScene(){
  __clearBodyStance();
  if(window.__clearActPose)window.__clearActPose()}
/* A595 互动身体判定一处取数 (interactBodyGate 纯函数在
   上面输入纯逻辑块): 互动键/提示条/情境键面/上滑上车
   全走这里, 不再各入口各判各的。__ride/__actAnim/pose/
   flying 在后面文件才声明, typeof 守卫同 __binoBodyOk。 */
function __interactGateNow(kind){
  return interactBodyGate(kind||"",
    typeof pose!=="undefined"?pose:null,
    typeof airborne!=="undefined"&&!!airborne,
    typeof flying!=="undefined"&&!!flying,
    typeof __actAnim!=="undefined"&&__actAnim?__actAnim.id:null,
    !!window.__blocking,!!observing,
    typeof __ride!=="undefined"&&!!__ride.bike)}
/* A597 作息身体判定一处取数 (taskBodyGate 纯函数在上面输入
   纯逻辑块): tryTask 完成判定与任务条引导全走这里。家具
   pose (坐课桌/趴桌/躺床) 不取——那正是赶上的样子。 */
function __taskGateNow(){
  return taskBodyGate(
    typeof __actAnim!=="undefined"&&__actAnim?__actAnim.id:null,
    typeof airborne!=="undefined"&&!!airborne,
    typeof flying!=="undefined"&&!!flying,
    typeof __ride!=="undefined"&&!!__ride.bike,
    !!window.__blocking,!!observing)}
/* A606 作息现场判定一处取数 (taskSceneGate 纯函数在上面
   输入纯逻辑块): tryTask 完成判定/任务条引导/互动提示
   全走这里, 取数口径与 __sceneGateNow 逐项一致。 */
function __taskSceneGateNow(){
  return taskSceneGate(
    typeof __trouble!=="undefined"?__trouble.v:0,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")))}
/* A607 主线/完成度现场判定一处取数 (questSceneGate 纯函数
   在上面输入纯逻辑块): checkQuest 与完成度里程碑全走
   这里, 取数口径与 __sceneGateNow 逐项一致。 */
function __questSceneGateNow(){
  return questSceneGate(
    typeof __trouble!=="undefined"?__trouble.v:0,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")))}
/* A598 面板结算判定一处取数 (panelSettleGate 纯函数在上面
   输入纯逻辑块): 小游戏入口/订正错题/食堂加餐全走这里,
   打架认 foeBar 是否亮着 (同 A597 快进), 其余状态 typeof
   守卫同 __interactGateNow。 */
function __panelSettleGateNow(){
  return panelSettleGate(
    typeof __trouble!=="undefined"?__trouble.v:0,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")),
    typeof __ride!=="undefined"&&!!__ride.bike,
    typeof flying!=="undefined"&&!!flying,
    typeof airborne!=="undefined"&&!!airborne,
    typeof pose!=="undefined"?pose:null,
    typeof __actAnim!=="undefined"&&__actAnim?__actAnim.id:null,
    !!window.__blocking,!!observing)}
/* A599 现场判定一处取数 (skipSceneGate 纯函数在上面输入纯
   逻辑块): 赏景/验收机位/导航网格/镜头漫游四个逃逸口全
   走这里, 取数口径与快进/面板结算逐项一致。 */
function __sceneGateNow(){
  return skipSceneGate(
    typeof __trouble!=="undefined"?__trouble.v:0,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")))}
/* A605 进拍照/进白模判定一处取数 (viewSceneGate 纯函数在
   上面输入纯逻辑块): 取数口径与 __sceneGateNow 逐项一致,
   退出拍照/退出白模永远放行。 */
function __viewSceneGateNow(entering){
  return viewSceneGate(entering,
    typeof __trouble!=="undefined"?__trouble.v:0,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")))}
/* A602 日常互动结算判定一处取数 (actSettleGate 纯函数在
   上面输入纯逻辑块): 互动键/提示条/校园生活活动全走
   这里, 取数口径与 __sceneGateNow 逐项一致。 */
function __actSettleGateNow(kind){
  return actSettleGate(
    typeof __trouble!=="undefined"?__trouble.v:0,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")),
    kind)}
/* A603 轮盘结算/夸一句判定一处取数 (纯函数在上面输入纯
   逻辑块): 取数口径与 __sceneGateNow 逐项一致。 */
function __wheelSettleGateNow(id){
  return wheelSettleSceneGate(id,
    typeof __trouble!=="undefined"?__trouble.v:0,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")))}
function __socialSceneGateNow(good){
  return socialSceneGate(good,
    typeof __trouble!=="undefined"?__trouble.v:0,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")))}
/* A610 自动结算判定一处取数 (autoSettleSceneGate 纯函数在
   上面输入纯逻辑块): 熄灯结算/开场事件/小目标/任务链/
   成就提示全走这里, 取数口径与 __sceneGateNow 逐项一致。 */
function __autoSettleGateNow(kind){
  return autoSettleSceneGate(kind,
    typeof __trouble!=="undefined"?__trouble.v:0,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")))}
/* A633 延迟结算被盖着判定一处取数: 与提示条/成就同一
   把尺 (__toastHeldNow, 暂停/面板/拍照/白模/切后台),
   投篮/冲线/任务链的重试与初结全走这里。 */
function __autoSettleHeldNow(){
  return typeof __toastHeldNow==="function"&&!!__toastHeldNow()}
function __autoSettleWaitNow(kind){
  return autoSettleWait(
    typeof mode!=="undefined"&&mode==="menu",
    !!__autoSettleGateNow(kind),__autoSettleHeldNow())}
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
  if(typeof __atkPos!=="undefined"&&__atkPos&&
     touchAliveNear(__liveTouches,__atkPos.x,__atkPos.y,36,minCount))
    __atkAt=_now;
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
var __atkPointerId=null, __atkAt=0, __atkT0=0, __atkStart=null;
/* 按钮主指位置 (A183): 活手指名单刷新活动时刻要认位置, 同摇杆
   lastPos/转视角 drag.x。备指登记也改 {t,x,y}, 接替资格查名单。 */
var __jumpPos=null, __actPos=null, __runPos=null, __binoPos=null, __atkPos=null;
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
  __atkPointerId=null; __atkAt=0; __atkT0=0; __atkPos=null; __atkStart=null;
  window.__latchedActs=[];   /* A550 没消费的攻击锁存不带过失焦/面板 */
  if(window.__blocking){window.__blocking=false;
    if(window.__endActPose)window.__endActPose("block");}
  __liveTouches=null;   /* 名单是收尾前的旧账 (A183): 回来手指真还在, 下一记 touch 事件重建, 不拿旧名单判活 */
  if(__runPointerId!==null)
    __runClickSuppressUntil=performance.now()+600;
  __runPointerId=null; __runAt=0;
  joyVec.x=joyVec.y=0;
  if(__resetJoystick)__resetJoystick(!!soft);
  if(window.__resetThrottle)window.__resetThrottle();   /* 油门滑条同收尾 (A636) */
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
var __lockToastOn=false, __lockToastFrozen=false,
  __lockToastRemain=5200, __lockToastTotal=5200, __lockToastShownAt=0;
function __lockToastArm(ms){
  clearTimeout(__lockToastTimer);
  __lockToastShownAt=performance.now();
  __lockToastTimer=setTimeout(__lockToastExpire,ms);
}
function __lockToastFreeze(){
  if(!__lockToastOn||__lockToastFrozen)return;
  __lockToastFrozen=true; clearTimeout(__lockToastTimer);
  __lockToastTimer=null;
  __lockToastRemain=lockToastRemainAfterFreeze(__lockToastRemain,
    performance.now()-__lockToastShownAt,__lockToastTotal);
}
function __lockToastExpire(){
  /* 计时器抢先到期、这会儿正被面板盖着/在后台 (A628):
     不过期, 转冻结等看得见再接着播 (同提示条 A627)。 */
  if(__lockToastOn&&__toastHeldNow()){__lockToastFreeze();return}
  hideLockToast();
}
/* 面板/拍照/白模/切后台期间冻结锁鼠提示, 回来接着播 (A628),
   与 __toastPump 同一节奏: 看门狗 + visibilitychange 调用。 */
function __lockToastPump(){
  if(!__lockToastOn)return;
  if(__toastHeldNow())__lockToastFreeze();
  else if(__lockToastFrozen){
    __lockToastFrozen=false; __lockToastArm(__lockToastRemain);
  }
}
function showLockToast(html,ms){
  var el=$("lockToast"); if(!el||!matchMedia("(pointer:fine)").matches)return;
  el.innerHTML=html; el.classList.add("on");
  __lockToastOn=true; __lockToastFrozen=false;
  __lockToastTotal=__lockToastRemain=ms||4000;
  __lockToastArm(__lockToastRemain);
  __lockToastPump();   /* 刚出来就被盖着: 立刻冻结, 不在面板后过期 */
}
function hideLockToast(){ var el=$("lockToast");
  if(__lockToastTimer){clearTimeout(__lockToastTimer);__lockToastTimer=null}
  __lockToastOn=false; __lockToastFrozen=false;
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
    /* A554 PC 右键是格挡 (06b 入口), 这里不再抢先举望远镜:
       旧版两个 pointerdown 都响, observing 先置 true 再被格挡
       清掉, B 键状态跟着串。非 PC 鼠标右键仍是举镜看风景。 */
    if(window.__isPC)return;
    if(mode!=="menu"&&!paused&&__binoBodyOk()&&   /* A593 骑车/飞行/坐着/躺着不举镜 */
       !document.body.classList.contains("photo")){ observing=true; lockMouse(); }
    return;
  }
  /* cancel 宽限内摇杆那侧落指先续摇杆 (A175/A690): 系统刚抢走摇杆触摸,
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
  if(typeof camManualAt!=="undefined")camManualAt=window.__cdNow?window.__cdNow():0;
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
  __toastPump();   /* A627 切走当场冻结提示、回来接着播, 不等看门狗被后台节流 */
  __lockToastPump();   /* A628 锁鼠提示同理 */
  if(!document.hidden){
    /* A635 二次确认武装过期标签当场刷回 (存档/相册/放弃小游戏
       各自登记刷新口, 没登记的跳过) */
    ["__saveArmRefresh","__albumArmRefresh","__miniQuitArmRefresh"]
      .forEach(function(k){
        if(typeof window[k]==="function"){
          try{window[k]()}catch(e){}}});
  }
  try{
    if(document.hidden){
      __audioWasRunning=!!(AC&&AC.state==="running");
      if(__audioWasRunning)AC.suspend();
    }else{
      if(typeof last!=="undefined")last=performance.now();
      if(typeof __qLast!=="undefined")__qLast=0;
      if(__audioWasRunning&&AC&&AC.state!=="running")AC.resume();
      __audioWasRunning=false;
      /* A633 后台开始下的雨没建雨声 (setRainAudio 后台
         不唤醒音频图), 回前台补上, 不等下一次点屏幕 */
      if(typeof weather!=="undefined"&&weather==="rain"&&
         typeof setRainAudio==="function")setRainAudio(true);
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
      "<b>点画面</b>锁定鼠标 · <b>左键</b>攻击 · <b>右键</b>格挡 · <b>B</b> 望远镜";
    if(hint.__tx!==tx){hint.__tx=tx;hint.innerHTML=tx}
  }
  /* A593 身体被占走也放下: 举镜时上车/坐下/躺下/开飞行/
     格挡, 旧版看门狗只认菜单暂停视角拍照, 镜子一直举着
     跟进新状态。__binoBodyOk 一把尺兜底 (起跳/上车/坐下/
     开飞行另有当场收口, 这里防漏网路径)。 */
  if(observing&&(!inGame||paused||camMode!==0||
     document.body.classList.contains("photo")||!__binoBodyOk()))
    __lowerBino();
  var bb=$("btnBino"); if(bb)bb.style.display=(inGame&&camMode===0)?"":"none";   /* 望远只给第三人称 */
  if(typeof binoFxUpdate==="function")binoFxUpdate();   /* 面板弹出/暂停时遮罩立刻收掉, 不糊在选项上 */
  __toastPump();   /* 面板关掉后播排队的提示、恢复被盖住冻结的那条 (A194/A195) */
  __lockToastPump();   /* A628 锁鼠提示被盖住冻结、关面板接着播 */
  if(window.__thrWatchdog)window.__thrWatchdog();   /* A636 油门被面板盖住松手不粘住 */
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
  if(typeof camManualAt!=="undefined")camManualAt=window.__cdNow?window.__cdNow():0;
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
  /* A715 滚轮落在横屏状态面板里归面板滚, 不顺带缩放镜头
     (旧版面板本体不吃指针, 滚轮穿过去只缩放; 落在面板
     按钮上则面板滚与镜头缩放一起动)。 */
  if(statsPanelScrollAllowed(
       e.target&&e.target.closest&&e.target.closest("#stats"),
       document.body.classList.contains("land"),
       document.body.classList.contains("fakeLand")))return;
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
  var cachedMax=0,cachedScale=1;   /* A695 圈的 hudScale, 量行程时一并缓存 */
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
    var p=joyKnobLocal(x,y,cachedScale);   /* A695 屏幕像素换本地像素 */
    var tx="translate("+(Math.round(p.x*2)/2)+"px,"+(Math.round(p.y*2)/2)+"px)";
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
    /* A695 缩放=视觉圈径/布局圈径 (圈是正方形, 转屏换轴
       也不变); 藏着量不到 (rect 0) 保持旧值不写坏数 */
    var _d=fakeLand?r.height:r.width,_o=joy.offsetWidth;
    if(_d>0&&_o>0)cachedScale=_d/_o;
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
  /* 摇杆那侧下半整片都是摇杆 (A166, A690 左手模式镜像到右下):
     落偏不用抬手重瞄; 游戏外/面板/白模/拍照时不抢, 那时这片
     该归转视角或面板。 */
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
  /* 宽限续接入口 (A175): 画布落指先问这里, 摇杆那侧 62% 内就
     按浮动摇杆续上 (方向反推不回中), 按钮那侧不抢转视角;
     A690 左手模式摇杆在右边, 续接区跟着镜像。 */
  __joyTryResume=function(e){
    if(active!==null||!graceTimer)return false;
    if(performance.now()>graceUntil)return false;
    if(typeof mode!=="undefined"&&(mode==="menu"||paused))return false;
    if(typeof massing!=="undefined"&&massing)return false;
    if(document.body.classList.contains("photo"))return false;
    var g=joyGamePoint(e.clientX,e.clientY,fakeLand,innerWidth);
    if(!joyGraceResumeAt(g.x,VW(),
        document.body.classList.contains("lefthand")))return false;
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
   不在 #hud 里, 列表滚动不受影响。横屏状态面板住在 #hud 里
   却要真滚动 (A715), 单独放行, overscroll contain 兜边界。 */
document.addEventListener("touchmove",function(e){
  if(typeof mode==="undefined"||
     (mode==="menu"&&!(typeof massing!=="undefined"&&massing)))return;   /* A182 白模同上 */
  var t=e.target;
  if(statsPanelScrollAllowed(
       t&&t.closest&&t.closest("#stats"),
       document.body.classList.contains("land"),
       document.body.classList.contains("fakeLand")))return;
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
function toggleRun(){runToggle=!runToggle;syncRunToggle();
  /* 加速键认连点 (A655): A649 上车时给加速键记了账, 它自己
     按下之后没人管——骑车时以为没点上连点两下, 第一下加速
     开了 (键面亮金、极速抬一档), 第二下又关回去, 车速上不
     去还以为断触。真切了就给它记账, 300ms 内指针连点不算
     数, 同一把尺; 看清键面再点照常开关, 键盘回车 detail=0
     照常不拦。布局拖动时不记账: 那一下是抓按钮摆位置, 记了
     会把双击回原位的第二下挡掉。 */
  if(window.__ctxRestamp&&
     !document.body.classList.contains("layoutdrag"))
    window.__ctxRestamp(["btnRun"])}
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
    if(mode!=="menu"&&!paused&&__binoBodyOk()&&   /* A593 与 B 键/手柄同一把尺 */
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
    if(h)h.textContent="＋/－调倍率 · 松开「望远」放下";   /* A692 左手模式变焦在左边, 不写死右侧 */ }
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
  /* 中央守卫 (A588): 菜单/暂停/面板/拍照/白模后不隔层互动,
     手柄 Y 旧版在白模里照样收章说话开门 (同 fightAct A586) */
  if(interactBlocked(mode,paused,__anyOverlayOpen(),
      document.body.classList.contains("photo"),
      typeof massing!=="undefined"&&massing))return;
  var a=currentAct();
  /* A595 身体占着不互动 (interactBodyGate 一把尺): 躺草坪/
     架格挡/举望远镜/半空时旧版照样说话收章推门翻围栏
     上车, 作息点也照样赶上。被拦明说原因——但只在跟前
     真有互动目标、或作息点就在跟前时说, 空地上躺着按
     E 不刷屏。坐着/蹲着/骑车刹车下车/跳起够章照旧。 */
  var _iGate=__interactGateNow(a&&a.medal?"medal":"");
  if(_iGate){
    var _nearTask=false;
    if(!a&&mode==="gao"&&!dayOver&&taskIdx<schedule.length&&
       typeof effPos==="function"){
      var _s=schedule[taskIdx],_ep=effPos();
      _nearTask=Math.hypot(_ep.x-_s.x,_ep.z-_s.z)<=8.5||
        !!(_s.alt&&Math.hypot(_ep.x-_s.alt.x,_ep.z-_s.alt.z)<=8.5);
    }
    if((a||_nearTask)&&typeof landmarkCaption==="function")
      landmarkCaption("",interactGateNote(_iGate));
    return;
  }
  /* A602 结算类互动认现场: 点餐/躺床/请假条/生活活动/
     纪念章这类结账的事, 麻烦值/打架/计时跑没处理完不
     办; 楼顶传送下楼同 A601 一把尺。被拦明说先干什么,
     推门上车翻围栏不打标照常走 a.fn。 */
  var _sGate=(a&&typeof __actSettleGateNow==="function")?
    __actSettleGateNow(a.kind):"";
  if(_sGate){
    if(typeof landmarkCaption==="function")
      landmarkCaption("",actSettleNote(_sGate,a.kind));
    return;
  }
  if(a&&a.medal){
    var m=a.medal;
    if(m.got)return;   /* A551 同一帧连点不重复结算心情/小目标 */
    m.got=true; m.g.visible=false; chime([784,988,1319]);
    $("medalN").textContent=medalCount()+"/14";
    if(medalCount()===14)toast("十四枚纪念章，集齐了","从东校门到西看台，从特快办公室到零食小山——这个校园你又走完了一遍。",true);
    else toast("纪念章 · "+m.def.n,m.def.t+"（"+medalCount()+"/14）",true);
    stats.mood=Math.min(100,stats.mood+4); recordLifeMedal(); renderStats(); checkAch(); return;
  }
  if(a&&a.fn){a.fn();
    /* A650 这一下把互动键翻成反义 (骑车↔下车/刹车→下车),
       当场给互动/跳键记账, 连点第二下不许替人反着办 */
    if(window.__ctxRestamp&&typeof rideFlipStamp==="function"&&
       rideFlipStamp(a.label,
         typeof __ride!=="undefined"&&!!__ride.bike,
         typeof __ride!=="undefined"?__ride.speed:0))
      window.__ctxRestamp(["btnAct","btnJump"]);
    return}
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
  /* A597 赶上认身体: 骑车/躺草坪/架格挡/举镜/半空在点位上
     不结算, 站稳下车了自动赶上; 手动按的明说原因, 自动判定
     每帧跑不刷屏。拖到这一项结束还没站稳, 照常走错过判定。 */
  var _tGate=typeof __taskGateNow==="function"?__taskGateNow():"";
  if(_tGate){
    if(manual)toast(s.n+" · 还差一步",taskGateNote(_tGate)+"。");
    return;
  }
  /* A606 赶上认现场: 麻烦值/打架/计时跑没处理完, 站到
     点位上也不结算 (上课考试吃饭熄灯结账同 A598 一把
     尺); 不记错过, 处理完还在点位上自动赶上 */
  var _tsGate=typeof __taskSceneGateNow==="function"?
    __taskSceneGateNow():"";
  if(_tsGate){
    if(manual)toast(s.n+" · 还差一步",taskSceneNote(_tsGate)+"。");
    return;
  }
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
  /* 作息 fx 走 applyFx 同一本账 (A549): 大课间/午饭/晚饭的
     social 旧版直写 stats.social——人缘是五圈平均派生值
     (A267/A548), 下一次圈子变化 syncSocial 就覆盖回来,
     这三处「一起吃饭活动」的圈子好感从来没真记上。 */
  applyFx(s.fx);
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
  toast(s.n+(s.subj?" · "+s.subj:"")+" · 完成",s.say+
    (firstGain&&s.fx.social?" 圈子好感 +"+s.fx.social+"。":"")+wrongNote); stateWarn();
  renderStats();
  if(s.exam)onExamDone(s,firstGain);
  if(taskIdx>=schedule.length){finishDay();return}
  if(s.exam){/* 考试事件已弹, 不再叠迟到/跑操 */}
  /* 跑操/迟到的附带账同样只结一次 (A561): 旧版重过同一天
     大课间选项的心情疲劳、迟到罚站的心情每遍照叠, 与作息
     数值锁 (A231) 对不上。迟到次数照常按这一遍记 (日记与
     单日评分以最新一遍为准), 只是不再重复弹罚站结算。 */
  else if(wasBreak&&firstGain){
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
    if(firstGain)showEvent("迟到了","推门的时候全班都抬起头。老师看了眼挂钟：「"+fmt(timeMin)+"。走廊里站五分钟，清醒清醒。」",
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
  if(dayOver)return;
  /* A610 熄灯结算认现场: 22:34 到点时老师正追/跟同学打到
     一半/计时跑表还走着, 旧版直接结一整天、900ms 后结算
     面板弹出来把现场冻住。现在先不结, tick 每一步都会再问,
     处理完现场还在这一天就自动补结; 作息节点该错过照常错
     过, 不因为等结算把课也补上。 */
  if(typeof __autoSettleGateNow==="function"&&
     __autoSettleGateNow("finish"))return;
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
      var _held=eventHeld(document.body.classList.contains("photo"),
          typeof massing!=="undefined"&&massing)||
        (typeof __eventQueue!=="undefined"&&__eventQueue.length>0);
      var act=endOverlayAction(mode,__anyOverlayOpen(),_endTries,
        _held,document.hidden);
      if(act==="drop")return;
      /* A633 等待次数只认面板叠着那一档: 旧版拍照/白模/
         切后台等的时候也烧次数, 退出来面板还开着就直接
         硬叠上去; 现在被盖着/在后台等多久都不烧。 */
      if(act==="wait"){
        if(!_held&&!document.hidden)_endTries++;
        _showEnd();return}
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
var camManualAt=-9000, sprintAmt=0, camYS=null, landDip=0, wasAirborne=false, velS={x:0,z:0};  /* 第三人称专用: 手动转镜时刻 (世界时钟毫秒, A628)/冲刺量/镜头高度平滑/落地缓冲/速度预判 */
var binoAmt=0;   /* 举望远镜的平滑量 0..1, 只给第三人称 */
var binoFov=25;  /* 望远镜视场角, 滚轮调倍率 */
var __binoEl=null,__binoZoomEl=null,__binoLast=-1,__binoZoomOn=null,
  __binoPreviewOn=null;
/* 布局拖动认望远变焦预览 (A693): A692 把变焦键并入布局名单,
   可它举镜才露面, 而开着布局拖动时「望远」键的落指先被拖动
   在捕获层截走、根本举不起镜——变焦键永远露不了面, 名单里
   有它也摆不了 (除非一根手指按住望远不放、另一根手穿过暂停
   菜单开拖动再拖)。飞行/油门的状态能穿过暂停菜单, 望远要
   一直按住, 是唯一够不着的。现在开布局拖动就把变焦键单独
   露出来摆 (不带镜筒遮罩与字幕, 见 style.css layoutPreview),
   锁定/暂停/换视角/回菜单就收起; 真举镜时预览让位、遮罩照旧。
   只给触屏: 电脑调倍率走滚轮, 变焦键本来就不露面。 */
/*__binoLayoutPureStart*/
function binoLayoutPreview(on,touch,layoutDrag,observingNow){
  return !!(on&&touch&&layoutDrag&&!observingNow)}
/*__binoLayoutPureEnd*/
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
  /* A693 开布局拖动变焦键预览露面 (见上), 值变了才切 class */
  var preview=binoLayoutPreview(on,
    document.body.classList.contains("touch"),
    document.body.classList.contains("layoutdrag"),observing);
  if(preview!==__binoPreviewOn){__binoPreviewOn=preview;
    __binoEl.classList.toggle("layoutPreview",preview)}
  var zon=!!(on&&(observing||preview));
  if(zon!==__binoZoomOn){__binoZoomOn=zon;
    if(__binoZoomEl)__binoZoomEl.classList.toggle("on",zon);
    /* A692 变焦键举镜才露面、量得到: 偏移跑出画面的
       露面当场拉回 (同 A688 flying 露面触发), 藏着时
       拉回扫描量不到它跳过。A693 预览露面同走这一扫:
       开拖动那一下还在暂停里量不到, 关暂停预览一露面
       就拉回, 不等真举镜 */
    if(zon&&window.__pullLayoutButtons)
      window.__pullLayoutButtons(true)}
}
/*__binoFxEnd*/
var moveVel={x:0,z:0}, actSpdS=0, turnLeanS=0, accelLeanS=0, lastPX=null, lastPZ=null;
/* 传送/进出楼/进场落地动量清理 (A207/A208): 以前只有 enterRoom/
   goRoof 清 velY, 地图传送、验收机位、出楼、回菜单再进游戏都
   不清——半空开地图传送到地面, 落地先砸一下镜头下沉; 冲刺中
   传送/重进, 人物带着旧速度在新地点滑一截。统一一处清:
   竖直速度、腾空标记、水平动量、实测速度、落地缓冲全归零。 */
var __glide=false;   /* A578 高空关飞行缓降: 下落速度封顶, 落地/换场景/起跳清掉 */
/*__landingPureStart*/
/* 下落/起跳认这一跳 (A621): __fallFromY 记的是这一跳的最高点,
   缓降不是摔——beginSoftLand 把它清成 null, 可 tick 每帧见
   airborne 又把当前高度记回去, 34 米缓降落地照样扭脚扣心情,
   与「缓降不会扭脚」的提示对不上。现在缓降全程不记下落高度,
   落地判定也认缓降; 真摔超过 4.2 米扭脚、超过 7.5 米老师
   惊呼, 与旧尺逐值一致。 */
function fallTrackStep(fallFromY,y,airborneNow,gliding){
  if(!airborneNow||gliding)return null;
  return Math.max(fallFromY||0,y||0);
}
function fallInjuryKind(fallFromY,groundYNow,gliding){
  if(gliding||fallFromY==null)return "";
  var drop=fallFromY-(groundYNow||0);
  return drop>7.5?"severe":drop>4.2?"limp":"";
}
/* 被打断的那一跳整套作废: 蓄力/落地缓冲/滞空/土狼时间/预输入/
   按住/收力全清, 抽签袋与上一套记录是动作轮换账, 不在这里动。 */
function jumpResetFields(){
  return {pre:0,land:0,airT:0,coyote:0,buffer:0,held:false,cut:false};
}
/*__landingPureEnd*/
function clearLandingMotion(){
  velY=0; airborne=false; wasAirborne=false; __glide=false;
  moveVel.x=0; moveVel.z=0; actSpdS=0; turnLeanS=0; accelLeanS=0;
  velS.x=0; velS.z=0; landDip=0; sprintAmt=0;
  /* A621 这一跳被传送/读档/上车/坐下/开飞行打断, 下落高度与
     起跳蓄力不许留给下一跳: 旧版只清速度与腾空标记, 从楼顶
     传送走再原地小跳, 落地按楼顶高度扭脚扣心情; 蓄力到一半
     换场景, 新地点人自己窜起来。 */
  window.__fallFromY=null;
  if(typeof jumpAnim!=="undefined"&&jumpAnim)
    Object.assign(jumpAnim,jumpResetFields());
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
    camMode===3?"拉高俯瞰，认路和看全校布局用。":"越肩跟随：起步有加速、松手滑步停，跑久了镜头慢慢回到身后。点画面锁鼠标，左键攻击、右键格挡、B 举望远镜看风景，举镜时滚轮调倍率。",false,"view");   /* 连按 V 只留最新一条 (A187) */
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
/*__miniClosePureStart*/
/* 小游戏关面板不结算 (A574): 抢饭/骑车竞速是 5-6 秒超时结算,
   旧版只有点「回校园」才清 miniBody, Esc 关面板时半局还留在
   DOM 里, 人都回校园走动了超时照样发心情/过关; 放弃的确认
   武装也不解除, 重开面板点一次「放弃」直接算逃课。现在关
   面板一律清半局+解除武装+说明回默认, 超时结算再认一遍
   「元素还在、面板还开着、上面没叠必须做决定的面板」;
   武装记时刻不记布尔, 上一轮的 3 秒定时器不许提前解除
   下一轮的确认。 */
function miniTimerSettleOk(inBody,miniOpen,blockingOpen){
  return !!inBody&&!!miniOpen&&!blockingOpen}
function miniQuitArmValid(armedAt,now){
  /* A639 双击不算确认: 武装后 400ms 内的第二下多半是同一次
     双击/连点, 人还没看清「真放弃？」, 不许点穿 (同存档槽/
     删图/送走同学一把尺, 见 armConfirmPlan) */
  return armedAt>0&&now-armedAt>=400&&now-armedAt<3000}
/* 小游戏计时认看得见 (A634): 六个计时小游戏旧版全走
   performance.now()/裸 setTimeout——抢饭 5 秒/骑车 6 秒
   切去微信回来直接判慢 (超时还在后台结算清面板), 起跑
   反应在后台喊「跑」, 回来点一下报几万毫秒, 音乐节奏/
   投篮/化学时机的标记在后台照样摆, 必须做决定的面板
   盖上来时超时被 miniTimerSettleOk 吞掉、之后不限时
   点满也算赢。现在一把小游戏时钟 miniNow: 切后台或被
   盖住的时间整段扣除、时钟冻住, 回来接着算; 截止改
   轮询认这把时钟, 看不见不结算也不吞截止。 */
function miniClockHeld(hidden,blockingOpen){
  return !!hidden||!!blockingOpen}
function miniClockNow(realNow,heldTotal,heldSince){
  var held=heldTotal||0;
  if(heldSince!==null&&heldSince!==undefined)
    held+=Math.max(0,realNow-heldSince);
  return realNow-held}
function miniDeadlineDue(start,limit,clockNow){
  return clockNow-start>=limit}
/*__miniClosePureEnd*/
function __miniBlockingOpen(){
  return !$("eventOverlay").classList.contains("hidden")||
    !$("snackOverlay").classList.contains("hidden")||
    !$("endOverlay").classList.contains("hidden")}
var __miniHeldTotal=0,__miniHeldSince=null;
function __miniClockSync(){
  var held=miniClockHeld(document.hidden,__miniBlockingOpen());
  var now=performance.now();
  if(held&&__miniHeldSince===null)__miniHeldSince=now;
  else if(!held&&__miniHeldSince!==null){
    __miniHeldTotal+=now-__miniHeldSince;__miniHeldSince=null;}
}
function miniNow(){
  __miniClockSync();
  return miniClockNow(performance.now(),__miniHeldTotal,
    __miniHeldSince);
}
function __miniHeldNow(){
  __miniClockSync();return __miniHeldSince!==null}
document.addEventListener("visibilitychange",__miniClockSync);
/* 截止轮询 (A634): 元素没了 (关面板/换游戏) 自己停;
   到点但看不见 (切后台/被盖住) 先等不吞, 时钟冻着
   剩余时长原样保留, 回来看得见了再走完。 */
function __miniDeadline(el,limit,canFire,fn){
  var start=miniNow();
  var iv=setInterval(function(){
    if(!document.body.contains(el)){clearInterval(iv);return}
    if(!miniDeadlineDue(start,limit,miniNow()))return;
    if(canFire&&!canFire())return;
    clearInterval(iv);fn();
  },50);
  return {start:start,cancel:function(){clearInterval(iv)}};
}
function closeOverlays(){
  ["mapOverlay","pauseOverlay","lifeOverlay","wheelOverlay","miniOverlay"].forEach(function(id){$(id).classList.add("hidden")}); /* A514 选完动作轮盘要关 */
  if(window.__wheelSlideCleanup)window.__wheelSlideCleanup();
  /* A574 小游戏半局跟着面板一起关: 计时器见元素没了自己停,
     超时结算不隔层发奖, 放弃确认不带到下次打开 */
  var _mb=$("miniBody"); if(_mb&&_mb.innerHTML)_mb.innerHTML="";
  var _mq=$("btnMiniQuit");
  if(_mq){_mq.dataset.armAt="";_mq.textContent="放弃这节课"}
  var _mn=$("miniNote");
  if(_mn)_mn.textContent="选一科开玩，过关加学力和心情。课间五子棋、掰手腕在动作轮盘里。";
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
    ["charOverlay","btnCharBack"]];   /* A568 dirOverlay 死面板已删 */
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
  /* A588 菜单/白模/拍照里不叠暂停面板: 手柄 Start 拍照时
     旧版把暂停叠到取景上, HUD 还藏着关不干净; 白模同理 */
  if(mode==="menu"||document.body.classList.contains("photo")||
     (typeof massing!=="undefined"&&massing))return;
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
  if(window.__uiPrefsChanged)window.__uiPrefsChanged();   /* A570 关了名牌下次打开也记得 */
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
$("btnSnow").onclick=function(){
  /* A603 漫游开雪夜会把钟拨到 20:25: 现场没处理完不许拨
     (关雪不拨钟、高三开雪不动钟表, 照常) */
  if(!snow&&typeof weatherClockJump==="function"&&
     weatherClockJump(mode,"snow")){
    var _sgSnow=__sceneGateNow();
    if(_sgSnow){toast("雪夜",sceneGateNote(_sgSnow,"拨钟换天气"));return}
  }
  setSnow(!snow)};
$("btnCamTour").onclick=function(){
  /* A599 镜头带走前先认现场: 麻烦值/打架/计时跑没处理完,
     镜头不许自己逛, 人站在原地挨抓挨打还看不见 */
  var _sg=__sceneGateNow();
  if(_sg){toast("预设镜头漫游",sceneGateNote(_sg,"让镜头自己逛"));return}
  closeOverlays();
  if(typeof startCamTour==="function"&&startCamTour(false))
    toast("预设镜头漫游","六个机位慢慢推——动一下摇杆或按键就退出，回到你手里。");
  else toast("预设镜头漫游","先到室外再看，楼里推不了。");
};
$("btnScenic").onclick=function(){
  /* A599 开赏景先认现场: 全校人一藏, 盯你的老师和打架对手
     都没了, 麻烦值还自己消; 关赏景照常放行 */
  if(!__scenic){
    var _sg2=__sceneGateNow();
    if(_sg2){toast("赏景模式",sceneGateNote(_sg2,"开赏景"));return}
  }
  setScenic(!__scenic);
  $("scenicSt").textContent=__scenic?"开":"关";
};
$("btnCompanion").onclick=function(){
  setCompanion(__companion<0);
  $("companionSt").textContent=__companion>=0?"同行中":"关";
};
$("btnBgm").onclick=function(){
  setBgm(!__bgm.on,typeof mode!=="undefined"&&mode==="menu");   /* A572 菜单里改不弹看不见的提示 */
  $("bgmSt").textContent=__bgm.on?"开":"关";
  if(window.__uiPrefsChanged)window.__uiPrefsChanged();   /* A571 BGM 是声音偏好, 下次打开接着放 */
};
/* A514 动作按钮真机点不了: 以前只有 onclick, 手机上 click 被
   触摸手势/多指状态吃掉就没反应; 其他按钮全是 pointerdown 立刻触发,
   动作键同规矩。打开时暂停世界, 选完/关掉恢复 (closeOverlays 同步)。 */
var __wheelCat=0;
function openWheel(origin){
  if(mode==="menu"||paused||__anyOverlayOpen()||
     document.body.classList.contains("photo")||
     (typeof massing!=="undefined"&&massing))return;   /* A588 */
  /* A262 动作轮盘 (恶霸鲁尼式, 用户真机: 全屏面板几十个按钮挡画面):
     不做全屏大面板。右侧小轮盘 <=8 扇区, 一组一页(常用/歇会儿/
     玩一玩/搞事情, 中心钮换组), 长按动作键滑到扇区松手即做,
     滑回中心取消; 轻点打开后点扇区也行。画面中央不挡。 */
  var g=$("wheelGrid"),dial=$("wheelDial"),center=$("wheelCenter");
  function render(){
    var cat=WHEEL_CATS[__wheelCat%WHEEL_CATS.length];
    center.innerHTML=cat[0]+"<br><small>点我换一组</small>";
    g.innerHTML="";
    cat[1].slice(0,8).forEach(function(a,i,arr){
      var ang=-Math.PI/2+i*(Math.PI*2/arr.length);
      var b=document.createElement("button");
      b.className="wheelSeg"; b.textContent=a[1]; b.dataset.act=a[0];
      /* A263 扇区中心只到半径 70% 处: 旧版 73.8%+扇区半宽溢出盘外,
         横屏小盘时右边扇区被屏幕边缘切掉一块 */
      b.style.left=(50+Math.cos(ang)*35)+"%";
      b.style.top=(50+Math.sin(ang)*35)+"%";
      b.addEventListener("pointerdown",function(e){
        e.preventDefault(); e.stopPropagation();
        if(b.dataset.slideDone)return; b.dataset.slideDone="1";
        doWheelAct(a[0])});
      b.onclick=function(e){e.preventDefault()};
      g.appendChild(b);
    });
    /* 轮盘换组认连点 (A651): A642–A650 原地重渲染补了生活/
       地图/小游戏/存档/相册与情境键, 轮盘还漏着——点中心
       (或按 Q) 换一组, 扇区同位置当场换成别的动作, 面板
       没藏没露守卫不记账: 双击中心连跳两组, 换组后紧接着
       点扇区还没看清新组写的是什么就把动作做了。露着重画
       完重新记账, 同一把 300ms 尺; 打开轮盘那次 render
       还藏着, 不记、等露面观察; 键盘数字/回车与滑选松手
       派发的非 trusted 事件照常不拦。 */
    if(typeof overlayRestampDue==="function"&&
       overlayRestampDue(!$("wheelOverlay").classList.contains("hidden"))&&
       window.__overlayRestamp)
      window.__overlayRestamp("wheelOverlay");
  }
  render();
  center.onclick=function(e){e.preventDefault();e.stopPropagation();
    __wheelCat=(__wheelCat+1)%WHEEL_CATS.length; render();};
  /* A264 PC 轮盘: 数字键直选扇区、Q 换组、Esc 关 (escapeOverlay
     已有); 提示文案按输入方式换, 手机仍是滑选说法 */
  var _hint=$("wheelHint");
  if(_hint)_hint.textContent=document.body.classList.contains("touch")
    ?"滑到动作上松手就做 · 滑回中间取消 · 点外面关"
    :"点动作或按数字键 1–8 · 方向键选回车做 · Q 换一组 · Esc 关";
  var _wheelKey=function(e){
    if($("wheelOverlay").classList.contains("hidden"))return;
    if(e.repeat)return;   /* A637 长按 Q 不连转组、数字不连选 */
    if(e.key==="q"||e.key==="Q"){e.preventDefault();
      __wheelCat=(__wheelCat+1)%WHEEL_CATS.length; render(); return}
    var _n=+e.key;
    if(_n>=1&&_n<=8){
      var _segs=g.querySelectorAll(".wheelSeg");
      if(_segs[_n-1]){e.preventDefault();
        _segs[_n-1].dispatchEvent(new PointerEvent("pointerdown",
          {bubbles:true,cancelable:true}));}
    }
  };
  document.addEventListener("keydown",_wheelKey);
  paused=true;
  $("wheelOverlay").classList.remove("hidden");
  /* A550 滑选认准打开轮盘的那根手指: 旧版任意 pointermove/up
     都算滑选, 左手摇杆手指松开会替右手选动作/取消; 起点还从
     第一次移动算, 短滑到扇区松手不认。键盘打开没有滑选指,
     只点选/数字键, 不劫持之后任意一次鼠标松手。 */
  var _originId=origin&&origin.pointerId!=null?origin.pointerId:null;
  var _sx=origin?origin.clientX:0,_sy=origin?origin.clientY:0;
  var _slid=false,_slideDone=false;
  function segAt(x,y){
    var r=dial.getBoundingClientRect();
    var dx=x-(r.left+r.width/2),dy=y-(r.top+r.height/2);
    if(Math.hypot(dx,dy)<42)return null;   /* 中心区=取消 */
    var el=document.elementFromPoint(x,y);
    return el&&el.closest?el.closest(".wheelSeg"):null;
  }
  var _slideMove=function(e){
    if(e.pointerId!==_originId)return;
    if(Math.hypot(e.clientX-_sx,e.clientY-_sy)>=24)_slid=true;
    var ch=segAt(e.clientX,e.clientY);
    g.querySelectorAll(".wheelSeg").forEach(function(c){
      c.classList.toggle("sel",c===ch)});
  };
  var _slideCleanup=function(){
    document.removeEventListener("pointermove",_slideMove);
    document.removeEventListener("pointerup",_slideUp);
    document.removeEventListener("pointercancel",_slideCancel);};
  var _slideUp=function(e){
    if(e.pointerId!==_originId||_slideDone)return;
    _slideDone=true; _slideCleanup();
    if($("wheelOverlay").classList.contains("hidden"))return;
    if(!_slid)return;   /* 轻点松手不选, 轮盘保持打开等点选 */
    var ch=segAt(e.clientX,e.clientY);
    if(ch)ch.dispatchEvent(new PointerEvent("pointerdown",
      {bubbles:true,cancelable:true}));
    else closeOverlays();   /* 滑回中心松手=取消 */
  };
  var _slideCancel=function(e){
    if(e.pointerId!==_originId||_slideDone)return;
    _slideDone=true; _slideCleanup();
    if(!$("wheelOverlay").classList.contains("hidden"))closeOverlays();};
  /* closeOverlays 走这个总清理 (含键盘监听); 轻点松手只清滑选,
     轮盘还开着时数字键不能被一起摘掉 */
  window.__wheelSlideCleanup=function(){
    _slideCleanup();
    document.removeEventListener("keydown",_wheelKey);
  };
  if(_originId!==null){
    document.addEventListener("pointermove",_slideMove);
    document.addEventListener("pointerup",_slideUp);
    document.addEventListener("pointercancel",_slideCancel);
  }
}
$("wheelOverlay").addEventListener("pointerdown",function(e){
  if(e.target===$("wheelOverlay"))closeOverlays();   /* 点面板外面关 */
});
$("btnWheel").addEventListener("pointerdown",function(e){
  e.preventDefault(); e.stopPropagation(); openWheel(e);});
$("btnWheel").onclick=function(e){if(e.detail===0)openWheel()}; /* 键盘回车 */
addEventListener("keydown",function(e){
  /* A550 攻击/躲闪/轮盘同主动作键守卫: 按住 F 不靠键盘 repeat
     连打, 打字/组合键/拍照/白模/面板后不隔层出招。 */
  if(mode==="menu"||paused||e.repeat||e.isComposing||
     hasShortcutModifier(e.ctrlKey,e.metaKey,e.altKey))return;
  var _actEl=document.activeElement;
  if(_actEl&&isTypingTarget(_actEl.tagName,
     !!(_actEl.closest&&_actEl.closest(".hidden"))))return;
  if(__anyOverlayOpen()||document.body.classList.contains("photo")||
     (typeof massing!=="undefined"&&massing))return;
  var k=(e.key||"").toLowerCase();
  var _km=window.__keyMap||{wheel:"x",attack:"f",dodge:"g"};
  if(k===_km.wheel)openWheel();
  else if(k===_km.attack)fightAct("punch");
  else if(k===_km.dodge)doWheelAct("dodge");
});
var __evTestKinds=["power","smoke","fire","water","leak","flu",
  "gatecheck","contraband","storm","snowday"];
var __evTestIdx=0;
$("btnNightEv").onclick=function(){   /* A486/A496 随机事件测试入口, 全部轮换预览 */
  /* A601 手动触发先认现场: 集合挪人/换天气会把麻烦值、打架、
     计时跑现场冲散; 被拦不推进轮换序号, 处理完再点还是这一件 */
  var _sgEv=__sceneGateNow();
  if(_sgEv){toast("随机事件",sceneGateNote(_sgEv,"手动触发随机事件"));return}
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
  }else toast("随机事件","已经在进行中，或主菜单/赏景模式里不能触发——进漫游/高三、关掉赏景再试。");
};
function goMenu(){
  if(window.__closeFit)window.__closeFit();   /* A727 试衣面板不带回菜单 */
  if(window.__clearActPose)window.__clearActPose();   /* A263 动作姿势不带回菜单 */
  window.__skipAutoContinue=true;   /* 主动回菜单, 本次不再自动续玩 */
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
  if(window.__stopLayoutDrag)window.__stopLayoutDrag();   /* A572 布局拖动不带回菜单/下一局, 不然进游戏按钮全被拖动吞掉 */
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
  /* A268 结局后重新开始同样整局重置 (结局/相册等跨周目收集保留),
     不再带着上一世的主线圈子课程进新一局 */
  if(campaign&&(campaign.postStage==="done"||campaign.finished)){
    if(window.__resetNewRun)window.__resetNewRun();
    else{campaign=newCampaign();life=newLife();}
    startGao();
    if(window.__autoSave)window.__autoSave();
    return}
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
  if(mode==="menu"||document.body.classList.contains("photo")||
     (typeof massing!=="undefined"&&massing))return;   /* A588 地图不叠白模/取景 */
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
  /* 跑腿/主线目标也上大地图 (A583): 旧版只有小地图紫点红点,
     打开大地图想看送给谁在哪儿, 图上什么都没有, 只能关图
     回小地图钳边缘的点猜方向。颜色与小地图/任务条同一套,
     圈边带名字, 人在楼里也照样标出他进的那栋楼附近。 */
  var __qt=(typeof window!=="undefined"&&window.__questTarget)?
    window.__questTarget():null;
  if(__qt){
    var __qc=__qt.kind==="errand"?"#c792ff":
      __qt.kind==="story"?"#ff6a5c":"#ffd76a";
    g.strokeStyle=__qc;g.lineWidth=4.5;
    g.beginPath();g.arc(X(__qt.x),Z(__qt.z),15,0,7);g.stroke();
    g.fillStyle=__qc;g.beginPath();g.arc(X(__qt.x),Z(__qt.z),5.5,0,7);g.fill();
    g.font="700 17px 'PingFang SC',sans-serif";g.textAlign="center";
    var __ql=__qt.name+(__qt.inside?"（在楼里）":"");
    var __qw=g.measureText(__ql).width+14;
    g.fillStyle="rgba(8,14,26,.82)";
    __rr(g,X(__qt.x)-__qw/2,Z(__qt.z)-46,__qw,28,7);g.fill();
    g.fillStyle=__qc;g.fillText(__ql,X(__qt.x),Z(__qt.z)-26);
  }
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
  /* A604 摸兜认现场: 被老师盯着/正动手/计时跑时不弹面板
     不结账, 今日额度不消耗、armed 不动——处理完还站在校门
     口照常查, 逃出校门走远了照常重新武装。 */
  if(typeof __sceneGateNow==="function"&&__sceneGateNow())return;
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
  window.__applyHudSize=function(i){__hudSizeI=Math.max(0,Math.min(2,i|0));
    document.documentElement.style.setProperty("--hudScale",sizes[__hudSizeI][1]);
    $("hudSizeSt").textContent=sizes[__hudSizeI][0];};
  window.__applyHudAlpha=function(i){__hudAlphaI=Math.max(0,Math.min(2,i|0));
    document.documentElement.style.setProperty("--hudAlpha",alphas[__hudAlphaI][1]);
    $("hudAlphaSt").textContent=alphas[__hudAlphaI][0];};
  var bs=$("btnHudSize"),ba=$("btnHudAlpha");
  if(bs)bs.addEventListener("click",function(){
    window.__applyHudSize((__hudSizeI+1)%3);
    /* A678 放大一档视觉偏移跟着涨, 贴边按钮先拉回画面再存 */
    if(window.__pullLayoutButtons)window.__pullLayoutButtons(false);
    if(window.__uiPrefsChanged)window.__uiPrefsChanged();});
  if(ba)ba.addEventListener("click",function(){
    window.__applyHudAlpha((__hudAlphaI+1)%3);
    if(window.__uiPrefsChanged)window.__uiPrefsChanged();});
  var mm=$("minimap");
  if(mm){mm.style.pointerEvents="auto";mm.style.cursor="pointer";
    mm.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
      if(typeof toggleMap==="function")toggleMap();
      else{var b=$("btnMap");if(b)b.click();}});}
})();

/* 油门滑条认收尾 (A636): 旧版只认滑条自己的 pointerup/cancel
   回零——按住油门另一只手开暂停/地图、被逮人弹窗盖住、切
   后台再松手, pointerup 落在面板上滑条收不到, 关面板车自己
   窜出去; 下车时油门还留着, 再上车没碰滑条先冲一截。瞬时
   输入收尾 A115 清了跳/望远/飞行/攻击, 唯独漏油门。现在与
   它们同一把尺: 被盖住/切后台/不在车上, 油门当场回零,
   回来重新推 (同跳/望远不续接)。 */
/*__thrPureStart*/
function throttleResetDue(blocked,hidden,riding,value){
  return !!value&&(!!blocked||!!hidden||!riding)}
/*__thrPureEnd*/
/* A520 攻击键常驻右侧 (校园版 GTA): 点按出拳、连按连招、长按蓄力推人;
   躲闪键打架情境浮现; 油门滑条骑车时出现。打架后果见 fightAct。 */
(function(){
  var atk=$("btnAtk"),dodge=$("btnDodge"),thr=$("thrSlider");
  function inputBlocked(){
    return mode==="menu"||paused||__anyOverlayOpen()||
      document.body.classList.contains("photo")||
      (typeof massing!=="undefined"&&massing)}
  if(atk){
    /* A265 按下即出招: 旧版等松手才判定点按/长按, 拳头总慢半拍,
       手感发拖。现在落指立刻锁存一拳(下一帧 tick 消费, 连点走
       fightAct 的右拳→左拳→双掌推连招链), 按住超过 420ms 松手
       再补一记蓄力重推。A550 同其他按钮补主指收尾: 抬手事件
       丢了 900ms 后新指接管不锁死; 长按滑出按钮 72px 松手
       取消重推; 面板/拍照期间松手不隔层补招。 */
    function atkEnd(e){
      if(e.pointerId!==__atkPointerId)return;
      var held=performance.now()-__atkT0;
      var slid=__atkStart?Math.hypot(e.clientX-__atkStart.x,
        e.clientY-__atkStart.y):0;
      __atkPointerId=null; __atkAt=0; __atkT0=0;
      __atkPos=null; __atkStart=null;
      if(held>420&&slid<=72&&e.type==="pointerup"&&!inputBlocked()){
        window.__latchedActs=window.__latchedActs||[];
        window.__latchedActs.push("push");
      }
    }
    atk.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
      if(inputBlocked())return;
      var _now=performance.now();
      __refreshTouchAlive(1);
      if(__atkPointerId!==null&&e.pointerId!==__atkPointerId&&
         !touchStaleTakeover(_now-__atkAt,900))return;
      __atkPointerId=e.pointerId; __atkAt=_now; __atkT0=_now;
      __atkPos={x:e.clientX,y:e.clientY};
      __atkStart={x:e.clientX,y:e.clientY};
      window.__latchedActs=window.__latchedActs||[];
      window.__latchedActs.push("punch");
      try{atk.setPointerCapture(e.pointerId)}catch(_e){}
      if(navigator.vibrate)try{navigator.vibrate(8)}catch(_e){}});
    atk.addEventListener("pointermove",function(e){
      if(e.pointerId!==__atkPointerId)return;
      __atkAt=performance.now();
      __atkPos={x:e.clientX,y:e.clientY};});
    atk.addEventListener("pointerup",function(e){e.preventDefault();e.stopPropagation();atkEnd(e)});
    atk.addEventListener("pointercancel",atkEnd);}
  if(dodge)dodge.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
    if(inputBlocked())return;
    if(typeof doWheelAct==="function")doWheelAct("dodge");
    if(navigator.vibrate)try{navigator.vibrate(8)}catch(_e){}});
  if(thr){window.__thrSlider=0;
    thr.addEventListener("input",function(){window.__thrSlider=thr.value/100});
    var reset=function(){thr.value=0;window.__thrSlider=0};
    thr.addEventListener("pointerup",reset);thr.addEventListener("pointercancel",reset);
    /* A636 收尾口: resetTransientInput (失焦/切后台/Esc/回菜单/
       进游戏) 与 160ms 看门狗 (面板盖住松手/下车) 共用 */
    window.__resetThrottle=reset;
    window.__thrWatchdog=function(){
      if(throttleResetDue(inputBlocked(),document.hidden,
           document.body.classList.contains("riding"),
           window.__thrSlider))reset()};}
})();

/* A521 左手模式/灵敏度 + A522 麻烦值 (恶霸鲁尼手法中国高中化) */
(function(){
  var lh=$("btnLeftHand"),se=$("btnSens");
  window.__sensI=1;
  window.__applyLeftHand=function(on){
    document.body.classList.toggle("lefthand",!!on);
    $("leftHandSt").textContent=on?"开":"关";
    /* A691 面板换边箭头当场跟着反, 不等下次收放才对 */
    if(typeof statsToggleLabel==="function"&&$("statsWrap"))
      $("statsToggle").textContent=statsToggleLabel(
        $("statsWrap").classList.contains("off"),!!on);};
  if(lh)lh.addEventListener("click",function(){
    /* A687 拖好的横向偏移跟着镜像, 不然朝中间拖的键
       切过去冲出画面被拉回钳掉、切回来也还原不了;
       读档走 __applyLeftHand 直套不镜像 (偏移本就是
       那个模式的)。镜像在布局拖动那块, 运行时才有 */
    if(window.__mirrorLayoutOffsets)window.__mirrorLayoutOffsets();
    window.__applyLeftHand(!document.body.classList.contains("lefthand"));
    /* A678 安全区左右不对称时镜像完仍可能贴边, 先拉回再存 */
    if(window.__pullLayoutButtons)window.__pullLayoutButtons(false);
    if(window.__uiPrefsChanged)window.__uiPrefsChanged();});
  var levels=[["稳",.16,.75],["中",.12,1],["灵",.07,1.35]];
  window.__applySens=function(i){window.__sensI=Math.max(0,Math.min(2,i|0));
    window.__joyDz=levels[window.__sensI][1];
    window.__camSens=levels[window.__sensI][2];
    $("sensSt").textContent=levels[window.__sensI][0];};
  if(se)se.addEventListener("click",function(){
    window.__applySens((window.__sensI+1)%3);
    if(window.__uiPrefsChanged)window.__uiPrefsChanged();});
})();
var __trouble={v:0,cool:0};
/* 麻烦值标签一处渲染 (A269): 以前 addTrouble/衰减/被抓/道歉/躲藏
   各写一份, 读档恢复 v 却没人刷标签——「继续上次」带着麻烦值 3
   进游戏, 顶部不显示, 打架键却冒出来, 玩家不知道自己被盯着。 */
function renderTroubleTag(){
  var tag=$("troubleTag"); if(!tag)return;
  tag.textContent="麻烦值 "+"●".repeat(__trouble.v)+"○".repeat(5-__trouble.v);
  tag.classList.toggle("hidden",__trouble.v<=0);
}
window.__renderTroubleTag=renderTroubleTag;
/*__troublePureStart*/
/* 麻烦值衰减 (A269, 按恶霸鲁尼: 没人看见才消): cool>0 是被抓后
   的宽限(老师走开, 期间不再抓), cool<0 是衰减倒数, -45 消 1 点。
   老师在 11 米内盯着时倒数暂停(已等的时间保留), 进楼躲藏走
   06b 的快速衰减不受此限。旧版站老师面前也照样消, v=1 时
   更是当面清零。 */
function troubleDecayStep(v,cool,dt,teacherNear){
  if(v<=0)return [v,cool,false];
  if(cool>0||!teacherNear)cool-=dt;
  if(cool<-45)return [Math.max(0,v-1),0,true];
  return [v,cool,false];
}
/* 躲藏快消计时认这一阵 (A620): 06b 每 2 秒一档, 躲满 6 档
   (约 12 秒) 消 1 点。旧版累计只在「没躲着」时清零, 麻烦值
   本身归零 (道歉/被抓/慢消) 后累计还留着——下次再惹事进楼
   2 秒就消 1 点, 等于上一阵的躲藏给这一阵抵了账; 反过来
   在人群里动手/计时跑 (A611 快消暂停) 却把已躲的 10 秒
   一笔勾销, 与慢消「已等时间保留」两把尺。现在: 现场忙
   暂停保留, 没躲着清零, 躲满清零并报消点; 归零/新犯事/
   换局另走 __clearHideDecay 一处清 (含老师警告冷却)。 */
function hideDecayStep(tick,hiding,busy){
  tick=Math.max(0,tick|0);
  if(busy)return [tick,false];
  if(!hiding)return [0,false];
  tick++;
  return tick>=6?[0,true]:[tick,false];
}
/* 老师抓人认现场 (A557): 旧版只量平面距离——人在楼顶/飞行/
   无人机时, 楼下老师走过正下方 4 米内照样把你逮去抄课文,
   衰减也停。老师和你得在同一层地面才算看见: 室内(偏移场景
   本就量不到)、楼顶、高差超过一层楼都不抓不盯。 */
function teacherCatchState(v,dist,dy,indoor,onRoof,cool){
  if(v<1||cool>0||indoor||onRoof||Math.abs(dy)>2.2)return "safe";
  if(v>=2&&dist<(v>=4?7:4))return "caught";
  if(dist<11)return "warn";
  return "safe";
}
/* 道歉一天只听一次 (A557): 旧版道歉失败零成本, 关掉对话
   重开再掷一次, 成功率再低也能连点掷到成功, 概率是摆设。 */
function apologyAllowed(lastDay,today){return lastDay!==today}
/*__troublePureEnd*/
function addTrouble(n,why){
  /* A255 道歉脱身/打架扣被打者圈子统一在 06b 整改层最外层结算:
     旧版道歉在这里 return, 外层信任包装却已先扣 3 点, 道歉成功
     也掉信任; 打架无条件扣普通同学, 世界不认被打的是谁。 */
  var _wasClear=__trouble.v<=0;
  __trouble.v=Math.min(5,__trouble.v+n);
  /* A269 新犯事重置衰减倒数: 旧版倒数快到 -45 时再打一架,
     麻烦值 1 秒后照样自己消 1 点, 等于白打。被抓宽限(cool>0)
     不动, 刚被训完老师还没走远。 */
  if(__trouble.cool<0)__trouble.cool=0;
  /* A620 从清零重新惹事是新的一阵: 上一阵躲藏累计与老师
     警告冷却不抵这一阵的账 (道歉清零后立刻又动手, 06b
     那 2 秒定时器还没来得及清)。已经在麻烦里再添, 躲藏
     累计保留——人还在躲, 不因为又添一点从头躲。 */
  if(_wasClear&&n>0&&window.__clearHideDecay)window.__clearHideDecay();
  renderTroubleTag();
}
function updateTrouble(dt){
  if(__trouble.v<=0)return;
  var nearTea=null,nearD=1e9,nearDy=0;
  /* A557 先筛同层再选最近: 旧版先按平面距离选最近老师再看
     高差——最近的在楼下、另一名同层老师也在抓捕范围内时,
     会因楼下那名高差超限判 safe, 同层老师既不抓也不盯。 */
  if(typeof npcs!=="undefined")for(var i=0;i<npcs.length;i++){var n=npcs[i];
    if(!n.teacher||!n.g.visible)continue;
    var dy=n.g.position.y-player.position.y;
    if(Math.abs(dy)>2.2)continue;
    var d=Math.hypot(n.g.position.x-player.position.x,n.g.position.z-player.position.z);
    if(d<nearD){nearD=d;nearTea=n;nearDy=dy}}
  var catchState=teacherCatchState(__trouble.v,nearD,nearDy,
    typeof indoor!=="undefined"&&!!indoor,
    typeof onRoof!=="undefined"&&!!onRoof,__trouble.cool);
  /* A611 当众动手/计时跑不算躲: 衰减倒数暂停 (已等的时间
     保留, 同老师盯着那档), 处理完现场接着消 */
  var _decayBusy=ambientSceneGate("decay",__trouble.v,
    typeof race!=="undefined"&&!!race,
    !!($("foeBar")&&!$("foeBar").classList.contains("hidden")));
  var step=troubleDecayStep(__trouble.v,__trouble.cool,dt,
    catchState!=="safe"||!!_decayBusy);
  __trouble.v=step[0]; __trouble.cool=step[1];
  if(step[2]){renderTroubleTag(); return;}
  if(catchState==="caught"&&nearTea){
    __trouble.cool=20;
    if(window.__onCaught)window.__onCaught(nearTea); /* A255 被抓后果链 */
    if(typeof toast==="function")toast("被老师逮住了",
      "「刚才的事我都看见了。跟我去办公室，把课文抄一遍再说。」麻烦值清零，下次躲着点老师。",true);
    __trouble.v=0; renderTroubleTag();
    if(typeof stats!=="undefined"){stats.mood=Math.max(0,stats.mood-6);
      if(typeof renderStats==="function")renderStats();}
  }
}

/*__miniPureStart*/
/* 小游戏奖励闸门 (A269): 学力全游戏是 0-100 的尺子(考试算法/
   HUD/存档清洗都按 100), 旧版小游戏封顶写 999, 刷速算能把
   学力刷到三位数, 读档又被清洗钳回 100, 前后对不上。同科
   当日过关满 2 次(capped, 判定在 06b 防刷层)后学力不再涨、
   心情只给 2 点意思一下——旧版防刷只回滚等级, 学力/圈子/
   信任照发, 防了个寂寞。输了的扣心情不受闸门影响。 */
function miniRewardGate(study,mood,capped){
  var win=study>0||mood>=5;
  if(capped&&win)return {study:0,mood:Math.min(mood,2),win:true,capped:true};
  return {study:study,mood:mood,win:win,capped:false};
}
/*__miniPureEnd*/
function miniRewardApply(study,mood){
  var g=miniRewardGate(study,mood,
    !!(window.__miniCappedNow&&window.__miniCappedNow()));
  if(typeof stats!=="undefined"){
    stats.study=Math.max(0,Math.min(100,(stats.study||0)+g.study));
    stats.mood=Math.max(0,Math.min(100,(stats.mood||50)+g.mood));
    if(typeof renderStats==="function")renderStats();}
  return g;
}

/* A523 课程/课间小游戏 + A524 趣味随机小事件 (恶霸鲁尼手法中国高中化) */
(function(){
  var grid=$("miniGrid"),body=$("miniBody"),note=$("miniNote");
  if(!grid)return;
  function reward(study,mood,msg){
    var g=miniRewardApply(study,mood);
    note.textContent=msg+(g.capped?"（今天这科练够了，学力不再涨，换一科试试）":"");
    if(window.__miniWin)window.__miniWin(g.win);
    if(typeof chime==="function")chime(g.win?[659,784,988]:[330,262]);
  }
/* ============ A730 课程小游戏连过三关 (对照原作课程分级深度) ============
   八科答题类不再一题定胜负: 每科 8 题题库, 一局抽 3 题
   (课程 Lv3 起抽 4 题), 答对过半才过关涨等级。计时类
   (音乐/投篮/抢饭/起跑) 保留手感玩法。题面只用课本常识
   与校园确证事实, 不编学校未确证信息。 */
(function(){
  var SUBJ={"数学速算":"数学","英语拼词":"英语","语文默写":"语文",
    "化学实验":"化学","地理标图":"地理","物理电路":"物理",
    "生物观察":"生物","美术涂鸦":"美术"};
  function Q(q,opts,ans,ok,bad){return {q:q,opts:opts,ans:ans,ok:ok,bad:bad}}
  var BANK={
  "数学速算":[
    function(){var a=12+Math.floor(Math.random()*40),b=3+Math.floor(Math.random()*9);
      return Q(a+" × "+b+" = ?",[a*b,a*b+a,a*b-b,a*b+10].map(String),String(a*b),
        a+"×"+b+"="+a*b,"正确答案 "+a*b)},
    function(){var a=15+Math.floor(Math.random()*60),b=7+Math.floor(Math.random()*40);
      return Q(a+" + "+b+" = ?",[a+b,a+b+10,a+b-10,a+b+1].map(String),String(a+b),
        "加法稳得很","正确答案 "+(a+b))},
    Q("等差数列 2,5,8,… 第 10 项是?",["29","32","26","35"],"29","2+9×3=29","首项加 9 个公差,是 29"),
    Q("sin²x + cos²x = ?",["1","0","2","tan x"],"1","恒等式,刻进 DNA","恒等于 1"),
    Q("log₂8 = ?",["3","4","2","8"],"3","2³=8","2 的 3 次方是 8"),
    Q("圆的周长公式是?",["2πr","πr²","πd²","4πr"],"2πr","周长 2πr,面积 πr²","周长 2πr"),
    Q("一元二次方程 x²-5x+6=0 的根是?",["2 和 3","1 和 6","-2 和 -3","5 和 6"],"2 和 3","因式分解 (x-2)(x-3)","根是 2 和 3"),
    Q("抛物线 y=x² 的开口方向?",["向上","向下","向左","向右"],"向上","系数为正开口上","开口向上")],
  "英语拼词":[
    function(){var ws=[["campus","校园"],["playground","操场"],["homework","作业"],
      ["teacher","老师"],["basketball","篮球"],["library","图书馆(词本身)"],
      ["morning","早上"],["evening","傍晚"]];
      var w=ws[Math.floor(Math.random()*ws.length)];
      var sc=w[0].split("").sort(function(){return Math.random()-.5}).join("");
      return Q("把字母拼成单词("+w[1]+"):"+sc,
        [w[0],w[0].slice(1)+w[0][0],w[0].split("").reverse().join("")],w[0],
        "拼对了:"+w[0],"正确拼写 "+w[0])},
    Q("「食堂」用英语怎么说?",["canteen","classroom","dormitory","office"],"canteen","canteen,天天去的地方","是 canteen"),
    Q("「宿舍」用英语怎么说?",["dormitory","canteen","playground","gate"],"dormitory","dormitory,熄灯的地方","是 dormitory"),
    Q("He ___ to school by bike every day.",["goes","go","going","gone"],"goes","第三人称单数加 es","用 goes"),
    Q("「考试」用英语怎么说?",["exam","class","break","holiday"],"exam","exam,高三天天见","是 exam"),
    Q("Which is a fruit?",["apple","desk","run","happy"],"apple","apple 是水果","apple"),
    Q("「早读」最接近哪个说法?",["morning reading","night run","lunch break","sports meeting"],"morning reading","morning reading","morning reading"),
    Q("She has ___ apple.",["an","a","the","/"],"an","元音开头用 an","用 an")],
  "语文默写":[
    Q("「落霞与孤鹜齐飞,」下一句?",["秋水共长天一色","孤舟蓑笠翁","明月松间照","白日依山尽"],"秋水共长天一色","滕王阁序,必背","秋水共长天一色"),
    Q("「举头望明月,」下一句?",["低头思故乡","疑是地上霜","床前明月光","月是故乡明"],"低头思故乡","李白静夜思","低头思故乡"),
    Q("「海内存知己,」下一句?",["天涯若比邻","天涯共此时","千里共婵娟","海上升明月"],"天涯若比邻","王勃送杜少府","天涯若比邻"),
    Q("「路漫漫其修远兮,」下一句?",["吾将上下而求索","亦余心之所善兮","虽九死其犹未悔","长太息以掩涕兮"],"吾将上下而求索","屈原离骚","吾将上下而求索"),
    Q("《岳阳楼记》作者是?",["范仲淹","欧阳修","苏轼","柳宗元"],"范仲淹","先天下之忧而忧","范仲淹"),
    Q("「不以物喜,」下一句?",["不以己悲","不以人忧","不以物悲","不以己喜"],"不以己悲","岳阳楼记名句","不以己悲"),
    Q("「山重水复疑无路,」下一句?",["柳暗花明又一村","轻舟已过万重山","山雨欲来风满楼","水光潋滟晴方好"],"柳暗花明又一村","陆游游山西村","柳暗花明又一村"),
    Q("「天生我材必有用,」下一句?",["千金散尽还复来","会须一饮三百杯","与尔同销万古愁","仰天大笑出门去"],"千金散尽还复来","李白将进酒","千金散尽还复来")],
  "化学实验":[
    Q("稀释浓硫酸的正确顺序?",["酸入水,沿器壁慢慢倒","水入酸,直接倒","一起倒","先加热再倒"],"酸入水,沿器壁慢慢倒","酸入水,保命一条","记住酸入水"),
    Q("水的化学式是?",["H₂O","CO₂","O₂","H₂"],"H₂O","最基础的","H₂O"),
    Q("铁在潮湿空气里生锈,主要和什么有关?",["氧气和水","氮气","二氧化碳","氢气"],"氧气和水","氧化加水汽","氧气和水"),
    Q("pH 小于 7 的溶液是?",["酸性","碱性","中性","饱和"],"酸性","pH<7 酸性","酸性"),
    Q("实验室制氧气常用哪种药品加热?",["高锰酸钾","食盐","石灰石","酒精"],"高锰酸钾","加热高锰酸钾","高锰酸钾"),
    Q("二氧化碳能使澄清石灰水?",["变浑浊","变红","变蓝","冒气泡消失"],"变浑浊","检验 CO₂ 的经典法","变浑浊"),
    Q("钠的化学符号是?",["Na","N","S","Ne"],"Na","Na,别写成 N","是 Na"),
    Q("酒精灯熄灭应该?",["用灯帽盖灭","用嘴吹","用水浇","用手扇"],"用灯帽盖灭","盖灭,不能吹","用灯帽盖灭")],
  "地理标图":[
    Q("新郑二中大门朝哪个方向开?(凤台路在学校哪边)",["东边","西边","南边","北边"],"东边","大门在东边凤台路","大门朝东"),
    Q("河南省的省会是?",["郑州","洛阳","开封","新乡"],"郑州","郑州,新郑在它南边","郑州"),
    Q("黄河最终注入哪个海?",["渤海","黄海","东海","南海"],"渤海","黄河入渤海","渤海"),
    Q("地球自转的方向是?",["自西向东","自东向西","自南向北","自北向南"],"自西向东","所以太阳东升","自西向东"),
    Q("一年中白昼最长的一天是?",["夏至","冬至","春分","秋分"],"夏至","夏至昼最长","夏至"),
    Q("我国地势总体特征?",["西高东低","东高西低","南高北低","中间高四周低"],"西高东低","三级阶梯西高东低","西高东低"),
    Q("季风气候区夏季盛行什么风?",["东南季风","西北季风","东北季风","西南季风"],"东南季风","夏季东南季风带来雨","东南季风"),
    Q("等高线越密集,坡度?",["越陡","越缓","不变","越平"],"越陡","密陡疏缓","越陡")],
  "物理电路":[
    Q("两个小灯泡串联,拧下一个,另一个会?",["也灭了","更亮","不变","闪一下"],"也灭了","串联一断全断","也灭了"),
    Q("并联电路中各支路电压?",["相等","相加","为零","看电阻"],"相等","并联电压相等","相等"),
    Q("欧姆定律的公式是?",["I=U/R","U=I/R","R=U/I²","P=U/I"],"I=U/R","I=U/R","I=U/R"),
    Q("声音在真空中能传播吗?",["不能","能","更快","更慢"],"不能","声音靠介质","不能"),
    Q("光在真空中的速度约为?",["3×10⁸ m/s","340 m/s","3×10⁶ m/s","9.8 m/s"],"3×10⁸ m/s","光速 3×10⁸","3×10⁸ m/s"),
    Q("重力加速度 g 约为?",["9.8 m/s²","3.14 m/s²","340 m/s²","1.6 m/s²"],"9.8 m/s²","g≈9.8","9.8 m/s²"),
    Q("凸透镜对光线的作用?",["会聚","发散","反射","折射消失"],"会聚","凸透镜会聚光","会聚"),
    Q("摩擦力的方向与相对运动方向?",["相反","相同","垂直","无关"],"相反","阻碍相对运动","相反")],
  "生物观察":[
    Q("显微镜下看洋葱表皮,先用?",["先低倍找视野","直接高倍","随便","不用镜子"],"先低倍找视野","先低后高基本功","先低倍"),
    Q("植物光合作用的场所是?",["叶绿体","线粒体","细胞核","液泡"],"叶绿体","叶绿体光合作用","叶绿体"),
    Q("细胞的能量工厂是?",["线粒体","叶绿体","核糖体","细胞壁"],"线粒体","线粒体供能","线粒体"),
    Q("DNA 的中文全称是?",["脱氧核糖核酸","核糖核酸","氨基酸","蛋白质"],"脱氧核糖核酸","DNA 脱氧核糖核酸","脱氧核糖核酸"),
    Q("人体的遗传物质主要在?",["细胞核","细胞膜","细胞质","线粒体外"],"细胞核","染色体在细胞核","细胞核"),
    Q("光合作用释放的气体是?",["氧气","二氧化碳","氮气","氢气"],"氧气","放氧吸碳","氧气"),
    Q("绿色植物制造有机物需要?",["光","黑暗","高温","盐水"],"光","光合作用要有光","光"),
    Q("生态系统的生产者主要是?",["绿色植物","动物","细菌","真菌"],"绿色植物","植物是生产者","绿色植物")],
  "美术涂鸦":[
    Q("红+黄调出来是什么颜色?",["橙色","紫色","绿色","棕色"],"橙色","红黄是邻居","橙色"),
    Q("蓝+黄调出来是?",["绿色","紫色","橙色","灰色"],"绿色","蓝黄得绿","绿色"),
    Q("三原色(颜料)是?",["红黄蓝","红绿蓝","红黄绿","黑白灰"],"红黄蓝","颜料三原色红黄蓝","红黄蓝"),
    Q("素描里最先铺的是?",["大关系明暗","细节高光","签名","背景花纹"],"大关系明暗","先整体后局部","大关系明暗"),
    Q("冷色调给人的感觉?",["安静清凉","热烈喜庆","饥饿","吵闹"],"安静清凉","蓝绿偏冷","安静清凉"),
    Q("中国画主要用什么纸?",["宣纸","素描纸","水彩纸","牛皮纸"],"宣纸","宣纸","宣纸"),
    Q("透视里所有平行线最终汇于?",["消失点","画面中心","地平线外","画框"],"消失点","一点透视消失点","消失点"),
    Q("互补色放在一起会?",["更鲜明","变灰","消失","变白"],"更鲜明","对比更强","更鲜明")]
  };
  window.__miniBankPlay=function(name,body,note,reward){
    var bank=BANK[name]; if(!bank)return false;
    var lv=(window.__subjLv&&window.__subjLv[SUBJ[name]])||0;
    var rounds=lv>=3?4:3, need=Math.ceil(rounds*.6);
    var pool=bank.slice().sort(function(){return Math.random()-.5})
      .slice(0,rounds);
    var idx=0,score=0;
    function ask(){
      var item=pool[idx];
      var q=(typeof item==="function")?item():item;
      note.textContent=name+" · 第 "+(idx+1)+"/"+rounds+" 题(答对 "+
        need+" 题过关,已对 "+score+"):"+q.q;
      body.innerHTML="";
      q.opts.slice().sort(function(){return Math.random()-.5})
        .forEach(function(c){
          var b=document.createElement("button");
          b.className="rowbtn"; b.textContent=c;
          b.onclick=function(){
            var right=c===q.ans;
            if(right)score++;
            idx++;
            if(idx<rounds){
              note.textContent=(right?"✓ ":"✗ ")+
                (right?q.ok:q.bad)+" —— 下一题马上来";
              body.innerHTML="";
              setTimeout(function(){
                if(document.body.contains(body))ask();
              },650);
            }else{
              var win=score>=need;
              reward(win?2:0,win?5:-2,
                (win?"过关!":"没过关。")+name+"答对 "+score+"/"+rounds+
                " 题。"+(right?q.ok:q.bad)+
                (win?" 课程等级往上走。":" 再练一轮,题会换。"));
              body.innerHTML="";
            }
          };
          body.appendChild(b);
        });
    }
    ask();
    return true;
  };
})();
  function choices(list,answer,okMsg,badMsg){
    if(window.__miniBankPlay&&
       window.__miniBankPlay(window.__curMini,body,note,reward))return;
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
   ["英语拼词",function(){var ws=[["campus","校园"],["playground","操场"],["homework","作业"],["teacher","老师"],["basketball","篮球"]];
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
     var btn=$("beatBtn"),gold=false;
     var iv=setInterval(function(){
       if(!document.body.contains(btn)){clearInterval(iv);return}   /* A551 关面板/换游戏不留空转计时器 */
       if(__miniHeldNow())return;   /* A634 看不见时拍子冻住, 回来接着打 */
       gold=!gold;btn.style.color=gold?"#ffd76a":"#8a94a8";},520);
     btn.onclick=function(){clearInterval(iv);
       reward(gold?1:0,gold?5:0,gold?"卡上拍了！音乐老师说你节奏感不错。":"差一点，拍子溜走了。再来一次。");
       body.innerHTML="";};}],
   ["投篮",function(){note.textContent="力量条来回摆，停在中间金色区出手！";
     body.innerHTML='<div class="timingTrack" style="height:16px;background:linear-gradient(90deg,#3a4a6a 40%,#ffd76a 45%,#ffd76a 55%,#3a4a6a 60%);border-radius:8px;position:relative"><i id="shotMark" style="position:absolute;top:-3px;width:4px;height:22px;background:#fff;left:0"></i></div><button class="rowbtn" id="shotBtn" style="justify-content:center;margin-top:10px">出手！</button>';
     var mark=$("shotMark"),pos=0,dir=1;
     var iv=setInterval(function(){
       if(!document.body.contains(mark)){clearInterval(iv);return}   /* A551 */
       if(__miniHeldNow())return;   /* A634 力量条看不见不摆 */
       pos+=dir*2.4;if(pos>98||pos<0)dir*=-1;mark.style.left=pos+"%";},16);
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
    /* A551 面板不是传送门续: 旧版熄灯后宿舍都睡了、考试卷子
       还没交, 暂停菜单里课程小游戏照样开, 学力/等级/圈子/信任
       照涨 (A492-A494 只堵了加餐/活动/订正, 漏了小游戏)。
       与订正错题同一把尺 fixWrongGate: 深夜与考试那节课不开,
       上课时段照常 (课程小游戏本来就是上课玩的)。 */
    var fg=(typeof fixWrongGate==="function")?
      fixWrongGate(mode,timeMin,mode==="gao"&&campaign?campaignDay().exam:null)
      :{ok:true};
    if(!fg.ok){
      if(typeof showEvent==="function")showEvent(
        fg.why==="exam"?"正在考试":"熄灯了",
        fg.why==="exam"?"卷子还没交，课程小游戏等考完再玩。先把会做的分保住。"
          :"22:20 熄灯，宿舍都睡了。课程小游戏明天上课再玩，今晚先睡。",
        [{label:"知道了",fn:function(){}}]);
      return;
    }
    /* A598 面板结算认现场: 被盯/打架/计时跑/骑车/飞行/躺着
       时不开小游戏, 世界冻在暂停里结算等于跳过眼前的事 */
    var sg=__panelSettleGateNow();
    if(sg){
      if(typeof showEvent==="function")showEvent(
        "先把眼前的事处理完",
        panelSettleNote(sg)+"，课程小游戏等站稳了再玩。",
        [{label:"知道了",fn:function(){}}]);
      return;
    }
    $("pauseOverlay").classList.add("hidden");
    $("miniOverlay").classList.remove("hidden");paused=true;});
  if(close)close.addEventListener("click",function(){
    $("miniOverlay").classList.add("hidden");body.innerHTML="";
    if(typeof closeOverlays==="function")closeOverlays();});
  /* A727 教室座位上课入口与暂停菜单同一套闸门 */
  window.__openMini=function(){if(open)open.click()};
})();
/* 趣味随机小事件: 每分钟左右一件小事, 只报不催 */
var __funT=35;
function funTick(dt){
  /* A582 拍照时 HUD 整层藏起, 趣闻字幕播了也看不见, 计时
     还照烧——退拍照要再等一分多钟才有下一条。取景时冻住,
     退出来接着算 (同 A195 提示冻结)。 */
  if(typeof mode==="undefined"||mode==="menu"||paused||
     document.body.classList.contains("photo"))return;
  /* A611 现场没处理完趣闻不插进来, 计时冻住不烧 (同拍照) */
  if(typeof __sceneGateNow==="function"&&__sceneGateNow())return;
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
  if(subj==="数学"&&before>=2&&typeof stats!=="undefined"){stats.study=Math.min(100,(stats.study||0)+2);renderStats()}
  if(subj==="语文"&&before>=2&&typeof stats!=="undefined"){stats.mood=Math.max(0,Math.min(100,(stats.mood||50)+4));renderStats()}
};
(function(){
  var grid=$("miniGrid"),body=$("miniBody"),note=$("miniNote"); if(!grid)return;
  function reward(study,mood,msg){
    var g=miniRewardApply(study,mood);
    note.textContent=msg+(g.capped?"（今天这科练够了，学力不再涨，换一科试试）":"");
    if(window.__miniWin)window.__miniWin(g.win);
    if(typeof chime==="function")chime(g.win?[659,784,988]:[330,262]); }
  function choices(list,answer,ok,bad){
    if(window.__miniBankPlay&&
       window.__miniBankPlay(window.__curMini,body,note,reward))return;
    body.innerHTML="";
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
     var n=0,btn=$("rushBtn");
     /* A634 5 秒认小游戏时钟: 切后台/被盖住冻住, 回来接着冲,
        用时也不把后台那段算进去 */
     var dl=__miniDeadline(btn,5000,function(){
       return miniTimerSettleOk(body.contains(btn),
         !$("miniOverlay").classList.contains("hidden"),
         __miniBlockingOpen())},function(){
       reward(0,1,"慢了一步，鸡腿卖完了，只剩青菜。");body.innerHTML=""});
     btn.onclick=function(){n++;btn.textContent="冲！"+n+"/"+need;
       if(n>=need){dl.cancel();
         var sec=((miniNow()-dl.start)/1000).toFixed(1);
         reward(0,8,"抢到了！"+sec+" 秒冲到窗口，鸡腿到手，排你后面的人直叹气。");body.innerHTML=""}};}],
   ["起跑反应",function(){note.textContent="各就位……预备……等按钮变金色写「跑！」再点，抢跑犯规！";
     body.innerHTML='<button class="rowbtn" id="startBtn" style="justify-content:center;font-size:18px">预备……</button>';
     var btn=$("startBtn"),go=false,t0=0;
     /* A634 等待与反应都认小游戏时钟: 后台不喊跑, 喊跑后
        切走回来反应毫秒不把后台那段算进去 */
     var dl=__miniDeadline(btn,1200+Math.random()*2200,null,function(){
       go=true;t0=miniNow();
       btn.textContent="跑！";btn.style.color="#ffd76a"});
     btn.onclick=function(){dl.cancel();
       if(!go){reward(0,-2,"抢跑了！体育老师吹哨：「回来重跑。」");}
       else{var ms=Math.round(miniNow()-t0);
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
      return k+" <b>"+v+"</b>（"+att(v)+"）<div class='bar' style='height:8px;background:rgba(255,255,255,.12);border-radius:4px;margin:3px 0 9px'><i style='display:block;height:8px;border-radius:4px;background:#ffd76a;width:"+v+"%'></i></div>"}).join("")+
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
      "<b>攻击</b>：右侧大键按下立刻出拳、连按连招、按住松手补一记重推；同学近身浮现躲闪键。打架涨麻烦值，老师近身会逮你去办公室抄课文，躲开老师过一会儿自己消。<br>"+
      "<b>骑车</b>：靠近自行车/电动车点「骑车」，摇杆上下油门刹车、左右转向，右侧竖条也能推油门，跳键变铃铛，互动键下车。<br>"+
      "<b>动作</b>：点「动作」开轮盘，挥手比心蹲坐躺、掰手腕五子棋、贴纸条整蛊都在里面；长按滑动松手即选。<br>"+
      "<b>社交</b>：走近同学浮现「夸一句/挑衅」两键（电脑 R/T），夸人涨人缘、挑衅连着来会被反推；打架三连收尾能把人推倒，他爬起来可能反击，格挡架着胳膊只能慢慢挪、躲闪是侧后闪一步，时机对了才挡得住。<br>"+
      "<b>手势</b>：按钮那半屏快速下滑蹲下、上滑起身，车在身边上滑直接上车（电脑 C 蹲）。<br>"+
      "<b>手柄</b>：左摇杆移动、右摇杆视角，X 攻击、Y 互动、B 躲闪、LT 格挡、RT 重推；十字键上开轮盘、下做 LB/RB 选的动作、左右近身夸/挑衅（麻烦值时抓握/嘲讽），左摇杆按下蹲、右摇杆按下望远镜（举镜 LB/RB 调倍率）；菜单面板十字键选、A 确认、B 返回，滑杆左右调、LB/RB 跳八项。<br>"+
      "<b>换装</b>：回自己宿舍衣柜换衣服（走读生出校门回家换），买过的都在衣柜里，风格对的圈子好感涨一点，一天记一次；衣柜边镜子还能换发型发色、戴摘帽子眼镜、背放书包。<br>"+
      "<b>买衣服理发</b>：学校里没有超市，出东校门过凤台路往南，对面有一间「服装 · 理发」真店——推门进去，16 身衣服挂在衣架上，站试衣镜前点一件就穿上身、镜子里同步变、能转身看；理发椅在店里南边，10 款发型、4 种发色、3 顶帽子都先试再买，买下进衣柜、穿回学校一直穿着（学校没校服），回宿舍衣柜镜前随便换；没付钱的试穿出店门就换回原来的。钱是零花钱，跑腿能攒。<br>"+
      "<b>主线演出</b>：六章主线每一步先去任务条指的地点当面说一段（红点），演完再做那一步的事；数值攒满了也得先演。<br>"+
      "<b>圈子地盘</b>：学霸在连廊背书角、体育生在篮球场、艺术生在艺术馆前、班干部在行政广场、普通同学在食堂前，课间他们会聚在自己地盘。关系好主动打招呼，关系差在他们地盘会被迎上来警告；挨打的人会生气或害怕，被夸的人心情好，对话选项都跟着变。<br>"+
      "<b>走读生家</b>：出东校门过凤台路，服装店南边就是家——推门进去，床能睡觉过天、衣柜镜子换装、书桌有存档本、厨房冰箱有热饭，爸妈在家时能说话。住宿生宿舍柜子边也有存档本。<br>"+
      "<b>跑腿</b>：送东西、传话、还东西（送到再回去交差）、取东西（先去地点取再送人）四种，紫点指路，一天最多 3 单。<br>"+
      "<b>课程</b>：答题科连过三关才涨等级（等级高了四关），回自己班座位坐下就能上课。<br>"+
      "<b>小地图</b>点开大地图；按钮大小、透明度、左手模式、灵敏度、布局拖动都在暂停菜单调。存档有三个本机槽，在存档面板里。",
      [{label:"知道了",fn:function(){}}]);
  });
  /* 布局拖动: 开后拖右侧按钮, 偏移记在 dataset, 双击回原位 */
  /* 布局拖动抓按钮不触发动作 (A676): 旧版拖动监听挂在按钮
     自己身上 capture+stopPropagation, 可 stopPropagation 只拦
     别节点, 同一按钮上的动作监听照样跑——抓「攻击」摆位置
     先出一拳、抓「跳」先跳一下、抓「动作」轮盘当场打开盖住
     拖动、抓「奔跑」开关翻过去 (A655 当时只免了它的连点记账,
     没拦住翻开关本身)、抓「互动/望远/夸一句/抓握」同理先
     结算一遍。现在拖动改在 document 捕获层接管: 落指在右侧
     按钮上就截断, 动作监听一律收不到; 移动/松手只认抓按钮
     的那根手指, 另一只手摇杆松手不误结束拖动也不被吞;
     松手补来的 click 同样截断不许翻开关, 双击回原位是
     dblclick 不受影响。没开拖动时全部放行, 按钮照常。 */
  /* 布局拖动认屏幕边 (A677): A676 把抓按钮不触发动作收口了,
     可偏移本身没边界——手一滑把「攻击」拖出屏幕右下角松手,
     按钮整个没了, 双击回原位也点不着它, 偏移还存进存档,
     下次打开照样没; 转屏/换小屏读档, 原来贴边的按钮同理
     跑到屏幕外。拖动时按按钮中心钳: 中心不许出画面四边
     36px 内 (按钮半径一档, 至少大半个露着抓得回来), 偏移
     是容器缩放前的数, 视觉位移要乘 hudScale 一起算。开拖动
     时再扫一遍露着的按钮, 已经跑出去的当场拉回边内。 */
  /* 布局拉回认几何变化 (A678): A677 只在开拖动时扫一遍, 可
     按钮跑出画面不止拖动一条路——转屏/窗口变小、切左手模式
     镜像、按钮放大一档、读档恢复旧偏移、藏着的夸一句/抓握
     情境键露面, 贴边的偏移都可能当场出画面, 攻击键没了要
     等玩家自己想起来开拖动才拉得回。现在拉回抽成共用一处:
     上面这些几何变化都触发扫一遍露面按钮 (藏着的量不到
     不硬算, 露面那一下再扫), 真拉回了才存偏好; 正在拖的
     时候不扫, 松手再扫, 不跟手指抢。 */
  /* 布局拖动认第二根手指 (A679): A676 让拖动在 document 捕获
     层接管、只认抓按钮的那根手指移动/松手, 可落指本身不认
     主次——正拖着「攻击」摆位置, 另一根手指 (另一只手扶屏、
     掌根蹭到) 碰到「跳」, dragBtn/dragPointerId/起点当场被
     顶掉: 攻击键晾在半路没存, 跳键跟着第二根手指跑, 第一根
     手指再动再松全被归属检查忽略, 还以为拖动断触; 第二根
     手指落在同一按钮上同理把起点重置、按钮跳一截。双击回
     原位也不认拖动中, 拖着 A 时另一只手双击 A 把偏移清零,
     下一记 move 又按旧起点算回来, 按钮来回跳。现在落指先
     吞掉不触发动作 (A676 照旧), 只有没在拖、或主指真僵死
     (1.4 秒没动静且活手指名单里也没有它, 同 A179/A180 一把
     尺) 才开始/接管拖动; 拖动中双击不插队, 松手后再双击
     照常回原位。 */
  /* 布局拖动认锁定收尾 (A680): A676–A679 把抓、拖、第二根
     手指都收口了, 可「拖到一半被锁定」没人管——一根手指按着
     「奔跑」拖, 另一根手开暂停点布局行锁定 (bl 直接翻 dragOn,
     不走 stopLayoutDrag): dragBtn 还在, 手指再动按钮照样跟
     着跑 (锁了个寂寞), 松手时 click 守卫看 dragOn 已关直接
     放行, 落到 btnRun 的 onclick 把奔跑开关翻过去 (它的
     pointerdown 被拖动吞了没登记主指, 抑制窗也没开)。回主
     菜单/换局走 stopLayoutDrag 同病另一半: dragBtn 清了可偏
     移没定住没存 (goMenu 的自动存档在收拖动之前), 松手 click
     同样放行。现在锁定/回菜单/换局都走 settleLayoutDrag 一
     处收尾: 偏移当场拉回边内并存偏好 (换局那一下不存, 进场
     中途存档会存到过渡状态, 偏移已在 dataset 上、随下一次
     自动存档走), 手指再动不再拖, 那根手指的松手与补来的
     click 认 pointerId/按钮吞掉; 同 id 新落指说明旧指早结
     束了, 吞名单当场作废不吃下一次真点。 */
  /* 布局拖动认中途几何变化 (A681): A678 让拉回认转屏/左手/
     放大, 可正拖着的那根手指不认——按着「攻击」摆位置时把
     手机转过来 (或另一只手点「横」整屏转横), fakeLand 一翻,
     pointermove 的轴映射跟着翻 (A263), 起点 dragSx/dragSy
     还是转屏前的物理坐标, 下一记 move 算出的偏移当场换轴变
     号, 按钮跳到另一边; 钳位基准 dragBase 也是落指那一刻
     的旧画面坐标, 拿它钳新画面会把按钮钳到错的边。切左手
     镜像/按钮放大一档同理基准过期 (另一只手在暂停菜单里
     点)。现在落指记一份几何快照 (转横/画面宽高/按钮缩放/
     左手), move 时发现变了先重定基准: 起点=手指现位置、
     起始偏移=按钮现偏移、钳位基准现量, 这一记 move 不套
     位移, 后面的拖动按新轴新基准接着走, 按钮不跳; 转完
     不动直接松手照旧 dragEnd 拉回存偏好。 */
  /* 布局拖动认安全区 (A682): A567 给全站做了 --sa-t/r/b/l
     安全区变量 (刘海/小横条/宿主底栏, fakeLand 轮换方向),
     默认按钮位都避着它, 可 A677 的拖动钳位只认画面四边
     36px——把「攻击」拖到画面下沿松手, 中心停在离边 36px,
     正好压进宿主底栏/小横条里大半个点不着, 拉回扫描也
     觉得它在画面内不救, 偏移还存档下次打开照样压着; 拖到
     上沿钻刘海底下、真横屏拖到左右沿贴刘海同理。现在钳位
     与拉回都认安全区: 中心至少离安全区边 36px, 整颗按钮
     露在能点的范围里; 安全区现量 (探针元素读 --sa-* 的
     计算值, fakeLand 轮换后的方向即画面方向), 宿主底栏
     中途出现/消失 (--bottom-padding 变) 触发拉回扫描,
     正拖着时几何快照带安全区签名、下一记 move 按 A681
     重定基准不跳。 */
  /* 布局拖动认按钮真半径 (A683): A682 把钳位边挪进安全区,
     可中心边距仍写死 36px, 那只是普通键的近似——攻击键
     横屏 72px、互动键 66px, 按钮大小调到大档再乘 1.18,
     真半径 42–44px, 中心停在离安全区边 36px 时仍有
     6–8px 压进刘海/底栏, 拉回扫描也觉得没出界不救;
     小档普通键真半径只有 23px, 写死 36 又白白不许贴边。
     现在每颗按钮按自己的布局尺寸×hudScale 算半径 (不用
     getBoundingClientRect 量直径: 按住时 :active 缩到 .9,
     量出来偏小、松手回弹又压边), 再加 5px 把布局模式的
     虚线描边与按钮热区一并留在能点的范围里; fakeLand
     画面轴与物理轴互换, 半径跟着换。钳位与拉回共用。 */
  /* 布局拖动认手机双点回原位 (A684): 回原位一直只挂在
     dblclick 上, 可这游戏手机是主力——iPhone 触摸双点根本
     不生成 dblclick, 拖动又在 pointerup 上 preventDefault
     截断补来的鼠标事件, 摆错位置的按钮在手机上没有回原位
     的路, 只能一根手指慢慢拖回去对齐, 偏移还存档。现在
     拖动自己认双点: 同一按钮连着两下短按 (每下 ≤300ms、
     手指没挪过 10px, 拖出去又拖回来不算点), 两下间隔
     ≤400ms、落点挨着, 第二下松手当场回原位存偏好; 电脑
     双击照旧 (双点先回、dblclick 再回一次是空转)。中途
     转屏/几何变化的那一下不算点 (A681 重定基准), 锁定/
     回菜单收尾的那根手指也不算 (A680), 开关拖动清账,
     不拿上一轮的点凑双点。 */
  /* 布局拖动认存档往返 (A685): A677 起拖动钳位只认画面
     四边, 横屏把「攻击」拖到左边缘偏移约 -720、拖到上沿
     约 -270, 都是合法位置; 可存档清洗 (04b) 与恢复偏移
     两处还钳着 A259 年代的 ±240——那时拖动还没边界,
     ±240 是防码被改后按钮飞出屏幕的唯一防线。现在拖远
     的按钮一存档/读档就被截回离默认位 240px 处, 布局
     白摆, 发给同学的码同理。防飞出早已由拉回扫描接管
     (A677/A678: 恢复完当场扫、菜单里量不到进游戏露面
     再扫、藏着的情境键露面再扫), 偏移本身只需一个
     防坏码的宽界: 合法上限约画面宽/最小 hudScale
     (桌面触摸 2560/0.85≈3012), 取 ±3200。存、读、
     清洗三处共用 layoutOffsetSave 一把尺。 */
  /* 布局拖动认跟手 (A686): 偏移是容器缩放前的数, 视觉位移
     =偏移×hudScale (A677 钳位一直这么算), 可拖动把手指的
     物理位移原样加进偏移——按钮大小调到大档 (×1.18) 拖
     100px 按钮跑 118px、越拖越甩开手指, 小档 (×0.85) 只
     跟 85px、像粘在半路, 摆到顺手位置全靠来回蹭。现在
     位移先除 hudScale 再进偏移, 视觉位移与手指 1:1 (整屏
     转横换轴照旧 A263); 缩放中途变了走 A681 重定基准,
     这一记不套位移。 */
  /* 布局拖动认左手镜像 (A687): 左手模式只镜像容器
     (CSS 把按钮簇挪到左下), 已拖好的偏移原样保留——
     右手时把「攻击」朝屏幕中间拖了 -300, 切左手容器
     本就在左边, -300 直接把按钮推出画面, A678 拉回
     扫描钳到边上并存档, 切回右手也回不到原位, 摆好
     的布局被一次切换改掉; 藏着的夸一句/抓握量不到
     拉回也救不了, 露面那一下才被钳。现在切左手
     (只认玩家点开关, 读档恢复不镜像、存的偏移本就
     是那个模式的) 把每颗按钮的横向偏移取反、纵向
     不动: 朝中间拖的切过去还是朝中间, 朝外贴边的
     还是贴外边, 切回来逐值还原; 藏着的情境键一并
     镜像。正在拖按钮时另一只手切左手, 先按 A680
     收尾定住再镜像, 那根手指的松手/click 照吞。
     轴别搞混: dx/dy 是 #app 本地坐标的 translate,
     fakeLand 整屏顺时针转 90° 后本地 +x 物理朝下、
     但画面上就是向右 (钳位/拉回一直按 dx=画面横轴
     算, A677), 左手镜像认画面左右, 两种横屏都取反
     dx、dy 不动, 不按物理轴换成 dy。 */
  /* 布局拖动认飞行按钮 (A688): 上升/下降住在 #flyBtns,
     不在 #touchBtns, 整套布局系统一直漏着它俩——开拖动
     抓「上升」摆位置, 落指没被截断, 人先往上飞; 没虚线
     描边看不出能拖; 偏移不进存档白名单、读档不恢复、
     切左手不镜像、跑出画面没人拉回; 左手模式按钮簇镜
     像到左边、摇杆挪到右边, 飞行键还留在右边压着摇杆
     上沿; 按钮大小/透明度也不管它, 大档时它还是原大
     小, 拖动跟手/钳位的缩放尺也对不上。现在十三颗键
     一张名单 (LAYOUT_BTN_IDS/SEL) 共用: 抓取/拉回/镜像/
     双点回原位/存读/清洗全认, flying 露面触发拉回扫描
     (藏着时量不到, 露面那一下再扫, 同情境键), CSS 给
     #flyBtns 同款 hudScale/hudAlpha 与左手镜像。 */
  /*__layoutDragPureStart*/
  function layoutDragGrab(dragOnNow,isTbtn){
    return !!dragOnNow&&!!isTbtn}
  function layoutDragReleaseSwallow(pendingId,pointerId){
    return pendingId!==null&&pendingId!==undefined&&
      pendingId===pointerId}
  function layoutDragClickSwallow(swallowBtnId,btnId,ageMs){
    return !!swallowBtnId&&swallowBtnId===btnId&&
      isFinite(+ageMs)&&+ageMs>=0&&+ageMs<300}
  function layoutDragStart(dragOnNow,isTbtn,busy,silentMs,alive){
    if(!layoutDragGrab(dragOnNow,isTbtn))return false;
    if(!busy)return true;
    return !alive&&isFinite(+silentMs)&&+silentMs>1400}
  function layoutDragOwns(dragPointerId,pointerId){
    return dragPointerId!==null&&dragPointerId===pointerId}
  /* A684 一下算不算「点」: 短按且手指基本没挪 (far 是
     按住期间离落点的最远距离, 拖出去又拖回来不算) */
  function layoutDragTapOk(tap){
    if(!tap||!tap.id)return false;
    var dur=+tap.upAt-(+tap.downAt);
    return isFinite(dur)&&dur>=0&&dur<=300&&
      isFinite(+tap.far)&&+tap.far>=0&&+tap.far<=10}
  /* A684 两下凑不凑成双点: 同一按钮、都是点、间隔
     ≤400ms、落点挨着 (按钮被第一下挪过就对不上) */
  function layoutDragDoubleTap(prev,next){
    if(!layoutDragTapOk(prev)||!layoutDragTapOk(next))
      return false;
    if(prev.id!==next.id)return false;
    var gap=+next.downAt-(+prev.upAt);
    if(!isFinite(gap)||gap<0||gap>400)return false;
    var dx=+next.x-(+prev.x),dy=+next.y-(+prev.y);
    return isFinite(dx)&&isFinite(dy)&&dx*dx+dy*dy<=56*56}
  /* A681 拖动中途几何变没变: 转横/宽高/缩放/左手任一变
     就要重定基准; 没快照不重定 (落指时总会记一份)。
     A682 安全区签名 (a) 也算几何: 宿主底栏中途出现,
     钳位边当场内移, 不重定基准按钮会压进底栏。 */
  function layoutDragGeomChanged(prev,next){
    if(!prev||!next)return false;
    return prev.f!==next.f||prev.w!==next.w||
      prev.h!==next.h||prev.s!==next.s||prev.l!==next.l||
      prev.a!==next.a}
  /* A682 insets 是画面方向的安全区 {t,r,b,l} (可不传,
     不传逐值同 A677 旧钳位); A683 radius 是这颗按钮的
     真半径 (数或 {x,y}, 可不传、不传同旧版 36px):
     中心至少离安全区边一个半径, 整颗按钮连描边热区
     不压刘海/小横条/宿主底栏。安全区大到两边挤没了
     (极端小窗) 就停在挤剩范围的中点, 不翻转钳。 */
  function layoutDragClamp(dx,dy,baseCx,baseCy,vw,vh,scale,insets,radius){
    dx=isFinite(+dx)?+dx:0; dy=isFinite(+dy)?+dy:0;
    var s=isFinite(+scale)&&+scale>0?+scale:1;
    if(!isFinite(+baseCx)||!isFinite(+baseCy)||
       !isFinite(+vw)||!isFinite(+vh)||+vw<=0||+vh<=0)
      return [dx,dy];
    function ins(v){return isFinite(+v)&&+v>0?+v:0}
    function rad(v){return isFinite(+v)&&+v>0?+v:36}
    var it=ins(insets&&insets.t),ir=ins(insets&&insets.r),
        ib=ins(insets&&insets.b),il=ins(insets&&insets.l);
    var rx=rad(radius&&typeof radius==="object"?radius.x:radius),
        ry=rad(radius&&typeof radius==="object"?radius.y:radius);
    var mx=Math.min(rx,Math.max(0,(+vw-il-ir)/2)),
        my=Math.min(ry,Math.max(0,(+vh-it-ib)/2));
    var cLoX=il+mx,cHiX=+vw-ir-mx,cLoY=it+my,cHiY=+vh-ib-my;
    if(cLoX>cHiX)cLoX=cHiX=(cLoX+cHiX)/2;
    if(cLoY>cHiY)cLoY=cHiY=(cLoY+cHiY)/2;
    var loX=(cLoX-baseCx)/s,hiX=(cHiX-baseCx)/s;
    var loY=(cLoY-baseCy)/s,hiY=(cHiY-baseCy)/s;
    return [Math.max(loX,Math.min(hiX,dx)),
            Math.max(loY,Math.min(hiY,dy))]}
  /* A685 偏移进出存档的宽界 (见上): 整数化+钳 ±3200,
     坏值回 0; 真防飞出靠拉回扫描, 这里只挡坏码 */
  var LAYOUT_OFFSET_MAX=3200;
  function layoutOffsetSave(v){
    if(!isFinite(+v))return 0;
    return Math.max(-LAYOUT_OFFSET_MAX,
      Math.min(LAYOUT_OFFSET_MAX,Math.round(+v)))}
  /* A686 手指物理位移换成偏移增量: 先按 fakeLand 换轴
     (本地 +x=物理向下, +y=物理向左, A263), 再除 hudScale,
     视觉位移 (增量×scale) 与手指 1:1; 坏数回 0、坏缩放
     按 1 不放大不缩小 */
  function layoutDragDelta(px,py,fake,scale){
    px=isFinite(+px)?+px:0; py=isFinite(+py)?+py:0;
    var s=isFinite(+scale)&&+scale>0?+scale:1;
    return fake?[py/s,-px/s]:[px/s,py/s]}
  /* A687 切左手横向偏移取反 (见上): 坏值回 0, 0 不带
     负号; 连取两次逐值还原, 来回切不改布局 */
  function layoutMirrorDx(dx){
    dx=isFinite(+dx)?+dx:0;
    return dx?-dx:0}
  /* A696 偏移的视觉倍率认缩放挂在哪一层: 十五颗键住在
     被 hudScale 缩放的容器里 (#touchBtns/#flyBtns/
     #binoZoom), 自己的 translate 跟着容器一起放大,
     视觉位移=偏移×hudScale (A686/A677 一直这么算);
     唯独油门滑条 thrWrap 是它自己带 transform:scale
     (A689), CSS 里 translate 属性排在 transform 之前
     应用、不吃自己的缩放, 视觉位移=偏移×1。旧版跟手/
     基准/钳位一律按 hudScale 算它: 大档 (×1.18) 拖
     100px 滑条只跟约 85px、钳位还提前停在离边一截
     处够不着边; 小档 (×0.85) 拖 100px 滑条窜约
     118px, 钳位放行到中心压进安全区、拉回扫描同
     一把错尺也救不全。现在偏移倍率一处判定: thrWrap
     按 1、其余按 hudScale (坏缩放按 1), 跟手除数/
     基准反推/钳位共用; 滑条本体大小确实被缩放,
     半径仍按 hudScale 算 (A683 不动)。 */
  function layoutOffsetScale(id,hudScale){
    if(id==="thrWrap")return 1;
    var s=+hudScale;
    return isFinite(s)&&s>0?s:1}
  /* A688 十三颗可拖键一张名单: 右侧十一颗+飞行升降两颗,
     DOM 查询认 SEL、存档清洗认 IDS, 不再各写一份漏飞行键。
     A689 油门滑条 thrWrap 是第十四颗: 它住在按钮簇外,
     拖不了/不进存档/切左手不镜像/大小透明度不管它,
     骑车时它就是右手拇指的主力, 一并入名单 (抓取时
     pointerdown 被截断, 摆位置不会顺手改油门)。
     A692 望远变焦 ＋/－ 是第十五、十六颗: 它们住在
     #binoZoom 里, 此前大小/透明度不管、拖不了、不进存档、
     切左手不镜像偏移、跑出画面没人拉回 (举镜才露面,
     露面时补一扫, 见 binoFxUpdate)。抓取截断后摆位置
     不顺手改倍率, 按住连调的 pointerdown 在捕获阶段
     就被拖动截走。 */
  var LAYOUT_BTN_IDS=["btnBino","btnRun","btnJump","btnWheel",
    "btnDodge","btnSocialGood","btnSocialBad","btnGrab",
    "btnTaunt","btnAtk","btnAct","btnDown","btnUp","thrWrap",
    "binoIn","binoOut"];
  var LAYOUT_BTN_SEL="#touchBtns .tbtn,#flyBtns .tbtn,#thrWrap,#binoZoom button";
  /* A689 回原位报名字: 油门滑条的 textContent 是「油门刹车」,
     报出来像两颗键; A692 变焦键面只有＋/－, 报符号听不懂;
     其余键面文字即名字 */
  function layoutBtnName(id,text){
    if(id==="thrWrap")return "油门滑条";
    if(id==="binoIn")return "望远放大";
    if(id==="binoOut")return "望远缩小";
    return (text||"").trim()||"按钮"}
  /* A678 哪些 body 类一变, 按钮的基准位/露面就变了;
     A688 flying 露面飞行键才量得到, 一并触发拉回 */
  var LAYOUT_PULL_KEYS=["playing","lefthand","fakeLand","land",
    "socialctx","fightctx","riding","photo","flying"];
  function layoutPullDue(prev,next){
    if(!prev||!next)return false;
    for(var i=0;i<LAYOUT_PULL_KEYS.length;i++){
      var k=LAYOUT_PULL_KEYS[i];
      if(!!prev[k]!==!!next[k])return true;}
    return false}
  /*__layoutDragPureEnd*/
  /* A685 存档侧 (__uiPrefsState/Restore 与 04b 清洗) 在
     本 IIFE 外, 偏移尺挂 window 共用一处 */
  window.__layoutOffsetSave=layoutOffsetSave;
  window.__layoutBtnIds=LAYOUT_BTN_IDS;   /* A688 04b 清洗共用名单 */
  window.__layoutBtnSel=LAYOUT_BTN_SEL;   /* A688 存读偏好在 IIFE 外, 选择器同挂 window */
  var dragOn=false,bl=$("btnLayoutDrag");
  var dragBtn=null,dragPointerId=null,dragSx=0,dragSy=0,
    dragOx=0,dragOy=0,dragBase=null;
  var dragAt=0,dragX=0,dragY=0;   /* A679 主指活动时刻与位置, 僵死接管认它 */
  var dragSwallowId=null,dragClickBtnId=null,dragClickAt=0;   /* A680 锁定收尾后待吞的松手/click */
  var dragGeom=null;   /* A681 落指时的几何快照, 中途变了重定基准 */
  var dragDownAt=0,dragDownX=0,dragDownY=0,dragFar=0,
    dragTapPrev=null;   /* A684 双点回原位: 本下按下时刻/落点/最远挪动与上一一下 */
  /* A682 安全区现量: --sa-* 是 max(env(),宿主底栏) 的
     token 流, 直接读变量拿不到数; 探针元素把四边变量
     当 padding, 计算值就是画面方向的像素 (fakeLand 时
     变量已轮换, 量到的即画面四边)。探针只建一次。 */
  var _layoutInsetProbe=null;
  function currentLayoutInsets(){
    var app=$("app");
    if(!app)return {t:0,r:0,b:0,l:0};
    if(!_layoutInsetProbe||!_layoutInsetProbe.parentNode){
      _layoutInsetProbe=document.createElement("div");
      _layoutInsetProbe.setAttribute("aria-hidden","true");
      _layoutInsetProbe.style.cssText="position:absolute;left:0;top:0;"+
        "width:0;height:0;visibility:hidden;pointer-events:none;"+
        "padding:var(--sa-t,0px) var(--sa-r,0px) "+
        "var(--sa-b,0px) var(--sa-l,0px)";
      app.appendChild(_layoutInsetProbe);
    }
    var cs=getComputedStyle(_layoutInsetProbe);
    function px(v){var n=parseFloat(v);return isFinite(n)&&n>0?n:0}
    return {t:px(cs.paddingTop),r:px(cs.paddingRight),
      b:px(cs.paddingBottom),l:px(cs.paddingLeft)};
  }
  function currentDragGeom(){
    var ins=currentLayoutInsets();   /* A682 */
    return {f:(typeof fakeLand!=="undefined"&&fakeLand)?1:0,
      w:VW(),h:VH(),
      s:parseFloat(getComputedStyle(document.documentElement)
        .getPropertyValue("--hudScale"))||1,
      l:document.body.classList.contains("lefthand")?1:0,
      a:ins.t+","+ins.r+","+ins.b+","+ins.l};}
  /* 按钮没偏移时中心在哪 (画面坐标): 现中心减偏移×缩放;
     藏着的情境键量不到 (rect 0) 返回 null 不硬算。
     A683 半径按布局尺寸算 (offsetWidth/Height 不吃
     :active 的 .9 缩放, 松手回弹不压边), ×hudScale
     再加 5px 描边/热区; fakeLand 画面 x 轴是物理 y 轴,
     宽高跟着换。 */
  function dragBaseCenter(b){
    var r=b.getBoundingClientRect();
    if(!r.width||!r.height)return null;
    var fake=typeof fakeLand!=="undefined"&&fakeLand;
    var c=joyGamePoint(r.left+r.width/2,r.top+r.height/2,
      fake,innerWidth);
    var s=parseFloat(getComputedStyle(document.documentElement)
      .getPropertyValue("--hudScale"))||1;
    var ow=b.offsetWidth||r.width/s,oh=b.offsetHeight||r.height/s;
    var os=layoutOffsetScale(b.id,s);   /* A696 偏移倍率, 半径仍用 s */
    return {x:c.x-(+(b.dataset.dx||0))*os,
            y:c.y-(+(b.dataset.dy||0))*os,scale:os,
            rx:((fake?oh:ow)/2+5)*s,
            ry:((fake?ow:oh)/2+5)*s};
  }
  function clampDragOffset(b,dx,dy,base,insets){
    if(!base)return [dx,dy];
    return layoutDragClamp(dx,dy,base.x,base.y,
      VW(),VH(),base.scale,
      insets||currentLayoutInsets(),   /* A682 认安全区 */
      {x:base.rx,y:base.ry});   /* A683 认真半径 */
  }
  /* A678 共用拉回: 扫露面按钮, 中心离安全区边不到一个
     真半径的拉回边内 (A682/A683);
     藏着的情境键量不到跳过, 它露面时 body 类变化会再触发。
     正在拖不扫 (基准是落指那一刻的), 松手 dragEnd 补扫 */
  function pullLayoutButtons(save){
    if(dragBtn)return false;
    var pulled=false;
    var insets=currentLayoutInsets();   /* A682 一扫量一次 */
    document.querySelectorAll(LAYOUT_BTN_SEL)
      .forEach(function(b){
        var base=dragBaseCenter(b); if(!base)return;
        var o=clampDragOffset(b,+(b.dataset.dx||0),
          +(b.dataset.dy||0),base,insets);
        if(o[0]!==+(b.dataset.dx||0)||
           o[1]!==+(b.dataset.dy||0)){
          b.dataset.dx=o[0];b.dataset.dy=o[1];
          b.style.translate=(o[0]||o[1])?
            o[0]+"px "+o[1]+"px":"";
          pulled=true;
        }});
    if(pulled&&save&&window.__uiPrefsChanged)
      window.__uiPrefsChanged();
    return pulled;
  }
  window.__pullLayoutButtons=pullLayoutButtons;
  /* A678 几何变化触发: 转屏/窗口尺寸、进游戏露 HUD、左手
     镜像、整屏转横、情境键露面/骑车上下、拍照进出。攒 60ms
     一起扫, 转屏落定前的中间尺寸不算数 */
  var _pullTimer=0;
  function scheduleLayoutPull(){
    if(_pullTimer)clearTimeout(_pullTimer);
    _pullTimer=setTimeout(function(){_pullTimer=0;
      pullLayoutButtons(true)},60);}
  addEventListener("resize",scheduleLayoutPull);
  addEventListener("orientationchange",scheduleLayoutPull);
  if(window.MutationObserver){
    var layoutPullSnapshot=function(){
      var o={}; LAYOUT_PULL_KEYS.forEach(function(k){
        o[k]=document.body.classList.contains(k)}); return o;};
    var _pullCls=layoutPullSnapshot();
    new MutationObserver(function(){
      var now=layoutPullSnapshot();
      if(layoutPullDue(_pullCls,now))scheduleLayoutPull();
      _pullCls=now;
    }).observe(document.body,
      {attributes:true,attributeFilter:["class"]});
    /* A682 宿主底栏出现/消失只改 --bottom-padding,
       不一定伴随 resize/body 类变化: html/body 的 style
       一变就攒一次拉回, 压进底栏的按钮当场救回来
       (按钮缩放 --hudScale 同走这条, 多扫一次无妨) */
    var _insetObs=new MutationObserver(scheduleLayoutPull);
    _insetObs.observe(document.documentElement,
      {attributes:true,attributeFilter:["style"]});
    _insetObs.observe(document.body,
      {attributes:true,attributeFilter:["style"]});
  }
  /* A680 拖到一半被锁定/回菜单/换局的统一收尾: 偏移定住
     (拉回边内+存偏好, 与正常松手 dragEnd 同一把尺), 还按着
     的那根手指记进待吞名单, 它再动不拖、松手与 click 不落
     到按钮动作上。save=false 只给换局用 (见上)。 */
  function settleLayoutDrag(save){
    if(!dragBtn)return false;
    dragSwallowId=dragPointerId;
    dragBtn=null;dragPointerId=null;dragBase=null;dragAt=0;
    dragGeom=null;dragTapPrev=null;   /* A681/A684 收尾那根手指不算点 */
    pullLayoutButtons(false);
    if(save&&window.__uiPrefsChanged)window.__uiPrefsChanged();
    return true;
  }
  /* A687 切左手镜像全部偏移 (含藏着的情境键, 它们量不到
     拉回救不了): 先收尾正在拖的 (不存, 切完左手那一下
     统一存), 再逐颗横向取反; 镜像完的拉回与存档由
     左手开关那边接着走 (A678) */
  window.__mirrorLayoutOffsets=function(){
    if(dragBtn)settleLayoutDrag(false);
    document.querySelectorAll(LAYOUT_BTN_SEL)
      .forEach(function(b){
        var dx=layoutMirrorDx(b.dataset.dx||0),
            dy=+(b.dataset.dy||0);
        if(!isFinite(dy))dy=0;
        b.dataset.dx=dx;b.dataset.dy=dy;
        b.style.translate=(dx||dy)?dx+"px "+dy+"px":"";
      });};
  function stopLayoutDrag(save){
    dragTapPrev=null;   /* A684 不拿上一轮的点凑双点 */
    if(!dragOn&&!dragBtn)return;
    dragOn=false;
    document.body.classList.remove("layoutdrag");
    $("layoutDragSt").textContent="关";
    if(dragBtn)settleLayoutDrag(save!==false);
  }
  window.__stopLayoutDrag=stopLayoutDrag;
  if(bl)bl.addEventListener("click",function(){
    /* 主菜单里 HUD 藏着摆不了按钮 (A572): 旧版在菜单设置里
       点它照样武装拖动, 进游戏右侧按钮全变成拖的、点不动。
       菜单里只许关掉已开的, 开要进游戏暂停菜单里开。 */
    if(typeof mode!=="undefined"&&mode==="menu"){stopLayoutDrag();return}
    dragOn=!dragOn; dragTapPrev=null;   /* A684 开关都清账 */
    document.body.classList.toggle("layoutdrag",dragOn);
    $("layoutDragSt").textContent=dragOn?"开":"关";
    if(dragOn){
      /* A677/A678 已经跑出屏幕的按钮开拖动就拉回来, 不拉回
         就永远抓不着它双击回原位 (共用拉回见 pullLayoutButtons) */
      pullLayoutButtons(true);
      $("pauseOverlay").classList.add("hidden");
      if(typeof closeOverlays==="function")closeOverlays();
      if(typeof toast==="function")toast("拖动布局","按住按钮拖到顺手位置，松手定住；双点按钮回原位。飞行时的上升/下降键、骑车时的油门滑条也能摆，望远变焦键开拖动就露出来摆。摆好回暂停菜单关掉锁定。");}
    else if(dragBtn)settleLayoutDrag(true);   /* A680 另一只手还按着按钮拖时锁定, 当场收尾 */
  });
  function dragTargetBtn(e){
    return e.target&&e.target.closest?
      e.target.closest(LAYOUT_BTN_SEL):null}
  document.addEventListener("pointerdown",function(e){
    var b=dragTargetBtn(e);
    /* A680 同 id 又落指说明待吞的旧指早结束了 (id 只在活指
       间唯一), 名单作废; 同按钮新落指同理作废待吞 click,
       不吃锁定后第一次真点 */
    if(dragSwallowId!==null&&e.pointerId===dragSwallowId)
      dragSwallowId=null;
    if(b&&dragClickBtnId===b.id)dragClickBtnId=null;
    if(!layoutDragGrab(dragOn,!!b))return;
    e.preventDefault();e.stopPropagation();
    /* A679 正拖着时第二根手指只吞不抢: 主指按住不动没产生
       move 时先查活手指名单 (落指这一刻名单还是上一份、不含
       新指, minCount=1, 同 A180), 名单里还在就不算僵死;
       抬手事件真丢了、1.4 秒没动静名单里也没有, 才接管,
       不让拖动永远占位点不动 */
    var _now=performance.now();
    var _alive=!!dragBtn&&typeof __liveTouches!=="undefined"&&
      typeof touchAliveNear==="function"&&
      touchAliveNear(__liveTouches,dragX,dragY,36,1);
    if(!layoutDragStart(dragOn,!!b,!!dragBtn,_now-dragAt,_alive))
      return;
    dragBtn=b;dragPointerId=e.pointerId;
    dragAt=_now;dragX=e.clientX;dragY=e.clientY;
    dragDownAt=_now;dragDownX=e.clientX;dragDownY=e.clientY;
    dragFar=0;   /* A684 */
    dragSx=e.clientX;dragSy=e.clientY;
    dragOx=+(b.dataset.dx||0);dragOy=+(b.dataset.dy||0);
    dragBase=dragBaseCenter(b);   /* A677 钳位基准, 落指量一次 */
    dragGeom=currentDragGeom();   /* A681 */
    try{b.setPointerCapture(e.pointerId)}catch(_e){}},true);
  document.addEventListener("pointermove",function(e){
    if(!dragBtn||!layoutDragOwns(dragPointerId,e.pointerId))return;
    e.preventDefault();e.stopPropagation();
    dragAt=performance.now();dragX=e.clientX;dragY=e.clientY;   /* A679 */
    /* A684 记离落点的最远挪动, 拖出去又拖回来不算点 */
    var _far=Math.hypot(e.clientX-dragDownX,e.clientY-dragDownY);
    if(_far>dragFar)dragFar=_far;
    /* A681 拖到一半转屏/切左手/放大: 起点与钳位基准都是旧
       几何的, 先按手指现位置与按钮现偏移重定, 这一记 move
       不套位移, 不然轴映射一翻按钮当场跳到另一边 */
    var _geom=currentDragGeom();
    if(layoutDragGeomChanged(dragGeom,_geom)){
      dragGeom=_geom;dragFar=999;   /* A684 转屏中途那一下不算点 */
      dragSx=e.clientX;dragSy=e.clientY;
      dragOx=+(dragBtn.dataset.dx||0);
      dragOy=+(dragBtn.dataset.dy||0);
      dragBase=dragBaseCenter(dragBtn);
      return;}
    /* A263 整屏转横时 translate 是转屏后坐标: 物理位移要换轴,
       不然手指往右拖按钮往下跑。本地 +x=物理向下, +y=物理向左。
       A686 位移除 hudScale 跟手 1:1 (缩放中途变已在上面
       重定基准, 这里 _geom.s 是现值) */
    var _d=layoutDragDelta(e.clientX-dragSx,e.clientY-dragSy,
      typeof fakeLand!=="undefined"&&fakeLand,
      layoutOffsetScale(dragBtn.id,_geom.s));   /* A696 */
    var dx=dragOx+_d[0],dy=dragOy+_d[1];
    var _o=clampDragOffset(dragBtn,dx,dy,dragBase);   /* A677 */
    dx=_o[0];dy=_o[1];
    dragBtn.dataset.dx=dx;dragBtn.dataset.dy=dy;
    dragBtn.style.translate=dx+"px "+dy+"px";},true);
  var dragEnd=function(e){
    if(!dragBtn){
      /* A680 锁定收尾后那根手指的松手: 吞掉并登记紧随其后
         的 click (click 没有可靠 pointerId, 认按钮+300ms) */
      if(layoutDragReleaseSwallow(dragSwallowId,e.pointerId)){
        dragSwallowId=null;
        var _sb=dragTargetBtn(e);
        dragClickBtnId=_sb?_sb.id:null;
        dragClickAt=performance.now();
        e.preventDefault();e.stopPropagation();}
      return;}
    if(!layoutDragOwns(dragPointerId,e.pointerId))return;
    var _btn=dragBtn;
    /* A684 双点回原位: 只有真松手算点, pointercancel 不算;
       凑成双点清账, 没凑成且这一下是点就记着等下一一下 */
    var _tap=(e.type==="pointerup"&&dragOn)?{id:_btn.id,
      downAt:dragDownAt,upAt:performance.now(),
      x:e.clientX,y:e.clientY,far:dragFar}:null;
    var _dbl=!!_tap&&layoutDragDoubleTap(dragTapPrev,_tap);
    dragTapPrev=(_tap&&!_dbl&&layoutDragTapOk(_tap))?_tap:null;
    dragBtn=null;dragPointerId=null;dragBase=null;dragAt=0;
    dragGeom=null;   /* A681 */
    e.preventDefault();e.stopPropagation();
    /* A678 拖着的时候转屏/变尺寸, 拉回攒到松手这一扫 */
    pullLayoutButtons(false);
    /* A684 回原位在拉回之后: 默认位本身贴边时不被拉回
       当场顶出新偏移, 与电脑双击同一结果 */
    if(_dbl){var _had=+( _btn.dataset.dx||0)||
        +( _btn.dataset.dy||0);
      _btn.dataset.dx=0;_btn.dataset.dy=0;
      _btn.style.translate="";
      /* A684 回没回得说一声: 静默清偏移, 摆布局的人
         不知道双点到底认没认; 本来就在原位不报 */
      if(_had&&typeof toast==="function")
        toast("已回原位","「"+layoutBtnName(_btn.id,_btn.textContent)+
          "」回到默认位置。");}
    if(window.__uiPrefsChanged)window.__uiPrefsChanged();};
  document.addEventListener("pointerup",dragEnd,true);
  document.addEventListener("pointercancel",dragEnd,true);
  /* A676 松手补来的 click 不许落到按钮 onclick 翻开关;
     dblclick 是另一个事件, 双击回原位照常 */
  document.addEventListener("click",function(e){
    var b=dragTargetBtn(e);
    /* A680 锁定收尾那根手指补来的 click 不许翻奔跑开关 */
    if(b&&layoutDragClickSwallow(dragClickBtnId,b.id,
        performance.now()-dragClickAt)){
      dragClickBtnId=null;
      e.preventDefault();e.stopPropagation();return;}
    if(!layoutDragGrab(dragOn,!!b))return;
    e.preventDefault();e.stopPropagation();},true);
  document.querySelectorAll(LAYOUT_BTN_SEL).forEach(function(b){
    b.addEventListener("dblclick",function(){
      /* A679 拖动中双击不插队: 清零会被下一记 move 按旧起点
         算回来来回跳; 松手后双击照常回原位 */
      if(!dragOn||dragBtn)return;
      dragTapPrev=null;   /* A684 电脑双击回完清账, 不留半个双点 */
      var _had=+(b.dataset.dx||0)||+(b.dataset.dy||0);
      b.dataset.dx=0;b.dataset.dy=0;b.style.translate="";
      if(_had&&typeof toast==="function")
        toast("已回原位","「"+layoutBtnName(b.id,b.textContent)+
          "」回到默认位置。");
      if(window.__uiPrefsChanged)window.__uiPrefsChanged();});
  });
})();

/* A526 恶霸鲁尼手机版融合: 敌人名字血条/抓握嘲讽/NPC状态光圈/
   场景道具拾取/任务计数HUD/指北针/化学时机/骑车竞速/放弃课程/六章故事 */
(function(){
  var foe=null,foeHp=100,foeLastHitAt=null,collect=0,holding=null;
  /* A267 敌人血条认人: 旧版每 220ms 按最近同学换 foe 并回满血,
     旁边有人走近一点血条就换人回满; 重推也永远按轻拳扣。
     现在只有真命中才由 fightAct/抓握明确报目标与轻重, 血量
     挂在同一个人身上, 认输后一段时间不再当攻击目标。 */
  window.__foeYielded=function(n){
    return !!(n&&n.__yieldUntil&&(window.__cdNow?window.__cdNow():0)<n.__yieldUntil); };
  /* A600 对手本人认人: 对话闸门放行跟对手赔不是收场,
     同行选人不把刚打完的人叫来陪逛 */
  window.__foeIs=function(n){return !!n&&foe===n};
  window.__foeHit=function(n,heavy,knock){
    if(!n||window.__foeYielded(n))return false;
    if(foe!==n){foe=n;foeHp=100}
    foeLastHitAt=window.__cdNow?window.__cdNow():0;   /* A624 脱战计时认世界时钟, 暂停不烧 */
    foeHp=Math.max(0,foeHp-((heavy?30:18)+(knock?8:0)));
    if(foeHp<=0){
      n.__yieldUntil=(window.__cdNow?window.__cdNow():0)+45000;
      if(n.__hit)n.__hit.counter=false;   /* 认输了不再爬起来反击 */
      if(typeof landmarkCaption==="function")
        landmarkCaption("",(n.name||"同学")+"摆摆手：「行行行，不打了。」围观的人散了——赢了也涨麻烦值，关系还僵了。");
      foe=null;foeHp=100;
    }
    return true;
  };
  /* A268 新游戏清敌人血条: 旧一局打到一半的人, 新一局不带伤 */
  window.__foeReset=function(){foe=null;foeHp=100;foeLastHitAt=null;
    var fb=$("foeBar"); if(fb)fb.classList.add("hidden");};
  function nearestNpc(maxD,studentsOnly){ if(typeof npcs==="undefined")return null;
    /* A564 抓握嘲讽认同层: 楼顶/屋里/天上不拽楼下墙外人的
       袖子 (旧版只量平面, 情境键还跟着冒出来) */
    if(typeof nearActSceneOk==="function"&&
       !nearActSceneOk(typeof indoor!=="undefined"&&!!indoor,
         typeof onRoof!=="undefined"&&!!onRoof,
         typeof flying!=="undefined"&&!!flying))return null;
    var best=null,bd=maxD;
    npcs.forEach(function(n){
      /* A547 倒地/认输的人不进抓握嘲讽目标: 旧版人躺平了
         还能反复拽袖子扣圈子涨麻烦, 认输了还能嘲讽刷心情。 */
      if(!n.g.visible||(studentsOnly&&n.teacher)||
         (n.__hit&&n.__hit.kind==="down")||
         Math.abs(n.g.position.y-player.position.y)>2.2||
         (window.__foeYielded&&window.__foeYielded(n)))return;
      var d=Math.hypot(n.g.position.x-player.position.x,n.g.position.z-player.position.z);
      if(d<bd){bd=d;best=n} }); return best; }
  /* 抓握 / 嘲讽 (打架情境键) */
  var gb=$("btnGrab"),tb=$("btnTaunt"),grabAt=null,tauntAt=null;
  if(gb)gb.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
    if(typeof __ride!=="undefined"&&__ride.bike)return;   /* A564 骑车不拽袖子 */
    if(mode==="menu"||paused||__anyOverlayOpen()||
       document.body.classList.contains("photo")||
       (typeof massing!=="undefined"&&massing))return;
    /* A586 举着望远镜不拽袖子: 双手占着 (同出拳一把尺) */
    if(typeof observing!=="undefined"&&observing){
      if(typeof landmarkCaption==="function")
        landmarkCaption("","双手举着望远镜呢——先放下再动手");return}
    /* A594 躺着/坐家具/半空/架格挡不拽袖子 (同社交一把尺) */
    var _gbGate=socialBodyGate(typeof pose!=="undefined"?pose:null,
      typeof airborne!=="undefined"&&!!airborne,
      typeof flying!=="undefined"&&!!flying,
      typeof __actAnim!=="undefined"&&__actAnim?__actAnim.id:null,
      !!window.__blocking);
    if(_gbGate){if(typeof landmarkCaption==="function")
      landmarkCaption("",_gbGate==="block"?"双手架着格挡呢——松开再动手":
        _gbGate==="air"?"先落地站稳，再动手":"先站起来，再动手");return}
    /* A547 抓握冷却: 连点不一抓一笔账往下扣 (A624 认世界时钟, 暂停/菜单不烧) */
    var _gNow=window.__cdNow?window.__cdNow():0;
    if(grabAt!=null&&_gNow-grabAt<1000)return;
    var n=nearestNpc(3.2,true); if(!n)return;
    grabAt=_gNow;
    /* A265 抓握要有动作: 面朝对方伸手拽袖子(绑骨/程序化双叠 grab 姿势),
       旧版只有一行字幕, 人站着不动像没点上。 */
    player.rotation.y=Math.atan2(n.g.position.x-player.position.x,
      n.g.position.z-player.position.z);
    if(window.__setActAnim)window.__setActAnim("grab",1.4);
    if(typeof landmarkCaption==="function")
      landmarkCaption("","你一把拽住"+(n.name||"同学")+"的袖子，他挣了两下没挣开：「松手！有话好好说！」");
    /* A267 结算认本人圈子: 旧版抓谁都扣普通同学, 再经 addTrouble
       包装扣一次被打者圈子, 一抓两笔账。现在只扣本人圈子一笔,
       抓握也进同一条敌人血条(轻伤)。 */
    if(window.__circleAdd)window.__circleAdd(n.circle||"普通同学",-3);
    if(window.__foeHit)window.__foeHit(n,false,false);
    addTrouble(1,"抓握");});
  if(tb)tb.addEventListener("pointerdown",function(e){e.preventDefault();e.stopPropagation();
    if(typeof __ride!=="undefined"&&__ride.bike)return;   /* A564 */
    if(mode==="menu"||paused||__anyOverlayOpen()||
       document.body.classList.contains("photo")||
       (typeof massing!=="undefined"&&massing))return;
    /* A586 举着望远镜不勾手指 (同抓握一把尺) */
    if(typeof observing!=="undefined"&&observing){
      if(typeof landmarkCaption==="function")
        landmarkCaption("","双手举着望远镜呢——先放下再动手");return}
    /* A594 躺着/坐家具/半空/架格挡不勾手指 (同抓握一把尺) */
    var _tbGate=socialBodyGate(typeof pose!=="undefined"?pose:null,
      typeof airborne!=="undefined"&&!!airborne,
      typeof flying!=="undefined"&&!!flying,
      typeof __actAnim!=="undefined"&&__actAnim?__actAnim.id:null,
      !!window.__blocking);
    if(_tbGate){if(typeof landmarkCaption==="function")
      landmarkCaption("",_tbGate==="block"?"双手架着格挡呢——松开再动手":
        _tbGate==="air"?"先落地站稳，再动手":"先站起来，再动手");return}
    /* A547 嘲讽认人+冷却: 旧版对着空气也心情 +2, 连点刷满;
       现在没人只做动作不结算, 有人也 5 秒才结算一次。 */
    var n=nearestNpc(4,true);
    if(n)player.rotation.y=Math.atan2(n.g.position.x-player.position.x,
      n.g.position.z-player.position.z);
    if(window.__setActAnim)window.__setActAnim("point",1.2);
    if(!n){
      if(typeof landmarkCaption==="function")
        landmarkCaption("","你冲空气勾勾手指：「就这？」没人理你。");
      return;
    }
    var _tNow=window.__cdNow?window.__cdNow():0;   /* A624 嘲讽冷却认世界时钟 */
    if(tauntAt!=null&&_tNow-tauntAt<5000){
      if(typeof landmarkCaption==="function")
        landmarkCaption("",(n.name||"同学")+"瞪着你：「你有完没完？」");
      return;
    }
    tauntAt=_tNow;
    if(typeof landmarkCaption==="function")
      landmarkCaption("","你冲"+(n.name||"同学")+"勾勾手指：「就这？」对方脸涨得通红，周围人起哄。");
    if(window.__circleAdd)window.__circleAdd(n.circle||"普通同学",-2);
    if(typeof stats!=="undefined"){stats.mood=Math.min(100,(stats.mood||50)+2);renderStats()}});
  /*__collectPureStart*/
  /* 收集计数条一处拼 (A558): 旧版 220ms 定时器写「收集 x/8」,
     另一个 900ms 定时器往前面拼高考倒计时, 倒计时刚拼上就被
     下一轮覆盖, A527 说的「常显」实际只闪一下; 没收集时还
     硬挂「收集 0/8」。现在一处拼完: 倒计时/收集/麻烦值谁有
     谁上, 全没有就空串藏起来。left 为 null 是漫游不显示。 */
  function taskCountText(collect,total,holding,trouble,left){
    var parts=[];
    if(typeof left==="number")parts.push("高考倒计时 "+left+" 天");
    if(collect>0||holding)parts.push("收集 "+collect+"/"+total+
      (holding?" · 手里："+holding:""));
    if(trouble>0)parts.push("麻烦值 "+trouble+"/5");
    return parts.join(" · ");
  }
  /* 道具拾取认现场 (A558): 旧版只看平面距离+|y|<3, 人在楼里
     隔着墙能把门外纸团捡走, 骑车全速碾过去也自动进手里,
     低空飞行掠过同样拾。现在室内/楼顶/飞行不拾, 骑车快过
     2.2 米/秒 (下车线同一把尺) 不弯腰, 慢下来才捡得着。 */
  function propPickupOk(dist,y,indoorNow,onRoofNow,flyingNow,rideSpeed,
      sceneReason){
    /* A603 拾取也是结算: 麻烦值/打架/计时跑没处理完, 路过
       纸团橘子不自动进手里 (纪念章 A602 早就这么认了),
       现场处理完回来捡照常 */
    return dist<1.4&&!(y>3)&&!indoorNow&&!onRoofNow&&!flyingNow&&
      !(Math.abs(rideSpeed||0)>2.2)&&!sceneReason;
  }
  /*__collectPureEnd*/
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
  /* A267 小道具收集进存档: 旧版 collect/holding 只活在这个闭包,
     关页面完成度清零; 被老师没收只清 window 变量, HUD 还写着
     手里有东西。现在状态/恢复/没收走同一处, 存档码带 got 清单。 */
  function syncProps(){
    collect=props.filter(function(p){return p.got}).length;
    window.__propCount=collect;window.__propsTotal=props.length;
    window.__holdingProp=holding;
  }
  window.__propState=function(){
    return {got:props.map(function(p,i){return p.got?i:-1})
      .filter(function(i){return i>=0}),holding:holding};
  };
  window.__propRestore=function(s){
    var got=(s&&Array.isArray(s.got))?s.got:[];
    props.forEach(function(p,i){
      p.got=got.indexOf(i)>=0; p.m.visible=!p.got; });
    holding=(s&&typeof s.holding==="string"&&s.holding)?s.holding:null;
    syncProps();
  };
  window.__propConfiscate=function(){
    var h=holding; holding=null; syncProps(); return h;
  };
  syncProps();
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
    /* 敌人血条 (A265/A267): 只认真被打中的那个人, 麻烦值>0 且
       还在近处才显示; 走远/麻烦消了/认输就收起, 不因旁边同学
       换位而换人回满。脱战 25 秒后血量才重置。 */
    var bar=$("foeBar");
    var _fighting=typeof __trouble!=="undefined"&&__trouble.v>0;
    var _foeD=foe?Math.hypot(foe.g.position.x-player.position.x,
      foe.g.position.z-player.position.z):1e9;
    /* A564 血条认同层: 人上楼顶/进楼, 楼下对手的血条不再挂着 */
    if(foe&&Math.abs(foe.g.position.y-player.position.y)>2.2)_foeD=1e9;
    if(foe&&(!foe.g.visible||_foeD>9||(foeLastHitAt!=null&&(window.__cdNow?window.__cdNow():0)-foeLastHitAt>25000))){
      foe=null;foeHp=100;_foeD=1e9;
    }
    var _showFoe=!!(foe&&_fighting&&_foeD<6.5);
    if(bar){bar.classList.toggle("hidden",!_showFoe);
      if(_showFoe){$("foeName").textContent=(foe.name||"同学")+
          (foe.circle?" · "+foe.circle:"");
        $("foeHp").style.width=foeHp+"%";}}
    /* 任务计数 HUD (A558 一处渲染, 倒计时不再被覆盖闪没;
       文字没变不写 DOM) */
    var tc=$("taskCount");
    if(tc){
      var _left=null;
      if(mode==="gao"&&typeof campaignDay==="function"){
        var _cd=campaignDay();
        if(_cd&&typeof _cd.left==="number")_left=_cd.left;
      }
      var tx=taskCountText(collect,props.length,holding,
        (typeof __trouble!=="undefined")?__trouble.v:0,_left);
      if(tc.__tx!==tx){tc.__tx=tx;tc.textContent=tx;
        tc.classList.toggle("hidden",!tx);}
    }
    /* 道具拾取 (A551 暂停/拍照不隔层拾; A558 室内隔墙/楼顶/
       飞行/骑车全速不拾, 切后台/白模同样不偷拾; A603 现场
       没处理完不拾, 与纪念章同一把尺) */
    if(!paused&&!document.hidden&&
       !document.body.classList.contains("photo")&&
       !(typeof massing!=="undefined"&&massing)){
    var _propScene=__sceneGateNow();
    props.forEach(function(p){ if(p.got)return;
      if(propPickupOk(
           Math.hypot(p.m.position.x-player.position.x,p.m.position.z-player.position.z),
           player.position.y,
           typeof indoor!=="undefined"&&!!indoor,
           typeof onRoof!=="undefined"&&!!onRoof,
           typeof flying!=="undefined"&&!!flying,
           (typeof __ride!=="undefined"&&__ride.bike)?__ride.speed:0,
           _propScene)){
        p.got=true;p.m.visible=false;holding=p.name;syncProps();
        if(window.__dailyMark)window.__dailyMark("prop");
        if(typeof toast==="function")toast("捡到"+p.name,
          "收集 "+collect+"/"+props.length+"。校园小道具，拿着玩别乱扔——砸到人涨麻烦值。");
        if(collect>=props.length)
          delayedToast("收集齐了","八个小道具全找到，校园边边角角你都摸熟了。",900,null,true);   /* A629 回菜单攒着补播, 不在藏起的 HUD 里烧掉 */
      }});}
    /* 状态光圈 (A265 低打扰): 只标最近的同学(社交/打架对象)和
       麻烦值>0 时最近的老师(要躲的人)。旧版最近 14 人脚下全是
       绿圈红圈, 校园像开了调试模式; 顺带省掉每 220ms 全员排序。 */
    if(typeof npcs!=="undefined"&&rings.length){
      var nearStu=null,nearTea=null,ds=1e9,dt2=1e9;
      for(var _ri=0;_ri<npcs.length;_ri++){var x=npcs[_ri];
        if(!x.g.visible)continue;
        if(Math.abs(x.g.position.y-player.position.y)>2.2)continue;   /* A564 光圈不标隔层的人 */
        var dd=Math.hypot(x.g.position.x-player.position.x,
          x.g.position.z-player.position.z);
        if(x.teacher){if(dd<dt2){dt2=dd;nearTea=x}}
        else if(dd<ds){ds=dd;nearStu=x}}
      var marks=[];
      /* A267 黄圈跟真对手走, 不是跟最近同学走 */
      if(_showFoe)marks.push([foe,0xffd76a]);
      else if(nearStu&&ds<7)marks.push([nearStu,0x53d769]);
      if(_fighting&&nearTea&&dt2<26)marks.push([nearTea,0xe8402c]);
      rings.forEach(function(r,i){ var mk=marks[i];
        if(!mk){r.visible=false;return}
        r.visible=true; r.position.x=mk[0].g.position.x;
        r.position.z=mk[0].g.position.z;
        r.material.color.setHex(mk[1]); });
    }
  },220);
  /* 化学时机 + 骑车竞速小游戏 */
  var grid=$("miniGrid"),body=$("miniBody"),note=$("miniNote");
  if(grid&&body&&note){
    function reward(study,mood,msg){
      var g=miniRewardApply(study,mood);
      note.textContent=msg+(g.capped?"（今天这科练够了，学力不再涨，换一科试试）":"");
      if(window.__miniWin)window.__miniWin(g.win);
      if(typeof chime==="function")chime(g.win?[659,784,988]:[330,262]); }
    var MORE=[
     ["化学时机",function(){window.__curMini="化学实验";
       note.textContent="滴定管一滴一滴落，溶液变粉的瞬间点「停」！停在金色区最准。";
       body.innerHTML='<div class="timingTrack" style="height:16px;background:linear-gradient(90deg,#3a4a6a 38%,#ffd76a 46%,#ffd76a 54%,#3a4a6a 62%);border-radius:8px;position:relative"><i id="chemMark" style="position:absolute;top:-3px;width:4px;height:22px;background:#fff;left:0"></i></div><button class="rowbtn" id="chemBtn" style="justify-content:center;margin-top:10px">停！</button>';
       var mark=$("chemMark"),pos=0,dir=1;
       var iv=setInterval(function(){
         if(!document.body.contains(mark)){clearInterval(iv);return}   /* A551 */
         if(__miniHeldNow())return;   /* A634 滴定标记看不见不走 */
         pos+=dir*1.9;if(pos>98||pos<0)dir*=-1;mark.style.left=pos+"%"},16);
       $("chemBtn").onclick=function(){clearInterval(iv);
         var hit=pos>44&&pos<56;
         reward(hit?2:0,hit?5:-1,hit?"刚好变粉，滴定终点！化学老师说这手稳。":"过头了，溶液颜色太深，重新滴。");
         body.innerHTML=""};}],
     ["骑车竞速",function(){window.__curMini="投篮";
       note.textContent="绕操场一圈：左右脚交替踩！6 秒内左右交替点满 24 下，点错边不算。";
       body.innerHTML='<div style="display:flex;gap:10px"><button class="rowbtn" id="pedL" style="flex:1;justify-content:center;font-size:18px">左脚</button><button class="rowbtn" id="pedR" style="flex:1;justify-content:center;font-size:18px">右脚</button></div><div id="pedN" style="text-align:center;margin-top:8px">0/24</div>';
       var n=0,side="L";
       var pedEl=$("pedN");
       /* A551 认自己那局的元素, A574 再认面板还开着、上面没叠
          事件面板; A634 6 秒认小游戏时钟, 切后台/被盖住冻住
          回来接着踩, 用时不算后台那段, 超时不被盖住吞掉 */
       var dl=__miniDeadline(pedEl,6000,function(){
         return miniTimerSettleOk(pedEl&&document.body.contains(pedEl),
           !$("miniOverlay").classList.contains("hidden"),
           __miniBlockingOpen())},function(){
         reward(0,1,"差一截，腿先酸了。慢慢骑也到终点。");body.innerHTML=""});
       function pedal(s){ if(s!==side)return; side=(s==="L"?"R":"L"); n++;
         $("pedN").textContent=n+"/24";
         if(n>=24){dl.cancel();
           var sec=((miniNow()-dl.start)/1000).toFixed(1);
           reward(0,8,"冲线！"+sec+" 秒绕完一圈，体育生在旁边喊：「可以啊！」");body.innerHTML=""} }
       $("pedL").onclick=function(){pedal("L")};
       $("pedR").onclick=function(){pedal("R")};}]
    ];
    MORE.forEach(function(g){var b=document.createElement("button");
      b.className="choice";b.textContent=g[0];b.onclick=g[1];grid.appendChild(b)});
  }
  /* 放弃课程: 二次确认弹窗 */
  var q=$("btnMiniQuit");
  if(q)q.addEventListener("click",function(){
    /* A551 没选科/这节已结算时 body 是空的, 旧版照样能「放弃」,
       还 40% 涨麻烦值——没上课也算逃课。现在没在上的课不放弃。 */
    if(!body||!body.children.length){
      q.dataset.armAt="";q.textContent="放弃这节课";
      note.textContent="还没开始上课。先选一科，或者点「回校园」。";
      return;
    }
    /* A574 武装记时刻: 确认完立刻开新局再武装, 上一轮的
       3 秒定时器不许把这一轮的确认提前解除 */
    var _now=performance.now();
    /* A639 双击第二下先等看清「真放弃？」: 不执行也不重新
       武装, 原来的 3 秒时限照样走 */
    if(+(q.dataset.armAt||0)>0&&_now-+(q.dataset.armAt||0)<400)return;
    if(miniQuitArmValid(+(q.dataset.armAt||0),_now)){
      q.dataset.armAt="";q.textContent="放弃这节课";
      if(body)body.innerHTML="";
      note.textContent="这节课先放弃了。老师没说什么，下节课再来——逃课多了麻烦值会涨。";
      if(typeof addTrouble==="function"&&Math.random()<.4)addTrouble(1,"逃课");
    }else{q.dataset.armAt=String(_now);q.textContent="真放弃？再点一次确认";
      setTimeout(function(){
        if(+(q.dataset.armAt||0)===_now){
          q.dataset.armAt="";q.textContent="放弃这节课"}},3000);} });
  /* A635 武装后切后台回来, 3 秒早过、按钮还写「真放弃」:
     回前台当场刷回, 点下去不再是假确认 */
  if(q)window.__miniQuitArmRefresh=function(){
    var at=+(q.dataset.armAt||0);
    if(at&&typeof armStaleOnReturn==="function"&&
       armStaleOnReturn(at+3000,performance.now())){
      q.dataset.armAt="";q.textContent="放弃这节课"}};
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
  /* 倒计时牌进任务计数 HUD (A527): A558 起由收集计数条一处
     渲染 (taskCountText), 旧版这里 900ms 往前拼、那边 220ms
     覆盖, 倒计时只闪一下, 且 campaign.day 越界时直接不显示。 */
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
      (window.__shopCounts?("衣柜：衣服 "+window.__shopCounts().o+"/"+
        window.__shopCounts().oMax+" 身 · 发型 "+window.__shopCounts().h+"/"+
        window.__shopCounts().hMax+" 款 · 发色 "+window.__shopCounts().c+"/"+
        window.__shopCounts().cMax+" · 帽子 "+window.__shopCounts().a+"/"+
        window.__shopCounts().aMax+" 顶"+
        (window.__shopCounts().spent?" · 逛街累计 ¥"+window.__shopCounts().spent:"")+
        "（出东校门逛街添置）<br>"):"")+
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
        x.onclick=function(){
          var g=miniRewardApply(o[1]?2:0,o[1]?4:-2);
          note.textContent=o[2]+(g.capped?"（今天数学练够了，学力不再涨）":"");
          if(window.__miniWin)window.__miniWin(o[1]); body.innerHTML=""; };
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
/* 名册面板与改名在 06b (全员可改+名牌同步, A574 删掉这里
   只给前 6 人、名字不转义的旧入口, 免得两套逻辑各改各的) */

/* A531 方案v3落地: 每日任务链真追踪/第一小时里程碑/名场面相册真存图/
   结局收集真记录 (a252 只有面板文案, 这轮全部做成机制) */
window.__daily={key:"",mini:false,talk:false,prop:false,rewarded:false,apologyDay:""};
window.__dailyBy={};   /* A562 高三/漫游两本账同存, 切模式不顶掉 */
window.__mile={talk:false,mini:false,prop:false,photo:false,trouble:false,bike:false};
window.__album=[]; window.__endings={};
/*__dailyKeyPureStart*/
/* 每日任务链的日期键 (A546): 高三键旧版只认 campaign.day,
   不带复读轮次——复读第一天和上一世同一天撞键, 任务链
   沿用上一世的完成状态不刷新、奖励也领不了; 跑腿/课程
   防刷的 dayKey 早就带 repeat, 这里对齐同一把尺。 */
function dailyKeyFor(modeName,repeat,day,roamDate){
  return modeName==="gao"?"gao"+(repeat||0)+"-"+day:"roam"+roamDate}
/*__dailyKeyPureEnd*/
function __dailyKey(){
  var d=new Date();
  try{ if(typeof mode!=="undefined"&&mode==="gao"&&typeof campaign!=="undefined"&&campaign)
    return dailyKeyFor("gao",campaign.repeat,campaign.day,""); }catch(_e){}
  return dailyKeyFor("roam",0,0,
    d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate());
}
function __dailySync(){ var k=__dailyKey();
  if(!window.__dailyBy||typeof window.__dailyBy!=="object")window.__dailyBy={};
  if(window.__daily&&window.__daily.key&&
     !window.__dailyBy[window.__daily.key])
    window.__dailyBy[window.__daily.key]=window.__daily;
  window.__daily=ledgerEntry(window.__dailyBy,k,
    {key:k,mini:false,talk:false,prop:false,rewarded:false,apologyDay:""});
  window.__daily.key=k;
}
window.__dailySync=__dailySync;   /* A562 道歉判定先同步再读账 */
/* A610 每日任务链奖励认现场: 第三件常是跟对手赔不是/跟
   老师道歉那句认真话, 旧版心情+6/五圈各+3/信任+2 当场
   就发, 人还被盯着、对手还没处理完。现在三件进度照记,
   奖励先攒着, 处理完现场补发; rewarded 不提前写, 存档读
   回来三件齐了没领奖也能在进场时补上。重试认准账本对象,
   切模式两本账各自等、读档换账本旧重试不串局。 */
var __dailyRewardRetries={};
function __dailyRewardTry(ledger){
  if(!ledger||window.__daily!==ledger)return;
  var n=(ledger.mini?1:0)+(ledger.talk?1:0)+(ledger.prop?1:0);
  if(n<3||ledger.rewarded)return;
  /* A633 任务链奖励认看得见: 第三件常是小游戏过关,
     旧版奖励在小游戏面板还开着时就结了, 铃在面板后
     响、urgent 提示排进队列; 现场刚处理完开地图/切
     后台同理, 后台铃还唤醒音频图。现在菜单攒着进场
     补结 (enterGame 的 __dailyRewardCheck, 不空转),
     被盖着先等, 关面板/退拍照/回前台再结。 */
  var _wait=typeof __autoSettleWaitNow==="function"?
    __autoSettleWaitNow("daily"):"show";
  if(_wait==="stash")return;
  if(_wait==="wait"){
    var _retry=__dailyRewardRetries[ledger.key];
    if(!_retry||_retry.ledger!==ledger){
      if(_retry)clearTimeout(_retry.timer);
      __dailyRewardRetries[ledger.key]={ledger:ledger,
        timer:setTimeout(function(){
          delete __dailyRewardRetries[ledger.key];
          __dailyRewardTry(ledger);
        },700)};
    }
    return;
  }
  ledger.rewarded=true;
  if(typeof stats!=="undefined"){stats.mood=Math.min(100,(stats.mood||50)+6);
    /* A267 人缘是五圈派生值: 五圈各 +3, 平均正好 +3, 不再直写被覆盖 */
    if(window.__circleAdd)["学霸","体育生","艺术生","班干部","普通同学"]
      .forEach(function(c){window.__circleAdd(c,3)});
    if(typeof renderStats==="function")renderStats();}
  window.__trust=Math.min(100,(window.__trust||60)+2);
  if(typeof chime==="function")chime([659,784,988,1319]);
  if(typeof toast==="function")toast("今日任务链完成 3/3","心情 +6 · 人缘 +3 · 老师信任 +2。这一天没白过。",true);
}
window.__dailyRewardCheck=function(){
  if(typeof mode==="undefined"||mode==="menu")return;
  __dailySync(); __dailyRewardTry(window.__daily);
};
window.__dailyMark=function(kind){
  __dailySync();
  var labels={mini:"上课小游戏过关一科",talk:"和同学认真说一次话",prop:"收集一个校园小道具"};
  if(kind in window.__mile)window.__mile[kind]=true;
  if(!(kind in labels))return;
  var was=!!window.__daily[kind];
  window.__daily[kind]=true;
  var n=(window.__daily.mini?1:0)+(window.__daily.talk?1:0)+(window.__daily.prop?1:0);
  if(n>=3&&!window.__daily.rewarded){
    __dailyRewardTry(window.__daily); return;
  }
  if(was||n>=3)return;
  if(typeof toast==="function")
    toast("今日任务 "+n+"/3","✓ "+labels[kind]+"。还差 "+(3-n)+" 件，暂停菜单「第一小时」能看进度。");
};
/*__albumPureStart*/
/* 名场面相册认实话 (A575): 相册满 12 张再拍, 旧版 unshift 后
   直接截断, 最旧一张静默没了、按钮还只报「已存入（12 张）」,
   面板里也没有删照片的入口, 想腾地方只能等它被顶掉。现在
   顶掉明说、面板里每张能删; 本机恢复的图片只认自己截的
   data:image base64 (旧版只验前缀, 带引号的字符串能拼进
   缩略图 src 的 innerHTML); 下载文件名里的斜杠等字符洗掉,
   不然地点名带 / 时浏览器把文件名截成目录。 */
function albumEvictNote(lenBefore,cap){
  return lenBefore>=cap?"，最旧一张被顶掉了":""}
function albumImgOk(s){
  return typeof s==="string"&&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)}
function albumFileName(place){
  var clean=String(place||"").replace(/[\\/:*?"<>|\s]+/g,"-")
    .replace(/^-+|-+$/g,"").slice(0,24);
  return "新郑二中名场面-"+(clean||"校园")+".jpg"}
/* 不可逆操作二次确认 (A577): 存档槽覆盖/读取/清空早有武装
   确认 (A573), 可粘码读档一点就换掉当前这一局、相册「删掉」
   紧贴缩略图一点照片就没了、请进校园的同学一点就送走 (再请
   回来得重新粘码)——三处都是误点不可逆。现在同一把尺: 第一
   下只武装 (按钮变「确认…」), 同一个目标在时限内再点才真做,
   换目标/超时/关面板都解除。 */
function armConfirmPlan(armedKey,key,now,until,armedAt){
  if(!(armedKey!==null&&armedKey!==undefined&&
    armedKey===key&&isFinite(+now)&&isFinite(+until)&&
    +now<+until))return "arm";
  /* A639 二次确认认看清: 长按回车 A638 已不连发, 可双击/
     连点还是两下 click——第一下武装、第二下紧跟着就「确认
     覆盖/确认删掉」真做了, 人还没看清按钮变了字。武装后
     400ms 内的第二下只等 (wait: 不执行也不重新武装, 时限
     照原样走), 看清了再点才算确认; 没记武装时刻的旧调用
     照旧直接 do。 */
  if(armedAt!==null&&armedAt!==undefined&&
    isFinite(+armedAt)&&+now-+armedAt<400)
    return "wait";
  return "do"}
/* 二次确认认看得见 (A635): 武装确认的解除全靠裸 setTimeout,
   iOS 切去微信定时器整段停摆——武装「确认覆盖」后切走十秒
   回来, 5 秒时限早过了, 按钮还写着「确认覆盖」, 点下去
   armConfirmPlan 判超时不执行、只是重新武装, 标签骗人;
   删照片/送走同学/粘码读档/放弃小游戏同一把旧尺。离开了
   确认就该失效 (冻结延长等于回来误点真删), 回前台当场
   把过期的武装清掉、标签刷回原样并明说没确认。没过期
   (快速切回来) 照常有效, 定时器接着走。 */
function armStaleOnReturn(until,now){
  return isFinite(+until)&&+until>0&&isFinite(+now)&&+now>=+until}
/*__albumPureEnd*/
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
        delayedToast("结局收集 "+got+"/4","解锁「"+pair[1]+"」"+(got>=4?"，四种人生都过了一遍。":"，多周目把剩下 "+(4-got)+" 种也过一遍。"),600,null,true);}   /* A629 同上 */
      return orig.apply(this,arguments); };
  });
  /* 说话 -> 任务链 (A551): 旧版 talkNPC 一打开就记「认真说一次
     话」, 点开对话选「先走了」也算, 和 A211「打开就走不算认真
     说过话」自相矛盾。现在记账挪到真选了聊法那一刻: 普通对话
     选项 (04a choice)、林小满 (crushAdd)、名册选项与老师道歉
     (06b) 各自在选择结算时 __dailyMark("talk")。 */
  /* 名场面相册: 拍照模式里多一个「存入相册」键, 真截当前画面存缩略图 */
  var capBtn=document.createElement("button");
  capBtn.id="albumCap"; capBtn.textContent="存入名场面相册";
  /* A567: 挂进 #app 跟画面一起转 (旧版挂 body, 假横屏时它还竖着
     躺在物理左上角, 跟转过来的画面对不上); 位置认 --sa-* 四边。 */
  capBtn.style.cssText="position:fixed;z-index:40;left:calc(14px + var(--sa-l));top:calc(12px + var(--sa-t));"+
    "background:rgba(10,18,34,.55);border:1px solid rgba(232,192,122,.65);color:#e8c07a;"+
    "border-radius:18px;padding:7px 14px;font-size:12px;display:none;touch-action:none";
  ($("app")||document.body).appendChild(capBtn);
  new MutationObserver(function(){
    var _photoOn=document.body.classList.contains("photo");
    capBtn.style.display=_photoOn?"block":"none";
    /* 存图键认连点 (A652): A648 给拍照层记账只记了右上角
       「退出拍照」, 左上角这颗存图键漏了——暂停里双击
       「拍照模式」第二下、或刚进拍照手还没停稳点到左上,
       还没看清取景就当场拍一张存进相册, 满 12 张还顶掉
       最旧一张。进拍照同样给它记账, 露面 300ms 内指针
       连点不算数, 同一把尺 (键盘回车照常不拦)。 */
    if(_photoOn&&window.__ctxRestamp)window.__ctxRestamp(["albumCap"]);
  }).observe(document.body,{attributes:true,attributeFilter:["class"]});
  capBtn.addEventListener("click",function(){
    /* A652 藏着不结算: 键还留着键盘焦点时退出拍照, 回车
       还能隔层触发存图 (同事件面板藏起来的旧按钮 A229) */
    if(!document.body.classList.contains("photo"))return;
    try{
      renderer.render(scene,camera); /* 无 preserveDrawingBuffer: 同帧渲染后立刻取图 */
      var src=renderer.domElement, cv=document.createElement("canvas");
      var w=480,h=Math.max(1,Math.round(480*src.height/src.width));
      cv.width=w; cv.height=h;
      cv.getContext("2d").drawImage(src,0,0,w,h);
      var place=(($("place")||{}).textContent||"").trim()||"校园";
      var _evict=albumEvictNote(window.__album.length,12);
      window.__album.unshift({img:cv.toDataURL("image/jpeg",.82),place:place,
        when:new Date().toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})});
      if(window.__album.length>12)window.__album.length=12;
      window.__mile.photo=true;
      /* A575 拍完立刻落盘, 不等 10 秒自动存档 (关页面/切后台
         的 pagehide 也会存, 这里先存一份更稳); 满了顶掉最旧
         一张明说, 不静默丢照片。 */
      var _sv=window.__autoSave?window.__autoSave():null;
      /* A576 本机存不下就如实说: 旧版照片只活在内存也报
         「已存入」, 关页面才发现没了 */
      capBtn.textContent=_sv===false?
        "这张没存上，本机存储满了":
        (typeof window.__albumStored==="number"&&
         window.__albumStored<window.__album.length)?
        "已拍下，本机只存住最新 "+window.__albumStored+" 张":
        "已存入相册（"+window.__album.length+" 张"+_evict+"）";
      /* A652 双击这颗键不存两张: 以为没点上连点第二下,
         旧版同机位再存一张一样的, 满册还把最旧一张顶掉。
         存上了就重新记账, 300ms 内连点不算数; 换个机位
         真想再拍一张, 看清「已存入」再点照常。拍失败
         明说「再点一次」那条不记账, 立刻重试照常。 */
      if(window.__ctxRestamp)window.__ctxRestamp(["albumCap"]);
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
      "<b>名场面相册</b>（<span id='albumCount'>"+window.__album.length+"</span>/12）：拍照模式（P）左上角点「存入名场面相册」真截屏存图，点缩略图下载原图发同学，不想要的点「删掉这张」再确认一次腾地方（满 12 张再拍会顶掉最旧一张）。<br>"+
      "<span id='albumGrid'></span>"+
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
        /* A575 分享卡复制认实话: 旧版剪贴板被拦 (微信内嵌/
           沙箱) 也照报「已复制」, 粘出来是上一段旧文字。
           与存档码/留言同一条路: API -> 临时框兜底 -> 都
           不行就把原文摆出来长按手动复制, 不假报成功。 */
        function _done(){if(typeof toast==="function")
          toast("分享卡已复制","粘贴发给同学，角色码在存档面板里能互访。")}
        function _fail(){
          if(typeof showEvent==="function")showEvent("分享卡没复制上",
            "浏览器拦了自动复制，长按下面这段手动复制也一样：<br>"+
            "<textarea class='txtin' id='shareCardTx' rows='4' readonly>"+
            escHtml(tx)+"</textarea>",
            [{label:"知道了",id:"evShareOk",fn:function(){}}]);
          else if(typeof toast==="function")
            toast("分享卡没复制上","浏览器拦了自动复制。");}
        if(navigator.clipboard&&navigator.clipboard.writeText)
          navigator.clipboard.writeText(tx).then(_done,function(){
            if(typeof copyTextFallback==="function"&&
               copyTextFallback(tx))_done(); else _fail();});
        else if(typeof copyTextFallback==="function"&&
                copyTextFallback(tx))_done();
        else _fail();}},
      {label:"知道了",fn:function(){}}]);
    /* 相册格子一处渲染 (A575): 点图下载、点「删掉」删这一张
       并立刻落盘, 删完重渲染下标不错位; 清单占位 (换设备
       粘码只有地点没图片, A257) 同样能删。 */
    var __albumDelArm=null,__albumDelTimer=0;
    function renderAlbumGrid(){
      var grid=$("albumGrid"); if(!grid)return;
      var cnt=$("albumCount");
      if(cnt)cnt.textContent=window.__album.length;
      grid.innerHTML=window.__album.length?
        window.__album.map(function(a,i){
          /* A577 删图二次确认: 「删掉」紧贴缩略图, 想点图下载
             手指偏一点照片就没了还找不回来。第一下只武装。 */
          var armed=__albumDelArm&&__albumDelArm.i===i&&
            Date.now()<__albumDelArm.until;
          var del="<button id='albumDel"+i+"' data-album-del='"+i+"' style='display:block;width:100%;margin-top:3px;background:"+
            (armed?"rgba(255,120,100,.18)":"none")+
            ";border:1px solid "+(armed?"rgba(255,154,138,.8)":"rgba(232,192,122,.45)")+
            ";color:"+(armed?"#ff9a8a":"#e8c07a")+
            ";border-radius:6px;padding:3px 0;font-size:11px;cursor:pointer'>"+
            (armed?"确认删掉？":"删掉这张")+"</button>";
          if(!a.img)return "<span style='display:inline-block;width:31%;margin:2px 1%;vertical-align:top;font-size:12px'><span style='display:block;padding:14px 0;text-align:center;border:1px dashed rgba(232,192,122,.5);border-radius:8px'>"+escHtml(a.place)+"<br><small>"+escHtml(a.when)+" · 图在原设备</small></span>"+del+"</span>";
          /* A710 缩略图认按钮: 旧版是可点 img, 键盘 Tab/方向键与
             手柄焦点名单都选不到它, 读屏也只剩 title。改真按钮
             包图, id/data-album 原样留给 A674 连点记账与下载
             处理; 图本身 alt 留空, 按钮 aria-label 说清下载哪张。 */
          return "<span style='display:inline-block;width:31%;margin:2px 1%;vertical-align:top'>"+
            "<button type='button' id='albumImg"+i+"' data-album='"+i+"' title='"+escHtml(a.place)+" "+escHtml(a.when)+
            "' aria-label='下载名场面照片："+escHtml(a.place)+" "+escHtml(a.when)+"'>"+
            "<img src='"+a.img+"' alt=''></button>"+del+"</span>";
        }).join("")+"<br>"
        :"<small>相册还空着——雪夜、晚霞、跑操方阵，先去拍一张。</small><br>";
      grid.querySelectorAll("[data-album]").forEach(function(im){
        im.onclick=function(){ var a=window.__album[+im.dataset.album];
          if(!a||!a.img)return;
          var lk=document.createElement("a"); lk.href=a.img;
          lk.download=albumFileName(a.place); lk.click(); }; });
      grid.querySelectorAll("[data-album-del]").forEach(function(b){
        b.onclick=function(){
          var i=+b.dataset.albumDel;
          if(!(i>=0&&i<window.__album.length))return;
          var _delPlan=armConfirmPlan(__albumDelArm&&__albumDelArm.i,i,
              Date.now(),__albumDelArm&&__albumDelArm.until,
              __albumDelArm&&__albumDelArm.at);
          if(_delPlan==="wait")return;   /* A639 双击第二下先等看清 */
          if(_delPlan!=="do"){
            var _delNow=Date.now();
            __albumDelArm={i:i,at:_delNow,until:_delNow+3500};
            if(__albumDelTimer)clearTimeout(__albumDelTimer);
            __albumDelTimer=setTimeout(function(){
              __albumDelArm=null; __albumDelTimer=0;
              renderAlbumGrid(); },3500);
            renderAlbumGrid(); return; }
          __albumDelArm=null;
          if(__albumDelTimer){clearTimeout(__albumDelTimer);
            __albumDelTimer=0}
          window.__album.splice(i,1);
          if(window.__autoSave)window.__autoSave();
          renderAlbumGrid(); }; });
      albumGridRestamp();   /* A646 露着重画重新记账 */
    }
    setTimeout(renderAlbumGrid,60);
    /* A635 删图武装后切后台回来, 3.5 秒早过、按钮还写
       「确认删掉？」: 回前台清掉过期武装重渲染 (每次打开
       面板覆盖登记, 不叠监听) */
    window.__albumArmRefresh=function(){
      if(__albumDelArm&&typeof armStaleOnReturn==="function"&&
         armStaleOnReturn(__albumDelArm.until,Date.now())){
        __albumDelArm=null;
        if(__albumDelTimer){clearTimeout(__albumDelTimer);
          __albumDelTimer=0}
        if($("albumGrid"))renderAlbumGrid(); }};
  });
})();

/* A254 恶霸鲁尼化系统进存档: 圈子/课程/麻烦/信任/每日/里程碑/结局/名册名
   以前只活内存, 刷新全清零; 现在进存档码 + localStorage 自动存档。 */
window.__bullyState=function(){
  if(window.__daily&&window.__daily.key){
    if(!window.__dailyBy||typeof window.__dailyBy!=="object")window.__dailyBy={};
    window.__dailyBy[window.__daily.key]=window.__daily;
  }
  return {circles:window.__circles||null,subjLv:window.__subjLv||null,
    trouble:(typeof __trouble!=="undefined")?__trouble.v:0,
    trust:window.__trust,daily:window.__daily||null,
    dailyBy:window.__dailyBy||null,mile:window.__mile||null,
    endings:window.__endings||null,
    props:window.__propState?window.__propState():null,
    roster:(window.__roster||[]).map(function(r){return r.name})};
};
/*__bullyRestorePureStart*/
/* 读档不串上一局 (A549): 旧码没有 circles/subjLv 时清洗回
   空表, 旧版恢复只覆盖码里有的键——上一局刷满的圈子和
   课程等级原样留着, syncSocial 还把人缘改成上一局的平均,
   读个旧档等于继承上一世。缺的键回默认 (圈子 50/课程 0),
   码里多出的陌生键不认。结局/完成度是跨周目收集, 读档
   取并集不清空 (与新游戏保留、相册保留同一规矩)。 */
function bullyMapRestore(keys,def,saved,lo,hi,intOnly){
  var out={},src=(saved&&typeof saved==="object")?saved:{};
  (keys||[]).forEach(function(k){
    var v=+src[k];
    out[k]=isFinite(v)?Math.max(lo,Math.min(hi,intOnly?v|0:v)):def;
  });
  return out;
}
function flagUnion(cur,saved){
  var out={},k;
  [cur,saved].forEach(function(src){
    if(!src||typeof src!=="object")return;
    for(k in src)if(src[k])out[k]=true;
  });
  return out;
}
/*__bullyRestorePureEnd*/
window.__bullyRestore=function(b){
  if(!b||typeof b!=="object")return;
  if(window.__circles)window.__circles=bullyMapRestore(
    Object.keys(window.__circles),50,b.circles,0,100,false);
  if(window.__subjLv)window.__subjLv=bullyMapRestore(
    Object.keys(window.__subjLv),0,b.subjLv,0,5,true);
  if(typeof __trouble!=="undefined"){
    __trouble.v=Math.max(0,Math.min(5,b.trouble|0));
    __trouble.cool=0;   /* A269 衰减倒数不带上一局的残值 */
    renderTroubleTag(); /* A269 带着麻烦值读档, 顶部标签要露面 */
  }
  if(isFinite(+b.trust))window.__trust=Math.max(0,Math.min(100,+b.trust));
  /* A562 双本账读档: 旧码只有 daily 一本, 播种进账本照常认;
     新码两本都在, 当前本以账本里那份为准。 */
  window.__dailyBy=(b.dailyBy&&typeof b.dailyBy==="object")?b.dailyBy:{};
  if(b.daily&&typeof b.daily==="object"){
    window.__daily=(b.daily.key&&window.__dailyBy[b.daily.key])||
      b.daily;
    if(window.__daily.key)
      window.__dailyBy[window.__daily.key]=window.__daily;
  }else window.__daily={key:"",mini:false,talk:false,prop:false,
    rewarded:false,apologyDay:""};
  if(b.mile&&typeof b.mile==="object")window.__mile=b.mile;
  window.__endings=flagUnion(window.__endings,b.endings);
  if(window.__propRestore)window.__propRestore(b.props||null);
  if(Array.isArray(b.roster)&&window.__roster){
    /* A569 旧存档改过名的熟悉度还在默认名下 (改名迁移是这批
       才有的): 按名册顺序认出「默认名 -> 存档名」, 把账迁过去,
       不然读档回来改过名的同学全变陌生人。 */
    var _defNames=["沈一诺","顾子昂","高天宇","马小跳","苏晚晴","陆星野",
      "程雨桐","何俊杰","王小满","刘子涵","赵天骄","岳主任","班主任"];
    b.roster.forEach(function(n,i){
      if(!window.__roster[i]||typeof n!=="string"||!n.trim())return;
      /* A574 与改名同一把清洗尺: 存档清洗漏了哪条路, 名字里
         的标记也不许进名册面板/选项标签的 innerHTML */
      var _nm=(typeof rosterNameClean==="function")?
        rosterNameClean(n):n.trim().slice(0,8);
      if(!_nm)return;
      if(window.__relRename&&_defNames[i]&&_defNames[i]!==_nm)
        window.__relRename(_defNames[i],_nm);
      window.__roster[i].name=_nm;
    });
  }
};
/* A259 设置与按钮布局进存档: 画质/声音/按钮大小透明度/左手/灵敏度/
   拖动偏移此前只活内存, 关页面全回默认(布局拖动保存是 A521 排队项)。
   跟存档码与自动存档走, 不新增本机存储键; 主菜单里改设置时若已有
   自动存档, 把 ui 合并写回那份码, 下次打开开机即恢复。 */
window.__uiPrefsState=function(){
  var layout={};
  document.querySelectorAll(window.__layoutBtnSel||
    "#touchBtns .tbtn,#flyBtns .tbtn,#thrWrap,#binoZoom button").forEach(function(b){
    /* A685 与读/清洗同一把宽界尺, 拖远的偏移原样进码 */
    var dx=__layoutOffsetSave(b.dataset.dx||0),
        dy=__layoutOffsetSave(b.dataset.dy||0);
    if(dx||dy)layout[b.id]=[dx,dy];});
  var q=$("qSt");
  return {hudSize:__hudSizeI,hudAlpha:__hudAlphaI,
    leftHand:document.body.classList.contains("lefthand"),
    sens:window.__sensI|0,sound:__soundLevel,
    /* A269 PC 键位预设进存档: 旧版换了左手/极简预设关页面
       就回默认 WASD, PC 端每次打开都要重切。 */
    keyPreset:window.__keyPreset|0,
    labels:typeof labelsOn!=="undefined"?!!labelsOn:true,
    /* A571 绑骨记的是偏好不是加载状态: 菜单里模型还没上身
       rigTrial.on 是 false, 照它存会把「开」写成「关」;
       userOff 才是用户关没关过。程序化/BGM 的 on 本身就是
       偏好; 状态面板没选过记 null 不写死设备默认。 */
    rig:typeof rigTrial!=="undefined"?!rigTrial.userOff:true,
    proc:typeof procLoco!=="undefined"?!!procLoco.on:false,
    bgm:typeof __bgm!=="undefined"?!!__bgm.on:false,
    statsOff:typeof statsPref!=="undefined"?statsPref:null,
    quality:q?q.textContent:"自动",layout:layout};
};
window.__uiPrefsRestore=function(u,boot){
  if(!u||typeof u!=="object")return;
  if(isFinite(+u.hudSize)&&window.__applyHudSize)window.__applyHudSize(+u.hudSize);
  if(isFinite(+u.hudAlpha)&&window.__applyHudAlpha)window.__applyHudAlpha(+u.hudAlpha);
  if(typeof u.leftHand==="boolean"&&window.__applyLeftHand)
    window.__applyLeftHand(u.leftHand);
  if(isFinite(+u.sens)&&window.__applySens)window.__applySens(+u.sens);
  if(isFinite(+u.keyPreset)&&window.__applyKeyPreset)
    window.__applyKeyPreset(+u.keyPreset);
  if(isFinite(+u.sound))setSoundLevel(Math.max(0,Math.min(2,u.sound|0)));
  if(typeof u.labels==="boolean"&&typeof labelsOn!=="undefined"){
    labelsOn=u.labels;
    if(typeof labelSprites!=="undefined")
      labelSprites.forEach(function(s){s.visible=labelsOn});
    var _lab=$("labSt"); if(_lab)_lab.textContent=labelsOn?"开":"关";
  }
  /* A571 四个偏好开关恢复: 状态面板直接套 (startGao 认
     statsPref, 开机套上进高三不被设备默认盖掉); 绑骨开机
     只记偏好不加载模型 (菜单背景不用上身, 进游戏 enterGame
     按 userOff 决定自动开不开), 读档时人在游戏里就当场
     开/关; 程序化静默套不抢绑骨偏好 (proc 开+rig 关是
     合法组合, setProcLoco 非静默会把绑骨强开); BGM 静默
     开, 音频没解锁时 bgmChord 自己等, 不弹提示不攒和弦。 */
  if(typeof u.statsOff==="boolean"&&typeof setStatsOff==="function")
    setStatsOff(u.statsOff);
  if(typeof u.rig==="boolean"&&typeof rigTrial!=="undefined"){
    rigTrial.userOff=!u.rig;
    if(!boot&&typeof setRigTrial==="function")setRigTrial(u.rig,true);
    else{var _rig=$("rigSt"); if(_rig)_rig.textContent=u.rig?"开":"关";}
  }
  if(typeof u.proc==="boolean"&&typeof setProcLoco==="function")
    setProcLoco(u.proc,true);
  if(typeof u.bgm==="boolean"&&typeof setBgm==="function")
    setBgm(u.bgm,true);
  /* 开机恢复跳过「自动」: 自动档的起步像素比由 A505 清晰优先定,
     applyQualityMode("自动") 会直接顶到上限, 菜单背景先热一截 */
  if(typeof u.quality==="string"&&typeof applyQualityMode==="function"&&
     !(boot&&u.quality==="自动"))
    applyQualityMode(u.quality);
  if(u.layout&&typeof u.layout==="object")
    document.querySelectorAll(window.__layoutBtnSel||
      "#touchBtns .tbtn,#flyBtns .tbtn,#thrWrap,#binoZoom button").forEach(function(b){
      var o=u.layout[b.id];
      if(Array.isArray(o)&&isFinite(+o[0])&&isFinite(+o[1])){
        /* A685 不再截 ±240: 拖到画面另一边的偏移原样恢复,
           真出画面由下面拉回扫描救 (见 A678 注释) */
        var dx=__layoutOffsetSave(o[0]),
            dy=__layoutOffsetSave(o[1]);
        b.dataset.dx=dx;b.dataset.dy=dy;
        b.style.translate=(dx||dy)?dx+"px "+dy+"px":"";
      }else{b.dataset.dx=0;b.dataset.dy=0;b.style.translate=""}
    });
  /* A678 旧存档/小屏读档的偏移可能整个在画面外, 恢复完
     当场拉回露面的; 菜单里 HUD 藏着量不到, 进游戏露面
     那一下 (playing 类变化) 再扫。存档靠随后的自动存档 */
  if(window.__pullLayoutButtons)window.__pullLayoutButtons(false);
};
/*__savePureStart*/
/* 本机存档认实话 (A576): 自动存档/偏好合并/相册落盘旧版全是
   catch{} 静默吞掉——相册照片把本机配额占满后, 每 10 秒的
   自动存档写不进去也没人知道, 「继续上次」停在旧进度, 关
   页面才发现这一局没存上; 相册写不下时逐张丢最旧的也不
   出声, 和 A575「顶掉明说」自相矛盾。现在写失败留标记
   (__autoSaveFailed, 主菜单摘要跟着警告)、提醒 5 分钟内
   不重复刷、相册实际存下几张如实报。 */
function saveFailWarnDue(lastWarnAt,now){
  return !(isFinite(+lastWarnAt)&&+lastWarnAt>0&&
    isFinite(+now)&&+now-+lastWarnAt<300000)}
function albumStoredNote(total,stored){
  total=Math.max(0,Math.floor(+total)||0);
  stored=Math.max(0,Math.min(total,Math.floor(+stored)||0));
  return stored>=total?"":"本机只存下最新 "+stored+" 张，最旧 "+
    (total-stored)+" 张关页面就没了——先点开下载，或删几张腾地方。"}
/*__savePureEnd*/
window.__uiPrefsChanged=function(){
  try{
    if(typeof mode!=="undefined"&&mode!=="menu"){
      if(window.__autoSave)window.__autoSave(); return; }
    var code=localStorage.getItem("xzez-auto");
    if(!code||typeof decodeCode!=="function"||typeof encodeCode!=="function")return;
    var d=decodeCode(code); d.ui=window.__uiPrefsState();
    localStorage.setItem("xzez-auto",encodeCode(d));
    window.__autoSaveFailed=false;
  }catch(e){ window.__autoSaveFailed=true; }
};
/* 自动存档: 玩着每10秒+切后台时存本机, 主菜单「继续」直接回上次位置。
   返回 true 存上了 / false 写失败 / null 没轮到存 (菜单里);
   失败提醒由 06b 相册包装层统一发 (它能先让照片腾地方重试,
   救回来就不必吓人), 这里只留标记。 */
window.__autoSave=function(){
  try{
    if(typeof mode==="undefined"||mode==="menu")return null;
    if(typeof saveData!=="function"||typeof encodeCode!=="function")return null;
    localStorage.setItem("xzez-auto",encodeCode(saveData()));
    window.__autoSaveFailed=false;
    return true;
  }catch(e){ window.__autoSaveFailed=true; return false; }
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
    window.__loadPreConfirmed=true;   /* A577 继续上次是明示意图, 不再二次确认 */
    $("btnLoadCode").click();
  };
})();
