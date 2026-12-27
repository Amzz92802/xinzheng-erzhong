/* 重生之我在新郑二中上高三 · 02b1-year-core.js
   高三一年玩法前半: 四季/事件/科目成绩/成就/目标分/食堂加餐
   2026-12-23 继续拆分: index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
/* ============ 玩法: 高三开学 -> 大一开学 (2026-12-22 工作室方案落地) ============
   11个关键日代表一整年: 开学/月考/期中/期末/一模/百日誓师/二模/三模/
   考前一周/高考前一天/高考日, 每天仍是真实15节作息, 考试在实验楼;
   关键日之间是几周日常, 由玩家选择怎么过 (刷题/跟节奏/劳逸结合),
   学力与状态一起决定每次考试和高考分; 高考后结局开放:
   填志愿(冲稳保)->暑假(打工/创业/陪家人/学技能)->大一开学,
   或复读(带着学力重开一年)/先打工/摆摊创业。 */
var CAMPAIGN_DAYS=[
 {left:280,label:"高三开学日",exam:null,intro:{title:"高三开学日",
   tx:"一睁眼，又是高三。倒计时牌上写着 <b style='color:#f2c94c'>280 天</b>，立德楼走廊里全是搬书的人。<br><br>这一年怎么过，从今天算起——上课、吃饭、睡觉、交朋友，每一样都会算进最后的分数和结局里。",
   choices:[
     {label:"立个 flag：这一年拼了",sub:"学力 +2 · 心情 -2",fx:{study:2,mood:-2}},
     {label:"先认路，把同学认全",sub:"圈子好感 +6 · 心情 +4",fx:{social:6,mood:4}},
     {label:"跟着老师的节奏走",sub:"学力 +1 · 心情 +2",fx:{study:1,mood:2}}]}},
 {left:240,label:"倒计时240天 · 第一次月考",exam:{t:920,name:"第一次月考"}},
 {left:200,label:"倒计时200天 · 期中考试",exam:{t:580,name:"期中考试"}},
 {left:160,label:"倒计时160天 · 期末考试",exam:{t:920,name:"期末考试"}},
 {left:110,label:"倒计时110天 · 一模",exam:{t:580,name:"一模"}},
 {left:100,label:"百日誓师",exam:null,intro:{title:"百日誓师",
   tx:"操场上红旗一片，口号喊得嗓子发哑。倒计时牌翻到 <b style='color:#f2c94c'>100</b> 的那一刻，全年级安静了两秒。<br><br>剩下的一百天，拼的不是谁更苦，是谁不崩。",
   choices:[
     {label:"跟着喊，喊到嗓子哑",sub:"心情 +6 · 圈子好感 +4",fx:{mood:6,social:4}},
     {label:"默默把目标写在错题本扉页",sub:"学力 +2",fx:{study:2}},
     {label:"把压力写下来，贴在桌角",sub:"学力 +1 · 心情 +3",fx:{study:1,mood:3}}]}},
 {left:60, label:"倒计时60天 · 二模",exam:{t:920,name:"二模"}},
 {left:30, label:"倒计时30天 · 三模",exam:{t:580,name:"三模"}},
 {left:7,  label:"倒计时7天 · 考前一周",exam:null,intro:{title:"考前一周",
   tx:"教室后墙的倒计时只剩个位数。老师说：这一周不学新东西了，把会的守住。<br><br>怎么安排这七天，直接影响高考那天的状态。",
   choices:[
     {label:"回归课本和错题",sub:"学力 +2 · 睡眠 +2",fx:{study:2,sleep:2}},
     {label:"狂刷套卷保持手感",sub:"学力 +3 · 睡眠 -4 · 疲劳 +6",fx:{study:3,sleep:-4,fatigue:6}},
     {label:"调整作息，先睡饱",sub:"睡眠 +8 · 心情 +4",fx:{sleep:8,mood:4}}]}},
 {left:1,  label:"高考前一天",exam:null,intro:{title:"高考前一天",
   tx:"看完考场回来，教室里空了一半，桌子都搬走了。准考证、身份证、2B铅笔，一样样装进透明文件袋。<br><br>今晚怎么过？",
   choices:[
     {label:"早点睡，什么都不想",sub:"睡眠 +10 · 心情 +3",fx:{sleep:10,mood:3}},
     {label:"再翻一遍错题本",sub:"学力 +1 · 睡眠 -3",fx:{study:1,sleep:-3}},
     {label:"和同学在操场散步",sub:"圈子好感 +5 · 心情 +6",fx:{social:5,mood:6}}]}},
 {left:0,  label:"高考日",exam:{t:580,name:"高考"},intro:{title:"高考日 · 早上",
   tx:"闹钟还没响你就醒了。窗外天刚亮，宿舍走廊里有人小声背古诗文。<br><br>上午第三节，实验楼，最后一张卷子。",
   choices:[
     {label:"吃顿热乎的早饭",sub:"饥饿 -20 · 心情 +3",fx:{hunger:-20,mood:3}},
     {label:"证件文具再检查三遍",sub:"心情 +2",fx:{mood:2}},
     {label:"深呼吸，告诉自己：稳住",sub:"心情 +5",fx:{mood:5}}]}}
];
var campaign=null;
function newCampaign(){return {day:0,study:38,exams:[],missedExams:0,missedNames:[],
  totalDone:0,totalLate:0,
  carry:null,finished:false,money:300,social:50,repeat:0,introDay:-1,postStage:null,gk:0,uni:null,summerTx:""}}
function ensureCampaign(){
  if(!campaign)campaign=newCampaign();
  campaign.exams=campaign.exams||[];
  if(!Array.isArray(campaign.missedNames))campaign.missedNames=[];
  if(campaign.money==null)campaign.money=300;
  if(campaign.social==null)campaign.social=50;
  if(campaign.repeat==null)campaign.repeat=0;
  if(campaign.introDay==null)campaign.introDay=-1;
  if(campaign.study==null)campaign.study=38;
  return campaign;
}
function ensureStats(){
  if(stats.study==null)stats.study=campaign?campaign.study:38;
  if(stats.social==null)stats.social=campaign?campaign.social:50;
  if(stats.money==null)stats.money=campaign?campaign.money:300;
}
var FX_LAB={mood:"心情",sleep:"睡眠",fatigue:"疲劳",hunger:"饥饿",study:"学力",social:"圈子好感",money:"零花钱"};
function fxText(fx){
  return Object.keys(fx||{}).filter(function(k){return fx[k]}).map(function(k){
    return FX_LAB[k]+" "+(fx[k]>=0?"+":"")+(k==="money"?"¥":"")+fx[k];
  }).join(" · ");
}
/*__socialPureStart*/
/* 圈子好感点数分配 (A548): 人缘是五圈平均派生值 (A267), 可
   fx 里的 social 旧版直写 stats.social——下一次圈子变化
   syncSocial 就把平均覆盖回来, 开学认路/食堂请同桌/活动聊天
   的「人缘 +N」全是临时的, 关页面读档也留不住。现在 social
   是圈子好感总点数: 正数逐点补最弱的圈子 (关系先补短板,
   主线五圈门槛看的也是最弱那圈), 负数逐点从最熟的圈子扣;
   满 100 的圈子不再进点、0 的不再扣, 分不完的点不硬塞。
   平均人缘随之涨 d/5, 文案统一叫「圈子好感 +N」不冒充人缘。 */
function socialFxSplit(circles,d){
  var keys=Object.keys(circles||{}), out={}, cur={}, i;
  keys.forEach(function(k){out[k]=0;cur[k]=circles[k]});
  var n=Math.round(Math.abs(d||0)), step=d>0?1:-1;
  for(i=0;i<n;i++){
    var pick=null;
    keys.forEach(function(k){
      if(step>0&&cur[k]>=100)return;
      if(step<0&&cur[k]<=0)return;
      if(pick==null||(step>0?cur[k]<cur[pick]:cur[k]>cur[pick]))pick=k;
    });
    if(pick==null)break;
    cur[pick]+=step; out[pick]+=step;
  }
  return out;
}
/* 钱不够不白嫖 (A549): applyFx 的 money 钳到 0, 旧版兜里
   只剩 3 块也能选「帮同桌带一份 -¥12」, 账面只扣 3 块、
   圈子好感照涨; 暑假陪家人 -¥800 同理。花钱的选项先
   过这道闸: 差多少明说, 不够就不结算整笔。 */
function fxMoneyShort(money,fx){
  if(!fx||!(fx.money<0))return 0;
  var have=Math.max(0,money||0);
  return have+fx.money<0?Math.round(-(have+fx.money)):0;
}
/*__socialPureEnd*/
function circleSumNow(){
  var c=(typeof window!=="undefined"&&window.__circles)||{};
  return Object.keys(c).reduce(function(a,k){return a+(c[k]||0)},0);
}
function addSocialFx(d){
  if(!d)return;
  if(typeof window==="undefined"||!window.__circles||!window.__circleAdd){
    stats.social=Math.max(0,Math.min(100,(stats.social||50)+d)); return;
  }
  var split=socialFxSplit(window.__circles,d);
  Object.keys(split).forEach(function(k){
    if(split[k])window.__circleAdd(k,split[k]);
  });
}
function applyFx(fx){
  if(!fx)return; ensureStats();
  Object.keys(fx).forEach(function(k){
    if(k==="money")stats.money=Math.max(0,(stats.money||0)+fx[k]);
    else if(k==="social")addSocialFx(fx[k]);   /* A548 认圈子, 不直写派生值 */
    else stats[k]=Math.max(0,Math.min(100,(stats[k]||0)+fx[k]));
  });
  if(campaign){
    campaign.study=stats.study; campaign.social=stats.social; campaign.money=stats.money;
    if(campaign.carry){
      if(fx.mood)campaign.carry.mood=Math.max(0,Math.min(100,campaign.carry.mood+fx.mood));
      if(fx.sleep)campaign.carry.sleep=Math.max(0,Math.min(100,campaign.carry.sleep+fx.sleep));
    }
  }
  if(fx.study>0&&typeof subjGain==="function")subjGain(weakestSubj().n,fx.study*1.2);
  renderStats();
  if(typeof checkLifeGoals==="function")checkLifeGoals();
}
function campaignDay(){return CAMPAIGN_DAYS[Math.min(campaign?campaign.day:0,CAMPAIGN_DAYS.length-1)]}
/*__labExamPureStart*/
/* 实验楼考试认考试日 (A481): 旧版 buildLab/labLights 只认
   钟点——高三模式每天 15:00-16:15 实验楼都「考试进行中」,
   16 个考生+2 个监考坐在里面, 上午场的期中/一模/三模/高考
   反倒没人; 与「实验楼只有考试时才去」(A480) 直接冲突。
   现在认 campaignDay().exam: 考试那节课前后 (提前 20 分钟
   开灯进场、交卷后留 15 分钟) 才算考试中, 其余日子空楼。 */
function labExamNow(modeName,exam,t){
  return modeName==="gao"&&!!exam&&t>=exam.t-20&&t<exam.t+55;
}
/*__labExamPureEnd*/
/* ---- 四季流转: 280天从九月初走到高考六月, 每个关键日有自己的季节天气 ----
   倒计时280≈九月初开学, 240≈十月中, 200≈十一月下旬, 160≈十二月底,
   110≈二月中, 100≈二月底百日誓师, 60≈四月初, 30≈五月初, 7/1/0≈六月高考。
   天气是这一世的固定日子 (期末下雪、期中冷雨、二模春雨), 不是现实预报;
   暂停菜单里仍可手动改天气, 下一个关键日回到季节天气。 */
var SEASONS=[
 {g:"autumn",name:"初秋",wx:"clear",wxName:"晴",leaf:0xc8a44e,tree:"earlyAutumn",actFx:{mood:1},
  desc:"九月初，暑气还没退干净，红砖楼晒得发烫。倒计时牌是新的，书也是新的。",
  tip:"秋高气爽，户外活动心情更好。"},
 {g:"autumn",name:"深秋",wx:"clear",wxName:"晴",leaf:0xb5762e,tree:"deepAutumn",actFx:{mood:2},
  desc:"十月中，落叶铺满院落，晚饭后的天黑得越来越早。第一次月考，把底子摸清了。",
  tip:"落叶季，操场散步最舒服。"},
 {g:"winter",name:"初冬",wx:"rain",wxName:"冷雨",leaf:0x8a6a3a,tree:"earlyWinter",actFx:{mood:-2,fatigue:2},
  desc:"十一月下旬，冷雨下了一整天，连廊顶上全是雨声。期中考试，实验楼的灯亮得很早。",
  tip:"冷雨天户外活动更累，能躲就躲。"},
 {g:"winter",name:"隆冬",wx:"snow",wxName:"下雪",leaf:0xdde6ee,tree:"winter",actFx:{mood:3,fatigue:2},
  desc:"十二月底，下雪了。屋顶、树冠、走廊栏板上全是雪，桶装水靠着柱脚。期末考试就在雪天里。",
  tip:"雪天活动心情好，但脚下打滑更费劲。"},
 {g:"spring",name:"初春",wx:"clear",wxName:"晴",leaf:0x9ab86a,tree:"earlySpring",actFx:{mood:2},
  desc:"二月中，风还是凉的，但天亮得早了。一模之后，倒计时只剩三位数出头。",
  tip:"初春的太阳晒着，背书都顺一点。"},
 {g:"spring",name:"春天",wx:"clear",wxName:"晴",leaf:0xe8b7c8,tree:"bloom",actFx:{mood:3},
  desc:"二月底百日誓师，立德楼前的海棠快开了。剩下一百天，拼的是谁不崩。",
  tip:"海棠季，院落里活动心情最好。"},
 {g:"spring",name:"春雨",wx:"rain",wxName:"下雨",leaf:0x7aa85c,tree:"springRain",actFx:{mood:-2,fatigue:2},
  desc:"四月初，春雨绵绵，操场湿漉漉的。二模的卷子一张接一张，错题本越订越薄。",
  tip:"春雨天户外活动打折，订正错题正好。"},
 {g:"summer",name:"初夏",wx:"clear",wxName:"晴",leaf:0x5c9a4c,tree:"earlySummer",actFx:{fatigue:2,hunger:2},
  desc:"五月初，短袖穿上了，晚自习的风扇转起来。三模之后，高考的影子越来越近。",
  tip:"天热了，活动更耗体力，记得吃饭喝水。"},
 {g:"summer",name:"夏日",wx:"clear",wxName:"晴热",leaf:0x4c8a44,tree:"summer",actFx:{fatigue:3,hunger:2,mood:-1},
  desc:"五月底，蝉开始叫了。考前一周，老师说：不学新东西了，把会的守住。",
  tip:"闷热天别硬撑，状态比多刷一套卷重要。"},
 {g:"summer",name:"夏日",wx:"clear",wxName:"晴热",leaf:0x4c8a44,tree:"summer",actFx:{fatigue:3,hunger:2,mood:-1},
  desc:"高考前一天，教室空了一半。准考证、身份证、2B铅笔，一样样装进透明文件袋。",
  tip:"今晚早点睡，明天才是正日子。"},
 {g:"summer",name:"高考日",wx:"clear",wxName:"晴热",leaf:0x4c8a44,tree:"summer",actFx:{fatigue:2,hunger:2},
  desc:"六月七日，天刚亮宿舍走廊里就有人小声背古诗文。这一世的最后一张卷子。",
  tip:"吃顿热乎的，稳住。"}];
function seasonForDay(i){return SEASONS[Math.max(0,Math.min(i==null?0:i,SEASONS.length-1))]}
function currentSeason(){return (mode==="gao"&&campaign)?seasonForDay(campaign.day):null}
function applySeasonWeather(){
  var se=currentSeason(); if(!se)return null;
  ensureLife(); life.seasons[se.g]=1;
  /* A143: 季节天气也走单一状态源, 上一局的雨声不会带进晴天关键日 */
  if(typeof syncWeatherState==="function")syncWeatherState(se.wx);
  else{
    weather=se.wx;
    if(typeof rainPts!=="undefined"&&rainPts)rainPts.visible=(se.wx==="rain");
    if(typeof setSnow==="function")setSnow(se.wx==="snow",true,true);
  }
  if(typeof leafPts!=="undefined"&&leafPts)leafPts.material.color.setHex(se.leaf);
  if(typeof applyTreeSeason==="function")applyTreeSeason(seasonTreeLook(se.tree));   /* 树冠跟关键日季节 (A37) */
  applySky();
  return se;
}
/* 户外活动受天气影响: 季节天气 (高三) 或手动天气 (漫游) 都算 */
function weatherActMod(){
  var se=currentSeason();
  if(se)return {fx:se.actFx,note:se.name+" · "+se.wxName+"："+se.tip};
  if(typeof weather!=="undefined"&&weather==="rain")
    return {fx:{mood:-2,fatigue:2},note:"下雨天户外活动更累。"};
  if(typeof weather!=="undefined"&&weather==="fog")
    return {fx:{mood:-1,fatigue:1},note:"雾天操场只看得见半圈，户外活动打折。"};
  if(snow)return {fx:{mood:3,fatigue:2},note:"雪天活动心情好，脚下小心。"};
  return {fx:{},note:""};
}
function studyScore(){
  var eff=(stats.study||0)*.45+(typeof subjAvg==="function"?subjAvg():(stats.study||0))*.55;
  return Math.min(700,180+eff*5.6);
}
function stateScore(){return Math.max(0,Math.min(750,375+(stats.sleep-50)*2+(stats.mood-50)*1.2-(stats.fatigue-50)*1.5-(stats.hunger-50)*.8))}
function setupExamDay(){
  var ci=(typeof classInfo==="function")?classInfo():{x:20,where:""};
  [[580,"上午第三节"],[920,"下午第三节"]].forEach(function(q){
    var n=schedule.filter(function(x){return x.t===q[0]})[0]; if(!n)return;
    n.n=q[1]; n.p=myClass?"高三"+myClass+"班（"+ci.where+"）":"立德楼 · 高三教室"; n.x=ci.x; n.z=-59; n.cls=true; n.alt=null; n.exam=null;
    n.fx={fatigue:5,sleep:-3,hunger:3,mood:1}; n.say="四十分钟，笔没停过。"; n.subj=n.baseSubj||null; n.subjK=n.baseSubjK||1;
  });
  var ex=campaignDay().exam; if(!ex)return;
  var n=schedule.filter(function(x){return x.t===ex.t})[0]; if(!n)return;
  n.n=(ex.t===580?"上午第三节":"下午第三节")+" · "+ex.name;
  n.p="实验楼（考试时才开灯）"; n.x=94; n.z=-92; n.cls=false; n.alt=null; n.exam=ex.name;
  n.fx={fatigue:8,sleep:-3,hunger:4,mood:0}; n.subj=null; n.subjK=1;
  n.say=ex.name==="高考"?"准考证、身份证、2B铅笔。这一世的最后一张卷子，慢慢写。":
    "平时安安静静的实验楼，今天整栋灯全亮。监考老师在门口收手机，草稿纸自备。";
}
/*__examDedupePureStart*/
/* 重过同一天不重复记账 (A223): 回主菜单再进高三是同一关键日
   从 5:45 重过, 旧版考试记录直接 push——同一场月考考两遍,
   成绩单/曲线/高考历次均分里出现两条; 缺考同理每遍 +1, 高考
   结算一场缺考扣两次 15 分; 熄灯结算 totalDone/daysDone/
   noLateDays 也每遍累加。现在以最新一遍为准: 考试记录按名
   替换 (返回上一场不同名的考试供涨跌对比), 缺考名单进出
   对应计数 ±1, 结算总账看日记页在不在 (日记按 repeat-天
   去重, 有页说明这一天已经结过账)。 */
function examUpsert(exams,rec){
  var prev=null,idx=-1;
  for(var i=0;i<exams.length;i++){
    if(exams[i].name===rec.name)idx=i;
    else prev=exams[i];
  }
  if(idx>=0)exams[idx]=rec; else exams.push(rec);
  return prev;
}
function missedNamesToggle(names,name,missed){
  var i=names.indexOf(name);
  if(missed&&i<0){names.push(name);return 1}
  if(!missed&&i>=0){names.splice(i,1);return -1}
  return 0;
}
function dayAlreadyCounted(diary,repeat,day){
  var key=(repeat||0)+"-"+day;
  return (diary||[]).some(function(e){return e.key===key});
}
/*__examDedupePureEnd*/
function onExamDone(node,firstGain){
  /* 重过同一天考试附带账只结一次 (A561): 成绩照常以最新一遍
     为准 (A223), 可错题本和心情旧版每重考一遍就再添一轮——
     回菜单重进把月考考五遍, 错题凭空多几十道、心情刷满。
     firstGain 是作息数值锁 (A231) 的同一把尺: 第一遍真赶上
     才结, 上一遍缺考这一遍真考了 firstGain 仍是 true。 */
  var settle=firstGain!==false;
  var bd=examBreakdown(), sc=bd.total;
  var addedWrong=0;
  if(settle)bd.parts.forEach(function(pt){
    var ratio=pt.score/pt.max;
    var w=ratio<.55?3:ratio<.7?2:ratio<.85?1:0;
    if(pt.n==="综合")w*=2;
    if(w){addWrong(pt.n,w); addedWrong+=w}
  });
  var weak=bd.parts.slice().sort(function(a,b){return a.score/a.max-b.score/b.max})[0];
  var topPct=examTopPct(sc,campaignDay().left);
  var prevExam=null;
  if(campaign){
    ensureCampaign();
    prevExam=examUpsert(campaign.exams,{name:node.exam,score:sc,
      left:campaignDay().left,topPct:topPct,partScores:bd.parts,
      parts:bd.parts.map(function(pt){return pt.n+" "+pt.score+"/"+pt.max}).join(" · ")});
    /* 上一遍缺考、这一遍考了: 缺考计数退回来 (A223) */
    campaign.missedExams=Math.max(0,(campaign.missedExams||0)+
      missedNamesToggle(campaign.missedNames,node.exam,false));
  }
  var prevTop=prevExam?(prevExam.topPct||examTopPct(prevExam.score,prevExam.left)):null;
  if(settle)stats.mood=Math.max(0,Math.min(100,stats.mood+(sc>=550?8:sc>=450?3:-4)));
  setTimeout(function(){checkAch()},3200);   /* 交卷面板先看, 成就提示随后 */
  chime(sc>=500?[659,880,1175]:[523,659]);
  showEvent(node.exam+" · 交卷了",
    "卷子收上去的那一刻，手心全是汗。<br><br>"+
    "<span style='font-family:Georgia,serif;font-size:44px;color:#f2c94c'>"+sc+"</span>"+
    "<span style='color:#e8c07a'> 分 / 750</span><br>"+
    bd.parts.map(function(pt){return pt.n+" <b style='color:#f4efe4'>"+pt.score+"</b>/"+pt.max}).join(" · ")+"<br>"+
    "年级位置估算约前 <b style='color:#7ee2ae'>"+topPct+"%</b>（超过约 "+(100-topPct)+"% 同届，游戏估算）"+
    (prevExam?"，比上一场 <b style='color:"+((sc-prevExam.score)>=0?"#7ee2ae":"#e8a13a")+"'>"+signed(sc-prevExam.score)+" 分</b>"+
      "，位置"+((prevTop-topPct)>=0?"前进 ":"后退 ")+Math.abs(prevTop-topPct)+" 个百分点":"，这是第一张成绩单")+"。<br>"+
    "这一场最拖后腿的是 <b style='color:#e8a13a'>"+weak.n+"</b>（掌握度 "+Math.round(subjMastery(weak.n))+"）"+
    (!settle?"。这一场今天已经考过一遍了，成绩以这一遍为准，错题和心情不重复算。":
     addedWrong?"，错题本里新添了 "+addedWrong+" 道——在「校园生活」里订正，短板能一点点补回来。":"，没什么新错题。")+"<br>"+
    "学力 "+Math.round(stats.study)+" 是底子，睡眠 "+Math.round(stats.sleep)+"、疲劳 "+Math.round(stats.fatigue)+
    "、心情 "+Math.round(stats.mood)+" 是临场状态——状态差，掌握度再高也打折。"+
    (typeof lifeBonus==="function"&&lifeBonus()?"日常过得稳、朋友也多，临场还多了 +"+lifeBonus()+" 分底气。":"")+
    (node.exam==="高考"?"<br><br>考完了。剩下的日子，照常过完今天，晚上熄灯后查分。":""),
    [{label:"收好准考证，回教室",sub:!settle?"成绩以这一遍为准":sc>=550?"心情 +8":sc>=450?"心情 +3":"心情 -4 · 错题本见",fn:function(){}}]);
}
function onExamMissed(node){
  var _d=0;
  if(campaign){
    ensureCampaign();
    _d=missedNamesToggle(campaign.missedNames,node.exam,true);
    campaign.missedExams=Math.max(0,(campaign.missedExams||0)+_d);
    /* 上一遍考了、这一遍没去: 旧成绩撤掉, 以最新一遍为准 (A223) */
    if(_d>0)campaign.exams=campaign.exams.filter(function(e){
      return e.name!==node.exam});
  }
  /* 缺考心情只在新记上缺考时扣 (A561): 旧版重过同一天每遍
     再扣 8 点, 缺考计数明明去重了、心情却叠着往下掉。 */
  if(_d>0)stats.mood=Math.max(0,stats.mood-8);
  toast("缺考了 · "+node.exam,"实验楼的灯亮了一节课，你没去。这场按缺考记，高考结算时每缺一场扣15分。"+
    (_d>0?"心情 -8。":"这一场缺考今天已经记过了，心情不重复扣。"));
}
/* ---- 每日随机校园事件: 吃饭/午休/晚饭后可能撞上, 一天最多2件 ----
   都是高三日常里真会发生的小事, 选择影响状态/人缘/零花钱, 不编造校园设施。 */
var dayEventCount=0, dayWarned={}, dayMissed={};
var DAY_EVENTS=[
 {t:"同桌的错题本",tx:"同桌把错题本推过来：「这道数学大题你会吗？我卡了两节晚自习。」",ch:[
   {label:"讲给他听，讲到他点头",fx:{study:1,social:3,mood:3}},
   {label:"把自己的解法借他抄",fx:{social:2,mood:1}},
   {label:"我也不会，一起去问老师",fx:{study:2,social:2,fatigue:2}}]},
 {t:"食堂鸡腿限量",tx:"食堂窗口贴了张纸：今日鸡腿限量。队伍已经排到门口，你前面还有十几个人。",ch:[
   {label:"排队等鸡腿",fx:{mood:6,hunger:-8,fatigue:2}},
   {label:"随便吃点，回班写题",fx:{study:1,mood:-2}},
   {label:"帮同桌也带一份",fx:{social:4,money:-12,mood:3}}]},
 {t:"课间接水",tx:"走廊里全是接水的人，桶装水只剩小半桶。后面的人催：「快点快点，要上课了。」",ch:[
   {label:"接满一大杯，慢慢喝",fx:{mood:3,fatigue:-2}},
   {label:"让后面的人先接",fx:{social:3,mood:2}},
   {label:"不接了，回座位眯一会儿",fx:{sleep:4,mood:1}}]},
 {t:"班主任找谈话",tx:"班主任在走廊叫住你，翻开成绩单：「最近状态怎么样？别光熬夜，效率比时长重要。」",ch:[
   {label:"实话实说，请他帮着分析",fx:{study:2,mood:4}},
   {label:"「挺好的」，糊弄过去",fx:{mood:-2}},
   {label:"顺便问了道压轴题",fx:{study:3,fatigue:2}}]},
 {t:"宿舍卧谈会",tx:"熄灯后卧谈会又开始了，从高考聊到以后想去哪座城市，宿管的手电在走廊那头晃。",ch:[
   {label:"聊到尽兴再睡",fx:{social:5,mood:6,sleep:-5}},
   {label:"听一会儿就睡",fx:{social:2,mood:3,sleep:2}},
   {label:"戴耳塞，默背古诗文",fx:{study:1,sleep:3,social:-1}}]},
 {t:"操场散步",tx:"晚饭后操场上全是散步的人，红跑道一圈又一圈，有人边走边背单词。",ch:[
   {label:"走两圈，放空脑子",fx:{mood:6,fatigue:-3,sleep:2}},
   {label:"边走边背英语作文",fx:{study:2,mood:2}},
   {label:"去篮球场投几个篮",fx:{mood:7,fatigue:5,social:3}}]},
 {t:"试卷发下来了",tx:"上次小测的卷子发下来，分数比预想的低。同桌探头看了一眼，又默默把自己的卷子翻了过去。",ch:[
   {label:"把错题一道道订正",fx:{study:3,mood:-2,fatigue:3}},
   {label:"塞进桌洞，眼不见心不烦",fx:{mood:2,study:-1}},
   {label:"去找老师问错在哪",fx:{study:2,mood:3,social:1}}]},
 {t:"家里打来电话",tx:"课间，家里打来电话：「吃得怎么样？别太累，考成什么样都是咱家孩子。」",ch:[
   {label:"多聊几句，报喜不报忧",fx:{mood:7,social:2}},
   {label:"「挺好的」，挂了回去写题",fx:{study:1,mood:2}},
   {label:"说想吃家里的饭了",fx:{mood:5,hunger:4}}]},
 {t:"连廊里撞见岳主任",tx:"去连廊厕所的路上，岳主任夹着本子迎面走来，眼睛扫过每一个人。",ch:[
   {label:"主动打招呼：「主任好」",fx:{mood:2,social:2}},
   {label:"低头快走，假装赶时间",fx:{mood:-1}},
   {label:"绕去另一栋的厕所",fx:{fatigue:3,mood:1}}]},
 {t:"海棠花开了",season:"spring",tx:"立德楼前那棵海棠开了，白粉一片。路过的人都慢了两步，有人掏出手机偷偷拍了一张。",ch:[
   {label:"站着看一会儿",fx:{mood:6,sleep:1}},
   {label:"在心里许个愿：考上想去的学校",fx:{mood:4,study:1}},
   {label:"看一眼就走，卷子还没写完",fx:{study:1,mood:-1}}]}];
var SEASON_EVENTS=[
 {g:"autumn",t:"落叶扫不完",tx:"院落里的落叶扫了又落，值日生抱着扫帚叹气。风一吹，金黄一片全往走廊里钻。",ch:[
   {label:"帮着扫一会儿",fx:{social:3,mood:3,fatigue:2}},
   {label:"踩着落叶去接水",fx:{mood:4}},
   {label:"捡一片最完整的夹进书里",fx:{mood:5,study:1}}]},
 {g:"winter",t:"热水袋争夺战",tx:"天冷了，课间接热水的人排到走廊那头。桶装水边上全是抱着杯子哈气的人。",ch:[
   {label:"排队接满一杯热水",fx:{mood:4,fatigue:-2}},
   {label:"让冻得发抖的同学先接",fx:{social:4,mood:3}},
   {label:"回座位把手揣兜里背单词",fx:{study:2,mood:1}}]},
 {g:"winter",t:"雪地里写字",tx:"走廊栏板上的雪没人动过，白白一层。有人用手指在上面写了个「考」字，又赶紧抹掉。",ch:[
   {label:"在旁边写上自己的目标分",fx:{mood:5,study:1}},
   {label:"团个雪球，假装要扔同桌",fx:{mood:6,social:3,fatigue:2}},
   {label:"看一眼就走，教室里暖和",fx:{mood:2}}]},
 {g:"spring",t:"风把卷子吹跑了",tx:"春天的风说来就来，桌上的卷子哗啦啦飞出去两张，追到走廊那头才踩住。",ch:[
   {label:"追回来，顺便帮同桌也捡了",fx:{social:3,mood:3,fatigue:2}},
   {label:"拿书压住剩下的，继续写",fx:{study:2,mood:1}},
   {label:"站在走廊里吹会儿风",fx:{mood:5,sleep:1}}]},
 {g:"summer",t:"风扇底下的位置",tx:"天热起来了，教室风扇底下那几个位置成了香饽饽。午休趴桌，后背全是汗。",ch:[
   {label:"去接杯凉水，洗把脸",fx:{mood:4,fatigue:-3}},
   {label:"把风扇调到摇头，大家轮着吹",fx:{social:4,mood:3}},
   {label:"心静自然凉，继续刷题",fx:{study:2,fatigue:2}}]},
 {g:"summer",t:"蝉叫得人心慌",tx:"窗外蝉叫成一片，越听越热。老师把窗户关上：「听不见就不热了，继续继续。」",ch:[
   {label:"跟着老师的节奏走",fx:{study:2,mood:2}},
   {label:"在草稿纸上画只蝉",fx:{mood:4}},
   {label:"默背一首古诗压压心慌",fx:{study:2,mood:3}}]}];
function maybeDayEvent(node){
  if(mode!=="gao"||dayEventCount>=2)return false;
  if(!/早饭间|午饭间|午休|晚饭/.test(node.n))return false;
  if(Math.random()>.55)return false;
  dayEventCount++; syncDayState();   /* 重过同一天不重刷随机事件 (A232) */
  var se=currentSeason();
  var pool=DAY_EVENTS.filter(function(e){return !e.season||(se&&e.season===se.g)})
    .concat(se?SEASON_EVENTS.filter(function(e){return e.g===se.g}):[]);
  var ev=pool[Math.floor(Math.random()*pool.length)];
  showEvent(ev.t,ev.tx+"<br><br><span style='color:#93a0ba'>"+fmt(timeMin)+" · "+campaignDay().label+"</span>",
    ev.ch.map(function(c){
      var short=fxMoneyShort(stats.money,c.fx);
      return {label:c.label,
        sub:short?fxText(c.fx)+" · 钱不够，还差 ¥"+short:fxText(c.fx),
        fn:function(){
          /* 点的时候再查一遍: 排队等面板期间钱可能已经花掉 */
          var s2=fxMoneyShort(stats.money,c.fx);
          if(s2){toast(ev.t,"摸了摸兜，手里只剩 ¥"+
            Math.round(stats.money||0)+"，还差 ¥"+s2+"。这份先不带了，下次家里给了生活费再说。");return}
          applyFx(c.fx); toast(ev.t,fxText(c.fx));
        }};}));
  return true;
}
function stateWarn(){
  var w=null;
  if(stats.sleep<25&&!dayWarned.sleep){dayWarned.sleep=1;w=["困得睁不开眼了","睡眠只剩 "+Math.round(stats.sleep)+"。上课效率已经打折，午休和熄灯别再熬了。"]}
  else if(stats.fatigue>85&&!dayWarned.fatigue){dayWarned.fatigue=1;w=["累到极限了","疲劳 "+Math.round(stats.fatigue)+"。再硬撑学力也涨不动，吃饭、散步、早点睡。"]}
  else if(stats.hunger>85&&!dayWarned.hunger){dayWarned.hunger=1;w=["饿得心慌","饥饿 "+Math.round(stats.hunger)+"。下一顿饭别错过，饿着肚子听不进去课。"]}
  else if(stats.mood<20&&!dayWarned.mood){dayWarned.mood=1;w=["心情沉到谷底","心情只剩 "+Math.round(stats.mood)+"。去操场走走、找同学聊聊，比多刷一套卷管用。"]}
  /* 暂停/面板开着时排队等关面板 (A194/A195), 回菜单攒着进高三补播 (A196);
     旧版 !paused 守卫在暂停时把警告吞掉, dayWarned 已记当天不再提醒。 */
  if(w){syncDayState(); delayedToast(w[0],w[1],3600,"gao")}
}
/* ---- 校园生活: 每日小目标 + 同学熟悉度 + 自由活动 ----
   作息之外怎么过日子也算数: 和人说话、去操场/球场/院落活动、
   把状态守住, 都会攒生活点, 影响当天评价、考试临场和结局记录。
   活动地点只用校园里已有的操场、篮球场、立德楼院落、广场、宿舍楼下。 */
var life=null;
function newLife(){return {day:-1,goals:[],progress:{talkNames:[],lesson:0,meal:0,medal:0,act:0,healthy:0},
  done:{},bonusDay:-1,acts:{},rel:{},points:0,totalActs:0,totalTalks:0,helped:0,shots:0,goalsDone:0,
  baseStudy:38,baseSocial:50,baseCircleSum:-1,subj:null,small:{},wrong:{},fixed:0,fixDay:{},ach:{},bestDay:0,noLateDays:0,daysDone:0,seasons:{},snowDay:0,target:0,diary:[],spent:0,treats:0,plusMeals:0,allowance:0,buyDay:{},daySpent:0,taskDone:{},dayState:null}}
function ensureLife(){
  if(!life)life=newLife();
  life.progress=life.progress||{}; life.progress.talkNames=life.progress.talkNames||[];
  life.done=life.done||{}; life.acts=life.acts||{}; life.rel=life.rel||{}; life.goals=life.goals||[];
  life.wrong=life.wrong||{}; life.fixDay=life.fixDay||{}; life.ach=life.ach||{};
  life.small=life.small||{};
  if(life.bestDay==null)life.bestDay=0;
  if(life.noLateDays==null)life.noLateDays=0;
  if(life.daysDone==null)life.daysDone=0;
  if(life.fixed==null)life.fixed=0;
  life.seasons=life.seasons||{}; if(life.snowDay==null)life.snowDay=0;
  if(!Array.isArray(life.diary))life.diary=[];
  if(life.target==null)life.target=0;
  if(life.spent==null)life.spent=0;
  if(life.treats==null)life.treats=0;
  if(life.plusMeals==null)life.plusMeals=0;
  if(life.allowance==null)life.allowance=0;
  if(life.daySpent==null)life.daySpent=0;
  life.buyDay=life.buyDay||{};
  life.taskDone=life.taskDone||{};   /* 作息数值锁 (A231), 旧存档没有就空表 */
  if(!life.subj)life.subj={};
  SUBJ_DEFS.forEach(function(d){
    if(life.subj[d.n]==null)life.subj[d.n]=d.base;
    if(life.wrong[d.n]==null)life.wrong[d.n]=d.wrong0;
  });
  return life;
}
/* ---- 科目掌握度 + 错题本: 语数英各150、综合300 (选科未知不编物化生) ----
   上课涨对应科目, 状态差会攒错题; 考试按科目出分, 短板拖总分;
   订正错题花时间补短板。日常里所有「学力+」都优先补最弱那科。 */
var SUBJ_DEFS=[
 {n:"语文",max:150,base:44,wrong0:3,color:"#e8a13a"},
 {n:"数学",max:150,base:36,wrong0:6,color:"#5ec8e8"},
 {n:"英语",max:150,base:32,wrong0:7,color:"#7ee2ae"},
 {n:"综合",max:300,base:40,wrong0:8,color:"#b48ce8"}];
function subjMastery(n){ensureLife();return life.subj[n]==null?38:life.subj[n]}
function subjAvg(){
  ensureLife();
  return SUBJ_DEFS.reduce(function(a,d){return a+life.subj[d.n]},0)/SUBJ_DEFS.length;
}
function weakestSubj(){
  ensureLife();
  return SUBJ_DEFS.slice().sort(function(a,b){return life.subj[a.n]-life.subj[b.n]})[0];
}
function subjGain(n,amt){
  ensureLife();
  if(life.subj[n]==null||!amt)return;
  var cur=life.subj[n];
  life.subj[n]=Math.max(0,Math.min(100,cur+amt*(amt>0?(1-cur/135):1)));
}
function addWrong(n,cnt){
  ensureLife();
  life.wrong[n]=(life.wrong[n]||0)+cnt;
}
function wrongTotal(){
  ensureLife();
  return SUBJ_DEFS.reduce(function(a,d){return a+(life.wrong[d.n]||0)},0);
}
function examBreakdown(){
  ensureLife();
  var stateAdj=(stats.sleep-60)*.0012+(stats.mood-60)*.0007-
    (stats.fatigue-40)*.001-(stats.hunger-40)*.0005+
    (typeof lifeBonus==="function"?lifeBonus():0)/750;
  var parts=SUBJ_DEFS.map(function(d){
    var ratio=.24+life.subj[d.n]*.0072+stateAdj+(Math.random()*.07-.035);
    ratio=Math.max(.05,Math.min(.97,ratio));
    return {n:d.n,max:d.max,score:Math.round(d.max*ratio)};
  });
  return {parts:parts,total:parts.reduce(function(a,p){return a+p.score},0)};
}
/* ---- 成绩单与排名趋势 ----
   学校真实人数与公布排名未知, 不编具体名次: 只按分数和考试阶段估算
   「年级约前百分之几」, 并明确标成游戏估算。越接近高考, 同届整体越强,
   同样的分数位置会略靠后; 涨分和位置变化分开看, 才知道是真进步还是卷子简单。 */
function examTopPct(score,left){
  var mean=478-Math.max(0,Math.min(280,left==null?120:left))*.16;
  var z=(score-mean)/78;
  var t=1/(1+.3275911*Math.abs(z)/Math.SQRT2);
  var erf=1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t*
    Math.exp(-z*z/2);
  var cdf=.5*(1+(z<0?-erf:erf));
  return Math.max(1,Math.min(99,Math.round((1-cdf)*100)));
}
function parseExamParts(exam){
  if(!exam)return [];
  if(Array.isArray(exam.partScores)&&exam.partScores.length)return exam.partScores;
  var out=[], re=/(语文|数学|英语|综合)\s+(\d+)\/(\d+)/g, m;
  while((m=re.exec(String(exam.parts||"")))!==null)
    out.push({n:m[1],score:+m[2],max:+m[3]});
  return out;
}
function examReportList(){
  if(!campaign||!campaign.exams)return [];
  return campaign.exams.map(function(e,i){
    var prev=i?campaign.exams[i-1]:null;
    var top=e.topPct||examTopPct(e.score,e.left);
    var prevTop=prev?(prev.topPct||examTopPct(prev.score,prev.left)):null;
    var parts=parseExamParts(e);
    var weak=parts.length?parts.slice().sort(function(a,b){return a.score/a.max-b.score/b.max})[0]:null;
    var strong=parts.length?parts.slice().sort(function(a,b){return b.score/b.max-a.score/a.max})[0]:null;
    return {name:e.name,score:e.score,left:e.left,topPct:top,parts:parts,weak:weak,strong:strong,
      delta:prev?e.score-prev.score:null,
      rankDelta:prevTop==null?null:prevTop-top};
  });
}
function latestExamReport(){
  var list=examReportList();
  return list.length?list[list.length-1]:null;
}
function bestExamTopPct(){
  var list=examReportList();
  return list.length?Math.min.apply(null,list.map(function(e){return e.topPct})):null;
}
function signed(n){return (n>0?"+":"")+n}
function reportAdvice(r){
  ensureLife();
  var weak=r.weak||weakestSubj();
  var wrong=life.wrong[weak.n]||0;
  var head="";
  if(r.delta==null)head="这是这一世第一张成绩单，先把底子摸清。";
  else if(r.delta>=30)head="这一场涨了 "+r.delta+" 分，是实打实的进步，别急着飘。";
  else if(r.delta<=-25)head="这一场掉了 "+(-r.delta)+" 分，先别否定自己——多半是状态和短板一起拖的。";
  else if(r.rankDelta>2)head="分数变化不大，但位置往前挪了 "+r.rankDelta+" 个百分点，说明你比同届进步得快。";
  else if(r.rankDelta<-2)head="分数没怎么掉，位置却退了 "+(-r.rankDelta)+" 个百分点——别人都在往前跑。";
  else head="这一场和上一场差不多，稳是稳，还差一口气往上冲。";
  var target="";
  if(life.target){
    target=r.score>=life.target?"已经够着你定的 "+life.target+" 分目标，接下来守住状态和容错。":
      "离你定的 "+life.target+" 分还差 "+(life.target-r.score)+" 分。";
  }else target="还没定目标分，在上面的「目标分 · 冲刺计划」里选一个，成绩单才有奔头。";
  return head+target+" 下一步先补 <b style='color:#e8a13a'>"+weak.n+"</b>"+
    (wrong?"：错题本里还有 "+wrong+" 道，订正比新刷一套卷更划算。":"：错题本暂时没欠账，上课把掌握度再往上抬。");
}
function reportHtml(){
  var list=examReportList();
  if(!list.length)return "<div class='secTitle'>成绩单 · 排名趋势</div>"+
    "<div class='note'>还没考过第一场。去实验楼交完卷，这里会出现成绩单：总分、各科分、年级位置估算、和上一场比涨了还是掉了。</div>";
  var r=list[list.length-1], prev=list.length>1?list[list.length-2]:null;
  var prevParts={};
  if(prev)prev.parts.forEach(function(p){prevParts[p.n]=p.score});
  var subjRows=r.parts.map(function(p){
    var def=SUBJ_DEFS.filter(function(d){return d.n===p.n})[0]||{color:"#e8c07a"};
    var pct=Math.round(p.score/p.max*100);
    var d=prevParts[p.n]==null?null:p.score-prevParts[p.n];
    var tag=r.weak&&p.n===r.weak.n?"当前短板":r.strong&&p.n===r.strong.n?"这一场强项":"";
    return "<div class='reportSubj'><span class='nm'>"+p.n+(tag?"<small>"+tag+"</small>":"")+"</span>"+
      "<span class='bar'><i style='width:"+pct+"%;background:"+def.color+"'></i></span>"+
      "<span class='meta'><b>"+p.score+"</b> / "+p.max+" · "+pct+"%"+
      (d==null?"":"<br><span style='color:"+(d>=0?"#7ee2ae":"#e8a13a")+"'>比上场 "+signed(d)+"</span>")+
      "</span></div>";
  }).join("");
  var hist=list.slice().reverse().map(function(e){
    return "<div class='reportRow'><span>"+escHtml(e.name)+
      (e.weak?"<br><small style='color:#93a0ba'>短板 "+e.weak.n+" "+e.weak.score+"/"+e.weak.max+"</small>":"")+"</span>"+
      "<span><b>"+e.score+"</b> 分"+
      (e.delta==null?"":"<br><span class='"+(e.delta>=0?"up":"down")+"'>"+signed(e.delta)+"</span>")+"</span>"+
      "<span style='text-align:right'>约前 <b>"+e.topPct+"%</b>"+
      (e.rankDelta==null?"":"<br><span class='"+(e.rankDelta>=0?"up":"down")+"'>位置 "+signed(e.rankDelta)+"</span>")+
      "</span></div>";
  }).join("");
  return "<div class='secTitle'>成绩单 · 排名趋势</div><div class='reportBox'>"+
    "<div class='reportHead'><span>"+escHtml(r.name)+"<br><span class='score'>"+r.score+"</span> 分 / 750"+
    (r.delta==null?"":"<br><span style='color:"+(r.delta>=0?"#7ee2ae":"#e8a13a")+"'>比上一场 "+signed(r.delta)+" 分</span>")+"</span>"+
    "<span class='rank'>年级位置估算<br>约前 <b>"+r.topPct+"%</b><br>超过约 "+(100-r.topPct)+"% 同届"+
    (r.rankDelta==null?"":"<br><span style='color:"+(r.rankDelta>=0?"#7ee2ae":"#e8a13a")+"'>位置"+(r.rankDelta>=0?"前进 ":"后退 ")+Math.abs(r.rankDelta)+" 个百分点</span>")+
    "</span></div>"+subjRows+
    "<p class='reportAdvice'>"+reportAdvice(r)+"</p>"+
    "<div class='reportHist'>"+hist+"</div>"+
    "<p class='reportAdvice' style='color:#93a0ba;font-size:12px'>排名是游戏按分数和考试阶段估算的位置，不是学校公布的真实名次；越接近高考同届整体越强，同分位置会略靠后。</p></div>";
}
var lifeMsg="";
function fixWrong(n){
  ensureLife(); pruneLifeStampMaps();   /* A216 */
  var fg=fixWrongGate(mode,timeMin,mode==="gao"&&campaign?campaignDay().exam:null);
  if(!fg.ok){
    lifeMsg=fg.why==="exam"?"正在考试，卷子还没交——错题等考完再订正。":
      "熄灯了，宿舍都睡了。错题本合上，明早早读再订正。";
    openLife(); return;
  }
  /* A598 面板结算认现场: 被盯/打架/计时跑/骑车/飞行/躺着
     时不订正, 也不推进 15 分钟跳过眼前的事 */
  var sg=(typeof __panelSettleGateNow==="function")?
    __panelSettleGateNow():"";
  if(sg){
    lifeMsg=panelSettleNote(sg)+"，错题等站稳了再订正。";
    openLife(); return;
  }
  var stamp=lifeStamp(), key=stamp+"|"+n;
  if(!(life.wrong[n]>0)){lifeMsg=n+"错题本是空的——这一科暂时没欠账。";openLife();return}
  if((life.fixDay[key]||0)>=2){
    lifeMsg=n+(mode==="gao"?"今天已经订正两轮了，再订正也记不住。明天再来，或者先去上课、吃饭、睡觉。":
      "这一阵已经订正两轮了，再订正也记不住。过一会儿再来，或者先去校园里走走。");
    openLife();return;
  }
  life.fixDay[key]=(life.fixDay[key]||0)+1;
  var cleared=Math.min(life.wrong[n],life.wrong[n]>=6?2:1);
  life.wrong[n]-=cleared; life.fixed+=cleared;
  subjGain(n,1.7);
  stats.study=Math.min(100,(stats.study||0)+.3);
  stats.mood=Math.min(100,stats.mood+2);
  stats.fatigue=Math.min(100,stats.fatigue+3);
  stats.hunger=Math.min(100,stats.hunger+1);
  if(campaign)campaign.study=stats.study;
  var mins="";
  if(mode==="gao"&&!dayOver){
    timeMin=Math.min(1354,timeMin+15); mins="花了 15 分钟，";
    applySky();
  }
  lifeMsg="订正了 "+cleared+" 道"+n+"错题："+mins+"掌握度涨到 "+Math.round(life.subj[n])+
    "，错题本还剩 "+life.wrong[n]+" 道。疲劳 +3——补短板也得量力而行。";
  chime([659,880]);
  checkLifeGoals(); checkAch(true);
  openLife();
}
/* 漫游时段戳带本次打开的会话标记 (A214): 旧版只有 r+时段号,
   elapsed 每次打开从 0 数, 存档里上一局的 r0/r1 锁读回来正好
   撞上新一局的头两个时段——刚进漫游小互动/说话/加餐/订正就
   被告知「刚涨过」, 其实这局一次没做。现在漫游戳是
   r<会话>-<时段>: 同一次打开里回菜单再进漫游锁照常 (elapsed
   不重置), 重新打开页面是新会话、旧锁不误锁; 高三 d<天> 不变。 */
var __lifeSession=(Date.now()%1679616).toString(36);
/*__stampPureStart*/
/* 复读年份进戳 (A217): 旧版高三戳只有 d<天>, 复读后 day 从 0
   重数, 保留下来的熟悉度 last 正好撞上去年同一天——那天跟谁
   认真聊都说「今天已经聊过」不涨。第一年戳不变 (旧存档照常),
   复读起 d<复读次数>-<天>, 跟日记 key 同一规矩。 */
function gaoStamp(repeat,day){return repeat?"d"+repeat+"-"+day:"d"+day}
/* 加餐/订正的日期键只留当前戳 (A216): buyDay/fixDay 以前按
   「戳|项目」只增不减, 过十来个关键日就上百键, 存档码越滚
   越长; 清洗又只留最旧 64 个、把最新那天的限购记录丢掉,
   读档回来当天能再买满一轮。旧戳永远不会再对上 (高三天数
   只往前、漫游会话每次打开都换), 用到时顺手清掉。 */
function pruneStampMap(map,stamps){
  if(!map||typeof map!=="object")return map;
  var keep=(Array.isArray(stamps)?stamps:[stamps]).filter(Boolean)
    .map(function(s){return s+"|"});
  for(var k in map){
    var ok=false;
    for(var i=0;i<keep.length;i++)if(k.indexOf(keep[i])===0){ok=true;break}
    if(!ok)delete map[k];
  }
  return map;
}
/* 作息节点数值同一天只结算一次 (A231): A223 修了重过同一关键日
   考试/总账重复记账, 可每节课的学力、科目掌握度、人缘照样叠——
   回菜单再进高三把一天的课重上几遍, 学力科目人缘一路刷到顶,
   考试分跟着涨。现在每个作息节点同一天 (含复读年份戳) 只结算
   一次数值, 重过照常赶上、照常出提示, 只说清数值不重复算;
   旧日期的锁顺手清掉, 存档码不越滚越长。 */
function taskGainOnce(map,stamp,idx){
  if(!map||typeof map!=="object")return true;
  pruneStampMap(map,[stamp]);
  var k=stamp+"|"+idx;
  if(map[k])return false;
  map[k]=1;
  return true;
}
/* 当日状态重过同一天不重置 (A232): 随机事件计数、状态警告、
   请假条时限以前只活在全局变量里, startGao 一律清零——重过
   同一天随机事件能再刷两轮数值; 反过来请了假重过, 假条时限
   没了、小互动锁却记着「今天请过了」不能重开, 错过作息照样
   扣心情。现在跟生活数据一起按日期戳存, 同一天回来原样接上,
   换一天 (或复读换一年) 才清零。 */
function dayStateFor(saved,stamp){
  var fresh={stamp:stamp,ev:0,warn:{},leave:0,miss:{}};
  if(!saved||typeof saved!=="object"||saved.stamp!==stamp)return fresh;
  var warn={}, src=saved.warn&&typeof saved.warn==="object"?saved.warn:{};
  ["sleep","fatigue","hunger","mood"].forEach(function(k){
    if(src[k])warn[k]=1; });
  var ev=typeof saved.ev==="number"&&isFinite(saved.ev)?Math.round(saved.ev):0;
  var leave=typeof saved.leave==="number"&&isFinite(saved.leave)?Math.round(saved.leave):0;
  /* 错过作息的心情账跟当日状态一起走 (A561): 旧版错过一节
     心情 -3 只活在主循环里, 重过同一天每遍再扣一遍, 一天
     的课错两遍心情直接见底; 现在记下错过的是哪几个节点,
     同一天只扣一次, 换一天/复读换一年清零。 */
  var miss={}, msrc=saved.miss&&typeof saved.miss==="object"?saved.miss:{};
  for(var mk in msrc){
    var mi=+mk;
    if(msrc[mk]&&mi>=0&&mi<64&&Math.floor(mi)===mi)miss[mi]=1;
  }
  return {stamp:stamp,ev:Math.max(0,Math.min(2,ev)),warn:warn,
    leave:Math.max(0,Math.min(1800,leave)),miss:miss};
}
function missOnce(map,idx){
  if(!map||typeof map!=="object")return true;
  if(map[idx])return false;
  map[idx]=1;
  return true;
}
/* 双模式账本同存 (A562): 熟悉度/小互动/自由活动旧版只记一个戳,
   高三聊完切漫游再切回来, 漫游戳把高三戳顶掉, 同一个人同一天
   又能认真聊涨一遍; 小互动与活动同理, 来回切模式就是刷数值。
   现在高三 d 戳与漫游 r 戳各留最新一个 (竖线拼, 旧存档单戳
   照常认), 同族新戳顶旧戳、另一边原样保留。 */
function stampSeen(saved,stamp){
  return typeof saved==="string"&&saved.split("|").indexOf(stamp)>=0;
}
function stampMark(saved,stamp){
  var parts=(typeof saved==="string"?saved.split("|"):
    (saved===1?["1"]:[])).filter(Boolean);
  parts=parts.filter(function(p){return p.charAt(0)!==stamp.charAt(0)});
  parts.push(stamp);
  return parts.join("|");
}
/* 每日任务/课程防刷/跑腿次数的双模式账本 (A562): 旧版同样只有
   一个槽, 切模式就整本清零重来——每日奖励、课程同科上限、
   跑腿三单、道歉一次全能靠来回切刷。现在高三键与漫游键各留
   最新一本, 同模式换天顶掉旧本、另一边不丢。 */
function ledgerEntry(ledger,key,fresh){
  if(!ledger||typeof ledger!=="object")ledger={};
  var fam=key.indexOf("gao")===0?"gao":"roam";
  Object.keys(ledger).forEach(function(k){
    if(k!==key&&k.indexOf(fam)===0)delete ledger[k]; });
  if(!ledger[key]||typeof ledger[key]!=="object")ledger[key]=fresh;
  return ledger[key];
}
/*__stampPureEnd*/
function syncDayState(){
  if(!campaign)return;
  ensureLife();
  life.dayState={stamp:gaoStamp(campaign.repeat,campaign.day),
    ev:dayEventCount||0,warn:Object.assign({},dayWarned||{}),
    leave:typeof leaveUntil!=="undefined"?(leaveUntil||0):0,
    miss:Object.assign({},typeof dayMissed!=="undefined"?dayMissed:{})};
}
function lifeStamp(){return campaign&&mode==="gao"?gaoStamp(campaign.repeat,campaign.day):
  "r"+__lifeSession+"-"+Math.floor(elapsed/240)}
function pruneLifeStampMaps(){
  if(mode==="menu")return;   /* 菜单里不算数, 别动两个模式的限购 */
  ensureLife();
  /* 高三今天与漫游这一阵的戳都留: 只留当前模式的, 来回切
     模式就能把另一边当天的限购/订正次数清掉重刷。 */
  var stamps=[lifeStamp(),
    campaign?gaoStamp(campaign.repeat,campaign.day):null,
    "r"+__lifeSession+"-"+Math.floor(elapsed/240)];
  pruneStampMap(life.buyDay,stamps); pruneStampMap(life.fixDay,stamps);
}
/* 小互动跟认真说话同一把锁 (A212): 旧版看海报/后黑板/窗边/接水/
   开窗/洗脸/摸猫/搭话每点一次心情涨一截, 站着连点就把心情点满;
   趴桌/躺床连点刷睡眠, 食堂窗口连点三顿并一顿, 乐事「忍住」
   无限次白拿, 请假条/零食架/舞台同理。现在每个小互动同一天
   (漫游同一时段)只涨一次: 之后照样能点、台词照看, 不涨数值,
   选项副标题如实写。食堂按早午晚三顿分开算。投篮/计时跑这种
   真出力气的不进这把锁。
   A213 再堵换房间: 旧键带房间名 (nap@高三1班 / bed@男生宿舍…),
   逐间教室趴桌、逐间宿舍躺床照样把睡眠刷满。现在同一种小事
   只认类别 (键里 @ 后面的房间名不算新的一份), 不同小事仍各算
   一份; a144 旧存档的房间键读到时自动认账并迁成类别键。 */
function smallKey(key){return String(key).split("@")[0]}
function smallDone(key){
  ensureLife(); life.small=life.small||{};
  var ck=smallKey(key), st=lifeStamp();
  if(stampSeen(life.small[ck],st))return true;   /* A562 双戳 */
  for(var k in life.small){
    if(k.indexOf(ck+"@")===0&&stampSeen(life.small[k],st)){
      life.small[ck]=stampMark(life.small[ck],st);
      return true;   /* 旧存档房间键认账 */
    }
  }
  return false;
}
function smallGain(key){
  if(smallDone(key))return false;
  var ck=smallKey(key);
  life.small[ck]=stampMark(life.small[ck],lifeStamp()); return true;
}
function smallSub(key,tx,doneTx){
  return smallDone(key)?(doneTx||
    (mode==="gao"?"今天已经涨过了 · 明天再涨":"刚涨过 · 过一会儿再涨")):tx;
}
function smallNote(){
  return mode==="gao"?"（这一份今天已经涨过了，明天再来。）":
    "（这一份刚涨过，过一会儿再来。）";
}
function relStage(pts){return pts>=70?"很熟":pts>=45?"朋友":pts>=25?"熟人":pts>=10?"眼熟":"陌生"}
function relFor(name){
  ensureLife();
  if(!life.rel[name])life.rel[name]={pts:0,talks:0,last:""};
  return life.rel[name];
}
/*__relRenamePureStart*/
/* 改名认人 (A569): 熟悉度按名字记账, 名册改名旧版只换显示名,
   熟悉度/每日认真聊额度/表白认的本人熟悉度全留在旧名下,
   新名从陌生人重新算, 朋友数还把同一个人算两遍。现在改名
   把账迁到新名: 熟悉度取高不相加 (改成和别人同名不白嫖),
   说话次数相加, 双戳取并集 (今天聊过改完名也不能再刷)。 */
function relRenameMerge(rel,oldName,newName){
  if(!rel||typeof rel!=="object"||!oldName||!newName||
     oldName===newName||!rel[oldName])return rel;
  var src=rel[oldName], dst=rel[newName];
  if(!dst){rel[newName]=src;delete rel[oldName];return rel}
  dst.pts=Math.max(dst.pts||0,src.pts||0);
  dst.talks=(dst.talks||0)+(src.talks||0);
  var stamps={};
  [dst.last,src.last].forEach(function(s){
    String(s||"").split("|").forEach(function(x){if(x)stamps[x]=1});
  });
  dst.last=Object.keys(stamps).join("|");
  delete rel[oldName];
  return rel;
}
/*__relRenamePureEnd*/
window.__relRename=function(oldName,newName){
  if(!oldName||!newName||oldName===newName)return;
  ensureLife();
  relRenameMerge(life.rel,oldName,newName);
  var names=life.progress&&life.progress.talkNames;
  if(Array.isArray(names)){
    var seen={},out=[];
    names.forEach(function(n){
      var v=n===oldName?newName:n;
      if(!seen[v]){seen[v]=1;out.push(v)}
    });
    life.progress.talkNames=out;
  }
};
function friendCount(){
  ensureLife();
  return Object.keys(life.rel).filter(function(k){return life.rel[k].pts>=45}).length;
}
function lifeBonus(){
  ensureLife();
  return Math.min(8,friendCount()*2+Math.floor((life.points||0)/5));
}
/* ---- 成就纪念册 + 成绩曲线 + 这一世回顾 ----
   成就全部由已有计数派生 (纪念章/考试/错题/朋友/小目标/活动),
   不新增编造的校园设施; 解锁状态存 life.ach, 随存档码走, 旧存档自动补。 */
function examBest(){
  if(!campaign||!campaign.exams||!campaign.exams.length)return 0;
  return campaign.exams.reduce(function(a,e){return Math.max(a,e.score||0)},0);
}
var ACH_DEFS=[
 {id:"medal1",n:"第一枚纪念章",d:"在校园里收下任意 1 枚金色纪念章",t:function(){return medalCount()>=1}},
 {id:"medal7",n:"半个校园",d:"集齐 7 枚校园纪念章",t:function(){return medalCount()>=7}},
 {id:"medal14",n:"十四枚集齐",d:"14 枚纪念章一枚不落，这个校园又走完了一遍",t:function(){return medalCount()>=14}},
 {id:"exam1",n:"实验楼交卷",d:"在实验楼完成任意一场考试",t:function(){return !!(campaign&&campaign.exams&&campaign.exams.length)}},
 {id:"exam500",n:"五百分俱乐部",d:"任意一场考试考到 500 分以上",t:function(){return examBest()>=500}},
 {id:"exam600",n:"六百分俱乐部",d:"任意一场考试考到 600 分以上",t:function(){return examBest()>=600}},
 {id:"gk600",n:"金榜题名",d:"高考结算 600 分以上",t:function(){return !!(campaign&&campaign.gk>=600)}},
 {id:"fix10",n:"错题不过夜",d:"累计订正 10 道错题",t:function(){return life.fixed>=10}},
 {id:"fix30",n:"红笔用完一支",d:"累计订正 30 道错题",t:function(){return life.fixed>=30}},
 {id:"noweak",n:"没有短板",d:"最弱一科掌握度也补到 60",t:function(){return subjMastery(weakestSubj().n)>=60}},
 {id:"subj70",n:"四科都站稳",d:"语数英综合平均掌握度达到 70",t:function(){return subjAvg()>=70}},
 {id:"goals9",n:"小目标达人",d:"累计完成 9 个每日小目标",t:function(){return life.goalsDone>=9}},
 {id:"acts10",n:"校园熟客",d:"累计完成 10 次自由活动",t:function(){return life.totalActs>=10}},
 {id:"talks20",n:"话匣子",d:"累计认真说过 20 次话",t:function(){return life.totalTalks>=20}},
 {id:"friend3",n:"朋友三五",d:"和 3 个人熟悉度达到「朋友」",t:function(){return friendCount()>=3}},
 {id:"help5",n:"热心肠",d:"累计帮过同学 5 次",t:function(){return life.helped>=5}},
 {id:"shots10",n:"球场常客",d:"在篮球场累计投篮 10 次",t:function(){return life.shots>=10}},
 {id:"crush40",n:"林小满的朋友",d:"和林小满好感达到 40，成为朋友",t:function(){return typeof crush!=="undefined"&&crush.pts>=40}},
 {id:"nolate3",n:"三天没迟到",d:"3 个关键日一次都没迟到",t:function(){return life.noLateDays>=3}},
 {id:"bestday90",n:"卷王本王",d:"任意一天结算评分达到 90（S 级）",t:function(){return life.bestDay>=90}},
 {id:"money600",n:"小金库",d:"手里零花钱攒到 ¥600",t:function(){return (stats.money||0)>=600}},
 {id:"repeat1",n:"再战一年",d:"选择复读，带着底子重开高三",t:function(){return !!(campaign&&campaign.repeat>=1)}},
 {id:"seasons4",n:"四季走完",d:"从初秋走到初夏，春夏秋冬都在这个校园里过过",t:function(){return Object.keys(life.seasons||{}).length>=4}},
 {id:"snowday",n:"雪天上学",d:"在下雪的期末那天，把一整天作息走完",t:function(){return !!life.snowDay}},
 {id:"target1",n:"贴在桌角",d:"在「校园生活」里给自己定一个目标分",t:function(){return !!(life.target>0)}},
 {id:"targetreach",n:"够得着了",d:"预测分达到自己定的目标分",t:function(){return life.target>0&&predictedScore()>=life.target}},
 {id:"rank10",n:"年级前列",d:"任意一场考试估算位置进入年级前 10%",t:function(){var b=bestExamTopPct();return b!=null&&b<=10}},
 {id:"jump30",n:"进步之星",d:"一场考试比上一场涨 30 分以上",t:function(){return examReportList().some(function(e){return e.delta!=null&&e.delta>=30})}},
 {id:"rise3",n:"稳步上升",d:"连续三场考试分数一场比一场高",t:function(){var l=examReportList();for(var i=2;i<l.length;i++)if(l[i].score>l[i-1].score&&l[i-1].score>l[i-2].score)return true;return false}},
 {id:"diary5",n:"日记写了五页",d:"过完 5 个关键日，攒下 5 页这一年日记",t:function(){return (life.diary||[]).length>=5}},
 {id:"diary11",n:"这一年写完了",d:"从开学到高考，11 个关键日一页不落",t:function(){return (life.diary||[]).length>=11}},
 {id:"plus5",n:"食堂熟客",d:"在食堂累计加餐 5 次，窗口阿姨都认得你了",t:function(){return (life.plusMeals||0)>=5}},
 {id:"treat3",n:"请同桌吃饭",d:"请同桌在食堂吃 3 顿，关系就是这么处出来的",t:function(){return (life.treats||0)>=3}},
 {id:"ledger100",n:"账本记得清",d:"零花钱累计花出 ¥100，每一笔都花在刀刃上",t:function(){return (life.spent||0)>=100}},
 {id:"shop1",n:"添了新衣服",d:"出校门逛街，买下第一身新衣服",t:function(){return !!(window.__shopCounts&&window.__shopCounts().o>=1)}},
 {id:"shop4",n:"衣柜渐满",d:"衣柜里攒下 4 身买来的衣服",t:function(){return !!(window.__shopCounts&&window.__shopCounts().o>=4)}},
 {id:"hair1",n:"换个发型",d:"在校门外理发，解锁一款新发型",t:function(){return !!(window.__shopCounts&&window.__shopCounts().h>=1)}},
 {id:"lookall",n:"从头到脚",d:"衣服、发型、发色、帽子都添过一样",t:function(){if(!window.__shopCounts)return false;var c=window.__shopCounts();return c.o>=1&&c.h>=1&&c.c>=1&&c.a>=1}}
];
function achCount(){ensureLife();return ACH_DEFS.filter(function(a){return life.ach[a.id]}).length}
/* 成就迟到提示不许被静默吞掉 (A192): 交卷/小目标/好感的延迟
   checkAch 若在玩家回主菜单后才触发, 旧版照样记账解锁、提示
   却因 mode==="menu" 永不播, 玩家只会在纪念册里发现多了个
   没见过解锁的成就。现在菜单期间攒进待播名单, 进游戏补播;
   静默同步 (读档/开面板) 照旧只记账不攒。 */
var __achPending=[],__achFlushRetry=null;
function __achQueue(a){
  for(var i=0;i<__achPending.length;i++)if(__achPending[i].id===a.id)return;
  __achPending.push(a);
}
/* A610 成就提示认现场: 解锁记账照常 (条件可能转瞬即逝,
   钱花掉/预测分掉回去不该把已达成的成就吞了), 只把提示
   与铃声排队——老师正追/跟同学动手/计时跑时不插进来,
   处理完现场再补播; 新一局 life 换了, 旧提示不串局。 */
/* A632 成就提示认看得见: A610 只认打架现场, 暂停/面板/
   拍照/白模/切后台没人管——交卷后开地图看一眼, 延迟的
   checkAch 在面板后照样发提示: toast 队列上限 2 条 (A506),
   一次解锁三个, 第三个被静默顶掉永不补播 (life.ach 已
   记账), 铃声还当场在面板后/后台响。现在与提示条同一
   把尺 (toastHeld, A627): 看不见就攒着等, 队列排满也等
   (同 A629 逐条放行), 铃声跟着提示一起等, 看得见了
   再逐条播。菜单照旧攒着进场补播 (A192), 不空转计时器。 */
/*__achPureStart*/
function achAnnounceAction(menu,sceneBusy,held,queueLen){
  if(menu)return "stash";
  if(sceneBusy||held||(queueLen||0)>=2)return "wait";
  return "show"}
/*__achPureEnd*/
function __achSceneBusy(){
  return typeof __autoSettleGateNow==="function"&&
    !!__autoSettleGateNow("ach")}
function __achHeldNow(){
  return typeof __toastHeldNow==="function"&&!!__toastHeldNow()}
function __achQueueLen(){
  return typeof __toastQ!=="undefined"&&__toastQ?__toastQ.length:0}
function __achActionNow(){
  return achAnnounceAction(mode==="menu",__achSceneBusy(),
    __achHeldNow(),__achQueueLen())}
function __achStillUnlocked(a){
  return typeof life!=="undefined"&&!!life&&!!life.ach&&
    !!life.ach[a.id]}
function __achScheduleFlush(){
  if(__achFlushRetry)return;
  __achFlushRetry=setTimeout(function(){
    __achFlushRetry=null; flushAchPending();
  },700);
}
/* 一条成就到点播不播只走这里 (A632): 菜单攒着、现场/盖着/
   队列满等下一轮、看得见才发提示加铃声。 */
function __achAnnounce(a){
  if(!__achStillUnlocked(a))return;
  var act=__achActionNow();
  if(act!=="show"){
    __achQueue(a);
    if(act==="wait")__achScheduleFlush();
    return}
  toast("成就解锁 · "+a.n,a.d+"（纪念册 "+achCount()+"/"+ACH_DEFS.length+"，在「校园生活」里看）");
  chime([784,988,1319]);
}
function flushAchPending(){
  if(mode==="menu"||!__achPending.length)return;
  if(__achActionNow()!=="show"){__achScheduleFlush();return}
  var list=__achPending; __achPending=[];
  list.forEach(function(a,i){
    setTimeout(function(){__achAnnounce(a)},i*2600);
  });
}
function checkAch(silent){
  ensureLife();
  var newly=[];
  ACH_DEFS.forEach(function(a){
    if(life.ach[a.id])return;
    var ok=false; try{ok=!!a.t()}catch(e){}
    if(ok){life.ach[a.id]=1;newly.push(a)}
  });
  if(newly.length&&!silent){
    newly.forEach(__achQueue);
    if(mode!=="menu")flushAchPending();
  }
  return newly.length;
}
/* ---- 目标分与冲刺计划: 定个目标, 预测分按科目掌握度+状态算 (与考试同一套公式, 去掉随机),
   差多少、剩多少天、该先补哪科都摆出来。目标存 life.target, 随存档码走。 ---- */
var TARGET_DEFS=[
 {v:450,n:"先上本科",d:"稳住基本盘"},
 {v:540,n:"冲一本",d:"短板不能留"},
 {v:600,n:"重点大学",d:"四科都站稳"},
 {v:650,n:"冲刺高分",d:"状态也不能崩"}];
function predictedScore(){
  ensureLife(); ensureStats();
  var stateAdj=(stats.sleep-60)*.0012+(stats.mood-60)*.0007-
    (stats.fatigue-40)*.001-(stats.hunger-40)*.0005+lifeBonus()/750;
  var total=SUBJ_DEFS.reduce(function(a,d){
    var ratio=Math.max(.05,Math.min(.97,.24+life.subj[d.n]*.0072+stateAdj));
    return a+d.max*ratio;
  },0);
  return Math.round(total);
}
function targetHtml(){
  ensureLife();
  var pred=predictedScore(), tgt=life.target||0, weak=weakestSubj();
  var left=(mode==="gao"&&campaign)?campaignDay().left:null;
  var gap=tgt?pred-tgt:0;
  var advice="";
  if(!tgt)advice="还没定目标。选一个贴在桌角——剩下的日子，上课、订正、睡觉，都有个奔头。";
  else if(gap>=0)advice="按现在的掌握度和状态，预测分已经够着目标了。接下来守住：别缺考、别把睡眠熬崩，"+
    weak.n+"（掌握度 "+Math.round(life.subj[weak.n])+"）再补一补，容错就更大。";
  else{
    var per=left&&left>0?Math.ceil(-gap/Math.max(1,left/30)):null;
    advice="还差 <b style='color:#f2c94c'>"+(-gap)+" 分</b>"+
      (left!=null?"，倒计时还有 "+left+" 天"+(per?"，约每 30 天要涨 "+per+" 分":""):"")+
      "。最划算的是补短板："+weak.n+"掌握度 "+Math.round(life.subj[weak.n])+
      "、错题本 "+(life.wrong[weak.n]||0)+" 道——它每涨 1 点掌握度，总分约涨 "+
      (weak.max===300?"2.2":"1.1")+" 分。"+
      (stats.sleep<50?"另外睡眠只有 "+Math.round(stats.sleep)+"，困着刷题，错题只会越攒越多。":
       stats.fatigue>65?"另外疲劳已经 "+Math.round(stats.fatigue)+" 了，先把状态守住再冲。":"");
  }
  return "<div class='secTitle'>目标分 · 冲刺计划</div><div class='targetBox'>"+
    "<div class='row'><span>现在去考，预测约<br><span class='big'>"+pred+"</span> 分</span>"+
    "<span style='text-align:right'>"+(tgt?"目标 <b style='color:#f2c94c;font-size:20px'>"+tgt+"</b> 分<br>"+
      (gap>=0?"<span style='color:#7ee2ae'>已够着 · 还多 "+gap+" 分</span>":
              "<span style='color:#e8a13a'>还差 "+(-gap)+" 分</span>")
      :"还没定目标")+"</span></div>"+
    "<p>"+advice+"</p>"+
    "<div class='targetBtns'>"+TARGET_DEFS.map(function(t){
      return "<button data-target='"+t.v+"' class='"+(tgt===t.v?"sel":"")+"'>"+t.v+" 分 · "+t.n+
        "<small>"+t.d+"</small></button>"}).join("")+"</div>"+
    "<p style='color:#93a0ba;font-size:12px'>预测分按四科掌握度、睡眠/心情/疲劳/饥饿和生活点加成算，和考试同一套公式（考试当天还有临场波动）。</p></div>";
}
function setTarget(v){
  ensureLife(); life.target=v;
  lifeMsg="目标定好了："+v+" 分。贴在桌角，剩下的日子照着冲。";
  chime([659,880]); checkAch(true); openLife();
}
/* ---- 零花钱账本 + 食堂加餐 ----
   校园没有超市 (用户确认), 花钱只在西南角学生食堂, 扫脸支付
   (没有饭卡, 2026-12-24 用户纠正): 加餐买状态,
   请同桌买人缘; 省下的钱高考后创业/打工都是本钱。价格是游戏里的,
   不是食堂真实价目。关键日之间家里给生活费, 按天数到账。 */
var CANTEEN_DEFS=[
 {id:"egg",n:"茶叶蛋 + 热豆浆",price:5,limit:2,fx:{hunger:-14,mood:3,sleep:2},
  d:"早读前垫一口，胃里热乎了，背书都顺。"},
 {id:"fruit",n:"一份水果",price:6,limit:2,fx:{hunger:-8,mood:4},
  d:"晚自习前吃点清爽的，脑子也跟着清爽。"},
 {id:"leg",n:"加个鸡腿",price:8,limit:2,fx:{hunger:-18,mood:4},
  d:"窗口限量的那个。排到你还有，就是今天运气好。"},
 {id:"noodles",n:"一碗热汤面",price:10,limit:2,fx:{hunger:-28,mood:5,fatigue:-3},
  d:"下雪天、冷雨天，一碗热汤下去，人就活过来了。"},
 {id:"treat",n:"请同桌吃一顿",price:24,limit:1,fx:{hunger:-22,mood:6,social:6},treat:1,
  d:"你请客，他记着。下次错题本、笔记、占座，都好说话。"}];
/*__panelGatePureStart*/
/* 面板不是传送门 (A492-A494): 以前暂停菜单的加餐面板随时随地能买——
   半夜在宿舍也能买鸡腿请同桌, 与「食堂没有夜宵、非饭点关窗」
   (A487) 直接冲突; 自由活动深夜/上课时还能和同学练投篮帮带饭,
   人都不在; 订正错题熄灯后、考试中也能在面板里做。现在加餐认
   饭点窗口+人在食堂, 带同学的活动认人齐, 订正认熄灯与考试。
   饭点窗口与 buildCanteen 排队窗同一把尺 (早7:05-7:40/午11:55-
   12:30/晚17:35-18:10, 铃响前后排队那一截)。 */
function mealWindowAt(tMin){
  var t=((tMin%1440)+1440)%1440;
  return (t>=425&&t<460)||(t>=715&&t<750)||(t>=1055&&t<1090);
}
function deepNightClock(tMin){
  var t=((tMin%1440)+1440)%1440;
  return t>=1340||t<350;   /* 22:20 熄灯-5:50, 同 deepNightEmpty */
}
function canteenBuyGate(tMin,atCanteen){
  if(!mealWindowAt(tMin))return {ok:false,why:"closed"};
  if(!atCanteen)return {ok:false,why:"away"};
  return {ok:true,why:""};
}
function lifeChoiceGate(choice,ctx){
  if(ctx.deep)return false;
  if(choice.needMeal&&!ctx.meal)return false;
  if(choice.needPeople&&ctx.lesson)return false;
  return true;
}
function fixWrongGate(modeName,tMin,exam){
  if(deepNightClock(tMin))return {ok:false,why:"night"};
  if(modeName==="gao"&&exam&&tMin>=exam.t&&tMin<exam.t+40)
    return {ok:false,why:"exam"};
  return {ok:true,why:""};
}
/*__panelGatePureEnd*/
function atCanteenNow(){
  if(typeof indoor!=="undefined"&&indoor&&indoor.b&&indoor.b.id==="canteen"&&
     !/教师|三层/.test(((indoor.floor&&indoor.floor.n)||"")+
       ((indoor.room&&indoor.room.n)||"")))
    return true;   /* 学生食堂一二层里 (含整栋步行进的走廊楼梯间) */
  if((typeof indoor!=="undefined"&&indoor)||(typeof onRoof!=="undefined"&&onRoof))
    return false;
  return Math.hypot(player.position.x+58,player.position.z-80)<=11;
}
function canteenHtml(){
  ensureLife(); ensureStats(); pruneLifeStampMaps();   /* A216 */
  var stamp=lifeStamp(), money=Math.round(stats.money||0);
  var gate=canteenBuyGate(timeMin,atCanteenNow());
  /* A598 面板结算认现场: 骑车冲到食堂门口/被盯/打架时
     按钮先灰着并明说, 不在车上扫脸买加餐 */
  var sg=(typeof __panelSettleGateNow==="function")?
    __panelSettleGateNow():"";
  var rows=CANTEEN_DEFS.map(function(it){
    var used=life.buyDay[stamp+"|"+it.id]||0;
    var dis=!gate.ok||!!sg||money<it.price||used>=it.limit;
    var btn=!gate.ok?(gate.why==="closed"?"窗口没开":"去食堂窗口"):
      sg?"现在买不了":
      money<it.price?"钱不够":used>=it.limit?(mode==="gao"?"今天买满了":"这一阵买满了"):"买一份"+(mode==="gao"?" · 10分钟":"");
    return "<div class='shopRow'><span><b>"+it.n+"</b><small>"+it.d+"<br>"+fxText(it.fx)+
      (used?" · "+(mode==="gao"?"今天":"这一阵")+"已买 "+used+"/"+it.limit:"")+"</small></span>"+
      "<span class='price'>¥"+it.price+"<br><button class='shopBtn' data-buy='"+it.id+"'"+
      (dis?" disabled":"")+">"+btn+"</button></span></div>";
  }).join("");
  return "<div class='secTitle'>零花钱账本 · 食堂加餐</div>"+
    "<div class='note'>手里 <b style='color:#f2c94c'>¥"+money+"</b>"+
    (life.allowance?" · 家里累计给了 ¥"+life.allowance:"")+
    " · 累计花出 ¥"+life.spent+"（加餐 "+life.plusMeals+" 次 · 请同桌 "+life.treats+" 顿）"+
    (life.daySpent?" · 今天已花 ¥"+life.daySpent:"")+
    "<br>加餐都在西南角学生食堂，扫脸支付。花在吃上，状态和圈子好感涨；省下来，高考后创业、打工都是本钱。"+
    (window.__shopCounts&&window.__shopCounts().spent?
      "<br>校门外逛街累计花出 ¥"+window.__shopCounts().spent+
      "（衣服 "+window.__shopCounts().o+"/"+window.__shopCounts().oMax+
      " 身 · 发型 "+window.__shopCounts().h+"/"+window.__shopCounts().hMax+
      " 款 · 帽子 "+window.__shopCounts().a+"/"+window.__shopCounts().aMax+" 顶）。":"")+
    (gate.ok&&sg?"<br><b style='color:#e8a13a'>饭点到了，窗口开着——"+panelSettleNote(sg)+"，再排队扫脸。</b>":
     gate.ok?"<br><b style='color:#7ee2ae'>现在是饭点，窗口开着，排到你了。</b>":
     gate.why==="closed"?"<br><b style='color:#e8a13a'>现在窗口关着，食堂没有夜宵。早饭 7:10、午饭 12:00、晚饭 17:40，饭点到食堂窗口再买。</b>":
     "<br><b style='color:#e8a13a'>饭点到了，但你不在食堂——加餐得去西南角学生食堂窗口排队，扫脸支付。</b>")+
    "</div>"+rows;
}
function buyCanteen(id){
  ensureLife(); ensureStats(); pruneLifeStampMaps();   /* A216 */
  var it=CANTEEN_DEFS.filter(function(x){return x.id===id})[0];
  if(!it)return;
  var gate=canteenBuyGate(timeMin,atCanteenNow());
  if(!gate.ok){
    lifeMsg=gate.why==="closed"?
      "窗口关着，食堂没有夜宵。早饭 7:10、午饭 12:00、晚饭 17:40，饭点再来。":
      "加餐得人在食堂窗口——先去西南角学生食堂排队，扫脸支付。";
    openLife(); return;
  }
  /* A598 面板结算认现场: 中央守卫同 canteenHtml 按钮状态 */
  var sg=(typeof __panelSettleGateNow==="function")?
    __panelSettleGateNow():"";
  if(sg){
    lifeMsg=panelSettleNote(sg)+"，再排队扫脸买加餐。";
    openLife(); return;
  }
  var stamp=lifeStamp(), key=stamp+"|"+id;
  if((stats.money||0)<it.price){
    lifeMsg="钱不够了："+it.n+"要 ¥"+it.price+"，手里只有 ¥"+Math.round(stats.money||0)+
      "。等下一段日子家里给生活费，或者先把正餐吃好。"; openLife(); return;
  }
  if((life.buyDay[key]||0)>=it.limit){
    lifeMsg=it.n+(mode==="gao"?"今天已经买满 "+it.limit+" 份了。胃就这么大，剩下的钱留着明天。":
      "这一阵已经买满 "+it.limit+" 份了。胃就这么大，过一会儿再来，剩下的钱先留着。");
    openLife(); return;
  }
  life.buyDay[key]=(life.buyDay[key]||0)+1;
  life.spent+=it.price; life.daySpent=(life.daySpent||0)+it.price;
  life.plusMeals++;
  var fx={}; Object.keys(it.fx).forEach(function(k){fx[k]=it.fx[k]}); fx.money=-it.price;
  applyFx(fx);
  var mins="";
  if(mode==="gao"&&!dayOver){
    timeMin=Math.min(1354,timeMin+10); mins="排队花了 10 分钟，"; applySky();
  }
  if(it.treat){
    life.treats++;
    var r=relFor("同桌"); r.pts=Math.min(100,r.pts+6);
  }
  recordLifeActivity("canteen");
  lifeMsg=it.n+" · ¥"+it.price+"（扫脸支付）："+mins+fxText(it.fx)+"。手里还剩 ¥"+
    Math.round(stats.money||0)+(it.treat?"，同桌说下次他请。":"。");
  chime([659,880]); checkLifeGoals(); checkAch(true);
  openLife();
}
