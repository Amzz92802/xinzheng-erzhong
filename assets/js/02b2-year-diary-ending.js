/* 重生之我在新郑二中上高三 · 02b2-year-diary-ending.js
   高三一年玩法后半: 这一年日记/每日小目标/自由活动/校园生活面板/高考后结局/地名表
   2026-12-23 继续拆分: 紧跟 02b1 加载, 全局共享, 顺序勿改。 */
/* ---- 这一年日记: 每个关键日熄灯后自动记一页 ----
   内容全部来自当天真实记录 (作息/迟到/考试/小目标/说过话的人/活动地点/
   季节天气/科目短板/状态), 不另编剧情; 存 life.diary 随存档码走,
   复读时旧日记保留——重来一年, 上一年的页还在。 */
function diaryEntry(score,grade,dayTitle){
  ensureLife(); ensureStats();
  var day=campaignDay(), se=seasonForDay(campaign.day), weak=weakestSubj();
  var exam=null;
  (campaign.exams||[]).forEach(function(e){if(e.left===day.left)exam=e});
  var talks=(life.progress&&life.progress.talkNames)||[];
  var acts=Object.keys(life.acts||{}).map(function(id){
    var a=(typeof LIFE_ACTS!=="undefined"?LIFE_ACTS:[]).filter(function(x){return x.id===id})[0];
    return a?a.place:id;});
  var lines=[];
  lines.push(se.desc);
  if(day.exam){
    lines.push(exam?("实验楼里考了"+exam.name+"，"+exam.score+" 分，年级位置估算约前 "+
      (exam.topPct||examTopPct(exam.score,exam.left))+"%。"+
      (exam.parts?"（"+exam.parts+"）":"")+"交卷时手心全是汗。")
      :("今天是"+day.exam.name+"，实验楼的灯亮了一节课，我没去。这一页写下来，提醒自己别再缺考。"));
  }else if(campaign.day===0){
    lines.push("倒计时牌翻到 280。这一年怎么过，从今天算起——先把这一页写好，后面的页慢慢来。");
  }else if(day.left===100){
    lines.push("百日誓师，口号喊得嗓子发哑。倒计时只剩三位数，剩下的一百天，拼的是谁不崩。");
  }else if(day.left===7){
    lines.push("考前一周，老师说不学新东西了，把会的守住。教室后墙的倒计时只剩个位数。");
  }else if(day.left===1){
    lines.push("看完考场回来，准考证、身份证、2B铅笔装进透明文件袋。明天，最后一张卷子。");
  }
  lines.push("今天赶上了 "+doneCount+" / "+schedule.length+" 个作息节点"+
    (lateCount?"，迟到 "+lateCount+" 次":"，一次没迟到")+
    "；小目标完成 "+lifeGoalsDone()+"/"+(life.goals.length||3)+
    (talks.length?"，和"+talks.join("、")+"说过话":"，没怎么和人说话")+
    (acts.length?"，在"+acts.join("、")+"活动过":"")+
    ((life.progress&&life.progress.medal)?"，还收下了 "+life.progress.medal+" 枚纪念章":"")+"。");
  if(life.daySpent)lines.push("食堂加餐花了 ¥"+life.daySpent+"，手里还剩 ¥"+
    Math.round(stats.money||0)+"。钱花在吃上，不亏。");
  lines.push(weak.n+"还是短板（掌握度 "+Math.round(subjMastery(weak.n))+
    "，错题本还剩 "+wrongTotal()+" 道，已订正 "+life.fixed+" 道）。"+
    (stats.sleep<42?"困是真困，明天得早点睡。":
     stats.fatigue>78?"累到散架，状态得先守住。":
     stats.hunger>78?"饿了一天，下一顿饭不能再错过。":
     stats.mood<35?"心情有点沉，明天去操场走走。":
     "状态还守得住，明天照常。"));
  return {key:(campaign.repeat||0)+"-"+campaign.day,day:campaign.day,left:day.left,
    label:day.label,season:se.name,wx:se.wxName,score:score,grade:grade,
    title:se.name+" · "+day.label.replace(/^倒计时\d+天 · /,""),
    tx:lines.join(""),
    meta:"单日评分 "+score+"（"+grade+" · "+dayTitle+"）· 学力 "+Math.round(stats.study)+
      " · 心情 "+Math.round(stats.mood)+" · 睡眠 "+Math.round(stats.sleep)+
      " · 生活点 "+life.points+" · 朋友 "+friendCount()+" 位 · 纪念章 "+medalCount()+"/14"};
}
function recordDiary(score,grade,dayTitle){
  ensureLife();
  var e=diaryEntry(score,grade,dayTitle);
  life.diary=life.diary.filter(function(x){return x.key!==e.key});
  life.diary.push(e);
  return e;
}
function diaryHtml(){
  ensureLife();
  var pages=life.diary.slice().reverse();
  var head="<div class='secTitle'>这一年日记 · "+pages.length+" 页</div>";
  if(!pages.length)return head+"<div class='note'>还没写下第一页。过完一个关键日、熄灯之后，这里会自动记一页：那天的季节、考试、说过话的人、去过的地方，都在里面。</div>";
  return head+pages.map(function(e){
    return "<div class='diaryPage'><div class='dh'><b>"+escHtml(e.title)+"</b>"+
      "<span>距高考 "+e.left+" 天 · "+escHtml(e.season)+" · "+escHtml(e.wx)+"</span></div>"+
      "<p>"+escHtml(e.tx)+"</p><div class='dm'>"+escHtml(e.meta)+"</div></div>";
  }).join("");
}
function examCurveHtml(){
  if(!campaign||!campaign.exams||!campaign.exams.length)return "";
  var pts=campaign.exams.map(function(e){return {n:e.name,s:e.score}});
  if(campaign.gk&&pts[pts.length-1].n!=="高考")pts.push({n:"高考",s:campaign.gk});
  var W=560,H=150,padL=34,padR=16,padT=18,padB=30;
  var lo=Math.min(300,Math.min.apply(null,pts.map(function(p){return p.s}))-40);
  var hi=Math.max(650,Math.max.apply(null,pts.map(function(p){return p.s}))+40);
  function X(i){return pts.length===1?W/2:padL+i*(W-padL-padR)/(pts.length-1)}
  function Y(v){return padT+(hi-v)/(hi-lo)*(H-padT-padB)}
  var line=pts.map(function(p,i){return X(i).toFixed(1)+","+Y(p.s).toFixed(1)}).join(" ");
  var dots=pts.map(function(p,i){
    return "<circle cx='"+X(i).toFixed(1)+"' cy='"+Y(p.s).toFixed(1)+"' r='4' fill='#f2c94c'/>"+
      "<text x='"+X(i).toFixed(1)+"' y='"+(Y(p.s)-10).toFixed(1)+"' fill='#f4efe4' font-size='13' text-anchor='middle'>"+p.s+"</text>"+
      "<text x='"+X(i).toFixed(1)+"' y='"+(H-8)+"' fill='#93a0ba' font-size='11.5' text-anchor='middle'>"+escHtml(p.n)+"</text>";
  }).join("");
  var grid=[400,500,600].filter(function(v){return v>lo&&v<hi}).map(function(v){
    return "<line x1='"+padL+"' x2='"+(W-padR)+"' y1='"+Y(v).toFixed(1)+"' y2='"+Y(v).toFixed(1)+"' stroke='rgba(255,255,255,.14)' stroke-dasharray='4 4'/>"+
      "<text x='4' y='"+(Y(v)+4).toFixed(1)+"' fill='#93a0ba' font-size='11'>"+v+"</text>";
  }).join("");
  return "<div class='secTitle'>成绩曲线</div><div class='curveBox'><svg viewBox='0 0 "+W+" "+H+"' role='img' aria-label='历次考试成绩曲线'>"+
    grid+(pts.length>1?"<polyline points='"+line+"' fill='none' stroke='#e8c07a' stroke-width='2.5'/>":"")+dots+
    "</svg></div><div class='note' style='margin-top:6px'>最高 "+examBest()+" 分 · 共考了 "+campaign.exams.length+
    " 场"+(campaign.missedExams?" · 缺考 "+campaign.missedExams+" 场（高考结算每场扣 15 分）":" · 一场没缺")+"。</div>";
}
var LIFE_GOAL_DEFS={
  talk:{label:"和 2 位不同的人说说话",sub:"同学、老师、岳主任都算，站在旁边按互动",target:2},
  act:{label:"完成 1 次自由活动",sub:"操场、篮球场、食堂、立德楼院落、广场、宿舍楼下都能活动",target:1},
  lesson:{label:"赶上 8 节课 / 早读",sub:"不迟到地把作息走稳，学力就是这么攒的",target:8},
  meal:{label:"赶上 2 顿饭",sub:"早饭、午饭、晚饭别错过，饿着肚子听不进去",target:2},
  medal:{label:"收下 1 枚校园纪念章",sub:"金色光圈散在校园各处，地图上能看",target:1},
  healthy:{label:"熄灯前状态别崩",sub:"睡眠、疲劳、饥饿都守在安全线里",target:1},
  study:{label:"学力比早上高 1 点",sub:"上课、问老师、背单词、订正错题都算",target:1},
  social:{label:"圈子好感比早上高 10 点",sub:"聊天、帮忙、一起活动、跑腿都算，慢慢就熟了",target:10}
};
var LIFE_DAY_GOALS=[
  ["talk","act","medal"],["lesson","meal","talk"],["study","act","healthy"],
  ["lesson","social","meal"],["talk","study","healthy"],["social","act","talk"],
  ["lesson","healthy","study"],["meal","talk","healthy"],["healthy","study","social"],
  ["healthy","meal","talk"],["meal","healthy","talk"]
];
function setupLifeDay(){
  ensureLife();
  if(!campaign)return;
  life.seasons[seasonForDay(campaign.day).g]=1;
  if(life.day===campaign.day&&life.goals.length)return;
  life.day=campaign.day;
  life.goals=(LIFE_DAY_GOALS[campaign.day]||LIFE_DAY_GOALS[0]).slice();
  life.progress={talkNames:[],lesson:0,meal:0,medal:0,act:0,healthy:0};
  life.done={}; life.acts={}; life.daySpent=0;
  life.baseStudy=stats.study||38; life.baseSocial=stats.social||50;
  life.baseCircleSum=(typeof circleSumNow==="function")?circleSumNow():-1;
}
function lifeGoalProgress(id){
  ensureLife();
  if(id==="talk")return life.progress.talkNames.length;
  if(id==="study")return Math.max(0,Math.floor((stats.study||0)-life.baseStudy));
  if(id==="social"){
    /* A548 按五圈总点数算: 旧口径看 stats.social, fx 直写一涨
       目标就完成、syncSocial 一覆盖又掉回去, 完成与否看运气;
       旧存档没记早上总和 (-1) 就从现在起算, 不白送也不倒扣。 */
    var sum=(typeof circleSumNow==="function")?circleSumNow():0;
    if(life.baseCircleSum==null||life.baseCircleSum<0)life.baseCircleSum=sum;
    return Math.max(0,Math.floor(sum-life.baseCircleSum));
  }
  return life.progress[id]||0;
}
function lifeGoalsDone(){
  ensureLife();
  return life.goals.filter(function(id){return life.done[id]}).length;
}
var __lifeGoalRetry=null;
function checkLifeGoals(force){
  ensureLife();
  if(mode!=="gao"||(dayOver&&!force)||!campaign||life.day!==campaign.day)return;
  /* A610 小目标认现场: 赔不是/道歉当口圈子顶满门槛, 生活点
     心情圈子奖励旧版当场就发, 人还被老师盯着/跟对手没处理
     完。现在先攒着, 700ms 一轮等现场处理完补结; 认准这一世
     的 life 与关键日, 读档/新游戏换了账本旧重试不串局。 */
  if(typeof __autoSettleGateNow==="function"&&
     __autoSettleGateNow("goals")){
    var _retry=__lifeGoalRetry;
    /* 已登记的 force=true 是熄灯结算那笔, 普通调用不许降级它,
       不然 dayOver 后普通重试直接返回、补结就丢了 */
    if(!_retry||_retry.life!==life||_retry.day!==campaign.day||
       _retry.repeat!==(campaign.repeat||0)||
       (!!force&&!_retry.force)){
      if(_retry)clearTimeout(_retry.timer);
      var _life=life,_day=campaign.day,_repeat=campaign.repeat||0,
        _force=!!force;
      __lifeGoalRetry={life:_life,day:_day,repeat:_repeat,force:_force,
        timer:setTimeout(function(){
          __lifeGoalRetry=null;
          if(life===_life&&campaign&&campaign.day===_day&&
             (campaign.repeat||0)===_repeat)checkLifeGoals(_force);
        },700)};
    }
    return;
  }
  setTimeout(function(){if(typeof checkAch==="function")checkAch()},3600);   /* 等小目标提示播完再弹成就, 不互相盖 */
  var newly=[];
  life.goals.forEach(function(id){
    if(!life.done[id]&&lifeGoalProgress(id)>=LIFE_GOAL_DEFS[id].target){
      life.done[id]=1; life.points+=2; life.goalsDone++; newly.push(id);
    }
  });
  if(newly.length){
    stats.mood=Math.min(100,stats.mood+3*newly.length);
    var names=newly.map(function(id){return LIFE_GOAL_DEFS[id].label}).join("、");
    delayedToast("今日小目标完成",names+"。生活点 +"+(newly.length*2)+"，心情也好了一点。",750,"gao");   /* 回菜单攒着补播 (A196) */
  }
  if(life.goals.length&&lifeGoalsDone()===life.goals.length&&life.bonusDay!==campaign.day){
    life.bonusDay=campaign.day; life.points+=3;
    stats.mood=Math.min(100,stats.mood+5);
    if(typeof addSocialFx==="function")addSocialFx(3);   /* A548 不直写派生值 */
    delayedToast("今天过得很完整","三个小目标全完成：生活点 +3，圈子好感 +3。这一天不只是熬过去的。",1550,"gao");   /* 同 A196 */
  }
  if(typeof renderStats==="function")renderStats();
}
function recordLifeTalk(name){
  ensureLife(); life.totalTalks++;
  var r=relFor(name); r.talks++;
  if(mode==="gao"&&campaign&&life.day===campaign.day&&
     life.progress.talkNames.indexOf(name)<0)life.progress.talkNames.push(name);
  checkLifeGoals();
}
function recordLifeTask(node){
  ensureLife();
  if(mode!=="gao"||!campaign||life.day!==campaign.day)return;
  if(!node.exam&&/节|早读/.test(node.n))life.progress.lesson++;
  if(/^(早饭|午饭|晚饭)$/.test(node.n))life.progress.meal++;
  checkLifeGoals();
}
function recordLifeMedal(){
  ensureLife();
  if(mode==="gao"&&campaign&&life.day===campaign.day)life.progress.medal++;
  checkLifeGoals();
}
/* 自由活动跟小互动同一把锁 (A214): 旧版 life.acts 只记 1,
   高三靠 setupLifeDay 每天清、没问题, 漫游却永远不清——
   操场散步/院落背单词在漫游里做过一次, 以后每次都说
   「今天已经活动过了」再不涨状态, 存档读回来也一样。
   现在记时段戳: 高三同一天只算一次 (setupLifeDay 照常清,
   旧存档的 1 在高三仍算今天做过), 漫游同一时段只算一次、
   过一阵能再活动 (旧存档的 1 在漫游不认账, 立刻能活动)。 */
function actDone(id){
  ensureLife();
  /* A562 双戳: 旧存档的 1 在高三仍算今天做过, 漫游不认账;
     高三/漫游各记各的, 切模式不互相顶掉重刷。 */
  if(mode==="gao"&&(life.acts[id]===1||
     (typeof life.acts[id]==="string"&&
      life.acts[id].split("|").indexOf("1")>=0)))return true;
  return stampSeen(life.acts[id],lifeStamp());
}
function recordLifeActivity(id){
  ensureLife();
  if(actDone(id))return false;
  life.acts[id]=stampMark(life.acts[id],lifeStamp());
  life.totalActs++; life.points++;
  if(mode==="gao"&&campaign&&life.day===campaign.day)life.progress.act=1;
  checkLifeGoals();
  return true;
}
function canGainRel(name){return !stampSeen(relFor(name).last,lifeStamp())}
function addRel(name,pts,msg){
  var r=relFor(name), before=relStage(r.pts), stamp=lifeStamp();
  var gain=stampSeen(r.last,stamp)?0:pts;   /* A562 双戳 */
  r.last=stampMark(r.last,stamp); r.pts=Math.min(100,r.pts+gain);
  var after=relStage(r.pts);
  if(gain&&after!==before)
    toast(name+" · "+after,msg+" 熟悉度 "+r.pts+"，以后见面就不是陌生人了。");
  else if(gain)toast(name+" · 熟悉度 "+r.pts,msg);
  else toast(name+" · "+after,(mode==="gao"?"今天已经认真聊过了。":"刚认真聊过，过一会儿再聊。")+msg);
  return gain;
}
var LIFE_ACTS=[
 {id:"canteen",x:-58,z:80,r:9,place:"学生食堂门口",label:"校园生活 · 食堂",title:"学生食堂",
  desc:"西南角三层楼，一二层是学生食堂。铃一响全校往这儿冲，窗口的队伍能排到门口。",
  choices:[
   {label:"窗口加餐 / 请同桌",sub:"打开零花钱账本，花钱买状态和人缘",special:"canteen",needMeal:1},
   {label:"帮同学带一份饭",needMeal:1,needPeople:1,fx:{social:4,mood:3,fatigue:2},mins:10,msg:"两份饭端得稳稳的。他说下次换他跑腿。"},
   {label:"吃完把餐盘送回去",needMeal:1,fx:{mood:3,social:2},mins:5,msg:"餐盘归位，桌面擦干净。收餐阿姨冲你点了点头。"}]},
 {id:"track",x:-44,z:-80,r:9,place:"操场东侧",label:"校园生活 · 操场",title:"操场边",
  desc:"红跑道一圈又一圈。有人跑操，有人散步背单词，也有人只是站着吹风。",
  choices:[
   {label:"计时跑一圈",sub:"穿过四个金圈，跑完算一次活动",special:"race"},
   {label:"散步一圈，放空脑子",fx:{mood:6,fatigue:3,sleep:2},mins:12,msg:"走完一圈，脑子里那道题好像松动了一点。"},
   {label:"拉伸 + 背一页单词",fx:{study:2,mood:2,fatigue:2},mins:10,msg:"边拉伸边背，单词和肌肉一起记住了。"}]},
 {id:"court",x:-83,z:21,r:18,place:"篮球场",label:"校园生活 · 篮球场",title:"篮球场",
  desc:"五块蓝边球场排成一排。晚饭后这里最热闹，上课时只剩球砸地面的回声。",
  choices:[
   {label:"投一个篮",sub:"投进心情更好，投不进也算活动",special:"shoot"},
   {label:"和同学练一会儿投篮",needPeople:1,fx:{mood:7,fatigue:5,social:3},mins:12,msg:"你投一个，他捡一个。比分没记，笑声记住了。"},
   {label:"坐在场边看球",needPeople:1,fx:{mood:4,social:2},mins:8,msg:"场边坐一会儿，替进的球喊了一嗓子。"}]},
 {id:"yard",x:54,z:-50,r:8,place:"立德楼院落",label:"校园生活 · 立德楼院落",title:"立德楼院落",
  desc:"树池、栏板和走廊里的读书声都在这儿。课间十分钟，这里全是接水和透气的人。",
  choices:[
   {label:"在海棠树下背单词",fx:{study:2,mood:3},mins:8,msg:"花影落在单词表上，这一页背得格外顺。"},
   {label:"接杯水，缓一缓",fx:{mood:3,fatigue:-3},mins:5,msg:"一杯水下肚，嗓子和脑子都清醒了。"},
   {label:"找同学对答案",needPeople:1,fx:{study:2,social:3,fatigue:2},mins:10,msg:"对到最后一道，两个人都沉默了——原来都错了。"}]},
 {id:"plaza",x:108,z:30,r:9,place:"行政楼广场南侧",label:"校园生活 · 广场",title:"广场边",
  desc:"旗杆、宣传牌和进校主路都在眼前。每天从这儿过，很少停下来看一眼。",
  choices:[
   {label:"看一眼校训牌",fx:{mood:4,study:1},mins:6,msg:"和谐、求真、安康、无憾。念完，心里稳了一点。"},
   {label:"给家里打个电话",fx:{mood:7,social:2},mins:8,msg:"电话那头问吃得怎么样。你说挺好的，这次是真的。"},
   {label:"站在主路边认认路",fx:{mood:5},mins:5,msg:"大门、行政楼、立德楼，一条线。这一世的路，闭着眼也认得。"}]},
 {id:"boyDorm",x:82,z:96,r:7,place:"男生宿舍楼下",label:"校园生活 · 宿舍楼下",title:"男生宿舍楼下",
  desc:"车棚、晾衣绳和回寝的人流。熄灯前这二十分钟，楼下比寝室还热闹。",
  choices:[
   {label:"和室友聊两句",needPeople:1,fx:{social:4,mood:5},mins:10,msg:"从导数聊到食堂鸡腿，笑声把一天的累冲淡了。"},
   {label:"整理书包和错题本",fx:{study:1,mood:3,fatigue:-2},mins:8,msg:"卷子按科目分好，明天找起来不用翻箱倒柜。"},
   {label:"楼下散步醒醒脑",fx:{mood:5,fatigue:2,sleep:2},mins:10,msg:"绕宿舍走一圈，晚风把瞌睡吹跑了。"}]},
 {id:"girlDorm",x:16,z:58,r:7,place:"女生宿舍楼下",label:"校园生活 · 宿舍楼下",title:"女生宿舍楼下",
  desc:"路灯下全是抱着卷子回寝的人。有人边走边背，有人约着明天一起冲食堂。",
  choices:[
   {label:"和同学聊两句",needPeople:1,fx:{social:4,mood:5},mins:10,msg:"聊了聊今天的卷子，也聊了聊周末想吃什么。"},
   {label:"整理书包和错题本",fx:{study:1,mood:3,fatigue:-2},mins:8,msg:"错题本夹好书签，明天早读直接翻到那一页。"},
   {label:"楼下散步醒醒脑",fx:{mood:5,fatigue:2,sleep:2},mins:10,msg:"走一圈回来，脑子清醒了，腿也松快了。"}]}
];
function lifeActAt(){
  if(mode==="menu"||indoor||onRoof||!groundActOk(player.position.y))return null;   /* 天上不活动 (A233) */
  if(deepNightClock(timeMin))return null;   /* 熄灯后校园没人, 自由活动不营业 (A493) */
  var best=null,bd=1e9;
  LIFE_ACTS.forEach(function(a){
    var d=Math.hypot(player.position.x-a.x,player.position.z-a.z);
    if(d<a.r&&d<bd){bd=d;best=a}
  });
  return best;
}
function openLifeAct(a){
  /* A602 生活活动认现场: 面板一开世界冻结还推进分钟涨
     学力生活点, 麻烦值/打架/计时跑没处理完不许开
     (interact 中央闸门之外再守一遍, 防别的入口直达) */
  if(typeof __actSettleGateNow==="function"){
    var _sgLife=__actSettleGateNow("settle");
    if(_sgLife){toast(a.title,actSettleNote(_sgLife,"settle"));return}}
  ensureLife();
  var done=actDone(a.id);
  var inClass=mode==="gao"&&schedule.some(function(s){
    return timeMin>=s.t&&timeMin<s.e&&/节|早读/.test(s.n)});
  var lessonClock=schedule.some(function(s){
    return timeMin>=s.t&&timeMin<s.e&&/节|早读/.test(s.n)});
  var ctx={deep:deepNightClock(timeMin),meal:mealWindowAt(timeMin),lesson:lessonClock};
  var avail=a.choices.filter(function(c){return lifeChoiceGate(c,ctx)});
  var wmod=weatherActMod();
  var desc=a.desc+(wmod.note?"<br><br><span style='color:#a8c8e8'>"+wmod.note+"</span>":"")+
    (done?"<br><br><span style='color:#93a0ba'>"+(mode==="gao"?"今天已经在这里活动过了，再做不重复加状态。":"刚在这里活动过，过一会儿再来才涨状态。")+"</span>":"")+
    (a.id==="canteen"&&!ctx.meal?"<br><br><span style='color:#e8a13a'>窗口关着，食堂没有夜宵。早饭 7:10、午饭 12:00、晚饭 17:40 再来。</span>":"")+
    (lessonClock&&avail.length<a.choices.length&&a.id!=="canteen"?"<br><br><span style='color:#e8a13a'>现在是上课时间，同学都在教室里——带同学的活动做不了，一个人的照常。</span>":
     inClass?"<br><br><span style='color:#e8a13a'>现在是上课时间——溜出来活动要花时间，可能错过这一节。</span>":"");
  showEvent(a.title,desc,avail.map(function(c){
    var fx=c.fx;
    if(fx&&Object.keys(wmod.fx).length){fx={};Object.keys(c.fx).forEach(function(k){fx[k]=c.fx[k]});
      Object.keys(wmod.fx).forEach(function(k){fx[k]=(fx[k]||0)+wmod.fx[k]})}
    var sub=c.sub||fxText(fx);
    if(c.mins&&mode==="gao")sub+=(sub?" · ":"")+"用时 "+c.mins+" 分钟";
    if(done&&!c.special)sub=mode==="gao"?"今天做过 · 不重复加状态":"刚做过 · 过一会儿再涨";
    return {label:c.label,sub:sub,fn:function(){
      /* A602 面板开着时延迟结算添了麻烦值, 选下去不结账 */
      if(typeof __actSettleGateNow==="function"){
        var _sgPick=__actSettleGateNow("settle");
        if(_sgPick){toast(a.title,actSettleNote(_sgPick,"settle"));return}}
      if(c.special==="canteen"){openLife();return}
      if(c.special==="race"){startRace();return}
      if(c.special==="shoot"){shootOutdoor();return}
      if(done){toast(a.title,mode==="gao"?"今天已经活动过了。换个地方，或者回去上课。":"刚活动过。换个地方走走，过一会儿再来。");return}
      if(mode==="gao"&&!dayOver&&c.mins){
        timeMin=Math.min(1354,timeMin+c.mins);
        stats.hunger=Math.min(100,stats.hunger+c.mins*.06);
        stats.fatigue=Math.min(100,stats.fatigue+c.mins*.03);
      }
      applyFx(fx);
      recordLifeActivity(a.id);
      toast(c.label,c.msg+"（"+fxText(fx)+" · 生活点 +1）");
      renderStats(); applySky();
    }};
  }).concat([{label:"先不活动，继续赶路",sub:"",fn:function(){}}]));
}
function escHtml(s){
  return String(s==null?"":s).replace(/[&<>"']/g,function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]});
}
function openLife(){
  /* A642 面板已露着时这是原地重画 (订正/买加餐/定目标后),
     画完要重新记账防双击穿透; 藏着打开的等露面观察记账 */
  var _lifeWasOpen=!$("lifeOverlay").classList.contains("hidden");
  ensureLife(); if(typeof pruneLifeStampMaps==="function")pruneLifeStampMaps();   /* A216 */
  if(mode==="gao")setupLifeDay();
  $("pauseOverlay").classList.add("hidden");
  paused=true;
  $("lifeNote").innerHTML=(mode==="gao"&&campaign?
    campaignDay().label+" · 生活点 <b style='color:#f2c94c'>"+life.points+"</b>"+
    " · 考试临场加成 +"+lifeBonus()+" 分（朋友和日常状态攒的）":
    "漫游时也能和人说话、去各处活动；每日小目标在「重回高三」里刷新。")+
    (currentSeason()?"<br><b style='color:#a8c8e8'>"+currentSeason().name+" · "+currentSeason().wxName+"</b> "+
      currentSeason().desc+" "+currentSeason().tip:"")+
    "<br>自由活动在操场、篮球场、食堂、立德楼院落、广场、宿舍楼下，靠近会出现互动提示。";
  var html="";
  if(mode==="gao"&&life.goals.length){
    html+="<div class='secTitle'>今日小目标 · "+lifeGoalsDone()+"/"+life.goals.length+"</div>";
    html+=life.goals.map(function(id){
      var g=LIFE_GOAL_DEFS[id], p=Math.min(g.target,lifeGoalProgress(id));
      return "<div class='lifeGoal"+(life.done[id]?" done":"")+"'><span>"+
        (life.done[id]?"✓ ":"")+g.label+"<small>"+g.sub+"</small></span>"+
        "<span class='st'>"+p+" / "+g.target+"</span></div>";
    }).join("");
  }
  html+=targetHtml();
  var weak=weakestSubj();
  html+="<div class='secTitle'>科目掌握度 · 错题本</div>";
  var fixGate=fixWrongGate(mode,timeMin,mode==="gao"&&campaign?campaignDay().exam:null);
  /* A598 面板结算认现场: 现场/身体没空时订正按钮灰着并
     明说, 面板本身照常看目标日记 */
  var settleGate=(typeof __panelSettleGateNow==="function")?
    __panelSettleGateNow():"";
  if(fixGate.ok&&settleGate)
    html+="<div class='note' style='color:#e8a13a'>"+panelSettleNote(settleGate)+"，错题等站稳了再订正。</div>";
  html+=SUBJ_DEFS.map(function(d){
    var m=Math.round(life.subj[d.n]), w=life.wrong[d.n]||0;
    var used=life.fixDay[lifeStamp()+"|"+d.n]||0;
    return "<div class='subjRow'><span class='nm'>"+d.n+
      (d.n===weak.n?"<small>当前短板</small>":"")+"</span>"+
      "<span><span class='bar' style='display:block'><i style='width:"+m+"%;background:"+d.color+"'></i></span>"+
      "<span class='meta'>满分 "+d.max+" · 错题本 "+w+" 道</span></span>"+
      "<span class='meta'>掌握度 <b>"+m+"</b><br>"+
      "<button class='fixBtn' data-fix='"+d.n+"'"+(fixGate.ok&&!settleGate&&w>0&&used<2?"":" disabled")+">"+
      (!fixGate.ok?(fixGate.why==="exam"?"考试中":"熄灯了"):settleGate?"现在订正不了":w<=0?"没欠账":used>=2?(mode==="gao"?"今天订正满了":"这一阵订正满了"):"订正错题"+(mode==="gao"?" · 15分钟":""))+"</button></span></div>";
  }).join("");
  html+="<div class='note' style='margin-top:8px'>上课涨对应科目，状态差（困、累、饿）会攒错题；"+
    "考试按科目出分，短板最拖总分。日常里所有「学力 +」都优先补最弱那科。"+
    "已订正 "+life.fixed+" 道，错题本还剩 "+wrongTotal()+" 道。</div>";
  html+=canteenHtml();
  var rels=Object.keys(life.rel).sort(function(a,b){return life.rel[b].pts-life.rel[a].pts}).slice(0,8);
  html+="<div class='secTitle'>认识的人</div>";
  html+=rels.length?"<div class='lifeCols'>"+rels.map(function(name){
    var r=life.rel[name];
    return "<span><b>"+escHtml(name)+"</b> · "+relStage(r.pts)+" · 熟悉度 "+r.pts+
      "<br><small style='color:#93a0ba'>说过 "+r.talks+" 次话</small></span>";
  }).join("")+"</div>":"<div class='note'>还没和谁认真说过话。校园里走动的人，靠近就能聊。</div>";
  html+="<div class='secTitle'>自由活动地点</div><div class='lifeCols'>"+
    LIFE_ACTS.map(function(a){
      return "<span>"+(actDone(a.id)?"<b>✓</b> ":"")+a.place+
        "<br><small style='color:#93a0ba'>"+a.choices.map(function(c){return c.label}).join(" · ")+"</small></span>";
    }).join("")+"</div>";
  checkAch(true);   /* 面板打开时静默同步解锁状态, 不弹提示挡面板 */
  html+=reportHtml();
  html+=examCurveHtml();
  html+=diaryHtml();
  html+="<div class='secTitle'>成就纪念册 · "+achCount()+" / "+ACH_DEFS.length+"</div>"+
    "<div class='achGrid'>"+ACH_DEFS.map(function(a){
      var on=!!life.ach[a.id];
      return "<div class='ach"+(on?" on":"")+"'><b>"+(on?"★ ":"☆ ")+a.n+"</b>"+a.d+
        "<small>"+(on?"已解锁":"还没做到")+"</small></div>";
    }).join("")+"</div>";
  html+="<div class='note' style='margin-top:12px'>这一世回顾：过完 "+life.daysDone+" 个关键日"+
    (life.bestDay?" · 单日最高评分 "+life.bestDay:"")+" · 没迟到的日子 "+life.noLateDays+" 天"+
    (examBest()?" · 考试最高 "+examBest()+" 分":"")+" · 成就 "+achCount()+"/"+ACH_DEFS.length+"。</div>";
  html+="<div class='note' style='margin-top:12px'>这一世累计：订正错题 "+life.fixed+" 道 · 自由活动 "+life.totalActs+
    " 次 · 说过 "+life.totalTalks+" 次话 · 帮过同学 "+life.helped+
    " 次 · 完成小目标 "+life.goalsDone+" 个 · 投篮 "+life.shots+" 次"+
    " · 食堂加餐 "+life.plusMeals+" 次（花出 ¥"+life.spent+"，请同桌 "+life.treats+" 顿）。</div>";
  $("lifeBody").innerHTML=html;
  if(lifeMsg){
    $("lifeNote").innerHTML="<b style='color:#7ee2ae'>"+escHtml(lifeMsg)+"</b><br>"+$("lifeNote").innerHTML;
    lifeMsg="";
  }
  document.querySelectorAll("[data-fix]").forEach(function(b){
    b.onclick=function(){fixWrong(b.getAttribute("data-fix"))};
  });
  document.querySelectorAll("[data-target]").forEach(function(b){
    b.onclick=function(){setTarget(+b.getAttribute("data-target"))};
  });
  document.querySelectorAll("[data-buy]").forEach(function(b){
    b.onclick=function(){buyCanteen(b.getAttribute("data-buy"))};
  });
  $("lifeOverlay").classList.remove("hidden");
  $("lifeOverlay").querySelector(".sheet").scrollTop=0;
  if(typeof overlayRestampDue==="function"&&
     overlayRestampDue(_lifeWasOpen)&&window.__overlayRestamp)
    window.__overlayRestamp("lifeOverlay");   /* A642 */
}
$("btnLifePause").onclick=openLife;
$("btnLifeClose").onclick=function(){
  $("lifeOverlay").classList.add("hidden");
  syncPausedAfterClose();   /* A199: 结算/事件叠在上面时不放行 */
};

/* 关键日之间的几周日常: 玩家选怎么过, 学力/状态/人缘随之变 */
function stageChoice(next,doneFn){
  var gap=Math.max(1,campaignDay().left-next.left);
  var hard=Math.max(.5,Math.min(3,Math.round(gap/16))), mid=Math.round(gap/14)/2;
  var opts=[
    {label:"埋头刷题，错题不过夜",fx:{study:hard,mood:-4,sleep:-4,social:-2},
     tx:"这"+gap+"天，卷子摞得比人高。学力涨得最快，人也最累。"},
    {label:"跟着老师的节奏，一步不落",fx:{study:mid,mood:2},
     tx:"这"+gap+"天不熬夜、不贪多，跟着一轮二轮的节奏走，稳扎稳打。"},
    {label:"劳逸结合，打球交朋友",fx:{study:.5,mood:7,sleep:5,social:6},
     tx:"这"+gap+"天课照上，球照打，晚饭后操场散步。学力涨得慢，但状态和人缘都好。"}];
  ensureLife();
  var weak=weakestSubj();
  opts.push({label:"专攻短板：把"+weak.n+"补上来",
    fx:{study:mid,mood:-2,fatigue:3},subj:weak.n,
    tx:"这"+gap+"天，别的先放一放，"+weak.n+"错题一页页啃。短板补一寸，总分涨一截。"});
  if(friendCount()>=2||stats.social>=65)
    opts.push({label:"和朋友互相监督，一起订正",fx:{study:mid+.5,mood:4,social:4,sleep:-2},
      tx:"这"+gap+"天，错题有人陪着订正，困了有人推你一把。一个人熬是苦，一群人熬就成了日子。"});
  else if(life.totalActs>=4)
    opts.push({label:"把运动排进作息，先把身体守住",fx:{study:1,mood:6,sleep:6,fatigue:-6},
      tx:"这"+gap+"天，操场和球场没白去。身体稳住了，晚自习的效率反而更高。"});
  var seNow=seasonForDay(campaign.day), seNext=seasonForDay(campaign.day+1);
  showEvent("这 "+gap+" 天，怎么过",
    "日子一天天撕过去，从<b style='color:#a8c8e8'>"+seNow.name+"</b>走到<b style='color:#a8c8e8'>"+seNext.name+
    "</b>，下一站是 <b style='color:#f2c94c'>"+next.label+"</b>（"+seNext.wxName+"）。<br><br>"+
    "中间这段日常，才是真正决定分数的地方，家里还会给 ¥"+Math.round(gap*1.5)+" 生活费——你打算怎么过？",
    opts.map(function(o){return {label:o.label,sub:fxText(o.fx)+(o.subj?" · "+o.subj+"掌握度 +4":""),fn:function(){
      var allow=Math.round(gap*1.5);
      ensureLife(); life.allowance=(life.allowance||0)+allow;
      applyFx(o.fx); applyFx({money:allow});
      if(o.subj){subjGain(o.subj,4);
        if(life.wrong[o.subj]>0)life.wrong[o.subj]=Math.max(0,life.wrong[o.subj]-3);}
      toast(o.label,o.tx+"（"+fxText(o.fx)+(o.subj?" · "+o.subj+"掌握度 "+Math.round(subjMastery(o.subj)):"")+
        " · 家里给了生活费 ¥"+allow+"，手里 ¥"+Math.round(stats.money||0)+"）");
      doneFn();
    }}}));
}
/* ---- 高考后: 开放结局 ---- */
function endingSummary(extra){
  ensureStats(); ensureLife();
  return extra+"<br><span style='font-size:12.5px'>高考 "+campaign.gk+" 分 · 学力 "+Math.round(stats.study)+
    " · 人缘 "+Math.round(stats.social)+" · 手里 ¥"+Math.round(stats.money)+
    " · 纪念章 "+medalCount()+"/14 · 迟到 "+campaign.totalLate+" 次"+
    (campaign.repeat?" · 复读 "+campaign.repeat+" 次":"")+"<br>"+
    (life.target?("目标分 "+life.target+" · 高考 "+campaign.gk+" 分，"+(campaign.gk>=life.target?"够着了":"差 "+(life.target-campaign.gk)+" 分")+"<br>"):"")+
    "科目掌握度："+SUBJ_DEFS.map(function(d){return d.n+" "+Math.round(life.subj[d.n])}).join(" · ")+
    " · 订正错题 "+life.fixed+" 道（还剩 "+wrongTotal()+" 道）<br>"+
    "零花钱账本：家里给了 ¥"+(life.allowance||0)+"，食堂花出 ¥"+(life.spent||0)+
    (window.__shopCounts&&window.__shopCounts().spent?
      "，校门外逛街花出 ¥"+window.__shopCounts().spent+
      "（衣柜 "+window.__shopCounts().o+" 身衣服、"+
      window.__shopCounts().h+" 款发型、"+
      window.__shopCounts().a+" 顶帽子）":"")+
    "（加餐 "+(life.plusMeals||0)+" 次 · 请同桌 "+(life.treats||0)+" 顿），手里还剩 ¥"+
    Math.round(stats.money||0)+"<br>"+
    "四季："+["autumn","winter","spring","summer"].filter(function(g){return life.seasons[g]})
      .map(function(g){return {autumn:"秋",winter:"冬",spring:"春",summer:"夏"}[g]}).join("、")+
    (life.snowDay?" · 雪天走完了一整天作息":"")+"<br>"+
    "校园生活：生活点 "+life.points+" · 自由活动 "+life.totalActs+" 次 · 完成小目标 "+life.goalsDone+
    " 个 · 成就纪念册 "+achCount()+"/"+ACH_DEFS.length+" · 这一年日记 "+(life.diary||[]).length+" 页"+
    " · 朋友 "+friendCount()+" 位 · 帮过同学 "+life.helped+" 次<br>"+
    (campaign.exams.length?"考试记录："+campaign.exams.map(function(e){return escHtml(e.name)+" "+e.score}).join(" · ")+
      " · 最好位置估算约前 "+bestExamTopPct()+"%":"")+"</span>";
}
function showFinalEnding(title,html){
  campaign.postStage="done";
  $("endTitle").textContent=title;
  $("endTx").innerHTML=html;
  $("btnAgain").textContent="重新开始 · 高三开学";
  __endShownAt=performance.now();   /* 连点守卫 (A230) */
  $("endOverlay").classList.remove("hidden"); paused=true;
  chime([659,880,1175]);
}
function uniEnding(prefix){
  showFinalEnding("大一开学 · "+(campaign.uni||"新的开始"),
    endingSummary(prefix+"<br><br>九月，拖着行李箱走进新校门。回头看这一年："+
      "从新郑二中大门口睁眼，到站在这里——每一节课、每一顿饭、每一次没睡够的早读，都算数。<br>"+
      "<b style='color:#f2c94c'>这一世的故事，翻到新的一章了。</b>"));
}
function postGaokao(){
  ensureCampaign(); ensureStats();
  $("endOverlay").classList.add("hidden");
  var gk=campaign.gk;
  showEvent("查分之后 · 这个夏天",
    "分数 <b style='color:#f2c94c;font-size:20px'>"+gk+"</b> 分，已经是定数。接下来不是定数。<br><br>"+
    "填志愿去上大学、复读一年再战、先打工赚钱、摆摊创业试试——都符合现实，也都得自己选。选了哪条，后面还有得选。",
    [{label:gk>=400?"填志愿 · 去上大学":"填志愿 · 专科也是一条路",
      sub:"冲、稳、保自己排，录取看分数和胆量",fn:volunteerFlow},
     {label:"复读一年，再战一次",sub:"带着这一年的学力底子，回到高三开学日",fn:repeatFlow},
     {label:"先打工赚钱",sub:"暑假工攒一笔，再决定下一步",fn:function(){workFlow("gap")}},
     {label:"摆摊创业试试",sub:"手里 ¥"+Math.round(stats.money)+" · 人缘 "+Math.round(stats.social)+"，成败看本钱和人缘",
      fn:function(){bizFlow("gap")}}]);
}
function volunteerFlow(){
  var gk=campaign.gk;
  var tiers=gk>=620?["省外双一流 · 热门专业","省内一本 · 王牌专业","省内一本 · 稳稳录取"]:
    gk>=500?["省内一本 · 冲一冲","省内本科 · 好专业","本科保底 · 先上岸"]:
    gk>=400?["本科 · 擦线冲一冲","本科 / 专科王牌专业","专科 · 稳稳录取"]:
    ["专科 · 好就业的专业","专科 · 离家近一点","专科保底 · 先有学上"];
  showEvent("填志愿 · 冲稳保",
    gk+" 分摆在面前。志愿表一格一格往下填，手有点抖。<br><br>"+
    "冲得太狠可能滑档调剂，保得太稳又不甘心——你怎么排？",
    [{label:"冲："+tiers[0],sub:"够不着会滑到下一档，不至于没学上",fn:function(){admission("rush",tiers)}},
     {label:"稳："+tiers[1],sub:"分数对得上，专业也喜欢",fn:function(){admission("steady",tiers)}},
     {label:"保："+tiers[2],sub:"先稳稳上岸，进去再努力",fn:function(){admission("safe",tiers)}}]);
}
function admission(risk,tiers){
  var gk=campaign.gk, idx=risk==="safe"?2:risk==="steady"?1:(gk>=640||gk>=540||gk>=440||gk>=340)?0:1;
  campaign.uni=tiers[idx].split(" · ")[0];
  var slid=risk==="rush"&&idx===1;
  showEvent("录取通知书到了",
    (slid?"冲的那一格没够着，滑到了下一档——":"")+
    "快递小哥在电话里喊你的名字。拆开信封：<b style='color:#f2c94c'>"+tiers[idx]+"</b>。<br><br>"+
    "妈妈把通知书拍了又拍。离大一开学还有一个暑假，怎么过？",
    [{label:"暑假打工，攒学费和生活费",sub:"赚钱，也提前见见社会",fn:function(){workFlow("summer")}},
     {label:"摆摊创业，试试自己",sub:"手里 ¥"+Math.round(stats.money)+" · 人缘 "+Math.round(stats.social),
      fn:function(){bizFlow("summer")}},
     {label:"陪家人，出去走走",
      /* 钱不够不白嫖 (A549): 手里不到 800 就明说爸妈添上,
         自己这份出到兜空为止, 不假装扣了 800 */
      sub:(typeof fxMoneyShort==="function"&&fxMoneyShort(stats.money,{money:-800}))
        ?"心情 +10 · 圈子好感 +5 · 你出 ¥"+Math.round(stats.money||0)+"，差的爸妈添上"
        :"心情 +10 · 圈子好感 +5 · 零花钱 -¥800",
      fn:function(){
        var pay=Math.min(800,Math.max(0,Math.round(stats.money||0)));
        applyFx({mood:10,social:5,money:-pay});
        uniEnding("这个夏天陪爸妈去了趟远门"+(pay<800?"，你把兜里攒的 ¥"+pay+" 全掏出来，差的爸妈笑着添上":"")+
          "，在家吃了够本的饭。开学那天，行李箱里塞满了家里带的东西。");}},
     {label:"学技能，为大一做准备",sub:"学力 +3 · 圈子好感 +3",fn:function(){
        applyFx({study:3,social:3});
        uniEnding("暑假没闲着：练了打字、学了点英语口语，还提前认识了几个同校的新生。报到那天，一点都不慌。");}}]);
}
function workFlow(from){
  var gk=campaign.gk;
  var jobs=[
    {label:"奶茶店 / 餐饮暑假工",earn:2600,fx:{mood:2,social:5,fatigue:8},
     tx:"站一天腿都肿了，奶茶配方背得比古诗文还熟。老板说开学了也能来兼职。"},
    {label:"仓库 / 工厂暑假工",earn:4200,fx:{mood:-4,fatigue:14},
     tx:"流水线边上站满一个月，钱是真多，人也是真累。第一次知道爸妈的钱是怎么来的。"},
    {label:gk>=500?"给学弟学妹当家教":"辅导班助教 / 打印店帮忙",earn:gk>=500?3600:2000,
     fx:{study:2,social:4,mood:4},
     tx:gk>=500?"把自己踩过的坑一个个讲给学弟学妹听，讲着讲着，自己的知识也串起来了。":
       "在辅导班帮忙印卷子、管纪律，看着下一届高三埋头刷题，像看见去年的自己。"}];
  showEvent(from==="summer"?"暑假打工":"先打工赚钱",
    "招工启事贴了一排。干哪一行，赚多少，累成什么样，自己挑。",
    jobs.map(function(j){return {label:j.label,sub:"约赚 ¥"+j.earn+" · "+fxText(j.fx),fn:function(){
      var fx={}; Object.keys(j.fx).forEach(function(k){fx[k]=j.fx[k]}); fx.money=j.earn;
      applyFx(fx);
      if(from==="summer")uniEnding(j.tx+"<br>暑假结束，手里攒下 ¥"+Math.round(stats.money)+"，学费不用全靠家里了。");
      else showEvent("打工告一段落",j.tx+"<br><br>手里现在 ¥"+Math.round(stats.money)+"。下一步呢？",
        [{label:"带着钱和经验，回来复读",sub:"这一年没白干，学力底子还在",fn:restartRepeat},
         {label:"继续打工，攒钱创业",sub:"圈子好感 +4 · 零花钱 +¥3000",fn:function(){
            applyFx({social:4,money:3000});
            showFinalEnding("打工创业 · 自己的路",
              endingSummary("没有走高考这条路，但路没有断：攒下的钱、认识的人、吃过的苦，都在往后的人生里派上用场。<br><b style='color:#f2c94c'>结局开放——这一世，还在继续。</b>"));}},
         {label:"学一门手艺 / 考个证",sub:"学力 +4 · 圈子好感 +3",fn:function(){
            applyFx({study:4,social:3});
            showFinalEnding("学手艺 · 自己的路",
              endingSummary("报了培训班，一门手艺从零学起。高三那年练出的坐得住、熬得住，在这里全用上了。<br><b style='color:#f2c94c'>结局开放——这一世，还在继续。</b>"));}}]);
    }}}));
}
function bizFlow(from){
  var projects=[
    {label:"毕业季摆摊：花束 + 二手书",capital:300,tx:"在校门口支了个小摊，学弟学妹围了一圈。二手笔记卖得最好——那都是你一页页写出来的。"},
    {label:"夜市小吃摊",capital:1200,tx:"烤肠、冰粉、凉皮，摊子前排起队。城管来了跑得比跑操还快，收摊后数钱数到手软。"},
    {label:"线上卖学习资料包",capital:200,tx:"把错题本、笔记整理成资料包挂到网上。第一单来的时候，你对着手机笑了半天。"}];
  showEvent("摆摊创业试试",
    "本钱就手里这 ¥"+Math.round(stats.money)+"，人缘 "+Math.round(stats.social)+"。"+
    "人缘好，同学愿意来捧场；本钱厚，摊子支得大。成败有运气，但不是纯运气。",
    projects.map(function(pr){return {label:pr.label,
      sub:"本钱 ¥"+pr.capital+(stats.money<pr.capital?" · 钱不够，先打工攒攒":""),
      fn:function(){
        if(stats.money<pr.capital){toast("本钱不够","还差 ¥"+(pr.capital-Math.round(stats.money))+"。先打工攒一笔，再回来摆摊。");
          workFlow(from); return}
        var p=.42+stats.social/400+(campaign.gk>=500?.08:0);
        var win=Math.random()<p, gain=win?Math.round(pr.capital*(1.2+Math.random()*1.6)):-Math.round(pr.capital*.6);
        applyFx({money:gain,social:win?6:2,mood:win?8:-4});
        var res=pr.tx+"<br><br>"+(win?"<b style='color:#f2c94c'>赚了 ¥"+gain+"</b>。第一次靠自己赚钱的感觉，比查分还刺激。":
          "<b style='color:#e8a13a'>亏了 ¥"+(-gain)+"</b>。摊子收了，经验留下了——进货、定价、招呼客人，哪一样都是学问。");
        if(from==="summer")uniEnding(res+"<br>带着这段经历去上大学，宿舍夜谈你最有故事。");
        else showEvent("创业这一站",res+"<br><br>手里现在 ¥"+Math.round(stats.money)+"。下一步呢？",
          (campaign.gk>=400?[{label:"带着经验，填志愿去上大学",sub:"分数还在，路也还在",fn:volunteerFlow}]:[])
          .concat([{label:"回来复读，再战高考",sub:"学力底子还在",fn:restartRepeat},
           {label:"继续创业，把摊子做大",sub:"圈子好感 +5",fn:function(){
              applyFx({social:5});
              showFinalEnding("创业 · 自己的路",
                endingSummary("摊子越支越大，从校门口摆到夜市固定摊位。没走高考那条路，但走出了自己的路。<br><b style='color:#f2c94c'>结局开放——这一世，还在继续。</b>"));}}]));
      }}}));
}
function repeatFlow(){
  showEvent("复读一年？",
    "复读不是认输，是再给自己一年。这一年的学力底子、人缘和零花钱都带得走，"+
    "但 280 天要再熬一遍——6:20 早读、15 节课、22:20 熄灯，一样不少。<br><br>想好了吗？",
    [{label:"想好了，复读再战",sub:"回到高三开学日，学力底子保留大半",fn:restartRepeat},
     {label:"再想想，看看别的路",sub:"填志愿 / 打工 / 创业都还在",fn:postGaokao}]);
}
function restartRepeat(){
  var old=ensureCampaign(), oldLife=ensureLife();
  life=newLife();
  life.rel=oldLife.rel; life.helped=oldLife.helped; life.totalTalks=oldLife.totalTalks;
  life.ach=oldLife.ach||{}; life.bestDay=oldLife.bestDay||0;
  life.noLateDays=oldLife.noLateDays||0; life.daysDone=oldLife.daysDone||0;
  life.seasons=oldLife.seasons||{}; life.snowDay=oldLife.snowDay||0;
  life.diary=Array.isArray(oldLife.diary)?oldLife.diary:[];
  ensureLife();
  SUBJ_DEFS.forEach(function(d){
    life.subj[d.n]=Math.min(88,Math.round((oldLife.subj?oldLife.subj[d.n]:d.base)*.88+6));
    life.wrong[d.n]=Math.floor((oldLife.wrong?oldLife.wrong[d.n]||0:0)/2);
  });
  life.fixed=oldLife.fixed||0;
  life.points=Math.floor((oldLife.points||0)/2);
  campaign=newCampaign();
  campaign.study=Math.min(72,Math.round(old.study*.72+12));
  campaign.money=Math.round(stats.money||old.money);
  campaign.social=Math.round(stats.social||old.social);
  campaign.repeat=(old.repeat||0)+1;
  $("endOverlay").classList.add("hidden");
  startGao();
  toast("复读第 "+campaign.repeat+" 年 · 高三开学日",
    "还是这间教室，还是倒计时280天。但这一次，你知道这一年该怎么过了。学力底子 "+Math.round(campaign.study)+"。");
}

var places=[
 {n:"东校门 · 凤台路",x:130,z:8,r:20},{n:"行政楼广场",x:92,z:8,r:30},
 {n:"立德楼（高三）",x:28,z:-66,r:24},{n:"教学楼群",x:28,z:-112,r:36},
 {n:"实验楼 · U型东侧相连 · 考试时才来",x:94,z:-120,r:30},{n:"艺术馆",x:98,z:-70,r:28},
 {n:"体育馆",x:98,z:78,r:28},{n:"操场",x:-83,z:-80,r:70},
 {n:"食堂",x:-81,z:80,r:32},{n:"浴室 · 一层教师二层男生三层女生",x:-35,z:69,r:18},{n:"篮球场",x:-83,z:21,r:34},{n:"教师公寓",x:-36,z:118,r:26},
 {n:"女生宿舍",x:26,z:100,r:34},{n:"男生宿舍",x:92,z:135,r:36}
];

