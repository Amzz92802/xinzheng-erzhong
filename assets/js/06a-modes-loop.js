/* 重生之我在新郑二中上高三 · 06a-modes-loop.js
   启动模式/Blender模型/移动主循环/性能动态分辨率/白模校准/收尾
   2026-12-23 拆多文件: 与 index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
"use strict";
/* ============ start modes ============ */
function enterGame(){
  if(window.__closeFit)window.__closeFit();   /* A727 试衣不串局 */
  if(window.__clearActPose)window.__clearActPose();   /* A263 出生双臂自然下垂, 不带上一局动作 */
  if(window.__clearFightScene)window.__clearFightScene();   /* A615 对手/倒地/认输/连招不串局, 麻烦值照存档恢复 */
  if(typeof __resetPerfWindow==="function")__resetPerfWindow();   /* 基线只算进游戏后的帧,不混主菜单 */
  labelSprites.forEach(function(s){s.visible=labelsOn});
  /* A144: 进游戏先把上一局的拍照/瞬时输入/奔跑开关收干净, 人物
     显隐按当前视角与无人机状态同步 (第一人称回菜单再进不再露模型)。 */
  document.body.classList.remove("photo");
  if(typeof clearToasts==="function")clearToasts();   /* 进场提示排第一, 上一局过期提示清掉 (A193) */
  if(window.__clearLandmarkCaption)window.__clearLandmarkCaption();   /* A625 上一局字幕与地标冷却不串进新局 */
  if(typeof clearQueuedEvents==="function")clearQueuedEvents();   /* 上一局排队事件不串进新局 (A209) */
  /* 深夜大事件不串局 (A489): 以前只有回主菜单清, 高三结算后
     直接开下一天/读存档/重进漫游, 停电的灭灯、火警的烟和
     集合的人会带进新局白天。进任何一局先清干净。 */
  if(typeof window.__clearNightEvent==="function")window.__clearNightEvent();
  /* 开放世界/白模/导航网格不串局 (A555): 旧版只有回主菜单清,
     结算后直接下一天、结局后重新开始、游戏里读档, 飞行/无人机/
     穿墙/变速还开着, 出生在宿舍床边人却飞着、人物还藏着。进
     任何一局先收干净; 读档的 place 若存了开放状态, 恢复时再
     按存档那一刻原样开回来。 */
  if(typeof toggleMassing==="function"&&typeof massing!=="undefined"&&massing)
    toggleMassing(false);
  if(typeof stopNavPilot==="function"&&typeof navPilotOn!=="undefined"&&navPilotOn)
    stopNavPilot();
  if(typeof setFree==="function"&&typeof freeMode!=="undefined"&&
     (freeMode||flying||drone||noclip||moveMul>1))setFree(false);
  /* 按钮布局拖动不串局 (A619): A572 只在回主菜单时收, 可不经
     菜单换局的路还有好几条——摆着按钮拖动开着, 高三时钟照走,
     22:34 熄灯结算弹出来点「再过一天」, 或暂停里读个存档,
     新一局右侧按钮全被拖动吞掉、点攻击互动没反应, 人还以为
     按钮坏了。拖动是暂停菜单里的编辑态, 偏移松手就已存,
     进任何一局先锁定, 与白模/导航/开放世界同一收口。A680:
     手指还按着拖时换局, 偏移定住但不在进场中途存档 (会存
     到过渡状态), 随下一次自动存档走。 */
  if(window.__stopLayoutDrag)window.__stopLayoutDrag(false);
  /* 躲藏快消累计不串局 (A620): 麻烦值照存档恢复不清, 可
     上一局躲了 10 秒的累计与老师警告冷却不能带进新局——
     读个带麻烦值的档落在楼里, 2 秒就消 1 点等于白送。
     新局从头躲满约 12 秒再消, 警告也重新报。 */
  if(window.__clearHideDecay)window.__clearHideDecay();
  /* 扭脚不串局 (A621): 摔伤减速 22 秒只认这一局——旧版扭了脚
     立刻读档/过夜/回菜单进漫游, 出生点人还一瘸一拐速度砍半,
     存档里又没记这笔伤, 没人告诉你为什么走不快。enterGame 是
     读档/下一天/漫游/新游戏共同入口, 一处清; 同一局里传送/
     进楼不走这里, 脚伤照常走完 22 秒。 */
  window.__limpUntil=0;
  /* 自动哈欠冷却不串局 (A622): 漫游/上一局把冷却烧到负数,
     读个困档一进场就打哈欠、字幕盖住进场提示。进任何一局
     从头算, 真困着闲站约 20 秒再打第一个。 */
  if(window.__clearYawnCd)window.__clearYawnCd();
  if(typeof resetTransientInput==="function")resetTransientInput();
  runToggle=false;
  if(typeof syncRunToggle==="function")syncRunToggle();
  if(typeof syncFreeStateUI==="function")syncFreeStateUI();
  else player.visible=!firstPerson;
  $("menu").classList.add("hidden"); $("hud").classList.remove("hidden");
  var _mf=$("menuFade"); if(_mf)_mf.style.opacity="0";   /* A256 菜单淡出中点进游戏, 不留黑幕 */
  document.body.classList.add("playing"); paused=false; clearLandingMotion(); snackArmed=true;   /* 上一局冲刺动量不带进出生点 (A208) */
  /* 进游戏先说清鼠标怎么锁/怎么放 (A147), 顶栏下方露几秒自己消失 */
  if(typeof showLockEntryHint==="function")showLockEntryHint();
  if(typeof autoLandscape==="function")autoLandscape();   /* A518 默认横屏 */
  $("rotateHint").classList.remove("gone");   /* 竖屏提示常驻到转横为止 */
  $("medalN").textContent=medalCount()+"/14"; chime([523,659,784]);
  if(typeof flushAchPending==="function")setTimeout(flushAchPending,900);   /* 菜单期间攒下的成就提示进场补播 (A192) */
  if(typeof flushToastPending==="function")setTimeout(flushToastPending,900);   /* 菜单期间攒下的延迟提示同样补播 (A196), 排在进场提示后面 */
  if(typeof flushBallPending==="function")setTimeout(flushBallPending,900);   /* A612 菜单期间攒下的投篮结果进场补结 */
  if(typeof flushRaceFinish==="function")setTimeout(flushRaceFinish,900);   /* A612 冲线成绩同理 */
  /* A610 上次攒着的小目标/任务链奖励进场补结: 读档恢复在
     enterGame 之后同步完成, 900ms 后账本与麻烦值都已是存档
     那一刻的; 现场还没处理完就继续等, 不在进场瞬间发钱。 */
  setTimeout(function(){
    if(typeof checkLifeGoals==="function")checkLifeGoals();
    if(window.__dailyRewardCheck)window.__dailyRewardCheck();
  },900);
  /* 绑骨主角默认开: 进游戏就懒加载上身, 加载失败静默回捏人外观;
     用户在暂停菜单手动关过就尊重, 本次打开不再自动开 */
  if(typeof setRigTrial==="function"&&!rigTrial.on&&!rigTrial.userOff)setRigTrial(true,true);
}
$("btnRoam").onclick=function(){
  mode="roam"; resetWorld(); enterGame(); marker.visible=false;
  $("statsWrap").classList.add("hidden");
  npcs.forEach(function(n){n.present=true});   /* A161: 远人不挂, 站定后 __zoneLOD(true) 只挂近人 */
  /* 出生点 (2026-12-21 朋友反馈): 学校进门的大门口内侧。牌坊在x136, 通道z4.6-11.4,
     人站在门里3米多、正中面朝校园, 镜头退在牌坊门洞下 —— 门柱门洞在身后框着,
     眼前是进校主路、白色雕像和行政楼。不卡门墙/字墙, 开局也不弹摸兜 (走远再回来才查) */
  player.position.set(129.5,0,8); player.rotation.y=-Math.PI/2; camera.position.set(138.5,3.8,8);
  yaw=Math.PI/2; pitch=.24; camDist=9.5; snackArmed=false;
  if(!snow&&weather==="clear"){manualTime=false; timeMin=shanghaiNow().min}  /* 跟随新郑现实时间 */
  if(!snow&&typeof applyTreeSeason==="function")
    applyTreeSeason(treeLookForMonth(shanghaiNow().m));   /* 树跟新郑真实月份 (A37) */
  /* 重进漫游时手动时间/雪/天气预设都还在 (A121): 提示按实际状态说,
     旧版一律报「新郑现在」, 雪夜里也报现实钟点。 */
  var _entry=roamEntryKind(manualTime,snow);
  $("phase").textContent=(_entry==="real"?"新郑时间":"手动时间")+" · 漫游";
  $("taskTitle").textContent="自由漫游";
  $("taskSub").textContent="14 枚纪念章 · 所有楼都能进 · M 看地图";
  if(_entry==="real")toast("新郑现在 "+fmt(shanghaiNow().min),
    "你站在大门内侧，身后是牌坊，眼前是进校主路。天空按新郑真实太阳走：今天日出 "+fmt(sunEvent("rise"))+"、日落 "+fmt(sunEvent("set"))+"。走到任意楼门口推门就能走进去。");
  else if(_entry==="snow")toast("雪夜校园 · "+fmt(timeMin),
    "雪还下着，你站在大门内侧。暂停菜单里能关掉雪，或点「回到新郑现实时间」切回现实天空。");
  else toast("手动时间 · "+fmt(timeMin),
    "天空停在你上次调的那一刻（"+({clear:"晴天",dusk:"粉紫黄昏",rain:"下雨",fog:"晨雾",snow:"雪夜"}[weather]||weather)+
    "）。暂停菜单里点「回到新郑现实时间」能切回来。");
  applySky(); __zoneLOD(true);   /* A161 */
  if(typeof startCamTour==="function"&&!(__reducedMotion&&__reducedMotion.matches))
    startCamTour(true);   /* 开场对称中轴推镜 (A500), 动一下退出 */
};

function startGao(){
  /* 主角默认通用高三学生; myClass=0 也能完整走高三作息, 目标只指到立德楼 */
  mode="gao"; resetWorld(); enterGame(); dayOver=false; taskIdx=0; doneCount=0; dayEventCount=0; dayWarned={};
  lateCount=0; leaveUntil=0; manualTime=true;
  if(campaign&&campaign.finished&&campaign.postStage!=="choose")life=newLife();
  if(!campaign||(campaign.finished&&campaign.postStage!=="choose"))campaign=newCampaign();
  ensureCampaign();
  /* 当日状态按日期戳接上 (A232): 重过同一天随机事件计数、状态
     警告、请假条时限原样回来, 不再清零重刷/假条作废; 换一天
     或复读换一年才清零。旧存档没有 dayState 就从清零开始。 */
  var _ds=dayStateFor(ensureLife().dayState,gaoStamp(campaign.repeat,campaign.day));
  life.dayState=_ds; dayEventCount=_ds.ev; dayWarned=_ds.warn; leaveUntil=_ds.leave;
  dayMissed=_ds.miss||{};   /* 错过节点的心情账同一天只扣一次 (A561) */
  var carry=campaign.carry;
  stats={mood:carry?Math.round(carry.mood*.5+34):68,
         sleep:carry?Math.min(92,Math.round(carry.sleep+30)):72,
         fatigue:16,hunger:38,study:campaign.study,
         social:campaign.social,money:campaign.money};
  speedIdx=1; timePaused=false;
  setupExamDay(); setupLifeDay();
  var _season=applySeasonWeather();
  $("statsWrap").classList.remove("hidden");
  setStatsOff(statsPref!=null?statsPref:document.body.classList.contains("touch"));  /* 手机默认收起不挡画面, 桌面默认展开 */
  renderStats();
  timeMin=345; pitch=.32;   /* 5:45睁眼: 到6:20早读有159真实秒, 从大门慢慢走到教室都够 */
  var home={boy:{x:92,z:104,p:"男生宿舍",sx:92,sz:101,ry:Math.PI},
            girl:{x:26,z:68,p:"女生宿舍",sx:26,sz:66,ry:Math.PI},
            commuter:{x:174,z:60,p:"家",sx:179.6,sz:54.6,ry:-Math.PI/2}}[identity];
  /* 作息的家随身份变 */
  schedule.forEach(function(x){
    if(x.t===785)x.alt=identity==="commuter"?null:{x:home.x,z:home.z,p:home.p};
    if(x.t===1320){
      x.n=identity==="commuter"?"放学回家":"回寝洗漱";
      x.p=home.p; x.x=home.x; x.z=home.z; x.alt=null;
      x.say=identity==="commuter"?"出校门过凤台路，往南走几十米到家。妈妈留了饭，书桌台灯还亮着。":
        "路灯下的人流，聊的全是今天的题。二十分钟洗漱完。";
    }
    if(x.t===1340){
      x.n=identity==="commuter"?"到家熄灯":"熄灯";
      x.p=home.p;
      x.x=home.x; x.z=home.z; x.alt=null;
      x.say=identity==="commuter"?"22:20，宿舍熄灯了，你也洗漱完躺下了。明天 6:20 见。":
        "22:20，灯一灭，卧谈会才刚刚开始。夜巡的手电在走廊那头晃。";
    }
  });
  /* 出生点按身份 (2026-12-25 用户真机纠正): 住宿生在宿舍房间里面
     床边睁眼, 不是宿舍楼下; 走读生校门外。续玩有自动存档位置时
     读档会盖回上次站的地方。 */
  player.position.set(home.sx,0,home.sz); player.rotation.y=home.ry;
  yaw=home.ry-Math.PI; camDist=9.5; snackArmed=false;
  camera.position.set(home.sx+9,3.8,home.sz);
  if(identity==="commuter"){
    /* A730 走读生在自己卧室床边睁眼, 镜头退在屋里往床边看 */
    yaw=0; pitch=.18; camDist=3.6;
    camera.position.set(176.4,2.1,56.8);
  }
  if(identity!=="commuter"&&typeof enterBuildingWalk==="function"){
    var _db=BUILDINGS.filter(function(q){
      return q.id===(identity==="girl"?"girl1":"boy1")})[0];
    if(_db){
      enterBuildingWalk(_db,{msg:"5:45，闹钟还没响，你先醒了——这是你的宿舍，床就在边上。洗漱完下楼，6:20 到立德楼早读。"});
      /* 二楼中间一间 (203): 人站过道床边, 面朝北墙书桌窗户,
         镜头退在门边往里看, 上下铺和书桌一眼全在画面里 */
      var _lay=bState.roomsByFloor[1][2];
      player.position.set(IN.x+_lay.cx,FLOOR_H,IN.z-6.0);
      player.rotation.y=Math.PI; yaw=0; pitch=.16; camDist=3.4;
      camera.position.set(IN.x+_lay.cx,FLOOR_H+2.15,IN.z-2.9);
      indoor.floor=_db.floors[1]; indoor.room=_lay.room;
      $("place").textContent=_db.n+" · 二楼 · "+_lay.room.n;
    }
  }
  npcs.forEach(function(n){n.hub=n.home;n.path=[];n.present=true});   /* A161 同漫游 */
  __npcPhase=""; assignNPCPhases(true);
  var _day=campaignDay();
  $("phase").textContent=_day.label+" · "+_season.name+" · "+_season.wxName+" · "+(myClass?"高三"+myClass+"班":"通用高三学生")+" · 学力 "+Math.round(stats.study);
  toast("5:45 · "+_day.label+" · "+_season.name+" · "+_season.wxName+(campaign.repeat?" · 复读第"+campaign.repeat+"年":""),
    _season.desc+" "+
    (_day.exam?"今天"+(_day.exam.t===580?"上午第三节":"下午第三节")+"去实验楼"+_day.exam.name+"，别迟到、别缺考（缺考高考结算扣15分）。":"")+
    "这一天日出 "+fmt(sunEvent("rise"))+"、日落 "+fmt(sunEvent("set"))+"。"+
    (myClass?"6:20 到高三"+myClass+"班早读（"+classInfo().where+"）。":"6:20 到立德楼早读。")+"上课涨学力，但睡不够、饿着肚子效率打折——吃饭午休也是备考。左下「校园生活」有今日小目标；操场、篮球场、立德楼院落、广场和宿舍楼下能自由活动，和人认真说话会攒熟悉度。蓝色光柱是立德楼，走丢了按地图。");
  applySky(); __zoneLOD(true);   /* A161 */
  if(_day.intro&&campaign.introDay!==campaign.day){
    var _intro=_day.intro, _introDay=campaign.day, _introTries=0;
    /* 开场事件没真播出来不许记账 (A197): 旧版先写 introDay 再等
       700ms, 期间回菜单事件永不播、记账却已落, 这一天的开场
       故事和选择加成整段丢失。现在播出来才记; 面板开着就等
       关了再播 (最多等约 14 秒), 回菜单/过完一天不记, 下次
       进这一天照常播。 */
    (function _showIntro(){
      setTimeout(function(){
        if(mode!=="gao"||dayOver||!campaign||campaign.day!==_introDay||
           campaign.introDay===_introDay)return;
        /* 拍照/白模里开场事件等退出再播且不记账 (A210): 旧版只等
           面板, 等满约 14 秒就叠到取景/白模上; 若走事件队列又会
           先记 introDay, 回菜单清队列后整段故事丢失。
           A633 切后台同档: 旧版开局 700ms 内切去微信, 开场
           面板在后台弹出来先记账, 面板开着时等待次数还在
           后台烧完硬叠。现在后台先等不记账不烧次数, 回
           前台还在这一天照常播。 */
        if(eventHeld(document.body.classList.contains("photo"),
             typeof massing!=="undefined"&&massing)||
           document.hidden){_showIntro();return}
        /* A610 开场事件认现场: 带着麻烦值读档/出生就跟人动手,
           700ms 后开场面板旧版照样弹出来把追捕打架冻住。先等
           现场处理完再播且不记账, 同拍照/白模不烧等待次数。 */
        if(typeof __autoSettleGateNow==="function"&&
           __autoSettleGateNow("intro")){_showIntro();return}
        if(typeof __anyOverlayOpen==="function"&&__anyOverlayOpen()&&
           ++_introTries<=20){_showIntro();return}
        campaign.introDay=_introDay;
        /* A732 开局/关键日不再弹抉择大面板选数值 (用户真机拍板删):
           一句字幕带过, 直接自由行动, 后果由上课吃饭睡觉交朋友自然产生 */
        toast(_intro.title,_intro.tx.replace(/<[^>]+>/g,""));
      },700);
    })();
  }
}
$("btnGao").onclick=function(){
  if(window.__charDraftBegin)window.__charDraftBegin();   /* A618 先拍快照, 取消能还原 */
  $("charOverlay").classList.remove("hidden")};
$("btnSnowMenu").onclick=function(){
  $("btnRoam").onclick();
  if(typeof stopCamTour==="function")stopCamTour();   /* A553 雪夜出生在立德楼院落, 开场推镜别把镜头拽回校门 */
  /* A143: 下雪版入口也走统一天气状态, 不留雨点/雨声/旧选中态 */
  if(!snow||weather!=="snow")setWeather("snow",true);
  manualTime=true; timeMin=20*60+25;
  /* 出生在教学楼院落: 雪夜照片的机位——开敞走廊一排暖灯、树池积雪、双头路灯 */
  player.position.set(16,0,-52); player.rotation.y=Math.PI;
  yaw=0; pitch=.18; camDist=11; camera.position.set(16,3.4,-41);
  $("phase").textContent="雪夜 · 下雪版";
  toast("下雪了","立德楼走廊栏杆上系着红横幅，桶装水靠着柱脚，雪压在栏板上。走进走廊里看看；暂停菜单里能关掉雪。");
  applySky(); __zoneLOD(true);   /* A161: 换了出生点, 按新位置再剔一轮 */
};

/* ============ Blender 重建模型 (2026-12-22 第一阶段) ============
   全校建筑 + 报告厅座椅由 Blender 5.2 Python 脚本按官方图纸参数/用户照片
   建模导出 GLB (脚本 ~/workspace/tools/blender-scripts/build_assets.py),
   米制真实比例。加载失败时保留程序化模型, 游戏照常玩。 */
/* campus.glb / seat.glb 的 base64 文本 (见 01a 说明) */
/* campus.glb */
var __CAMPUS_B64=[
"Z2xURgIAAACIBQIASLEAAEpTT057ImFzc2V0Ijp7InZlcnNpb24iOiIyLjAiLCJnZW5lcmF0b3IiOiJnbHRmcGFjayAxLjMifSwiZXh0ZW5zaW",
"9uc1VzZWQiOlsiRVhUX21lc2hvcHRfY29tcHJlc3Npb24iLCJFWFRfdGV4dHVyZV93ZWJwIiwiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciXSwi",
"ZXh0ZW5zaW9uc1JlcXVpcmVkIjpbIkVYVF9tZXNob3B0X2NvbXByZXNzaW9uIiwiRVhUX3RleHR1cmVfd2VicCIsIkVYVF9tZXNoX2dwdV9pbn",
"N0YW5jaW5nIl0sImJ1ZmZlcnMiOlt7ImJ5dGVMZW5ndGgiOjg3MDc2fSx7ImJ5dGVMZW5ndGgiOjU3NDU3MiwiZXh0ZW5zaW9ucyI6eyJFWFRf",
"bWVzaG9wdF9jb21wcmVzc2lvbiI6eyJmYWxsYmFjayI6dHJ1ZX19fV0sImJ1ZmZlclZpZXdzIjpbeyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOj",
"AsImJ5dGVMZW5ndGgiOjI1MzZ9LHsiYnVmZmVyIjowLCJieXRlT2Zmc2V0IjoyNTM2LCJieXRlTGVuZ3RoIjo0MzIwfSx7ImJ1ZmZlciI6MCwi",
"Ynl0ZU9mZnNldCI6Njg1NiwiYnl0ZUxlbmd0aCI6MzE3MH0seyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjEwMDI4LCJieXRlTGVuZ3RoIjo0OT",
"Q0fSx7ImJ1ZmZlciI6MSwiYnl0ZU9mZnNldCI6MCwiYnl0ZUxlbmd0aCI6MTI5ODQsImJ5dGVTdHJpZGUiOjEyLCJ0YXJnZXQiOjM0OTYyLCJl",
"eHRlbnNpb25zIjp7IkVYVF9tZXNob3B0X2NvbXByZXNzaW9uIjp7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6MTQ5NzIsImJ5dGVMZW5ndGgiOj",
"Q0NTMsImJ5dGVTdHJpZGUiOjEyLCJtb2RlIjoiQVRUUklCVVRFUyIsImNvdW50IjoxMDgyfX19LHsiYnVmZmVyIjoxLCJieXRlT2Zmc2V0Ijox",
"Mjk4NCwiYnl0ZUxlbmd0aCI6MTI5ODQsImJ5dGVTdHJpZGUiOjEyLCJ0YXJnZXQiOjM0OTYyLCJleHRlbnNpb25zIjp7IkVYVF9tZXNob3B0X2",
"NvbXByZXNzaW9uIjp7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6MTk0MjgsImJ5dGVMZW5ndGgiOjMyNTAsImJ5dGVTdHJpZGUiOjEyLCJtb2Rl",
"IjoiQVRUUklCVVRFUyIsImNvdW50IjoxMDgyfX19LHsiYnVmZmVyIjoxLCJieXRlT2Zmc2V0IjoyNTk2OCwiYnl0ZUxlbmd0aCI6MzIyOCwidG",
"FyZ2V0IjozNDk2MywiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaG9wdF9jb21wcmVzc2lvbiI6eyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjIyNjgw",
"LCJieXRlTGVuZ3RoIjo1OTEsImJ5dGVTdHJpZGUiOjIsIm1vZGUiOiJUUklBTkdMRVMiLCJjb3VudCI6MTYxNH19fSx7ImJ1ZmZlciI6MSwiYn",
"l0ZU9mZnNldCI6MjkxOTYsImJ5dGVMZW5ndGgiOjIwMjE0MCwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaG9wdF9jb21wcmVzc2lvbiI6eyJidWZm",
"ZXIiOjAsImJ5dGVPZmZzZXQiOjIzMjcyLCJieXRlTGVuZ3RoIjo1MDI1NCwiYnl0ZVN0cmlkZSI6MTIsIm1vZGUiOiJBVFRSSUJVVEVTIiwiZm",
"lsdGVyIjoiRVhQT05FTlRJQUwiLCJjb3VudCI6MTY4NDV9fX0seyJidWZmZXIiOjEsImJ5dGVPZmZzZXQiOjIzMTMzNiwiYnl0ZUxlbmd0aCI6",
"MTM0NzYwLCJleHRlbnNpb25zIjp7IkVYVF9tZXNob3B0X2NvbXByZXNzaW9uIjp7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6NzM1MjgsImJ5dG",
"VMZW5ndGgiOjIxNDUsImJ5dGVTdHJpZGUiOjgsIm1vZGUiOiJBVFRSSUJVVEVTIiwiZmlsdGVyIjoiUVVBVEVSTklPTiIsImNvdW50IjoxNjg0",
"NX19fSx7ImJ1ZmZlciI6MSwiYnl0ZU9mZnNldCI6MzY2MDk2LCJieXRlTGVuZ3RoIjoyMDIxNDAsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hvcH",
"RfY29tcHJlc3Npb24iOnsiYnVmZmVyIjowLCJieXRlT2Zmc2V0Ijo3NTY3NiwiYnl0ZUxlbmd0aCI6NzM0NCwiYnl0ZVN0cmlkZSI6MTIsIm1v",
"ZGUiOiJBVFRSSUJVVEVTIiwiZmlsdGVyIjoiRVhQT05FTlRJQUwiLCJjb3VudCI6MTY4NDV9fX0seyJidWZmZXIiOjEsImJ5dGVPZmZzZXQiOj",
"U2ODIzNiwiYnl0ZUxlbmd0aCI6NjMzNiwiYnl0ZVN0cmlkZSI6OCwidGFyZ2V0IjozNDk2MiwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaG9wdF9j",
"b21wcmVzc2lvbiI6eyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjgzMDIwLCJieXRlTGVuZ3RoIjo0MDU2LCJieXRlU3RyaWRlIjo4LCJtb2RlIj",
"oiQVRUUklCVVRFUyIsImNvdW50Ijo3OTJ9fX1dLCJhY2Nlc3NvcnMiOlt7ImJ1ZmZlclZpZXciOjQsImJ5dGVPZmZzZXQiOjAsImNvbXBvbmVu",
"dFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMSwtMSwtMV0sIm1heCI6WzEsMSwxXX0seyJidWZmZXJWaWV3Ij",
"o1LCJieXRlT2Zmc2V0IjowLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo2LCJi",
"eXRlT2Zmc2V0IjowLCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dG",
"VPZmZzZXQiOjAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozMTcsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zm",
"c2V0IjowLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MzE3LCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVm",
"lldyI6OSwiYnl0ZU9mZnNldCI6MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjMxNywidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXci",
"OjcsImJ5dGVPZmZzZXQiOjM4MDQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo1NTE4LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldy",
"I6OCwiYnl0ZU9mZnNldCI6MjUzNiwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjU1MTgsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6",
"dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjozODA0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NTUxOCwidHlwZSI6Il",
"ZFQzMifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjcwMDIwLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NTY4LCJ0eXBlIjoi",
"VkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldCI6NDY2ODAsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50Ijo1NjgsInR5cGUiOi",
"JWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo3MDAyMCwiY29tcG9uZW50VHlwZSI6NTEyNiwi",
"Y291bnQiOjU2OCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjc2ODM2LCJjb21wb25lbnRUeXBlIjo1MTI2LC",
"Jjb3VudCI6NDI2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldCI6NTEyMjQsImNvbXBvbmVudFR5cGUiOjUxMjIs",
"ImNvdW50Ijo0MjYsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo3NjgzNiwiY2",
"9tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQyNiwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjgxOTQ4LCJj",
"b21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NTA3NSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjU0NjMyLC",
"Jjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6NTA3NSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjks",
"ImJ5dGVPZmZzZXQiOjgxOTQ4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NTA3NSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOj",
"QsImJ5dGVPZmZzZXQiOjI4OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6Wy05LjA2OTk5OTY5",
"LC0wLjUyNDk5OTk3NiwtMTUuMDY5OTk5N10sIm1heCI6WzkuMDY5OTk5NjksMC41MjQ5OTk5NzYsMTUuMDY5OTk5N119LHsiYnVmZmVyVmlldy",
"I6NSwiYnl0ZU9mZnNldCI6Mjg4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijox",
"MCwiYnl0ZU9mZnNldCI6MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6NiwiYn",
"l0ZU9mZnNldCI6NzIsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NywiYnl0",
"ZU9mZnNldCI6MTQyODQ4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dG",
"VPZmZzZXQiOjk1MjMyLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1",
"ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE0Mjg0OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidW",
"ZmZXJWaWV3Ijo0LCJieXRlT2Zmc2V0Ijo1NzYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlst",
"OSwtMTcuMDI0OTk5NiwtMTVdLCJtYXgiOls5LDE3LjAyNDk5OTYsMTVdfSx7ImJ1ZmZlclZpZXciOjUsImJ5dGVPZmZzZXQiOjU3NiwiY29tcG",
"9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjE5MiwiY29tcG9u",
"ZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6NiwiYnl0ZU9mZnNldCI6MTQ0LCJjb21wb25lbn",
"RUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE0Mjg2MCwiY29tcG9u",
"ZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0Ijo5NTI0MCwiY29tcG9uZW",
"50VHlwZSI6NTEyMiwiY291bnQiOjEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0",
"IjoxNDI4NjAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NCwiYnl0ZU9mZnNldC",
"I6ODY0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIiwibWluIjpbLTEyLjA2OTk5OTcsLTAuNTI0OTk5OTc2",
"LC03LjU3MDAwMDE3XSwibWF4IjpbMTIuMDY5OTk5NywwLjUyNDk5OTk3Niw3LjU3MDAwMDE3XX0seyJidWZmZXJWaWV3Ijo1LCJieXRlT2Zmc2",
"V0Ijo4NjQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEwLCJieXRlT2Zmc2V0",
"IjozODQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOj",
"IxNiwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo3LCJieXRlT2Zmc2V0Ijox",
"NDI4NzIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldCI6OT",
"UyNDgsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6",
"OSwiYnl0ZU9mZnNldCI6MTQyODcyLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MiwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOj",
"QsImJ5dGVPZmZzZXQiOjExNTIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMTIsLTEzLjEy",
"NSwtNy41XSwibWF4IjpbMTIsMTMuMTI1LDcuNV19LHsiYnVmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6MTE1MiwiY29tcG9uZW50VHlwZSI6NT",
"EyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjU3NiwiY29tcG9uZW50VHlwZSI6NTEy",
"NiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6NiwiYnl0ZU9mZnNldCI6Mjg4LCJjb21wb25lbnRUeXBlIjo1MTIzLC",
"Jjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE0Mjg5NiwiY29tcG9uZW50VHlwZSI6NTEy",
"NiwiY291bnQiOjIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0Ijo5NTI2NCwiY29tcG9uZW50VHlwZSI6NTEyMi",
"wiY291bnQiOjIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDI4OTYsImNv",
"bXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NCwiYnl0ZU9mZnNldCI6MTQ0MCwiY29tcG",
"9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6Wy0xMS4wNjk5OTk3LC0wLjUyNDk5OTk3NiwtNi41NzAwMDAx",
"N10sIm1heCI6WzExLjA2OTk5OTcsMC41MjQ5OTk5NzYsNi41NzAwMDAxN119LHsiYnVmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6MTQ0MCwiY2",
"9tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjc2OCwiY29t",
"cG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6NiwiYnl0ZU9mZnNldCI6MzYwLCJjb21wb2",
"5lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE0MjkyMCwiY29t",
"cG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0Ijo5NTI4MCwiY29tcG",
"9uZW50VHlwZSI6NTEyMiwiY291bnQiOjEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zm",
"c2V0IjoxNDI5MjAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NCwiYnl0ZU9mZn",
"NldCI6MTcyOCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6Wy0xMSwtMS45MjQ5OTk5NSwtNi41",
"XSwibWF4IjpbMTEsMS45MjQ5OTk5NSw2LjVdfSx7ImJ1ZmZlclZpZXciOjUsImJ5dGVPZmZzZXQiOjE3MjgsImNvbXBvbmVudFR5cGUiOjUxMj",
"YsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEwLCJieXRlT2Zmc2V0Ijo5NjAsImNvbXBvbmVudFR5cGUiOjUxMjYs",
"ImNvdW50IjoyNCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjQzMiwiY29tcG9uZW50VHlwZSI6NTEyMywiY2",
"91bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo3LCJieXRlT2Zmc2V0IjoxNDI5MzIsImNvbXBvbmVudFR5cGUiOjUxMjYs",
"ImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldCI6OTUyODgsImNvbXBvbmVudFR5cGUiOjUxMjIsIm",
"NvdW50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTQyOTMyLCJjb21w",
"b25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQsImJ5dGVPZmZzZXQiOjIwMTYsImNvbXBvbm",
"VudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMzIsLTEuODUwMDAwMDIsLTYuNzVdLCJtYXgiOlszMiwxLjg1",
"MDAwMDAyLDYuNzVdfSx7ImJ1ZmZlclZpZXciOjUsImJ5dGVPZmZzZXQiOjIwMTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidH",
"lwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEwLCJieXRlT2Zmc2V0IjoxMTUyLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5",
"cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3Ijo2LCJieXRlT2Zmc2V0Ijo1MDQsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZS",
"I6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTQyOTQ0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MywidHlw",
"ZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjk1Mjk2LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MywidHlwZS",
"I6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE0Mjk0NCwiY29tcG9uZW50VHlwZSI6NTEy",
"NiwiY291bnQiOjMsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0LCJieXRlT2Zmc2V0IjoyMzA0LCJjb21wb25lbnRUeXBlIjo1MTI2LC",
"Jjb3VudCI6MjQsInR5cGUiOiJWRUMzIiwibWluIjpbLTMyLC01LjU1MDAwMDE5LC02Ljc1XSwibWF4IjpbMzIsNS41NTAwMDAxOSw2Ljc1XX0s",
"eyJidWZmZXJWaWV3Ijo1LCJieXRlT2Zmc2V0IjoyMzA0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIn0sey",
"JidWZmZXJWaWV3IjoxMCwiYnl0ZU9mZnNldCI6MTM0NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsi",
"YnVmZmVyVmlldyI6NiwiYnl0ZU9mZnNldCI6NTc2LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7Im",
"J1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE0Mjk4MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjMsInR5cGUiOiJWRUMzIn0seyJi",
"dWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0Ijo5NTMyMCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjMsInR5cGUiOiJWRUM0Iiwibm9ybW",
"FsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDI5ODAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozLCJ0",
"eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NCwiYnl0ZU9mZnNldCI6MjU5MiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eX",
"BlIjoiVkVDMyIsIm1pbiI6Wy0zMiwtMS44NTAwMDAwMiwtNi43NV0sIm1heCI6WzMyLDEuODUwMDAwMDIsNi43NV19LHsiYnVmZmVyVmlldyI6",
"NSwiYnl0ZU9mZnNldCI6MjU5MiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MT",
"AsImJ5dGVPZmZzZXQiOjE1MzYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjYs",
"ImJ5dGVPZmZzZXQiOjY0OCwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo3LC",
"JieXRlT2Zmc2V0IjoxNDMwMTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwi",
"Ynl0ZU9mZnNldCI6OTUzNDQsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjozLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LH",
"siYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTQzMDE2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MywidHlwZSI6IlZFQzMifSx7",
"ImJ1ZmZlclZpZXciOjQsImJ5dGVPZmZzZXQiOjI4ODAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW",
"4iOlstMjMsLTEuODUwMDAwMDIsLTYuNV0sIm1heCI6WzIzLDEuODUwMDAwMDIsNi41XX0seyJidWZmZXJWaWV3Ijo1LCJieXRlT2Zmc2V0Ijoy",
"ODgwLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMCwiYnl0ZU9mZnNldCI6MT",
"cyOCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6NiwiYnl0ZU9mZnNldCI6NzIw",
"LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE0Mz",
"A1MiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0Ijo5NTM2",
"OCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LC",
"JieXRlT2Zmc2V0IjoxNDMwNTIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NCwi",
"Ynl0ZU9mZnNldCI6MzE2OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6Wy0yMywtNS41NTAwMD",
"AxOSwtNi41XSwibWF4IjpbMjMsNS41NTAwMDAxOSw2LjVdfSx7ImJ1ZmZlclZpZXciOjUsImJ5dGVPZmZzZXQiOjMxNjgsImNvbXBvbmVudFR5",
"cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEwLCJieXRlT2Zmc2V0IjoxOTIwLCJjb21wb25lbnRUeX",
"BlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3Ijo2LCJieXRlT2Zmc2V0Ijo3OTIsImNvbXBvbmVudFR5cGUi",
"OjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTQzMDc2LCJjb21wb25lbnRUeX",
"BlIjo1MTI2LCJjb3VudCI6MiwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjk1Mzg0LCJjb21wb25lbnRUeXBl",
"Ijo1MTIyLCJjb3VudCI6MiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE0Mz",
"A3NiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0LCJieXRlT2Zmc2V0IjozNDU2",
"LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIiwibWluIjpbLTIzLC0xLjg1MDAwMDAyLC02LjVdLCJtYXgiOl",
"syMywxLjg1MDAwMDAyLDYuNV19LHsiYnVmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6MzQ1NiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQi",
"OjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjIxMTIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ij",
"oyNCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjg2NCwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM2",
"LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo3LCJieXRlT2Zmc2V0IjoxNDMxMDAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ij",
"oyLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldCI6OTU0MDAsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50Ijoy",
"LCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTQzMTAwLCJjb21wb25lbnRUeX",
"BlIjo1MTI2LCJjb3VudCI6MiwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQsImJ5dGVPZmZzZXQiOjM3NDQsImNvbXBvbmVudFR5cGUi",
"OjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstNi41LC0xLjg1MDAwMDAyLC0yMi41XSwibWF4IjpbNi41LDEuODUwMDAwMD",
"IsMjIuNV19LHsiYnVmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6Mzc0NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoi",
"VkVDMyJ9LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjIzMDQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6Il",
"ZFQzIifSx7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjkzNiwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM2LCJ0eXBlIjoiU0NB",
"TEFSIn0seyJidWZmZXJWaWV3Ijo3LCJieXRlT2Zmc2V0IjoxNDMxMjQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVk",
"VDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldCI6OTU0MTYsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoxLCJ0eXBlIjoiVkVD",
"NCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTQzMTI0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3",
"VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQsImJ5dGVPZmZzZXQiOjQwMzIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50",
"IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstNi41LC01LjU1MDAwMDE5LC0yMi41XSwibWF4IjpbNi41LDUuNTUwMDAwMTksMjIuNV19LHsiYn",
"VmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6NDAzMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVm",
"ZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjI0OTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzIifSx7ImJ1Zm",
"ZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjEwMDgsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVm",
"ZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTQzMTM2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1Zm",
"ZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjk1NDI0LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MSwidHlwZSI6IlZFQzQiLCJub3JtYWxp",
"emVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE0MzEzNiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cG",
"UiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0LCJieXRlT2Zmc2V0Ijo0MzIwLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUi",
"OiJWRUMzIiwibWluIjpbLTYuNSwtMS44NTAwMDAwMiwtMjIuNV0sIm1heCI6WzYuNSwxLjg1MDAwMDAyLDIyLjVdfSx7ImJ1ZmZlclZpZXciOj",
"UsImJ5dGVPZmZzZXQiOjQzMjAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEw",
"LCJieXRlT2Zmc2V0IjoyNjg4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3Ijo2LC",
"JieXRlT2Zmc2V0IjoxMDgwLCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcs",
"ImJ5dGVPZmZzZXQiOjE0MzE0OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LC",
"JieXRlT2Zmc2V0Ijo5NTQzMiwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0s",
"eyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDMxNDgsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LH",
"siYnVmZmVyVmlldyI6NCwiYnl0ZU9mZnNldCI6NDYwOCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1p",
"biI6Wy0yMy4wNzk5OTk5LC0wLjU3NDk5OTk4OCwtMTcuMDc5OTk5OV0sIm1heCI6WzIzLjA3OTk5OTksMC41NzQ5OTk5ODgsMTcuMDc5OTk5OV",
"19LHsiYnVmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6NDYwOCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9",
"LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjI4ODAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzIifS",
"x7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjExNTIsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9",
"LHsiYnVmZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTQzMTYwLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifS",
"x7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjk1NDQwLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MSwidHlwZSI6IlZFQzQiLCJu",
"b3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE0MzE2MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOj",
"EsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0LCJieXRlT2Zmc2V0Ijo0ODk2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQs",
"InR5cGUiOiJWRUMzIiwibWluIjpbLTIzLC01LjQyNTAwMDE5LC0xN10sIm1heCI6WzIzLDUuNDI1MDAwMTksMTddfSx7ImJ1ZmZlclZpZXciOj",
"UsImJ5dGVPZmZzZXQiOjQ4OTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEw",
"LCJieXRlT2Zmc2V0IjozMDcyLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3Ijo2LC",
"JieXRlT2Zmc2V0IjoxMjI0LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcs",
"ImJ5dGVPZmZzZXQiOjE0MzE3MiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LC",
"JieXRlT2Zmc2V0Ijo5NTQ0OCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0s",
"eyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDMxNzIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LH",
"siYnVmZmVyVmlldyI6NCwiYnl0ZU9mZnNldCI6NTE4NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1p",
"biI6Wy0yMi4wNzk5OTk5LC0wLjU3NDk5OTk4OCwtMTYuMDc5OTk5OV0sIm1heCI6WzIyLjA3OTk5OTksMC41NzQ5OTk5ODgsMTYuMDc5OTk5OV",
"19LHsiYnVmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6NTE4NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9",
"LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjMyNjQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzIifS",
"x7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjEyOTYsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9",
"LHsiYnVmZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTQzMTg0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifS",
"x7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjk1NDU2LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MSwidHlwZSI6IlZFQzQiLCJu",
"b3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE0MzE4NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOj",
"EsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0LCJieXRlT2Zmc2V0Ijo1NDcyLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQs",
"InR5cGUiOiJWRUMzIiwibWluIjpbLTIyLC01LjQyNTAwMDE5LC0xNl0sIm1heCI6WzIyLDUuNDI1MDAwMTksMTZdfSx7ImJ1ZmZlclZpZXciOj",
"UsImJ5dGVPZmZzZXQiOjU0NzIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEw",
"LCJieXRlT2Zmc2V0IjozNDU2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3Ijo2LC",
"JieXRlT2Zmc2V0IjoxMzY4LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcs",
"ImJ5dGVPZmZzZXQiOjE0MzE5NiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LC",
"JieXRlT2Zmc2V0Ijo5NTQ2NCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0s",
"eyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDMxOTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LH",
"siYnVmZmVyVmlldyI6NCwiYnl0ZU9mZnNldCI6NTc2MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1p",
"biI6Wy0yOC4wNTk5OTk1LC0wLjQ3NDk5OTk5NCwtNy4zMDk5OTk5NF0sIm1heCI6WzI4LjA1OTk5OTUsMC40NzQ5OTk5OTQsNy4zMDk5OTk5NF",
"19LHsiYnVmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6NTc2MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9",
"LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjM2NDgsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzIifS",
"x7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjE0NDAsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9",
"LHsiYnVmZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTQzMjA4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MywidHlwZSI6IlZFQzMifS",
"x7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjk1NDcyLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MywidHlwZSI6IlZFQzQiLCJu",
"b3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE0MzIwOCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOj",
"MsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0LCJieXRlT2Zmc2V0Ijo2MDQ4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQs",
"InR5cGUiOiJWRUMzIiwibWluIjpbLTI4LC03Ljc3NTAwMDEsLTcuMjVdLCJtYXgiOlsyOCw3Ljc3NTAwMDEsNy4yNV19LHsiYnVmZmVyVmlldy",
"I6NSwiYnl0ZU9mZnNldCI6NjA0OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6",
"MTAsImJ5dGVPZmZzZXQiOjM4NDAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOj",
"YsImJ5dGVPZmZzZXQiOjE1MTIsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6",
"NywiYnl0ZU9mZnNldCI6MTQzMjQ0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MywidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOj",
"gsImJ5dGVPZmZzZXQiOjk1NDk2LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MywidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVl",
"fSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE0MzI0NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjMsInR5cGUiOiJWRUMzIn",
"0seyJidWZmZXJWaWV3Ijo0LCJieXRlT2Zmc2V0Ijo2MzM2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIiwi",
"bWluIjpbLTI4LC0xLjY0OTk5OTk4LC03LjI1XSwibWF4IjpbMjgsMS42NDk5OTk5OCw3LjI1XX0seyJidWZmZXJWaWV3Ijo1LCJieXRlT2Zmc2",
"V0Ijo2MzM2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMCwiYnl0ZU9mZnNl",
"dCI6NDAzMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6NiwiYnl0ZU9mZnNldC",
"I6MTU4NCwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo3LCJieXRlT2Zmc2V0",
"IjoxNDMyODAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldC",
"I6OTU1MjAsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjozLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmll",
"dyI6OSwiYnl0ZU9mZnNldCI6MTQzMjgwLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MywidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZX",
"ciOjQsImJ5dGVPZmZzZXQiOjY2MjQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMjUuMDU5",
"OTk5NSwtMC40NzQ5OTk5OTQsLTcuMzA5OTk5OTRdLCJtYXgiOlsyNS4wNTk5OTk1LDAuNDc0OTk5OTk0LDcuMzA5OTk5OTRdfSx7ImJ1ZmZlcl",
"ZpZXciOjUsImJ5dGVPZmZzZXQiOjY2MjQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZp",
"ZXciOjEwLCJieXRlT2Zmc2V0Ijo0MjI0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaW",
"V3Ijo2LCJieXRlT2Zmc2V0IjoxNjU2LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZp",
"ZXciOjcsImJ5dGVPZmZzZXQiOjE0MzMxNiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaW",
"V3Ijo4LCJieXRlT2Zmc2V0Ijo5NTU0NCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6",
"dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDMzMTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVk",
"VDMyJ9LHsiYnVmZmVyVmlldyI6NCwiYnl0ZU9mZnNldCI6NjkxMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVD",
"MyIsIm1pbiI6Wy0yNSwtNy43NzUwMDAxLC03LjI1XSwibWF4IjpbMjUsNy43NzUwMDAxLDcuMjVdfSx7ImJ1ZmZlclZpZXciOjUsImJ5dGVPZm",
"ZzZXQiOjY5MTIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEwLCJieXRlT2Zm",
"c2V0Ijo0NDE2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3Ijo2LCJieXRlT2Zmc2",
"V0IjoxNzI4LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZz",
"ZXQiOjE0MzMyOCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2",
"V0Ijo5NTU1MiwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJW",
"aWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDMzMjgsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVm",
"lldyI6NCwiYnl0ZU9mZnNldCI6NzIwMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6Wy0yNSwt",
"MS42NDk5OTk5OCwtNy4yNV0sIm1heCI6WzI1LDEuNjQ5OTk5OTgsNy4yNV19LHsiYnVmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6NzIwMCwiY2",
"9tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjQ2MDgsImNv",
"bXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjE4MDAsImNvbX",
"BvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTQzMzQwLCJj",
"b21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjk1NTYwLCJjb2",
"1wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVP",
"ZmZzZXQiOjE0MzM0MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0LCJieXRlT2",
"Zmc2V0Ijo3NDg4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIiwibWluIjpbLTI2LjA1OTk5OTUsLTAuNDc0",
"OTk5OTk0LC03LjMwOTk5OTk0XSwibWF4IjpbMjYuMDU5OTk5NSwwLjQ3NDk5OTk5NCw3LjMwOTk5OTk0XX0seyJidWZmZXJWaWV3Ijo1LCJieX",
"RlT2Zmc2V0Ijo3NDg4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMCwiYnl0",
"ZU9mZnNldCI6NDgwMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6NiwiYnl0ZU",
"9mZnNldCI6MTg3MiwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo3LCJieXRl",
"T2Zmc2V0IjoxNDMzNTIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU",
"9mZnNldCI6OTU1NjgsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVm",
"ZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTQzMzUyLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1Zm",
"ZlclZpZXciOjQsImJ5dGVPZmZzZXQiOjc3NzYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlst",
"MjYsLTcuNzc1MDAwMSwtNy4yNV0sIm1heCI6WzI2LDcuNzc1MDAwMSw3LjI1XX0seyJidWZmZXJWaWV3Ijo1LCJieXRlT2Zmc2V0Ijo3Nzc2LC",
"Jjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMCwiYnl0ZU9mZnNldCI6NDk5Miwi",
"Y29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6NiwiYnl0ZU9mZnNldCI6MTk0NCwiY2",
"9tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo3LCJieXRlT2Zmc2V0IjoxNDMzNjQs",
"ImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldCI6OTU1NzYsIm",
"NvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0",
"ZU9mZnNldCI6MTQzMzY0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQsImJ5dG",
"VPZmZzZXQiOjgwNjQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMjYsLTEuNjQ5OTk5OTgs",
"LTcuMjVdLCJtYXgiOlsyNiwxLjY0OTk5OTk4LDcuMjVdfSx7ImJ1ZmZlclZpZXciOjUsImJ5dGVPZmZzZXQiOjgwNjQsImNvbXBvbmVudFR5cG",
"UiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEwLCJieXRlT2Zmc2V0Ijo1MTg0LCJjb21wb25lbnRUeXBl",
"Ijo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3Ijo2LCJieXRlT2Zmc2V0IjoyMDE2LCJjb21wb25lbnRUeXBlIj",
"o1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE0MzM3NiwiY29tcG9uZW50VHlw",
"ZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0Ijo5NTU4NCwiY29tcG9uZW50VHlwZS",
"I6NTEyMiwiY291bnQiOjEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDMz",
"NzYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NCwiYnl0ZU9mZnNldCI6ODM1Mi",
"wiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6Wy0xOC4wNTk5OTk1LC0wLjQwMDAwMDAwNiwtMTgu",
"MDU5OTk5NV0sIm1heCI6WzE4LjA1OTk5OTUsMC40MDAwMDAwMDYsMTguMDU5OTk5NV19LHsiYnVmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6OD",
"M1MiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjUz",
"NzYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjIwOD",
"gsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTQz",
"Mzg4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjk1NT",
"kyLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjks",
"ImJ5dGVPZmZzZXQiOjE0MzM4OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0LC",
"JieXRlT2Zmc2V0Ijo4NjQwLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIiwibWluIjpbLTE4LC02LjE5OTk5",
"OTgxLC0xOF0sIm1heCI6WzE4LDYuMTk5OTk5ODEsMThdfSx7ImJ1ZmZlclZpZXciOjUsImJ5dGVPZmZzZXQiOjg2NDAsImNvbXBvbmVudFR5cG",
"UiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEwLCJieXRlT2Zmc2V0Ijo1NTY4LCJjb21wb25lbnRUeXBl",
"Ijo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMyIn0seyJidWZmZXJWaWV3Ijo2LCJieXRlT2Zmc2V0IjoyMTYwLCJjb21wb25lbnRUeXBlIj",
"o1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE0MzQwMCwiY29tcG9uZW50VHlw",
"ZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0Ijo5NTYwMCwiY29tcG9uZW50VHlwZS",
"I6NTEyMiwiY291bnQiOjEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDM0",
"MDAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NCwiYnl0ZU9mZnNldCI6ODkyOC",
"wiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6Wy0xMy4wNjAwMDA0LC0wLjQwMDAwMDAwNiwtNy4w",
"NTk5OTk5NF0sIm1heCI6WzEzLjA2MDAwMDQsMC40MDAwMDAwMDYsNy4wNTk5OTk5NF19LHsiYnVmZmVyVmlldyI6NSwiYnl0ZU9mZnNldCI6OD",
"kyOCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTAsImJ5dGVPZmZzZXQiOjU3",
"NjAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzIifSx7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjIyMz",
"IsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTQz",
"NDEyLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjk1Nj",
"A4LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjks",
"ImJ5dGVPZmZzZXQiOjE0MzQxMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0LC",
"JieXRlT2Zmc2V0Ijo5MjE2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIiwibWluIjpbLTEzLC00LjY5OTk5",
"OTgxLC03XSwibWF4IjpbMTMsNC42OTk5OTk4MSw3XX0seyJidWZmZXJWaWV3Ijo1LCJieXRlT2Zmc2V0Ijo5MjE2LCJjb21wb25lbnRUeXBlIj",
"o1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMCwiYnl0ZU9mZnNldCI6NTk1MiwiY29tcG9uZW50VHlwZSI6",
"NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVyVmlldyI6NiwiYnl0ZU9mZnNldCI6MjMwNCwiY29tcG9uZW50VHlwZSI6NT",
"EyMywiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo3LCJieXRlT2Zmc2V0IjoxNDM0MjQsImNvbXBvbmVudFR5cGUi",
"OjUxMjYsImNvdW50IjoxLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldCI6OTU2MTYsImNvbXBvbmVudFR5cGUiOj",
"UxMjIsImNvdW50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTQzNDI0",
"LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQsImJ5dGVPZmZzZXQiOjk1MDQsIm",
"NvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOlstMSwtMSwtMV0sIm1heCI6WzEsMSwxXX0seyJidWZm",
"ZXJWaWV3Ijo1LCJieXRlT2Zmc2V0Ijo5NTA0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIn0seyJidWZmZX",
"JWaWV3IjoxMCwiYnl0ZU9mZnNldCI6NjE0NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMiJ9LHsiYnVmZmVy",
"VmlldyI6NiwiYnl0ZU9mZnNldCI6MjM3NiwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZX",
"JWaWV3Ijo3LCJieXRlT2Zmc2V0IjoxNDM0MzYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo2OSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZl",
"clZpZXciOjgsImJ5dGVPZmZzZXQiOjk1NjI0LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6NjksInR5cGUiOiJWRUM0Iiwibm9ybWFsaX",
"plZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDM0MzYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo2OSwidHlw",
"ZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE0NDI2NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjMwNiwidH",
"lwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjk2MTc2LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MzA2LCJ0",
"eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTQ0MjY0LCJjb21wb25lbnRUeXBlIj",
"o1MTI2LCJjb3VudCI6MzA2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTQ3OTM2LCJjb21wb25lbnRUeXBl",
"Ijo1MTI2LCJjb3VudCI6MzIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0Ijo5ODYyNCwiY29tcG9uZW50VHlwZS",
"I6NTEyMiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTQ3",
"OTM2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MzIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo3LCJieXRlT2Zmc2V0IjoxND",
"gzMjAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNTAsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0Ijo5",
"ODg4MCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjI1MCwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZX",
"ciOjksImJ5dGVPZmZzZXQiOjE0ODMyMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI1MCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZp",
"ZXciOjcsImJ5dGVPZmZzZXQiOjE1MTMyMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI1NTksInR5cGUiOiJWRUMzIn0seyJidWZmZX",
"JWaWV3Ijo4LCJieXRlT2Zmc2V0IjoxMDA4ODAsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyNTU5LCJ0eXBlIjoiVkVDNCIsIm5vcm1h",
"bGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTUxMzIwLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjU1OS",
"widHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE4MjAyOCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEz",
"LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldCI6MTIxMzUyLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MT",
"MsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxODIwMjgsImNvbXBvbmVudFR5",
"cGUiOjUxMjYsImNvdW50IjoxMywidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE4MjE4NCwiY29tcG9uZW50VH",
"lwZSI6NTEyNiwiY291bnQiOjUxMCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjEyMTQ1NiwiY29tcG9uZW50",
"VHlwZSI6NTEyMiwiY291bnQiOjUxMCwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZX",
"QiOjE4MjE4NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjUxMCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZz",
"ZXQiOjE4ODMwNCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEwOCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZm",
"ZzZXQiOjEyNTUzNiwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjEwOCwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1",
"ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE4ODMwNCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEwOCwidHlwZSI6IlZFQzMifSx7Im",
"J1ZmZlclZpZXciOjQsImJ5dGVPZmZzZXQiOjk3OTIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo4NCwidHlwZSI6IlZFQzMiLCJtaW4i",
"OlstMC45NzQ5Mjc5MDIsLTEsLTFdLCJtYXgiOlswLjk3NDkyNzkwMiwxLDFdfSx7ImJ1ZmZlclZpZXciOjUsImJ5dGVPZmZzZXQiOjk3OTIsIm",
"NvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo4NCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjI0NDgsImNv",
"bXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoxNTYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE4OTYwMC",
"wiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjc2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldCI6MTI2NDAw",
"LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6NzYsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LC",
"JieXRlT2Zmc2V0IjoxODk2MDAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo3NiwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjcs",
"ImJ5dGVPZmZzZXQiOjE5MDUxMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQ5LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OC",
"wiYnl0ZU9mZnNldCI6MTI3MDA4LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6NDksInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1",
"ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxOTA1MTIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0OSwidHlwZSI6IlZFQz",
"MifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE5MTEwMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjIzMiwidHlwZSI6IlZF",
"QzMifSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjEyNzQwMCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjIzMiwidHlwZSI6Il",
"ZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE5MTEwMCwiY29tcG9uZW50VHlwZSI6NTEyNiwi",
"Y291bnQiOjIzMiwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE5Mzg4NCwiY29tcG9uZW50VHlwZSI6NTEyNi",
"wiY291bnQiOjIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0IjoxMjkyNTYsImNvbXBvbmVudFR5cGUiOjUxMjIs",
"ImNvdW50IjoyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTkzODg0LCJjb2",
"1wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MiwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQsImJ5dGVPZmZzZXQiOjEwODAwLCJjb21w",
"b25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTU0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6Wy02MiwxOS4wNDk5OTkyLC0xNDEuODUwMDA2XSwibWF4Ij",
"pbMTIwLDIzLjM1MDAwMDQsMTU5LjI1XX0seyJidWZmZXJWaWV3Ijo1LCJieXRlT2Zmc2V0IjoxMDgwMCwiY29tcG9uZW50VHlwZSI6NTEyNiwi",
"Y291bnQiOjE1NCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjYsImJ5dGVPZmZzZXQiOjI3NjAsImNvbXBvbmVudFR5cGUiOjUxMjMsIm",
"NvdW50IjoxOTgsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE5MzkwOCwiY29tcG9uZW50VHlwZSI6NTEy",
"NiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0IjoxMjkyNzIsImNvbXBvbmVudFR5cGUiOjUxMj",
"IsImNvdW50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTkzOTA4LCJj",
"b21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQsImJ5dGVPZmZzZXQiOjEyNjQ4LCJjb2",
"1wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjgsInR5cGUiOiJWRUMzIiwibWluIjpbNzQuMTk5OTk2OSwxMi41LC04Ny44MDAwMDMxXSwibWF4",
"IjpbMTIxLjgwMDAwMywxNS44OTk5OTk2LDk0LjgwMDAwMzFdfSx7ImJ1ZmZlclZpZXciOjUsImJ5dGVPZmZzZXQiOjEyNjQ4LCJjb21wb25lbn",
"RUeXBlIjo1MTI2LCJjb3VudCI6MjgsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo2LCJieXRlT2Zmc2V0IjozMTU2LCJjb21wb25lbnRU",
"eXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjE5MzkyMCwiY29tcG9uZW",
"50VHlwZSI6NTEyNiwiY291bnQiOjEsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0IjoxMjkyODAsImNvbXBvbmVu",
"dFR5cGUiOjUxMjIsImNvdW50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldC",
"I6MTkzOTIwLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQi",
"OjE5MzkzMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEwLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiYnl0ZU9mZnNldC",
"I6MTI5Mjg4LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MTAsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJW",
"aWV3Ijo5LCJieXRlT2Zmc2V0IjoxOTM5MzIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxMCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlcl",
"ZpZXciOjcsImJ5dGVPZmZzZXQiOjE5NDA1MiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjY3NCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZl",
"clZpZXciOjgsImJ5dGVPZmZzZXQiOjEyOTM2OCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjY3NCwidHlwZSI6IlZFQzQiLCJub3JtYW",
"xpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE5NDA1MiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjY3NCwi",
"dHlwZSI6IlZFQzMifV0sInNhbXBsZXJzIjpbeyJtYWdGaWx0ZXIiOjk3MjksIm1pbkZpbHRlciI6OTk4N31dLCJpbWFnZXMiOlt7Im5hbWUiOi",
"J0ZXgtYmxvY2stZ3JleSIsImJ1ZmZlclZpZXciOjAsIm1pbWVUeXBlIjoiaW1hZ2Uvd2VicCJ9LHsibmFtZSI6InRleC1icmljay1jcmVhbSIs",
"ImJ1ZmZlclZpZXciOjEsIm1pbWVUeXBlIjoiaW1hZ2Uvd2VicCJ9LHsibmFtZSI6InRleC1icmljay1waW5rIiwiYnVmZmVyVmlldyI6MiwibW",
"ltZVR5cGUiOiJpbWFnZS93ZWJwIn0seyJuYW1lIjoidGV4LWJyaWNrLXJlZCIsImJ1ZmZlclZpZXciOjMsIm1pbWVUeXBlIjoiaW1hZ2Uvd2Vi",
"cCJ9XSwidGV4dHVyZXMiOlt7InNhbXBsZXIiOjAsImV4dGVuc2lvbnMiOnsiRVhUX3RleHR1cmVfd2VicCI6eyJzb3VyY2UiOjB9fX0seyJzYW",
"1wbGVyIjowLCJleHRlbnNpb25zIjp7IkVYVF90ZXh0dXJlX3dlYnAiOnsic291cmNlIjoxfX19LHsic2FtcGxlciI6MCwiZXh0ZW5zaW9ucyI6",
"eyJFWFRfdGV4dHVyZV93ZWJwIjp7InNvdXJjZSI6Mn19fSx7InNhbXBsZXIiOjAsImV4dGVuc2lvbnMiOnsiRVhUX3RleHR1cmVfd2VicCI6ey",
"Jzb3VyY2UiOjN9fX1dLCJtYXRlcmlhbHMiOlt7Im5hbWUiOiJBQ1doaXRlIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFj",
"dG9yIjpbMC43NTQ4NDk5NywwLjc3Mzg1MDAyNCwwLjc1NDg0OTk3LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLj",
"U1MDAwMDAxMn0sImRvdWJsZVNpZGVkIjp0cnVlfSx7Im5hbWUiOiJGcmFtZURhcmsiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29s",
"b3JGYWN0b3IiOlswLjAyODk5MDAwMDUsMC4wMzIyODAwMDE4LDAuMDM1NzUwMDAxNywxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0",
"ZhY3RvciI6MC42MDAwMDAwMjR9LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJuYW1lIjoiR2xhc3NCbHVlIiwicGJyTWV0YWxsaWNSb3VnaG5lc3Mi",
"OnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4xNDgzMDAwMDcsMC4zMDE2Nzk5OTksMC40NTYyNTk5OTYsMV0sIm1ldGFsbGljRmFjdG9yIjowLjMwMD",
"AwMDAxMiwicm91Z2huZXNzRmFjdG9yIjowLjE0MDAwMDAwMX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7Im5hbWUiOiJTdGVlbCIsInBick1ldGFs",
"bGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuNDg1NDM5OTg2LDAuNTMxMDUwMDI2LDAuNTc4OTA5OTkzLDFdLCJtZXRhbGxpY0",
"ZhY3RvciI6MC42OTk5OTk5ODgsInJvdWdobmVzc0ZhY3RvciI6MC4zMDAwMDAwMTJ9LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJuYW1lIjoiV2hp",
"dGVQYWludCIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuOTE0MTEwMDA1LDAuODcyNzMwMDE3LDAuNzczOD",
"UwMDI0LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjg3OTk5OTk5NX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7Im5h",
"bWUiOiJCbG9ja0dyZXkiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JUZXh0dXJlIjp7ImluZGV4IjowfSwibWV0YWxsaWNGYW",
"N0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC45NDk5OTk5ODh9LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJuYW1lIjoiQnJpY2tDcmVhbSIsInBi",
"ck1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvclRleHR1cmUiOnsiaW5kZXgiOjF9LCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRm",
"FjdG9yIjowLjk0OTk5OTk4OH0sImRvdWJsZVNpZGVkIjp0cnVlfSx7Im5hbWUiOiJCcmlja1BpbmsiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6",
"eyJiYXNlQ29sb3JUZXh0dXJlIjp7ImluZGV4IjoyfSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC45NDk5OTk5ODh9LC",
"Jkb3VibGVTaWRlZCI6dHJ1ZX0seyJuYW1lIjoiQnJpY2tSZWQiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JUZXh0dXJlIjp7",
"ImluZGV4IjozfSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC45NDk5OTk5ODh9LCJkb3VibGVTaWRlZCI6dHJ1ZX0sey",
"JuYW1lIjoiQ29uY3JldGUiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjYxMjA3MDAyNCwwLjU5NTM1OTk4",
"MSwwLjU0Njc1MDAwOSwxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC45NDk5OTk5ODh9LCJkb3VibGVTaWRlZCI6dH",
"J1ZX0seyJuYW1lIjoiRG9vckJyb3duIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4wNDMyOTk5OTkxLDAu",
"MDIwMjc5OTk5OCwwLjAxMTIzOTk5OTksMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuNjAwMDAwMDI0fSwiZG91Ym",
"xlU2lkZWQiOnRydWV9LHsibmFtZSI6IkdsYXNzRGFyayIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMDgx",
"NTI5OTk3MywwLjE2NDI3OTk5NywwLjI1Nzc4OTk5OSwxXSwibWV0YWxsaWNGYWN0b3IiOjAuMzAwMDAwMDEyLCJyb3VnaG5lc3NGYWN0b3IiOj",
"AuMTU5OTk5OTk2fSwiZG91YmxlU2lkZWQiOnRydWV9LHsibmFtZSI6IlJvb2ZHcmV5IiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNv",
"bG9yRmFjdG9yIjpbMC4wOTMxNzAwMDIxLDAuMTQ4MzAwMDA3LDAuMjM3MjUsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3",
"IiOjAuODAwMDAwMDEyfSwiZG91YmxlU2lkZWQiOnRydWV9LHsibmFtZSI6IkZpbkdyZXkiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNl",
"Q29sb3JGYWN0b3IiOlswLjExODk4OTk5NywwLjEzMzIxMDAwMywwLjE1NjE3OTk5NCwxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0",
"ZhY3RvciI6MC42OTk5OTk5ODh9LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJuYW1lIjoiRmxhZ1JlZCIsInBick1ldGFsbGljUm91Z2huZXNzIjp7",
"ImJhc2VDb2xvckZhY3RvciI6WzAuNTMxMDUwMDI2LDAuMDA2MzEwMDAwMDgsMC4wMDM4NjAwMDAwNiwxXSwibWV0YWxsaWNGYWN0b3IiOjAsIn",
"JvdWdobmVzc0ZhY3RvciI6MC44NTAwMDAwMjR9LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJuYW1lIjoiUmFpbEdyZXkiLCJwYnJNZXRhbGxpY1Jv",
"dWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjI2ODQwOTk5NywwLjMwMTY3OTk5OSwwLjMxMzIzOTk5MiwxXSwibWV0YWxsaWNGYWN0b3",
"IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC44NTAwMDAwMjR9LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJuYW1lIjoiUmFpbEJyb3duIiwicGJyTWV0",
"YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4xNTYxNzk5OTQsMC4wNjU2NTk5OTk4LDAuMDM5NDI5OTk5OSwxXSwibWV0YW",
"xsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC44OTk5OTk5NzZ9LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJuYW1lIjoiUm9vZkJsdWUi",
"LCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjAwNjMxMDAwMDA4LDAuMTg5OTQwMDA2LDAuNTE1NjAwMDI2LD",
"FdLCJtZXRhbGxpY0ZhY3RvciI6MC4zMDAwMDAwMTIsInJvdWdobmVzc0ZhY3RvciI6MC40MTk5OTk5ODd9LCJkb3VibGVTaWRlZCI6dHJ1ZX0s",
"eyJuYW1lIjoiRnJhbWVHcmVlbiIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMDIyOTg5OTk5NSwwLjA1Nj",
"A5OTk5OTcsMC4wMzU3NTAwMDE3LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjU1MDAwMDAxMn0sImRvdWJsZVNp",
"ZGVkIjp0cnVlfV0sIm1lc2hlcyI6W3sicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MCwiTk9STUFMIjoxfSwiaW5kaW",
"NlcyI6MiwibWF0ZXJpYWwiOjB9XX0seyJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjowLCJOT1JNQUwiOjF9LCJpbmRp",
"Y2VzIjoyLCJtYXRlcmlhbCI6MX1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjAsIk5PUk1BTCI6MX0sImluZG",
"ljZXMiOjIsIm1hdGVyaWFsIjoyfV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MCwiTk9STUFMIjoxfSwiaW5k",
"aWNlcyI6MiwibWF0ZXJpYWwiOjN9XX0seyJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjowLCJOT1JNQUwiOjF9LCJpbm",
"RpY2VzIjoyLCJtYXRlcmlhbCI6NH1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjE4LCJOT1JNQUwiOjE5LCJU",
"RVhDT09SRF8wIjoyMH0sImluZGljZXMiOjIxLCJtYXRlcmlhbCI6NX1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT0",
"4iOjI1LCJOT1JNQUwiOjI2LCJURVhDT09SRF8wIjoyN30sImluZGljZXMiOjI4LCJtYXRlcmlhbCI6Nn1dfSx7InByaW1pdGl2ZXMiOlt7ImF0",
"dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjMyLCJOT1JNQUwiOjMzLCJURVhDT09SRF8wIjozNH0sImluZGljZXMiOjM1LCJtYXRlcmlhbCI6NX1dfS",
"x7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjM5LCJOT1JNQUwiOjQwLCJURVhDT09SRF8wIjo0MX0sImluZGljZXMi",
"OjQyLCJtYXRlcmlhbCI6Nn1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjQ2LCJOT1JNQUwiOjQ3LCJURVhDT0",
"9SRF8wIjo0OH0sImluZGljZXMiOjQ5LCJtYXRlcmlhbCI6NX1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjUz",
"LCJOT1JNQUwiOjU0LCJURVhDT09SRF8wIjo1NX0sImluZGljZXMiOjU2LCJtYXRlcmlhbCI6Nn1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYn",
"V0ZXMiOnsiUE9TSVRJT04iOjYwLCJOT1JNQUwiOjYxLCJURVhDT09SRF8wIjo2Mn0sImluZGljZXMiOjYzLCJtYXRlcmlhbCI6NX1dfSx7InBy",
"aW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjY3LCJOT1JNQUwiOjY4LCJURVhDT09SRF8wIjo2OX0sImluZGljZXMiOjcwLC",
"JtYXRlcmlhbCI6N31dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjc0LCJOT1JNQUwiOjc1LCJURVhDT09SRF8w",
"Ijo3Nn0sImluZGljZXMiOjc3LCJtYXRlcmlhbCI6Nn1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjgxLCJOT1",
"JNQUwiOjgyLCJURVhDT09SRF8wIjo4M30sImluZGljZXMiOjg0LCJtYXRlcmlhbCI6NX1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMi",
"OnsiUE9TSVRJT04iOjg4LCJOT1JNQUwiOjg5LCJURVhDT09SRF8wIjo5MH0sImluZGljZXMiOjkxLCJtYXRlcmlhbCI6N31dfSx7InByaW1pdG",
"l2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjk1LCJOT1JNQUwiOjk2LCJURVhDT09SRF8wIjo5N30sImluZGljZXMiOjk4LCJtYXRl",
"cmlhbCI6Nn1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjEwMiwiTk9STUFMIjoxMDMsIlRFWENPT1JEXzAiOj",
"EwNH0sImluZGljZXMiOjEwNSwibWF0ZXJpYWwiOjV9XX0seyJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxMDksIk5P",
"Uk1BTCI6MTEwLCJURVhDT09SRF8wIjoxMTF9LCJpbmRpY2VzIjoxMTIsIm1hdGVyaWFsIjo3fV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidX",
"RlcyI6eyJQT1NJVElPTiI6MTE2LCJOT1JNQUwiOjExNywiVEVYQ09PUkRfMCI6MTE4fSwiaW5kaWNlcyI6MTE5LCJtYXRlcmlhbCI6Nn1dfSx7",
"InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjEyMywiTk9STUFMIjoxMjQsIlRFWENPT1JEXzAiOjEyNX0sImluZGljZX",
"MiOjEyNiwibWF0ZXJpYWwiOjV9XX0seyJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxMzAsIk5PUk1BTCI6MTMxLCJU",
"RVhDT09SRF8wIjoxMzJ9LCJpbmRpY2VzIjoxMzMsIm1hdGVyaWFsIjo4fV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVE",
"lPTiI6MTM3LCJOT1JNQUwiOjEzOCwiVEVYQ09PUkRfMCI6MTM5fSwiaW5kaWNlcyI6MTQwLCJtYXRlcmlhbCI6NX1dfSx7InByaW1pdGl2ZXMi",
"Olt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjE0NCwiTk9STUFMIjoxNDUsIlRFWENPT1JEXzAiOjE0Nn0sImluZGljZXMiOjE0NywibWF0ZX",
"JpYWwiOjh9XX0seyJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxNTEsIk5PUk1BTCI6MTUyLCJURVhDT09SRF8wIjox",
"NTN9LCJpbmRpY2VzIjoxNTQsIm1hdGVyaWFsIjo1fV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTU4LCJOT1",
"JNQUwiOjE1OSwiVEVYQ09PUkRfMCI6MTYwfSwiaW5kaWNlcyI6MTYxLCJtYXRlcmlhbCI6OH1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0",
"ZXMiOnsiUE9TSVRJT04iOjE2NSwiTk9STUFMIjoxNjYsIlRFWENPT1JEXzAiOjE2N30sImluZGljZXMiOjE2OCwibWF0ZXJpYWwiOjZ9XX0sey",
"JwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxNzIsIk5PUk1BTCI6MTczLCJURVhDT09SRF8wIjoxNzR9LCJpbmRpY2Vz",
"IjoxNzUsIm1hdGVyaWFsIjo1fV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTc5LCJOT1JNQUwiOjE4MCwiVE",
"VYQ09PUkRfMCI6MTgxfSwiaW5kaWNlcyI6MTgyLCJtYXRlcmlhbCI6OH1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJ",
"T04iOjE4NiwiTk9STUFMIjoxODcsIlRFWENPT1JEXzAiOjE4OH0sImluZGljZXMiOjE4OSwibWF0ZXJpYWwiOjZ9XX0seyJwcmltaXRpdmVzIj",
"pbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxOTMsIk5PUk1BTCI6MTk0LCJURVhDT09SRF8wIjoxOTV9LCJpbmRpY2VzIjoxOTYsIm1hdGVy",
"aWFsIjo1fV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjAwLCJOT1JNQUwiOjIwMSwiVEVYQ09PUkRfMCI6Mj",
"AyfSwiaW5kaWNlcyI6MjAzLCJtYXRlcmlhbCI6OH1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjIwNywiTk9S",
"TUFMIjoyMDgsIlRFWENPT1JEXzAiOjIwOX0sImluZGljZXMiOjIxMCwibWF0ZXJpYWwiOjZ9XX0seyJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dG",
"VzIjp7IlBPU0lUSU9OIjoyMTQsIk5PUk1BTCI6MjE1LCJURVhDT09SRF8wIjoyMTZ9LCJpbmRpY2VzIjoyMTcsIm1hdGVyaWFsIjo1fV19LHsi",
"cHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjIxLCJOT1JNQUwiOjIyMiwiVEVYQ09PUkRfMCI6MjIzfSwiaW5kaWNlcy",
"I6MjI0LCJtYXRlcmlhbCI6OH1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjIyOCwiTk9STUFMIjoyMjksIlRF",
"WENPT1JEXzAiOjIzMH0sImluZGljZXMiOjIzMSwibWF0ZXJpYWwiOjV9XX0seyJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU",
"9OIjoyMzUsIk5PUk1BTCI6MjM2LCJURVhDT09SRF8wIjoyMzd9LCJpbmRpY2VzIjoyMzgsIm1hdGVyaWFsIjo2fV19LHsicHJpbWl0aXZlcyI6",
"W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjQyLCJOT1JNQUwiOjI0MywiVEVYQ09PUkRfMCI6MjQ0fSwiaW5kaWNlcyI6MjQ1LCJtYXRlcm",
"lhbCI6NX1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjI0MiwiTk9STUFMIjoyNDMsIlRFWENPT1JEXzAiOjI0",
"NH0sImluZGljZXMiOjI0NSwibWF0ZXJpYWwiOjZ9XX0seyJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjowLCJOT1JNQU",
"wiOjF9LCJpbmRpY2VzIjoyLCJtYXRlcmlhbCI6OX1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjAsIk5PUk1B",
"TCI6MX0sImluZGljZXMiOjIsIm1hdGVyaWFsIjoxMH1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjAsIk5PUk",
"1BTCI6MX0sImluZGljZXMiOjIsIm1hdGVyaWFsIjoxMX1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjAsIk5P",
"Uk1BTCI6MX0sImluZGljZXMiOjIsIm1hdGVyaWFsIjoxMn1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjAsIk",
"5PUk1BTCI6MX0sImluZGljZXMiOjIsIm1hdGVyaWFsIjoxM31dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjAs",
"Ik5PUk1BTCI6MX0sImluZGljZXMiOjIsIm1hdGVyaWFsIjoxNH1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOj",
"I3MCwiTk9STUFMIjoyNzF9LCJpbmRpY2VzIjoyNzIsIm1hdGVyaWFsIjozfV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJ",
"VElPTiI6MCwiTk9STUFMIjoxfSwiaW5kaWNlcyI6MiwibWF0ZXJpYWwiOjE1fV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1",
"NJVElPTiI6MCwiTk9STUFMIjoxfSwiaW5kaWNlcyI6MiwibWF0ZXJpYWwiOjE2fV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQ",
"T1NJVElPTiI6MCwiTk9STUFMIjoxfSwiaW5kaWNlcyI6MiwibWF0ZXJpYWwiOjE3fV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6ey",
"JQT1NJVElPTiI6Mjg1LCJOT1JNQUwiOjI4Nn0sImluZGljZXMiOjI4NywibWF0ZXJpYWwiOjEyfV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmli",
"dXRlcyI6eyJQT1NJVElPTiI6MjkxLCJOT1JNQUwiOjI5Mn0sImluZGljZXMiOjI5MywibWF0ZXJpYWwiOjE3fV19LHsicHJpbWl0aXZlcyI6W3",
"siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjcwLCJOT1JNQUwiOjI3MX0sImluZGljZXMiOjI3MiwibWF0ZXJpYWwiOjJ9XX0seyJwcmltaXRp",
"dmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjowLCJOT1JNQUwiOjF9LCJpbmRpY2VzIjoyLCJtYXRlcmlhbCI6MTh9XX1dLCJub2Rlcy",
"I6W3sibWVzaCI6MCwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjoz",
"LCJST1RBVElPTiI6NCwiU0NBTEUiOjV9fX19LHsibWVzaCI6MSwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdH",
"RyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjo2LCJST1RBVElPTiI6NywiU0NBTEUiOjh9fX19LHsibWVzaCI6MiwiZXh0ZW5zaW9ucyI6eyJFWFRf",
"bWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjo5LCJST1RBVElPTiI6MTAsIlNDQUxFIjoxMX19fX0sey",
"JtZXNoIjozLCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjEyLCJS",
"T1RBVElPTiI6MTMsIlNDQUxFIjoxNH19fX0seyJtZXNoIjo0LCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dH",
"JpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjE1LCJST1RBVElPTiI6MTYsIlNDQUxFIjoxN319fX0seyJtZXNoIjo1LCJleHRlbnNpb25zIjp7IkVY",
"VF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjIyLCJST1RBVElPTiI6MjMsIlNDQUxFIjoyNH19fX",
"0seyJtZXNoIjo2LCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjI5",
"LCJST1RBVElPTiI6MzAsIlNDQUxFIjozMX19fX0seyJtZXNoIjo3LCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7Im",
"F0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjM2LCJST1RBVElPTiI6MzcsIlNDQUxFIjozOH19fX0seyJtZXNoIjo4LCJleHRlbnNpb25zIjp7",
"IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjQzLCJST1RBVElPTiI6NDQsIlNDQUxFIjo0NX",
"19fX0seyJtZXNoIjo5LCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04i",
"OjUwLCJST1RBVElPTiI6NTEsIlNDQUxFIjo1Mn19fX0seyJtZXNoIjoxMCwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZy",
"I6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjo1NywiUk9UQVRJT04iOjU4LCJTQ0FMRSI6NTl9fX19LHsibWVzaCI6MTEsImV4dGVuc2lv",
"bnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6NjQsIlJPVEFUSU9OIjo2NSwiU0NBTE",
"UiOjY2fX19fSx7Im1lc2giOjEyLCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNM",
"QVRJT04iOjcxLCJST1RBVElPTiI6NzIsIlNDQUxFIjo3M319fX0seyJtZXNoIjoxMywiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdG",
"FuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjo3OCwiUk9UQVRJT04iOjc5LCJTQ0FMRSI6ODB9fX19LHsibWVzaCI6MTQsImV4",
"dGVuc2lvbnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6ODUsIlJPVEFUSU9OIjo4Ni",
"wiU0NBTEUiOjg3fX19fSx7Im1lc2giOjE1LCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsi",
"VFJBTlNMQVRJT04iOjkyLCJST1RBVElPTiI6OTMsIlNDQUxFIjo5NH19fX0seyJtZXNoIjoxNiwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncH",
"VfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjo5OSwiUk9UQVRJT04iOjEwMCwiU0NBTEUiOjEwMX19fX0seyJtZXNo",
"IjoxNywiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjoxMDYsIlJPVE",
"FUSU9OIjoxMDcsIlNDQUxFIjoxMDh9fX19LHsibWVzaCI6MTgsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0",
"cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6MTEzLCJST1RBVElPTiI6MTE0LCJTQ0FMRSI6MTE1fX19fSx7Im1lc2giOjE5LCJleHRlbnNpb25zIj",
"p7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjEyMCwiUk9UQVRJT04iOjEyMSwiU0NBTEUi",
"OjEyMn19fX0seyJtZXNoIjoyMCwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTE",
"FUSU9OIjoxMjcsIlJPVEFUSU9OIjoxMjgsIlNDQUxFIjoxMjl9fX19LHsibWVzaCI6MjEsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hfZ3B1X2lu",
"c3RhbmNpbmciOnsiYXR0cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6MTM0LCJST1RBVElPTiI6MTM1LCJTQ0FMRSI6MTM2fX19fSx7Im1lc2giOj",
"IyLCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjE0MSwiUk9UQVRJ",
"T04iOjE0MiwiU0NBTEUiOjE0M319fX0seyJtZXNoIjoyMywiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaW",
"J1dGVzIjp7IlRSQU5TTEFUSU9OIjoxNDgsIlJPVEFUSU9OIjoxNDksIlNDQUxFIjoxNTB9fX19LHsibWVzaCI6MjQsImV4dGVuc2lvbnMiOnsi",
"RVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6MTU1LCJST1RBVElPTiI6MTU2LCJTQ0FMRSI6MT",
"U3fX19fSx7Im1lc2giOjI1LCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJ",
"T04iOjE2MiwiUk9UQVRJT04iOjE2MywiU0NBTEUiOjE2NH19fX0seyJtZXNoIjoyNiwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdG",
"FuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjoxNjksIlJPVEFUSU9OIjoxNzAsIlNDQUxFIjoxNzF9fX19LHsibWVzaCI6Mjcs",
"ImV4dGVuc2lvbnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6MTc2LCJST1RBVElPTi",
"I6MTc3LCJTQ0FMRSI6MTc4fX19fSx7Im1lc2giOjI4LCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0",
"ZXMiOnsiVFJBTlNMQVRJT04iOjE4MywiUk9UQVRJT04iOjE4NCwiU0NBTEUiOjE4NX19fX0seyJtZXNoIjoyOSwiZXh0ZW5zaW9ucyI6eyJFWF",
"RfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjoxOTAsIlJPVEFUSU9OIjoxOTEsIlNDQUxFIjoxOTJ9",
"fX19LHsibWVzaCI6MzAsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0cmlidXRlcyI6eyJUUkFOU0xBVElPTi",
"I6MTk3LCJST1RBVElPTiI6MTk4LCJTQ0FMRSI6MTk5fX19fSx7Im1lc2giOjMxLCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5j",
"aW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjIwNCwiUk9UQVRJT04iOjIwNSwiU0NBTEUiOjIwNn19fX0seyJtZXNoIjozMiwiZX",
"h0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjoyMTEsIlJPVEFUSU9OIjoy",
"MTIsIlNDQUxFIjoyMTN9fX19LHsibWVzaCI6MzMsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0cmlidXRlcy",
"I6eyJUUkFOU0xBVElPTiI6MjE4LCJST1RBVElPTiI6MjE5LCJTQ0FMRSI6MjIwfX19fSx7Im1lc2giOjM0LCJleHRlbnNpb25zIjp7IkVYVF9t",
"ZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjIyNSwiUk9UQVRJT04iOjIyNiwiU0NBTEUiOjIyN319fX",
"0seyJtZXNoIjozNSwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjoy",
"MzIsIlJPVEFUSU9OIjoyMzMsIlNDQUxFIjoyMzR9fX19LHsibWVzaCI6MzYsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbm",
"ciOnsiYXR0cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6MjM5LCJST1RBVElPTiI6MjQwLCJTQ0FMRSI6MjQxfX19fSx7Im1lc2giOjM3LCJleHRl",
"bnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjI0NiwiUk9UQVRJT04iOjI0Ny",
"wiU0NBTEUiOjI0OH19fX0seyJtZXNoIjozOCwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7",
"IlRSQU5TTEFUSU9OIjoyNDksIlJPVEFUSU9OIjoyNTAsIlNDQUxFIjoyNTF9fX19LHsibWVzaCI6MzksImV4dGVuc2lvbnMiOnsiRVhUX21lc2",
"hfZ3B1X2luc3RhbmNpbmciOnsiYXR0cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6MjUyLCJST1RBVElPTiI6MjUzLCJTQ0FMRSI6MjU0fX19fSx7",
"Im1lc2giOjQwLCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjI1NS",
"wiUk9UQVRJT04iOjI1NiwiU0NBTEUiOjI1N319fX0seyJtZXNoIjo0MSwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6",
"eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjoyNTgsIlJPVEFUSU9OIjoyNTksIlNDQUxFIjoyNjB9fX19LHsibWVzaCI6NDIsImV4dGVuc2",
"lvbnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6MjYxLCJST1RBVElPTiI6MjYyLCJT",
"Q0FMRSI6MjYzfX19fSx7Im1lc2giOjQzLCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVF",
"JBTlNMQVRJT04iOjI2NCwiUk9UQVRJT04iOjI2NSwiU0NBTEUiOjI2Nn19fX0seyJtZXNoIjo0NCwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9n",
"cHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjoyNjcsIlJPVEFUSU9OIjoyNjgsIlNDQUxFIjoyNjl9fX19LHsibW",
"VzaCI6NDUsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6MjczLCJS",
"T1RBVElPTiI6Mjc0LCJTQ0FMRSI6Mjc1fX19fSx7Im1lc2giOjQ2LCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7Im",
"F0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjI3NiwiUk9UQVRJT04iOjI3NywiU0NBTEUiOjI3OH19fX0seyJtZXNoIjo0NywiZXh0ZW5zaW9u",
"cyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjoyNzksIlJPVEFUSU9OIjoyODAsIlNDQU",
"xFIjoyODF9fX19LHsibWVzaCI6NDgsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0cmlidXRlcyI6eyJUUkFO",
"U0xBVElPTiI6MjgyLCJST1RBVElPTiI6MjgzLCJTQ0FMRSI6Mjg0fX19fSx7Im1lc2giOjQ5LCJleHRlbnNpb25zIjp7IkVYVF9tZXNoX2dwdV",
"9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjI4OCwiUk9UQVRJT04iOjI4OSwiU0NBTEUiOjI5MH19fX0seyJtZXNo",
"Ijo1MCwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaF9ncHVfaW5zdGFuY2luZyI6eyJhdHRyaWJ1dGVzIjp7IlRSQU5TTEFUSU9OIjoyOTQsIlJPVE",
"FUSU9OIjoyOTUsIlNDQUxFIjoyOTZ9fX19LHsibWVzaCI6NTEsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hfZ3B1X2luc3RhbmNpbmciOnsiYXR0",
"cmlidXRlcyI6eyJUUkFOU0xBVElPTiI6Mjk3LCJST1RBVElPTiI6Mjk4LCJTQ0FMRSI6Mjk5fX19fSx7Im1lc2giOjUyLCJleHRlbnNpb25zIj",
"p7IkVYVF9tZXNoX2dwdV9pbnN0YW5jaW5nIjp7ImF0dHJpYnV0ZXMiOnsiVFJBTlNMQVRJT04iOjMwMCwiUk9UQVRJT04iOjMwMSwiU0NBTEUi",
"OjMwMn19fX1dLCJzY2VuZXMiOlt7Im5vZGVzIjpbMCwxLDIsMyw0LDUsNiw3LDgsOSwxMCwxMSwxMiwxMywxNCwxNSwxNiwxNywxOCwxOSwyMC",
"wyMSwyMiwyMywyNCwyNSwyNiwyNywyOCwyOSwzMCwzMSwzMiwzMywzNCwzNSwzNiwzNywzOCwzOSw0MCw0MSw0Miw0Myw0NCw0NSw0Niw0Nyw0",
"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",
"t3OsC3VRqI/o4KSHXueK0byQHp8B9YioyzAmR5kyWIGs/fAiW4tu152ehicXOVovwF6nfHwnbSzGIGPseSoQUl/QG3aLsBVZfVKWap8un9Ueus",
"tIdlw3vCU/dcQ2BVZfW9kyXWUe/TObQZR+hp6XplNebbk3I8ndFE3yhieWI66rDXZwqgOHNi6EmnHjQc9NJX/DwscfIfLlNvD32mqIT9BYEq0U",
"o9R7zV89BQTxbXJhid8+MVrC7gU8z+i628XlCn3OrPT6p1J8CG4euyfYcOcxz9PGQ4jlfFhrOf6ktOUTg7sdJ7Il8PVjyU2LYvUHIQhtx+d/SM",
"U7fkaGXB/cqJPpsvpM1sxRbj/4NwvR5KDlKSzGe3GMH+hUkQ9nBXK0sM4W1BKflwC0MJTAKAx3v88FrYzGH7Kz7MJYAApL+/BJtvhybdM+JHvL",
"2PJXZEX0Zyz5zssrML5L8gi5jIPW0yHjuNWEpK/JmaRovxNbpRIy0a5P1GOnxeGM8qYyBEEHxiFjLJHP9chyiIDF2z8+AYudRLi3Am0Gs+ls67",
"ZPMccLfo906njPzWO8UjeHfS16+1/D7SfbhPZaIJwaHICqxdxNsDZY8ceeiPVqo48C41YUwSe5C9aBYZuKNChOzvCbmGGxVY3ON6AAoERRBAAA",
"AMAAj8AAAACQAADAAI/AAAAAkAAAwACPwAAAAJBEUQQAAADAADzAAAAAOwAAwAA8wAAAADsAAMAAPMAAAAA7RFEUQAAAwADdQAAAAAAAwABiQA",
"AAAAAAwAAdQAAAAAAAwABfwAAAAI9VVVVVAAwADP//M/PADP//////+/8ADDPz////////wAwADP///zPzwAz/////////AAwz8////////8AM",
"AAz///8z88AM/////////wAMM/P////////ADAAM////M/PADP///////f8ADDPz////////wAwADP///zPzwAz/////////AAwz8////////8",
"AMAAz+//9EURAFAADAAMzAAAAAZQAAwABmwAAAAMsAAMAAzAAAwADOwAAAAGUAAMAAZkRREAUAAMAAzMAAAABlAADAAGbAAAAAywAAwADMAADA",
"AMzAAAAAZQAAwABmRFEUBQAAwADzwAAAAPsAAMAA/MAAAACYAADAAJfAAAAAHwAAwAATwAAAAHUAAMAAdlVVVVUzMzMz//////////8AwPMz//",
"//////MzMAwP//////8zMzM/v//////////wDA8zP//P////8zMwDA///////zMzMz+///////////AMDzM//8/////zMzAMD///////MzMzP/",
"//////////8AwPMz////////MzMAwP//////8zMzM/3//////////wDA8zP//v////8zMwDA///////zMzMz////////////RFEEAAAAwACPwA",
"AAAJAAAMAA4sAAAADhAADAAOLAAAAA4URRBAAAAMAAPMAAAAA7AADAAHrAAAAAeQAAwAB6wAAAAHlEURRAAADAAB1AAAAAAADAAPvAAAAAAwAA",
"wAA7wAAAAAMAAMAAEMAAAAAPVVVVVQwADAD//8zMzAD/////BP8MAMzM//////8MAAwA///MzEwA//////8MAMzM//////8MAAwA///MzAwA//",
"////8MAMzM//////8MAAwA///MzAwA//////8MAMzM//////8MAAwA///MzAwA//////8MAMzM//////8MAAwA//8AAEVRwAAAAFEAAMAAUsAA",
"AABRAADAAFLAAAAAPQAAwAA+AABFUcAAAAC5AADAALrAAAAAuQAAwAC6wAAAAPQAAMAA80AAQRAAAMAAMMAAAAAvwAAAAA/AAAAAYFVVVVUz88",
"AM/////////wAMM/P////////ADAAM////M/PADP///////v8ADDPz////////wAwADP///zPzwAz/////////AAwz8////////8AMAAz9//8z",
"88AM/////////wAMM/P////////ADAAM////M/PADP////////8ADDPz////////wAwADP///zPzwAz/////////ERRFUQAAwABlwAAAAGbAAA",
"AAZQAAwABmwAAAAMwAAMAAzsAAAADNAADAAM7AAAAAzQAAwADLERRFUQAAwABlwAAAAGbAAAAAZQAAwABmwAAAAM4AAMAAzMAAAADLAADAAMzA",
"AAAAywAAwADNERRFUQAAwAB1wAAAAHbAAAAAdQAAwAB2wAAAAE4AAMAAy8AAAADMAADAAMvAAAAAjAAAwAAKVVVVVQDA8zP//f////8zMwDA//",
"/////zMzMz/v//////////AMDzM////////zMzAMD///////MzMzP9//////////8AwPMz//7/////MzMAwP//////8zMzM////////////wDA",
"8zP//f////8zMwDA///////zMzMz/v//////////AMDzM//9/////zMzAMD///////MzMzP8//////////8AwPMz//v/////AABFUcAAAABRAA",
"DAAFLAAAAAUQAAwABSwAAAAPUAAMAA9gAARVHAAAAAuQAAwAC6wAAAALkAAMAAusAAAAApAADAACpAAEFQAADAADfAAAAAV8AAAAAPwAAAANIA",
"AEAAVVVVVczMDAD//////wwAzMz//////wwADAD//8zMjAD//////wwAzMz//////wwADAD//8zMDAD//////wwAzMz//////wwADAD//8zMDA",
"D//////wwAzMz//////wwADAD//8zMDAD//////wwAzMz//////0wADAD//8zMDAD//////xBBQRQAAMAAPcAAAAA+wAAAAD0AAMAAPgAAwAA9",
"wAAAAD4AAMAAeRBBQRQAAMAA9MAAAADzwAAAAPQAAMAA8wAAwAD0wAAAAPMAAMAAFRBAQBAAAMAAL8AAAAAQAADAAH8AAMAAf1VVVVUADDPz//",
"//////wAwADP///zPzwAz/////////AAwz8////////8AMAAz///8z88AM/////////wAMM/P////////ADAAM////M/PADP////////8ADDPz",
"////////wAwADP///zPzwAz/////////AAwz8////////8AMAAz///8z88AM/////////wAMM/P///////8EBVEUwAAAAMzAAAAAywAAwADMAA",
"DAAMvAAAAAzAAAwADLwAAAAM0AAMAAzgQFURTAAAAAzsAAAADNAADAAM4AAMAAzcAAAADOAADAAM3AAAAAywAAwADMFEVRFMAAAABJAADAAEDA",
"AAAACgAAwABJwAAAAEAAAMAACsAAAABJAADAAA3AAAAACwAAwAAMVVVVVTMzAMD///////MzMzP+//////////8AwPMz//7/////MzMAwP////",
"//8zMzM/v//////////wDA8zP//v////8zMwDA///////zMzMz/v//////////AMDzM//7/////zMzAMD///////MzMzP+//////////8AwPMz",
"//7/////MzMAwP//////8zMzM/v//////////wDA8zP//P////8zMwDA//////8QQUEUAADAAPXAAAAA9sAAAAD1AADAAPYAAMAAPcAAAAA+AA",
"DAAPUQQUEUAADAACnAAAAAKsAAAAApAADAACoAAMAA9MAAAADzAADAACkQQUEQAACAAEAAAACAAAAAAABAAAAAwACvAADAAKJVVVVVDADMzP//",
"////DAAMAP//zMwMAP//////DADMzP//////DAAMAP//zMwMAP//////DADMzP//////DAAMAP//zMwMAP//////DADMzP//////DAAMAP//zM",
"yMAP//////DADMzP//////DAAMAP//zMxMAP//////DADMzP//////QdVRBcAAAAB6DAwMAAYwdQwMDAx2LwUGDAwADDB1dj/zz/AvBTYvRUZF",
"di8FNi8AAAAFAAYFBkV2dXY1NnX/wAAARjAvRfMAAAAPzsw/PDDzy8zLzMvMy8zL88MP88zLzMvMy8xlZmU/zAAAZstmZWZBVVEFwAAAABYMAA",
"wATNwMAAwM20tMAAwADNzbDzPM8EtM3Nvc20tMAM///0tMS0zc29zbS0zcw8AAANvcWwAAAA/Mzj88MPPNzs3Ozc7Nzs3zww/zzs3Ozc7NzmVm",
"ZT/MAABmzWhnaETVV1UAAMAAYMwMDAD/Q9RiDAwMDGHTREMMDAAM1GJhP/PP8NNEkNPJyslh00SQ0wAAAEQAQ0RDyWFiYY+QYsrU08llTABLTE",
"sATEsAAEwPPzwwS0xLTEtMS0zz88MPS0xLTEtMS0xGsj88MPOxsrGysbKxsrHzww/zsrGysbItLhUWFT/M8/MWLRgXGEawr7CvsMMPPzyvsK+w",
"r7CvsK8w8/PDsFzIx8jHyMfIVVUVVMAMAAz///8z88AM///////8/wAMM/P////////MCAAAfXwABAwMe4MIAAAA33OD/P97gf3+/nt+/0DP4z",
"yEg4R8/4J+drPzw/37/Pv8+/z7Dz88MPz7/Pv8+/z78/PDAPz7/Pv8+/z7AADz8/z7/Pv8+8MPPzz8+/z7/Pv8+/wwAAAA+wUAVVXAAAAAzQAA",
"wADLAMzM/MzOzc7Nzs08zM/Dzs3Ozc7Nzs3OzMz8PM3Ozc7Nzs3OzczPw8zOzc7Nzs3Ozc7M/Dzzzc7Nzs3OzWVmZTPMDMxmZWZly8zL/DzMz8",
"zLzMvMy8zLzMvDzMz8zMvMy8zLzMvMBQBVVcAAAADLAADAAMsAzMz8zMzLzMvMyzzMz8PMy8zLzMvMy8zMzPw8y8zLzMvMy8zLzM/DzMzLzMvM",
"y8zLzMz8PPPLzMvMy8zLZWZlM8wMzGZlZmXNzs38PMzPzs3Ozc7Nzs3OzcPMzPzOzc7Nzs3Ozc4FAFVVwAAAAGsAAMAAKwDMzPwwHBscGxwbPM",
"zPwxwbHBscGxwbHMzM/DwbHBscGxwbHBvMz8PMHBscGxwbHBsczPw88xscGxwbHBsaGRozzMzMGRoZGgcyMTL8PMzPMTIxMjEyMTIxMsPMzPwx",
"MjEyMTIxMjFVVQEA8zMzM/v//////////wDA8zP//v////8zMwDA///////zMzMz////////////MzMzM///////////MzMzM///////////wA",
"AAD////zMwAAD///8AwAAA+0HVXwXAAAAA9gwMDAA1Rv8MDAwM/0U2NQwMAAxG//8/88/wRTYQRbm6uf9FNhBFAAAANgA1NjW5////DxD/ukZF",
"uSQAzADMAMsAy8zMaGfLZgBlAGUAZgBmZWXMy2bMzP/8ZmVlZmZlZczLZsvMz//MzMzLy8zMaGfLZmXM//wMZWZmZWXMy2bLZvAzwABlZmVmZk",
"HVX1XAAAAAKgwMDAC1D34MDAwMfRC2tQwMAAwPfn0/88/wELbFEG5tbn0QtsUQAAAAtgC1trVufX59xsV+bQ8QbgUATgBMAEsATU5MmZpLmQCa",
"AJgAlwCZmpjOzZfMzP/8mZqYl5mamM7Nl83Mz//MzszLzc7MZmXLZmXM//wMZ2hmZWfOzWjNZvAzzMxlZmVml/////w8zM//////////////w8",
"zM/P///////////0XVnvVAAAAAAADAAL8MDAwAM42IDAwMDIeONDMMDAAMjYiHP/PP8I40wY4FBgWHjjTBjgAAADQAMzQzBYeIh8LBiG/18JCw",
"wKm/jY6rFhUMWQAVABcAGAAWFRcuLRjMzP/8aRUXGBYVFy4tGPqQsMCpv/zw8BYVWRXM//wMFxgWFRcuLRh6kfAzzMySkZKRXR4cGx0eHDk6G3",
"IAHgAcABsAHR4cOTobHQAeABwAGwAdHhw5VVVVBQwADAD//8zMTAD//////wwAzMz//////8AABAz//wgAAAAABAwI/wA/fAz+//3//f8AABmx",
"/4HAAAD1BAAAAAAAAAgAAABAAAAIBJAhwAD/VAAAAA/MaD88MPNnaGdoZ2hnaGfzwwAAaGdoZ2hUAAAAD8xmPzww82VmZWZlZmVmZfPDAABmZW",
"ZlZlUPPzww0+Df4N/g3+Dz88MP76+wr7CvsK/ovj88MPO9vr2+vb65trXzwwAAtrW2tbYE0mGBDP/9VTzMz8PLzMvMy8zLzMvMzPw8zMvMy8zL",
"zMtmzM/DzMzLzMvMy8zLy8z8MADMy8zLzMtVPMzPw83Ozc7Nzs3OzczM/DzOzc7Nzs3OzWjMz8PMzMvMy8zLzMvNzPwwAM7Nzs3OzVU8zM/DMj",
"EyMTIxMjEyzMz8PDEyMTIxMjEy48zPw8xsa2xrbGtsa1rM/DAAWVpZWllaAFQAAAAMy8zP/8zMZWbLzGVlZmZlZsz/8ADLzGVmy2ZlzFU8zM//",
"/3+AgH9/gID//3/MzPw8///////////NzM//zM5naM3OZ2VmaGdozP/wAM3OZ2jNZmXOVzobSAAQAA4ADQAPEA4dHg3MzP/8dR4cGx0eHDk6G3",
"nMz//MRXd4RkV3vr14L1DM//AAQkFPUEKRkkEVCAAAAEAAAAz/AAAAwP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAgL8AAIC/AACAPwAAAKAAAAAA",
"AAAAAFVVVVUAwMDA////AADAwP//wMAAAP//wMDAwP////8AAMDA///AwAAA///AwMDA/////wAAwMD//8DAAAD//8DAwMD/////AADAwP//wM",
"AAAP//wMDAwP////8AAMDA///AwAAA///AwMDA/////1VVVVUAwMDAgn59AADAwIGCwMAAAH59wMDAwIGCfn0AAMDAgYLAwAAAfn3AwMDAgYJ+",
"fQAAwMCBgsDAAAB+fcDAwMCBgn59AADAwIGCwMAAAH59wMDAwIGCfn0AAMDAgYLAwAAAfn3AwMDAgYJ+fQAAAAAAAAAAVFVVVcAAwAD//wAAwA",
"D/wAAAAP/AAMAA//8AAMAA/8AAAAD/wADAAP//AADAAP/AAAAA/8AAwAD//wAAwAD/wAAAAP/AAMAA//8AAMAA/8AAAAD/VFVVVcDAwACB/30A",
"AMDAgf/AAAAAfcDAwACB/30AAMDAgf/AAAAAfcDAwACB/30AAMDAgf/AAAAAfcDAwACB/30AAMDAgf/AAAAAfcDAwACB/30AAMDAgf/AAAAAfQ",
"AAAAAAAAAAVVVVVQDAwMD////AAADA///AwMAA////AMDAwP///8AAAMD//8DAwAD///8AwMDA////wAAAwP//wMDAAP///wDAwMD////AAADA",
"///AwMAA////AMDAwP///8AAAMD//8DAwAD///8AwMDA////VVVVVQDAwMCBgn7AAADAfYHAwMAAgn59AMDAwIGCfsAAAMB9gcDAwACCfn0AwM",
"DAgYJ+wAAAwH2BwMDAAIJ+fQDAwMCBgn7AAADAfYHAwMAAgn59AMDAwIGCfsAAAMB9gcDAwACCfn0AwMDAgYJ+AAAAAAAAAABVVVVVAADAwP//",
"wMAAAP//wMDAwP////8AAMDA///AwAAA///AwMDA/////wAAwMD//8DAAAD//8DAwMD/////AADAwP//wMAAAP//wMDAwP////8AAMDA///AwA",
"AA///AwMDA/////wAAwMD//1VVVVUAAMDAgYLAwAAAfn3AwMDAgYJ+fQAAwMCBgsDAAAB+fcDAwMCBgn59AADAwIGCwMAAAH59wMDAwIGCfn0A",
"AMDAgYLAwAAAfn3AwMDAgYJ+fQAAwMCBgsDAAAB+fcDAwMCBgn59AADAwIGCAAAAAAAAAABVVVVVwADAAP//AADAAP/AAAAA/8AAwAD//wAAwA",
"D/wAAAAP/AAMAA//8AAMAA/8AAAAD/wADAAP//AADAAP/AAAAA/8AAwAD//wAAwAD/wAAAAP/AAMAA//9VVVVVwMDAAIH/fQAAwMCB/8AAAAB9",
"wMDAAIH/fQAAwMCB/8AAAAB9wMDAAIH/fQAAwMCB/8AAAAB9wMDAAIH/fQAAwMCB/8AAAAB9wMDAAIH/fQAAwMCB/8AAAAB9wMDAAIH/fQAAAA",
"AAAAAAVVVVVcAAAMD//8DAwAD///8AwMDA////wAAAwP//wMDAAP///wDAwMD////AAADA///AwMAA////AMDAwP///8AAAMD//8DAwAD///8A",
"wMDA////wAAAwP//wMDAAP///wDAwMD////AAADA//9VVVVVwAAAwH2BwMDAAIJ+fQDAwMCBgn7AAADAfYHAwMAAgn59AMDAwIGCfsAAAMB9gc",
"DAwACCfn0AwMDAgYJ+wAAAwH2BwMDAAIJ+fQDAwMCBgn7AAADAfYHAwMAAgn59AMDAwIGCfsAAAMB9gQAAAAAAAAAAVVVVVcDAAAD//8DAwMD/",
"////AADAwP//wMAAAP//wMDAwP////8AAMDA///AwAAA///AwMDA/////wAAwMD//8DAAAD//8DAwMD/////AADAwP//wMAAAP//wMDAwP////",
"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",
"AAAAAAAAAAAAAAAAAAAAAAAIC/AAAAAAAAAAAAAOHwAPAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA",
"8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+AP",
"AA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+",
"APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8A",
"D+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA",
"8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwABAgADAQECBgECDwAPAA8AAQIAAwEBAgYBAg/gDwAP",
"Dw8ADwAPDw8ADwAPDw8ADwAPDw8ADwAPDw8PAA8PAA8ADwAPDw8ADwAPDw8ADwAPDw8ADwAPDw8ADwAPDw/gDwAPDw8ADwAPDwAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHaHVmd4qYZliWiYAWkAAACg/////wDuh4fu7vCHifCHifCHifCJh/CJh/CJh/CJh+6Hh+6Hh+",
"6Hh+6Hh+6Hh+6Hh+6Hh+6HifCHifCHifCHifCJh/CJh/Duh4fu7vCHifCHifCHifCJh/CJh/CJh/CJh+6Hh+6Hh+6Hh+6Hh+6Hh+6Hh+6Hh+6H",
"ifCHifCHifCHifCJh/CJh/OdTU/rTZ1NT01NnU9NnU1NnU9NTU+dTU2dTU+dm09NnU1Pm09NnZ1NT5tPTZ1NT01NnU9NnU1NnU+Yh0NDiYeHQ0",
"OJQ0OHQ0OJQ0OHQ0OJQ0OHQ0WHQ0OHQ0WHQ0OHRUOHQ0OHRUOHQ0OJQ0OHQ0OJQ0OHQ0OJQ0OHQ0OqqqqqD4b++G/49o8QEBAQaRAQaPaPiOiO",
"iOgQYY+I6I6I6P+GYWkQ+G+G/49o9o8QEBBpEBAQaP+G/vhv+PZhEBAQEGkQj2j2j4jojogQEGHoj4jojojo/2FpEIb4b4b/j2j2EBAQaRAQj2",
"j+iPj4j28QKhYQWxCI6I+PaPiOiBBbEP+I+G+I/oj2EFUQEFMQj4j2+I6I+PgQWxAQpUKIhCj0gkhEM4JPRGRIRGRPLy9EZEhEZPhChDNIQo9I",
"JIRIJDMAAAAAAABAAAAAAAhVVVVVAAAMAJoAMAAAmDAAAMCamgADAACaDAAAwP+aAAMAAJgDAAAMmpoAADAAmgDAADD/mgADAACYMAAMAJqaAM",
"AADJqEAADAALEDAAADs7EAAAwAswAwAACzVVVVVQAADAAGADAAAAgwAADABgYAAwAABgwAAMAfBgADAAAIAwAADAYGAAAwAAYAwAAwHwYAAwAA",
"CDAADAAGBgDAAAwGHwAAgAADAAADBAQAAAgAADAAAAQAAAAAAABAAAAAAAgAAEAAAAAADIMAAUAADAAAAEgAAAAMSwAAAAAAAEAAAAAACP////",
"9u3JGRSdyRk9yR3JGT3JGR3JORkZGR3JOR3JGR2pHckZHakZHckZHakdyRkdqRkdyRk9yR3JGT3JGR3JORUJiampqamCGampqamJohmpqamJqa",
"IZqYmpqamiGYmpqampghmpqampiaIZqamJqamqmYmpqampghmpqamJqaIZqamJqamiGamJqampojmpqampiaIZqampiamiGampiampohmJqamp",
"qYIZqampqYmiGampqYmpohmpiampqaIZiampqamCGampqamJohmpqYmpqaIZqYmpqamiGYmpqampghmpqamJqaIZqamJqamiGamJqampojmpqa",
"mpiaIZqampiaqlVVVf+G/2j49o6I6RAeEFkQ6I+I6I6I6PhhWY6G+G//hvaPEBBhEBAQaPj2jojojwJZEBICwgOCBAQMgjCCBATAg4IMBAQMIL",
"Ag4AQEIyAsIAQEqCDIIwRrICwgOAQEIMgjCAQELAg4IAQEyCMILAQEBAg4CMgEBAsIKggEAQEUAEAAAAACAAAAAAAAAQAgAAABAAAAQAAAAFUA",
"BADAAMAAA5oDAAAMmJoAAMAAmgwAADCawQAAAAOYVQAEAMAAwAAPBgMAAAwIBgAAwAAGDAAAMAYfAAAAAwYAAAAAAQAAAEAAAAABAAAAwAAAAI",
"RBAAAAwAAAAEwAAAAwSQAAAAABAAAAQAAAAP////+aIZqamJqamiGYmpqampghmpqampiaIZqampiamiGamJqampohmJqampqYIZqampqYmiGa",
"mpiampohmpiampqaIZiampqamCGampqYmpohmpqYmpqaIZqYmpqamiOampqamJohmpqamJqaIZqamJqamiGYmpqampghmpqampiaIZqampiami",
"GamJqampohmJqampqYIZqampqYmiGampiampohmpiampqaIZiampqamCGampqYmpohmpqYmpqaIZqYmpqamiOampqamJohmpqamJqaIZqamJqa",
"miGYmpqampghmpqampiaIZqampiamiGamJqampohmJqampqYIZqaVVVVVTIIyAsEawQIDggyBAQIwgsCBAQOCDIIBATCCwIOBAQEAjICwgQECo",
"IMggQyAsIDawQEggyCMAQEgsCDggQEDIIwggQEwIOAjAQEBICwgqAEgyCMgARrsIDggwQEBCCMILAEBAFAABQAAEAIEAIAAAAABACAAAAAAAAA",
"AAFAAAQAAMAAmjAAAACaAAAMAJoBQAAEAADAAAgwAAAABgAADAAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////5qamJohmpqYmpqaIZqYmp",
"qamiGYmpqampghmpqamJqaIZqamJqamiGamJqampojmpqampiaIZqampiamiGampiampohmJqampqYIZqampqYmiGampqYmpohmpiampqaIZia",
"mpqamCGampqamJohmpqYmpqaIZqYmpqamiGYmpqampghmpqamJqaIZqamJqamiGamJqampojmpqampiaIZqampiamiGampiampohmJqampqYIZ",
"qampqYmiGampqYmpohmpiampqaIZiampqamCGampqamJohmpqYmpqaqZiampqamCGampqYmpohmpqYmpqaIZqYmpqamiOampqamJpVVVVVIOCD",
"IAQEjCCwIAQE4CMgLAQEBCCoIMgEIyAsIGsEOCDIIwQEBAgsCDgEBCDIIwgEBCwIOAgEBMgLCCoEBAgyCMgEawsIDggEBDIIwgsEBAQCDggwBA",
"yCwIOABASMgLCCBAQAAVAAAQAgAAAAAEAIAAAAAAAAAAABEAADAAAAmgAAAMD/AAEQAAMAAAAIAAAAwCEAAAAAAAAAAAAAAAAAABAAAAAAwEgA",
"AAAAAAAAAP////8hmpqamJqaIZqamJqamiGYmpqampghmpqampiaIZqampiamiGamJqampohmJqampqYIZqampqYmiGampiampohmpiampqaIZ",
"iampqamCGampqYmpohmpqYmpqaIZqYmpqamiOampqamJohmpqamJqaIZqamJqamiGYmpqampghmpqampiaIZqampiamiGamJqampohmJqampqY",
"IZqampqYmiGampiampohmpiampqaIZiampqamCGampqYmpohmpqYmpqaIZqYmpqamiOampqamJohmpqamJqaIZqamJqamiGYmpqampghmpqamp",
"iaIZqampiamiGamJqampohmJqaVVVVVaCDIIwEa4CwgOAEBIMgjCAEBLAg4IMEBAQgjCCwBAQg4CMgBAQsIKggBMgjICwEawQgOCDIBAQjCCwI",
"BAQ4IMgjBAQECCwIOAQECMgLCAQEKggyCATICwgOawQECDIIwgQEBUAAEAAAAAQAgAAAAAEAIEAIAAAAAAAAAUAAEAAAAAyYAAMAAJrAAAAAmg",
"FAABAAAAAMBgADAAAIwAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////mpqYIZqampqYmiGampiampohmpiampqaIZiampqamCGampqY",
"mpohmpqYmpqaIZqYmpqamiOampqamJohmpqamJqaIZqamJqamiGYmpqampghmpqampiaIZqampiamiGamJqampohmJqampqYIZqampqYmiGamp",
"iampohmpiampqaIZiampqamCGampqYmpohmpqYmpqaIZqYmpqamiOampqamJohmpqamJqaIZqamJqamiGYmpqampghmpqampiaIZqampiamiGa",
"mJqampohmJqampqYIZqampqYmiGampiampohmpiampqaIZiampqamCGampqYmpohmpqYmpqaIVVVVVULAg4IBAQyCMILBAQEAg4CMgQEAsIKgg",
"QMgjICBGvCA4IMBAQEgjCCwAQEg4IMggQEMILAgwQEBICMgLAEBIKggyAEjICwgGsE4IMgjAQEBCCwIOAEBIMgjCAEBLAg4CMEBAQAAUAAAAAQ",
"AgQAgAAAAAAAAAFAAAAAMACaDAAAAJoAAUAAAAAwAAYMAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////+amJqampojmpqampiaIZqamp",
"iamiGampiampoFmpqamJqaGJqYmpqamhaampqamJoYmpqYmpqaGJiampqamBiampqYmpo3mpqampiaGJqamJqamhiYmpqampgYmpqamJqaGJqY",
"mpqamhaampqamJoYmpqamJqaGJqYmpqamhaampqamJoYmpqYmpqaGJiampqamBiampqYmpoYmpiampqaFpqampqYmhiampiampoYmJqampqYGJ",
"qampiamhiamJqampoWmpqampiaGJqampiamhiamJqampoWmpqampiaGJqamJqamhiYmpqampgYmpqamJqaGJqYmpqamhaampqaVVVVVSAsIKgE",
"IMgjIAQeLCCwgAQEwIOCDgYEBAIwgsIMBAsCDggEBDgIyCMEBF8gLCCwBASAwIOCBgQOAjIIBATCCwgsBAQECDgg4AQEIyCMgARfsILCAwQEBg",
"IOCDgEBAjIIwgEBAAAAAAAAAAABBAAAQAAAwD/AAAAA5gAAAwAmgQQAAEAAAMAIQAAAAMGAAAMAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/",
"////mJoYmpqYmpqaGJiampqamBiampqYmpoYmpiampqaFpqampqYmhiampqYmpoYmpiampqaFpqampqYmhiampiampoYmJqampqYGJqampiamh",
"iamJqampoWmpqampiaGJqamJqamhiYmpqampgYmpqamJqaGJqYmpqamhaampqamJoYmpqamJqaGJqYmpqamhaampqamJoYmpqYmpqaGJiampqa",
"mBiampqYmpoYmpiampqaFpqampqYmhiampiampoYmJqampqYGJqampiamhiamJqampoWmpqampiaGJqampiamhiamJqampoWmpqampiaGJqamJ",
"qamhiYmpqampgYmlVVVVUsILAgBATgg4CMBAQEgjICwl8ECwgMCAQGOCDgIwQEBCCMILAEBILAg4IEBA4CMggEBMgLCCxfBAQgMCDgBgSDgIyC",
"BAQwgsILBAQEAg4IOAQECMgjIARfLCCwgAQEwIOCDgYEBAAAAAAAAAAAEAABBAAwAACawAAAAJoAAAMAmhAAAQQAMAAABsAAAAAGAAADAAgAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////mpqYmpoYmpiampqaFpqampqYmhiampiampoYmJqampqYGJqampiamhiamJqampoWmpqampiab05M",
"TkxMThFOTExOTE4RTE5MTkxMD0xOTE5MTA9MTkxMTkwPTExOTE5MD0xMTkxOTFVOTExOTE4RTkxMTkxOEUxOTE5MTA9MTkxMTkwPTE5MTE5MD0",
"xMTkxOTBFOTE5MTE4RTkxOTExOEU5MTE5MThFMTkxOTEwPTE5MTkxMD0xOTExOTA9MTE5MTkwPTExOTE5MEU5MTkxMThFOTExOTE4RTkxMTkxO",
"EUxOTE5MTA9MTkxMTkwPTE5MTE5MD0xMTkxOTBFOTE5MTFVVVVUCMgjCBAQLCCwIBAQ4IOAjBAQEIIwAoKUAoAIgCCAgIICDACgGACgAiAIICA",
"ggCMAKNQAKACIAggICCAggCIAKAAoAIgCCAgIIAgAAAABAAAAAAAgAAEAABAAADAAAZgAAwACzQAAEAAAMAAAhAACAAAAAAABAAAAAAAgAAEAA",
"AAAADAAAfEAAAAAADAAASwAAAABAAAAAAAgAAP////9OEU5MTkxMThFOTExOTE4RTE5MTkxMD0xOTE5MTA9MTkxMTkwPTExOTE5MD0xMTkxOTB",
"FOTE5MTE4RTkxMTkxOEU5MTE5MThFMTkxOTEwPTE5MTE5MD0xOTExOTA9MTE5MTkwRTkxOTExOEU5MTkxMThFOTExOTE4RTE5MTkxMD0xOTE5M",
"TA9MTkxMTkwPTExOTE5MD0xMTkxOTBFOTE5MTE4RTkxMTkxOEU5MTE5MThFMTkxOTEwPTE5MTE5MD0xOTExOTA9MTE5MTkwRTkxOTExOEU5MTk",
"xMThFOTExOTE4RTE5MTkxMD0xOTE5MTA9MTkxMTkwPTExOTE5MD0xMVVVVVTACgAI1gAiAIICAggIIAiACgAKACIAggICCAIwANaAAoAIgCCAg",
"IICCAIgAoACgAiAIICAggCMAKAA1KACIAggICCAAAAAAAAAAAAEQAAQwAAAAsQAADACzAwAAALMBEAAEMAAAAAQAAAwABAIAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAD/////TkxOTBFOTE5MTE4RTkxMTkxOEU5MTE5MThFMTkxOTEwPTE5MTE5MD0xOTExOTA9MTE5MTkwRTkxOTExOEU5M",
"TkxMThFOTExOTE4RTE5MTkxMD0xOTE5MTA9MTkxMTkwPTExOTE5MD0xMTkxOTBFOTE5MTE4RTkxMTkxOEU5MTE5MThFMTkxOTEwPTE5MTE5MD0",
"xOTExOTA9MTE5MTkwRTkxOTExOVJqampiamiuampiampormpqYmpqaK5qYmpqamiuYmpqampgpmJqampqYsJqamJqamiuampiampormpiampqa",
"K5iampqamCmYmpqampgrmpqampiaK5qampiamlVVVVUggCIAKAAoAIgCCAgIIAjANQoACgAiAIICAggIIAiACgAKACIAggICCAIyAsLxBAOCDI",
"IEBDCCoIMEFAgOCDIEBAjCCoIEDIIyAgRjAAAQAAAQAAAAABAAABAAAEAAEEAAAADAsQAwAAAaAAAwAJhAABBAAAAAwAQAMAAADwAAMAAGAAAA",
"AAAAEAAAEAAAAAAQAAAwAAB7AAAQAAAwAABMAAAAAAAAEAAAEAAA/////yuampiampormpqYmpqaK5qYmpqamiuYmpqampgpmJqampqYK5qamp",
"qYmiuampqYmpormpqYmpqaK5qamJqamiuamJqampormJqampqYKZiampqamCuampqamJormpqamJqaK5qamJqamiuampiampormpiampqaK5ia",
"mpqamCmYmpqampgrmpqampiaK5qampiamiuampiampormpqYmpqaK5qYmpqamiuYmpqampgpmJqampqYK5qampqYmiuampqYmpormpqYmpqaK5",
"qamJqamiuamJqampormJqampqYKZiampqamCuampqamJormpqamJqaK5qamJqamiuamphVVVVVwgOCDAQEBIIwgqAEgyCMgAQEsIDggwQEBCCM",
"IKgEIMgjIARjLCA4IAQEyCMIKgQECDIIyAQECwgOCAQEMgjCCgQEggyCMgRjAsIDggQEDIIwggQEoIMgjAQEgLCA4AQEAAAAAAAAAAAABEAAAA",
"ADAJoAAAAwmgAEQAAAAAMACAAAADAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////5qamiuamJqampormJqampqYKZiampqamCuampqamJor",
"mpqamJqaK5qamJqamiuampiampormpiampqaK5iampqamCmYmpqampgrmpqampiaK5qampiamiuampiampormpqYmpqaK5qYmpqamiuYmpqamp",
"gpmJqampqYK5qampqYmiuampqYmpormpqYmpqaK5qamJqamiuamJqampormJqampqYKZiampqamCuampqamJormpqamJqaK5qamJqamiuampia",
"mpormpiampqaK5iampqamCmYmpqampgrmpqampiaqWZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhVVVWlgyCMIAQEqCDIIwRjICwgOAQEIM",
"gjCAQEKggyCATICwgOBAQECDIIwgQECoIMggQyAsIDYwQEggyCMAQEgqCDIASMgLCABATggyCMBAQEIKggyAQCD+7u/u7v7sQ3N+7+7u/u7v7u",
"Nzc3AAAAEAIAAAAAAAAQAQAAAAQAAVAAAAADmjAAAACaAwDAMKNnZQwDAMBlZWUEAAFQAAAAAwYwAAAACAMAwDAbEBAMAwDAEA4QAAAAAAAAAB",
"ABAAAAAAAAEAMAAADnAAAAEAMAAAB9AAAAAAAAABABAAAA/1VVFWZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZm",
"aGZmZmZoZmZmZmhmZmZmaGbNAADwDwDwjY6Njo2ODwDwD42OjY6NjgDwDwCNjo2O8A8A8I2OjY6Njg8A8A+Njo2OjY4A8A8AjY6NjvAPAPCNjo",
"2OjY4PAPDwjY6Njo2ODwDwD42OjY6NjgDwDwCNjo2O8AAAAI1xqv//H+/u7v7u7+7uNzc3/u7v7u7+7u83Nzc37u7+7u/u7v43Nzfu7+7u/u7v",
"/zc3MxAwbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEB",
"AQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQMG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQ",
"EPAAAABvbAAAAAAAVVUVkAkAkAkAkAkAkAkAkAkAkAkAkAkAkAkAkAkAkAkAkJAJAJAJAJAJAJAAAABVVVVVMAwDAGdlZcAwDAPLZ2VlAMAwDG",
"VlZwMAwDBlZcvwDwDwOJ9s0aD6DwDwD9LI+5bHYADwDwCT/Dif8A8A8GzRoPrSyA8A8A/7lsdgk/wA8A8AOJ9s0fAPAPCg+tLI+5YPAPDwx2CT",
"/DifDwDwD2zRoPrSyADwDwD7lsdg8AMAA5P8Z2UAAwADZWVVVVVVMAwDABAQEMAwDAN9EBAQAMAwDA4QEAMAwDAQEH3wDwDwAxQLHBMkDwDwDx",
"sqITIpOgDwDwAxKwMU8A8A8AscEyQbKg8A8A8hMik6MSsA8A8AAxQLHPAPAPATJBsqITIPAPDwKToxKwMUDwDwDwscEyQbKgDwDwAhMik68AMA",
"AzErEBAAAwADEA4AAAAAAFVVFZAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJCQCQCQCQCQCQCQAAAARFVV9cAAAAA7AAAAMDzwDwDw8v",
"Hy8fLxDwDwD/Lx8vHy8QDwDwDy0vHy8A8A8PHy8fLx8g8A8A/x8vHy8dEA8A8A8vHy8fAPAPDy8fLx8vEPAPDw8vHy0vHyDwDwD/Hy8fLx8gDw",
"DwDx8vHy8VH///////////////////////////////////////9EVVX1wAAAAHkAAAAwA/APAPAQDxAPEA8PAPAPEA8QDxAPAPAPABBNMC/wDw",
"DwMC8wLzAvDwDwDzAvMC8wzgDwDwBPUE9Q8A8A8E9QT1BPUA8A8PBPUE8SLzAPAPAPLzAvMC8wAPAPAC8wLzAvQw4QLBAOZw4QDhAOEA5nDhAO",
"EA4QDmcOEA4QDhAOZwQAAVBAAAAAAAAAAhIBIAEgASABAFVVFZAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJCQCQCQCQCQCQCQAAAAEB",
"AR1QADAAA7AAAAAy4AAAMALQADAAAuAwAAAC0AAAADyMz/8MOpqqmpq6mqi1sNMpk0mTSZNJkyl01mzmbMaBAQEZUAAwAASQAAAAMdAAADACIA",
"AwAAIQMAAAAiAAAAAw/+//DDHi0OHhweZw4IFYFkZGRkYvyMbikAAAAAABARVQAAAAIAAAEAAAIAAAEAAAAAAAABIQIAQwYAAAQAVVVVVQADAA",
"NlZwADAANlZQADAAPLZwADAANlZQADAANlZQADAANnZQADAANlkwMDAwMzMTMzAwMDAzEz/GcDAwMDZWVlZQMDAwNnoDMxAwMDAzMzMTMDAwMD",
"/GdlZQMDAwNlZWfYMwMAw/////83AAAMADdVVVVVAAMAAxAQAAMAAxAQAAMAA30QAAMAAxAQAAMAAw4QAAMAAxAQAAMAAxCBAwMDAwgICAgDAw",
"MDCAgrEAMDAwMQEA4QAwMDAxBhCAgDAwMDCAgICAMDAwMrEBAQAwMDAw4QEE0zAwDDCwwLDBUAAAgAAAAAAAAQEVUAAAACAAABAAACAAABAAAA",
"AAAAASECAEMGAAAEAP///1////////////////////////////////////////////////////////////////////////////////////////",
"////////////////////////////////////////////////////////////9Nf39/f39/f39/f39/f39/f39/f39/f39/f39/zv//////////",
"/////////////////////////01/f39/f39/f39/f39/f39/f39/f39/f39/f3/O////////////////////////////////////oDMDPz8fWy",
"DIqamqqh4AAAwAyP+/rl4OEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAO",
"EA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5/iG+Ib4hviG8VFRUViG+Ib4hv7+8VFT8QKw4QDisOEA4rDhAOKw",
"4QDivv7+/viG+IbxArEF4VFYhviG+Ib4hvFRUVFYhv7+/v7+/vIBArECsQKw4QDisOEA4rDhAOKw4QDiEzAz//OS8FChIQEyQi4wAADABBVRUQ",
"ECABIAEgASABIAEgASABIAEgASABIAEgASABIAEAAgAAAAAAAQAQEVUAAAACAAABAAACAAABAAAAAAAAASECAEMGAAAEAP/////MZs5mzMvMZs",
"5mzGjMZs5mzICZNJk0mTSZTc5mzGjMZs6ZzM5naGcxzDFn2rTmtOay6LLmtOa0s7TmtOay6LLmtOa0s7TmtOay6LLmtOa0s7TmtOay6LLmtOa0",
"s7TmtOay6LLmtOa0WjOZMZkzmTGZM5cAM5kxmTOZMZkzlwAzmTGZM5kxmTOXADOZMZkzmTGZM5cAM5kxmTOZMZkzlwAzmTGZM5kxmTOXADOZMZ",
"kzmTGZM5cAM5kxmTOZMZkzlwAzmTGZM5kxmTOXADOZMZkzmTGZM5eMtOay6LLmtIC05rLosua0gLTmsuiy5rSAtOay6LLmtIC05rLosua0P5kx",
"uqqqqmyMb2yMbmyMZW9GRkZPjG5sHSwI3z4/enl6KyoeVuUGBAQGRkZEb2RGRkY1RG9kRkZGRG81NWRGRkZEb2RGNUZGRG+oqqqoKar6iqqqiq",
"+oX1+qqqiq+oqqql+Kr6iqqqiq+l9fiqqqiq+oqqpfqKr6iqqqiq9fX6iqqqiq+oqqX6qKr0ZGRk9GHyFGRk9GRkZPRiEhRkZPRkZGT4ohLBAA",
"AAAZmAAAFBAARCAAEAAhAhIAAAEAAAAgAAAAAAAQVFVVVTAAMAA4NzMDMwBWGRoZKAADAABNAwAAA0tNAAADAEsAAwAA2QwAADCZlwAAwACZAw",
"AADJlmAAAwAJkAwAADl5kAAAwAmQAwADB0TQAwADBLTQAwADBL2VRVVVUQACAAEgEhAAADAAAEAwAAAwQEAAADAAQAAwAADQwAADAICAAAwAAI",
"AwAADAYdAAAwAAgAwAADCAgAAAwABgAwADAfBAAwADAEBAAwADAEDQAAAAAUEABEIAAQACECEgAAAQAAACAAAAAAABAUEABEMAAwAPiIMwMzAE",
"fI+IgoAAMAAMcAMAAA9wAAADCHFRAERAAwAABAIAAwAEEzMjMAQkFAQTQAAwAATQAAAAxAADAAAA4AAAAwTQAAAAAUEABEIAAQACECEgAAAQAA",
"ACAAAAAAABB/BxS9mTOZMZn/mTGZM5kxmf+ZMZkzmTGZ/5kxmTOZMZn/mTGZM5kxmUB/f39/f39/f39///ADAH9/f39/Lx8Ab/////////////",
"//////8AMAMP9vHxADAAAAEAAAADAfAAD//6+AgH+AgICAgICAgICAgICAgICAgIA////////////////////////////9AO0A7f///////56q",
"qhqqqqqPiqqqj4pBQaqqj4qqqo+KQUGqqo/MyszPzEFRyszGAAAPAABdCMrKys/KyspNxgAADwAAD4hZqIiIiPiIiIiPPz+IiIiI+IiIiD+PiI",
"iIiPiIiD8/iIQAAAAAAAAAAAAwSQAAAAD2j4b2ahIthmaG9oZmhvwtiezs7Pzs7Oz8WVns7OyPAP8A/ywrLCssAAQAAAAAABAAAABEAAAABAAC",
"BgYVVFVVADAAMJmXADAAMJmZADAAAO8AAAAwWwAMAAPMzAAAwABoMAAMAMzMAwADAGjMAMAAMMxoAAwAA8zMAADADOjMAAwADMzlAAwADGVlAA",
"8PD8yxTIDlTRVUVVUAMAAwCAgAMAAwCAYAMAAACQAAADARAAwAAwgIAADAAA8wAAwACAgDAAMADwgAwAAwCA8ADAADCAgAAMAMDwYADAAMCAkA",
"DAAMDg4ADw8PGwMSCxoRAAAAAAAAAEQAAAAEAAIGBlBNBEUAMAAw3x8AP///Rampq6mpq6mpq6nwADAAqUUfAJmqqqyqqqyqqqyqqpkAAAAAwA",
"AfAwAAABAAAMAAEAAAAAwtAA///+F///+Af///gH+QSaiGADAAMHRFAAAGzKzPzKw58AAwAAzTQQbKrK/KrK4ANQAAwABJAAaIj4iPiIgQP4iI",
"+IiIiI+IPz+IiIj4iIiIjz8/iIiIiPAAAAAnAAAADF4AAACPaP9o/3dqd2p3AAEAACAAAAAAAABEAAAABAACBgYCRf9XAP4A3gDeAPAtEADAAA",
"A4AAAADG8AAD//imZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZm",
"ZmhmZmZmaGZmZmZoZmZm/w8A8GZoZs2Njo2ODwDwD42OjY6NjgDwDwCNjo2OqYaq/g8PDw+VYF9gX2BfCIiIiI+IiIiIP/iIiIiPiIiIPz+I+I",
"iIiI+IiD8/iIhAAAAAAAAAAAAMSQAAAAAP7u7+izfu7+7u/u7v7jc3N+7+7u/u7v7uNzc37+7u/u7v7u43Nzf+7u/u7v7u7zc3Nzfu7v7u7+7u",
"/jc3Nw4ODjMQMG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEABAAAAAACAAAUAAVAYGBgAAABAAAAkAkAkAkAkAkA",
"kAVVVVVQ8PDwzlsUyA5U0XAAMAAMzAADAAzGgMAAMAzMwAwADAaMwAMAAMzGgAAwAAzMAAMAzMO2cDAMAwZWVlDAMAwGVnZTAMAwBly2fAMAwD",
"ZWVlZQDAMAxnZWUDDwDwyzifbNEPAPAPoPrSyPuWAPAPAMdgk/xVVVVVDw8PDAkDEgsaEQ0AAwAACMAAMAAIDwwAAwAICADAAMAPCAAwAAwIDw",
"ADAAAIwAAwDAgNEAMAwDAQEA4MAwDAEBAQMAwDABB9EMAwDAMQEA4QAMAwDBAQEAMPAPB9AxQLHA8A8A8TJBsqITIA8A8AKToxKwAAAAABQABU",
"BgYGAAAAEAAACQCQCQCQCQCQCQATQRBU//+Af///gH///4B///9HAAAAMABvAMAAADgAADAAcAAMAADfAw8A8ODIx8jHDwDwD8jHyMfIxwDwDw",
"DIx8hYEqoQVGj/aP9o/2jwandqd2p3MAAAMABJAABoiPiI+IgQP4iIj4iIiIj4Pz+IiIiPiIiIiD/4iIiIjwAAAD9jAAwAAHkDDwDwAxAPEA8P",
"APAPEA8QDxAPAPAPABAPEE0AABAAAAQAAAFAAFQGBgYAAAAQAAAJAJAJAJAJAJAJAFVVQADwDwDwjY6Njo2ODwDwD42OjY6NjgDwDwCNjo2O8A",
"8A8I2OjY6Njg8A8A+Njo2OjY4PAPAPjY6Njo2OAPAPAI2OjY7wDwAAjY6NHwAAADDf/39AAG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQ",
"EG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEDBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEB",
"D//wAAbzAQEBAQb2wAAAAwSQAAAABVVQAAkAkAkAkAkAkAkAkAkAkAkAkAkAkJAJAJAJAJAJAJAABVVVVV8A8A8DifbNGg+g8A8A/SyPuWx2AA",
"8A8Ak/w4n/APAPBs0aD60sgPAPAP+5bHYJP8DwDwDzifbNGg+gDwDwDSyPuW8A8AMMdgk/xnADAAMGVlADAAMGVlADAAMGdlADAAMGXLADAAMG",
"dlADAAMGVlADAAMGVnADAAMGVlVVVVVfAPAPADFAscEyQPAPAPGyohMik6APAPADErAxTwDwDwCxwTJBsqDwDwDyEyKToxKw8A8A8DFAscEyQA",
"8A8AGyohMvAPADApOjErEAAwADAQEAAwADAOEAAwADAQEAAwADAQfQAwADAQEAAwADAQDgAwADAQEAAwADAQEAAAAABVVQAAkAkAkAkAkAkAkA",
"kAkAkAkAkAkAkJAJAJAJAJAJAJAABV1f//8A8A8MfIx8jHyA8A8A/HyMfIx8gA8A8Ax1fIx/APAPDIx8jHyMcPAPAPyMfIx8hYDwDwD8fIx8jH",
"yADwDwDHyMfIx8gAAAAAxyn///////////////////////////////////////////////////////////////////////////////////////",
"//////////////////////////////////////////////////////////////////////////////////////////////VdX///APAPAwLzAv",
"MC8PAPAPMC8wLzAvAPAPADDOT1DwDwDwT1BPUE9QDwDwD09QT1BPEg8A8A8vMC8wLzAA8A8ALzAvMC8wAAAAAC9DDhAsEA5nDhAOEA4QDmcOEA",
"4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAO",
"EA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEBBAVVUAIAAAAAEgEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASVV",
"UAAJAJAJAJAJAJAJAJAJAJAJAJAJAJCQCQCQCQCQCQCQAAUUT//wAwAACoMAAAAKcAAAAwqAAAMACnAD///4HPe89Jz3vRR8970UfRe89H0XvP",
"Sc97zxzPe89Jz3vRR8970UfRe89H0XvPSc97zxzPe89Jz3vRR8970UfRe89H0XvPSc97zxzPe89Jz3vRR8970UfRe89H0XvPSc97zxzPe89Jz3",
"vRR8970UfRe89H0XvPSc97z5Jej1z1XpFe916PXvdekV71XI9RRKmqADAAAB0wAAAAIgAAADAhAAAwACIAOrOzpQQEBASrOzq6BAQEBDUkBCQE",
"IiQEJAQiLyIkBCQENSIkBCQEIi8iNSQEJAQiJAQkBCIvIiQEJAQ1IiQEJAQiLygrKCgmRkYoKCgAAAAAUUQAEAAgAAAQAAAAAAAAIAAAEAAAMA",
"AABAAAABBVVVEUADAwMJMzMTAwMDAzMzEzMDAwMPxnZWUwMDAwZWVnoDAwMDAzMTMzMDAwMDEz/GcwMDAwZWVlZTAwAABnzAAAADBNADAAAEsA",
"AAAwTQAwAABLAAAAMNlVVVEUADAwMIEICDAwMDAICAgIMDAwMCsQEBAwMDAwDhAQYTAwMDAICAgIMDAwMAgIKxAwMDAwEBAOEDAwAAAQYwAAAD",
"AEADAAAAQAAAAwBAAwAAAEAAAAMA0AAAAAUUQAEAAgAAAQAAAAAAAAIAAAEAAAMAAABAAAABD/fwAQ//////9Nf39/f39/f39/f39/f39/f39/",
"f39/f39/f39/zv///////////////////////////////////01/f39/f39/f39/f39/f39/f39/f39/f39/f3/O//////////////////////",
"/////////wAAD//////3kAAAAw27p6ABDv7++Ib4hviBAQfxUVb4hviG+Ib4gVFRUVBj8OEA4rDhAOKw4QDisOEO/v7+/v7++IKxArECsQXm+I",
"b4hviG+IFRUVFW+Ib4hv7+/vFRUgECsQDisOEA4rDhAOKw4QDisOEP/wAAAOKw4QDtoAAAAwTUFAAAAAEAAAAAAAIAAQAABRRAAQACAAABAAAA",
"AAAAAgAAAQAAAwAAAEAAAAEP////9e915dXo9c9V6RXvdej173XpFe9VyPXvdeXV6PXPVekV73Xo9e916RXvVcj173Xl1ej1z1XpFe916PXvde",
"kV71XI9e915dXo9c9V6RXvdej173XpFe9VyPXvdeXV6PXPVekV73Xo9e916RXvVcj173Xl1ej1z1XpFe916PXvdekV71XI9e915dXo9c9V6RXv",
"dej173XpFe9VyPXvdeXV6PXPVekV73Xo9e916RXvVcj173Xl1ej1z1XpFe916PXvdekV71XI9e917Gz3vRR8970UfRe89H0XvPr8970UfPe9FH",
"0XvPR9F7z6/Pe9FHz3vRR9F7z0fRe8+vz3vRR897qqqqqiYvKCgoJkZGYSgoKCYvKCgoYSZGRigoKCYvYSgoKCZGRigoKCYvKCgoJkZhRigoKC",
"YvKChhKCZGRigoKCYvKCgoJkZGKGEoKCYvKCgoJmFGRigoKCYvKGEoKCZGRigoKCYvKCgoJkZGYSgoKCYvBCQEHyIkBCQPBCQEISIkBCQPBCQE",
"ISIkBCQPBCQEIQAAAAAAAAABAAAgABVFRVUDAAAAmQAAMACXAAAAA5kAMAAAmQAAAwBmMAAAAJkAAwAAlwAAADCZAwAAAJkAADAAdAAAMABNAA",
"AwAEsAADAATRVFRVUDAAAACAAAMAAIAAAAAwgAMAAABgAAAwAdMAAAAAgAAwAACAAAADAIAwAAAAYAADAAHwAAMAAEAAAwAAQAADAABAAAAAAA",
"AAABAAAgAAAAAAEAADAA4wAEAAEAAAMAQAAAMAAOAAAAAAAAAAEAACAA//9/VdFH0XvPR9F7z6/Pe9FHz3vRR9F7z0fRe88FXPVekV73Xo9e91",
"6RXvVcpFz1XpFe916PXvdekV71XKRc9V6RXvdej173XpFe9VykXPVekV73Xo9e916RXvVcpFz1XpFe916PXvdekV71XP8SEqMSEqMSEqMSEqMS",
"EqMSEqMSEqMSEqMSEqMSEqMSEqMSEqMSEqMSEqMSEqMSEiOkXKRcpFykXKRcpFykXKRcpFykXKRc///wAKRcpFykXKRcpGYAAAMAbwAAADBwAA",
"AwAG8AP///50A/QD9AP0A/QD+qqqqVIiQEJA8EJAQhIiQEJA8oKCYqRkYoKC8oKCZFRkYoKC8oKCZFRkYoKC8oKCZFRkYoKC8oKCZFRkYoKC8i",
"gihFIoImIoIoIoIvIoIoIoImIlWCKCKCLygqKFEqKCooLygqKE0qKCooKAAAAAAAAwBdAAAAMFwAADAAWQAADyYmJiYmpgAAAEAAEAAABAAAAA",
"AAEABVFQBAAAAwAEsAADAA2QAAMACZAAAwAJcAADAAmQAAMACZAAAwAO8AMAAAW1UVAEAAADAABAAAMAANAAAwAAgAADAACAAAMAAIAAAwAAYA",
"ADAACQAwAAARAAAAAAQAAAAAABAABBBVegAAMACbAAAwAI8wAAAAbwAAMABwAAAwAG8AAD//JwoKvQoKvar6r6r6r6r6v729v72vqvqvqvqv/7",
"2/vb1RkBqQGpAckBqQGpAckBqQGpAc//AAAJAakBqQRgQQVWkAADAATQAAMAB0MAAAAEUAADAAkwAAMABBAAA669oICK66664GCAg9CCgiYigi",
"gi8o7igqKCgvKCgqNbuwAAAICA4AAEQEAAAgAAAAEAAAAAAgBAAAAAAAEAD/XwX9QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0",
"A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A//AAAAECvNzwAAAA4NwPAAAA4NwAw",
"AABvAAAD/9qHh4mHh4nwh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHqloFqSYmJi8mJiYmQSYmJiYvJiYmQS",
"YmJiYmLyYmQSYmJiYmJi8mQSYmJiYmJiYvQSYmJiYmJiYmvAAAAHl+PAAAAH1+A8AAAH1+ADAAAEkAAAP/xggGCAho9oiGj4aIaBBniGiIaPho",
"hohnhoiGj4aIaIhnAAAAVQAAAIAAABgAAABgAAABgAAAUAEAGAAAABgAAAABgAAAVVFVVQADAADMAAAwAMwAAAMAaAAAADDMAAAAA8w8AAAAmj",
"E8AAAAM/8DwAAAmjIAMAAAaAADAADMAAAwAMwAAAMAkAAAMACaAADAAJoAAwAAmFVRVVUAAwAACAAAMAAIAAADAA8AAAAwCAAAAAMIPAAAAAsD",
"PAAAABYNA8AAAB4VADAAAA8AAwAACAAAMAAIAAADABEAADAABgAAwAAGAAMAAAgAAAAAAFABABgAAAAYAAAAAYAAABDw/wMAAAMAbwAHnz9AP0",
"A/QD9AP0A/QD9AoJ8/QD9AP0A/QD9AP0A/QD9AoJ8/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9AP0A/QD9A",
"P0A/QD9AP0A/QD9AP0A/QD9AQgAAAAAQoKoCAAADAEkP9iYmLiYmJoJ7L/YmJiYmJiY8eyYv9iYmJiYmPHsmJi8mJiYmJkEmJiYvJiYmJkEmJi",
"YmLyYmJkEmJiYmJi8AACsAAAAAAFABABgAAAAYAAAAAYAAAP////+HiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJ",
"8IeJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4eHiW",
"lPTU9NTZ1PTU1PTU1PTU9NTU9NT01NT01NT01PTU1PTU9NTU9NTU9NT01NT01PTU1PTU1PTU9NTU9NT01NT01NT01PTU1PTU9NTU9NREVDQ0ND",
"Q4lDQ0NDQ0NDRUNDQ0NDQ0VDQ0NDQ0NDRUNDQ0NDQ0VDQ0NDQ0NDRUNDQ0NDQ0VDqqqqqmiIaPhohoiGZ4iGj4aIaIhoZ4ho+GiGj2iIZxBo+G",
"iGiIaIhmePhohoiGiIaGf4aIaIhoiGj2dnhohoiGiIaPhnaIaIhoiGj4giaI+GiI+IaIgQW4hoiPiGiIiGW4iPiGiIiGiIW/iGiIiGiI+IW1to",
"iIhoiPREQqNIREQk9ERCRDNEREJPREQkRDNERCT0REJERDNVFQAAAAYAAAAYAAAAYAAABgAAABgAAABgAAABgAAABgAAAAEAAAgAVVVVVQAMAA",
"CaADAAAJoAwAAA/wwAAACaMAAAAJrAAAADmJoAAAAMmgAAADD/AAAwAJoADAAAmgMAAACYwAAAMJqaAAAMAC0AAMAAswADAACxAAwAALNVVVVV",
"AAwAAAYAMAAABgDAAAAfDAAAAAYwAAAABsAAAAMIBgAAAAwGAAAAMB8AADAABgAMAAAGAwAAAAjAAAAwBgYAAAwAIQAAwAAEAAIAAAAMAAAEAA",
"AAAAAAAAEAAAgAAAAAAQAADACxEAAAAQDAAABIAAAMAEsAAAAAAAAAAQAACAD//3d/Q0NDQ0NDRUNDQ0NDQ0VDQ0NDQ0NDRUNDQ0NDQ0VDQ0ND",
"Q0P3k5GRkZFIkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZ",
"GRhakAqgCpqaupqlcAAPUAAGR/f39/f39/f39///ADAH9/f39/F08AV///////////////////8AMAP/9XT5eAgH+AgICAgICAgICAgICAgICA",
"gIA////////////////////////////////SKQAAKsPDw8MpKil5KikqKaqqqmpEQk9ERCRERDNEJPREQkRERDNCT4aIb2iGj+0YX4aIaIhoho",
"+GX4hoiGiGj4aIX2iIaIaPhohoX4hoho+GiGiIX2iGj//i///osB4tHhweZwDwD8zKzM/MFRRRyszGAAAPAABdCMrKys/KyspNxgAADwAAD2hZ",
"8/hvaGZob2hmEi0taG/Ozs7Pzs6JWc7Pzs7OyPAPWSwrw8PDwywrLJVgX2BfEEBAAAEAAAAAIAAAAAAAEBBAAVQBAAAAADIQIAMEMAAABAEAAA",
"AAAACBgYGBgVVVQVUAMAAAsQDAAACzAwAAA66aAAAAMJoAAAMAmAAAMACaAAMAAJoAMzAwpP///wwwAAD/kAAAADAkAwADAMzMAwADAOVlAwAD",
"w2XMsUzDw8PDgOVN5bFMgOVVVUFVADAAAAQAgAAAAwAAAw0GAAAAMAYAAAMACAAAMAAGAAMAAAYAMzAwCwsMCwwAAAAMAAAAMBEDAAMABggDAA",
"MACQ4DAAPDDhsDEsPDw8MLGhEJAxILGgAAAAAQQAFUAQAAAAAyECADBDAAAAQBAAAAAAAAgYGBgYEQQNXUAwAAALIAMzAzvVH1Uvzz8AAwqamq",
"qoFPAD///y2pqaupqaupqaup8AAwAKktTwCBqqqsqqqsqqqsqqqBAAADAAAAeQAAA/+tf///gH///4B///+Af///gH///4AQQJnUAwAAAEwAMz",
"AzZzkvBQr/8AAwEhATJCLLRQAABsysz8ysOfAAMAAM00EGyqyvyqyvADUdAwAAAF4AAAP/CHcGCGp3BghqdwYIancGCGp3BghqAAARAAAQAAAg",
"AAAAEEABVAEAAAAAMhAgAwQwAAAEAQAAAAAAAIGBgYGB/////yoAAMqHh4mHh4nwh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4",
"eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHifCHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJ",
"h4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4lpT01PTU2dT01NT01NT01PTU1PTU9NTU9NTU9NT0",
"1NT01PTU1PTU1PTU9NTU9NT01NT01NT01PTU1PTU9NTU9NTU9NT01NT01PTU2qqqqq8A+GiGj2iIZgYBCPhohoiGiIaGf4aIaIhoiGj2dnhoho",
"iGiIaPhnaIaIhoiGj4ZniGiIaIho+Ghnho9oiGj4aIYQZ4iGiIaPhohoZ4hoiGj4aIaIZ4aIho+GiGiIZ2iIaPhohoiGZ4iGj4hoj4aIIhCPiG",
"iIiGiI+FtbhoiIhoiPiGhbiIhoiPiGiIhbhoiPiGiIiGhbVVUVAACAAAAYAAAAYAAAAYAAAAYAAAAYAAAAYAAABgAAABgAAABgAAABgAAABgAA",
"AQAAAIAAAABVVVVVwwAAAE0NMAAAAJrAAAADmJoAAAAMmgAAADCaAAAAwP8AAAwAmgAAMACYAADAAJoAAwAAmgAMAACaADAAAP8wAAAMmpgAAA",
"MAmgAAwACaADAAAJpVVVVVwwAAABEPMAAAAAbAAAADBggAAAAMBgAAADAGAAAAwB8AAAwABgAAMAAGAADAAAgAAwAABgAMAAAGADAAAB8wAAAM",
"BgYAAAMACAAAwAAGADAAAAYAAAAAAQAAAIAAAAABAAAA/wAAAH///4YBBAAA/QAAAHcGCAAAAMBIAAAAAAEAAACAAAAA/////09NREVDQ0NDQ4",
"lDQ0NDQ0NDRUNDQ0NDQ0VDQ0NDQ0NDRUNDQ0NDQ0VDQ0NDQ0NDRUNDQ0NDQ0VDQ0NDQ0NDRUNDQ0NDQ0VDQ0NDQ0NDRUNDQ0NDQ0VDQ0NDQ0P3",
"k5GRkZFIkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRjY",
"eHiYeHifCHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eq",
"qqqqiPREQkhERCSj9ERCREREQk8zM0REJERERCT0M0RCREREQk9EM0QkREREJPREM0JERERCT4aI7W9oho+GiGiIGF9oho+GiGiIaF+Gj4aIaI",
"hohl+PhohoiGiGj19fhohoiGiGj4YYiGj2iIaPhogQZ2iIaIho+GiGZ4iGiIaPhohoZ4hoiGj4aIaIZ4aIho+GiGiIZwAEUFUAAAEAAAAACAAA",
"AYAAAAYAAAAYAAAAYAAAAYAAAQQAAAgAAAAAAAEAVVVVVQwAAAAfwAAAA7GzAAAADLEAAAAwswAAAMCzAAADAKAAAwAAmgAwAACYAwAAAJowAA",
"ADmpoAAAAw3AAAAwCaAAAMAJgAADAAmgAAwACaAAMAAJpVVVVVDAAAACHAAAACBAAAAAwEAAAAMAQAAACAAAADAA0AAwAABgAwAAAGAwAAAAgw",
"AAADBgYAAAAwIQAAAwAGAAAMAAYAADAABgAAwAAIAAMAAAYAAAAAAQQAAAgAAAAAAAEAAQQQAAwAAAB8AAADAHsAAAAwwwEEEAAMAAAASwAAAw",
"BMAAAAMEUAAAAAAQQAAAgAAAAAAAEA/////4eJh4eHiYeHh4mHh4nwh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeH",
"iYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJaU9NT01NnU9NTU9NTU9NT01NT01PTU1PTU1PTU9NTU9NT01NT01NT01PTU",
"1PTU9NTU9NTU9NT01NT01PTU1PTU1PTU9NTU9NT01NT01ERUNDQ0NDiUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0ND",
"Q0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUOqqqqqaIho+GiGj2hnEIho+GiGiIaIZ4aPhohoiGiIZ2j4aIaIhoiGZ4+GiGiIaI",
"hoZ/hohoiGiIaPZyKIaI+GiI+IaBBbiIhoiPiGiIhbhoiPiGiIiGhbiPiGiIiGiI9bW4hoiIhoiPREo0JIREQk9ERCM0REREJPREQkM0RERCT0",
"REJEM0REQk9ERCREM0REJPREQkREM1UFAAAABgAAAGAAAAGAAAAGAAAAGAAAAGAAAAAAABAAAAAAgFVVVVUADAAA/wDAAACaAwAAAJgMAAAAmj",
"AAAACawAAAA5r/AAADAJoAAMAAmAAwAACaDAAAA5qaAAAAwPIAAAwAsQAAMACzAADAALEAAwAAswAMAACzVVVVVQAMAAAfAMAAAAYDAAAABgwA",
"AAAGMAAAAAjAAAADBh8AAAMABgAAwAAGADAAAAYMAAADCAYAAADAHwAACAAAADAABAAAgAAAAwAABAAMAAAEAAAAAAAAEAAAAACAAAAQAAAAAM",
"AfAQAQAAAMAABIAAAAwEsAAAAAAAAQAAAAAID//wf1Q0NDQ0P3k5GRkZFIkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGR",
"kZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGR0GVlZ2XLZWdlZWXm/4BlZWdly2VnZWVl5v+zy8vNy81ozcvNy8szAJplZ2XLZW",
"dlGv8aZWdly2Vn/wAAAGUa/4AAAADMDyDMzMzALTw7PNLyOAAZZWVnZWUAZWVnZWUAZWVnZWUAZWVnZWUAZWVnZWUAqupWpURCT4aIb2iG7RiP",
"hohoiGiGj19fhohoiGiGj4ZfiGiIaIaPhohfaIhoho+GiGhfiGiGj4qq+qoiEqj/+KqvqqqPd35tEnd+eRQSFBIUJhQSFBQS8f5Zqq+qr/+qr6",
"oSU1pTEv88wAAKU1qvOEyDDAMAADhMMAwAAJ8cwDAPzCZeJH6cQszMzMBFgoGCMUZeD4qqr4qqr4rlLy+qr4qqr4qqry8vKwFUAAUAEAAAAAIA",
"AAYAAAGYAAAYAAABCEhIAAABQFRVABAAABAAAAIAGAAABAIAACAEAACAEA+AAwRAAIQAIAAAAAAAAAFVRfRXADAAAHEwAAADmpgAAAAwmgAAAw",
"CaAAAwAJoAAwAAmTAAAAOAfwM8//9LMjE8l5mZmWaXmZmZ2MzMzsxcl5mZmWaXmZmZd0tNS03GmZmXmWaZmZeZ1EtNS03GmZmXmfu3HAAAAMAA",
"zP/Z2tnymZmZ8AMAMJf9TUsDADADS03xVUWoWgAwAAAPMAAAAwYGAAAAMAYAAAMACAAAMAAGAAMAAA0wAAADEhEABA/w9oiPaBYVDx2I/v7/aI",
"j2iBcQEEEdj0REuGiPhoghHfRES4aITfAAIRGgAAAAkKC4hvADADAIIwQEAwAwAwQEDQAAAAABQFRVABAAABAAAAIAGAAABAIAACAEAACAEA+A",
"AwRAAIQAIAAAAAAAAAEBRFRdADAAACAAAwAADTAAAAMysQM8wACAMrGADAMAADKxMAwAADgRwDAM/y1RppnLzMsyaGdoZ2hnaDLLMmjMAAAAMA",
"AAAOEAAAAD3wFUVVkAMAAATAADAAAmAMAAAEAwAAADPQMAADAAQAP/wDA9QD0DQD1ADAMAwD0DQDAMAwA+P0AAMA//P/1g1AYFBvqa+poG+vAA",
"TzZPIzAAAABgAAAAA00ABAABAAEAAAAACEABQFRVABAAABAAAAIAGAAABAIAACAEAACAEA+AAwRAAIQAIAAAAAAAAAH/3///y83LzcsAy83Lzc",
"sAy83LzcsAy83LzcsAy83LzcsAy83LzcsAy83LzcsAy83LzcsAy83LzcsAy83LzctlZWdly2VnZctlZ2XLZWdly2VnZc7Ny81ozcvNaM3LzWjN",
"y81o/AAAP83LzWXLzMvMy8zLzMtlZ2hnaGdoZ2hnaGdoZ2hnaGdoZwBlZWXMZWVlZwBlZWVlZ2VlZWVnAGVlZWVnZWVlZWcAZWVlZWdlZWVlZw",
"BlZWVlZ2VlZWVnAGVlZcxlZWVnAGVlZWVnZWVlZWcAZWVlZWdlZWVlZwBlZWVlZ2VlZWVnAGVlZWVnZWVlZWdly83Ly2bNy8vNy//eq+oSFBIU",
"FF8SFBIUFF8SFBIUFF8SFBIUFF8SFBIUFF8SFBIUFF8SFBIUFF8SFBIUFF8SFBIUFF8SFBIUFBkKCgodqq+qr6qvqq8dHR0yFBIUORQSFDkUEh",
"Q5FBIUOf8AAD8UEhRjffLx8vHy8fLx8ldWVVZVVlVWVVZVVlVWVVZVVlVW2QoKCB6oqvqoqqqKr19fqoqqqKr6qKpfqoqvqoqqqKpf+qj6iq+q",
"iqpfHl+oqvqoqqqKr19fqoqqqKr6qKpfCgoICgplEhQUEiYUFBIUEgBQAAAAAAAZmZgAAEBRAEAAAAIAAAAAAQAAABAAAgAAABAAAFV1VVUAMA",
"MAmZkwAwAwmZloAwAwA5mZmQAwAwOZjk0DAwMDS0tN8QMDAwOZmZmZAAAA35mZmZdmmZmZl9IAzDMzMzPMzsximZmZlzMzMwBmmZmZl2YAwAAD",
"mZkAAAwAmQAwAACXwAAwAGaZAMAAA5mZAAAMAJcAMAAA0lWlVlUAMAMACAgwAwAwBggdAwAwAwgIBgAwAwMIHwQDAwMDBAQEDQMDAwMICAYIAA",
"9oiPaIjw4dHRsPDg8PBggICBAQPQ8GCAgIDwAAHR0AwAADBggAAAwACAAwAAAIwAAwAB0GAMAAAwgIAAAMAAgAMAAAGwAAAABAUQBAAAACAAAA",
"AAEAAAAQAAIAAAAQAABAUQFAAAADAN8AAAADnwMAADCJMgADAACxAAADAIAAMAAAMkRRAUEAAAAwQAAAAwAOAAAAA00DAMAwH0A9AAMAAAMwAA",
"MAQD3AAAAAQAAwAAA9AAAAAEBRAEAAAAIAAAAAAQAAABAAAgAAABAAAP/////My83Ly83LzcvLzcvMy83Ly83LzcvLzcvMy83Ly83LzcvLzcvM",
"y83Ly83LzcvLzcvMZWXMZWXMZWVlZ2VlZcxlZWVnZWVlzGVlZWdlZWXMZWVlZ2VlZcxlZcxlZcxlZWVnZWVlzGVlZWdlZWXMZWVlZ2VlZcxlZW",
"VnZWVlAGVnZWVlZWdlZWVlZ2VlZWVnZWXLzcvNy8vNy83Ly83LzcvLzcvNywDLzcvNywDLzcvNywDLzcvNywDLzcvNy2VlZ2XLZWdly2VnZctl",
"Z2XOzcvNaM3LzWjNy81ozcvNzmVnZWVlZWdlZWVlZ2VlZWVnZWXLzcvNy8vNy83Ly83LzcvLv6r+7tESFBQSFBIUFBIUEtESFBQSFBIUFBIUEt",
"ESFBQSFBIUFBIUEtESFBQSFBIUFBIUEvqPqPqKqqj6PR5BQYqqqPqKqqj6QUGKqqj6j6j6ikEeQaqo+oqqqPqKQUGqqPqKqqj6qkHPr6qq+qqv",
"qqonJycZFBIUFE0UEhQUTRQSFBRNFBIUFF8SFBIUFF8SFBIUFF8SFBIUFF8SFBIUFBkKCgr6qvqq+qr//x0dHTIUEhQ5FBIUORQSFDkUEhTLCg",
"oKr6qq+qqvqqonJycZFBIUFE0UEhQUTRQSFBRNAAAAAEBAREWAAAAAAAAAgEAAAAAAAACAAAAAQAAAAIBAAAAAVVVVVcAAAMDMzAAAwADOAMAA",
"AMzADAAMYpmZAAwADJmXAAwAwGaZAMAAwJmZAMAAwJeGMAwDAEtLTcAwDAOLmZmZAMAMADGZwAwAwJmZv8DAwMBLS02LwMDAwJmZmcEwDAMAS0",
"1LwDAMA4+Zl5lVVVVVwAAAwA4QAADAAA4AwAAAEMAMAAw9BggADAAMCAgADADAHQYAwADACAgAwADACBswCAMABATAMAwDBQgGCADADAAVCMAM",
"AMAGCBnAgMDABAQFwMDAwAgGCBkwCAMABATAMAwDBQgGCAAAAABAQERFgAAAAAAAAIBAAAAAAAAAgAAAAEAAAACAQAAAAEBAREXAAAAAsQAAAM",
"DRwAAAAOAAAADA4AAAAMCgAAAAwF3AAAAA5EBEVEXAAAAAAwAMAABAAAAAwD7AAAAAQQDAAABAAAAAgAAAAMBBAAAAwELAAAAAQQAAAABAQERF",
"gAAAAAAAAIBAAAAAAAAAgAAAAEAAAACAQAAAAP/1///Ny83LAMvNy83LAMvNy83LAMvNy83LAMvNy83LZWVnZctlZ2XLZWdly2VnZc7Ny81ozc",
"vNaM3LzWjNy83LAAAAAAzAAP//Aww//3DfFrTmtOay6LLmtOa0s7TmtOay6LLmtOa0s7TmtOay6LLmtOa0s7TmtOay6LLmtOa0s7TmtOay6LLm",
"tOa0WjOZMZkzmTGZM5cAM5kxmTOZMZkzlwAzmTGZM5kxmTOXADOZMZkzmTGZM5cAM5kxmTOZMZkzlwAzmTGZM5kxmTOXADOZMZkzmTGZM5cAM5",
"kxmTOZMZkzlwAzmTGZM5kxmTOXADOZMZkzmTHvqaqqFBIUFF8SFBIUFF8SFBIUFF8SFBIUFF8SFBIUFBkKCgr6qvqq+qr//x0dHTIUEhQ5FBIU",
"ORQSFDkUEhS7ABwADMzP8CZeIKcoXP9ZAA8A8A9kRkYkSchGRG9kRkZGRDVvZEZGRkRvZDU1RkZGRG9kRkY1RkRvqKqqqKop+oqqqoqvqKpfX6",
"qoqvqKqqqKX6+oqqqoqvqKX1+qqoqvqKqqqF+q+oqqqoqvqF9fqqqoqvqKqqpfAAUAAAAAAEAAACAAVAUEAAAAAIAAAABAAAAAhAhACQAAACAA",
"ABAAAFVXVVUAwAwAM5nADADAl5m9wMDAwEtNS4/AwMD/mZeZcuWiMjEyEuWiMjEyoQCDhACVzsz///AAZs7MZs7MZs7MlAAwAABLMAAAMEtNAA",
"AwAEsAMAAALcAAAwCZmQAMAACZMAAAwJdmAAMAAJkMAAAwmZkAAMAAl5VbVVUAwAwAFQjADADABggZwIDAwAQEBYAAYACAAPx/GxYVFhkMBxYV",
"FgQADxAAFwgK+K+K+K8AAAAREREZADAAAAQwAAAgBAAAMAAEADAAAA3AAAMACAgADAAABjAAAMAIHQADAAAIDAAAMAgGAADAAAgAAAAAVAUEAA",
"AAAIAAAABAAAAAhAhACQAAACAAABAAAFQFBAAAAADA3AAAAMCkAAAAwLgAAAAwcMMAMADfcNkAMAAA2VUFBAEAwAAAQAAAAIAAAADAQQAAAMw8",
"R8zM/zBACEcfa0hTVCfDADAASSbQADAAAE0AAADAQAAFAAAAAIAAAAAQAFQFBAAAAACAAAAAQAAAAIQIQAkAAAAgAAAQAAD//1f/mTOXjLTmsu",
"iy5rSAtOay6LLmtIC05rLosua0gLTmsuiy5rSAtOay6LLmtD+ZMZkzmTGZ/5kxmTOZMZn/mTGZM5kxmf+ZMZkzmTGZ/5kxmTOZMZkmNLM0szSz",
"NLM0szSzNLM0szSzNLM0szSzNLM0szSzNPM0zDTMNMw0zDTMNMw0zDTMNMw0zDTMNMw0zDTM/wAAAzTMNIkfAAMAACADAAP/HzOHiYeHh4mHh4",
"mHh4eJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh6qqWqqKr0ZGRk9GRh8hRk9GRkZPRkYh",
"IUZPRkZGT4qqISyqj4qqqo+KqkFBqo+KqqqPiqpBQaqPSEhIRkhIQ0hPSEhIRkhIVUhPSEZIRkhGU0hPSEZIRkhGUUhGAAAAAAAPXQADAABcAw",
"AD/1mXCAgIBoiGiGiI+IhoaYhohoiPiIaIaYaIaIj4iGiIaWiGiI+IhoiGaQAAQFUAAAGAAAAGAAAAGAAAAGAAAAGAABEAAAACAAAAAAABAFUF",
"QFUDAAMAOUsDAAMAS00DAAMASy0DAAMAmZkDAAMAmZcDAAAAQgAAAwA+AAAMAJgAADAAmgAAwACaAAMAAJpVBUBVAwADAB0EAwACAAQDAAMABA",
"0DAAMACAgDAAMABggDAAAAEwAAAwAHAAAMAAYAADAACAAAwAAGAAMAAAYAAAAAEQAAAAIAAAAAAAEAEVT9AAMAAADlAAADAJkDAAAAuwMAAAAf",
"AwAAACADAAAAHwAAAF0y3TTdMtsy3TTdMtsy3TQzNN0yzjJ4NHgyeDJ4NHgyeDJ4NDM0eDIzAAAAABFUqQADAAAADgAAAwBNAwAAAHQDAAAARQ",
"MAAACTAwAAAEEAD0hIRkhIT9o9SE9IT0ZmRkYe7GZPRm9mRQAAORoAQBQAAgAAAAEAAAAAAgAAEQAAAAIAAAAAAAEA/////4mHh4eJh4eHiYeH",
"h4mHh4mHh4eJh0mJh4eHiYfuh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiY",
"eHh4mHh4eJh4eJh4eHiYeHxYeJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eH",
"iYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHSYmHh4eJh+6Hh4eJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eqqq",
"qqiGiI+IhoiGhphoiPiIaI6IhnaI+IhoiGiIZpiPiIaIhoiGhpj4iGiIaIhohp+IhoiGiIaI9paYiGiIaIhoj4a4hoiGiGiI+IaYaIhohoiPiI",
"aWiIaIaIj4iGaYiGiGiI+IhoaYhohoiPiIaIaYaIaIj4iGiOZ4iGiPiIaIhoaYhoj4iGiIaIaYaI+IhoiGiIaQFQVQAABgAAAAAABgAAABgAAA",
"BgAAABgAAABgAAABgAAAAAAFVVVVUADAAAmgAwAAD/AwAAAJgMAAAAmjAAAACawAAAA5qaAAAADP8AAAAwmAAAAMCaAAADAJoAAAwAmgAAMACa",
"AADAAP8ADAAAmAAwAACaAMAAAJpVVVVVAAwAAAgAMAAAIQMAAAAGDAAAAAgwAAAABsAAAAMGCAAAAAwhAAAAMAYAAADACAAAAwAGAAAMAAYAAD",
"AACAAAwAAhAAwAAAYAMAAACADAAAAGAAAAAAAAAAAEEAABADAAAOAAAAAM3wAAwADgBBAAAQAwAAAdAAAADGYAAMAAHQAAAAAAAAAA/////4mH",
"h4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh6lNTU9NT01NT01PTU1PTU1PTU9NTU9NT01NT01NT01PTU1PTU9NTU9NTU9NT01NT01PTU",
"1PTU1PTU9NTU9NT01NT01NT01PTU1PTU9NTRFNT01PTZ1NTU9NT01NT01PTU1PTU1PTU9NTU9NT01NT01NT01PTU1PTU9NTU9NTU9NT01NT01P",
"TU1PTU1PTU9NTU9NT01NT01NT01PhUNDQ0VDQ0NDQ0NFQ0NDQ0NDQ0VDQ0NDQ0NFQ0NDQ0NDQ0VDQ0NDQ0NFQ0NDQ0NDQ0VDQ0NDQ0NFQ0NDQ0",
"NDQ0VDQ0OqqqqqaI+IhoiGiIZpiPiIaIhoiGhpj4iIiGiIiPgeXYiIhoiIj4iIXYhoiIj4iIiGXYiIj4iIiGiIXYj4iIiGiIiPXVloiI6IiI9o",
"iFuIaIiI9oiIhluIiI9oiIhoiFuI9oiIhoiIj1tbaIiIaIiI9ESnREQkRERPREQ1REJERET0REQ1RCRERE9EREQ1QkRERPREREQ1AAAAAAAAQA",
"AAAACAVVVVVQMAAACaDAAAAJowAAAM/5gAAAMAmgAAwACaADAAAJoMAAADmv8AAAMAmAAAwACaADAAAJoMAAADmpoAAADAqwAAAwCzAAAMALEA",
"ADAAswAAwACzVVVVVQMAAAAGDAAAAAgwAAAMIQYAAAMACAAAwAAGADAAAAYMAAADCCEAAAMABgAAwAAIADAAAAYMAAADBggAAADAIwAAAwAEAA",
"AMAAQAACAAAADAAAQAAAAAAABAAAAAAIAQEEAAMAAAAN8AAAAD4AAAAMAnEBBAADAAAAAeAAAAAx0AAADAPQAAAAAAAEAAAAAAgP////9DQ0NF",
"Q0NDQ0NDQ0VDQ0NDQ0NFQ0ND2kNDQ0NDRYdDQ0NDQ0VDQ0NDQ0NFQ0NDQ0NDQ0VDQ0NDQ0NFQ0NDQ0NDQ0VDQ0NDQ0NFQ0NDQ0NDQ0VDQ0NDQ0",
"NFQ0NDQ0NDQ0VDQ0NDQ0NFQ0NDQ0NDQ0V2kZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZOR",
"kZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZFVkZGRkZNKkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZ",
"GRkZORqqqqqiRERE9ERERCNURERPREJEhEM0JE9EQkREREMyRPREJERERCM0T0RCREREQkM09EQkREREJEM/REJERERCRPM++IhohoiGiPiGGG",
"iGiIaI+IhmGIaIhoj4iGiGFoiGiPiIaIaGGIaI+IhohoiGFoj4iGj4hoj18WYYiGiGiIaI+IYYaIaIhoj4iGYYhoiGiPiIaIYQAQAAAAAAABAB",
"AAAAAAAAFVVVVVAAMAALEADAAAfwDAAACzAwAAALEMAAAAszAAAACzwAAAA7HTAAAAMJgAAAMAmgAAMACaAAMAAJoAMAAAmgMAAAP/mAAAADCa",
"AAADAJoAADAAmlVVVVUAAwAABAAMAAARAMAAAAQDAAAABAgAAAAwAAAABMAAAAMEDwAAADAGAAADAAgAADAABgADAAAGADAAAAgDAAADIQYAAA",
"AwCAAAAwAGAAAwAAYAAAAAABAAAAAAAAEEEAABAAwAAI8AAAADJwMAAADgBBAAAQAMAAANAAAAA2oDAAAAHQAAAAAAEAAAAAAAAVdVVVWRkZGR",
"kZORkZGRkZGTkZGR//AAAJGRkZORdTAAADAfIAAAMAAfADAAACAwAAAwHxgAADAADwAwAAAYMAAAMB9JwwwwwzSzNLM0swwwwww0szSzNDDDDD",
"CzNLM0s8MMMMM0szSzNLMMMMMMNLM0szQwwwwwszSzNPPDDDDDNMw0zDTMWlWpqmiIaI+IhohoYYhojwAAAAAAgjAAADBxcgAAMABxADAAAPAw",
"AAAwZQsAADAAOQAwAABRMAAAMGnpQAgAQAgAQAgAQAYAQAgAQAgAQAgAQA8AVUAIAEAIAEAIAEAGAEAIAEAIAEAIAEAPAFNACABABgBACFRBAQ",
"AAIAAAEAAAIAAAEAAAIAAAABAAAAAAACAARAAAAAAAIAAQAABVVf3/AAMAAJoAMzMz15qamJqaMzMzM/+ampiamv+aMzMzM5qYmpr/mpqYMzMz",
"M5qa/5qamJqaMzMzM/+ampiamr+zMzMzM7GzsbN/s7GzMzMzM7Gzv5qamJqaMzMzP/+ampiamuV/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/",
"9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/",
"f/9/f/+pqqqqAAMAAAgAAA8IBgYGCCEPCAYGBggPCCEhBgYGCA8IBgYhBggPCAYGBgghDwgGBgYIDwQhIwQCBAQPBAQCEQQEDwgGBgYIDw8IBg",
"YGCA9EIR10R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0R0RwAAAAAARAAAAAAAIAAQAAD0/0MQ",
"AD////C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av5BfYF9gX2",
"BfYF9gX2BfYF9gX2BfYF9gX5C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av5gAAAAAADBvAAAAMHComkIQAAAPZWVlZWU7ZWVlZWVlb2VCZWVlZWVl",
"ZWVlZWVlZWVlZWVlZWVlZW8hV5mZmZkhIS9lZWVlZVBlZWVlZWVvAKgAAAAwRQAAADCTAAABEAAAABAAAAAgAEQAAAAAACAAEAAAVUER/Qwwww",
"w0zDTMNDDDDDDMNMw0zMMMMMM0zDTMNMwMMMMMNMw0zDQwwwwwzDTMNGEwAAAAbwAAMABwAAAAMG8AP///imZmaGZmZmZoZmZmZmhmZmZmaGZm",
"ZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmiqQhGqAEAGAEAIAEAGAEAIAEAPAFFACABABgBACABABgBACABABgBACABABg",
"AwAAAAXQAAMABcAAAAMFkAAA/u7v7u7xY3N+7u/u7v7u7+Nzc37u/u7v7u7+43Nzfu/u7v7u7+7jc3NwAAAAAAAAABABAAAP///1V/f/9/f/9/",
"f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/",
"9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/f/9/",
"f/9/f/9/f/9/f/9/f/9/f/9/f///8AwDf3//f3+aZ2UAwDAMZWVlAwDAMGdlZQwDAMDLZ2WqqqpWRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRH",
"RHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRHRLAADwAA8QEADA",
"MAwQDhADAMAwEBAQDAMAwH0QEAAAAAAAAAABABAAAARVVUEAAAAwbwAAADA1wwwwwzLdNN0y2wwwwwwy3TTdMjDDDDDbMt00M8MMMMM03TLOMn",
"gMMMMMNHgyeDIwwwwweDR4MnjDDDDDMng0MzR4DDAAADIzDAAAAOAEaapBAAAAMEEAAAAw2kAIAEAIAEAGAEAIAEAIAEAwwwwwPQQIBB5ACABA",
"DwBABuwAYAYAQAYAQAYAYAYAQA8AOUAGAGAPAGAGGgwwAAAEWwwAAAB5AAEBQAAAABAAACAABAAAAAAAAAEAEAAAX1VVAWZmZmZoZmZmZmhmZm",
"ZmaGZmZmZoZmZmZmhmZmZmaGbNDwDwD42OjY6NjgDwDwCNjo2O8A8A8I2OjY6Njg8A8A+Njo2OjY4A8A8AjY6NjvAPAPCNjo2OjY4PAPAPjY6N",
"jo2OAPAPD42OjY6NjgDwDwCNjo2O8A8A8I2OjY6NjgwAAACN+v//Ae/u7v7u7+7uNzc3/u7v7u7+7u83NzczEDBvMBAQEBBvMBAQEBBvMBAQEB",
"BvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQ",
"EBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAwbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEBAQbzAQEP8AAAAQEG9sAAAAAFBVVQEJAJAJAJAJAJ",
"AJAJAJAJAJAJAJAJAJAJAJAJAJAJAJCQCQCQCQCQCQCQAAAFVVVVUwDAMAZWVlwDAMA2dlZcsPAPAPZs2a/87MAPAPAP+azWjwDwDwmTJlzmbN",
"DwDwD5r/zsz/mgDwDwDNaJky8A8A8GXOZs2a/w8A8A/OzP+azWgA8A8PmTJlzmbNAPAPAJr/zszwDwDw/5rNaJkyDwAwAGXOZzAAMABlZTAAMA",
"BlZTAAMABnZVVVVVUwDAMAEA4QwDAMAxAQEH0HAPAPEgkaESIA8A8AGSgfMPAPAHAnOC8tEg8A8A8JGhEiGSgA8A8AHzAnOPAHAPAvLRIJGg8A",
"8A8RIhkoHzAA8A8HJzgvLRIA8A8ACRoRIvAPAPAZKB8wJzgPADAALy0QMAAwABAQMAAwAA4QMAAwABAQAAAAAFBVVQEJAJAJAJAJAJAJAJAJAJ",
"AJAJAJAJAJAJAJAJAJAJAJCQCQCQCQCQCQCQAAAFRVVf8AAAAD3w8A8A+4t7i3uLcA8A8AuLe4t/APAPC4t7got7gPAPAPt7i3uLe4APAPALe4",
"t7jwDwDwtye4t7i3DwDwD7i3uLe4twDwDw+4t7got7gA8A8At7i3uPAPAPC3uLe4t7gAALcZ//////////////////////////////////////",
"//////////////////////////////////////////VFVV/wAAAAMDDwDwDxAPEA8QDwDwDwAQDxAP8A8A8BAPEE0wLw8A8A8wLzAvMC8A8A8A",
"MC8wL/APAPAwzk9QT1APAPAPT1BPUE9QAPAPD09QTxIvMADwDwAvMC8w8A8A8C8wLzAvMAAAL0MOECwQDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA",
"4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAAQABVIAAAAAEgEgASABIAEgASABIAEgBQVVUBCQCQCQCQCQCQCQCQCQCQCQCQCQCQ",
"CQCQCQCQCQCQCQkAkAkAkAkAkAkAAAABFBH/AAAwAOAwAAAA2AAAADDXAAAwANgAMAAA1wDFqQCqAKmpq6mqloCAf4CAgICAgICAgICAgICAgI",
"CAgD///////////////////////////////+8AAFIAAL0BFBGrAAAwAEkwAAAAHQAAADAiAAAwACEAMAAAIgAPHi0OAh4cHmcO8QYIEghvaGZo",
"b2hmaC0tb87Ozs/Ozs6JWc/Ozs7PAPAPWfwVSQAAAEEAAAEAAAAgAAAUEVEgAAAAAAAAEAAAIAAAEAAAEhAiABAAAAAAAABDBlVVVVUwADAAZc",
"swADAAZ2UwADAAZWUwADAAZWcwADAAZWUwMDAwZTMxMzAwMDAzMTPOMDAwMGdlZWUwMDAwZWfOMzAwMDAxMzMxMDAwMDPOZ2UwMDAwZWVlZzMw",
"MwA7uLe4UDAAMADMzBAAMABlMAAww2Xmt1xVVVVVMAAwABB9MAAwABAQMAAwABAOMAAwABAQMAAwABAQMDAwMH8ICAgwMDAwCAgILTAwMDAQEB",
"AOMDAwMBAQXwgwMDAwCAgICDAwMDAILRAQMDAwMBAOEBAzMDMAUQcIBwMwADAACAYwADAACQ4wADDDDhsIDQAAAAAAFBFRIAAAAAAAABAAACAA",
"ABAAABIQIgAQAAAAAAAAQwb///9R//////////////////////////////////////////////////////////////////////////////////",
"//////////////////////////TX9/f39/f39/f39/f39/f39/f39/f39/f39/f87///////////////////////////////////9Nf39/f39/",
"f39/f39/f39/f39/f39/f39/f39/zv//////////////////////////////////8zAzAP9/jVKO2DAAAADXAAA/P8Wpqaqqqf/r6lEOZw4QDh",
"AOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEO+Ib4hviG+I",
"fxUVFW+Ib4hviG/vFRUVPxAOKw4QDisOEA4rDhAOKw4Q7+/v7++Ib4grECsQXhVviG+Ib4hviBUVFRVviG/v7+/v7xUgECsQKxAOKw4QDisOEA",
"4rDhAOKw4Q8zAzAA4hOS8FlDAAAABeAAA//+cSEBMkIulVBQFAEgASABIAEgASABIAEgASABIAEgAQAAAAAAAgAAAAAAEAFBFRIAAAAAAAABAA",
"ACAAABAAABIQIgAQAAAAAAAAQwZ//f//R0hHSEdIR0hHbI+Qj5CPkI+Qj5CPkI+Qj5CPkI+TR0hHSEdIR0hHk4+Qj5CPkI+Q/Dw8PI/YR0hHSE",
"fXSDw8P/9HSEdIAzKZNJk0mTSZMpdNZs5mzGjMZs5mzMvMZs5mzGjMZs5mzICZNJk0mTSZTc5mzGjMZs53h4mHh4eJh4eJh4eHiYeHh4mHh4eJ",
"h4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYdJiYeHh4mH7oeHh4mHh4",
"eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHf6qqqkFCQUJBQkFCQX6BgoGCgYKBgoGCgYKBgoGCgYKBfi0uLS4tLi0uLaRdXl1eXV5dXvw8",
"PDxd4ywrLCsslWAP8A/wD2RkZF9gX2BmZGL8jG5sjG8pZWyMbmyMb0ZGHUZPjG5sj4iGLN2IhohoiPiIaGmIaIaIj4iGiGmGiGiI+IhoiGloho",
"iPiIaIhmmIaIj4iGiIaGmGiI+IhojoiGdoj4iGiIaIhmmI+IhoiGiIaGlFQVUBZmZmZmZmZmAQAAAAAAAgAAAAAYAAAAYAAAAYAAAAYAAAAYAA",
"AAYAAFVVAAAAABAAAAAAIAABAAAYGBgYGBggAABAAAAAAAIAAQAAAFVVVVUzMzMzTUtLTSCZmZkzMzMzmWiZmZmZg00zMzMzS0tNIJmZmZk8PB",
"wcQWrPY85qPBwwAM9jzikAwAAA+QAAAwD6AwADAPldAAAMAJoAADAAmgAAwACYAAMAAJoADAAAmgAwAAD/AwAAAJoMAAAAmqpVVVUEBAQCDQgI",
"CAYPCAgIBg8EHR0EBAINCAgIBg8wD5AP8AkwFxIYETw8MAASCRgRDwCAAAAAAAEAAgABAAAADAAIAAAwAAYAAMAABgADAAAIAAwAAAYAMAAAIQ",
"MAAAAIDAAAAAYAAAAAVVUAAAAAEAAAAAAgAAEAABgYGBgYGCAAAEAAAAAAAgABAAAAwFUABAD/f///gH///4B///+Af/////AA/4B///+Af///",
"ZADAAADkAAADANwDAAMApH8AMAAAcNVWAAQAADAARwMAADBACAADAABHADF3BghqdwYIancGCGp3Bo/2j/aPAAAAandqd+oAwAADQUAAAAIAAw",
"ADAEGJADAAAB1AQQAAIAAAAAAAEAAAAAIAVVUAAAAAEAAAAAAgAAEAABgYGBgYGCAAAEAAAAAAAgABAAAA/////4eHiYeHh4mHh4mHh4eJh4eH",
"iYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4fFh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4",
"eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYdJiYeHh4mH7oeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJ",
"h4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh6lNTU9NT01NT01PTU1PTU1PTU9NTU9NT01NT01NT02qqqqqj4iGiI",
"aIhohp+IhoiGiIaI9paYiGiIaIhoj4a4hoiGiGiI+IaYaIhohoiPiIaWiIaIaIj4iGaYiGiGiI+IhoaYhohoiPiIaIaYaIaIj4iGiOZ4iGiPiI",
"aIhoaYhoj4iGiIaIaYaI+IhoiGiIaWiPiIaIhoiGaYj4iGiIaIhoaY+IiIhoiIj4Hl2IiIaIiI+IiF1QVQAAAAAABgAAABgAAABgAAABgAAABg",
"AAABgAAAAAAFVVVVUwAAAAmMAAAAOamgAAAAz/AAAAMJoAAADAmgAAAwCYAAAMAJoAADAAmgAAwAD/AAwAAJoAMAAAmgDAAACYAwAAAJoMAAAA",
"mjAAAAz/mgAAAwCaVVVVVTAAAAAGwAAAAwgGAAAADCEAAAAwCAAAAMAGAAADAAYAAAwACAAAMAAGAADAACEADAAACAAwAAAGAMAAAAYDAAAACA",
"wAAAAGMAAADCEIAAADAAYAAAAAAAAAABAAARAAAAAMbwAAwABwMAAAAG8QAAEQAAAADGYAAMAAHTAAAAAeAAAAAAAAAAD/////T01NT01PTU1P",
"TU1PTU9NTU9NT01NT01NT01PTU1PTU9NTU9NTU9NT01NT01PTU0RTU9NT02dTU1PTU9NTU9NT01NT01NT01PTU1PTU9NTU9NTU9NT01NT01PTU",
"1PTU1PTU9NTU9NT01NT01NT01PTU1PTU9NTU9NTU9NT4VDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NF",
"Q0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ9pDQ0NDQ0WHQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ6",
"qqqqqIaIiI+IiIhl2IiI+IiIhoiF2I+IiIhoiIj11ZaIiOiIiPaIhbiGiIiPaIiIZbiIiPaIiIaIhbiPaIiIaIiI9bW2iIiGiIiPREp0REJERE",
"T0RENURCRERE9ERENUQkRERPRERENUJERET0RERENSRERE9ERERCNURERPREJEhEM0JE9EQkREREMyRPREJERERCMwAAAAAAQAAAAAAAgFVVVV",
"UAAMAAmAAwAACaDAAAA5r/AAADAJoAAMAAmgAwAACYDAAAA5qaAAAAwCoAAAMAswAADACzAAAwALEAAMAAswADAACxAAwAAH8AwAAAswMAAACz",
"VVVVVQAAwAAGADAAAAgMAAADBiEAAAMACAAAwAAGADAAAAYMAAADCAYAAADAIQAAAwAEAAAIAAAAMAAEAADAAAQAAgAAAAwAAA8AwAAABAIAAA",
"AAAAAAAEAAAAAAAIAQQAAEAAAAA3AAAADALAAMAADHEEAABAAAAAMdAAAAwD0ADAAADQAAAAAAQAAAAAAAgP////9DRUNDQ0NDQ0VDQ0NDQ0ND",
"RUNDQ0NDQ0VDQ0NDQ0NDRUNDQ0NDQ0VDQ0NDQ0NDRXaRkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZ",
"GRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkVWRkZGRk0qRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGR",
"kZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5HrzMvMy8zLzMvMzmdoZ2hnaGdoZ2hnaGdoZ2hnaGcxzMvMy8zLzMvMMWdoqqqq/kT0RC",
"REREQkM09EQkREREJEM/REJERERCRPM++IhohoiGiPiGGGiGiIaI+IhmGIaIhoj4iGiGFoiGiPiIaIaGGIaI+IhohoiGFoj4iGj4hoj18WYYiG",
"iGiIaI+IYYaIaIhoj4iGYYhoiGiPiIaIYWiIaI+IhohoYQgIBggIEj49Pj0+PT49Pj96eXp5enl6eXp5enl6eXp5enl6KyopKikqKSopKh5WVR",
"AAAFQAAAABAAmZmZmZmZmYAAAAEAAARAAAAAEAIAABAgAAEFVVVVUMAAAAsTAAAACzwAAAA7FWAAAAMJoAAAMAmgAAMACYAAMAAJoAMAAAmgMA",
"AAP/mgAAADCaAAADAJgAADAAmgADAACaADMzMzBLS01LEjMzMzOZmZmXZpmZmTMzMzOXeUtLTUsSmVVVVaUMAAAABDAAAAAEgAAAAw8AAAAwCA",
"AAAwAGAAAwAAYAAwAACAAwAAAGAwAAAyEIAAAAMAYAAAMABgAAMAAIAAMAAAYAMzIzIQQEBA0ICAYIDwgIBh0IDwQEAgQNCB0AAAAAEAAARAAA",
"AAEAIAABAgAAEBAAAUQAAAADLAMAAABwADAAA1PkAwAAMNykEAABVAAAAANqAwAAAB0AMAADokEAADAAQAIAADBBAAAABAAQAAAQAABEAAAAAQ",
"AgAAECAAAQ/////2doZ2hnaGfatOa05rLosua05rSztOa05rLosua05rSztOa05rLosua05rSztOa05rLosua05rSztOa05rLosua05rRaM5kx",
"mTOZMZkzlwAzmTGZM5kxmTOXADOZMZkzmTGZM5cAM5kxmTOZMZkzlwAzmTGZM5kxmTOXADOZMZkzmTGZM5cAM5kxmTOZMZkzlwAzmTGZM5kxmT",
"OXADOZMZkzmTGZM5cAM5kxmTOZMZkzl4y05rLosua0gLTmsuiy5rSAtOay6LLmtIC05rLosua0gLTmsuiy5rQ/mTGZM5kxmf+ZMZkzmTGZ/5kx",
"mTOZMZn/mTGZM5kxmf+ZMZkzmTGrqqqqVlVWVVZVVuUGBAQGBAYEBkRvZEZGRkRvNTVkRkZGRG9kRjVGRkRvZEZGRjVEb6iqqqiq+ilfiqqqiq",
"+oqqpfqKr6iqqqiq9fX6iqqqiq+oqqX6qKr6iqqqiqX/qKqqqKr6iqX1+qqKr6iqqqil+vRkZGT0ZGRh8hT0ZGRk9GRkYhIU9GRkZPiqqqISyP",
"iqqqj4qqqkFBj4qqqo+KqqpBQQAAAAABAUAEAAIAAAEAAAAgAAAAAAAQAFVVVVUzMwAAmZmXeQMAAANLSwAAAwBNAAMAAEsDAAAMEpkAADAAmQ",
"DAAAOZlwAADABmADAAAJnAAAMAmZkADAAAlzAAMAB5SzAAMABLTTAAMABLEjAAMACZmTAAMACZl1VVVVUzMwAACAYIHQMAAAMEBAAAAgAAAwAA",
"BAMAAAwNCAAAMAAIAMAAAwYIAAAMAB0AMAAACMAAAwAIBgAMAAAIMAAwAB0EMAAgAAQwADAABA0wADAACAgwADAABggAAAAAAQFABAACAAABAA",
"AAIAAAAAAAEAABAUAEAAMAACsDAAAA4zAAAADbAAAwAKMBQUAEAAMAADQDAAAATQAADABAMAAAAA4AADAATQAAAAABAUAEAAIAAAEAAAAgAAAA",
"AAAQAH91V1WZGszLzMvMy8zLzM5naGdoZ2hnaGdoZ2hnaGdoZ2hnMczLzMvMy8zLzDFnaGdoZ2j/MAwzZ2hnWNuPk9sAwzAMj5PbjzMAwzCT24",
"+T2wAAjwAACH9/f39/f39/f3//8AMAf39/f38IjwA3///////////////////wAwAw/zePkAAAMACPADAAAJAwAAAwj5AAADAAjwAwAABsMAAA",
"MEdsf6VWVQjfPj0+PT49Pj0+P3p5enl6eXp5enl6eXp5enl6eXorKikqKSopKikqHlZVVlVWVf8wDDNWVVZxdhtZdgDDMAwbWXYbMwDDMFl2G1",
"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",
"3Ly2bNy8tmzcvLzH9/f39/f39/f39/f39/f3//VZX+v7AADADNSQMAAAA2AAAAAwgwAAAAqwAAMAAoADAAAFwwAAAg//APD/qqivqqRa8Y3S+K",
"+qqK+qqK+i8vLwoKCAodFBQSFE0UFBIUTRQUEhRNFBQSFE0UFBIUTRQUEhRNFBQSFE0UFBIUTRQUEhRNFBQSFBMKCggbCgoIGwoKCBsKCggbCg",
"oILhQUEjkUFBI5FBQSORQUEjkUFBI3CszKzPrMysz6T00BUAEAIAAAABAAAAACBgBgBgBgBlFFBAUQAAAAAAAAATAAAAAEAAAgAAAQAABCCAAA",
"AEAAAAAIAAAAAAQA/39VFc1IZWVnZWVlZWfLZWVnZWVlZWfLZWVnZWVlZmVlZ2VlZWZlZWdlZWVmZWVnZWVlRwAtmpiampr/mpiampr/mpiamp",
"r/mpiampo7sbOxs7N/sbOxs7O8mpiampr/mpiampr/mpiampr/mpiamprNzsz/PADA72VlUoR+TQwAwAxLS00AwDAM8ZmZAwDAMJmZaAwDAMCZ",
"mZkwDAwMmY5NSwwMDAxLTfGZDAwMDJmZmbS/qlUVEQUQEBAOEBAQEH0QEBAOEBAQEH0QEBAOEBBdEBAQDhAQXRAQEA4QEF0QEBAOEBBFD2aGb2",
"aGb2YfHx+Gb2aGb0JELx8jD0JEK2aGb2aGH29mhm9mhm9oHx8ffu8M8AAAQAAPIwwAwAwEBAQAwDAMDQgIAwDAMAYIHQwDAMAICAYwDAwMCB8E",
"BAwMDAwEBA0IDAwMDAgGCBMAAAAAUUUEBRAAAAAAAAABMAAAAAQAACAAABAAAEIIAAAAQAAAAAgAAAAABABUVQRVAwAMAFKjMADAA6Sj9vADAD",
"C4s7CvAwAwA7ADpwAwAwADsDADADCvsNDDDAAAeVLbAMAAANsADAAA4wAADACbAAAADIUADAAMg4RVVRRV8AAAAGFpAwAMAEE9MADAA/49FPAD",
"ADBpqB1mAwAwAx09DQAwAwBqHTADADAeHUPD/AAAXn7XdGAAwAAATQAAADBAAAwAAA4AAAwATQAAAAx0AAwADEWTFEAAQAEAAAAgAAAAAZAAAA",
"AAAAhRRQQFEAAAAAAAAAEwAAAABAAAIAAAEAAAQggAAABAAAAACAAAAAAEABf9/////////////////////70AAMAMAIOEwAwAAINCPAD/////",
"c4DlgOWA5YDlgOcAgOWA5YDlgOWA5wCA5YDlgOWA5YDnAIDlgOWA5YDlgOcAgOWA5YDlgOWA53H/Mv80/zT/Mv80AP8y/zT/NP8y/zQA/zL/NP",
"80/zL/NAD/Mv80/zT/Mv80AP8y/zT/NP8y/zQzNP8y/zT/NP8y/zQzNP8y/zT/NP8y/zQzNP8y/zT/NP8y/zQzNP8y/zT/NP8y/zQzNP8y/zT/",
"NP8y/zTy5YDlgOWA5RjlgOWA5VaqqqrKysr6ysrK4EsAwAwAXVzADPPwWS6nHCZenzAAMDAcJl4P/wj/9GKCgiATEH5cTGRvRigoJkb0Ly9igo",
"Jkb0YoKC8mRvRigoJkby8nbk5uTm725OZf5Obvbk5uTm5f9uTm5Obvbk5fX25Obv5uTm5ObW7+bk5uTm7+bW1uTm5Obv5uTm1uTm7+bk5uTm1u",
"9igoJvYoKCEhAAEAAAAEgABQQQBAAACSYBAAIBAEHIAABAAAAAEIAAAA0FVVVQAM8/+tS/v8+0tNS0uil5mZM5eZmRBNS0uil5n/PMAAmVw9zp",
"ka9gMAAAxNSwAAMABNAMAAA0tCAAAMAJcAMAAAmcAAAwCZmQAMAABmDAAADJeZAAAMAJkADAAAmQwADACnTZBVVVUADHP/CBQTFCMEBEeIb4hv",
"REeIFRn/P8AABgpoHUERBRUDAAAMBAQAADAABACAAAMLAAAMAAYAMAAACMAAAwAIBgAMAAAbDAAADAYIAAAMAAgADAAABgwADAAdBAAAAABQQQ",
"BAAACSYBAAIBAEHIAABAAAAAEIAAAAXUEAQAAMAA+DQqmrqamrqamrqamrqaqsqqqs//wAMKqqrKqqrKoTMAAwMBEtUTAAwACm0AAAAAPODAAA",
"APJ5QUBAAAwAD0HYCsys+sys+qyqN/IzCgoMCgrE19xHQAhHTgAAMDAAMD9APz//wAAt71/AP2AV9AAAAANBAAwAAEAIAAAAFQEAAAAAAAQAAA",
"gAAAZAAAmAQABQQQBAAACSYBAAIBAEHIAABAAAAAEIAAAA/////4DlGOWA5YDlgOUY5YDlgOWA5RjlgOWA5YDlJjL/NP80/zI0Mv80/zT/MjQy",
"/zT/NP8yNDL/NP80/zI0Mv80/zT/MlmA5YDlgOWA5YDnAIDlgOWA5YDlgOcAgOWA5YDlgOWA5wCA5YDlgOWA5YDnAIDlgOWA5YDlgOdx/zL/NP",
"80/zL/NAD/Mv80/zT/Mv80AP8y/zT/NP8y/zQA/zL/NP80/zL/NAD/Mv80/zT/Mv80MzT/Mv80/zT/Mv80MzT/Mv80/zT/Mv80MzT/Mv80/zT/",
"Mv80MzT/Mv80/zT/Mv80MzT/Mv80/zT/Mv808uWA5YDlgOUY5YDlgOWA5RjlgOWqqqqqJvYoKCb2KCghISb2KCgm/k5uISpO/k5uTv5ObkVFTv",
"5Obk7+Tm5FRU70YoKCZG9G1y8oKCZG9GKCgi9kb0YoKCZG9C8vYoKCZG9uTm4nTm725Obk5u9fX25Obk5u9uTmX+Tm725Obk5uX/5uTm5Obv5u",
"bW1Obk5u/m5Obm1Obv5uTm5Obm3+bk5uTm72KG0hKCb2KCgm9ighIQAAAAAEQQAQAAAEAAgAAAAAABAAAAAAgFVVVVUMAAwAS00MAAwAS0IMAA",
"wAl5kMAAwAmZkMAAAwGUsAAMAASwMAAAxNSwAAMADSAMAAA5mZAAAMAJkAMAAAl8AAAMBmmQAAwACZAMAAAJnAAADAl8YAwADAS0tVVVVVDAAM",
"AAQECAAMAAsMAAwABggMAAwACAYMAAAwHQQAAMAABAMAAAwEBAAAMAANAMAAAwgIAAAMAAYAMAAACMAAAMAdCAAAwAAIAMAAAAbAAADACB8AwA",
"DABAQAAAAABEEAEAAABAAIAAAAAAAQAAAAAIAEQQAQAAAMAI4MAAAAPwAAMADgAAAAwOAEQUAQAAAMAEEMAAAAQgAAMABBwAAAAEAAAACAAAAA",
"AARBABAAAAQACAAAAAAAEAAAAACA//1fVYDlgOUY5YDlgOWA5RjlgOWA5YDlJjL/NP80/zI0Mv80/zT/MjQy/zT/NP8yNDL/NP80/zI0Mv80/z",
"T/MgAANADMzMz/TWhnaLLmhmZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZm",
"ZmZoZmZmZmhmZmZmaGZmZmZo//w8A2ZmZmZoZs2Njo3APAPAjo2OjY48A8A8jY6Njo2OA8A8A42OjY6NwDwDwI6Njo2OPAPAPI2OjY6Njqqp+v",
"8oJvYoKCb2KCEhKCb+Tm5O/k4qRW5O/k5uTv5ORUVuTv5Obk7w8EXjQszMzP9FgoGCMUYgDg4O7+7u/u7v7u43Nzf+7u/u7v7u7zc3Nzfu7v7u",
"7+7u/jc3N+7v7u7+7u/uNzc37v7u7+7u/u43NzcONw4ODg4zEDBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMB",
"AQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBAQEBBvMBBAAQAAAAAASEhIAABEAVBVAEAAAAAAAIBAAIRAAAAkAkAkAkAkAkAk",
"AkAkAkAkAkAkAkAkVVVVVQDAAMBNSwDAAMDSmQDAAMCZmQDAAMCXTsAAzMDZ2tm7MAwDAGdlZcAwDANlZWdlAMAwDGXLZwMAwDBlZWUMAwDAZW",
"dlMAw8A2XLOJ9swDwDwNGg+tLIPAPAPPuWx2CT/APAPAM4n2zRoMA8A8D60sj7ljwDwDzHYJP8OJ9VVVVVAMAAwAQEAMAAwA0IAMAAwAgGAMAA",
"wAgXwADMwAoJCgswDAMAEBAQwDAMAw4QEBAAwDAMEH0QAwDAMBAQDgwDAMAQEBAwDDwDEH0DFAvAPAPAHBMkGyo8A8A8ITIpOjErA8A8AwMUCx",
"wTwDwDwCQbKiEyPAPAPCk6MSsDFAAAAABEAVBVAEAAAAAAAIBAAIRAAAAkAkAkAkAkAkAkAkAkAkAkAkAkAkAkRENQVQDAAACgAAAA/yjLzMsy",
"aGdoZ2hnaDLLMmjhAAAAAAAwAKMADDwDpNbV1sA8A8DV1tXW1TwDwDzW1dbV1oYDwDwD1dbV1tXAPAPA1tXW1dY8A8A81dbVhdbVREJQVQDAAA",
"BBAAAA/zgGBQb6mvqaBvrwAE82T9cAADAAeQAMPAMDEA8QwDwDwA8QDxAPPAPAPBAPEA8QTQPAPAMwLzAvMMA8A8AvMC8wLzwDwDwwLzDOT1AA",
"QQBAAAAAgAAAEAAAAIAARAFQVQBAAAAAAACAQACEQAAAJAJAJAJAJAJAJAJAJAJAJAJAJAJAJFUBBEQDwDwDjY6Njo3APAPAjo2OjY48PAPAjY",
"6Njo2OPAPAPI2OjY6NjgPAPACNjo09wAAAAKMAAMAAegDAAAB5/wEERBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEBAQEG8wEDBvMBAQ",
"EBBvMBAQEBBvMBAQEBBvMBAQEBBvMBD///wAEBAQbzAQEBAQb2zAAAAASQAAwAAdAMAAACIAAAAAVQEARAJAJAJAJAJAJCQCQCQCQCQCQCQAAA",
"CAAABAAABVVVVVA8A8A2zRoPrSwDwDwMj7lsdgPDwDwJP8OJ9s0TwDwDyg+tLI+5YDwDwAx2CT/MAAwABnZcAAwABlZcAAwABlZ8AAwABlZcAA",
"wADLZ8AAwABlZcAAwABlZcAAwABnZcAAwMBlkzPAwMDAMTMzMcDAwMAz/GdlVVVVVQPAPAMLHBMkG8A8A8AqITIpOjw8A8AxKwMUCxw8A8A8Ey",
"QbKiEyA8A8ACk6MSvAAMAAEBDAAMAAEA7AAMAAEBDAAMAAEBDAAMAAfRDAAMAAEBDAAMAADhDAAMAAEBDAAMDAEIEIwMDAwAgICAjAwMDACCsQ",
"EAAAAABVAQBEAkAkAkAkAkAkJAJAJAJAJAJAJAAAAIAAAEAAAFX9//8DwDwD1tXW1dbAPAPA1dbV1tU8PAPA1obV1tXWPAPAPNXW1dbV1gPAP/",
"/V1tU5////////////////////////////////////////////////////////////////////////////////////////////////////////",
"////////////////////////////////////////////////////////////////////////////////////TX9/f39/f39/f39/f39/f39/f3",
"9/f39/f39/f87//////////////1X9/6sDwDwDT1BPUE/APAPAUE9QT1A8PAPATxIvMC8wPAPAPC8wLzAvMAPAP/8vMC9DDhAsEA5nDhAOEA4Q",
"DmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw",
"4QDhAOEA5nDhAOEA4QDmcOEA4QDhAOZw4QDhAOEA5nDhAOEA4QDv7+/v74hviGZxAQEH8V+Ib4hviG+IYVFRUV+Ib+/v7+/v4VPxArECsQAFVV",
"BQAABIBIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgAQABVAQBEAkAkAkAkAkAkJAJAJAJAJAJAJAAAAIAAAEAAABT9///AAAAAeg",
"AAAMB5AAD//wYymTSZNJk0mTKXTWbOZsxozGbOZszLzGbOZsxozGbOZsyAmTSZNJk0mU3OZsxozGbOmczLzMvMy8zLzM5naGdoZ2hnaGdoZ2hn",
"aGdoZ2hnMczLzMvMy8zLzDFnaGdoZ2hnaGfatOa05rLosua05rSztOa05rLosua05rSztOa05rLosua05rSztOa05rLosua05rSztOa05rLosu",
"a05rRaM5kxmTOZMZkzlwAzmTGZM5kxmTOXADMUqr+qwAAAACEAAADAIgAAAAD2RkZGoUYvyMbmyMb2KWXIxubIxvRkZB1k+MbmyP///yzfPj0+",
"PT49Pj0+P3p5enl6eXp5enl6eXp5enl6eXorKikqKSopKikqHlZVVlVWVVZVVuUGBARkZGRG9kRkZDVkRvZEZGRkRjX2RGRkZEb2RDU1ZGRkRv",
"qKqqopiq+oqqqoqvpfXwBABQAAAAZmZmZmZmZmAAAUVRUQgAAAAAAAAEAAAMAABAEAAAAAAAgABAAIAABAAAAAAIAABAAAgAAAQABVVVVVwMDA",
"wGVlZWfAwMDAoDMxM8DAwMAzMTP8wMDAwGdlZWXAwMAAZWegAwAAADcAAAwAOAwADMw3VktNzMzMzEtL55eZmZlmzMzMzJeZmZmAS01LzMzMwE",
"vnl5mZmY4AAMAATQDAAABLwAAAwE1LAADAANkDAAAMmZdVVWpVwMDAwBAOEBDAwMDAYQgICMDAwMAICAgrwMDAwBAQEA7AwMAAEBBjAgAAAAAA",
"BAAIAATMBARAQNCAgIBg8B2AgIBg8EBAQB9A0ICAgGDwAB8AAMAABADAAAAEwAAAwAQEAADAAA0DAAAMCAgAAAAAFFUVEIAAAAAAAABAAADAAA",
"QBAAAAAAAIAAQACAAAQAAAAACAAAQAAIAAAEAA/1UVEP////////////////////9Nf39/f39/f39/f39/f39/f39/f39/f39/f39/zv//////",
"/////////////////////8AA///////////JAwAAANQAAAwA7AwADACUUwDAAADUAADAAOwMAADAlAQAAMAA0+tVFRArDhAOKw4QDisOEA4rDh",
"AO+Ib4hviG+IZeFRUV+Ib4hviG/v4VFRUgECsOEA4rDhAOKw4QDisOEA7//8AAKw4QDisOEA7oAwAADEFAAAAIAAwADABBQgDAAAxBQAAAgAAM",
"AADAQTQAAMAATQQBAACAAAAAAABAABRVFRCAAAAAAAAAQAAAwAAEAQAAAAAACAAEAAgAAEAAAAAAgAAEAACAAABAAP////+ZMZkzmTGZM5cAM5",
"kxmTOZMZkzlwAzmTGZM5kxmTOXADOZMZkzmTGZM5cAM5kxmTOZMZkzlwAzmTGZM5kxmTOXADOZMZkzmTGZM5cAM5kxmTOZMZkzl4y05rLosua0",
"gLTmsuiy5rSAtOay6LLmtIC05rLosua0gLTmsuiy5rQ/mTGZM5kxmf+ZMZkzmTGZ/5kxmTOZMZn/mTGZM5kxmf+ZMZkzmTGZGszLzMvMy8zLzM",
"5naGdoZ2hnaGdoZ2hnaGdoZ2hnMczLzMvMy8zLzDFnaGdoZ2hnaGe3JygnKCcoJygnPE9QT1BPUE9QT1BPUE9QT1BPUE/DJygnKCcoJygnqqr6",
"/4qqqoqvqKqqX6iq+oqqqoqvX1+oqqqoqvqKql+qiq+oqqqoql/6iqqqiq+oql9fqqiq9GRkZPQfIWRkZPRkZGT0ISFkZGT0ZGRk+CEsqqqo+K",
"qqqPhBQaqqqPiqqqj4QUEKCgoKCgjfPj0+PT49Pj0+P3p5enl6eXp5enl6eXp5enl6eXorKikqKSopKikqHlZVVlVWVVZVVqlBQkFCQUJBQkF+",
"gYKBgoGCgYKBgoGCgYKBgoGCgX4tLi0uLS4tLi0AAFBVAAZmZmZmZmZmAAAAAAAZmZmZmZmZmAAAAERQVQAIAAAAAAAEAAgAAEAAAAAAgAAEAA",
"CAAAQAAAAACAAAVVVVVQAAMACZAMAAA5lmAAAMAJkAMAAAl8AAAwCZmQAMAAx0TQAMAAxLTQAMAAxL2QAMAAyZlwAMAAyZmQAMzMx0TUtNS8zM",
"zMzZmZeZmWaZl8zMzMyZmXRNS01L2czMzMyZl5mZdE1LTczMzMxL2ZmXmZlmmczMzMyXmZl0TUtNS1VVlaoAADAACADAAAMGHQAADAAIADAAAA",
"jAAAMACAYADAAMHwQADAAMBAQADAAMBA0ADAAMCAgADAAMCAYADMzMHwQEBATQgICAYPCAgB2AYPBAQEBA0B+AgIBg8EBAQB9A0ICAgGDwgB2A",
"gGDwQEBAQB8AAAAAAERQVQAIAAAAAAAEAAgAAEAAAAAAgAAEAACAAAQAAAAACAAAAERQBQAMAADrAAAADJMADAAAVMAAAADTAMAADOuTAADAAN",
"cERFBVAAAAA0AADAAADgAAAAxNAAwAAE7AAAwATUAAwAAMDk0AAMAAVgwAAMBHQAAMAAAIAAAAAABEUFUACAAAAAAABAAIAABAAAAAAIAABAAA",
"gAAEAAAAAAgAAP9/9V/DT1BPUE9QT1BPPWVnZWVlZWdlZWVlZ2VlZWVnZWXLzcvNy8vNy83Ly83LzcvLzcvNywDLzcvNywDLzcvNywDLzcvNyw",
"DLzcvNy2VlZ2XLZWdly2VnZctlZ2XOzcvNaM3LzWjNy81ozcvNSADrAAAAMMwDDE/D60/DwDDMA+tPw+tPDMAw/8PrTzE0szSzNLM0szSzNLM0",
"szSzNLM0szSzNLM0szSzNLM08zTMNMw0zDTMNMw0zDTMNMw0zDTMNMw0zDTMNMw0zDRxAAAAAADAAE/AAADAUE/7f6VapF1eXV5dXl1eXX8KCg",
"oKJ6qq+qqvqqr/JycZFBIUFE0UEhQUTRQSFBRNFBIUFF8SFBIUFF8SFBIUFF8SFBIUFF8SFBIUFBkKCgodCgoKHQoKCh0KCgoyFBIUORQSFDkU",
"EhQ5FBIUYwB2AAAAMMwDDBtZdhtZwDDMA3YbWXYbDMAw/1l2GzUECASEhGSEhIT0hFWEhGSEhIT0hFNkhGSEZIT0hFFkhGSEZIRgAAAAwABdwA",
"AAwFxZAAAAAAVVBQBAAAgAAAAABAAACAAAAAQAAAAIQACEAAhAAIQACEAAAFVVBQDMzMwD2ZmXmZkUSwDAMAxNS3oDAMAwl5mZDADADDOXmQDA",
"DAyZOEsMDAwMTUt6lwwMDMCZmYYfAMwADC1rIMAAzAC3avwMwADAuK5BVlUFANCAgIBg8AAEGwDAMAwEBAUDAMAwCAYIDADADBUIBgDADAwIGw",
"QMDAwMBAQFCAwMDIAGCB8AjAAEBsAAzAAKBQwMwADABxAVAAAAAAVVBQBAAAgAAAAABAAACAAAAAQAAAAIQACEAAhAAIQACEAAAAUVVPUAAAwA",
"1AAAAAzUAAAMAOwAAAwAlAAADADYAAAAwCgAAADATwAAAMBQAAAAwE8AAAD/RTLdNN0y2zLdNN0y2zLdNDM03TLOMng0eDJ4Mng0eDJ4Mng0RZ",
"VapcAADABHTgAAAAxBDAAAAEAAAAgAAAAMAEEAAA//OgZ3DAwMz8z2/MzPzPYvWncvWvzMz8z2/MzPdy9ady/M9vzMz8zwAFp3L3oAAADARQAA",
"AMCTAAAAwEEAAAD/2gQIBIRkhIT0hPSEPR70ZmRkZmT0Zuw5AABARAAAAIAAAABAgAAAAAVVBQBAAAgAAAAABAAACAAAAAQAAAAIQACEAAhAAI",
"QACEAAAP////8AAAAAG4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeHiYeHh4mHh4eJh4eHiYeH",
"iYeHh4mHh4eJh4eHiYeHiYeHh4mHSYmHh4eJh+6Hh4eJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4eHiY",
"eHh4mHh4mHh4eJh4eHiYeHh4mHh4mHh4eJh4fFh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJ",
"h4eHiYeHh4mHh4eJh4eJh4eHqqqqqgAA+IhoiGiGl4iPiIaIhohoaYj4iGiIaIaIaY+IhoiGiGiIafiIaIhohoiPaWmIhoiGiGiI+GeIaI6Iho",
"j4iGloiGiIaI+IhmmIhoiGiPiIaGmIaIhoj4iGiGmGiIaI+IhoiGloiGiPiIaIhmuIaIj4iGiIaGmGiI+IhoiGiGloiPiIaIhohmmIj4iGiIaI",
"aGlVBUBVAGAAAAGAAAAGAAAAGAAAAGAAAAGAAAAAAAGAAAAGAAAAGAAAAGAAAAGAAAAAAAAAVVVVVQDAAAA+AwAAAJgMAAAAmjAAAACawAAAA5",
"qaAAAADP8AAADAmAAAAwCaAAAMAJoAADAAmgAAwACaAAMAAP8ADAAAmAAwAACaAMAAAJoDAAAAmlVVVVUAwAAABwMAAAAGDAAAAAgwAAAABsAA",
"AAMGCAAAAAwhAAAAwAYAAAMACAAADAAGAAAwAAYAAMAACAADAAAhAAwAAAYAMAAACADAAAAGAwAAAAYAAAAAAAAAAAEEQAD/wAAAMzR4MhsAAA",
"AMsAADAACvAQRAAP/AAAAaBgYEBQAAAAwdAAMAAGYAAAAAAAAAAP////+Jh4eHiYeHh4mHh4mHh4eJh0mJh4eHiYfuh4eHiYeHh4mHh4eJh4eJ",
"h4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHh4mHh4eJh4eJh4eHiYeHqU1NT01PTU1PTU9NTU9NTU",
"9NT01NT01PTU1PTU1PTU9NTU9NT01NT01NT01PTU1PTU9NTU9NTU9NT01NT01PTU1PTU1PTU9NTU9NT01NEU1PTU9NnU1NT01PTU1PTU9NTU9N",
"TU9NT01NT01PTU1PTU1PTU9NTU9NT01NT01NT01PTU1PTU9NTU9NTU9NT01NT01PTU1Pqqqqqoj4iGiIaIaIaY+IhojoiGiPZ2mIhoiGiIaI+G",
"mIaIhoiGiPiGmGiIaIhoj4iGloiGiIaI+IhmmIhoiGiPiIiB6GiIiPiIiIaF2IiPiIiIaIiF2PiIiIaIiI+F1diIiGiIiPiIhdiGiIiPaIiOhZ",
"iIj2iIiGiIhbj2iIiGiIiPZbW4iIhoiIj2iIW4hoiIj2iIiGWwEAAAAGAAAAAAAAAFVVVVUMAAAAmjAAAAP/mAAAAAyaAAAAMJoAAADAmgAAAw",
"CaAAAMAP8AAwAAmADAAACaMAAADJqaAAADAJoAAMAA/wDAAACYMAAADJqaAAADAJoAAMAAmlVVVVUMAAAACDAAAAMhBgAAAAwIAAAAMAYAAADA",
"BgAAAwAIAAAMACEAAwAABgDAAAAIMAAADAYGAAADAAgAAMAAIQDAAAAGMAAADAgGAAADAAYAAMAACAAAAAAAAAAABBBAADAAAACwAAAMAK8AAM",
"AAsAQQQAAwAAAAHQAADAAeAADAAB0AAAAAAAAAAP////9NTU9NT4VDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUND",
"Q0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ9pDQ0NDQ0WHQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRU",
"NDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFQ0NDQ0NDRUNDQ0NDQ0NFdpGRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZOR",
"kZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORqqqqqoiIj0REREJEp0RE9ERERCRENURPREREQkRENUT0REREJERENU",
"9ERERCRERENfREREQkRERPNTNEQkSERCRPRDNCREREQkT0RDMkREREJE9EQjNERERCRPREJDNEREQkT0RCRDNEREJE+Ihohu+Ihoj4iGiGiGGG",
"iPiIaIaIhmGI+IhohoiGiGH4iGiGiIaI+GFhAABAAAAAQAABAEAAACAAAAAAQABVVVVVADAAAKsAwAAAswMAAACxDAAAALMwAAAAs8AAAAOxfw",
"AAADCzAAAAwLEAAAMAswAADACzAAAwALEAAMAA0wAMAACYAMAAAJoMAAAAmsAAAAyamlVVVVUAMAAAIwDAAAAEAwAAAAQIAAAAMAAAAATAAAAD",
"BBEAAAAwBAAAAMAEAAACAAAADAAEAAAwAAQAAMAADwAMAAAGAMAAAAgMAAAABsAAAAwGCAAAAAABAEAAACAAAAAAQAABBEAAADAAAAMAAAADpw",
"AAwAADAQRAAAAwAAA9AAAAAw0AAMAAagAAAAABAEAAACAAAAAAQAD/X1UFkZGRkZGTkZGRkZGRVZGRkZGTSpGRkZORkZGRkZGTkZGRkZGRk5GR",
"kZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkZGRkZGRk5GRkZGRkZORkZGRkZGTkV0AAAAMAE8ADAAAUAwAAAxPUAAADABPAAwAAD",
"wMAAAMJzwAAAwATwAMAAAoqlpVqYhohoiGiPiIX2j4hoj4iGiGFmGIhoj4iGiGiGGGiPiIaIaIhmGI+IhohoiGiGH4iGiGiIaI8GGCAAAMAHEA",
"DAAAcgwAAAxx8AAADABlAAwAAAsMAAAMOVEAAAwAaQAAAPiIiIiPQz+IiIiI+IiIiD+PiIiIiPiIiD8/AFRBAAAAAAgAAAQAAAgAAAQAAAgAAA",
"AEAABQAAAIAAAAAAAEVVVVVQAAAMD/AADAAJgADAAAmgDAAACaDAAAAJrAAAAMmtfMzMzMmpqYmpr/mprMzMzMmJqa/5qamJrMzMzMmv+ampia",
"mv/MzMzMmpqYmpr/mprMzMzMmJqav7Oxs7HMzMzMs3+zsbOxs7/MzMzMmpqYmpr/mprMzAADmJqaS8wAAMAAzDAADABozFWlqloAAADAIQAAwA",
"AGAAwAAAgAwAAABgwAAAAGwAAADAghgGBgYIDwgGAhYGCA8IBgYGAhgPCAYGBggPAhIYBgYGCA8IBgIWBggPBAQCBAI0DwQEAgQEDwEQ+AYGBg",
"gPCAYCFgYIDwAAAACB8AAMAACDAADAAPCAAAAAAAAFAAAAgAAAAAAAQB9P9HAAAAwLAAAAAP97/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8",
"C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/wL/Av8C/kF9gX2BfYF9gX2BfYF9gX2BfYF9gX2BfkL/Av8C/wL/Av8C/wL/A",
"v8C///wAAMC/wL/Av4gwAAAATwGkakoAAADAHQAAAA87BlZWVlZWVlZWVlZW9lZWVlZCVlZWVlZWVlZWVlZWVlZWVlZWVvISEhISV2ZmZm9QBl",
"ZWVlZWVlZWVlZW8AAAAAApMAAAAEkAAAAAAABQAAAIAAAAAAAEEf0fAAAAAMAoAAwAAE8wAAAPKPVmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZm",
"ZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZmZmZoZmZmZmhmZmZmaGZmZmb//8AAaGZmZmZoZmZmEqv6/4iPiIiIiEAAPw",
"AMAABJAG8QANtwb3AaZKk482i4Du/v7v7+7+/uEDkQORA5/v7v7+7+/u8QORA5EDkQ7+7+/u/v7v45EDkQORD+7+/u/v7v7zkQORA5EDnu/v7v",
"7+7+/hA5EDkQOQ4QDjkODhAONRAwEE8QEBAQEE8QEBAQEE8QEBAQEE8QEBAQEE8QEBAQEE8QEBAQEE8QEBAQEE8QEBAQEE8QEBAQEE8QEBAQEE",
"8QEBAQEE8QEBAQEE8QEBAQEE8QEBAQEAABAAAgZgBIAAEAABCACERVVVVVAwAAwMxoAMAAMMzMAAwAA2jMAADAAMw8wAzMHcy6ZmWYAwDAMGVl",
"ZQwDAMBlZ2UwDAMAZWXNwDAMA2VlZWUAwDAMZ2VlAwDAwGXNZQwAwAxlZWUAwAwAZ2XADADAZmVlDADADGVlZwDADABlZlVVVVUDAADACA8AwA",
"AwCAgADAADDwgAAMAACDzADMx4HUcTFB8DAMAwEBAQDAMAwBAOEDAMAwAQEH3AMAwDEBAQEADAMAwOEBADAMDAEH0QDADADBAQEADADAAOEMAM",
"AMBdEBAMAMAMEBAOAMAMABBdAAAAAAABAAAQgAhEAUEQRAAAAMAoAAAADIYAAAMA9AAAwADzwAAAAPQAAAwA86lBEEQAAAD/BggICPiI+IiIiI",
"+IED8/iIiI+IiIiI8/P4iIiIj4iIiIP//MDMwIn1/AJEhTVI8AAAMAeQAAwAADwAAAAD0AAAwA/gBBAEAGAAAAAAABAAAACAAAAQAAEIAIRAAB",
"BEQAAADAgwwAAAD0AAAMAMgADAAAx/8DBERPEBAQEBBPEBAQEBBPEBAQEBBPEBAQEBBPEBAQEBBPEBAQEBBPEDAQTxAQEBAQTxAQEBAQTxAQEB",
"AQTxAQEBAQTxAQEBAQTxAQEBAQCwAAAAwAAABJAAAMAB0ADAAAIgAAAAAAAABEAAAIAAAEAABVVVVVwAwAwGVlZQwAwAxlZ2UAwMAMZmVlAMAM",
"AGVlwAwAwGdlZgwADABlZQwADABlZQwADABnZQwADABlZQwADADNZQwADABlZQwADABlZwwADABlZQwADAxlszEMDAwMMzMxMwwMDAwx52VlVV",
"VVVcAMAMAQEBAMAMAMEA4QAMDADF0QEADADAAQEMAMAMAOEF0MAAwAEBAMAAwAEBAMAAwADhAMAAwAEBAMAAwAfRAMAAwAEBAMAAwAEA4MAAwA",
"EBAMAAwMEIEIDAwMDAgICAgMDAwMCCsQEAAAAAAAAABEAAAIAAAEAAAQ/f//AMAAAPQAAAD/b/////////////////////////////////////",
"//////////////////////////////////////////////////////////////////////////////////////////////////////////////",
"/////////////////////////////////////////4N/f39/f39/f39/f39/f39/f39/f39/f39/f3/7////////////EP3/7wDAAAA9AAAA/3",
"sQDi4OEGkQDhAOEA4QaRAOEA4QDhBpEA4QDhAOEGkQDhAOEA4QaRAOEA4QDhBpEA4QDhAOEGkQDhAOEA4QaRAOEA4QDhBpEA4QDhAOEGkQDhAO",
"EA4QaRAOEA4QDhBpEA4QDhAOEGkQDhAOEA4QaRAOEA4QDhBpEA4QDhAOEGkQDhAOEA4QaRAOEA4QDhB9CAgIFwiI+Ij4iPiI+BcXFxcICBcICA",
"hFEA4QLRAOEC0QAFVVBQAAAEgEgASABIAEgASABIAEgASABIAEgASABIAEgASABIAEgASABAAAAABEAAAIAAAEAAAUVVVVDAAAAMgAAAAMxwAA",
"DAyGmczMzMyZl5mZmZmXmczMzMyZmZmXmZmZmczMzMw0zM7MzszMzszMzMzMzszMzszOzMzMzMzMzmbMzszOzMzMzMzMzszOzMzOzMzMzMzOzM",
"zOZWdozcwMzMzOzWb/aJnMzMzM/8vMZmhmzJkxZc3MzMzMy8zLzMvMy8zMzMzPy8yZaJnMy81lFKmqVQwAAAAhAAAADCIAAAzIHsVAQCBAQCBA",
"QEAgQEAgQEAg8GBggGCAYGA5gGCAYGCAYIBgYPBgYIBggHFgYIBggGBggGCAYGDw8PDwNEpFIcyMzMwiIRahQkWCzMzM/4GCMS4YXoNoWXbMzM",
"zMVV5bWvVycXLMzMzPGGarOvVqszN+AEEEVQAAAEhIAAAAAEgAAAAASEhIAAAAAABISAAAQAAUQUBFCAAAAAAAAAQAAAiAQAAAAAAAQAhIyMBA",
"AwQAgECZAIBABlVBQFUMDAwMZWVnZQwMDAyAMTMzDAwMDDEzMecMDAwMZWVlZQwMDMBnZfbVwAAAAHsAAMDM1WayzMzAwLGyTjKLvwDAwP/Av8",
"C/wL/AAMAAfzMAwMDPGhmXzc5VQUCZDAwMDBAQDhAMDAwMYQgICAwMDAwICAgrDAwMDBAQEBAMDAzADhBLBcAAAAAUAADAzCAPG8zMAMAcGwcJ",
"CgAAkACgAJqawADAAAUGAACQAKAAUO0AAAAAFEFARQgAAAAAAAAEAAAIgEAAAAAAAEAISMjAQAMEAIBAmQCAQAb///////////////////////",
"//////g39/f39/f39/f39/f39/f39/f39/f39/f39/f/v///////////////////////////////////8JAMxoZ2hnaGdoZ2hnaGdoZ2hnaGdo",
"Z2hnaGdoZ2hnaGdoZ2hnaGbMy8zLzMvMy8zLzMvMy8zLzMvMy8zLzMvMy8zLzMvMy8zLzMvMy8zLzMvMy8zLzMvMy8zLzMvMy8zLzMvMy8zLzM",
"vMy8zLzM5naGdoZzHMMWcxzP/LZWdAFxgX2TM0MzQzNDOZl5iXGczLzBkaGRo0zMvMy8zLzLQzNDM0MzQzNDM0M1no5+hZMzQztMzOzevr//8O",
"EC0QDhAtEA4QLRAOEC0Q7/iI+Ij4iPgQYBcXF4j4iPiI+Ij/FxcXGhAOEC0QDhAtEA4QLRAOEC0QDhAtEA4QLRAOEOTX1A4NDt7e3t7e3t7e3t",
"7e3t7e3t5dHh0eHR4dHh0eHR4dHh0eHR4dHh0eHR4dHh0eHR4dHh0eHR4iHh0eHR4dHh0eHR4dHh0eHR4dHh0eHR4dHh0eHR4dHh0eHR5kenl6",
"uz4NHnI+bR5Dam82yQ4NDlsaGRomGhkaCw4NDlsaGRo0MzQzFEZFRuRCQUInHh0eKh4dHh0eHR5pDg0OPh4dHn9KMjEEAUARCAAAAAAABkAAAC",
"ZAgABAAACAAAAUQUBFCAAAAAAAAAQAAAiAQAAAAAAAQAhIyMBAAwQAgECZAIBABv/////OZs1lZmVlZcxlZWVnAGVlZcxlZWVnZcvNy8tmzcvL",
"zcvMZWXMZWXMZWXMZWXNAGXLZWdoZwBlZWVlZ2VlZWVnAGVlZWVnZWVlZWcAZWVlZWdlZWVlZwBlZWVlZ2VlZWVnAGVlZWVnZWVlZWcAZWVlZW",
"dlZWVlZwBlZWVlZ2VlZWVnAGVlZWVnZWVlZWdly83Ly83LzcvLzcvMy83Ly83LzcvLzcvMy83Ly83LzcvLzcvMy83Ly83LzcvLzcvMZWVlZ2Vl",
"ZcxlZWVnZWVlzGVlZWdlZWXMZWVlZ2VlZcxlZWVnZWVlzGVlZWdlZWXMZWVlZ2VlZcxlZWVnZWVlzQAArqr+qv+v+qj6iq+qQ2AsOB5fCB4KCA",
"oKZRIUFBImFBQSFP+o+o+o+o8PEj0eQR5nff///6qKqqiq8ldWVVbZ+qiqqoqvqopfX6qoqvqoqqqKX6+qiqqoqvqoX1+qqoqvqoqqqF+q+qiq",
"qoqv/19lEhQUEhQSFBQSFBLREhQUEhQSFBQSFBLREhQUEhQSFBQSFBLREhQUEhQSFBQSFBI9Cgiqqo+oqqqPqEFBqqqPqKqqj6hBQaqqj6iqqo",
"+oQUGqqo+oqqqPAEFnUQAAAACAAAAAAAABgAAAAFUAQQBmAAAAAAQAACAAAAEgAAAAAAAAEAAAACBVVVVV/8AAAM0xMjH/AAwAAM0wAAADzs0w",
"MAAAzpnAAAMAmZkADAAAmTAAAMAxmQADAACZDAAAMJloAAAwAMwAMAAAzDAAADDO/wAwADCZmQAwADCZMQAwADCZmQAwAD+ZMZmZVlVVVYmpkA",
"AAAAAAAAgAABAAAAIQMAAACMAAAwAIBgAMAAAIMAAAwBUIAAMAAAYMAAAwCA0AADAAEAAwAAAOMAAAMA4zADAAMAgGADAAMAgVADAAMAgGADAA",
"PwgVCAYAAAAAVQBBAGYAAAAABAAAIAAAASAAAAAAAAAQAAAAIFUAQUD/wAAAzs3OzTEADAAAMjAAADOxgDIwMAAAsYAAAAAwMgAAADCxAAAAMI",
"BVEEFE/8AAMDJdXl1qQAAMAAA9MAMAPwNAPUA9MzAAAANAPTAAAABAAAAAMD0AAAAwAwAAADBAAAAAMD0BAAAAAEAAAFUAQQBmAAAAAAQAACAA",
"AAEgAAAAAAAAEAAAACDd////AD///2XLzMvMy8zLZWdoZ2hnaGdoZ2hnaGdoZ8sAAAAAA/9lzMvMy8zLzMvMzmdoZ2hnaGdoZ2hnaGdoZ2hnaG",
"cxzMvMy8zLzMvMMWdoZ2hnaGdoZ8MPEA8QDxAPEA8YHyAfIB8gHyAfIB8gHyAfIB8gH+cPEA8QDxAPEA/nHyAfIB8gHyAfVWVnZWVlZWdlZWVl",
"Z2VlZWVnZWXLzcvNy8vNy83Ly83LzcvLzcvNywDLzcvNywDLzcvNywDLzcvNywDLzcvNy2VlZ2XLZWdly2VnZctlZ2XOzcvNaM3LzWjNy81ozc",
"vNzszLzMvMy8zOZ2hnaGdoZ2j9//v7AD///33y8fLx8vHyV1ZVVlVWVVZVVlVWVVZVViEAwwADcG9wGmSpOPNoED49Pj0+PT49Pj96eXp5enl6",
"eXp5enl6eXp5enl6KyopKikqKSopKh5WVVZVVlVWVVapQUJBQkFCQUJBfoGCgYKBgoGCgYKBgoGCgYKBgoF+LS4tLi0uLS4tpF1eXV5dXl1eXX",
"+qqvqqr6qq+icnJwoKChkUEhQUTRQSFBRNFBIUFE0UEhQUXxIUEhQUXxIUEhQUXxIUEhQUXxIUEhQUGaqvqq+qr6qvHR0dMhQSFDkUEhQ5FBIU",
"ORQSFNs+PT49Pj0+P3p5enl6eXp5UVUAUAAZmYAZgBCZmZmZmZmZgAAAAAAGZmZmZmZmZgAAAAABmZmZmVVVEVUAEAAgAAAAA9UwAhIA1gAQAA",
"AAACAAAQAAIAABAAAAAAIAABAAAgEAAAAAAAACAAAAAQAAAAIAAQAAVVVVVf/zMzOZMZmZmWjMzM7/mTMzMz+ZmTGZmZnL5uUwAzMzmrKxpU1L",
"MzMzM01L2ZmXmZlmMzMzM5mXmZl0TUtNMzMzM0vZmZeZmXRNMzMzM0tNS9mZl5mZMzMzM2aZl5mZdE1LMzMzM01L2ZmXmZkUAMAwDEtNSwMAwD",
"B6l5kMAwAwmTOXAwAwA5mZOAMDAwNLTUt6AwMDA5eZmT4zMzMzTUtLgJmZmTGqqlaVj4aNDw4ODwgVEDMGCA8IBggCHxUdDwAACQoPBAQSEQQE",
"DQgICAYPHQgICAYPBAQEHwQNCAgIBg8EHwQEBA0ICAgGDwgICAYPBAQdHwQEDQgICAYPGwDAMAwEBAQDAMAwBQgGDAMAMAgVCAMAMAMGCBsDAw",
"MDBAQEBQMDAwMIBggbBAQEBQgIBg8VAAAAAFVVEVUAEAAgAAAAA9UwAhIA1gAQAAAAACAAAQAAIAABAAAAAAIAABAAAgEAAAAAAAACAAAAAQAA",
"AAIAAQAAVQURVQAwADAysQAAADBMAAADAMcAMAAAxwAAMAD3AwAAMIfvAAAAA8gDAAAAyAAAAAP4AAAAA4gAAAADRwADAADIVVVRVTAwADBAPQ",
"MAMAA/QDTXmzMDMwCkSFNUhAAwAANNQAAAMAAOAwAAME1WAAMAAEcwAAMAQAgAMAADR04DAAAAQQADAABAAAAAAgAAAANBAAAAA0IAAwADQUAU",
"AAAAAAAACAAAAQBVVRFVABAAIAAAAAPVMAISANYAEAAAAAAgAAEAACAAAQAAAAACAAAQAAIBAAAAAAAAAgAAAAEAAAACAAEAAFf9//9naGdoZ2",
"hnMczLzMvMy8wx//8wDGdoZ2hnaGc89x8zAMMw5/cf5/cMMwDDH+f3H+cwDD//9x+Q5eWZ5eeX5+WZ5eWZ5eWZ5eWZ5eeX5+WZ5eWZ5eWZ5eWZ",
"5eeX5+WZ5eWZ5eWZ5eWZ5eeX5+WZ5eWZ5eUZNDLOMjTMNDLOMjTMNDTMNDLOMjTMNDLOMjTMNDTMNDLOMjTMNDLOMjTMNDTMNDLOMjTMNDLOMj",
"TMNDRnNDTMNDLOMjTMNDLOMjTMNDRnNDTMNDLOMjTMNDLOMjTMNDRnNDTMNDLOMjTMNDLOMjTMNDRnNDTMNDLOMjRXlVWpenl6eXp5eisqKSop",
"KikqHv//MAxWVVZVVlVWcXYbMwDDMFl2G1l2DDMAwxtZdhtZMAwyy3YbwQgGjjjLLggIJwgGOOMsuAgIJwgGgggg8CgCYggnjjrrrggbEA4Qvu",
"uuug4EURAOEPuuuusOBFEQDhAO7rrrrwRREA4QDgS+6666ZQQOEA4Q5C9C4i8i4i9lEBAi5C9C4i8i4mUQLyLkL0LiLyIQZRABAAAAmZgAAFUB",
"AQAAAgABAAIQACEAAhAAIQACEAAgAAAQAABVVVVVMzMzM5mZmTRNS0uAMzMwAJmZmXwfMwADMC1rILcAMwADavy4MAAwAK44AADAAEsAAwAATQ",
"AMAABLADAAAHoAwAAAlwMAAACZDAAAAJkwAAAAMwMAAACXADAAAJkAAwAAmVZVVVUICAYPBAQEBRszMyAACAgGHyMAATAGCgAzAAMFDAcwADAA",
"EBsAAMAABAADAAAEAAwAAAQAMAAABQDAAAAIAwAAAAYMAAAACDAAAAAVAwAAAAgAMAAABgADAAAIAAAAAFUBAQAAAgABAAIQACEAAhAAIQACEA",
"AgAAAQAAAFAQEAAAMAA/iIAAMAAPAAADAA3AAwAADcqQIBAQACAANBAAAAD2/MzPw6dy/Pb8zM/M9vzFp3L1p3zPzPb8zM/M8vWncvWm/MzPzP",
"AAAAdy9iADAAAEEwAAAAQAAAAABVAQEAAAIAAQACEAAhAAIQACEAAhAAIAAAEAAA/19VAcw0Ms4yNMw0NEzl5Znl55fn5Znl5f/l5Znl55fn5Z",
"nl5f/l5Znl55fn5Znl5f/l5Znl55fn5Znl5X80Ms4yNMw0Ms4yNAA0Ms4yNMw0Ms4yNAA0Ms4yNMw0Ms4yNAA0Mv//8DDOMjTMNDLOMjQc4wAD",
"ADBvqzAAAwDjbzAwAAOr428AMDAAq+MDADAwb6vjAAMAAG9aVVUB4i8i5C8CgCYQGyCCDwKAJiCCHTLLjjIdCAYIHcuOOusIBggwEA6uuuuuED",
"0QDhC66666PRAOED3rrrAwEA4QZXYAAwAwG1kwAAMAdhswMAADWXYbADAwAFl2AwAwMBtZdgADAAAbAAAAAEFQVQAAACAAAAAQAAAAIBAAAAAg",
"EAAAACAQAAAAIBAAAAAgEFVVVQAAADAAOAAwAABLMAAAME1LAAAwAHoAMAAAlzAAADCZmQAAMDCGHwAAADAtMAAAAGswMAAAILcAMDAAavwAAD",
"AwuK5VVVUAAAAwABsAMAAABDAAADAEBAAAMAAFADAAAAgwAAAwBggAADAgHwAAACAwAAAABhAwAAAKADAwAAUMAAAwMAcQAAAAAEFQVQAAACAA",
"AAAQAAAAIBAAAAAgEAAAACAQAAAAIBAAAAAgEEHQ/wMAADAA5AAAMACcAAA//zbb3NtMRENEQ0RDRENEQ0RDRENETNvc20xEQ0RDRENEQ0RDRE",
"NEQ0RM29zbTERDRENEQ0RDRENEQ0RDREzb3NtMRENEQ0RDRENEQ0RDRENETNvc20xEQ0RDRENEQ0RDRENEQ0QAAABBkKoCAAAgAAAAMABBAAA7",
"uzgEeQoqKiovKiovJDFYLyoqKiovKip5MS8kLyoqKiovWHkxKiovJC8qKipYeSovKiovJC8qMVh5KioqLyoqIAAxAAAAAEFQVQAAACAAAAAQAA",
"AAIBAAAAAgEAAAACAQAAAAIBAAAAAgEAAAAAAAAAAAAAAAAAAAAAAAAAAA/QAA+HsAAPiDSgD4AACgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wcAAACgAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAADCPQAAAAAAAADDRAAAAAEAAAAAAAAAgQAAAAAAAADD2QAAAAAAAADAVAAAAAEAAAA",
"AAAAAgQAAAAAAAADCPQAAAAAAAADBRAAAAAEAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAMAAAD2AAAAEAMAAAB4AAAAAAAAABACAAAAAAAAEAMAAAA8AAAAEAMAAAAKAAAAAAAAABACAAAAAAAA",
"AAAAAAAAAAAAAAAAEAIAAAAAAAAQMAAAAPUAAAAQMAAAAHcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQMAAAAPYAAAAQMAAAAHgAAAAAAA",
"AAAAAAABQAAAADkAAAMAMTtwAAABQAAAAD0gAAMAPNogAAAAAAAAAEAAAAAQAAABQAAAADJwAAAAPLAAAAFAAAAANkAAAAAy0AAAAAAAAABAAA",
"AAEAAAAUAAAAA3kAADADFBMAAAAUAAAAA3MAADADzs0AAAAAAAAABAAAAAEQAAAAMAADALfNEAAAADAAAwBPlAAAAAAQAAAAIAAAABAAAAAwAA",
"MAuWgQAAAAMAADAD0GAAAAABAAAAAgAAAAEAAAADAAAAB7EAAAADAAAAADAAAAABAAAAAgAAAAEAUEQQAwAAB5MAAAADwwAAAwO2UDAAAAogAA",
"wACQAAwAABNQBQRBADAAAGMAMAAAhzAAAACCMAAAMIHgAwAAAN0AAMAA0gAMAADNAAAAABAEAAEAIAAAAAAAEAAAQAAQBAABADAAAKIAAAAw9g",
"AAwAB5EAQAAQAwAABlAAAAMKAAAMAAMwAAAAAQBAABACAAAAAAABAAAEAAUAUEQQAwAAA7ADAAABQwAAAAEzAAADBmKQMAAAChAADAAOEADAAA",
"FFAFBEEAEAAAADAAAIYwAAAAhTAAADB+ewMAAADeAADAANkADAAAzgAAAAAQBAABACAAAAAAABAAAEAAAUEAAAAAAAyjAMAAAHkAADAAogFBAA",
"AAAAAM0ADAAADVAAAgAAAAAAABAAAAAAAACAFAAAAAAAAMKQAAMADOAUAAAAAAAAyLAAAwAHwAAAAAAQAAAAAAAAgBQQAAAAAADM4AwAAAegAA",
"MAB5AUEAAAAAAAzTAMAAANYAADAA1QAAAAABAAAAAAAACABAAAAAAwAAoQBAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAADAA",
"CiAEAAAAACAAAAAAAAAAAAAABAAAAAMAAAogBAAAAAIAAAAAAAAAAAAAAAQAAAADAAALgAAAAAAAAAAAAAAAAAQAAAADAAAKEAQAAAABAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAQAAAMACNAAAwAI8AMAAA4QAQQEAAADAADA",
"AAEAAAMAAACQAAAAAAEABAAAAwAAMAMAAABAAQAEAAADAAywAwAABmABAAQAAAMAByADAAADkAAAAAABAAQAAAMAADADAAAAQAEEBAAAAwAHsA",
"ADAAkAAwAAATABBAQAAAMAAMAAAgAAAwAAANAAAAAAAQAEAAADAAAwAwAAAEABAAATAAAAChAAADACgAEAABEAAAAAAAAwBeAAAAAAAAAAAAAA",
"ABAAADAKQAAAABAAADAC0AAAAAAAAAAAAQAAEwAAAAogAAAwChABAAASAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQFUQAAAAA2YAMAAAFAAwAADfMAAAACkwAAAwO8wAAAMAZgBAVRAAMAADYLkAMAAAfgAwAACDMAAAAP",
"wwAAAw+b4AAAMAuQAAAAAAQFEAABAAAAAwAAAEEAAAAAAAABAAQFEAADAAAKMAMAAAzDAAAABmAAAAMM4AQFEAADAAAE4AMAAAuTAAAAAeAAAA",
"MDwAAAAAAEBRAAAQAAAAMAAABBAAAAAAAAAQAEBVEAAwAAOOZQAwAABlADAAAPYwAAAApDAAADCOpAAAAwBlAEBVEAAwAAMEugAwAAC/ADAAAI",
"IwAAAAfzAAADDy7QAAAwC6AAAAAABAUQAAEAAAADAAAAQQAAAAAAAAEAEAAAADAAAAZQEAAAADAAAAegAAAAABAAAAAgAAAAEAAAADAAAAPgEA",
"AAADAAAAdQAAAAABAAAAAgAAAAEAAAADAAAAJwEAAAADAAAAvQAAAAABAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAMHoAABAAAAAAMA",
"YAAAAAAAAAAAAAEAAAAAAwowAAEAAAAAAwUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AARUFQADAAAoAwDAACpIAAMAAJowAAAAZ8AAD8DOzGb2AAAAwPYwAAAAZQAEVBEAAwAAewMAwAAEeAADAAA4MAAAADfAAA/AOAYllzAAAAAYAA",
"AAAAAEVBUAAwAABgEAwAAGAAEAACAAAABAAAZAAAAAgDAAAAAHAARUFQADAABRAwDAAMwgAAMAAOwwAAAArsAAD8CE9v+ZAAAAwD4wAAAAKAAE",
"BBUAAwAAjAMAwABY6wAAD8AGA4AAAADAgTAAAADsAAAAAAAEVBUAAwAABgEAwAAGAAEAACAAAABAAAZAAAAAgDAAAAAHAARUEQADAAD0AwDAAC",
"pIAAMAAJowAAAAgMAADwBN/2YwAAAAJwAERBUAAwAATQMAwAAEBzAAAAAEwAAPwAZsIo0AAADAqjAAAACjAAAAAAAEVBUAAwAABgEAwAAGAAEA",
"ACAAAABAAAZAAAAAgDAAAAAHABABAAMAAADiAAADACkAEAEAAwAAAJoAAAMAKwAAAAAAAAEAAAACAAAQAQADAAAAPgAAAwB8ABABAAMAAADlAA",
"ADAAMAAAAAAAABAAAAAgAAEAEAAwAAALcAAAMA9QAAAQAAAAMABwAAAAAAAAEAAAACAABAAAAAAADApABAAAAAAADAEAAAAAAAAAAAAEAAAAAA",
"AMBRAAAAAAAAAAAAAAAAAEAAAAAAAMCkAAAAAAAAAAAAAAAAQAUAAAAAAMD/DADAMK5RkAMAMABmy0AFAAAAAADAFQwMw/A4g6wXCD8DADAAje",
"AAAAAAQAUAAAAAAMAIBAAAAAAAMAAHQAUAAAAAAMBxDADAMMR7fAAAMAB6QAQAAAAAAEAAADAAIAAAAABABQAAAAAAwAgEAAAAAAAwAAdABQAA",
"AAAAwBQMAMAwUVH2AwAwAGWjQAUAAAAAAMASDAzAMBqAeTcDADAAjocAAAAAQAUAAAAAAMAIBAAAAAAAMAAHAAQEAAMAAABmAwAAAKQABEQAAw",
"AAALkDAAAAJQAAAwCoAAAAAAAEQAACAAAAAAADAAMABEAAAwAAAD0AAAMAtwAEQAADAAAAxAAAAwANAAAAAAAEQAACAAAAAAADAAMABEQAAwAA",
"ALcDAAAAowAAAwCjAAREAAMAAAAFAwAAACYAAAMAHwAAAAAABEAAAgAAAAAAAwADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAABAAAwAAC4AAAAMGYEAAEAADAAAKEAAAAwhgAAAAAAAAAAAAABAAAAADATAAABAAAAADDNAA",
"AAAAAAAAAEAAEAADAAAFEAAAAw9QQAAQAAMAAAqAAAADCpAAAAAAAAAAAAAQAAAAAAMFIAAQABAAAAMIcAMAAAgAAAAAAAAAABACAAAAAAAAEA",
"MAAAjwAAAAEAEAAAAAAAAAAAAAEAIAAAAAEAAQAAADBRADAAACcAAQABAAAAMIgAMAAAewAAAAAAAAABACAAAAAAAAEDAAAAeQAAAAEDAAAAcw",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDAAAAegAAAAEDAAAAdAAAAAAAAAAAAAAAQTAAAABSAAAwAOAAAABBMAAAANgAADAAwwAAAAAA",
"AAABEAAAAAAAAAEwAAAAZgAAAAEwAAAABgAAAAAAAAABEAAAAAAAAEEwAAAAuAAAMADfAAAAQTAAAABfAAAwAMQAAAAAAAAAARAAAAAAAQAAAA",
"AwAFIAAQAAAAAwAJgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAwAOAAAQAAAAAwAMMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAMA",
"AAzgAAAAQAMAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAMAAI8BAAAAAAMAAC4AAAAAAQAAAAACAAAB",
"AAAAAAMAAGUBAAAAAAMAAAUAAAAAAQAAAAACAAABAAAAAAMAAM4BAAAAAAMAABMAAAAAAQAAAAACAABBUAQAMAAAAPYDAAAAtwAwAAAoADAAAD",
"4AAAAwzEFQBQAwAAAAJwMAAAC9ADAAAHwAMAAAhTAAAACAMAAAMH8eAAAAAEEQBAAQAAAAAgAAAAAgAAAAAAAwA0EQBAAwAAAAZgMAAABlADAA",
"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",
"wAC/wLAAr7/AAL9gXwBgYHAAb57AAL+yzADLscAAv7LMAMtmZQBmZmYAZeSwAK+gwAC/n7AAr6DAAL+AfwCAQIAAfwrKAMnMvAC7y8oAycy8AL",
"teXQBeXnQAc866ALnAxADDv7oAucDEAMN0cwB0UHYAdTDIAMdAvAC7P8gAx0C8ALt4dwB4RIYAhW+wAK88vgC9O7AArzy+AL1eXQBeYHAAb9a4",
"ALdQqgCpT7gAt1CqAKlUUwBUVoAAf57IAMclwgDBJsgAxyXCAMFgXwBgYm4AbRWyALE1vAC7NrIAsTW8ALsVVVVVIQAhAGGhIQAhAGGhYaEAIQ",
"AhAIBAAAAAYaEAIQAhYcAEQIBAgGGAQIBAgGGhQIBAgGGhQIBAgGGAQIBAgFVRVVUMDAwMoaGf2MzMzAAIQkFCws0MDMAAy8zODAwMDKGhn9jM",
"zMAAVaeopwoMDAwMoaGf2MzMzAyn7u3uxvDPDAzMzIeHY6usqwwMDAygXwe7zMzMANnY19iG5AwMwAA3OOMMDAwMiKerRMAADAyIoF8MDMzMB7",
"ttvLu8zAAMDDbkNzhVUVVVDAwMDL27u1DMzMwAe+fo57XNDAzAAMvMzgwMDAy9u7tQzMzAAB+Af4B5DAwMDL27u1DMzMwMgqeopwzuywwMzMyJ",
"h2WpqqkMDAwMvGxsh8zMzABPUE9Q9DgMDMAAcnE3DAwMDIirqUTAAAwMirxsDAzMzGyH2IaFhswADAxpOHJxVVVVVQwMDAxHRUdfzMzMDA+ioa",
"KkKt8MDMzMtlrGoJ+gzAwMDEBHRUdfzMzMDLLCwcI9T78MDMzMlIQHoJ+gzAwMDJ9HRUdfzMzMDHDQz9AJbksMDMzMSbjltrW2zAwMDF/5Vyjx",
"zMzMDJ3Ozc4TDn8MDMzMvITNoJ+gzAwMDJ+IqynEzMzMDLWwr7Bv+VcMDMzMKPGv1NPUzAwMDAcOf7yERVUVVQAAAATISMwI+/z9wAAABPzAAM",
"wA+/79CABAAMAAAAT+wADEDPv+/wgAgADADAwI/gX7gADMCP7/xAwIAP7/gADADP4FDAiAAPvMCAAA/v/19/9f8/PzMyYlJhElJl6qqaqpMzPz",
"M6qpqqmqqaqsq8O9AL4boQCiHL0AvhuhAKK7vAC7GrsAvNipAKrkhACD46kAquSEAIP19gD1hTcAOMAzADOYqqmqqamqAKmrrACrA28AcMhfAG",
"DHbwBwyF8AYC8wAC8vtwC4Kb0AvqoUABOpvQC+qhQAEyYlACYRJQAmWYsAjHgrACx3iwCMeCsALBUWABUVIAAfNNEA0qqYAJep0QDSqpgAl8/Q",
"AM+X0ADPHdEA0kLdAN5B0QDSQt0A3kVGAEWXRQBG8zMzM8wUE4OEFBODhPPz8zP29faGODeXqqmpqvX3/1/z8/MzS0xLJkxLu6qpqqkzM/Mzqq",
"mqqaqpqqqpdYUAhja7ALw1hQCGNrsAvIWGAIU1hQCGUqsArDj2APU3qwCsOPYA9RMUABP1cgBxwDMAM9Kqqaqpq6wAq6mqAKnUFgAVClwAWwkW",
"ABUKXABb0dIA0dE8ADtUgwCEqiUAJqmDAISqJQAmS0wASyZMAEuBTABLrA8AEKtMAEusDwAQ+PcA+PiMAItlXQBerNAAz6tdAF6s0ADPX2AAX8",
"9eAF2TcgBx5+4A7ehyAHHn7gDtJiUAJsgmACXzMzMzaCUm9fYlJvX28/PzMxQTFPZxcs+qqaus/////3h3AHhEiACHs7oAuS/CAMEwugC5L8IA",
"wXp5AHpIegB56rwAuyzIAMcrvAC7LMgAx2xrAGxcbgBtf7wAuz6yALE9vAC7PrIAsWZlAGZMjACL6MQAwzi6ALk3xADDOLoAuXRzAHRGigCJVL",
"gAt3TCAMFzuAC3dMIAwWJhAGJgcABvtcgAx2q8ALtpyADHarwAu3h3AHhEiACHQrwAu4C6ALl/vAC7gLoAuVxbAFxedABzs74AvWq+AL1pvgC9",
"ar4AvX59AH5AhACD08IAwQ3EAMMOwgDBDcQAw3Z1AHZOdgB1JawAqw+uAK0QrACrD64ArVpZAFpUhACDzbIAsQ+0ALNVVRRVYYBAgECAYYAAQI",
"BAYYCAQIBAYaGAQIBAYYAhgGGAYYBhgGGAYYBhgGGAQIBAgGGAQIBAgGGhQIBVVVVVzMzMDPj3+PfjiKcMDMzMq0TLq6yrDAwMDKBfB7vMzMwA",
"9Z+gnxrkDAzMzDc4cKyrrAwMDAyIp6tEwAAMDIi8vAwMzMy+UVvh4uHMAAwMpdBOTczMzAxLYF9g47y8DAzMzL5RfOjn6MwADAy40E5NzMzAAH",
"GVlpU4AADMzJJaWVrMDAwM65dMIyTMzMwMchIREjfM1FVVVVXMzMwMEhESETeIqwwMzMypRMupqqkMDAwMvGxsh8zMzAAZvb69MzgMDMzMcnHj",
"rKusDAwMDIirqUTAAAwMioaGDAzMzIig4SwrLMwADAyCXpeYzMzMDJi9vr03hoYMDMzMiKCPlpWWzAAMDDlel5jMzMAA5NHS0W8AAMzMduLh4s",
"wMDAyo0ZdMS8zMzAzhJSYlcszMVVVVVczMzAzlpqWmjYirDAzMzCnEy7a1tswMDAxf+Vco8czMzAyJsrGyCw5/DAzMzLyE2YyLjMwMDAx/iKsp",
"xMzMzAy1mJeYV01NDAzMzE2BapCPkMgMDAxyf76CzMzMDLCsq6wdTU0MDMzMTYFImpmayAwMDIp/voLMzMwMmLKxsgs/PwwMzMw/P2zEw8TMDA",
"wML+CvuGjMzMwMxqyrrMHMM1VVVVUAAMQM/v8IAIAAwAwMCP4F+8AAzAgE/P8AAIAAxAwIAPz/wADAAAT8AATISPvMCAAA/P+AAMAA/AAEyEj7",
"zAgAAPz/gADAAPwAAMAA/cwIAAj+/0AAxAz+/u39VV0zM/PAqqmpqqqpqqxp0QDSywUABszRANLLBQAGqQr8C/8P/w8P/RQTrPf4qxQAE6z3AP",
"gSEQAS9nEAcvMzMzPPqqmpqqqpqaqqqQCqrKsArGnRANLk9wD449EA0uT3APgREgAR5REAEkQUABM3hACDOBQAEzeEAIPz8/Mz9fb1hTc4mKqp",
"qqkzM/Pzqqmqqamqqausq7MzMzPHyMfIx8jHyPPz8zNycXLGKSocqqmqqTMz8zOqqaqpqqmqrKuUIAAfmLIAsZcgAB+YsgCx8/PzM5ybnBacm4",
"epqqqpMzPz86mqqqmpqqmrrKv9/WVtMzPzwKqpq6yqqaqqBHIAccvBAMLMcgBxy8EAwnt8AHtFewB8AyUAJqoRABKpJQAmqhEAEiUmACUU5ADj",
"8zMzM12qqausqqmrrKqpAKqqqQCqBHIAcSvbANwscgBxK9sA3EVGAEWVRQBGiSUAJnL2APVxJQAmcvYA9fPz8zMTFBP1cnHSqqmqqTMz8/Oqqa",
"qpq6yrqaqp+wwLDAsMCwxp8/PzMxUWFQoPEDOqqaqpMzPzM6qpqqmqqaqqqQyMAIvH+wD8yIwAi8f7APw0A/UG/w8PD/fxq6yqqTMz8/OrrKqp",
"q6yrqaqp//9f/RCyALEPtACzamkAakqQAI/8wgDBM8oAyTTCAMEzygDJamkAamBqAGkFrACrQ7YAtUSsAKtDtgC1bGsAbEqQAI+hsgCxP7wAu0",
"CyALE/vAC7enkAekKGAIXbwgDBJ8oAySjCAMEnygDJbm0AblxuAG0RrACrMbIAsTKsAKsxsgCxZmUAZkyMAIuvsgCxL7oAuTCyALEvugC5dHMA",
"dEaKAInzMzMzbrSztLO0s7Sz8/PzM2hnaEyOjTvKycrJMzPz88rJyslqaWpgammlxADD5MoAyePEAMPkygDJbm0AblxuAG2utACz4LoAud+0AL",
"PgugC5dHMAdEaKAIlVVVVVQIBhoUCAQIBhgECAQIBhoUCAQIBhgECAQIBhgECAQIBhoUCAQIBhgGEhISEAgAAAAABhgEAhACFhwEAhBAAhAIBR",
"VVVVDAzMzNNoh6usq8zMzAySWlla65dMDAzMzCMkchIREswMDAw3zNTTaMzMAACHq6yrAADMzJJaWVrMDAwM65dMIyTMzMwMchIREjfM1AwMzM",
"zTaIerrKsMDAwM8vL08szMzACrcXJxqxAMDMzMgYVdqaqpDAwMDPLy9PLMzMwMy0A/QMIg8AwMzMyIh0Ssq6xRVVVVDAzMzMtmh6mqqczMzAx2",
"4uHiqNGXDAzMzExL4SUmJcwMDAxyzMzLZszMAACHqaqpAADMzHbi4eLMDAwMqNGXTEvMzMwM4SUmJXLMzAwMzMzLZoepqqkMDAwMGhocGszMzA",
"A/FhUWPyUMDMzM9/W+qaqpDAwMDBoaHBrMzMwMy+fo57Ui7gwMzMyIh0Ssq6xVVVVVDAzMzLTmR6alpswMDAyPPz8/P8zMzAxsxMPEL+CvDAzM",
"zLhoxqyrrMwMDAzBzDO05szMzAxHpqWmjz8/DAzMzD8/bMTDxMwMDAwv4K+4aMzMzAzGrKuswcwzDAzMzLTmR6alpswMDAyPNTU1NczMzAwXmJ",
"eYWEp/DAzMzK6MhqalpswMDAwvNTU1NczMzAwyysnKI90RDAzMzMh4e6yrrFVVVRUMAIAABMAAAAD+wADMCP3+/wAIQADEDAwA/v4EgADAAP4A",
"AMAA/cwIAAj+/0AAxAz+/gwAgAAEwAAAAP7AAMwI+/z/AAgAAMAAAAD8wADMCP3+/wHAAAAAqQHAAAAAqQXzMzMz2cC/wL/Av8C/8/MAAIB/gE",
"CAfwXhISEhBQCAAAAAAAXMDAwMf39///8MzAAA////BcAABAz+e8SEAAB+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAn1u+QAAAgD8="
].join("");
/* seat.glb */
var __SEAT_B64=[
"Z2xURgIAAADsXAAAjCAAAEpTT057ImFzc2V0Ijp7InZlcnNpb24iOiIyLjAiLCJnZW5lcmF0b3IiOiJnbHRmcGFjayAxLjMifSwiZXh0ZW5zaW",
"9uc1VzZWQiOlsiS0hSX21lc2hfcXVhbnRpemF0aW9uIiwiRVhUX21lc2hvcHRfY29tcHJlc3Npb24iXSwiZXh0ZW5zaW9uc1JlcXVpcmVkIjpb",
"IktIUl9tZXNoX3F1YW50aXphdGlvbiIsIkVYVF9tZXNob3B0X2NvbXByZXNzaW9uIl0sImJ1ZmZlcnMiOlt7ImJ5dGVMZW5ndGgiOjE1NDI4fS",
"x7ImJ5dGVMZW5ndGgiOjQyMTkyLCJleHRlbnNpb25zIjp7IkVYVF9tZXNob3B0X2NvbXByZXNzaW9uIjp7ImZhbGxiYWNrIjp0cnVlfX19XSwi",
"YnVmZmVyVmlld3MiOlt7ImJ1ZmZlciI6MSwiYnl0ZU9mZnNldCI6MCwiYnl0ZUxlbmd0aCI6MjI1NjAsImJ5dGVTdHJpZGUiOjgsInRhcmdldC",
"I6MzQ5NjIsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hvcHRfY29tcHJlc3Npb24iOnsiYnVmZmVyIjowLCJieXRlT2Zmc2V0IjowLCJieXRlTGVu",
"Z3RoIjoxMTE1NiwiYnl0ZVN0cmlkZSI6OCwibW9kZSI6IkFUVFJJQlVURVMiLCJjb3VudCI6MjgyMH19fSx7ImJ1ZmZlciI6MSwiYnl0ZU9mZn",
"NldCI6MjI1NjAsImJ5dGVMZW5ndGgiOjExMjgwLCJieXRlU3RyaWRlIjo0LCJ0YXJnZXQiOjM0OTYyLCJleHRlbnNpb25zIjp7IkVYVF9tZXNo",
"b3B0X2NvbXByZXNzaW9uIjp7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6MTExNTYsImJ5dGVMZW5ndGgiOjI4NTEsImJ5dGVTdHJpZGUiOjQsIm",
"1vZGUiOiJBVFRSSUJVVEVTIiwiZmlsdGVyIjoiT0NUQUhFRFJBTCIsImNvdW50IjoyODIwfX19LHsiYnVmZmVyIjoxLCJieXRlT2Zmc2V0Ijoz",
"Mzg0MCwiYnl0ZUxlbmd0aCI6ODM1MiwidGFyZ2V0IjozNDk2MywiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaG9wdF9jb21wcmVzc2lvbiI6eyJidW",
"ZmZXIiOjAsImJ5dGVPZmZzZXQiOjE0MDA4LCJieXRlTGVuZ3RoIjoxNDE4LCJieXRlU3RyaWRlIjoyLCJtb2RlIjoiVFJJQU5HTEVTIiwiY291",
"bnQiOjQxNzZ9fX1dLCJhY2Nlc3NvcnMiOlt7ImJ1ZmZlclZpZXciOjAsImJ5dGVPZmZzZXQiOjAsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW",
"50IjozODQsInR5cGUiOiJWRUMzIiwibWluIjpbNTc3MSw3NTA5LDM3Ml0sIm1heCI6Wzc2MzMsODg3NCwxMTI5NF19LHsiYnVmZmVyVmlldyI6",
"MSwiYnl0ZU9mZnNldCI6MCwiY29tcG9uZW50VHlwZSI6NTEyMCwiY291bnQiOjM4NCwidHlwZSI6IlZFQzMiLCJub3JtYWxpemVkIjp0cnVlfS",
"x7ImJ1ZmZlclZpZXciOjIsImJ5dGVPZmZzZXQiOjAsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50Ijo1NjQsInR5cGUiOiJTQ0FMQVIifSx7",
"ImJ1ZmZlclZpZXciOjAsImJ5dGVPZmZzZXQiOjMwNzIsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozODQsInR5cGUiOiJWRUMzIiwibW",
"luIjpbNTc3MSw3NTA5LDM3Ml0sIm1heCI6Wzc2MzMsODg3NCwxMTI5NF19LHsiYnVmZmVyVmlldyI6MSwiYnl0ZU9mZnNldCI6MTUzNiwiY29t",
"cG9uZW50VHlwZSI6NTEyMCwiY291bnQiOjM4NCwidHlwZSI6IlZFQzMiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjIsImJ5dG",
"VPZmZzZXQiOjExMjgsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50Ijo1NjQsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjAsImJ5",
"dGVPZmZzZXQiOjYxNDQsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJtaW4iOls2MTQ0LDQ5NjUsNTA4OV",
"0sIm1heCI6WzcyNjEsMTE0MTgsNjU3OF19LHsiYnVmZmVyVmlldyI6MSwiYnl0ZU9mZnNldCI6MzA3MiwiY29tcG9uZW50VHlwZSI6NTEyMCwi",
"Y291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6MiwiYnl0ZU9mZnNldCI6MjI1NiwiY29tcG",
"9uZW50VHlwZSI6NTEyMywiY291bnQiOjM2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjowLCJieXRlT2Zmc2V0Ijo2MzM2LCJjb21w",
"b25lbnRUeXBlIjo1MTIzLCJjb3VudCI6Mzg0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6WzI0OCwwLDQwOTZdLCJtYXgiOlsxMzE1NiwxNjM4Myw3NT",
"cxXX0seyJidWZmZXJWaWV3IjoxLCJieXRlT2Zmc2V0IjozMTY4LCJjb21wb25lbnRUeXBlIjo1MTIwLCJjb3VudCI6Mzg0LCJ0eXBlIjoiVkVD",
"MyIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6MiwiYnl0ZU9mZnNldCI6MjMyOCwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bn",
"QiOjU2NCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MCwiYnl0ZU9mZnNldCI6OTQwOCwiY29tcG9uZW50VHlwZSI6NTEyMywiY291",
"bnQiOjM4NCwidHlwZSI6IlZFQzMiLCJtaW4iOlsyNDgsNjQ1NCwwXSwibWF4IjpbMTMxNTYsOTkyOSwxMTY2N119LHsiYnVmZmVyVmlldyI6MS",
"wiYnl0ZU9mZnNldCI6NDcwNCwiY29tcG9uZW50VHlwZSI6NTEyMCwiY291bnQiOjM4NCwidHlwZSI6IlZFQzMiLCJub3JtYWxpemVkIjp0cnVl",
"fSx7ImJ1ZmZlclZpZXciOjIsImJ5dGVPZmZzZXQiOjM0NTYsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50Ijo1NjQsInR5cGUiOiJTQ0FMQV",
"IifSx7ImJ1ZmZlclZpZXciOjAsImJ5dGVPZmZzZXQiOjEyNDgwLCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6Mzg0LCJ0eXBlIjoiVkVD",
"MyIsIm1pbiI6WzM0NzUsNzU3MSw4NjldLCJtYXgiOls5OTI5LDg4MTIsMTA3OThdfSx7ImJ1ZmZlclZpZXciOjEsImJ5dGVPZmZzZXQiOjYyND",
"AsImNvbXBvbmVudFR5cGUiOjUxMjAsImNvdW50IjozODQsInR5cGUiOiJWRUMzIiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijoy",
"LCJieXRlT2Zmc2V0Ijo0NTg0LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6NTY0LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ij",
"owLCJieXRlT2Zmc2V0IjoxNTU1MiwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM4NCwidHlwZSI6IlZFQzMiLCJtaW4iOlsyMzU4LDUy",
"MTMsNDQ2OF0sIm1heCI6WzExMDQ2LDExMTcwLDcxOTldfSx7ImJ1ZmZlclZpZXciOjEsImJ5dGVPZmZzZXQiOjc3NzYsImNvbXBvbmVudFR5cG",
"UiOjUxMjAsImNvdW50IjozODQsInR5cGUiOiJWRUMzIiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3IjoyLCJieXRlT2Zmc2V0Ijo1",
"NzEyLCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6NTY0LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjowLCJieXRlT2Zmc2V0Ij",
"oxODYyNCwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjg0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6WzU3ODMsMjczMSw0ODkwXSwibWF4Ijpb",
"NzYyMiwxMzY1Myw2Nzc3XX0seyJidWZmZXJWaWV3IjoxLCJieXRlT2Zmc2V0Ijo5MzEyLCJjb21wb25lbnRUeXBlIjo1MTIwLCJjb3VudCI6OD",
"QsInR5cGUiOiJWRUMzIiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3IjoyLCJieXRlT2Zmc2V0Ijo2ODQwLCJjb21wb25lbnRUeXBl",
"Ijo1MTIzLCJjb3VudCI6MTU2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjowLCJieXRlT2Zmc2V0IjoxOTI5NiwiY29tcG9uZW50VH",
"lwZSI6NTEyMywiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyIsIm1pbiI6WzU0NjEsNzUwOSw1Njg0XSwibWF4IjpbNzk0Myw4ODc0LDU5ODJdfSx7",
"ImJ1ZmZlclZpZXciOjEsImJ5dGVPZmZzZXQiOjk2NDgsImNvbXBvbmVudFR5cGUiOjUxMjAsImNvdW50IjoyNCwidHlwZSI6IlZFQzMiLCJub3",
"JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjIsImJ5dGVPZmZzZXQiOjcxNTIsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwi",
"dHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MCwiYnl0ZU9mZnNldCI6MTk0ODgsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozOD",
"QsInR5cGUiOiJWRUMzIiwibWluIjpbMCwxMjQxLDUyMTNdLCJtYXgiOlsxMzQwNCwxNTE0Miw2NDU0XX0seyJidWZmZXJWaWV3IjoxLCJieXRl",
"T2Zmc2V0Ijo5NzQ0LCJjb21wb25lbnRUeXBlIjo1MTIwLCJjb3VudCI6Mzg0LCJ0eXBlIjoiVkVDMyIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYn",
"VmZmVyVmlldyI6MiwiYnl0ZU9mZnNldCI6NzIyNCwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjU2NCwidHlwZSI6IlNDQUxBUiJ9XSwi",
"bWF0ZXJpYWxzIjpbeyJuYW1lIjoiU2VhdEFybVdvb2QiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjE1Nj",
"E3OTk5NCwwLjA2NTY1OTk5OTgsMC4wMjU5MDAwMDA3LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjU1MDAwMDAx",
"Mn0sImRvdWJsZVNpZGVkIjp0cnVlfSx7Im5hbWUiOiJTZWF0SXJvbiIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3Rvci",
"I6WzAuMDIwMjc5OTk5OCwwLjAyMDI3OTk5OTgsMC4wMjU5MDAwMDA3LDFdLCJtZXRhbGxpY0ZhY3RvciI6MC42MDAwMDAwMjQsInJvdWdobmVz",
"c0ZhY3RvciI6MC40NDk5OTk5ODh9LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJuYW1lIjoiU2VhdEZhYnJpYyIsInBick1ldGFsbGljUm91Z2huZX",
"NzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMjc5MjYwMDEsMC4wMTMyMjk5OTk3LDAuMDI4OTkwMDAwNSwxXSwibWV0YWxsaWNGYWN0b3IiOjAs",
"InJvdWdobmVzc0ZhY3RvciI6MC45NzAwMDAwMjl9LCJkb3VibGVTaWRlZCI6dHJ1ZX0seyJuYW1lIjoiU2VhdFBsYXRlIiwicGJyTWV0YWxsaW",
"NSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC44MTI2Mjk5OTgsMC43MTc2MjAwMTUsMC41NDY3NTAwMDksMV0sIm1ldGFsbGljRmFj",
"dG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuNX0sImRvdWJsZVNpZGVkIjp0cnVlfSx7Im5hbWUiOiJTZWF0U2hlbGwiLCJwYnJNZXRhbGxpY1",
"JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjExMjIwOTk5OCwwLjAwNjMxMDAwMDA4LDAuMDExMjM5OTk5OSwxXSwibWV0YWxsaWNG",
"YWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC42OTk5OTk5ODh9LCJkb3VibGVTaWRlZCI6dHJ1ZX1dLCJtZXNoZXMiOlt7InByaW1pdGl2ZX",
"MiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjAsIk5PUk1BTCI6MX0sImluZGljZXMiOjIsIm1hdGVyaWFsIjowfV19LHsicHJpbWl0aXZl",
"cyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MywiTk9STUFMIjo0fSwiaW5kaWNlcyI6NSwibWF0ZXJpYWwiOjB9XX0seyJwcmltaXRpdm",
"VzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo2LCJOT1JNQUwiOjd9LCJpbmRpY2VzIjo4LCJtYXRlcmlhbCI6MX1dfSx7InByaW1pdGl2",
"ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjksIk5PUk1BTCI6MTB9LCJpbmRpY2VzIjoxMSwibWF0ZXJpYWwiOjJ9XX0seyJwcmltaX",
"RpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxMiwiTk9STUFMIjoxM30sImluZGljZXMiOjE0LCJtYXRlcmlhbCI6Mn1dfSx7InBy",
"aW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjE1LCJOT1JNQUwiOjE2fSwiaW5kaWNlcyI6MTcsIm1hdGVyaWFsIjoxfV19LH",
"sicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTgsIk5PUk1BTCI6MTl9LCJpbmRpY2VzIjoyMCwibWF0ZXJpYWwiOjJ9",
"XX0seyJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoyMSwiTk9STUFMIjoyMn0sImluZGljZXMiOjIzLCJtYXRlcmlhbC",
"I6MX1dfSx7InByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjI0LCJOT1JNQUwiOjI1fSwiaW5kaWNlcyI6MjYsIm1hdGVy",
"aWFsIjozfV19LHsicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjcsIk5PUk1BTCI6Mjh9LCJpbmRpY2VzIjoyOSwibW",
"F0ZXJpYWwiOjR9XX1dLCJub2RlcyI6W3sibWVzaCI6MCwidHJhbnNsYXRpb24iOlstMC4yNzAwMDAwMTEsLTAuMzMwMDAwMDEzLC0wLjIzNDk5",
"OTk5OV0sInNjYWxlIjpbNC4wMjg1NjY0ZS0wNSw0LjAyODU2NjRlLTA1LDQuMDI4NTY2NGUtMDVdfSx7Im1lc2giOjEsInRyYW5zbGF0aW9uIj",
"pbLTAuMjcwMDAwMDExLC0wLjMzMDAwMDAxMywtMC4yMzQ5OTk5OTldLCJzY2FsZSI6WzQuMDI4NTY2NGUtMDUsNC4wMjg1NjY0ZS0wNSw0LjAy",
"ODU2NjRlLTA1XX0seyJtZXNoIjoyLCJ0cmFuc2xhdGlvbiI6Wy0wLjI3MDAwMDAxMSwtMC4zMzAwMDAwMTMsLTAuMjM0OTk5OTk5XSwic2NhbG",
"UiOls0LjAyODU2NjRlLTA1LDQuMDI4NTY2NGUtMDUsNC4wMjg1NjY0ZS0wNV19LHsibWVzaCI6MiwidHJhbnNsYXRpb24iOlstMC4yNzAwMDAw",
"MTEsLTAuMzMwMDAwMDEzLC0wLjIzNDk5OTk5OV0sInNjYWxlIjpbNC4wMjg1NjY0ZS0wNSw0LjAyODU2NjRlLTA1LDQuMDI4NTY2NGUtMDVdfS",
"x7Im1lc2giOjMsInRyYW5zbGF0aW9uIjpbLTAuMjcwMDAwMDExLC0wLjMzMDAwMDAxMywtMC4yMzQ5OTk5OTldLCJzY2FsZSI6WzQuMDI4NTY2",
"NGUtMDUsNC4wMjg1NjY0ZS0wNSw0LjAyODU2NjRlLTA1XX0seyJtZXNoIjo0LCJ0cmFuc2xhdGlvbiI6Wy0wLjI3MDAwMDAxMSwtMC4zMzAwMD",
"AwMTMsLTAuMjM0OTk5OTk5XSwic2NhbGUiOls0LjAyODU2NjRlLTA1LDQuMDI4NTY2NGUtMDUsNC4wMjg1NjY0ZS0wNV19LHsibWVzaCI6NSwi",
"dHJhbnNsYXRpb24iOlstMC4yNzAwMDAwMTEsLTAuMzMwMDAwMDEzLC0wLjIzNDk5OTk5OV0sInNjYWxlIjpbNC4wMjg1NjY0ZS0wNSw0LjAyOD",
"U2NjRlLTA1LDQuMDI4NTY2NGUtMDVdfSx7Im1lc2giOjYsInRyYW5zbGF0aW9uIjpbLTAuMjcwMDAwMDExLC0wLjMzMDAwMDAxMywtMC4yMzQ5",
"OTk5OTldLCJzY2FsZSI6WzQuMDI4NTY2NGUtMDUsNC4wMjg1NjY0ZS0wNSw0LjAyODU2NjRlLTA1XX0seyJtZXNoIjo3LCJ0cmFuc2xhdGlvbi",
"I6Wy0wLjI3MDAwMDAxMSwtMC4zMzAwMDAwMTMsLTAuMjM0OTk5OTk5XSwic2NhbGUiOls0LjAyODU2NjRlLTA1LDQuMDI4NTY2NGUtMDUsNC4w",
"Mjg1NjY0ZS0wNV19LHsibWVzaCI6OCwidHJhbnNsYXRpb24iOlstMC4yNzAwMDAwMTEsLTAuMzMwMDAwMDEzLC0wLjIzNDk5OTk5OV0sInNjYW",
"xlIjpbNC4wMjg1NjY0ZS0wNSw0LjAyODU2NjRlLTA1LDQuMDI4NTY2NGUtMDVdfSx7Im1lc2giOjksInRyYW5zbGF0aW9uIjpbLTAuMjcwMDAw",
"MDExLC0wLjMzMDAwMDAxMywtMC4yMzQ5OTk5OTldLCJzY2FsZSI6WzQuMDI4NTY2NGUtMDUsNC4wMjg1NjY0ZS0wNSw0LjAyODU2NjRlLTA1XX",
"0seyJuYW1lIjoiQXJtUGFkIiwidHJhbnNsYXRpb24iOlstMC4yODk5OTk5OTIsMC42NjUwMDAwMjEsMC4wMjk5OTk5OTkzXSwiY2hpbGRyZW4i",
"OlswXX0seyJuYW1lIjoiQXJtUGFkLjAwMSIsInRyYW5zbGF0aW9uIjpbMC4yODk5OTk5OTIsMC42NjUwMDAwMjEsMC4wMjk5OTk5OTkzXSwiY2",
"hpbGRyZW4iOlsxXX0seyJuYW1lIjoiQXJtUG9zdCIsInRyYW5zbGF0aW9uIjpbLTAuMjg5OTk5OTkyLDAuNTE5OTk5OTgxLDAuMTcwMDAwMDAy",
"XSwiY2hpbGRyZW4iOlsyXX0seyJuYW1lIjoiQXJtUG9zdC4wMDEiLCJ0cmFuc2xhdGlvbiI6WzAuMjg5OTk5OTkyLDAuNTE5OTk5OTgxLDAuMT",
"cwMDAwMDAyXSwiY2hpbGRyZW4iOlszXX0seyJuYW1lIjoiQmFjayIsInRyYW5zbGF0aW9uIjpbMCwwLjgzOTk5OTk3NCwwLjI2NDk5OTk4Nl0s",
"InJvdGF0aW9uIjpbMC4wNzQ5Mjk5OTczLDAsMCwwLjk5NzE4OTk5OV0sImNoaWxkcmVuIjpbNF19LHsibmFtZSI6IkN1c2hpb24iLCJ0cmFuc2",
"xhdGlvbiI6WzAsMC40NTUwMDAwMTMsLTAuMDI5OTk5OTk5M10sInJvdGF0aW9uIjpbLTAuMDM0OTkwMDAxNSwwLDAsMC45OTkzOTAwMDZdLCJj",
"aGlsZHJlbiI6WzVdfSx7Im5hbWUiOiJGb290IiwidHJhbnNsYXRpb24iOlswLDAuMDI1MDAwMDAwNCwwLjEwMDAwMDAwMV0sImNoaWxkcmVuIj",
"pbNl19LHsibmFtZSI6IkhlYWRyZXN0IiwidHJhbnNsYXRpb24iOlswLDEuMTAwMDAwMDIsMC4zMjQ5OTk5ODhdLCJyb3RhdGlvbiI6WzAuMDc0",
"OTI5OTk3MywwLDAsMC45OTcxODk5OTldLCJjaGlsZHJlbiI6WzddfSx7Im5hbWUiOiJQZWRlc3RhbCIsInRyYW5zbGF0aW9uIjpbMCwwLjIxOT",
"k5OTk5OSwwLjE3MDAwMDAwMl0sImNoaWxkcmVuIjpbOF19LHsibmFtZSI6IlBsYXRlIiwidHJhbnNsYXRpb24iOlswLDEuMDQ5OTk5OTUsMC40",
"MDUwMDAwMDFdLCJyb3RhdGlvbiI6WzAuMDc0OTI5OTk3MywwLDAsMC45OTcxODk5OTldLCJjaGlsZHJlbiI6WzldfSx7Im5hbWUiOiJTaGVsbC",
"IsInRyYW5zbGF0aW9uIjpbMCwwLjc5MDAwMDAyMSwwLjM0NDk5OTk5OV0sInJvdGF0aW9uIjpbMC4wNzQ5Mjk5OTczLDAsMCwwLjk5NzE4OTk5",
"OV0sImNoaWxkcmVuIjpbMTBdfV0sInNjZW5lcyI6W3sibmFtZSI6IlNjZW5lIiwibm9kZXMiOlsxMSwxMiwxMywxNCwxNSwxNiwxNywxOCwxOS",
"wyMCwyMV19XSwic2NlbmUiOjB9RDwAAEJJTgCg//3+VwAACRUgAAkACh8WCh9ujuU5ko6NAG0W5uUA5tsACRUgAAkACh8WCh9ujuU5ko6NAG0W",
"5uUA5tsfFgofbo7lOZLz/PzDjo1tFubbCRUgCeblCgAJFSAACQAKHxYKH26O5TmSjo0AbRbm5QDm1yIXCSJvjeY6kY2OAHAX5dwAChjwoA/5Cv",
"8KCSHl5hghIhcJIm+N5jqRjY4AcBfl5gDl3AAKGCEACgAJIhcJIm+N5jqRjY4AcBfl5gDl3CIXCSJvjeY6kY2OAHAX5dwACvMPzAwYIQrl5g0f",
"bgzMDAyRRB9ukcwMDMxEH26RRB9VVVVVBISSWEkgAhISSWEkgAklhJIISEAhISSWEkgA4QihgBLIA0glISGGhgBJLISGGgMYASS4A2hgBLIDEg",
"nEBAcAxAQABMQEAMQEBH3//1c/P8/Mko6Nbxjm2wkXIgkKIRgKIXCO5eblACwiFwkib43mOpGNjgBwF+XcAAoYITD/8/wK5eZvko6Nbxjm2wkX",
"IgAJAAohGAohcI7l5uUAcJGNjgBwF+XcAAoYIQAKAAkiFwkib43m5eYAb5KOjQBvGObbAAkXIgAJAAohGAohcI7l5uUAcJGNjgBwF+XcAAoYIQ",
"AKAAkiFwkib43m5eYAb5KOjQBvGObbAAkXIgAJAAohGAohcI7l5uUAcJGNjgBwF+XcAAoYIQAKAAkiF//8zAwJIm+N5uXmb5JvDDMzMyIiISIh",
"IiHMDAwzZpFwISEiVVVVVQAhxIQEklJjhgSGAEshAyCcAhwHBEhJJSYwBLISCAMYaGTAByHEhJIEUmMASwgDISGGhkwCHEgHBEklJjAIBLISGA",
"NoZMAIBwghISHABAQSBvffd1cAIhcJIm+L5DqRi4wAcBfjz8w//NoKGCEK4+Q6kYuMcBfj2gAKGCEACgAJIhcJIm+L5OPkANUACRUgAAkACh8W",
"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",
"BPRsDMIYBPCkaQAEhIAkABISGGAAxJAAABJAIYYASQCGAABshIYUiAkAABhgJAASEgDAFJJAIYAAGAAAAEkAhhszMzxEhHSEdIR0wAAAAAAAAA",
"AFVV9d8MDMwM7mPqjO4MzAwMY+qM7mPzMzPze5mamZqZmpmamTMzzAyamZqZfWPwDAwMDIyL72TMDAzM54vvZOeLDAzzM+9kfpqZmpkz8zMzmp",
"mamZqZmpma88DM85mamel7mZqZmszAz8yZmuiMoTPWoaLVNKLVcL2C8LO9vgBvNIGCAIHbAKEz1gChAKLVNKLVcL2C8LO9vgBvNIGCAIHb1TSi",
"1XC9gvCzvb4AbzSB2wD8w/PzoTPWoYGCoqEz1qEAotU0otVwvYLws72+AG80VVWlqgQAxAQEAMQEAATzMzPzMCssKywrLCssKzMzwAAsKywrLg",
"QIAABIAABIAADzMy0sKywrM/MzMywrLCssKywrLPPAzPMrLCsDMCssKyzMgMzMKywvBQYFZQZTIjAhBAEgGAUGBQZQZTIjAhBAEgGFBlMiMCEE",
"AYBQYFABJgUGBQZQZTIjAhBAVVX9/zMzzAwdHh0eymPwDDMzM4weHR4dHh3MDAzMyWTvi8pjDAwzM/CMHh0eHTPMDAweHclk74vMDAwzymPwjB",
"4dMzPMDB4dHh3JZO8MzAwMi8pj8IzA8zPAyegdHh0eyskdAB4AHQAerLO9vgBxNH/bAKMz2ACjAKTXNKTXcr2Af4AANdgzo9hxvn/xtL69AHIz",
"gNwApDTXAKQAAIB/hLO9vgBxNH/bAKMz2ACjAKTXNKTXcr2Af4AAg7S+vQByM4DcAKQ01wCkAKPYM6PYcb5VVaWaISHABAYEEhISwAgIwAUGBA",
"QSEhLACAgFwAQEEgYSEsAIBQjABAQGwOEhwAUEBuEh4CEFFYBQYFBlBlECEg9gViAUEAAgECcGBQYAIfIpAAIBgFBgUGU9JjQEBgUqJwYFBgVg",
"ViBVVfX/DAwzM+6OPj0+PTPMDAw+Palk74sMDAzMjPBj6IwMDMwM8GPojPAM8zMzY6o+PT49Pj3zMzPMPj0+PT49PqpjDAwMDO6Oje0MzAwMZO",
"eN7WTMDMDMqT0+qqk9wMz//6noPenYM6PYb76B77S+vQBwM4LaAKQ01wCkAACCge+0vr0AcDOC2gCkNNcApACj2DOj2G++gYKBAJMAoTXYAKEA",
"otc2otdyvYLws72+AHE2gYIAgdvXNqLXcr2C8LO9vgBxNoHbAKE12AChVVWlqgAEMzNHSEdIM8AIAEdISQAEAIAEAIAEAPMzM0pHSEdIR0jzMz",
"PER0hHSEdIR0wABAgACMgACAPMDMDMS0hHTEtIwIzz9UlIIQQDBARhEgMCUEAwQAIWESAwJQQDBANANEESEFBQYFBlBlECMgACASAYUGUQIyAA",
"IBgFBgUAAAAAAAAAAPdfVVWBggCBX9gzo9hxvn/xtL69P8/MP3IzgNykNNekgH+jAKQ01wCkAKPYM6PYcb5/8bS+vQByM4B/AIDcAKQ01wCkAK",
"PYM6PYcb5/8bS+vQByM4B/AIDc2DOj2HG+f/G0vs/z8w+9cjOA3KQ016SAf8wMDMzg1XC0TdUMDMwMcLRN1XAMzAwMtE3VcLTzMzPzLnt8e3x7",
"fHt8ezMzzAx8e3x7LrRyDAwMDNfYcbPMDAzMTthxs07YDAzzM3GzLXx7fHsz8zMzfHt8e3x7fHt8qqpWWRIB9ANEEWESOAMCUEAwQAITBAMEA0",
"A0QRYRIDAhAlBAMEA0A0QRYRIDAhAlQDRBFhEgMCUEAwQAIfBQADAAAKBQMwAwAACgUAAwAMwMAAoFA/MzM/M6LzAvMC8wLzAvMzPEDDAvMC86",
"AwwMDAgDBASQQABAACCQQAwI8zMEOTAvMC8z8zMzMC8wLzAvMC8w/39VVX+AfwCEs72+AHE0f9sAozPYAKMApNc0pNdyvYB/gACDtL69AHIzgN",
"wApDTXAKQAo9gzo9hxvn+AfwCEs72+AHE0f9sAozPYAKMApNc0pNdyvYB/gACDtL69AHIzgNwApDTXAKQAo9gzo9hxvn+AfwDMDAwzhLNx2Nna",
"MzPMDNna2drYtHIMMzMz19rZ2tna2cwMDMzXs3HY2LQMDDMzctfa2drZM8wMDNrZ17Nx2MwMDDPYtHLX2tkzM8wM2tna2dezcQzMDAzY2LRy12",
"lmVVVk4CHMKQgFYFBlBlECEg8qEAAQJwYFBgXPhk4CBgUGKQGAUGBQZQZRJjQEsyoHBgUGBWBWIBIQyAgMMykGGhkzM8QEGhkaGSQMMzMzBRka",
"GRoZGsgIDMQjBiQEDDMzBRkaGRozyAgMGRojBsQEDDMkBRkaMzPICBkaGRojDMQEDAYkBf13VVUPz8z/gYKSpDTXpKPYM6PYb76B77S+vQBwM4",
"KBAILa2DOj2G++ge+0vr0AcDOC2gCkNNcApAAAgoGT1zai13K9gvCzvb4AcTaB2wChNdgAw/PzP6GBgqKhNdihotc2otdyvYLws72+AHE2gYIA",
"gfMzM8zbDxAPEA8QW7QMDDMzcNcQDxAPM8wMDBAPXrNx2AwMDMzXcrRN1wwMzAxytE3XcgzzMzO0XRAPEA8QD/MzM8wQDxAPEA8QW7QMDAwMcN",
"fYbwzMDAyzTNhvs6paVVUAEoBAMEA0A0QRYRIDAhAlQDRBFhEgMCUEAwQAIVUGUQIyAAIBgFBgUAEmBQYFBlD0uAhhBgUD4SEhxAgMDAwSEgMD",
"EsgIDAsGDAQEzAUKBQQEzAQKBQTSEhIMYSEhxAwMDAwMAwMEBAjMDAgJBAQAAAAAAAAAAFVV//fzwMzze3x7Ti57fHt8zMDMDHt8TRDNkgwADA",
"yTlJEMDAwMzs6PlAAM//OTeZHOPpBiYc/8wM8Ek/TOO3qQzc7N3/+/wM2U8ZM9O5PzkASDDAAMM5ucm5ybnACbLQAmExEAJgAlEhQlEpKC/wWE",
"goEAkRT//wD/2gAmExEAJgAlEhQlEpKC/wWEgoEAkRT//wD/2hIUJRKSgv8FhIKBAJEU/9oAJhMRAMPz8z8m//8lJhMRJiUSFCUSkoL/BYSCgQ",
"CRFP//AP8tDxUmD5N//gaDf4AAlBX9VWpVVfPAzPMvMC8JOi8wLzDMwMgMLzAKIQQAAAAMAwQMBAQDAAAAIMMVKgkwKBawIABANCQNJmA3IxAA",
"DAAMMxQTFBPzwYAYFBMUO0JACYYGAGEJACYZhCQAmBgBgGAGEJACYeGkhhBkVVV9/8DzM8DXTdna2drY8zPzM9fZ2tna6qusq6wzMzMzq6yrrK",
"usq6wzMzMzq6yrrKusq6wzM8AAq6yrrKsADzMwrKusq6wAAADzq6qpMzMzAKqpqqmqqcD/P8+qXoSCgZEU/9wkEw8AJAAjEBQjEJKC////ALIP",
"EyQPkYH/BoOBggCSE//bPzD/8yMUECP//5OEgoGRFP/cACQTDwAkACMQFCMQkoL///8AlIOBggCSE//bACMUEAAjACQPEyQPkYH///8Ak4SCgQ",
"CRFP/cACQTDwAkAFWVVVXA8zPAIwoaGRoZJPMz8zMjGhkaGR1WVVZVMzMzM1ZVVlVWVVZVMzMzM1ZVVlVWVVZVMzPAAFZVVlVWAA8zMFVWVVZV",
"AAAA8yYKCQoJCgkKCQAAwOAAhAo7hJJAA2iGAkABISAOAGsISEkkADQAEmwSGGAA4ACEhGtVdfffzAzAzFwPEFtcD8DMzAxeTQ9VugwMDAwM9L",
"f0DAwMDAy8uwvzDAw//7jzC7nGC0i4SP/8wM//uDwMvMfQC7m6ubr/8/TzB8fz/wsM/3kAUwAADADMVFNUUwBUADEPEyQPkYH/BoOBgj/PzD+S",
"E//bIxQQI///BoOBggCSE//bACMUEAAjACQPEyQPkYH///8ANAAmFQ8AJgAlEBYlEJSC/wWEgoEAkxb//wD/2hAWJRCUgv8FhILP8/MPgZMW/9",
"omFQ8m//81ACMUEAAjACQPEyQPkYH/VWVVVcgEwMgLDAvAyMAICwoHCAwMCAQEAAAEDAMMBBJ/AwgDCv4cQAAFAwgJBBIcE2ElABAACABISCGA",
"kABISAJAASEhhgAMSANJJSQCGHSUkAQIcSEGBMhIYYAEAAAAAAAAAAD9V1VVz8w/P9slFhAl/f4mJRYQACUAJg8VJg+Tf/4Gg3+AAJQV/f4A/d",
"sAJRYQACUAJg8VJg+Tf/4Gg3+AAJQV/f4A/dsPFSYPk3/+BoN/gACUFfPzD8z92yUWECX9/tESDAzMDJKDHxKSDMwMDIMfEpKDzAwM8x8SkoPY",
"9/gzM/Mz9/j3+Pf49/j3M8wMDPj32IOUEAwMDMwPk4QgDwwMzAyThCAPkwzzMzOE1/j3+Pf49/MzM/P49/j3+Pf49/j3wMzzzCDY9/j3+Pf4VV",
"VVVUhIASEhhpIYQASEhhpIYQAYaSGEEhIAxGMAAIQAAIQAAIQAAPNkYWIzM/MzYWJhYmFiYWJhM8AEBGJhZggIAMgDCADICAMA8zMzZWJhYmFi",
"YfMzM/NiYWJhYmFiYWJhQMzzzGRhYmFiYWL/X1VVIxAUIxCSgv///wCUg4GCAJIT/9sAIxQQACMAJA8TJA+Rgf///wCThIKBAJEU/9wAJBMPAC",
"QAIxAUIxCSgv///wCUg4GCAJIT/9sAIxQQACMAJA8TJA+Rgf///wCTAIQADAwzM5EP1tXW1TPMDAzW1biDkhAzMzPM1dbV1tXWt4QMDMwMkQ+4",
"g5IMMzMzENXW1dbV1swMDMy3hJEPuIMMDDMzkhDV1tXWM8wMDNXWt4SRD8wMDMC4g5IQt/MzwPMd1tXW1bi31tVVVVVVkkADQGwBISGGAA4ACG",
"tISSQANAASEmwYYADIawAIMzNmZWZlM8QABGZlajMzM8hlZmVmZWZpAAjEAGoEMzMzZWZlZmVmyAAIxGlqAAQzM2VmZWYzyAAIZWZpxAAEwGpp",
"8zPA8wRmZWZlamlmZX9fVVUGg4GCAJIT//8A/9sPEyQPkYH/BoOBggCSE//bACMUEAAjAAD//zQQFiUQlIL/BYTz/PzDgoGTFv/aJhUPJv//JQ",
"AmFQ8AJgAlEBYlEJSC/wWEgoEAkxb//wD/2g8AEDMzzAwPEA8QLYOSDDMzMxAQDxAPEA/MDAwMMISTDxAMDMwMlIMfEJQMzAwMgx8QlIPzMzPz",
"LxAPEA8QDxAPEDMzzAwPEA8QLYOSDAwMDBAPkYTMDAzMHg+RhC4PDMDMwBAtLg8wVVVVVZAAAYYCQAEhIA0lJAMCHEhBBKEhJJSQCGHhBCEhxA",
"AGBBISEsAICAQFBADEBAQAxAQABNISEmEGISHEAAYECAAIyAAIyAMFBMDIwAYFBQAAAAAAAAAAAcAAAAAfAcAAAAAEATMAAADW1QEzAAAAZmUB",
"zAAAAB8PAcgAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACtGFUd/CkAAKBVVVVVAMDAwAwLP8DAwwM1NhomDAMDAwMLPzU2AwwMDBoFNT",
"8MDAwMCwxAGTAwMDBQNT8LMDAwwAxAGdjAwMDAQDY1P8DDAwMLMiULDAMDAwNANjUZDAwMDAY2QAwMDAwwCz8aTzAwMDA2QAwLMDDAwD8a30fA",
"wMDASZJHScDAwMCSR0k1VVVVVQDAwMA2QAzAwMMDCz8agkADAwMDNjU/CwMMDAwy3EA2DAwMDDU/CzIwMDAwhQwLPzAwMMA1NhqywMDAwDZADA",
"vAwwMDPxr4NT8DAwMDCwxAGQwMDAzcCwxADAwMMDY1GYUwMDAwPzU2QDAwwMAMMY5KwMAAAEg2wMDAwMhJR5IAAAAAAAAAAFVVVVUAAMDAy0rA",
"wMDASJFKSMAAAMA2x8DAwMBISpFIwMDAwEqRSErAAAAAxwAAAMD9wADAAP7+wMDAwNQMCz/AwMMDNTYaJgwDAwMDCz81NgMMDAwaBTU/DAwMDA",
"sMQBkwMDAwUDU/CzAwMMAMQBnYwMDAwEA2NT9VVVVVwMDAAEdJzADAAAADwMDAwMdKSHDAwMDASkj+ScDAAABHNcDAwMDHSkj+wMDAwElHzP4A",
"wADA/v3AwMDAozZADMDAwwMLPxqCQAMDAwM2NT8LAwwMDDLcQDYMDAwMNT8LMjAwMDCFDAs/MDAwwDU2GrLAwMDANkAMCwAAAAAAAAAAVVVVVc",
"DDAwMLMiULDAMDAwNANjUZDAwMDAY2QAwMDAwwCz8aTzAwMDA2QAwLMDDAwD8a30fAwMDASZJHScDAwMCSR0k1AADAwMtKwMDAwEiRSkjAAADA",
"NsfAwMDASEqRSMDAwMBKkUhKwAAAAMcAAADA/cAAwAD+/lVVVVXAwwMDPxr4NT8DAwMDCwxAGQwMDAzcCwxADAwMMDY1GYUwMDAwPzU2QDAwwM",
"AMMY5KwMAAAEg2wMDAwMhJR5LAwMAAR0nMAMAAAAPAwMDAx0pIcMDAwMBKSP5JwMAAAEc1wMDAwMdKSP7AwMDASUfM/gDAAMD+/QAAAAAAAAAA",
"VVVVVcDAAMAEA/0AAMDALQzAwMDACz81NsMDAwMaJgwLPwMDAww1NhoFDAwMDDU/CwwMDDAwQBlQNTAwMDA/CwxAMMDAwBnYQDbAwMDDNT8LMi",
"UDAwMDCwxANgMDDAw1GQY2DAwMDEAMCz8MMDAwGk82QDAwMDAMCz8awMDAwN9HSZJVVVVVAMDAAP79wMDAwP0DXjbAwMDAQAwLP8MDAwMagkA2",
"NQMDAww/CzLcDAwMDEA2NT8MDDAwCzKFDDAwMDALPzU2MMDAwBqyNkDAwMDDDAs/GvgDAwMDNT8LDAMDDAxAGdwLDAwMDAxANjUMMDAwGYU/NT",
"AwMDA2QAwxwMDAwI5KSDYAAAAAAAAAAFUVVVXAwMDAR0mSR8DAAABJNcDAwMDLSkiRwMDAAEpINgDAwMDHSErAwMDAkUhKkcDAwABISscAwMAA",
"/f7AAMDA/tQMwMDAwAs/NTbDAwMDGiYMCz8DAwMMNTYaBQwMDAw1PwsMDAwwMEAZUDUwMDAwPwsMQFVVVVUAAMDAyEnAwMDAR5JHScAAAMDMAw",
"AAwMDHSsDAwMBIcEpIwMDAwP5JRzUAAMDAx0rAwMDASP5JR8DAAMDM/v4AwMDA/aM2wMDAwEAMCz/DAwMDGoJANjUDAwMMPwsy3AwMDAxANjU/",
"DAwwMAsyhQwwMDAwCz81NgAAAAAAAAAAVVVVFTDAwMAZ2EA2wMDAwzU/CzIlAwMDAwsMQDYDAwwMNRkGNgwMDAxADAs/DDAwMBpPNkAwMDAwDA",
"s/GsDAwMDfR0mSwMDAwEdJkkfAwAAASTXAwMDAy0pIkcDAwABKSDYAwMDAx0hKwMDAwJFISpHAwMAASErHVVVVVTDAwMAasjZAwMDAwwwLPxr4",
"AwMDAzU/CwwDAwwMQBncCwwMDAwMQDY1DDAwMBmFPzUwMDAwNkAMMcDAwMCOSkg2AADAwMhJwMDAwEeSR0nAAADAzAMAAMDAx0rAwMDASHBKSM",
"DAwMD+SUc1AADAwMdKwMDAwEj+SUcAAAAAAAAAAFVVVVUAwMAA/f7AAMDA/tQMwMDAwAs/NTbDAwMDGiYMCz8DAwMMNTYaBQwMDAw1PwsMDAww",
"MEAZUDUwMDAwPwsMQDDAwMAZ2EA2wMDAwzU/CzIlAwMDAwsMQDYDAwwMNRkGNgwMDAxADAs/DDAwMBpPNkAwMDAwDAs/GsDAwMDfR0mSVVVVVc",
"DAAMDM/v4AwMDA/aM2wMDAwEAMCz/DAwMDGoJANjUDAwMMPwsy3AwMDAxANjU/DAwwMAsyhQwwMDAwCz81NjDAwMAasjZAwMDAwwwLPxr4AwMD",
"AzU/CwwDAwwMQBncCwwMDAwMQDY1DDAwMBmFPzUwMDAwNkAMMcDAwMCOSkg2AAAAAAAAAABVFVVVwMDAwEdJkkfAwAAASTXAwMDAy0pIkcDAwA",
"BKSDYAwMDAx0hKwMDAwJFISpHAwMAASErHAMDAAP3+wADAwP7UDMDAwMALPzU2wwMDAxomDAs/AwMDDDU2GgUMDAwMNT8LDAwMMDBAGVA1MDAw",
"MD8LDEBVVVVVAADAwMhJwMDAwEeSR0nAAADAzAMAAMDAx0rAwMDASHBKSMDAwMD+SUc1AADAwMdKwMDAwEj+SUfAwADAzP7+AMDAwP2jNsDAwM",
"BADAs/wwMDAxqCQDY1AwMDDD8LMtwMDAwMQDY1PwwMMDALMoUMMDAwMAs/NTYAAAAAAAAAAFVVVRUwwMDAGdhANsDAwMM1PwsyJQMDAwMLDEA2",
"AwMMDDUZBjYMDAwMQAwLPwwwMDAaTzZAMDAwMAwLPxrAwMDA30dJksDAwMBHSZJHwMAAAEk1wMDAwMtKSJHAwMAASkg2AMDAwMdISsDAwMCRSE",
"qRwMDAAEhKx1VVVVUwwMDAGrI2QMDAwMMMCz8a+AMDAwM1PwsMAwMMDEAZ3AsMDAwMDEA2NQwwMDAZhT81MDAwMDZADDHAwMDAjkpINgAAwMDI",
"ScDAwMBHkkdJwAAAwMwDAADAwMdKwMDAwEhwSkjAwMDA/klHNQAAwMDHSsDAwMBI/klHAAAAAAAAAABVVVVVAMDAAP3+wAAAAP4AAMDAUTvAwM",
"DAP18/O8AAwABR/gAMAAz9/gAAAMD9wADAAAP9AMDAwC0MC8DAwMM/NTYaJgMDAwMMCz81AwMMDDYaBTUMDAwMPwsMQAwwMDAZUDU/MDAwMAsM",
"QBnAwMDA2EA2NRVVVVXAwADAzP7+AMDAwP3OP8DAAAA7UQDAwABSrAAMDAxvQDQAAADA/sDAAMD+/f3AwMDAA142QMDAwMMMCz8aggMDAwNANj",
"U/AwMMDAsy3EAMDAwMNjU/CwwwMDAyhQwLMDAwMD81NhrAwMDAsjZADAAAAAAAAAAAVVVVRcDAwwM/CzIlCwMDAwMMQDY1AwwMDBkGNkAMDAwM",
"DAs/GjAwMDBPNkAMMDAwwAs/Gt/AwMDAR0mSR8DAwMBJkkdJwAAAwDXLwMDAwEpIkUrAwAAASDbAwMDAx0hKkcDAwMBISpFIwMAAAErHwMAAwP",
"3+/lVVVVXAwMMDCz8a+DUDAwMDPwsMQAMMDAwZ3AsMDAwMDEA2NRkwMDAwhT81NjAwMMBADDGOwMDAAEpINgDAwMDISUfAwMDAkkdJzAAAwAAD",
"AMDAwMdKSMDAwMBwSkj+wMDAAElHNQDAwMDHSkjAwMDA/klHzMAAwAD+/gAAAAAAAAAAAAHAAAAA/QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAAAAAAOmufwAA4fAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA",
"8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8A",
"DwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA/gDwAPAA8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADw",
"APAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAP",
"AA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8AD+APAA8ADwAPAA8AD+APAA8ADwAPAA8ADw",
"8ADwAPAA8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAP",
"AA8ADwAPAA8PAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA",
"8ADwAPAA8ADwAP4A8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8A",
"DwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADw",
"APAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA/gDwAPAA8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAP",
"AA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA",
"8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8AD+APAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8P",
"AA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8PAA8ADw",
"APAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAP4A8A",
"DwAPAA8ADwAPAA8ADwAPAA8ADwAPAAECAAMBAQIGAQIPAA8ADwABAgADAQECBgECD+APAA8ADwAPAA8AD+APAA8ADwAPAA8ADw8ADwAPAA8ADw",
"APAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8PAA8ADwAPAA8ADwAPDwAPAA8ADwAPAA8ADw8ADwAPAA8ADwAPAA8P",
"AA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADwAPAA8ADw",
"AAAAAAAAAAAAAAB2h1ZneKmGZYlomAFpAAAAAA=="
].join("");
(function(){
  if(!THREE.GLTFLoader)return;
  var loader=new THREE.GLTFLoader();
  /* id12/A243: 三个 GLB 已 Meshopt 压缩 (gltfpack -cc; campus
     建筑关量化 -noq + WebP 贴图, seat/rig 量化误差核过 <1mm),
     解码器 assets/js/meshopt_decoder.js 先于本文件加载 */
  if(typeof MeshoptDecoder!=="undefined")loader.setMeshoptDecoder(MeshoptDecoder);
  loader.parse(__b64buf(__CAMPUS_B64),"",function(gltf){
    /* campus.glb 已压缩 (2026-12-22 推 GitHub 体积): 16856 个节点按
       mesh+scale 合并成 237 组 EXT_mesh_gpu_instancing, 3.0MB->0.4MB,
       位置全保留; 加载器读出的是 InstancedMesh, 逐实例展开矩阵再按
       几何+材质合并, 绘制调用几十个, 手机不卡。2026-12-24 id12
       再压: 节点 scale 烘进实例 SCALE 转标准语义后 gltfpack
       Meshopt+WebP 关量化, 0.40MB->0.13MB, 实例中心最大误差
       5.6mm、重复实例去重 11 个, 展开顺序不变 (节点已无变换) */
    var m=new THREE.Group(), groups={};
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(function(o){
      if(!o.isMesh)return;
      var key=o.geometry.uuid+"|"+(o.material?o.material.uuid:"");
      var gr=groups[key]=groups[key]||{geo:o.geometry,mat:o.material,mats:[]};
      if(o.isInstancedMesh){
        var m4=new THREE.Matrix4();
        for(var i=0;i<o.count;i++){
          o.getMatrixAt(i,m4);
          /* 压缩格式: 节点 scale=物件尺寸, 实例 TRANSLATION=世界坐标。
             必须先缩放物件再平移 (T*S); 反过来 (S*T) 会把位置也放大,
             立面竖鳍/窗框被甩到楼顶上方悬空 (2026-12-22 实机截图确证) */
          gr.mats.push(new THREE.Matrix4().multiplyMatrices(m4,o.matrixWorld));
        }
      }else gr.mats.push(o.matrixWorld.clone());
    });
    var __matSeen={},__lamSeen={};
    Object.keys(groups).forEach(function(key){
      var gr=groups[key];
      /* 手机粗糙墙面材质改 Lambert (A157), 同一份材质只转一次 */
      if(gr.mat){if(!__lamSeen[gr.mat.uuid])__lamSeen[gr.mat.uuid]=__phoneLambertCopy(gr.mat);
        gr.mat=__lamSeen[gr.mat.uuid]}
      if(gr.mat&&!__matSeen[gr.mat.uuid]){__matSeen[gr.mat.uuid]=1;
        /* 环境反射别把米白墙洗成天空色: 墙面压暗一档, 玻璃保留反射 */
        if(/Brick|Block/.test(gr.mat.name||"")){gr.mat.color.multiplyScalar(.6); gr.mat.envMapIntensity=.25}
        else if(/Glass/.test(gr.mat.name||""))gr.mat.envMapIntensity=1.25;
        else gr.mat.envMapIntensity=.45;
        /* 手机只给玻璃/金属挂环境图 (A156), 墙面材质不采样 */
        if(IS_PHONE&&window.__envTex&&
           (/Glass/.test(gr.mat.name||"")||(gr.mat.metalness||0)>=.25)){
          gr.mat.envMap=window.__envTex;
          gr.mat.envMapIntensity*=.38; gr.mat.needsUpdate=true;
        }
      }
      if(gr.mats.length===1){
        var mesh=new THREE.Mesh(gr.geo,gr.mat);
        mesh.applyMatrix4(gr.mats[0]);
        mesh.castShadow=!LOWGPU; mesh.receiveShadow=true; mesh.frustumCulled=false; __freeze(mesh); m.add(mesh);
      }else{
        var im=new THREE.InstancedMesh(gr.geo,gr.mat,gr.mats.length);
        gr.mats.forEach(function(mt,i){im.setMatrixAt(i,mt)});
        im.instanceMatrix.needsUpdate=true;
        im.castShadow=!LOWGPU; im.receiveShadow=true; im.frustumCulled=false; __freeze(im); m.add(im);
      }
    });
    __freeze(m);   /* A152: campus GLB 整组静态 */
    scene.add(m);
    (window.__buildingGrps||[]).forEach(function(grp){
      grp.children.forEach(function(c){if(c.userData.core)c.visible=false});
    });
    /* 实验楼东翼碰撞由程序化 building() 无条件给出 (x104..117, z-142.5..-97.5),
       GLB 加载与否都挡得住, 这里不再重复加 */
    window.__campusGLB=m;
  },function(e){console.warn("campus.glb parse failed, keep procedural",e)});
  loader.parse(__b64buf(__SEAT_B64),"",function(gltf){
    var parts=[],__seatLam={};
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(function(o){
      if(o.isMesh){
        var geo=o.geometry.clone();
        geo.applyMatrix4(o.matrixWorld);
        /* 手机座椅粗糙材质改 Lambert (A157), 同一份只转一次 */
        if(o.material&&!__seatLam[o.material.uuid])
          __seatLam[o.material.uuid]=__phoneLambertCopy(o.material);
        /* gltfpack -kn 后部件名在父节点上 (A243), 回退取父名,
           Cushion/Back/Headrest 的布面材质判定才不丢 */
        parts.push({name:o.parent&&o.parent.name?o.parent.name:o.name,
          geo:geo,mat:o.material?__seatLam[o.material.uuid]:o.material});
      }
    });
    window.__seatParts=parts;
  },function(e){console.warn("seat.glb parse failed, keep procedural",e)});
})();

/* ============ 绑骨人物 (2026-12-23 自有角色进游戏) ============
   Mixamo 真绑骨版已落盘并换上: 主角 T 姿势模型 (白T黑微喇棕发) 上传
   Mixamo 自动绑骨, 待机/走/跑三个 FBX (带蒙皮) 下载确认落盘后,
   Blender 合并三动作导出 assets/rig-student.glb (33 骨、顶点色、
   面朝 +Z、身高 1.75m 按包围盒缩到捏的身高)。此前本地移植版
   (X Bot 动作移植) 已退役备份在开发侧 tools/rig-student/。
   (2.8M 的 X Bot 兜底已于 2026-12-23 拆分推送时去掉:
   绑骨数据 base64 嵌在 06b 末尾, 加载失败直接回程序化人物。)
   暂停菜单开关、默认开(进游戏懒加载, 关掉回捏人外观、手动关过不再自动开),
   按实测速度混合待机/走/跑, 跳跃时动作放慢前倾, 加载失败回退原人物。 */
/* __rigHelpersStart */
/* 动作平滑切换 (A151, 按走跑跳清单): 状态唯一 + 统一 fadeTo 入口。
   clip 实测: idle 8.33s / walk 1.03s / run 0.70s, 无 jump clip——空中
   用 run 放慢拖腿 + 落地吸震承接, 以后有 jump clip 自动接入。
   步频按 Mixamo 自然速度校准 (Blender 实测根骨骼位移/时长):
   走 1.774m/1.033s≈1.72m/s、跑 2.946m/0.700s≈4.21m/s; 游戏走 2.7/
   跑 7.4, 倍率必须到 1.57/1.76 才不滑步, 不能照抄清单 0.7–1.4 钳制
   (那是设计速度接近游戏速度时才成立)。 */
function rigGroundState(spd,current){
  /* 滞回防抖: 进跑 3.9、退跑 3.2; 进走 0.35、退走 0.18。
     游戏走速 2.7 稳在 walk, 跑速 7.4/室内跑 6.0 稳在 run。 */
  if(current==="run")return spd>=3.2?"run":(spd>=.18?"walk":"idle");
  if(current==="walk")return spd>=3.9?"run":(spd<.18?"idle":"walk");
  return spd>=3.9?"run":(spd>=.35?"walk":"idle");
}
function rigFadeDuration(from,to){
  if(to==="jump"||to==="air")return .15;          /* 起跳响应优先 */
  if(from==="jump"||from==="air")return .20;      /* 落地吸收冲击 */
  if(from==="idle"&&to==="walk")return .25;
  if(from==="walk"&&to==="idle")return .30;       /* 收步稍慢 */
  if((from==="walk"&&to==="run")||(from==="run"&&to==="walk"))return .30;
  if(from==="idle"&&to==="run")return .28;
  return .30;
}
function rigStrideScale(name,spd,backward){
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  if(name==="walk"){
    var m=clamp(spd/1.72,.35,backward?1.6:1.85);
    return backward?-m:m;                          /* 倒退走动作倒放 */
  }
  if(name==="run")return clamp(spd/4.21,.65,1.9);
  if(name==="air")return .22;                      /* 空中跑姿放慢拖腿 */
  return 1;
}
function rigAvailableState(name,acts){
  var order={idle:["idle","walk","run"],walk:["walk","run","idle"],
    run:["run","walk","idle"],jump:["jump","run","walk","idle"],
    air:["run","walk","idle"]}[name]||[name];
  for(var i=0;i<order.length;i++)if(acts&&acts[order[i]])return order[i];
  return null;
}
/* Mixamo 动作名五花八门(Walking/Running/Standing Idle/mixamo.com),
   按关键词归到 idle/walk/run; 认不出的不接, 免得串动作。 */
/* 绑骨开关认偏好不认加载状态 (A572): 主菜单里模型还没上身
   on=false 可偏好是开, 旧版按 !on 切, 在主菜单点「关」反而
   把模型加载进来; 加载失败时 on=false 偏好也是开, 点一下
   该是重试不是关。loading 中不切, 免得和解析回调打架。 */
function rigToggleWant(userOff,failed,loading){
  if(loading)return null;
  if(failed)return true;
  return !!userOff;
}
function rigClipKey(name){
  var n=String(name||"").toLowerCase();
  if(/jump|leap/.test(n))return "jump";
  if(/idle|stand/.test(n))return "idle";
  if(/run|jog|sprint/.test(n))return "run";
  if(/walk/.test(n))return "walk";
  return null;
}
/* Mixamo 默认下载不勾 In Place 时, Hips 位置轨道带水平位移, 人会自己
   往前漂出玩家位置。把根骨骼轨道的前进轴钉回首帧, 留上下起伏与侧摆。
   前进轴不能写死: 本地移植版/X Bot 是 z, Mixamo 真绑骨经 Blender 导出
   后骨骼本地轴转过, 前进是 y (实测 walk y 0->178cm、z=-98 是高度),
   写死 x/z 会把高度钉死、放任前进漂移。按轨道各分量位移量认前进轴:
   位移最大的那个分量就是前进方向。 */
function rigStripRoot(clip){
  (clip.tracks||[]).forEach(function(tr){
    if(!/\.position$/.test(tr.name))return;
    if(!/(hips|root|pelvis)/i.test(tr.name))return;
    var v=tr.values; if(!v||v.length<6)return;
    var mn=[v[0],v[1],v[2]],mx=[v[0],v[1],v[2]];
    for(var i=3;i<v.length;i+=3)for(var a=0;a<3;a++){
      if(v[i+a]<mn[a])mn[a]=v[i+a]; if(v[i+a]>mx[a])mx[a]=v[i+a];
    }
    var fwd=0; for(var a=1;a<3;a++)if(mx[a]-mn[a]>mx[fwd]-mn[fwd])fwd=a;
    if(mx[fwd]-mn[fwd]<.05)return;   /* 原地动作(待机)不钉, 保住重心微移 */
    for(var i=3;i<v.length;i+=3)v[i+fwd]=v[fwd];
  });
  return clip;
}
/* __rigHelpersEnd */
var rigTrial={on:false,loading:false,group:null,mixer:null,acts:{},state:"idle",
  wasAir:false,fadeEnd:0,ts:1,_spd:0,_backward:false,userOff:false,failed:false,baseH:0,model:null};
/* 统一切换入口 (A151): 所有动作切换只走这里, 不散落 play/stop。
   crossFadeTo 的 fadeIn/fadeOut 写死 0→1/1→0, 快速连切时半混合权重
   会 snap 回去抽搐; 这里切换前捕获每个动作当前权重, crossFadeTo 后
   用同一时长从当前权重续淡到目标, 权重和恒为 1, 连按方向键不叠加。
   walk↔run 用 warp 对齐步频相位, 且 warp 起止按步频倍率算 (原版 warp
   按倍率 1 算, 会把已校准的步频在过渡期打回原形造成滑步)。 */
function fadeToRig(name,duration,nextTs,prevTs){
  name=rigAvailableState(name,rigTrial.acts);
  if(!name||!rigTrial.mixer)return false;
  var next=rigTrial.acts[name];
  if(name===rigTrial.state){
    if(nextTs!=null)next._restoreTimeScale=nextTs;
    return false;
  }
  var prevName=rigTrial.state, prev=rigTrial.acts[prevName];
  var weights={},k;
  for(k in rigTrial.acts)weights[k]=rigTrial.acts[k].getEffectiveWeight();
  var prevEffTs=prev?prev.getEffectiveTimeScale():1;
  /* 基础 weight 归 1 (A151): 有效权重=weight×淡入淡出插值, 初始
     setEffectiveWeight(0) 的动作 weight=0, 不归 1 淡入乘出来还是 0,
     权重和掉下去人会往绑定姿势塌。只写 weight 不碰有效权重/插值。 */
  for(k in rigTrial.acts)rigTrial.acts[k].weight=1;
  var nextW=weights[name]||0;
  if(name==="jump"||nextW<=.001){
    next.reset();                                   /* 新动作从头播 */
    if((prevName==="walk"||prevName==="run")&&(name==="walk"||name==="run")&&prev){
      /* 走跑相位对齐: 新动作从旧动作当前步态相位接上, 不错脚 */
      var pd=prev.getClip().duration, nd=next.getClip().duration;
      if(pd>0&&nd>0)next.time=(prev.time%pd)/pd*nd;
    }
    next.play();
  }else{
    next.enabled=true; next.paused=false; next.play();   /* 半混合回来不重置 */
  }
  if(prev){prev.enabled=true; prev.paused=false; prev.play();
    if(prevTs!=null)prev.timeScale=prevTs;}
  if(nextTs!=null)next.timeScale=nextTs;
  var warp=!!prev&&(prevName==="walk"||prevName==="run")&&(name==="walk"||name==="run");
  if(prev)prev.crossFadeTo(next,duration,warp);
  else next.fadeIn(duration);
  for(k in rigTrial.acts){
    var a=rigTrial.acts[k];
    if(a._scheduleFading)a._scheduleFading(duration,weights[k]||0,k===name?1:0);
    if(k!==name&&k!==prevName&&(weights[k]||0)>.001)a.enabled=true;
  }
  if(warp){
    var pd2=prev.getClip().duration, nd2=next.getClip().duration;
    prev.warp(prevEffTs,(nextTs||1)*pd2/nd2,duration);
    prev._restoreTimeScale=prevTs;
    next.warp(prevEffTs*nd2/pd2,nextTs||1,duration);
    next._restoreTimeScale=nextTs;
  }else{
    if(prev&&prevTs!=null)prev.setEffectiveTimeScale(prevTs);
    if(nextTs!=null)next.setEffectiveTimeScale(nextTs);
  }
  rigTrial.state=name;
  rigTrial.fadeEnd=rigTrial.mixer.time+duration;
  if(nextTs!=null)rigTrial.ts=nextTs;
  return true;
}
function __rigShowProcedural(show){
  player.children.forEach(function(c){
    if(c===rigTrial.group||c.isSprite)return;   /* 名牌留着 */
    c.visible=show;
  });
}
function rigFitHeight(){
  if(!rigTrial.model||!rigTrial.baseH)return;
  var want=(typeof custom!=="undefined"&&custom.h)?Math.max(1.52,Math.min(1.92,custom.h/100)):1.74;
  var s=want/rigTrial.baseH;
  /* +1cm: Mixamo 走/跑鞋底实测沉地 1.3~2.2cm, 抬一点免得鞋陷进地面 */
  rigTrial.model.scale.setScalar(s); rigTrial.model.position.y=-rigTrial.baseMinY*s+.01;
}
/* 绑骨换色 (A580): 模型顶点色六簇实测 (见 04b rigPartForColor),
   上衣/裤子/鞋面/头发按当前服装与发色重染, 皮肤鞋底不动。
   原色只存一份, 每次从原色分类重染, 来回换不串色不漂移。 */
function rigRecolor(){
  if(!rigTrial.model||typeof OUTFITS==="undefined")return;
  var o=OUTFITS[typeof outfitIdx!=="undefined"?outfitIdx:0]||OUTFITS[0];
  var cols={top:o.jacket,pants:o.pants,shoe:o.shoe,
    hair:(typeof custom!=="undefined"&&custom.hairC)||0x4a3220};
  rigTrial.model.traverse(function(m){
    if(!m.isMesh||!m.geometry||!m.geometry.attributes.color)return;
    var at=m.geometry.attributes.color;
    /* COLOR_0 是 Uint8 归一化属性, array 里是 0-255 原始字节
       (Node 解 GLB 实测), 不是 0-1 浮点; 按字节分类与写入 */
    var byteMode=at.array instanceof Uint8Array||
      at.array instanceof Uint8ClampedArray;
    if(!m.geometry.userData.__origColors)
      m.geometry.userData.__origColors=Float32Array.from(at.array);
    var orig=m.geometry.userData.__origColors, item=at.itemSize;
    var k=byteMode?1:255;
    for(var i=0;i<at.count;i++){
      var part=rigPartForColor(orig[i*item]*k,orig[i*item+1]*k,
        orig[i*item+2]*k);
      if(!part)continue;
      var hex=cols[part];
      at.array[i*item]=((hex>>16)&255)/k;
      at.array[i*item+1]=((hex>>8)&255)/k;
      at.array[i*item+2]=(hex&255)/k;
    }
    at.needsUpdate=true;
  });
}
/* 绑骨附件 (A581): 眼镜/书包/马尾/丸子头挂骨骼跟动画走。
   骨骼本地单位是厘米 (Armature 缩放 .01, GLB 节点实测:
   Head 世界高约 1.59m、Spine2 约 1.35m, 绑定轴向与世界
   一致、面朝 +Z), 附件组放大 100 倍后直接用捏人外观的
   米制尺寸; 组原点对齐捏人外观的头/躯干原点 (头 1.52m
   故 Head 本地 y=-7cm, 书包枢轴 1.42m 故 Spine2 本地
   y=+7.1cm, 肩带 1.32m 故 y=-2.9cm), 尺寸与程序化人物
   同一份数, 不另编一套。附件只建一次, 之后只切显隐和
   颜色; 身高变了模型缩放带着附件一起变。 */
function rigSyncAccessories(){
  if(!rigTrial.model||typeof rigAccessoryPlan!=="function")return;
  var plan=rigAccessoryPlan(typeof custom!=="undefined"?custom:null,
    (typeof OUTFITS!=="undefined"&&OUTFITS[typeof outfitIdx!=="undefined"?outfitIdx:0])||null,
    typeof identity!=="undefined"?identity:null);
  if(!rigTrial.acc){
    var head=null,spine=null;
    rigTrial.model.traverse(function(o){
      if(/Head$/.test(o.name||""))head=o;
      if(/Spine2$/.test(o.name||""))spine=o;
    });
    if(!head||!spine)return;
    var hairM=__stdMat({color:plan.hairC,map:window.__hairTex||null,roughness:.65});
    var packM=__stdMat({color:plan.packC,roughness:.92});
    var strapM=mat(0x2c2c30,.9), glassM=mat(0x22262c,.35);
    var lensM=__stdMat({color:0xdfe9f2,roughness:.15,transparent:true,
      opacity:.08,depthWrite:false});
    var sphere=window.__sphereGeo||new THREE.SphereGeometry(1,16,12);
    function ball(parent,material,x,y,z,sx,sy,sz,rx){
      var m=new THREE.Mesh(sphere,material);
      m.position.set(x,y,z); m.scale.set(sx,sy,sz);
      if(rx)m.rotation.x=rx;
      m.castShadow=true; m.frustumCulled=false; parent.add(m); return m;
    }
    function accGroup(bone,yCm){
      var g=new THREE.Group();
      g.position.y=yCm; g.scale.setScalar(100); bone.add(g); return g;
    }
    /* 头部附件: 坐标与捏人外观 head 组同源 */
    var headG=accGroup(head,-7);
    var glasses=new THREE.Group(); headG.add(glasses);
    [-1,1].forEach(function(sd){
      var rim=new THREE.Mesh(new THREE.TorusGeometry(.033,.0042,7,20),glassM);
      rim.position.set(sd*.038,.116,.094); rim.scale.set(1.12,.92,1);
      rim.castShadow=true; rim.frustumCulled=false; glasses.add(rim);
      var lens=new THREE.Mesh(new THREE.CircleGeometry(.031,18),lensM);
      lens.position.set(sd*.038,.116,.093); lens.scale.set(1.12,.92,1);
      lens.frustumCulled=false; glasses.add(lens);
      box(.005,.005,.085,glassM,sd*.079,.126,.052,glasses).frustumCulled=false;
    });
    box(.026,.005,.005,glassM,0,.124,.096,glasses).frustumCulled=false;
    var pony=new THREE.Group(); headG.add(pony);
    var pt=new THREE.Mesh(new THREE.CapsuleGeometry(.033,.27,4,9),hairM);
    pt.position.set(0,-.03,-.115); pt.rotation.x=.32;
    pt.castShadow=true; pt.frustumCulled=false; pony.add(pt);
    var tie=new THREE.Mesh(new THREE.TorusGeometry(.035,.012,7,12),packM);
    tie.position.set(0,.128,-.095); tie.rotation.x=.5;
    tie.castShadow=true; tie.frustumCulled=false; pony.add(tie);
    var bun=new THREE.Group(); headG.add(bun);
    ball(bun,hairM,0,.242,-.045,.054,.048,.054);
    var tie2=new THREE.Mesh(new THREE.TorusGeometry(.033,.01,7,12),packM);
    tie2.position.set(0,.205,-.04); tie2.rotation.x=1.1;
    tie2.castShadow=true; tie2.frustumCulled=false; bun.add(tie2);
    /* A724 理发解锁发型附件: 尺寸与程序化人物同一份数, 挂 Head
       骨跟动画走; 模型本身的头发是底, 附件只添长发/辫子/卷团/
       刘海片, 贴头不穿模 (真机复测项) */
    var longG=new THREE.Group(); headG.add(longG);
    var backH=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.3,4,10),hairM);
    backH.position.set(0,-.06,-.085); backH.scale.set(1.15,1,.55);
    backH.rotation.x=.1; backH.castShadow=true; backH.frustumCulled=false;
    longG.add(backH);
    [-1,1].forEach(function(sd){
      var lock=new THREE.Mesh(new THREE.CapsuleGeometry(.026,.2,4,8),hairM);
      lock.position.set(sd*.082,-.04,.01); lock.rotation.z=sd*.06;
      lock.castShadow=true; lock.frustumCulled=false; longG.add(lock); });
    var twinG=new THREE.Group(); headG.add(twinG);
    [-1,1].forEach(function(sd){
      var tt=new THREE.Mesh(new THREE.CapsuleGeometry(.032,.24,4,9),hairM);
      tt.position.set(sd*.105,-.05,-.03); tt.rotation.z=sd*.22;
      tt.castShadow=true; tt.frustumCulled=false; twinG.add(tt);
      var tie3=new THREE.Mesh(new THREE.TorusGeometry(.03,.011,7,12),packM);
      tie3.position.set(sd*.088,.085,-.02); tie3.rotation.y=sd*.5;
      tie3.castShadow=true; tie3.frustumCulled=false; twinG.add(tie3); });
    var braidG=new THREE.Group(); headG.add(braidG);
    for(var bi=0;bi<6;bi++)
      ball(braidG,hairM,(bi%2?1:-1)*.014,.1-bi*.055,-.095-bi*.006,
        .034,.04,.034);
    var tie4=new THREE.Mesh(new THREE.TorusGeometry(.026,.01,7,12),packM);
    tie4.position.set(0,-.2,-.125); tie4.rotation.x=.4;
    tie4.castShadow=true; tie4.frustumCulled=false; braidG.add(tie4);
    var curlyG=new THREE.Group(); headG.add(curlyG);
    for(var ci=0;ci<9;ci++){
      var ca=ci/9*6.283;
      ball(curlyG,hairM,Math.cos(ca)*.055,.185+((ci*37)%3)*.014,
        Math.sin(ca)*.06-.005,.042,.04,.042); }
    ball(curlyG,hairM,0,.215,-.01,.055,.045,.055);
    var sweepG=new THREE.Group(); headG.add(sweepG);
    var sw=ball(sweepG,hairM,-.012,.155,.062,.082,.055,.05,.5);
    sw.rotation.z=.38;
    var cropG=new THREE.Group(); headG.add(cropG);
    ball(cropG,hairM,0,.17,.055,.08,.042,.045,.45);
    /* A725 新发型/帽子附件: 与程序化人物同一份尺寸 */
    var wolfG=new THREE.Group(); headG.add(wolfG);
    var tailH=new THREE.Mesh(new THREE.CapsuleGeometry(.052,.16,4,9),hairM);
    tailH.position.set(0,-.045,-.092); tailH.scale.set(1.25,1,.6);
    tailH.rotation.x=.14; tailH.castShadow=true;
    tailH.frustumCulled=false; wolfG.add(tailH);
    [-1,1].forEach(function(sd){
      var lk=new THREE.Mesh(new THREE.CapsuleGeometry(.02,.1,4,8),hairM);
      lk.position.set(sd*.08,.005,.005); lk.castShadow=true;
      lk.frustumCulled=false; wolfG.add(lk); });
    var swH=ball(wolfG,hairM,-.01,.158,.06,.08,.05,.048,.5);
    swH.rotation.z=.3;
    var quiffG=new THREE.Group(); headG.add(quiffG);
    var qH=ball(quiffG,hairM,0,.195,.045,.07,.055,.075,.35);
    qH.rotation.x=-.5;
    ball(quiffG,hairM,0,.165,.075,.066,.04,.04,.5);
    var bobG=new THREE.Group(); headG.add(bobG);
    var backB=new THREE.Mesh(new THREE.CapsuleGeometry(.078,.22,4,10),hairM);
    backB.position.set(0,-.035,-.08); backB.scale.set(1.18,1,.58);
    backB.rotation.x=.08; backB.castShadow=true;
    backB.frustumCulled=false; bobG.add(backB);
    [-1,1].forEach(function(sd){
      var lk2=new THREE.Mesh(new THREE.CapsuleGeometry(.03,.17,4,8),hairM);
      lk2.position.set(sd*.084,-.03,.008); lk2.castShadow=true;
      lk2.frustumCulled=false; bobG.add(lk2); });
    var halfG=new THREE.Group(); headG.add(halfG);
    var backHf=new THREE.Mesh(new THREE.CapsuleGeometry(.072,.26,4,10),hairM);
    backHf.position.set(0,-.05,-.085); backHf.scale.set(1.12,1,.55);
    backHf.rotation.x=.1; backHf.castShadow=true;
    backHf.frustumCulled=false; halfG.add(backHf);
    var ptH=new THREE.Mesh(new THREE.CapsuleGeometry(.026,.17,4,9),hairM);
    ptH.position.set(0,.045,-.112); ptH.rotation.x=.38;
    ptH.castShadow=true; ptH.frustumCulled=false; halfG.add(ptH);
    var tieH=new THREE.Mesh(new THREE.TorusGeometry(.028,.01,7,12),packM);
    tieH.position.set(0,.155,-.088); tieH.rotation.x=.55;
    tieH.castShadow=true; tieH.frustumCulled=false; halfG.add(tieH);
    var capM=__stdMat({color:plan.capC,roughness:.92});
    var capG=new THREE.Group(); headG.add(capG);
    var capTopH=new THREE.Mesh(new THREE.SphereGeometry(1,18,12,0,
      Math.PI*2,0,Math.PI*.52),capM);
    capTopH.position.set(0,.128,-.008); capTopH.scale.set(.092,.1,.104);
    capTopH.rotation.x=-.12; capTopH.castShadow=true;
    capTopH.frustumCulled=false; capG.add(capTopH);
    var peakH=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.008,
      16,1,false,-.9,1.8),capM);
    peakH.position.set(0,.142,.085); peakH.scale.set(1.15,1,1.5);
    peakH.rotation.x=.1; peakH.castShadow=true;
    peakH.frustumCulled=false; capG.add(peakH);
    ball(capG,capM,0,.228,-.012,.016,.012,.016);
    var bucketG=new THREE.Group(); headG.add(bucketG);
    var bTopH=new THREE.Mesh(new THREE.SphereGeometry(1,18,12,0,
      Math.PI*2,0,Math.PI*.52),capM);
    bTopH.position.set(0,.128,-.008); bTopH.scale.set(.092,.1,.104);
    bTopH.rotation.x=-.12; bTopH.castShadow=true;
    bTopH.frustumCulled=false; bucketG.add(bTopH);
    var brimH=new THREE.Mesh(new THREE.CylinderGeometry(.125,.135,.012,20),capM);
    brimH.position.set(0,.148,-.008); brimH.rotation.x=.06;
    brimH.castShadow=true; brimH.frustumCulled=false; bucketG.add(brimH);
    /* 书包: 包身枢轴与捏人外观 packG 同源, 肩带贴肩单独一组 */
    var pack=accGroup(spine,7.1);
    ball(pack,packM,0,-.205,-.178,.152,.222,.082);
    ball(pack,packM,0,-.295,-.248,.102,.125,.042);
    box(.19,.018,.012,strapM,0,-.165,-.288,pack).frustumCulled=false;
    var handle=new THREE.Mesh(
      new THREE.TorusGeometry(.045,.011,7,14,Math.PI),strapM);
    handle.position.set(0,.015,-.17);
    handle.castShadow=true; handle.frustumCulled=false; pack.add(handle);
    var straps=accGroup(spine,-2.9);
    [-1,1].forEach(function(sd){
      var strap=new THREE.Mesh(
        new THREE.TorusGeometry(.155,.021,7,16,Math.PI*.92),strapM);
      strap.position.set(sd*.115,0,-.01); strap.rotation.y=Math.PI/2;
      strap.rotation.z=.12; strap.scale.set(1,1.18,1);
      strap.castShadow=true; strap.frustumCulled=false; straps.add(strap);
    });
    rigTrial.acc={glasses:glasses,pony:pony,bun:bun,pack:pack,
      straps:straps,hairM:hairM,packM:packM,
      longG:longG,twinG:twinG,braidG:braidG,curlyG:curlyG,
      sweepG:sweepG,cropG:cropG,wolfG:wolfG,quiffG:quiffG,
      bobG:bobG,halfG:halfG,capG:capG,bucketG:bucketG,capM:capM};
  }
  var acc=rigTrial.acc;
  acc.glasses.visible=plan.glasses;
  acc.pony.visible=plan.pony;
  acc.bun.visible=plan.bun;
  if(acc.longG){acc.longG.visible=plan.long;acc.twinG.visible=plan.twintail;
    acc.braidG.visible=plan.braid;acc.curlyG.visible=plan.curly;
    acc.sweepG.visible=plan.sweep;acc.cropG.visible=plan.crop}
  if(acc.wolfG){acc.wolfG.visible=plan.wolf;acc.quiffG.visible=plan.quiff;
    acc.bobG.visible=plan.bob;acc.halfG.visible=plan.halfup;
    acc.capG.visible=plan.cap==="capB"||plan.cap==="capW";
    acc.bucketG.visible=plan.cap==="bucket";
    acc.capM.color.setHex(plan.capC)}
  acc.pack.visible=plan.pack;
  acc.straps.visible=plan.pack;
  acc.hairM.color.setHex(plan.hairC);
  acc.packM.color.setHex(plan.packC);
}
function setRigTrial(on,quiet){
  var st=$("rigSt");
  if(!quiet)rigTrial.userOff=!on;
  if(!on){
    rigTrial.failed=false;
    /* 程序化行走是独立偏好 (A478 默认开): 关绑骨只是暂时不用,
       updateProcLoco 自己认 rigTrial.on, 重新开绑骨自动接上 */
    rigTrial.on=false; rigTrial._posed=false;
    if(rigTrial.group)rigTrial.group.visible=false;
    __rigShowProcedural(true);
    if(st)st.textContent="关";
    return;
  }
  if(rigTrial.group){
    rigTrial.failed=false;
    rigTrial.on=true; rigTrial._posed=false; rigTrial.group.visible=true; rigFitHeight();
    __rigShowProcedural(false);
    if(st)st.textContent="开";
    return;
  }
  if(rigTrial.loading||!THREE.GLTFLoader)return;
  rigTrial.loading=true; rigTrial.failed=false;
  if(st)st.textContent="加载中";
  /* 自有角色绑骨数据 base64 嵌在 06b (__RIG_B64), 解码解析;
     失败回程序化人物 (X Bot 兜底已去掉, 见文件头说明) */
  (function tryNext(){
    function fail(){
      rigTrial.loading=false; rigTrial.failed=true;
      if(st)st.textContent="关";
      if(!quiet)toast("绑骨模型没加载下来","已回退原人物，不影响玩。");
    }
    if(typeof __RIG_B64==="undefined"){fail();return}
    var _rigLoader=new THREE.GLTFLoader();
    if(typeof MeshoptDecoder!=="undefined")_rigLoader.setMeshoptDecoder(MeshoptDecoder);
    _rigLoader.parse(__b64buf(__RIG_B64),"",function(gltf){
      var acts={};
      (gltf.animations||[]).forEach(function(clip){
        var key=rigClipKey(clip.name);
        if(key&&!acts[key])acts[key]=rigStripRoot(clip);
      });
      if(!acts.idle&&!acts.walk&&!acts.run){   /* 数据在但动作对不上 */
        console.warn("rig-student 没有可识别的 idle/walk/run 动作",
          (gltf.animations||[]).map(function(c){return c.name}));
        fail(); return;
      }
      rigTrial.loading=false; rigTrial.failed=false;
      var g=new THREE.Group(), model=gltf.scene;
      model.traverse(function(o){if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});
      g.add(model);
      /* 按包围盒缩到捏的身高(默认1.74m), 脚底落回地面 (面朝 +Z 与主角前进方向一致) */
      model.updateMatrixWorld(true);
      var bb=new THREE.Box3().setFromObject(model), h=bb.max.y-bb.min.y;
      rigTrial.model=model; rigTrial.baseH=h; rigTrial.baseMinY=bb.min.y;
      rigFitHeight();
      g.rotation.y=window.__rigFaceY||0;
      rigTrial.group=g; player.add(g);
      rigTrial.mixer=new THREE.AnimationMixer(model);
      /* 每个动作只建一个 AnimationAction 常驻 (A151): 地面动作循环,
         jump 一次性+停末帧; 只有当前动作在播, 其余权重 0 不参与混合,
         切换时 fadeToRig 再 play, 不每帧三动作全算。 */
      var _init=rigAvailableState("idle",acts);
      Object.keys(acts).forEach(function(key){
        var a=rigTrial.mixer.clipAction(acts[key]);
        if(key==="jump"){a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true}
        else a.setLoop(THREE.LoopRepeat,Infinity);
        a.enabled=key===_init;
        a.setEffectiveWeight(key===_init?1:0);
        if(key===_init)a.play();
        rigTrial.acts[key]=a;
      });
      rigTrial.state=_init; rigTrial.wasAir=false; rigTrial.fadeEnd=0; rigTrial.ts=1;
      rigRecolor();   /* A580 上身就穿捏的那身, 不先闪一帧白T */
      rigSyncAccessories();   /* A581 眼镜/书包/马尾/丸子头一起上身 */
      rigTrial.mixer.addEventListener("finished",function(e){
        /* jump 播完兜底: 物理异常/落地判定漏了也不僵在跳跃姿势 */
        if(rigTrial.acts.jump&&e.action===rigTrial.acts.jump&&!rigTrial.wasAir){
          var g=rigGroundState(rigTrial._spd||0,"idle");
          fadeToRig(g,.20,rigStrideScale(g,rigTrial._spd||0,false),1);
        }
      });
      rigTrial.on=true;
      __rigShowProcedural(false);
      if(st)st.textContent="开";
      if(!quiet)toast("绑骨主角上身",
        "你自己的角色，绑好骨了：走、跑、跳都试试，动作按速度混合。暂停菜单里关掉回捏人外观。");
    },function(e){
      console.warn("rig-student parse failed",e);
      fail();
    });
  })();
}
function updateRigTrial(dt,spd,air){
  if(!rigTrial.on||!rigTrial.mixer)return;
  /* 坐下/趴桌/躺床是程序化姿势, 绑骨只有站走跑: 姿势期间切回原人物,
     起身自动换回绑骨, 不然人坐着绑骨还站着穿桌子 */
  /* A727 试衣镜前也切程序化人物: 真人与镜中克隆同一套
     衣服发型帽子, 绑骨发型/帽子附件对不上镜子 */
  var posed=(typeof pose!=="undefined"&&!!pose)||!!window.__mirrorFit||
    (typeof __ride!=="undefined"&&!!__ride.bike);   /* A733 骑行切程序化人物: 绑骨叠加层扶把踩踏对不准车座脚踏, 人车分离像躺地上 */
  if(posed!==rigTrial._posed){
    rigTrial._posed=posed;
    rigTrial.group.visible=!posed;
    __rigShowProcedural(posed);
  }
  if(posed)return;
  /* delta 钳制 (A151): 低帧/卡顿后动作不快进跳帧, 移动 dt 上限 .07 不变 */
  var dtA=Math.min(dt,.05);
  var _wf=(player.userData&&player.userData.wantDirF!=null)?player.userData.wantDirF:1;
  var backward=!air&&spd>.3&&_wf<-.35;   /* 倒退走动作倒放, 不往后滑腿往前迈 */
  rigTrial._spd=spd; rigTrial._backward=backward;
  var desired, targetTs, prevTs;
  if(air){
    desired=rigTrial.acts.jump?"jump":
      ((typeof jumpAnim!=="undefined"&&jumpAnim.kind==="stand")?"idle":"run");
      /* A504 原地跳不带跑姿: 双脚起跳收腿, 跑跳才用跑姿 */
    targetTs=rigTrial.acts.jump?1:rigStrideScale("air",spd,false);
  }else if(backward){
    desired="walk"; targetTs=rigStrideScale("walk",spd,true);
  }else if(spd>1.35&&typeof procLoco!=="undefined"&&procLoco.on&&
      typeof procStairInfo==="function"&&procStairInfo()){
    /* 楼梯跑 (A479): 腿是程序化一步两级踩踏面, 上身切 Mixamo 跑姿衔接
       (楼梯跑速上限 2.24 低于平地进跑线 3.9, 不特判上身还是走姿) */
    desired="run"; targetTs=rigStrideScale("run",Math.max(spd,3.2),false);
  }else{
    desired=rigGroundState(spd,rigTrial.state);
    targetTs=desired==="idle"?1.35:rigStrideScale(desired,spd,false); /* A513 待机呼吸别拖 */
  }
  prevTs=(rigTrial.wasAir&&!rigTrial.acts.jump&&rigTrial.state==="run")
    ?rigStrideScale("air",spd,false)
    :rigStrideScale(rigTrial.state,spd,backward&&rigTrial.state==="walk");
  var dur=air?rigFadeDuration(rigTrial.state,"air")
    :(rigTrial.wasAir?rigFadeDuration("air",desired)
      :rigFadeDuration(rigTrial.state,desired));
  fadeToRig(desired,dur,targetTs,prevTs);
  rigTrial.wasAir=!!air;
  /* 步频同步: 过渡期 warp 管倍率不插手, 过渡完倍率平滑跟上实际速度
     (含倒退正负翻转过零, 不硬切); setEffectiveTimeScale 会停 warp。 */
  if(rigTrial.mixer.time>=rigTrial.fadeEnd){
    rigTrial.ts+=(targetTs-rigTrial.ts)*Math.min(1,dtA*12);
    if(Math.abs(targetTs-rigTrial.ts)<.01)rigTrial.ts=targetTs;
    var _cur=rigTrial.acts[rigTrial.state];
    if(_cur&&Math.abs(_cur.getEffectiveTimeScale()-rigTrial.ts)>.001)
      _cur.setEffectiveTimeScale(rigTrial.ts);
  }
  /* 继承第三人称的起步前倾/转弯侧倾(程序化人物叠在躯干上, 绑骨叠整身, 幅度减半) */
  var _leanX=(air?.16:0)+((typeof accelLeanS!=="undefined")?accelLeanS*.6:0)+Math.min(.12,Math.max(0,spd-4.4)*.03);
  var _leanZ=(typeof turnLeanS!=="undefined")?turnLeanS*.7:0;
  rigTrial.group.rotation.x+=(_leanX-rigTrial.group.rotation.x)*Math.min(1,dtA*6);
  rigTrial.group.rotation.z+=(_leanZ-rigTrial.group.rotation.z)*Math.min(1,dtA*6);
  /* 跳跃蓄力/落地吸震: 整身下沉+微压, 与程序化人物的下蹲同信号 */
  var _sq=0;
  if(typeof jumpAnim!=="undefined"&&!air){
    if(jumpAnim.pre>0)_sq=Math.sin((1-jumpAnim.pre/Math.max(jumpAnim.preDur,.01))*Math.PI*.5);
    else if(jumpAnim.land>0)_sq=Math.sin(Math.min(1,jumpAnim.land/Math.max(jumpAnim.landDur,.01))*Math.PI)*jumpAnim.landAmt;
  }
  rigTrial.group.position.y=-.13*_sq;
  rigTrial.group.scale.y=1-.07*_sq;
  rigTrial.mixer.update(dtA);   /* 每帧只调一次 */
  if(typeof updateProcLoco==="function")updateProcLoco(dt,spd,air);   /* A478: 走/楼梯规划+IK 覆写腿髋, 跑跳淡出交回 Mixamo */
  rigLifeOverlay(dt,spd,air);   /* A513 活人叠加层: 呼吸/摆臂/收腿, 治僵尸站姿 */
}
if($("btnRig"))$("btnRig").onclick=function(){
  var want=rigToggleWant(rigTrial.userOff,rigTrial.failed,rigTrial.loading);
  if(want===true&&typeof mode!=="undefined"&&mode==="menu"){
    /* 主菜单只改偏好不加载模型 (A572): 菜单背景不用上身,
       进游戏 enterGame 按 userOff 自动开, 与开机恢复同一规矩 */
    rigTrial.userOff=false; rigTrial.failed=false;
    var _rs=$("rigSt"); if(_rs)_rs.textContent="开";
  }else if(want!==null)setRigTrial(want);
  if(window.__uiPrefsChanged)window.__uiPrefsChanged()};   /* A571 关了绑骨下次打开不自动开回来 */
/* ============ 程序化行走 (A471 样板 → A478 默认开): 骨骼驱动 ============
   规划器在 01a (procFootUpdate); 这里把落脚点用双骨 IK 写到 Mixamo
   骨骼上: 大腿/小腿解析解 (余弦定理), 膝盖朝前, 脚掌保持水平
   (踏面是平的), 髋部随支撑脚左右倒 + 按速度下沉。走路/楼梯
   权重 1, 跑步/跳跃按 procBlendTarget 平滑淡出到 0 交回 Mixamo
   原动作 (骨骼四元数 slerp 混合, 与 crossFade 同步不硬切);
   权重归零后停算规划器省手机性能, 慢下来重新落脚规划淡入。 */
var procLoco={on:false,bones:null,plan:null,lastPos:null,vel:{x:0,z:0},
  ms:0,subAt:0,wasAir:false,footQ:null,captureYaw:0,weight:0};
window.__procLocoOn=false;
function procFindBones(){
  if(!_pq1){_pq1=new THREE.Quaternion();_pq2=new THREE.Quaternion();
    _pv1=new THREE.Vector3();_pv2=new THREE.Vector3()}
  if(procLoco.bones||!rigTrial.model)return procLoco.bones;
  var want={hips:/Hips$/,spine:/Spine$/,spine1:/Spine1$/,spine2:/Spine2$/,
    neck:/Neck$/,head:/Head$/,
    lArm:/LeftArm$/,lFore:/LeftForeArm$/,rArm:/RightArm$/,rFore:/RightForeArm$/,
    lHand:/LeftHand$/,rHand:/RightHand$/,   /* A726 比心前臂瞄准用腕骨 */
    lUp:/LeftUpLeg$/,lLeg:/LeftLeg$/,
    lFoot:/LeftFoot$/,rUp:/RightUpLeg$/,rLeg:/RightLeg$/,rFoot:/RightFoot$/};
  var found={};
  rigTrial.model.traverse(function(o){
    for(var k in want)if(want[k].test(o.name||""))found[k]=o;
  });
  if(!found.lUp||!found.rUp||!found.lLeg||!found.rLeg)return null;
  rigTrial.model.updateMatrixWorld(true);
  function wp(o){return o.getWorldPosition(new THREE.Vector3())}
  found.thighL=wp(found.lUp).distanceTo(wp(found.lLeg));
  found.shinL=wp(found.lLeg).distanceTo(wp(found.lFoot));
  found.thighR=wp(found.rUp).distanceTo(wp(found.rLeg));
  found.shinR=wp(found.rLeg).distanceTo(wp(found.rFoot));
  procLoco.footQ={l:found.lFoot.getWorldQuaternion(new THREE.Quaternion()),
                  r:found.rFoot.getWorldQuaternion(new THREE.Quaternion())};
  procLoco.captureYaw=player.rotation.y;
  procLoco.bones=found;
  return found;
}
function procStairInfo(){
  if(!indoor||indoor.mode!=="building"||!bState||!bState.stairs)return null;
  var lx=player.position.x-IN.x, lz=player.position.z-IN.z;
  var S=bState.stair, FH=FLOOR_H;
  for(var i=0;i<bState.stairs.length;i++){
    var st=bState.stairs[i], u=(lx-st.x0)*st.dir;
    if(u<S.entry-.05||u>S.entry+S.run+.05)continue;
    if(Math.abs(lz)<.30)continue;
    var side=lz>0?1:-1;
    var q=side>0?player.position.y:player.position.y-FH/2;
    var baseY=Math.max(0,Math.min((bState.flights-1)*FH,Math.floor(q/FH+.001)*FH));
    return {ox:IN.x+st.x0,oz:IN.z,ux:st.dir,uz:0,lx:0,lz:1,
      entry:S.entry,tread:S.tread,riser:S.riser,run:S.run,risers:S.risers,
      fh:FH,baseY:baseY,side:side,
      lzMin:side>0?.42:-(Math.min(bState.D/2-.35,1.85)),
      lzMax:side>0?Math.min(bState.D/2-.35,1.85):-.42};
  }
  return null;
}
var _pq1=null,_pq2=null,_pv1=null,_pv2=null,_pv3=null,_pv4=null;
function procRotateBoneWorld(bone,qWorld){
  /* 把骨骼世界朝向左乘 qWorld, 再换回父级本地朝向 */
  var parentQ=bone.parent.getWorldQuaternion(_pq1);
  var boneQ=bone.getWorldQuaternion(_pq2);
  bone.quaternion.copy(parentQ.invert().multiply(qWorld).multiply(boneQ));
  bone.updateMatrixWorld(true);
}
function procAimBone(bone,fromPos,toPos,curChildPos){
  var cur=_pv1.subVectors(curChildPos,fromPos).normalize();
  var des=_pv2.subVectors(toPos,fromPos).normalize();
  var q=new THREE.Quaternion().setFromUnitVectors(cur,des);
  procRotateBoneWorld(bone,q);
}
function procSolveLeg(up,leg,foot,thigh,shin,target,pole){
  rigTrial.model.updateMatrixWorld(true);
  var H=up.getWorldPosition(new THREE.Vector3());
  var A=target.clone();
  var d=H.distanceTo(A), maxD=(thigh+shin)*.995;
  if(d>maxD)A.sub(H).multiplyScalar(maxD/d).add(H);
  if(d<.05)return;
  /* 膝盖位置: 余弦定理 + 朝 pole (身体前方) 弯 */
  var a=(thigh*thigh-shin*shin+d*d)/(2*d);
  var h=Math.sqrt(Math.max(0,thigh*thigh-a*a));
  var dir=A.clone().sub(H).normalize();
  var poleDir=pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
  if(poleDir.lengthSq()<.001)poleDir.set(0,0,1); else poleDir.normalize();
  var K=H.clone().addScaledVector(dir,a).addScaledVector(poleDir,h);
  procAimBone(up,H,K,leg.getWorldPosition(new THREE.Vector3()));
  var K2=leg.getWorldPosition(new THREE.Vector3());
  procAimBone(leg,K2,A,foot.getWorldPosition(new THREE.Vector3()));
}
function procSetFootFlat(foot,side,swingQ){
  var yawQ=new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0,1,0),player.rotation.y-procLoco.captureYaw);
  var desired=yawQ.multiply(procLoco.footQ[side].clone());
  if(swingQ!=null){ /* 摆动中脚尖微垂、落地前勾起, 不是整块砖平移 */
    var pitch=Math.sin(swingQ*Math.PI)*-.28;
    var right=new THREE.Vector3(-Math.cos(player.rotation.y),0,
      Math.sin(player.rotation.y));
    desired=new THREE.Quaternion().setFromAxisAngle(right,pitch).multiply(desired);
  }
  var parentQ=foot.parent.getWorldQuaternion(new THREE.Quaternion());
  foot.quaternion.copy(parentQ.invert().multiply(desired));
  foot.updateMatrixWorld(true);
}
function updateProcLoco(dt,spd,air){
  if(!rigTrial.on||!rigTrial.mixer)return;
  var stair0=procStairInfo();
  var target=procLoco.on?procBlendTarget(spd,air,stair0):0;
  /* 权重平滑跟随目标: 走→跑约 .3 秒淡出同 crossFade, 起跳更快
     淡出让跳跃动作接管, 落地/慢下来再淡入 */
  var _wk=1-Math.exp(-dt*(air?16:10));
  procLoco.weight+=(target-procLoco.weight)*_wk;
  if(Math.abs(target-procLoco.weight)<.01)procLoco.weight=target;
  var w=procLoco.weight;
  if(w<=.01){   /* 跑/跳/关开关: 纯 Mixamo, 停算规划器 */
    procLoco.plan=null; procLoco.lastPos=null;
    if(rigTrial.group)rigTrial.group.position.x=0;
    return;
  }
  var bones=procFindBones(); if(!bones)return;
  var t0=performance.now();
  var p=player.position;
  if(!procLoco.plan||!procLoco.lastPos||
     Math.hypot(p.x-procLoco.lastPos.x,p.z-procLoco.lastPos.z)>3){
    procLoco.plan=procFootInit(p.x,groundY(),p.z,player.rotation.y);
    procLoco.vel={x:0,z:0};
  }
  if(dt>.001&&procLoco.lastPos){
    var vx=(p.x-procLoco.lastPos.x)/dt, vz=(p.z-procLoco.lastPos.z)/dt;
    var k=1-Math.exp(-dt*14);
    procLoco.vel.x+=(vx-procLoco.vel.x)*k;
    procLoco.vel.z+=(vz-procLoco.vel.z)*k;
  }
  procLoco.lastPos={x:p.x,z:p.z};
  if(air)procLoco.wasAir=true;   /* 空中权重快速淡出, 落地重钉脚再淡入 */
  else if(procLoco.wasAir){
    procLoco.wasAir=false;
    procLoco.plan=procFootInit(p.x,groundY(),p.z,player.rotation.y);
  }
  var stair=stair0;
  var body={x:p.x,y:groundY(),z:p.z};
  procFootUpdate(procLoco.plan,Math.min(dt,.05),body,procLoco.vel,
    player.rotation.y,stair);
  /* 髋部: 按速度下沉 (腿够得着落脚点) + 重心倒向支撑脚 */
  var drop=(stair?.035:Math.min(.09,.03+spd*.009))*w;
  var stance=procLoco.plan.feet.filter(function(f){return !f.swing});
  var sway=(stance.length===1?stance[0].side*.022:0)*w;
  rigTrial.group.position.y+=-drop;
  rigTrial.group.position.x=sway;
  /* 过渡期先存 Mixamo 本帧腿骨姿势, IK 解完按权重 slerp 混合;
     权重满 1 时不存不混, 走路零额外开销 */
  var _legBones=null,_mixQ=null;
  if(w<.999){
    _legBones=[bones.lUp,bones.lLeg,bones.lFoot,
               bones.rUp,bones.rLeg,bones.rFoot];
    _mixQ=_legBones.map(function(b){return b.quaternion.clone()});
  }
  player.updateMatrixWorld(true);   /* IK 用本帧世界坐标, 不用上一帧渲染矩阵 */
  var fwd=new THREE.Vector3(Math.sin(player.rotation.y),0,
    Math.cos(player.rotation.y));
  var feet=procLoco.plan.feet;
  /* 脚踝在脚掌上方约 .16m (Mixamo 骨骼实测), 落脚点是鞋底 */
  procSolveLeg(bones.lUp,bones.lLeg,bones.lFoot,bones.thighL,bones.shinL,
    new THREE.Vector3(feet[0].x,feet[0].y+.16,feet[0].z),fwd);
  procSolveLeg(bones.rUp,bones.rLeg,bones.rFoot,bones.thighR,bones.shinR,
    new THREE.Vector3(feet[1].x,feet[1].y+.16,feet[1].z),fwd);
  procSetFootFlat(bones.lFoot,"l",feet[0].swing?feet[0].t/feet[0].dur:null);
  procSetFootFlat(bones.rFoot,"r",feet[1].swing?feet[1].t/feet[1].dur:null);
  if(_legBones)for(var _bi=0;_bi<_legBones.length;_bi++){
    var _ikQ=_legBones[_bi].quaternion.clone();
    _legBones[_bi].quaternion.copy(_mixQ[_bi]).slerp(_ikQ,w);
  }
  procLoco.ms+=(performance.now()-t0-procLoco.ms)*.05;
  procLoco.subAt-=dt;
  if(procLoco.subAt<=0){
    procLoco.subAt=.5;
    var sub=$("procSub"), plan=procLoco.plan;
    if(sub)sub.textContent=(stair?"楼梯上：能跑（上限 "+procStairSpeedCap().toFixed(2)+
        "m/s）· "+(spd>1.35?"一步两级":"一级一踏面")+"踩踏面中心":(w<.99?"走→跑过渡：IK 权重 "+
        Math.round(w*100)+"% 淡出交回 Mixamo 跑":"平地走：落脚规划+双骨 IK"))+
      " · 步频 "+(plan.cadence?plan.cadence.toFixed(1):"--")+"步/秒"+
      " · 步长 "+(plan.lastStepLen?plan.lastStepLen.toFixed(2):"--")+"m"+
      (plan.lastLandErr!=null?" · 踏面中心误差 "+(plan.lastLandErr*100).toFixed(1)+"cm":"")+
      " · 计算 "+procLoco.ms.toFixed(2)+"ms/帧。跑步跳跃上身仍 Mixamo，关掉回纯 Mixamo 对照";
  }
}

/* ============ 活人叠加层 (A513, 用户真机截图「跟僵尸一样」) ============
   根源: 绑骨开着时程序化人物整套隐藏, Mixamo 待机 clip 本身双臂
   直垂贴身、双腿直挺, 程序化那边写好的呼吸/重心/微晃全被盖住。
   不换 clip, 在 mixer+IK 之后按世界轴给骨骼叠一层小角度:
   待机呼吸起伏+重心微移+手臂离身微弯不同相微晃+头微动;
   走跑按双脚真实前后差反相放大摆臂+躯干扭转+上下起伏+转身扭转;
   原地跳单独一套: 蓄力双臂后摆、上升摆臂收腿、顶点收腿张臂、
   下落伸腿张臂找平衡、落地双臂前伸缓冲, 不带跑姿不前冲。
   动作轮盘的动作以前只动程序化人物 (绑骨时看不见), 一并叠到骨骼。
   轴约定 (面朝 fwd): 绕 right 正角=肢体前摆/肘膝前弯方向,
   躯干/头绕 right 负角=前倾低头; 绕 fwd 左臂正角/右臂负角=外展。 */
/*__actEnvPureStart*/
/* 动作包络 (2026-12-25 用户真机: 选了动作姿势几乎没变化): 旧版
   sin 包络峰值只在正中间一瞬, 2 秒动作大半时间幅度不到一半,
   手机小屏看就是没动。改梯形: .22 秒到位、保持到收尾前 .3 秒、
   平滑收回, 姿势一眼可辨且停得住。 */
function actEnvelope(t,dur){
  if(dur<=0||t<=0)return 0;
  if(t>=dur)return 0;
  var atk=Math.min(.22,dur*.3), rel=Math.min(.3,dur*.35);
  if(t<atk){var u=t/atk;return u*u*(3-2*u)}
  if(t>dur-rel){var v=(dur-t)/rel;return v*v*(3-2*v)}
  return 1;
}
/*__actEnvPureEnd*/
var _lifeQ=null,_lifeV1=null,_lifeV2=null;
function rigLifeOverlay(dt,spd,air){
  var bones=procFindBones();
  if(!bones||!bones.lArm||!bones.rArm)return;
  if(!_lifeQ){_lifeQ=new THREE.Quaternion();
    _lifeV1=new THREE.Vector3();_lifeV2=new THREE.Vector3()}
  rigTrial._lifeT=(rigTrial._lifeT||0)+dt;
  var t=rigTrial._lifeT, ry=player.rotation.y;
  var fwd=_lifeV1.set(Math.sin(ry),0,Math.cos(ry)).clone();
  var right=new THREE.Vector3(-Math.cos(ry),0,Math.sin(ry));
  var up=new THREE.Vector3(0,1,0);
  function rot(bone,axis,ang){
    if(!bone||!ang||Math.abs(ang)<.0004)return;
    procRotateBoneWorld(bone,_lifeQ.setFromAxisAngle(axis,ang));
  }
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  var ja=(typeof jumpAnim!=="undefined")?jumpAnim:{kind:"stand",pre:0,land:0};
  var vy=(typeof velY!=="undefined")?velY:0;
  var idleW=air?0:clamp(1-spd/.55,0,1);
  var breath=Math.sin(t*1.9), sway=Math.sin(t*.55);
  /* 转身扭转: 朝向变化率平滑后叠到躯干, 转弯身体先扭过去 */
  var dyaw=Math.atan2(Math.sin(ry-(rigTrial._lifeYaw==null?ry:rigTrial._lifeYaw)),
    Math.cos(ry-(rigTrial._lifeYaw==null?ry:rigTrial._lifeYaw)));
  rigTrial._lifeYaw=ry;
  var turnRate=dt>.001?clamp(dyaw/dt,-3,3):0;
  rigTrial._turnS=(rigTrial._turnS||0)+
    (turnRate-(rigTrial._turnS||0))*Math.min(1,dt*7);
  var turnS=rigTrial._turnS;
  /* A264 整套骨骼动画收口: 走/跑/跳的摆臂、扭腰、髋部摆动、上下
     起伏全由 Mixamo clip 自己给, 程序化不再按脚差叠任何一层——
     双层同驱正是胳膊斜举、身体发飘的根源。程序化只剩待机小幅
     呼吸, 以及没有 clip 的轮盘动作/骑行姿势期间接管。 */
  /* 动作轮盘包络 */
  var act=(typeof __actAnim!=="undefined")?__actAnim:null;
  var ak=act?actEnvelope(act.t,act.dur):0;
  var actId=act?act.id:null;
  /* 蓄力/落地量 (与整身下沉同一信号) */
  var sq=0,sqPre=false;
  if(!air&&ja.pre>0){sq=Math.sin((1-ja.pre/Math.max(ja.preDur,.01))*Math.PI*.5);sqPre=true}
  else if(!air&&ja.land>0)sq=Math.sin(Math.min(1,ja.land/Math.max(ja.landDur,.01))*Math.PI)*(ja.landAmt||.6);
  var standJump=ja.kind==="stand";
  /* ---- 躯干/头 ---- */
  var spine=bones.spine2||bones.spine1||bones.spine;
  /* A262 整套骨骼动画 (用户拍板按恶霸鲁尼): 待机/走/跑/跳全播
     Mixamo clip, 程序化只做小幅呼吸, 不再叠摆臂/扭腰/收腿抢
     胳膊控制权——双层同驱就是右臂斜举不对称的根源。动作轮盘/
     攻击没有 clip, 姿势叠加只在动作期间接管。 */
  var torPitch=-(0.012+breath*.014)*idleW;
  var torYaw=sway*.02*idleW;
  var torRoll=sway*.012*idleW;
  if(air&&standJump)torPitch+=-(vy>0?.06:.15);
  if(sq>0&&standJump)torPitch-=sqPre?.17*sq:.19*sq;
  if(actId==="stretch")torPitch+=.16*ak;
  /* 出拳冲击曲线: 先反扭蓄力(.09s)再猛扭出拳, 收招回正;
     梯形包络套拳上就是僵硬的举着手 */
  var _pk=0;
  if(act&&(actId==="punch"||actId==="punchL"||actId==="push")){
    var _pt=act.t/act.dur;
    _pk=_pt<.18?-0.55*Math.sin(_pt/.18*Math.PI*.5)
      :Math.sin(Math.min(1,(_pt-.18)/.82)*Math.PI);
  }
  if(actId==="punch")torYaw+=.5*_pk;
  if(actId==="punchL")torYaw-=.5*_pk;
  if(actId==="push")torPitch-=.34*_pk;
  if(actId==="lean")torPitch-=.22*ak;
  if(actId==="dodge")torRoll+=.5*ak;
  if(actId==="legpress")torPitch-=.45*ak;
  if(actId==="lie")torPitch+=1.25*ak;
  if(actId==="pushup")torPitch-=(.95+Math.sin(act.t*6)*.12)*ak;
  if(actId==="confess")torPitch-=.18*ak;
  if(actId==="hurt")torPitch+=.5*ak;   /* A262 被推后仰 */
  rot(spine,right,torPitch); rot(spine,up,torYaw); rot(spine,fwd,torRoll);
  var headPitch=Math.sin(t*.61)*.03*idleW;
  var headYaw=Math.sin(t*.37)*.045*idleW;
  if(air&&standJump)headPitch+=vy>1?.07:(vy<-1.5?-.11:0);
  if(actId==="nod")headPitch-=.42*ak;
  if(actId==="shake")headYaw+=Math.sin(act.t*9)*.45*ak;
  if(actId==="phone"||actId==="drink")headPitch-=.34*ak;
  if(actId==="yawn")headPitch+=.2*ak;
  if(actId==="heart")headPitch+=.16*ak;   /* A726 抬头看头顶的大心 */
  rot(bones.head,right,headPitch); rot(bones.head,up,headYaw);
  rot(bones.head,fwd,Math.sin(t*.47)*.03*idleW);
  /* ---- 手臂 (A264): 待机/走/跑/跳一律零叠加, 胳膊完全归整套
     骨骼动画; 只有轮盘动作 (ak>0) 和骑行扶把才接管, 动作一结束
     目标角归零、快速收回 clip 姿势, 不斜举残留。 ---- */
  var aLp=0,aRp=0,aLab=0,aRab=0,eLp=0,eRp=0,eLab=0,eRab=0;
  if(ak>0){
    /* A726 挥手摆动改绕 fwd 轴左右摆 (同程序化肘 z 轴), 旧版绕
       right 轴前后扇像招手叫人; 比心不在这里叠角, 见下方瞄准 */
    if(actId==="wave"){aRp+=2.45*ak;eRp+=.18*ak;
      eRab+=Math.sin(act.t*14)*.45*ak;aRab-=.25*ak}
    else if(actId==="stretch"){aLp+=2.9*ak;aRp+=2.9*ak;aLab+=.3*ak;aRab-=.3*ak}
    else if(actId==="point"){aRp+=1.45*ak}
    else if(actId==="grab"){aRp+=1.25*ak;eRp+=.55*ak;aLp-=.35*ak}
    else if(actId==="thumb"){aRp+=.85*ak;eRp+=1.6*ak}
    else if(actId==="yawn"){aRp+=.85*ak;eRp+=2.35*ak}   /* A726 手掌回嘴前, 不上头顶 */
    else if(actId==="phone"||actId==="drink"){aRp+=1.05*ak;eRp+=1.35*ak}
    else if(actId==="selfie"){aRp+=1.55*ak;eRp+=.3*ak}
    else if(actId==="push"){aLp+=1.55*_pk;aRp+=1.55*_pk;eLp+=.15*_pk;eRp+=.15*_pk}
    else if(actId==="punch"){aRp+=1.62*_pk;aLp-=.55*_pk;eRp-=.1*_pk;eLp+=.7*_pk}
    else if(actId==="punchL"){aLp+=1.62*_pk;aRp-=.55*_pk;eLp-=.1*_pk;eRp+=.7*_pk}
    else if(actId==="lean"){aLp-=.45*ak;aRp-=.45*ak}
    else if(actId==="lie"){aLp+=2.6*ak;aRp+=2.6*ak;aLab+=.5*ak;aRab-=.5*ak}
    else if(actId==="pushup"){aLp+=1.5*ak;aRp+=1.5*ak;eLp+=(.5+Math.sin(act.t*6)*.45)*ak;eRp+=(.5+Math.sin(act.t*6)*.45)*ak}
    else if(actId==="confess"){aLp+=.9*ak;aRp+=.9*ak;eLp+=.5*ak;eRp+=.5*ak}
    else if(actId==="umbrella"){aRp+=2.3*ak;eRp+=.35*ak}
    else if(actId==="crouch"||actId==="sit"){aLp+=.75*ak;aRp+=.75*ak;eLp+=.25*ak;eRp+=.25*ak}
    else if(actId==="dodge"){aLp+=.5*ak;aRp+=.5*ak;aLab+=.85*ak;aRab-=.85*ak}
    else if(actId==="legpress"){aLp+=1.15*ak;aRp+=1.15*ak}
    else if(actId==="nod"||actId==="shake"){aLp+=.18*ak;aRp+=.18*ak}
    else if(actId==="hurt"){aLp+=1.15*ak;aRp+=1.15*ak;eLp+=.55*ak;eRp+=.55*ak}
    else if(actId==="block"){aLp+=1.0*ak;aRp+=1.0*ak;eLp+=2.05*ak;eRp+=2.05*ak;
      aLab+=.18*ak;aRab-=.18*ak}
  }
  /* A516 骑行姿势叠骨骼: 扶把/踩踏/电动车脚踏板 */
  var _riding=(typeof __ride!=="undefined"&&__ride.bike)?__ride.bike:null;
  if(_riding){
    aLp=.85;aLab=.3;eLp=.38;
    /* A552 骑行单手动作: 挥手/指路/点赞右手离把, 左手扶把;
       旧版扶把角整组覆盖, 动作做了也看不见 */
    if(!(ak>0&&(actId==="wave"||actId==="thumb"||actId==="point"))){
      aRp=.85;aRab=-.3;eRp=.38;
    }
    torPitch=-.2;
    rot(spine,right,-.12);
  }
  /* 六个手臂角统一低通: 动作到位约 .1 秒跟上不拖泥, 待机/走路
     的小抖动被吃掉, 胳膊不再一帧一跳 */
  var _sm=rigTrial._armSm||(rigTrial._armSm={aLp:0,aRp:0,aLab:0,aRab:0,eLp:0,eRp:0,eLab:0,eRab:0});
  if(_sm.eLab==null){_sm.eLab=0;_sm.eRab=0}   /* A726 旧平滑器补肘外展通道 */
  /* A263 动作结束胳膊快速收回骨骼动画并吸附归零: 旧版慢衰减,
     挥手/指方向后右臂斜举着好一会儿才放下, 看着像卡住 */
  var _sk=1-Math.exp(-dt*((ak>0||_riding)?14:22));
  _sm.aLp+=(aLp-_sm.aLp)*_sk; _sm.aRp+=(aRp-_sm.aRp)*_sk;
  _sm.aLab+=(aLab-_sm.aLab)*_sk; _sm.aRab+=(aRab-_sm.aRab)*_sk;
  _sm.eLp+=(eLp-_sm.eLp)*_sk; _sm.eRp+=(eRp-_sm.eRp)*_sk;
  _sm.eLab+=(eLab-_sm.eLab)*_sk; _sm.eRab+=(eRab-_sm.eRab)*_sk;
  if(!(ak>0)&&!_riding)for(var _ak2 in _sm)if(Math.abs(_sm[_ak2])<.012)_sm[_ak2]=0;
  rot(bones.lArm,right,_sm.aLp); rot(bones.lArm,fwd,_sm.aLab);
  rot(bones.lFore,right,_sm.eLp); rot(bones.lFore,fwd,_sm.eLab);
  rot(bones.rArm,right,_sm.aRp); rot(bones.rArm,fwd,_sm.aRab);
  rot(bones.rFore,right,_sm.eRp); rot(bones.rFore,fwd,_sm.eRab);
  /* A726 绑骨比心: 不叠角度 (clip 待机双臂本就不完全对称, 叠同角
     还是「一高一低」, 用户真机截图), 改世界坐标瞄准——双肘目标
     按身体中线镜像同高 (肩宽外 1.62 倍、肩上 .27m), 双手共同瞄
     头顶上方中线一点 (肩上 .50m、微前 .09m), 前臂瞄该点腕部
     自然短一截、指尖正好相接。按包络 ak 从 clip 姿势 slerp:
     保持段 ak=1 严格镜像, 收招 blend 回 clip。尺寸按实测肩宽
     缩放, 捏身高大小都成立。 */
  if(actId==="heart"&&ak>0&&bones.lFore&&bones.rFore&&
     bones.lHand&&bones.rHand&&typeof procAimBone==="function"){
    rigTrial.model.updateMatrixWorld(true);
    var _sL=bones.lArm.getWorldPosition(new THREE.Vector3());
    var _sR=bones.rArm.getWorldPosition(new THREE.Vector3());
    var _C=_sL.clone().add(_sR).multiplyScalar(.5);
    var _halfW=Math.max(.13,_sL.distanceTo(_sR)/2), _hsc=_halfW/.205;
    var _meet=_C.clone().addScaledVector(up,.5*_hsc)
      .addScaledVector(fwd,.09*_hsc);
    var _aim=function(bone,from,to,child){
      var q0=bone.quaternion.clone();
      procAimBone(bone,from,to,child.getWorldPosition(new THREE.Vector3()));
      var q1=bone.quaternion.clone();
      bone.quaternion.copy(q0).slerp(q1,ak);
      bone.updateMatrixWorld(true);
    };
    [[bones.lArm,bones.lFore,bones.lHand,_sL],
     [bones.rArm,bones.rFore,bones.rHand,_sR]].forEach(function(sd){
      var sgn=(sd[3].clone().sub(_C).dot(right)>=0)?1:-1;
      var elbow=_C.clone().addScaledVector(right,sgn*1.62*_halfW)
        .addScaledVector(up,.27*_hsc).addScaledVector(fwd,.04*_hsc);
      _aim(sd[0],sd[3],elbow,sd[1]);
      _aim(sd[1],sd[1].getWorldPosition(new THREE.Vector3()),_meet,sd[2]);
    });
  }
  /* ---- 腿: 只在原地跳/落地/蹲坐时叠, 走跑交回 clip 与楼梯 IK ---- */
  var legFree=!(typeof procLoco!=="undefined"&&procLoco.weight>.5&&!air);
  if(false&&legFree&&air&&standJump){
    var wR2=clamp((vy-.4)/2.6,0,1), wF2=clamp((-vy-.7)/2.6,0,1);
    var wA2=Math.max(0,1-Math.max(wR2,wF2));
    var hip=.45*wR2+.62*wA2+.24*wF2, knee=-(.8*wR2+1.05*wA2+.42*wF2);
    rot(bones.lUp,right,hip); rot(bones.rUp,right,hip*.92);
    rot(bones.lLeg,right,knee); rot(bones.rLeg,right,knee*.92);
    rot(bones.lUp,fwd,.07); rot(bones.rUp,fwd,-.07);   /* 双脚分开一点不并死 */
  }else if(false&&legFree&&sq>0&&standJump){
    rot(bones.lUp,right,.34*sq); rot(bones.rUp,right,.34*sq);
    rot(bones.lLeg,right,-.62*sq); rot(bones.rLeg,right,-.62*sq);
  }
  if(_riding){
    var _pd=__ride.pedal, _ps=Math.sin(_pd), _pc=Math.cos(_pd);
    if(_riding.ebike){
      rot(bones.lUp,right,.62); rot(bones.rUp,right,.62);
      rot(bones.lLeg,right,-.8); rot(bones.rLeg,right,-.8);
    }else{
      rot(bones.lUp,right,.58+_ps*.34); rot(bones.rUp,right,.58-_ps*.34);
      rot(bones.lLeg,right,-(.72+_pc*.34)); rot(bones.rLeg,right,-(.72-_pc*.34));
    }
    rot(bones.lUp,fwd,.1); rot(bones.rUp,fwd,-.1);
  }
  if(ak>0&&(actId==="crouch"||actId==="sit")){
    rot(bones.lUp,right,.95*ak); rot(bones.rUp,right,.95*ak);
    rot(bones.lLeg,right,-1.0*ak); rot(bones.rLeg,right,-1.0*ak);
    if(rigTrial.group)rigTrial.group.position.y-=.3*ak;
  }
  if(ak>0&&actId==="legpress")rot(bones.rUp,right,1.05*ak);
  /* ---- 重心 (A264): 只留待机呼吸微移; 走跑起伏与髋部摆动归 clip,
     不再按脚差叠, 免得整身发飘 ---- */
  if(rigTrial.group){
    rigTrial.group.position.x+=sway*.02*idleW;
    rigTrial.group.position.y+=breath*.007*idleW;
  }
  rot(bones.hips,fwd,sway*.028*idleW);
}

function setProcLoco(on,quiet){
  procLoco.on=!!on; window.__procLocoOn=procLoco.on;
  var st=$("procSt");
  if(st)st.textContent=on?"开":"关";
  /* 说明跟状态走 (A571): 旧版打开后小字还写着「默认关…
     打开才叠」, 恢复存档开着时更对不上 */
  var sub=$("procSub");
  if(sub)sub.textContent=on?
    "已开：走路和上下楼梯腿部落脚规划+双骨 IK、楼梯能跑一步两级踩踏面中心；平地跑步跳跃上身始终 Mixamo。点一下关掉回纯骨骼动画":
    "已关：走路楼梯也回纯 Mixamo 动作。打开后走路和上下楼梯腿部落脚规划+双骨 IK、楼梯能跑一步两级踩踏面中心；平地跑步跳跃上身始终 Mixamo";
  if(on){
    /* 静默恢复不抢绑骨偏好 (A571): 存档里 proc 开+rig 关
       是用户先开程序化再关绑骨的合法组合, 恢复时强开绑骨
       会把刚恢复的 rig 关盖掉; 手动打开才顺带开绑骨 */
    if(!quiet&&!rigTrial.on)setRigTrial(true);
    procLoco.plan=null; procLoco.lastPos=null; procLoco.bones=null;
    if(!quiet)toast("程序化行走",
      "走路和上下楼梯腿部落脚规划+双骨 IK，楼梯也能跑（上限2.24m/s保证规划跟得上，一步两级仍踩踏面中心，上身跑姿）；平地跑步、跳跃和上身仍 Mixamo 原样，走→跑平滑衔接。暂停菜单这行有步频/步长/踏面误差/耗时。");
  }
  /* 关不硬切: 权重在 updateProcLoco 里平滑淡出到纯 Mixamo */
}
if($("btnProc"))$("btnProc").onclick=function(){
  var _menu=typeof mode!=="undefined"&&mode==="menu", _want=!procLoco.on;
  /* 主菜单打开程序化只改偏好 (A572): 静默套, 不顺带把绑骨
     模型加载进菜单背景、不弹游戏里才看得见的长提示; 绑骨
     偏好跟着开 (与游戏里手动打开同一组合), 进游戏再上身 */
  setProcLoco(_want,_menu);
  if(_menu&&_want&&typeof rigTrial!=="undefined"){
    rigTrial.userOff=false;
    var _rs2=$("rigSt"); if(_rs2)_rs2.textContent="开";
  }
  if(window.__uiPrefsChanged)window.__uiPrefsChanged()};   /* A571 开没开下次打开也记得 */


/* ============ 教学楼深度层 (2026-12-23 立德楼样板→三栋推广, 默认开) ============
   GLB 教学楼已有三层深度(内墙 z≈-65.1 / 走廊凹进 2.35m / 柱列栏板
   z≈-62.8, Blender 实测构件坐标), 但表面是平板盒子: 柱子无柱头柱础、
   栏板整面平板、窗玻璃与框齐平、走廊顶无横梁——斜 45° 看就是平面感。
   深度层在这三层上叠真实进深构件(全部实例化盒子, 按材质分桶):
   柱头/颈环/柱础/柱面凹槽、走廊横梁、板边线脚+阴影缝、栏板凹框+
   竖向凹槽(内外两面)、窗洞深框(框深 0.24m)+阴影缝+窗帘+窗台滴水、
   门洞深框+门槛+班牌(只立德楼, 另两栋班级分布未确证不挂)、内墙分缝、
   北立面窗深框+米白竖鳍、檐口瓦当+天沟+落水管。
   三栋同型教学楼(z=-72/-104/-136)共用同一批实例化构件, 按 32m 网格
   分块剔除 (A24, 见 buildLideSample 尾部);
   逐栋避让: 南面连廊口(第二/三栋)、北面连廊口(立德/第二栋)不糊窗框
   竖鳍栏板柱饰, 一楼入口跨留空(立德 x≈26, 另两栋 x≈28)。
   默认开; 暂停菜单可关掉同机位对比, 压力档复制 4/16 倍测网页上限。
   验收: 五机位(南院落45°/三楼走廊45°/北立面45°/东山墙45°/第二栋院落)
   同机位开/关对比, 量化看行内副标题(实例/三角/draw/P50)。 */
/* __lideStart */
function buildLideSample(){
  var B={white:[],cream:[],dark:[],red:[],grey:[],curtain:[],green:[],pale:[],
         stain:[]};   /* A726 立德楼精细样板水痕/污渍色 */
  function put(k,x,y,z,sx,sy,sz){B[k].push([x,y,z,sx,sy,sz])}
  var FH=3.7, units=[4,13.6,23.2,32.8,42.4,52];
  var cols=[-3.75]; for(var cx=-0.8;cx<=56.81;cx+=4.8)cols.push(Math.round(cx*10)/10);
  cols.push(59.75);
  var blds=[{dz:0,entX:26,sBridge:false,nBridge:true,plaque:true},
            {dz:-32,entX:28,sBridge:true,nBridge:true,plaque:false},
            {dz:-64,entX:28,sBridge:true,nBridge:false,plaque:false}];
  blds.forEach(function(bd){
  var dz=bd.dz;
  var wallZ=-65.18+dz, colZ=-62.9+dz, railZ=-62.82+dz;
  for(var fi=0;fi<5;fi++){
    var Y=fi*FH;
    /* 板边线脚 + 阴影缝 (每层走廊楼板前缘) */
    put("white",28,Y+FH-.04,-62.74+dz,64.4,.14,.08);
    put("dark",28,Y+FH-.16,-62.76+dz,64.4,.07,.05);
    /* 内墙横向分缝线脚 */
    put("cream",28,Y+FH-.62,wallZ+.06,64,.09,.06);
    /* 柱列: 柱头/颈环/柱础/柱面凹槽 + 横梁 (南连廊口正中柱饰去掉) */
    cols.forEach(function(x){
      if(bd.sBridge&&x===-0.8)return;
      put("white",x,Y+FH-.52,colZ,.68,.17,.68);          /* 柱头 */
      put("cream",x,Y+FH-.72,colZ,.6,.1,.6);             /* 颈环 */
      put("grey",x,Y+.12,colZ,.66,.24,.66);              /* 柱础 */
      put("dark",x-.17,Y+FH/2,colZ+.265,.045,FH-1.05,.03); /* 柱面凹槽 */
      put("dark",x+.17,Y+FH/2,colZ+.265,.045,FH-1.05,.03);
      put("white",x,Y+FH-.34,-64.05+dz,.26,.36,2.3);    /* 走廊横梁: 凹进节奏 */
    });
    /* 栏板凹框: 内外两面框 + 竖向凹槽 (一楼入口跨/南连廊口留空) */
    for(var bi=1;bi<cols.length-2;bi++){
      var bx=(cols[bi]+cols[bi+1])/2;
      if(bd.sBridge&&bx<3)continue;
      if(fi===0&&Math.abs(bx-bd.entX)<2.6)continue;
      [railZ+.1,railZ-.1].forEach(function(z){
        put("red",bx,Y+1.06,z,4.3,.1,.05);
        put("red",bx,Y+.14,z,4.3,.1,.05);
        put("red",bx-2.1,Y+.6,z,.1,1.02,.05);
        put("red",bx+2.1,Y+.6,z,.1,1.02,.05);
      });
      for(var gi=-4;gi<=4;gi++)
        put("dark",bx+gi*.46,Y+.6,railZ+.085,.04,.84,.03);
      put("dark",bx,Y+1.16,railZ+.06,4.3,.06,.04);       /* 压顶下阴影缝 */
    }
    /* 教室窗/门: 窗洞深框 + 阴影缝 + 窗帘 + 窗台 (南连廊口西开间不糊窗) */
    units.forEach(function(ux){
      var sWin=!(bd.sBridge&&ux===4);
      if(!sWin){/* 连廊口: 只留东侧前门深框, 见下方门洞 */ }
      else if(fi===0){
        [-1.7,1.7].forEach(function(off){
          var wx=ux+off, wy=Y+1.78;
          put("dark",wx,wy,wallZ+.02,1.31,1.51,.05);
          put("green",wx,wy+.72,wallZ+.12,1.27,.1,.24);
          put("green",wx,wy-.72,wallZ+.12,1.27,.1,.24);
          put("green",wx-.6,wy,wallZ+.12,.1,1.35,.24);
          put("green",wx+.6,wy,wallZ+.12,.1,1.35,.24);
          put("grey",wx,wy-.8,wallZ+.14,1.45,.09,.34);
        });
      }else{
        var wy2=Y+1.88;
        put("dark",ux,wy2,wallZ+.02,4.66,2.18,.05);      /* 洞口阴影 */
        put("green",ux,wy2+1.0,wallZ+.12,4.62,.12,.24);  /* 深框四边 */
        put("green",ux,wy2-1.0,wallZ+.12,4.62,.12,.24);
        put("green",ux-2.26,wy2,wallZ+.12,.12,1.92,.24);
        put("green",ux+2.26,wy2,wallZ+.12,.12,1.92,.24);
        [-1.47,0,1.47].forEach(function(off)
          {put("green",ux+off,wy2,wallZ+.1,.09,1.92,.12)});   /* 竖梃凸出玻璃面 */
        put("green",ux,wy2+.42,wallZ+.1,4.4,.08,.12);         /* 横梃 */
        put("grey",ux,Y+.85,wallZ+.15,4.8,.1,.36);            /* 窗台 */
        put("dark",ux,Y+.78,wallZ+.2,4.8,.045,.06);           /* 滴水缝 */
        [-1.78,1.78].forEach(function(off){                    /* 窗帘: 两侧垂幅+褶 */
          put("curtain",ux+off,wy2,wallZ+.07,.72,1.78,.05);
          put("cream",ux+off-.18,wy2,wallZ+.1,.07,1.78,.04);
          put("cream",ux+off+.18,wy2,wallZ+.1,.07,1.78,.04);
        });
      }
      [-3.55,3.55].forEach(function(off){                      /* 门洞深框+门槛 */
        var dx=ux+off;
        if(bd.sBridge&&dx<2.95)return;                         /* 南连廊口不糊门框 */
        put("dark",dx,Y+1.06,wallZ+.02,1.24,2.3,.05);
        put("cream",dx,Y+2.2,wallZ+.1,1.2,.12,.2);
        put("cream",dx-.56,Y+1.06,wallZ+.1,.1,2.12,.2);
        put("cream",dx+.56,Y+1.06,wallZ+.1,.1,2.12,.2);
        put("grey",dx,Y+.035,wallZ+.28,1.3,.07,.56);
      });
      if(bd.plaque){                                           /* 班牌只立德楼 */
        put("red",ux+4.32,Y+1.72,wallZ+.08,.34,.44,.06);
        put("white",ux+4.32,Y+1.72,wallZ+.12,.26,.36,.03);
      }
      /* 北立面窗: 深框 + 米白竖鳍 (北连廊口西开间不糊, 免竖鳍横在口上) */
      if(bd.nBridge&&ux===4)return;
      var nz=-78.82+dz, ny=Y+1.88;
      put("dark",ux,ny,nz+.06,4.86,2.18,.05);
      put("green",ux,ny+1.0,nz-.02,4.82,.12,.24);
      put("green",ux,ny-1.0,nz-.02,4.82,.12,.24);
      put("green",ux-2.36,ny,nz-.02,.12,1.92,.24);
      put("green",ux+2.36,ny,nz-.02,.12,1.92,.24);
      for(var fin=-3;fin<=3;fin++)
        put("cream",ux+fin*.64,ny,nz-.1,.09,1.92,.1);
      put("grey",ux,Y+.85,nz-.05,5.0,.1,.36);
    });
    /* 内墙竖向分缝 (开间界; 南连廊口那道去掉) */
    units.forEach(function(ux){
      if(bd.sBridge&&ux===4)return;
      put("dark",ux-4.8,Y+FH/2,wallZ+.03,.05,FH,.04)});
  }
  /* 四角隅石 + 檐口瓦当/天沟 + 落水管 */
  [[-4.02,-65.3],[60.02,-65.3],[-4.02,-78.7],[60.02,-78.7]].forEach(function(c){
    for(var qi=0;qi<12;qi++)
      put(qi%2?"cream":"white",c[0],.8+qi*1.5,c[1]+dz,.34,.72,.34);
  });
  [-64.68,-79.32].forEach(function(z0){
    var z=z0+dz;
    put("grey",28,18.6,z,65.2,.15,.2);
    for(var tx=-4;tx<=60;tx+=.32)put("dark",tx,18.76,z,.24,.1,.3);
  });
  [-3.6,59.6].forEach(function(x){
    put("grey",x,9.1,-63.15+dz,.13,18.2,.13);
    for(var pi=0;pi<5;pi++)put("dark",x,1.2+pi*3.7,-63.15+dz,.2,.09,.2);
  });
  });   /* blds 三栋共用同一批实例化网格 */

  /* ===== 深度层第二批 (2026-12-23): 实验楼/宿舍/行政楼/两馆/食堂 =====
     平面图开窗法, 不用 CSG: 洞口位置按各栋平面开间参数排 (与 Blender
     build_assets.py 的 win()/generic() 同一张参数表: 开间宽/窗洞尺寸/
     入口跨留空), 深度靠洞口侧壁进深 + 深框 + 窗台 + 壁柱/阳台侧板
     这些实体构件叠出来, 不做布尔切割。构件坐标逐栋对 GLB 墙面:
     墙面位置 = 楼体中心 ± 半进深, 玻璃面在墙外 0.08m, 深框前缘
     挑出墙面 0.23m, 侧壁从墙面凹到玻璃面, 斜 45° 看洞口是真进深。
     避让: 入口跨、体育馆转角玻璃幕墙、两馆金字墙角、食堂四角塔、
     实验楼东山墙埋进东翼处, 都不糊构件。浴室外观/附楼用途未确证,
     本批不碰 (留白)。 */
  function FP(cx,cz,w,d,face){   /* 立面坐标: u 沿墙面 (s/n 面 +x, e/w 面 +z), out 向外 */
    return function(k,u,y,out,l,h,dep){
      if(face==="s")put(k,cx+u,y,cz+d/2+out,l,h,dep);
      else if(face==="n")put(k,cx+u,y,cz-d/2-out,l,h,dep);
      else if(face==="e")put(k,cx+w/2+out,y,cz+u,dep,h,l);
      else put(k,cx-w/2-out,y,cz+u,dep,h,l);
    };
  }
  /* 平面图开窗: 深框四边 + 洞口侧壁 (顶/两侧) + 窗台; opt: curtain/blinds/sillK/lite */
  function winDeep(F,k,u,y,ww,wh,opt){
    opt=opt||{};
    F(k,u,y+wh/2+.03,.13,ww+.26,.13,.2);
    F(k,u,y-wh/2-.03,.13,ww+.26,.13,.2);
    F(k,u-ww/2-.03,y,.13,.13,wh,.2);
    F(k,u+ww/2+.03,y,.13,.13,wh,.2);
    if(!opt.lite){
      F("dark",u,y+wh/2-.03,.02,ww,.07,.26);              /* 洞口顶侧壁 */
      F("dark",u-ww/2+.03,y,.02,.07,wh,.26);              /* 洞口左侧壁 */
      F("dark",u+ww/2-.03,y,.02,.07,wh,.26);              /* 洞口右侧壁 */
    }
    if(opt.sill!==false)F(opt.sillK||"grey",u,y-wh/2-.14,.16,ww+.42,.09,.38);
    if(opt.curtain)[-1,1].forEach(function(sd){
      F("curtain",u+sd*(ww/2-.3),y,.12,.52,wh-.14,.04);
      F("cream",u+sd*(ww/2-.3),y,.15,.07,wh-.14,.03);
    });
    if(opt.blinds)for(var bi=0;bi<opt.blinds;bi++)
      F("cream",u,y+wh/2-.28-bi*.2,.12,ww-.12,.07,.03);
  }
  function doorDeep(F,u,Y,dw){   /* 门洞深框: 门楣 + 两侧壁 (dw=门洞宽) */
    dw=dw||1.02;
    F("cream",u,Y+2.2,.1,dw+.22,.13,.22);
    F("cream",u-dw/2-.05,Y+1.06,.1,.11,2.14,.22);
    F("cream",u+dw/2+.05,Y+1.06,.1,.11,2.14,.22);
    F("grey",u,Y+.035,.26,dw+.3,.07,.52);
  }
  function quoins(x,z,hTop){  /* 四角隅石 (只挂露在外面的角) */
    for(var qi=0;qi*1.5+0.8<hTop;qi++)
      put(qi%2?"cream":"white",x,.8+qi*1.5,z,.34,.72,.34);
  }
  function gutterTiles(cx,cz,len,axis,y,off){  /* 檐口瓦当排 + 天沟, axis x/z */
    if(axis==="x"){
      put("grey",cx,y-.16,cz,len+.6,.14,.2);
      for(var tx=cx-len/2;tx<=cx+len/2;tx+=.36)put("dark",tx,y,cz,.24,.1,.3);
    }else{
      put("grey",cx,y-.16,cz,.2,.14,len+.6);
      for(var tz=cz-len/2;tz<=cz+len/2;tz+=.36)put("dark",cx,y,tz,.3,.1,.24);
    }
  }

  /* ---- 实验楼南北两栋 (同教学楼型, 46m/4 开间, 东山墙埋进东翼) ---- */
  function labDepth(cx,cz){
    var FH=3.7, wallS=cz+6.5, wallN=cz-6.5, colZ=cz+8.85;
    var units=[-14.4,-4.8,4.8,14.4], cols=[];
    for(var ci=0;ci<=8;ci++)cols.push(-19.2+ci*4.8);
    cols.push(-22.75,22.75);
    for(var fi=0;fi<5;fi++){
      var Y=fi*FH;
      put("white",cx,Y+FH-.04,colZ+.16,46.4,.14,.08);
      put("dark",cx,Y+FH-.16,colZ+.14,46.4,.07,.05);
      put("cream",cx,Y+FH-.62,wallS+.13,46,.09,.06);
      cols.forEach(function(ru){
        var x=cx+ru;
        if(fi===0&&ru===0)return;                          /* 入口跨柱一层让开 */
        put("white",x,Y+FH-.52,colZ,.68,.17,.68);
        put("cream",x,Y+FH-.72,colZ,.6,.1,.6);
        put("grey",x,Y+.12,colZ,.66,.24,.66);
        put("dark",x-.17,Y+FH/2,colZ+.265,.045,FH-1.05,.03);
        put("dark",x+.17,Y+FH/2,colZ+.265,.045,FH-1.05,.03);
        put("white",x,Y+FH-.34,wallS+1.2,.26,.36,2.3);    /* 走廊横梁 */
      });
      var bays=[-16.8,-12,-7.2,-2.4,2.4,7.2,12,16.8];
      bays.forEach(function(ru){
        if(fi===0&&Math.abs(ru)<2.6)return;                /* 一楼入口开口 */
        var bx=cx+ru;
        [colZ+.1,colZ-.1].forEach(function(z){
          put("red",bx,Y+1.06,z,4.3,.1,.05);
          put("red",bx,Y+.14,z,4.3,.1,.05);
          put("red",bx-2.1,Y+.6,z,.1,1.02,.05);
          put("red",bx+2.1,Y+.6,z,.1,1.02,.05);
        });
        for(var gi=-2;gi<=2;gi++)put("dark",bx+gi*.8,Y+.6,colZ+.085,.04,.84,.03);
      });
      [-21.4,21.4].forEach(function(ru){                   /* 两端楼梯间栏板凹框 */
        var bx=cx+ru;
        put("red",bx,Y+1.06,colZ+.1,2.5,.1,.05);
        put("red",bx,Y+.14,colZ+.1,2.5,.1,.05);
        put("red",bx-1.2,Y+.6,colZ+.1,.1,1.02,.05);
        put("red",bx+1.2,Y+.6,colZ+.1,.1,1.02,.05);
      });
      var Fs=FP(cx,cz,46,13,"s"), Fn=FP(cx,cz,46,13,"n");
      units.forEach(function(ru){
        if(fi===0)[-1.7,1.7].forEach(function(off)
          {winDeep(Fs,"dark",ru+off,Y+1.78,1.15,1.35,{})});
        else winDeep(Fs,"green",ru,Y+1.88,4.4,1.92,{curtain:true});
        [-3.55,3.55].forEach(function(off){doorDeep(Fs,ru+off,Y)});
        [-2.35,2.35].forEach(function(off)                 /* 北面窗对 (GLB 同位) */
          {winDeep(Fn,"dark",ru+off,Y+1.95,3.55,2.0,{})});
      });
      [-19.2,-9.6,0,9.6,19.2].forEach(function(ru)         /* 北面米白竖鳍 (开间界) */
        {put("cream",cx+ru,Y+FH/2,wallN-.18,.14,FH-.4,.3)});
      [-21.4,21.4].forEach(function(ru){
        winDeep(Fs,fi?"green":"dark",ru,Y+1.9,1.25,1.9,{lite:true});
        winDeep(Fn,"green",ru,Y+1.95,1.3,1.9,{lite:true});
      });
    }
    quoins(cx-23.02,wallS+.05,18.5);
    quoins(cx-23.02,wallN-.05,18.5);
    gutterTiles(cx,cz+7.07,46,"x",18.76);
    gutterTiles(cx,cz-7.07,46,"x",18.76);
    [wallS+.2,wallN-.2].forEach(function(z){               /* 西角落水管抱箍 */
      for(var pi=0;pi<5;pi++)put("dark",cx-23.2,1.2+pi*3.7,z,.2,.09,.2);
    });
  }
  labDepth(94,-136); labDepth(94,-104);
  /* 实验楼东翼: 东立面整排窗 + 西院落段窗, 洞口侧壁进深 */
  (function(){
    var Fe=FP(110.5,-120,13,45,"e"), Fw=FP(110.5,-120,13,45,"w");
    for(var fi=0;fi<5;fi++){
      var Y=fi*3.7;
      [-18,-12,-6,0,6,12,18].forEach(function(u)
        {winDeep(Fe,"green",u,Y+1.88,3.4,1.92,{curtain:true})});
      [-6,0,6].forEach(function(u)
        {winDeep(Fw,"green",u,Y+1.88,3.4,1.92,{curtain:true})});
      [-15,-9,-3,3,9,15].forEach(function(u)               /* 东面窗间竖鳍 */
        {put("cream",117.18,Y+1.88,-120+u,.3,1.92,.14)});
      put("dark",117.02,Y+3.5,-120,.08,.07,45.2);          /* 层带下阴影缝 */
      put("dark",103.98,Y+3.5,-120,.08,.07,45.2);
    }
    quoins(117.02,-142.55,18.5); quoins(117.02,-97.45,18.5);
    gutterTiles(117.57,-120,45,"z",18.76);
    gutterTiles(103.43,-120,45,"z",18.76);
  })();

  /* ---- 宿舍五栋: 北阳台侧板/栏杆中杆/空调格栅 + 南北窗洞进深 ---- */
  function dormDepth(cx,cz,w){
    var FH=3.3, n=Math.round(w/3.73), bw=w/n, zN=cz-7.25, zS=cz+7.25;
    var Fn=FP(cx,cz,w,14.5,"n"), Fs=FP(cx,cz,w,14.5,"s");
    for(var fi=0;fi<6;fi++){
      var Y=fi*FH;
      put("dark",cx,Y+FH-.2,zN-.06,w,.06,.1);              /* 层带下阴影缝 */
      put("dark",cx,Y+FH-.2,zS+.06,w,.06,.1);
      for(var c=0;c<n;c++){
        var u=-w/2+c*bw+bw/2;
        if(!(fi===0&&Math.abs(u)<2.6)){                    /* 北面入口跨留空 */
          /* 阳台侧板: 凹阳台两边实体侧壁, 斜看进深立住 */
          put("cream",cx+u-1.55,Y+.66,zN-.62,.1,1.32,1.3);
          put("cream",cx+u+.45,Y+.66,zN-.62,.1,1.32,1.3);
          doorDeep(Fn,u-.55,Y,1.5);                        /* 阳台玻璃门深框 */
          winDeep(Fn,"white",u+1.12,Y+1.67,1.15,1.5,{});
          if((fi*3+c)%4!==1){                              /* 空调外机格栅+托盘 */
            put("dark",cx+u+1.12,Y+.62,zN-.43,.7,.05,.04);
            put("dark",cx+u+1.12,Y+.34,zN-.43,.7,.05,.04);
          }
        }
        winDeep(Fs,"white",u,Y+1.67,1.15,1.5,{lite:true});
      }
    }
    [-1,1].forEach(function(sd){                           /* 端部半圆玻璃楼梯间竖梃 */
      for(var ai=-2;ai<=2;ai++){
        var a=ai*Math.PI/6;
        put("white",cx+sd*w/2+sd*Math.cos(a)*2.18,9.3,cz+Math.sin(a)*2.18,.09,17.4,.09);
      }
      put("cream",cx+sd*w/2,19.32,cz,4.85,.16,4.85);       /* 塔帽下压顶线脚 */
    });
    put("grey",cx,19.72,zN-.62,w+.8,.13,.18);              /* 檐下天沟 */
    put("grey",cx,19.72,zS+.62,w+.8,.13,.18);
  }
  dormDepth(26,82,56); dormDepth(26,118,56); dormDepth(92,118,50);
  dormDepth(92,152,56); dormDepth(-36,118,52);

  /* ---- 行政楼主楼+两翼: 窗洞进深+百叶+深灰竖鳍凹槽 ---- */
  function adminDepth(cx,cz,w,d,floors,face){
    var FH=3.9, h=floors*FH;
    [["s",w],["n",w],["e",d],["w",d]].forEach(function(fd){
      var faceName=fd[0], len=fd[1], F=FP(cx,cz,w,d,faceName);
      var n=Math.max(2,Math.round(len/3.85)), bw=len/n, main=(faceName===face);
      for(var fi=0;fi<floors;fi++){
        var Y=fi*FH;
        if(len>=20)F("dark",0,Y+FH-.2,.06,len,.06,.1);
        for(var c=0;c<n;c++){
          var u=-len/2+c*bw+bw/2;
          if(fi===0&&main&&Math.abs(u)<4.4)continue;       /* 入口跨留空 */
          winDeep(F,"dark",u+.28,Y+1.89,1.78,2.02,
            main?{blinds:3}:{lite:true});
          F("dark",u-bw/2+.26,Y+FH/2,.28,.06,FH-.5,.05);   /* 竖鳍面凹槽 */
        }
      }
      F("dark",0,h-.14,.08,len,.08,.12);                   /* 檐下阴影缝 */
    });
    quoins(cx-w/2-.02,cz-d/2-.02,h); quoins(cx+w/2+.02,cz-d/2-.02,h);
    quoins(cx-w/2-.02,cz+d/2+.02,h); quoins(cx+w/2+.02,cz+d/2+.02,h);
  }
  adminDepth(50,8,18,30,9,"e");
  adminDepth(54,-16,24,15,7,"s");
  adminDepth(54,32,24,15,7,"n");

  /* ---- 艺术馆/体育馆: 壁柱柱头柱础 + 窄高窗深框 + 檐下齿饰 ---- */
  function hallDepth(cx,cz,w,d,isGym){
    var h=12;
    [["s",w],["n",w],["e",d],["w",d]].forEach(function(fd){
      var faceName=fd[0], len=fd[1], F=FP(cx,cz,w,d,faceName);
      var n=Math.max(3,Math.round(len/5.6)), bw=len/n;
      for(var c=0;c<n;c++){
        var u=-len/2+c*bw+bw/2, pu=-len/2+c*bw;
        /* 米黄壁柱: 柱头/柱础/柱面凹槽 (西面正中是入口, 不加柱础挡门) */
        if(!(faceName==="w"&&Math.abs(pu)<.1)){
          F("cream",pu,h-1.02,.16,.58,.24,.36);
          F("grey",pu,.62,.16,.58,1.24,.36);
          F("dark",pu,h/2+.2,.29,.05,h-2.9,.04);
        }
        var skipWin=(faceName==="w"&&Math.abs(u)<4.6)||    /* 入口门廊 */
          (faceName==="w"&&u>11)||                          /* 西南金字/转角玻璃 */
          (faceName==="s"&&u<-len/2+7);                     /* 西南金字/转角玻璃 */
        if(!skipWin)[-1.05,1.05].forEach(function(off){
          winDeep(F,"white",u+off,5.55,1.12,7.0,{sillK:"grey"});
          [3.8,5.55,7.3].forEach(function(ty)              /* 窄高窗横梃挑出 */
            {F("white",u+off,ty,.16,1.24,.09,.12)});
        });
        winDeep(F,"dark",u,h-.72,bw*.72,.95,{sill:false,lite:true});
        [-.25,0,.25].forEach(function(fr)                  /* 檐下高窗竖鳍 */
          {F("cream",u+fr*bw,h-.72,.16,.09,.95,.14)});
      }
      for(var du=-len/2+.3;du<len/2;du+=.7)               /* 檐下齿饰排 */
        F("cream",du,h-.16,.12,.28,.24,.2);
      F("dark",0,1.28,.1,len,.08,.14);                     /* 基座上阴影缝 */
    });
  }
  hallDepth(98,-70,46,34,false);
  hallDepth(98,78,44,32,true);

  /* ---- 食堂: 大玻璃洞口进深 + 窗间壁柱 + 白板带阴影 ---- */
  (function(){
    var cx=-81,cz=80,FH=4.4;
    [["s"],["n"],["e"],["w"]].forEach(function(fd){
      var faceName=fd[0], F=FP(cx,cz,36,36,faceName);
      for(var fi=0;fi<3;fi++){
        var Y=fi*FH;
        F("dark",0,Y+FH-.44,.14,36.4,.07,.3);              /* 白板带下阴影缝 */
        for(var c=0;c<9;c++){
          var u=-16+c*4;
          if(Math.abs(u)>14)continue;                      /* 四角塔占位 */
          if(fi===0&&faceName==="e"&&u===0)continue;       /* 东入口 */
          winDeep(F,"dark",u,Y+FH/2-.1,3.38,2.9,{blinds:2});
        }
        [-14,-10,-6,-2,2,6,10,14].forEach(function(u)      /* 窗间米白壁柱 */
          {F("cream",u,Y+FH/2,.14,.3,FH-.7,.22)});
      }
      F("dark",0,13.06,.1,36,.08,.14);                     /* 檐下阴影缝 */
    });
    [[-16,-16],[16,-16],[-16,16],[16,16]].forEach(function(o){
      put("cream",cx+o[0],13.35,cz+o[1],4.9,.2,4.9);       /* 四角塔压顶线脚 */
      put("dark",cx+o[0],12.1,cz+o[1],4.78,.1,4.78);
    });
  })();

  /* ===== 深度层第三批 (2026-12-23 操场夜景照片逐栋对照) =====
     照片机位在操场看东: 教学楼西山墙/行政楼西面/宿舍北面同框。
     对照结论: ①教学楼西山墙不是整高竖玻璃条, 是每层白腰线+
     三扇小方窗(白框)+窗下空调, 顶层米黄/下层红砖/白檐口厚;
     ②行政楼西面大面积浅灰空墙, 只一两列窄窗, 没有东面的
     深灰竖鳍窗阵; ③宿舍每层白腰线明显, 南面窗下也有空调。
     只改照片确证的这三面, 其余立面不动; 山墙竖玻璃条用同色
     分层板盖掉 (GLB 不重导, 盖板即立面)。 */
  [-72,-104,-136].forEach(function(cz){
    var Fw=FP(28,cz,64,13.5,"w");
    for(var fi=0;fi<5;fi++){
      var Y=fi*3.7, bandK=fi===0?"grey":fi===4?"cream":"red";
      [-2.6,2.6].forEach(function(zo)              /* 盖掉整高竖玻璃条 */
        {put(bandK,-4.3,Y+1.85,cz+zo,.14,3.7,1.55)});
      if(fi<4){                                    /* 每层白腰线: 山墙+北面绕过去 */
        put("white",-4.22,Y+3.58,cz,.2,.34,13.9);
        put("white",28,Y+3.58,cz-6.9,64.4,.3,.2);
      }
      [-4.3,0,4.3].forEach(function(zo,idx){       /* 山墙小方窗+空调 */
        put("dark",-4.16,Y+1.95,cz+zo,.08,1.5,1.2);
        winDeep(Fw,"white",zo,Y+1.95,1.3,1.6,{});
        if((fi*3+idx)%2===0){
          put("white",-4.42,Y+.78,cz+zo+.95,.34,.58,.84);
          put("dark",-4.6,Y+.78,cz+zo+.95,.04,.4,.7);
        }
      });
    }
    [-6.55,6.55].forEach(function(zo)              /* 转角白竖条 */
      {put("white",-4.18,9.25,cz+zo,.24,18.5,.55)});
    put("white",-4.35,18.78,cz,.55,.6,14.7);       /* 厚白檐口 */
    put("white",28,18.78,cz-7.05,65.2,.6,.5);
    put("white",28,18.78,cz+7.05,65.2,.6,.5);
  });
  function adminWest(cx,cz,w,d,floors){            /* 行政楼西面: 浅灰空墙+窄窗列 */
    var westX=cx-w/2, panelX=westX-.34, FH=3.9;
    for(var fi=0;fi<floors;fi++){
      var Y=fi*FH;
      put("pale",panelX,Y+1.95,cz,.14,3.72,d-.4);
      [-d/4,d/4].forEach(function(off,ci){
        if(ci===1&&fi%2===0)return;                /* 第二列隔层才有窗 */
        put("dark",panelX-.1,Y+1.95,cz+off,.08,1.7,.72);
        put("white",panelX-.12,Y+1.02,cz+off,.2,.09,.95);
      });
    }
    put("grey",panelX-.06,floors*FH/2,cz-d/4+1.2,.06,floors*FH,.5);
    put("dark",westX-.2,floors*FH+.1,cz,.5,.22,d+.4);   /* 深色平顶压边 */
  }
  adminWest(50,8,18,30,9);
  adminWest(54,-16,24,15,7);
  adminWest(54,32,24,15,7);
  [[26,82,56],[26,118,56],[92,118,50],[92,152,56],[-36,118,52]].forEach(function(dm){
    var cx=dm[0],cz=dm[1],w=dm[2],FH=3.3,zN=cz-7.25,zS=cz+7.25;
    var n=Math.round(w/3.73), bw=w/n;
    for(var fi=0;fi<5;fi++){                       /* 每层白腰线 (照片最显眼) */
      var Y=fi*FH;
      put("white",cx,Y+FH-.14,zN-.12,w+.3,.3,.2);
      put("white",cx,Y+FH-.14,zS+.12,w+.3,.3,.2);
    }
    for(var fj=0;fj<6;fj++)for(var c=0;c<n;c++){   /* 南面窗下空调 */
      if((fj+c)%3===1)continue;
      var u=-w/2+c*bw+bw/2;
      put("white",cx+u+.75,fj*FH+.5,zS+.3,.84,.58,.36);
      put("dark",cx+u+.75,fj*FH+.5,zS+.5,.7,.4,.04);
    }
  });
  /* ===== A726 精细度样板: 只立德楼一栋 (用户拍板先样板后全校) =====
     深度层全校铺过后近看还是平面: 墙面整片平色、窗框只有一圈、
     屋顶边沿一刀切。样板只在立德楼 (z=-72) 再叠一层, 用户看行
     再推广: ①北墙砖纹分格板 (照片纹理 brick-pink/cream/block-
     grey 按楼层分色同既有分色带, 窗间墙+窗下/窗上墙分块贴,
     合并几何三份材质, 砖缝按真实米数) ②窗框外压条+窗台盖板
     端头 (南北两面) ③墙面分缝 (横向窗台线/窗顶线+竖向开间缝)
     ④女儿墙压顶分段+接缝+四角压顶石, 东山墙补腰线与檐口
     ⑤入口石材台面+防滑条+两侧矮墙+门洞收边 (教学楼敞开走廊
     直接进是照片确证, 不编雨棚门廊与抬高台阶) ⑥窗台下水痕+
     墙脚溅水污渍带。颜色全取既有色板/分色带, 不编新立面色;
     构件进同一批实例分块 (同格子零新增 draw), 砖纹板合并成
     3 个网格带包围球剔除。 */
  var fineMeshes=[], fineCount=0;
  /* A730 精细度全校铺开 (用户拍板不用管帧率全部做完): 样板
     立德楼那套 (窗框压条/窗台盖/墙面分缝/女儿墙压顶分段/
     入口台面/水痕污渍/北墙砖纹板) 参数化推广三栋教学楼,
     实验楼同型, 宿舍/行政/两馆/食堂补分缝压顶水痕入口台面,
     地面铺装砖缝。颜色全取既有色板, 不编新立面, 未确证的
     浴室/附楼照旧不碰。 */
  function teachFine(dz,entX){
    var wallZ=-65.18+dz, nz=-78.82+dz, czC=-72+dz;
    function fp(k,x,y,z,sx,sy,sz){put(k,x,y,z,sx,sy,sz);fineCount++}
    for(var fi=0;fi<5;fi++){
      var Y=fi*FH;
      [Y+.62,Y+3.08].forEach(function(gy){
        fp("dark",28,gy,wallZ+.1,64,.045,.03);
        fp("dark",28,gy,nz-.035,64,.045,.03);
      });
      if(fi===0){
        fp("stain",28,.22,wallZ+.1,64,.44,.025);
        fp("stain",28,.22,nz-.03,64,.44,.025);
      }
      units.forEach(function(ux){
        [-2.95,2.95].forEach(function(off)
          {fp("dark",ux+off,Y+FH/2,wallZ+.1,.04,FH,.03)});
        fp("dark",ux-4.8,Y+FH/2,nz-.035,.05,FH,.03);
        if(fi===0){
          [-1.7,1.7].forEach(function(off){
            var wx=ux+off, wy=Y+1.78;
            fp("green",wx,wy+.78,wallZ+.25,1.39,.07,.06);
            fp("green",wx,wy-.78,wallZ+.25,1.39,.07,.06);
            fp("green",wx-.66,wy,wallZ+.25,.07,1.5,.06);
            fp("green",wx+.66,wy,wallZ+.25,.07,1.5,.06);
            fp("cream",wx,wy-.86,wallZ+.16,1.55,.05,.42);
          });
        }else{
          var wy2=Y+1.88;
          fp("green",ux,wy2+1.06,wallZ+.25,4.78,.07,.06);
          fp("green",ux,wy2-1.06,wallZ+.25,4.78,.07,.06);
          fp("green",ux-2.36,wy2,wallZ+.25,.07,2.06,.06);
          fp("green",ux+2.36,wy2,wallZ+.25,.07,2.06,.06);
          fp("cream",ux,Y+.92,wallZ+.16,4.9,.05,.42);
          fp("grey",ux-2.48,Y+.85,wallZ+.15,.12,.12,.4);
          fp("grey",ux+2.48,Y+.85,wallZ+.15,.12,.12,.4);
          [-1.25,1.25].forEach(function(off)
            {fp("stain",ux+off,Y+.42,wallZ+.1,.2,.8,.02)});
        }
        var ny=Y+1.88;
        fp("green",ux,ny+1.06,nz-.16,4.98,.07,.06);
        fp("green",ux,ny-1.06,nz-.16,4.98,.07,.06);
        fp("green",ux-2.46,ny,nz-.16,.07,2.06,.06);
        fp("green",ux+2.46,ny,nz-.16,.07,2.06,.06);
        fp("cream",ux,Y+.92,nz-.06,5.1,.05,.42);
        [-1.3,1.3].forEach(function(off)
          {fp("stain",ux+off,Y+.42,nz-.045,.22,.8,.02)});
        [-3.55,3.55].forEach(function(off){
          fp("cream",ux+off,Y+2.3,wallZ+.22,1.34,.08,.08);
          fp("dark",ux+off,Y+.085,wallZ+.42,1.2,.03,.1);
        });
      });
      if(fi<4)fp("white",60.05,Y+3.58,czC,.18,.3,13.9);
      [-3.4,3.4].forEach(function(off)
        {fp("dark",60.06,Y+FH/2,czC+off,.03,FH,.05)});
    }
    fp("white",60.35,18.78,czC,.55,.6,14.7);
    [-64.95+dz,-79.05+dz].forEach(function(cz){
      for(var cx=-3.2;cx<=59.3;cx+=1.6){
        fp("cream",cx,19.14,cz,1.5,.12,.62);
        fp("dark",cx+.8,19.14,cz,.05,.13,.64);
      }
      for(var sx2=-2;sx2<=58;sx2+=8)
        fp("stain",sx2,18.32,cz+(cz<czC?-.28:.28),.3,.8,.02);
    });
    [-4.35,60.35].forEach(function(cx){
      for(var cz2=czC-6.4;cz2<=czC+6.3;cz2+=1.6){
        fp("cream",cx,19.14,cz2,.62,.12,1.5);
        fp("dark",cx,19.14,cz2+.8,.64,.13,.05);
      }
    });
    [[-4.35,-64.95+dz],[60.35,-64.95+dz],[-4.35,-79.05+dz],
     [60.35,-79.05+dz]].forEach(function(c)
      {fp("grey",c[0],19.17,c[1],.78,.18,.78)});
    /* 入口石材台面 (entX 逐栋不同) */
    fp("grey",entX,.035,-61.85+dz,5.8,.07,1.9);
    [-.6,0,.6].forEach(function(off)
      {fp("dark",entX,.075,-61.85+dz+off,5.5,.015,.07)});
    [entX-2.95,entX+2.95].forEach(function(cx){
      fp("cream",cx,.24,-61.95+dz,.28,.48,1.7);
      fp("grey",cx,.52,-61.95+dz,.36,.08,1.8);
      colliders.push({x1:cx-.18,x2:cx+.18,
        z1:-62.85+dz,z2:-61.05+dz,h:.56});
    });
    colliders.push({x1:entX-2.9,x2:entX+2.9,
      z1:-62.8+dz,z2:-60.9+dz,h:.07});
    /* 北墙砖纹分格板 */
    var panelMats=[photoMat("block-grey",1.9,0xbfc2c4),
                   photoMat("brick-pink",1.35),
                   photoMat("brick-cream",1.5)];
    var panelGeos=[[],[],[]];
    function panel(mi,x,y,w,h){
      var geo=boxPhotoGeo(w,h,.06,panelMats[mi].userData.texScale).clone();
      geo.translate(x,y,nz+.02);
      panelGeos[mi].push(geo); fineCount++;
    }
    for(var fj=0;fj<5;fj++){
      var Y2=fj*FH, mi=fj===0?0:(fj===4?2:1);
      units.forEach(function(ux){
        panel(mi,ux,Y2+.41,4.86,.82);
        panel(mi,ux,Y2+3.335,4.86,.73);
        if(ux<52)panel(mi,ux+4.8,Y2+FH/2,4.74,FH);
      });
      panel(mi,-1.22,Y2+FH/2,5.57,FH);
      panel(mi,57.22,Y2+FH/2,5.57,FH);
    }
    panelGeos.forEach(function(list,mi){
      if(!list.length)return;
      var mesh=new THREE.Mesh(
        THREE.BufferGeometryUtils.mergeGeometries(list),panelMats[mi]);
      mesh.castShadow=false; mesh.receiveShadow=true;
      mesh.geometry.computeBoundingSphere();
      __freeze(mesh); fineMeshes.push(mesh);
    });
  }
  teachFine(0,26); teachFine(-32,28); teachFine(-64,28);
  /* 实验楼同型精细 (南北两栋 + 东翼) */
  function labFine(cx,cz){
    function fp(k,x,y,z,sx,sy,sz){put(k,x,y,z,sx,sy,sz);fineCount++}
    var wallS=cz+6.5, wallN=cz-6.5;
    for(var fi=0;fi<5;fi++){
      var Y=fi*3.7;
      [Y+.62,Y+3.08].forEach(function(gy){
        fp("dark",cx,gy,wallS+.1,46,.045,.03);
        fp("dark",cx,gy,wallN-.1,46,.045,.03);
      });
      if(fi===0){
        fp("stain",cx,.22,wallS+.1,46,.44,.025);
        fp("stain",cx,.22,wallN-.1,46,.44,.025);
      }
      [-14.4,-4.8,4.8,14.4].forEach(function(ru){
        var ux=cx+ru;
        fp("dark",ux-4.8,Y+1.85,wallS+.1,.04,3.7,.03);
        if(fi>0){
          fp("green",ux,Y+2.94,wallS+.25,4.58,.07,.06);
          fp("green",ux,Y+.82,wallS+.25,4.58,.07,.06);
          fp("cream",ux,Y+.76,wallS+.16,4.7,.05,.42);
          [-1.2,1.2].forEach(function(off)
            {fp("stain",ux+off,Y+.38,wallS+.1,.2,.72,.02)});
        }
        [-2.35,2.35].forEach(function(off){
          fp("cream",ux+off,Y+.8,wallN-.16,3.8,.05,.42);
          fp("stain",ux+off,Y+.4,wallN-.1,.24,.76,.02);
        });
      });
    }
    [cz+7.05,cz-7.05].forEach(function(pz){
      for(var px=cx-22.4;px<=cx+22.4;px+=1.6){
        fp("cream",px,19.14,pz,1.5,.12,.62);
        fp("dark",px+.8,19.14,pz,.05,.13,.64);
      }
    });
    fp("grey",cx,.035,cz+9.6,5.8,.07,1.9);
    colliders.push({x1:cx-2.9,x2:cx+2.9,z1:cz+8.65,z2:cz+10.55,h:.07});
  }
  labFine(94,-136); labFine(94,-104);
  (function(){ /* 实验楼东翼东面 */
    function fp(k,x,y,z,sx,sy,sz){put(k,x,y,z,sx,sy,sz);fineCount++}
    for(var fi=0;fi<5;fi++){
      var Y=fi*3.7;
      fp("dark",117.1,Y+.62,-120,.03,.045,45);
      fp("dark",117.1,Y+3.08,-120,.03,.045,45);
      [-18,-12,-6,0,6,12,18].forEach(function(u){
        fp("cream",117.16,Y+.82,-120+u,.42,.05,3.6);
        fp("stain",117.1,Y+.4,-120+u,.02,.76,.24);
      });
    }
    for(var pz=-141.6;pz<=-98.4;pz+=1.6){
      fp("cream",117.35,19.14,pz,.62,.12,1.5);
      fp("dark",117.35,19.14,pz+.8,.64,.13,.05);
    }
  })();
  /* 宿舍五栋精细: 分缝/窗台盖/压顶/入口台面/水痕 */
  function dormFine(cx,cz,w){
    function fp(k,x,y,z,sx,sy,sz){put(k,x,y,z,sx,sy,sz);fineCount++}
    var FHd=3.3,n=Math.round(w/3.73),bw=w/n,zN=cz-7.25,zS=cz+7.25;
    for(var fi=0;fi<6;fi++){
      var Y=fi*FHd;
      fp("dark",cx,Y+.5,zN-.08,w,.04,.03);
      fp("dark",cx,Y+.5,zS+.08,w,.04,.03);
      if(fi===0){
        fp("stain",cx,.2,zN-.08,w,.4,.025);
        fp("stain",cx,.2,zS+.08,w,.4,.025);
      }
      for(var c=0;c<n;c++){
        var u=-w/2+c*bw+bw/2;
        fp("cream",cx+u+1.12,Y+.78,zN-.2,1.45,.05,.4);
        fp("cream",cx+u,Y+.78,zS+.2,1.45,.05,.4);
        if(c%3===0)fp("stain",cx+u,Y+.38,zS+.08,.18,.7,.02);
      }
    }
    [zN-.5,zS+.5].forEach(function(pz){
      for(var px=cx-w/2+.8;px<=cx+w/2-.8;px+=1.6){
        fp("cream",px,20.02,pz,1.5,.12,.6);
        fp("dark",px+.8,20.02,pz,.05,.13,.62);
      }
    });
    fp("grey",cx,.035,zN-1.6,5.2,.07,1.8);
    colliders.push({x1:cx-2.6,x2:cx+2.6,z1:zN-2.5,z2:zN-.7,h:.07});
  }
  dormFine(26,82,56); dormFine(26,118,56); dormFine(92,118,50);
  dormFine(92,152,56); dormFine(-36,118,52);
  /* 行政/两馆/食堂通用精细: 层间分缝/竖缝/压顶分段/水痕 */
  function facadeFine(cx,cz,w,d,floors,fh,topY){
    function fp(k,x,y,z,sx,sy,sz){put(k,x,y,z,sx,sy,sz);fineCount++}
    [["s",w],["n",w],["e",d],["w",d]].forEach(function(fd){
      var F=FP(cx,cz,w,d,fd[0]),len=fd[1];
      for(var fi=1;fi<floors;fi++)
        F("dark",0,fi*fh-.32,.09,len,.045,.03),fineCount++;
      for(var u=-len/2+3.85;u<len/2-1;u+=3.85)
        F("dark",u,floors*fh/2,.09,.04,floors*fh-.6,.03),fineCount++;
      for(var pu=-len/2+.8;pu<=len/2-.8;pu+=1.6){
        F("cream",pu,topY,.18,1.5,.12,.6); fineCount++;
        F("dark",pu+.8,topY,.18,.05,.13,.62); fineCount++;
      }
      for(var su=-len/2+4;su<len/2;su+=8){
        F("stain",su,topY-.85,.1,.3,.85,.02); fineCount++;
      }
      F("stain",0,.2,.09,len,.4,.025); fineCount++;
    });
  }
  facadeFine(50,8,18,30,9,3.9,35.35);
  facadeFine(54,-16,24,15,7,3.9,27.55);
  facadeFine(54,32,24,15,7,3.9,27.55);
  facadeFine(98,-70,46,34,3,4.0,12.35);
  facadeFine(98,78,44,32,3,4.0,12.35);
  facadeFine(-81,80,36,36,3,4.4,13.55);
  /* 地面铺装砖缝: 广场/校门轴线/教学楼院落/食堂前/宿舍前 */
  (function groundFine(){
    function seams(x1,x2,z1,z2,step){
      for(var x=x1;x<=x2;x+=step){
        put("dark",x,.021,(z1+z2)/2,.05,.012,z2-z1); fineCount++;
      }
      for(var z=z1;z<=z2;z+=step){
        put("dark",(x1+x2)/2,.021,z,x2-x1,.012,.05); fineCount++;
      }
      put("grey",(x1+x2)/2,.03,z1,x2-x1,.06,.18); fineCount++;
      put("grey",(x1+x2)/2,.03,z2,x2-x1,.06,.18); fineCount++;
    }
    seams(62,124,-14,30,4.4);          /* 行政广场+校门轴线 */
    seams(-2,58,-60,-46,4.2);          /* 立德楼院落 */
    seams(-2,58,-92,-78,4.2);          /* 第二栋院落 */
    seams(-2,58,-124,-110,4.2);        /* 第三栋院落 */
    seams(-62,-44,64,96,4.0);          /* 食堂前 */
    seams(0,52,66,74,4.0);             /* 女生宿舍前 */
    seams(66,118,96,106,4.0);          /* 男生宿舍前 */
    seams(128,170,2,14,4.2);           /* 校门外凤台路边人行道 */
  })();
  /* 分块剔除 (2026-12-23 A24): 七种颜色全是平面色, 合成一份材质 +
     instanceColor (乘白色材质, 与旧版逐色材质同色); 实例按 32m 网格
     分块, 每块一个 InstancedMesh 带自己的包围球, 视锥外的块整块不画。
     旧版 7 个大网格 frustumCulled=false, 背对教学楼也画满 30115 实例/
     361k 三角; 分块后典型地面机位只画 7~15 块、三角省 57%~94%,
     大门朝西 32 块省 39%, 高空俯瞰 36 块省 24% (Node 抽源码七机位模拟)。
     campus.glb 不做同样分块: 81 个几何/材质组乘格子会让 draw 爆炸
     (大门机位 216 vs 现 81), 省的三角不抵 CPU 开销, 实测后放弃。 */
  var palette={white:0xf2ecdd,cream:0xe2d2ae,dark:0x2e3238,red:0x8f4636,
            grey:0x8a8d90,curtain:0xd8cfb8,green:0x2c4638,pale:0xd9d5c9,
            stain:0x8a7a68};
  var grp=new THREE.Group(), total=0, chunks={};
  Object.keys(B).forEach(function(k){
    var col=new THREE.Color(palette[k]);
    B[k].forEach(function(a){
      var key=Math.floor(a[0]/24)+","+Math.floor(a[2]/24);   /* A731 分块 32m→24m: 视锥/距离剔除更细, 同机位少画约三成实例 */
      (chunks[key]=chunks[key]||[]).push([a,col]); total++;
    });
  });
  var unit=new THREE.BoxGeometry(1,1,1);
  var chunkMat=__stdMat({color:0xffffff,roughness:.88});
  var chunkMeshes=[];
  Object.keys(chunks).forEach(function(key){
    var list=chunks[key];
    var im=new THREE.InstancedMesh(unit,chunkMat,list.length);
    var M=new THREE.Matrix4(),Q=new THREE.Quaternion(),
        V=new THREE.Vector3(),S=new THREE.Vector3();
    var mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9];
    list.forEach(function(e,i){
      var a=e[0];
      M.compose(V.set(a[0],a[1],a[2]),Q,S.set(a[3],a[4],a[5]));
      im.setMatrixAt(i,M); im.setColorAt(i,e[1]);
      for(var ax=0;ax<3;ax++){   /* 分块 AABB: 包住块内全部构件 */
        var half=Math.abs(a[3+ax])/2;
        mn[ax]=Math.min(mn[ax],a[ax]-half); mx[ax]=Math.max(mx[ax],a[ax]+half);
      }
    });
    im.instanceMatrix.needsUpdate=true;
    if(im.instanceColor)im.instanceColor.needsUpdate=true;
    im.castShadow=false; im.receiveShadow=true;
    /* 包围球按 AABB 手算: computeBoundingSphere 迭代扩张偏松,
       同机位多画约四成实例 (Node 实测), AABB 球紧且仍保守包含 */
    im.boundingBox=new THREE.Box3(new THREE.Vector3(mn[0],mn[1],mn[2]),
                                  new THREE.Vector3(mx[0],mx[1],mx[2]));
    im.boundingSphere=im.boundingBox.getBoundingSphere(new THREE.Sphere());
    __freeze(im);   /* A152 静态分块 */
    chunkMeshes.push(im);
    grp.add(im);
  });
  fineMeshes.forEach(function(m){grp.add(m)});   /* A726 立德楼砖纹板 */
  return {group:grp,instances:total,triangles:total*12,
          draws:Object.keys(chunks).length+fineMeshes.length,
          chunks:chunkMeshes,fineMeshes:fineMeshes,fine:fineCount,fineDraws:fineMeshes.length};
}
/* __lideEnd */
var lideSample={level:1,base:null,clones:[]};   /* 默认开: 样板已推广三栋 */
function __lidePerfText(){
  var p=window.__perf||{};
  return "帧P50 "+(p.p50?p.p50.toFixed(1)+"ms":"--")+
    " · draw "+(p.drawCalls||"--")+" · 三角 "+(p.triangles?Math.round(p.triangles/1000)+"k":"--");
}
function setLideSample(level,silent){
  lideSample.level=level;
  var st=$("lideSt"), sub=$("lideSub");
  if(!lideSample.base){
    var built=buildLideSample();
    lideSample.base=built; scene.add(built.group);
  }
  lideSample.clones.forEach(function(c){if(c.parent)c.parent.remove(c)});
  lideSample.clones=[];
  var mult=[0,1,4,16][level];
  lideSample.base.group.visible=level>0;
  for(var i=1;i<mult;i++){
    var c=lideSample.base.group.clone();
    c.position.z=0.002*i; c.visible=true;
    /* 压力克隆也进室外组 (A159): 在室内切压力档, 克隆不留在 scene
       里逐帧遍历; 开机首建时组还没收, 先进 scene, boot 一并收走 */
    (__outdoorRoot||scene).add(c); lideSample.clones.push(c);
  }
  var names=["关·对比","全校开","压力×4","压力×16"];
  if(st)st.textContent=names[level];
  var b=lideSample.base;
  var txt=level===0?"已关: 回到 GLB 原样, 同机位对比平面感; 再点进压力档":
    names[level]+" · 实例 "+(b.instances*mult)+" · 三角 +"+Math.round(b.triangles*mult/1000)+
    "k · 分块 "+(b.draws*mult)+"（视野外不画）· 全校精细层 +"+(b.fine||0)+"构件 · "+__lidePerfText();
  if(sub)sub.textContent=txt;
  if(!silent)toast("建筑深度层",txt+"。验收机位按钮逐个机位看斜45°深度。");
  if(level>0)setTimeout(function(){                 /* P50 窗口 2.5s 后刷新量化 */
    if(lideSample.level===level&&sub)
      sub.textContent=names[level]+" · 实例 "+(b.instances*mult)+" · 三角 +"+
        Math.round(b.triangles*mult/1000)+"k · 分块 "+(b.draws*mult)+"（视野外不画）· 全校精细层 +"+(b.fine||0)+"构件 · "+__lidePerfText();
  },3200);
}
if($("btnLide"))$("btnLide").onclick=function(){
  setLideSample({1:0,0:2,2:3,3:1}[lideSample.level])};   /* 开→关对比→压力→开 */
setLideSample(1,true);   /* 进游戏即三栋深度层, 不用先点开关 */
/* 十一机位验收: 同机位开/关对比 (A-E 教学楼, F-J 第二批, K 操场夜景照片同机位) */
var lideCams=[
  {n:"机位A · 南院落45°",fn:function(){teleportTo(52,-40,"机位A 南院落45°: 柱列/栏板/走廊凹进",Math.PI/4,.16,15)}},
  {n:"机位B · 三楼走廊45°",fn:function(){
    var lide=BUILDINGS[0]; enterBuildingWalk(lide,{jump:true}); clearLandingMotion();   /* A207/A596 机位直达站直了看 */
    player.position.set(IN.x+26,2*FLOOR_H,IN.z-0.85);
    player.rotation.y=-Math.PI/2; indoor.floor=lide.floors[2];
    yaw=Math.PI/2-.2; pitch=.08; camDist=5;
    camera.position.set(player.position.x+4,player.position.y+2.4,player.position.z+2);
    closeOverlays();   /* A199: 机位B 同理, 关层后重算暂停 */
    toast("机位B 三楼走廊45°","沿走廊斜看: 横梁/柱头/栏板内框/窗洞深框。"+__lidePerfText());
  }},
  {n:"机位C · 北立面45°",fn:function(){teleportTo(46,-94,"机位C 北立面45°: 窗深框+米白竖鳍",Math.PI*3/4,.16,15)}},
  {n:"机位D · 东山墙45°",fn:function(){teleportTo(68,-50,"机位D 东山墙45°: 隅石/檐口/柱列端头",Math.atan2(12,14),.14,13)}},
  {n:"机位E · 第二栋院落45°",fn:function(){teleportTo(34,-86,"机位E 第二栋院落45°: 南走廊深度+西连廊口不糊窗",1.25,.14,14)}},
  {n:"机位F · 实验楼院落45°",fn:function(){teleportTo(80,-120,"机位F 实验楼院落45°: U型院落看东翼窗洞进深+北栋走廊",-Math.PI/4,.15,15)}},
  {n:"机位G · 宿舍阳台45°",fn:function(){teleportTo(6,56,"机位G 宿舍阳台45°: 阳台侧板/空调格栅/端部玻璃楼梯间",-Math.PI*3/4,.15,15)}},
  {n:"机位H · 行政楼东45°",fn:function(){teleportTo(86,-4,"机位H 行政楼东45°: 窗洞进深/百叶/深灰竖鳍",Math.PI/4,.17,16)}},
  {n:"机位I · 艺术馆西南45°",fn:function(){teleportTo(56,-36,"机位I 艺术馆西南45°: 壁柱柱头柱础/窄高窗深框/檐下齿饰",-Math.PI/4,.15,15)}},
  {n:"机位J · 食堂东45°",fn:function(){teleportTo(-42,62,"机位J 食堂东45°: 大玻璃洞口进深/窗间壁柱/四角塔",Math.PI*3/4,.15,15)}},
  {n:"机位K · 操场夜景同机位",fn:function(){teleportTo(-78,-108,"机位K 操场看东: 教学楼西山墙/行政楼西面/宿舍腰线, 对照夜景照片",-1.94,.12,18)}}
];
var lideCamIdx=0;
if($("btnLideCam"))$("btnLideCam").onclick=function(){
  /* A599 验收机位认现场: 机位是传送, 老师正盯/打架/计时跑
     时不许切走躲开; 被拦不推进机位序号, 处理完还从这台看 */
  if(typeof __sceneGateNow==="function"){
    var _sg=__sceneGateNow();
    if(_sg){toast("深度层验收机位",sceneGateNote(_sg,"切机位"));return}}
  var c=lideCams[lideCamIdx%lideCams.length]; lideCamIdx++;
  if($("lideCamSt"))$("lideCamSt").textContent=c.n.split(" ")[0];
  c.fn();
};

/* ============ movement & loop ============ */
/* 碰撞空间网格 (A142): 全校碰撞体每帧被人物碰撞/脚下高度/镜头避障
   各扫一遍。按 16m 格子登记后只查附近几格, 候选仍按原登记顺序
   排序, pushOut 的先后结果不变; 雪人这类会开关的动态碰撞单独查。
   后续系统再 push 新碰撞体时按长度变化自动重建。 */
/*__colliderGridPureStart*/
/* 候选零分配 (A173): 这个查询每帧跑三遍 (人物碰撞/脚下高度/镜头
   避障), 以前每遍新建数组+每格拼一个 "gx,gz" 字符串键, 60 帧就是
   每秒近两百个数组加几百个字符串喂 GC。现在结果写进一份 scratch
   数组 (三处调用都是拿到立刻用完、不留引用、不嵌套, 一份够用),
   格键改数字 (校园坐标 ±330m, 格号 ±21, 偏移后拼一个整数)。 */
var __colGrid=null,__colGridLen=-1,__colDynamic=[],__colQuery=0,__colOut=[];
/* 候选按格范围缓存 (A176): 人物碰撞/脚下高度/镜头避障三处查询的
   格范围走动时几秒才变一格, 以前每帧每处都重扫格子+重排顺序+
   新建排序闭包。现在同格范围直接拿缓存的候选表 (三处都只读
   遍历、不改表), 碰撞体增删触发网格重建时整表作废; 动态碰撞体
   存的是引用, 位置开关照常生效。缓存封顶 256 个格范围防涨。 */
var __colCache={},__colCacheN=0;
function __colOrdCmp(a,b){return a._ord-b._ord}
function __colKey(gx,gz){return (gx+64)*128+(gz+64)}
function __ensureColliderGrid(){
  if(__colGrid&&__colGridLen===colliders.length)return;
  __colGrid={}; __colDynamic=[]; __colGridLen=colliders.length;
  __colCache={}; __colCacheN=0;
  for(var i=0;i<colliders.length;i++){
    var c=colliders[i]; c._ord=i;
    if(c.dynamic){__colDynamic.push(c); continue}
    var gx1=Math.floor(c.x1/16),gx2=Math.floor(c.x2/16),
        gz1=Math.floor(c.z1/16),gz2=Math.floor(c.z2/16);
    for(var gx=gx1;gx<=gx2;gx++)for(var gz=gz1;gz<=gz2;gz++){
      var k=__colKey(gx,gz);
      (__colGrid[k]||(__colGrid[k]=[])).push(c);
    }
  }
}
function colliderCandidates(x1,z1,x2,z2){
  __ensureColliderGrid();
  var gx1=Math.floor(x1/16),gx2=Math.floor(x2/16),
      gz1=Math.floor(z1/16),gz2=Math.floor(z2/16);
  var ck=(gx1+64)+(gx2+64)*128+(gz1+64)*16384+(gz2+64)*2097152;
  var hit=__colCache[ck];
  if(hit)return hit;
  var out=[];   /* 缓存表独立一份, 不与 scratch 混用 (A176) */
  var seen=++__colQuery;
  for(var gx=gx1;gx<=gx2;gx++)for(var gz=gz1;gz<=gz2;gz++){
    var cell=__colGrid[__colKey(gx,gz)]; if(!cell)continue;
    for(var i=0;i<cell.length;i++){
      var c=cell[i];
      if(c._seen!==seen){c._seen=seen; out.push(c)}
    }
  }
  for(var j=0;j<__colDynamic.length;j++)out.push(__colDynamic[j]);
  out.sort(__colOrdCmp);
  if(__colCacheN>=256){__colCache={};__colCacheN=0}
  __colCache[ck]=out; __colCacheN++;
  return out;
}
/*__colliderGridPureEnd*/
/* 推出式碰撞 (A176 提模块函数): 以前 collide 每帧调用都新建
   pushOut 闭包+几处 some/forEach 闭包, 现在全改 for 循环, 判定
   与先后顺序逐项不变。
   带 h 的是台阶/路缘/绿篱/花坛这类真高度障碍 (2026-12-21 同学反馈:
   矮台阶要能跳上去走过去, 别一直绕路)。高差 0.66m 内直接跨步上;
   再高就得跳, 脚离顶 0.66m 内才让进 (攀上去); 墙和楼没有 h, 照旧挡死。 */
function __pushOut(c,p){capsulePushOut(c,p)}   /* 胶囊横向推出 (A234), 见 01a */
function collide(p){
  if(indoor&&indoor.mode==="building"&&bState){
    if(bState.teach){teachCollide(p); return}
    var lx=p.x-IN.x, lz=p.z-IN.z, W=bState.W, D=bState.D;
    lx=Math.max(bState.xMin+.26,Math.min(bState.xMax-.26,lx));
    if(!noclip){var _sc2=stairCollide(lx,lz,p.y); lx=_sc2[0]; lz=_sc2[1];}
    if(!noclip){
      var lv=currentLevel(), doors=bState.doors[lv]||[];
      var inDoor=false;
      for(var _di=0;_di<doors.length;_di++)
        if(Math.abs(lx-doors[_di].x)<.62){inDoor=true;break}
      if(lz<-D/2+.26&&!inDoor&&lz>-D/2-1.0)lz=-D/2+.26;        /* 北墙 (门洞可过, 窗过不去) */
      var inEntry=lv===0&&Math.abs(lx-bState.entranceX)<.95;
      /* 栏杆柱内侧面在 D/2-.21 (柱宽.42, 附楼等通用楼型), 人体+书包半径约.30:
         中心离 D/2 至少 .56 才不卡进柱子/栏板 (旧值.26 实测附楼一层穿模) */
      if(lz>D/2-.56&&!inEntry)lz=D/2-.56;                      /* 栏板 (大门可过) */
      var _rc2=roomCollide(lx,lz,lv,p.y); lx=_rc2[0]; lz=_rc2[1];
    }
    lz=Math.max(-D/2-bState.roomDepth-.2,Math.min(D/2+1.4,lz));
    p.x=IN.x+lx; p.z=IN.z+lz;
    return;
  }
  if(indoor){
    /* 两遍迭代 (A234): 凹角里推出一面墙又进另一面, 第二遍收稳不抖 */
    if(!noclip)for(var _pass=0;_pass<2;_pass++)
      for(var _ii=0;_ii<indoorCols.length;_ii++)__pushOut(indoorCols[_ii],p);
    p.x=Math.max(IN.x-indoor.w/2+.3,Math.min(IN.x+indoor.w/2-.3,p.x));
    var _rds=window.__roomDoors&&window.__roomDoors.length?window.__roomDoors:[{x:-indoor.w/2+1.5}];
    var doorGap=false;
    for(var _ri=0;_ri<_rds.length;_ri++)
      if(Math.abs((p.x-IN.x)-_rds[_ri].x)<.72){doorGap=true;break}
    p.z=Math.max(IN.z-indoor.d/2+.3,
      Math.min(IN.z+indoor.d/2+(doorGap?1.1:-.3),p.z));
    return;
  }
  if(onRoof&&!flying){
    p.x=Math.max(onRoof.roof.x-onRoof.roof.w/2,Math.min(onRoof.roof.x+onRoof.roof.w/2,p.x));
    p.z=Math.max(onRoof.roof.z-onRoof.roof.d/2,Math.min(onRoof.roof.z+onRoof.roof.d/2,p.z));
    return;
  }
  var inStrip=false;          /* 门洞通道不被楼体碰撞挡住 */
  for(var _bi=0;_bi<BUILDINGS.length;_bi++){
    var _b=BUILDINGS[_bi], dir=_b.dir||[0,-1], rx=p.x-_b.x, rz=p.z-_b.z;
    if(Math.abs(-rx*dir[1]+rz*dir[0])<(TEACH_LINKS[_b.id]?2.6:1.35)&&
       (rx*dir[0]+rz*dir[1])>-2.5&&(rx*dir[0]+rz*dir[1])<5){inStrip=true;break}
  }
  if(!noclip&&!(flying&&p.y>3)){
    if(!inStrip){var _cc=colliderCandidates(p.x-3,p.z-3,p.x+3,p.z+3);
      for(var _pass2=0;_pass2<2;_pass2++)   /* 凹角两遍收稳 (A234) */
        for(var _ci2=0;_ci2<_cc.length;_ci2++)__pushOut(_cc[_ci2],p)}
    if(p.y<2.2){                                   /* 围墙围栏 (翻越走互动) */
      var fh=fenceHit(p.x,p.z);
      if(fh&&fh.d<.55){
        var side=((p.x-fh.px)*fh.nx+(p.z-fh.pz)*fh.nz)>=0?1:-1;
        p.x=fh.px+fh.nx*side*.55; p.z=fh.pz+fh.nz*side*.55;
      }
      if(typeof gateSectionCovers==="function"&&
         gateSectionCovers(gateOpen,p.z)&&p.x>135.05&&p.x<136.15)
        p.x=p.x<135.6?135.05:136.15;   /* 伸缩门扇实际盖住的段挡人 (A242) */
    }
  }
  p.x=Math.max(-330,Math.min(330,p.x)); p.z=Math.max(-300,Math.min(300,p.z));
}
/*__movePureStart*/
/* 分步移动 (A235): 位移切成 ≤.2 米一段, 逐段 collide, 高速/
   低帧不再一帧跳过薄墙围栏梯井栏杆 (步数判定见 01a
   moveStepCount)。分多步时每段再探一次进门判定
   (checkThresholds probe 档: 只判进出楼/进房间/过连廊/上楼顶,
   不推进门动画与 NPC), 北墙/房间门/连廊门那约 1 米判定带
   一步跨不过去; 真进了门就停下这一帧剩下的步子, 不带着旧
   方向在新空间里继续窜。1 步时与旧版完全一样 (判定仍由
   tick 后段统一跑)。 */
function moveCollide(p,dx,dz){
  var n=moveStepCount(dx,dz),sx=dx/n,sz=dz/n;
  var ind0=indoor,mode0=indoor?indoor.mode:null,roof0=onRoof;
  for(var i=0;i<n;i++){
    var bx=p.x,bz=p.z;
    p.x+=sx; p.z+=sz;
    collide(p);
    if(n>1)checkThresholds(0,true);
    if(indoor!==ind0||(indoor?indoor.mode:null)!==mode0||onRoof!==roof0||
       Math.hypot(p.x-bx,p.z-bz)>2)break;   /* 进了门/换了空间: 余步作废 */
  }
}
/*__movePureEnd*/
function groundY(){
  if(indoor&&indoor.mode==="building"&&bState)
    return buildingSurfaceY(player.position.x-IN.x,player.position.z-IN.z,player.position.y);
  if(indoor&&indoor.mode==="room"){
    var gx=player.position.x, gz=player.position.z, gy2=0;
    for(var gi=0;gi<indoorCols.length;gi++){
      var gc=indoorCols[gi];
      if(gc.h!=null&&gc.yb==null&&gc.h>gy2&&gc.h<=player.position.y+.72&&
         gx>gc.x1&&gx<gc.x2&&gz>gc.z1&&gz<gc.z2)gy2=gc.h;
    }
    return gy2;
  }
  if(onRoof&&!flying)return onRoof.roof.y;
  var px3=player.position.x, pz3=player.position.z, gy=0;
  if(!indoor&&px3>136.4&&px3<144.6&&Math.abs(pz3-8)<40)   /* 门前广场台地+宽台阶 */
    gy=px3<142.5?.36:Math.max(0,.36-(px3-142.5)*.2);
  if(!indoor){
    var _footCols=colliderCandidates(px3,pz3,px3,pz3);
    for(var i=0;i<_footCols.length;i++){          /* 脚下最高的那级台阶/平台 */
      var c=_footCols[i];
      if(c.h!=null&&c.yb==null&&c.h>gy&&c.h<=player.position.y+.72&&
         px3>c.x1&&px3<c.x2&&pz3>c.z1&&pz3<c.z2)gy=c.h;
    }
  }
  return gy;
}

var last=performance.now(), elapsed=0, hudTick=0;
/* ============ 性能终稿 (id6): 帧率基线 + 动态分辨率 ============
   每帧采样帧时长进环形缓冲, 每 2.5 秒算 P50/P95 写 window.__perf 并显示在
   暂停菜单画质行; 进游戏头 240 帧记基线。动态分辨率按 P50 细档升降像素比
   (目标 P50≤20ms), 阴影图按 P50 分档, 手动画质选择锁定不再被自动改回去。 */
var __qLevel=0,__qLast=0,__qManual=false,__qUp=0,__qToasted=false;
/* 热降频 30 帧 (A162): 动态分辨率已经压到 .72 以下、帧 P50 还连续
   两轮 >27ms, 说明手机在硬撑——120Hz 屏上每帧赶着算完、GPU 几乎
   不歇, 越玩越烫越卡。这时把帧率稳稳锁到 30, 每帧之间留出歇气
   的空档, 画面反而比 35~45 帧乱跳更稳、发热明显降。锁帧期间帧
   间隔是自己定的 33ms, 不能喂给帧率统计 (同 A149 闲置限帧), 所以
   每 12 秒开一次约 0.9 秒的探针窗口放开锁帧真测一轮: P50 回到
   20ms 以下就解锁, 还烫就继续锁。手动选了画质档就不锁, 听用户的。 */
/*__thermalPureStart*/
function thermalShouldCap(isPhone,manual,p50,prCur,hotStreak){
  return !!isPhone&&!manual&&p50>27&&prCur<=.72&&hotStreak>=2;
}
function thermalShouldRelease(p50){return p50<20}
function thermalHotStreak(prev,p50,prCur){
  return (p50>27&&prCur<=.72)?prev+1:0;
}
/*__thermalPureEnd*/
window.__thermal30=false; window.__thermalProbing=false;
var __thermalHot=0,__thermalProbeAt=0,__thermalProbeUntil=0,__thermalToasted=false;
var __prChangeAt=0,__shChangeAt=0;   /* 档位变更冷却 (A149): 改像素比要重分配绘图缓冲、开关阴影要全材质重编译, 本身就是一顿卡+一股热, 不能每 600ms 来一次 */
/* 手机档 (A148/A150): 自动像素比上限 1.05、起步 1.0, 自动降档下限 0.5;
   硬封顶 1.5 (用户同意 Feed 条目)——自动档不往 1.5 抬免得更烫, 只有
   手动切「精细」才许到 1.5, __applyPR 按硬封顶钳, 降档逻辑不受影响。 */
var __phonePrHardCap=1.5;
var __prCap=LOWGPU?.3:(IS_PHONE?Math.min(__phonePrHardCap,1.15):IS_TOUCH?1.5:2),
    __prCur=IS_PHONE&&!LOWGPU?1.0:__prCap;   /* A731 流畅优先: 起步1.0, 帧稳才升到1.15, 精细手动1.5 */
var __perfBuf=[],__perfAt=0,__perfFrames=0,__perfBase=null;
window.__perf={p50:0,p95:0,fps:0,frames:0,baseline:null,pr:__prCur,level:0};
function __resetPerfWindow(){
  __perfBuf=[]; __perfAt=0; __perfFrames=0; __perfBase=null; __qLast=0; __qUp=0;
}
function __perfLabel(){
  var el=document.getElementById("qPerf"); if(!el)return;
  var p=window.__perf;
  el.textContent="卡了会自动降档 · 帧 P50 "+(p.p50?p.p50.toFixed(1)+"ms":"--")+
    " · "+(p.fps?Math.round(p.fps)+"fps":"--")+" · 像素比 "+__prCur.toFixed(2)+
    (window.__ambDiv>2?" · 环境降频×"+window.__ambDiv:"")+
    (window.__thermal30?" · 30帧省电":"")+
    (p.baseline?" · 基线 P50 "+p.baseline.p50.toFixed(1)+"ms":"");
}
function __applyPR(){
  __prCur=Math.min(__prCur,LOWGPU?.3:(IS_PHONE?__phonePrHardCap:__prCap));
  /* 弱GPU手动切「精细」也不能抬回去; 手机手动精细封顶 1.5 (A150) */
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,__prCur));
  renderer.setSize(VW(),VH());
}
function __adaptQuality(now){
  if(__qLast){var d=now-__qLast;
    if(d>0&&d<1000){__perfBuf.push(d); if(__perfBuf.length>240)__perfBuf.shift(); __perfFrames++}}
  __qLast=now;
  if(now-__perfAt<(IS_PHONE?600:1000)||__perfBuf.length<20)return;
  __perfAt=now;
  /* 只看最近约 120 帧判档 (A148): 旧版 600 帧缓冲把刚变卡的帧稀释掉,
     手机已经烫了 P50 还没反应过来。基线/显示仍用同一窗口。 */
  var sorted=__perfBuf.slice(-120).sort(function(a,b){return a-b});
  var p50=sorted[Math.floor(sorted.length*.5)], p95=sorted[Math.floor(sorted.length*.95)];
  var mean=sorted.reduce(function(a,b){return a+b},0)/sorted.length;
  if(!__perfBase&&__perfFrames>150&&mode!=="menu")
    __perfBase={p50:p50,p95:p95,fps:1000/mean,pr:__prCur};
  window.__perf={p50:p50,p95:p95,fps:1000/mean,frames:__perfFrames,baseline:__perfBase,
    pr:__prCur,level:__qLevel,drawCalls:renderer.info.render.calls,
    triangles:renderer.info.render.triangles,manual:__qManual};
  __perfLabel();
  /* 热降频判定 (A162): 手动档立刻解锁; 探针窗口测完决定去留;
     没锁时累计「压了分辨率还烫」的轮数, 够两轮就锁 30 帧。 */
  if(__qManual){
    if(window.__thermal30){window.__thermal30=false;window.__thermalProbing=false;__perfLabel()}
    __thermalHot=0;
  }else if(window.__thermalProbing&&now>=__thermalProbeUntil){
    window.__thermalProbing=false;
    if(thermalShouldRelease(p50)){
      window.__thermal30=false; __thermalHot=0; __perfLabel();
    }else __thermalProbeAt=now+12000;   /* 还烫: 继续锁, 12 秒后再探 */
  }else if(!window.__thermal30){
    __thermalHot=thermalHotStreak(__thermalHot,p50,__prCur);
    if(thermalShouldCap(IS_PHONE,__qManual,p50,__prCur,__thermalHot)){
      window.__thermal30=true; __thermalProbeAt=now+12000; __perfLabel();
      if(!__thermalToasted&&mode!=="menu"){__thermalToasted=true;
        if(typeof toast==="function")toast("已切到 30 帧省电","手机有点烫了，先稳稳锁 30 帧降温，画面和操作都不变。凉下来会自动恢复；暂停菜单画质里能手动改。");}
    }
  }
  if(LOWGPU||__qManual)return;   /* 主菜单也降档: 全校背景是最重的一幕,不能等进游戏才自救 */
  /* 动态分辨率 (A149 按锁帧上限重新校准): 手机锁 60 帧后帧间隔下限
     就是 16.7ms, A148 的升档线 15.5ms 永远够不着 (降下去升不回来),
     降档线 19ms 又太敏感 (稳 50 帧也一路降到 0.5 糊掉)。新线: P50
     >24ms (约 42 帧以下) 才降, 越卡降得越狠; 回到接近满帧 (<17.5ms)
     连续四轮才小步升。两次改像素比至少隔 1.5 秒。桌面保持原细档。 */
  var _prFloor=IS_PHONE?.7:.8;   /* A731 降档下限 .7, 先保流畅 */
  var _drop=IS_PHONE?(p50>34?.14:(p50>26?.09:(p50>21?.05:0))):(p50>20?.12:0);   /* A731 降档线提前: 21ms 就开始降, 不等卡透 */
  /* A256 看P95治顿挫(GTA动态分辨率同思路): P50看着还行但每20帧来一记大卡,
     只看中位数永远不降档。P95>55ms且P50已过20, 至少降一档细档。 */
  if(p95>55&&p50>20)_drop=Math.max(_drop,IS_PHONE?.08:.07);
  if(_drop>0&&__prCur>_prFloor&&now-__prChangeAt>900){   /* A731 冷却 1.5s→.9s, 卡时自救更快 */
    __prCur=Math.max(_prFloor,__prCur-_drop); __applyPR(); __qUp=0; __prChangeAt=now;
    if(!__qToasted&&mode!=="menu"){__qToasted=true;
      if(typeof toast==="function")toast("已自动调流畅","帧 P50 "+p50.toFixed(0)+"ms，动态分辨率降了一档，校园和人物都不变。暂停菜单里能调。");}
  }else if(p50<(IS_PHONE?16.8:17.5)&&__prCur<__prCap){
    if(++__qUp>=(IS_PHONE?3:2)&&now-__prChangeAt>1500){__qUp=0;__prCur=Math.min(__prCap,__prCur+(IS_PHONE?.05:.07));__applyPR();__prChangeAt=now}   /* A731 升档更谨慎, 防升降横跳发热 */
  }else __qUp=0;
  /* 阴影档 (A149 同步校准+冷却): 关阴影要全材质重编译, 阈值抬到真卡
     才关 (P50>38), 档位变更至少隔 4 秒, 升回要接近满帧, 不横跳。 */
  var shTarget=IS_PHONE?(p50>32?3:(p50>25?2:(p50>20?1:0)))   /* A731 阴影档提前降 */
                       :(p50>36?3:(p50>27?2:(p50>21?1:0)));
  if(now-__shChangeAt>4000){
    if(shTarget>__qLevel){__qLevel=shTarget;__applyQuality();__shChangeAt=now}
    else if(shTarget<__qLevel&&p50<(IS_PHONE?17.5:18)){__qLevel--;__applyQuality();__shChangeAt=now}
  }
  window.__perf.pr=__prCur; window.__perf.level=__qLevel; __perfLabel();
}
function __applyQuality(){
  var sh=(IS_PHONE?[768,640,512,0]:[IS_TOUCH?1024:1536,896,640,0])[__qLevel];
  /* 阴影采样分档 (A156): 手机真卡到 2 档时采样从 PCF 多点降到
     Basic 单点——全屏每像素少几次阴影图采样, 影子边缘变硬但
     512 图本来就糊; 升回 1 档恢复 PCF。换采样要全材质重编译,
     只在档位真变时走 (冷却在 __adaptQuality)。 */
  var wantType=(IS_PHONE&&__qLevel>=2)?THREE.BasicShadowMap
    :(IS_PHONE?THREE.PCFShadowMap:THREE.PCFSoftShadowMap);
  /* 材质标脏要覆盖摘出去的室外/室内组 (A159), 不然在室内切档,
     出楼室外材质还用旧阴影采样程序 */
  function __dirtyMats(){
    __sceneRoots().forEach(function(root){root.traverse(function(m){
      if(m.material)(Array.isArray(m.material)?m.material:[m.material])
        .forEach(function(mm){mm.needsUpdate=true})})});
  }
  if(renderer.shadowMap.type!==wantType){
    renderer.shadowMap.type=wantType;
    __dirtyMats();
  }
  if(sh===0){ if(renderer.shadowMap.enabled){renderer.shadowMap.enabled=false;
    __dirtyMats()} }
  else{
    if(!renderer.shadowMap.enabled){renderer.shadowMap.enabled=true;
      __dirtyMats()}
    if(sun.shadow.mapSize.x!==sh){sun.shadow.mapSize.set(sh,sh);
      if(sun.shadow.map){sun.shadow.map.dispose(); sun.shadow.map=null}
      renderer.shadowMap.needsUpdate=true;}
  }
}
/* 分区降细节 LOD (触发点): 远处名牌/光柱/路灯光晕不画, 远树不投阴影,
   远同学不画不算步态动画(只移动), 近了自动恢复。校园几何不动。
   A150: 高三模式和主菜单也剔除——以前高三 24 名同学每人约 60 个部件
   全校都参与遍历绘制 (visible 兼作进楼标记没法剔), 主菜单同样全画。 */
/*__npcLodPureStart*/
function npcRenderVisible(present,dist,limit,wasVisible){
  return !!present&&dist<limit+(wasVisible?8:0);   /* 8m 迟滞, 临界不闪 */
}
/* 深夜有效在场 (A488): 分区 LOD 以前只认 present, 深夜被
   updateNPCs 藏起来的同学每半秒又被 LOD 挂回场景亮一帧,
   名牌也跟着闪。深夜非大事件集合的人一律不在场; 主菜单
   背景保留人气不受影响。 */
function npcPresentForRender(present,menu,deepNight,eventHold,eventHidden){
  if(eventHidden)return false;   /* A491 进教室趴桌/回寝的人室外不画 */
  return !!present&&!!(menu||!deepNight||eventHold);
}
function cameraFarFor(isPhone,isIndoor,isMassing){
  if(isMassing)return isPhone?1100:1600;
  if(isIndoor)return isPhone?220:240;   /* 室内在 z=430 独立搭, 校园在 258m 外整片裁掉 */
  return isPhone?750:1600;
}
/* 深度层分块距离剔除 (A157): 分块此前只有视锥剔除, 镜头朝西时
   200m 外宿舍的窗框柱头照样逐实例送 GPU——175m 外 0.3m 的构件
   在手机像素比 1.0 下不到一个像素, 看不见。按块包围球最近点判,
   18m 迟滞防临界闪; 桌面不剔 (验收机位/压力档照旧全画)。 */
function depthChunkVisible(dist,radius,wasVisible,limit){
  var lim=limit||175;
  return dist-radius<(wasVisible?lim+18:lim);
}
/* 同学小件 LOD (A163): 30m 外收掉耳朵手指鞋带等小件 (person 打标),
   回到 24m 内再放出来, 6m 迟滞临界不闪。桌面同样生效——draw 贵
   不分平台, 30m 外小件在桌面也看不清。 */
function smallPartsVisible(dist,wasVisible,limit){
  var lim=limit||24;
  return dist<(wasVisible?lim+6:lim);
}
/* 远景替身卡 (A533, GTA LOD 同思路): 整人剔除线外不再整人消失,
   一张按本人穿搭着色的剪影卡接管到远线, 校园远处仍有人气;
   近线内真人自己画, 替身不叠。远线 18m 迟滞防临界闪。 */
function npcImpostorVisible(present,personVisible,dist,farLimit,wasVisible){
  return !!present&&!personVisible&&dist<farLimit+(wasVisible?18:0);
}
/*__npcLodPureEnd*/
var __impostorTex={};
function __npcImpostor(n){
  if(n._impostor)return n._impostor;
  var u=n.g.userData||{};
  var key=[u.lookTop,u.lookPants,u.lookHair,u.lookPack,u.lookPony?1:0].join("-");
  if(!__impostorTex[key]){
    function css(hex){return "#"+("000000"+(hex>>>0).toString(16)).slice(-6)}
    __impostorTex[key]=canvasTex(64,176,function(c){
      c.clearRect(0,0,64,176);
      if(u.lookPack){c.fillStyle=css(u.lookPack);
        c.beginPath();c.roundRect?c.roundRect(12,52,40,52,9):c.rect(12,52,40,52);c.fill()}
      c.fillStyle=css(u.lookPants||0x2a3040);          /* 双腿 */
      c.fillRect(20,104,10,62);c.fillRect(34,104,10,62);
      c.fillStyle="#22262c";c.fillRect(18,164,13,7);c.fillRect(33,164,13,7);
      c.fillStyle=css(u.lookTop||0x24365a);            /* 躯干+双臂 */
      c.beginPath();c.moveTo(18,48);c.lineTo(46,48);c.lineTo(44,108);
      c.lineTo(20,108);c.closePath();c.fill();
      c.fillRect(11,50,8,52);c.fillRect(45,50,8,52);
      c.fillStyle=css(u.lookSkin||0xe8bd96);           /* 手+脸 */
      c.beginPath();c.arc(15,106,4.5,0,7);c.arc(49,106,4.5,0,7);c.fill();
      c.beginPath();c.ellipse(32,30,11,14,0,0,7);c.fill();
      c.fillStyle=css(u.lookHair||0x241c18);           /* 头发/马尾 */
      c.beginPath();c.ellipse(32,21,12,10,0,Math.PI,0);c.fill();
      c.fillRect(20,18,24,7);
      if(u.lookPony){c.beginPath();c.ellipse(45,38,4.5,17,.25,0,7);c.fill()}
      else{c.fillRect(20,18,4,14);c.fillRect(40,18,4,14)}
    });
  }
  var h=u.h||1.72;
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({
    map:__impostorTex[key],transparent:true,alphaTest:.08,depthWrite:false}));
  sp.scale.set(h*.36,h,1); sp.visible=false; scene.add(sp);
  n._impostor=sp; return sp;
}
/* 替身位置每帧跟本人走 (只同步看得见的那几张, 零分配) */
function __syncNpcImpostors(){
  for(var i=0;i<npcs.length;i++){var n=npcs[i],sp=n._impostor;
    if(sp&&sp.visible)
      sp.position.set(n.g.position.x,
        n.g.position.y+(n.g.userData.h||1.72)/2,n.g.position.z);}
}
var __lodAt=0;
/* A161: 进场/传送后强制立刻剔一轮。旧版进漫游/高三把 24 名同学
   全挂进场景、名牌全亮, __zoneLOD 又有 .5 秒节流, 头半秒手机要
   遍历绘制约 1400 个远人部件——进场那一下的卡和热有它一份。
   现在入口只标 present、人站定后 force 剔, 远人根本不进场景;
   传送同理, 不再落地半秒近人缺席、远人照画。 */
function __zoneLOD(force){
  if(!force&&elapsed-__lodAt<.5)return; __lodAt=elapsed;
  var _menu=mode==="menu";
  var px=_menu?camera.position.x:player.position.x,
      pz=_menu?camera.position.z:player.position.z;
  /* 手机剔除距离整体收近 (A148): 远处看不清的东西不画、不投阴影 */
  var _gs=window.__gfxScale||1;   /* A256 设置三档: 同学密度/视距一起缩放 */
  var _dLab=(IS_PHONE?90:170)*_gs,_dTag=(IS_PHONE?30:48)*_gs,_dNpc=(IS_PHONE?58:125)*_gs,   /* A731 手机真人 82m→58m, 远处替身卡接管 */
      _dCast=(IS_PHONE?34:55)*_gs,_dMedal=(IS_PHONE?90:140)*_gs,_dLamp=(IS_PHONE?58:95)*_gs,
      _dTree=(IS_PHONE?68:115)*_gs,_dImpostor=(IS_PHONE?240:330)*_gs;
  if(!_menu&&typeof labelsOn!=="undefined")
    for(var _li=0;_li<labelSprites.length;_li++){var sp=labelSprites[_li];
      sp.visible=labelsOn&&Math.hypot(sp.position.x-px,sp.position.z-pz)<_dLab}
  var _deep=!_menu&&typeof deepNightEmpty==="function"&&deepNightEmpty(timeMin);
  for(var _ni=0;_ni<npcs.length;_ni++){var n=npcs[_ni];
    var _nd=Math.hypot(n.g.position.x-px,n.g.position.z-pz);
    var _present=npcPresentForRender(n.present!==false,_menu,_deep,
      !!(window.__evHold&&window.__evHold[_ni]),
      !!(window.__evHidden&&window.__evHidden[_ni]))&&
      !(typeof __scenic!=="undefined"&&__scenic);   /* 赏景模式替身也不留 (A533) */
    if(n.tag)n.tag.visible=npcRenderVisible(_present,_nd,_dTag,n.tag.visible);
    /* 远处同学整人剔除 (每人约60个mesh, 看不清先不画; present 管进楼);
       A156 再整组摘出场景, 每帧矩阵遍历也跳过 */
    var _personVis=npcRenderVisible(_present,_nd,_dNpc,n.g.visible);
    __setPersonAttached(n.g,_personVis);
    /* 远景替身接管 (A533): 一张剪影卡顶 60 个部件, 远处校园不再空无一人 */
    var _impWant=npcImpostorVisible(_present,_personVis,_nd,_dImpostor,
      !!(n._impostor&&n._impostor.visible));
    if(_impWant||n._impostor){
      var _imp=__npcImpostor(n); _imp.visible=_impWant;
      if(_impWant)_imp.position.set(n.g.position.x,
        n.g.position.y+(n.g.userData.h||1.72)/2,n.g.position.z);
    }
    /* 远处不投阴影: 阴影图只画近处人物 */
    if(!n._castMeshes){n._castMeshes=[];n.g.traverse(function(m){
      if(m.isMesh&&m.castShadow)n._castMeshes.push(m)})}
    var _wantCast=n.g.visible&&(n._castOn?_nd<_dCast+9:_nd<_dCast);   /* 迟滞 (A149): 临界距离来回走不再反复开关投射、反复重绘整张阴影图 */
    if(n._castOn!==_wantCast){n._castOn=_wantCast;
      for(var _cmi=0;_cmi<n._castMeshes.length;_cmi++)n._castMeshes[_cmi].castShadow=_wantCast;
      __requestShadow()}   /* A154: 重绘合并, 不来一个绘一个 */
    /* 小件 LOD (A163): 远处同学只画大件 (躯干四肢头头发书包),
       小件整组收掉; 名单首次遍历缓存, 之后每 .5s 只比一个布尔。
       阴影图不因此重绘——小件影子在下一次合并重绘时自然跟上。 */
    if(!n._smallMeshes){n._smallMeshes=[];n.g.traverse(function(m){
      if(m.isMesh&&m.userData.small)n._smallMeshes.push(m)})}
    var _wantSmall=smallPartsVisible(_nd,n._smallOn!==false,IS_PHONE?18:24);   /* A731 手机小件 18m 外收 */
    if(n._smallOn!==_wantSmall){n._smallOn=_wantSmall;
      for(var _smi=0;_smi<n._smallMeshes.length;_smi++)n._smallMeshes[_smi].visible=_wantSmall}
  }
  if(!_menu)for(var _mdi2=0;_mdi2<medals.length;_mdi2++){var m=medals[_mdi2]; if(!m.got){
    var near=Math.hypot(m.def.x-px,m.def.z-pz)<_dMedal;
    m.g.children[2].visible=near; m.g.children[3].visible=near; }}
  /* A154: 主菜单也剔远处光晕 (焦点是环绕镜头); 高杆灯/街灯光晕
     此前没登记 wx 一直全画, 现已登记世界坐标一并按距离剔 */
  if(typeof lampGlows!=="undefined")
    for(var _gi=0;_gi<lampGlows.length;_gi++){var sp2=lampGlows[_gi];
      if(sp2.userData.wx!=null){
        sp2.userData.__near=Math.hypot(sp2.userData.wx-px,sp2.userData.wz-pz)<_dLamp;
        sp2.visible=glowVisible(sp2.userData.__near,window.__lampF||0)}}   /* 白天不画 (A155), applySky 同一判定 */
  /* 深度层远块不画 (A157): 按镜头位置判 (菜单环绕/室内都对),
     压力档克隆不走这里、照旧全画测上限 */
  if(IS_PHONE&&typeof lideSample!=="undefined"&&lideSample.base&&lideSample.base.chunks){
    var _dcx=camera.position.x,_dcz=camera.position.z;
    var _chunks=lideSample.base.chunks;
    /* A731 深度层距离线 175m→112m: 112m 外 5cm 分缝/压条不到一个像素,
       楼体本身照常画, 近了精细层整块回来, 内容不删只远处不画 */
    for(var _chi=0;_chi<_chunks.length;_chi++){var im=_chunks[_chi];
      var s=im.boundingSphere; if(!s)continue;
      im.visible=depthChunkVisible(
        Math.hypot(s.center.x-_dcx,s.center.z-_dcz),s.radius,im.visible,112);
    }
    var _fms=lideSample.base.fineMeshes||[];
    for(var _fmi=0;_fmi<_fms.length;_fmi++){var fm=_fms[_fmi];
      var fs=fm.geometry&&fm.geometry.boundingSphere; if(!fs)continue;
      fm.visible=depthChunkVisible(
        Math.hypot(fs.center.x-_dcx,fs.center.z-_dcz),fs.radius,fm.visible,112);
    }
  }
  if(!_menu&&typeof __treeCrowns!=="undefined"){
    var shDirty=false;
    for(var _tci=0;_tci<__treeCrowns.length;_tci++){var t=__treeCrowns[_tci];
      if(!t.crown)continue;
      var _td=Math.hypot(t.x-px,t.z-pz);
      var want=t.crown.castShadow?_td<_dTree+14:_td<_dTree;   /* 同上迟滞 (A149) */
      if(t.crown.castShadow!==want){t.crown.castShadow=want;shDirty=true}
    }
    if(shDirty)__requestShadow();   /* A154 同上合并 */
  }
}
