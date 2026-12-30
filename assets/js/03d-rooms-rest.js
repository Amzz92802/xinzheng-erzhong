/* 重生之我在新郑二中上高三 · 03d-rooms-rest.js
   办公室/实验室/宿舍/走廊/食堂/报告厅等房间模板
   2026-12-23 继续拆分: index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
function buildOffice(room){
  var w=11,d=8,g=interiorG, special=room.n.indexOf("特快")>=0;
  roomShell(w,d,{plate:room.n,floor:"tile",low:0xc4b9a4});
  var banner=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.66),__stdMat({
    map:canvasTex(920,132,function(c,W,H){
      c.fillStyle="#9e1f14";c.fillRect(0,0,W,H);
      c.strokeStyle="#e8c07a";c.lineWidth=4;c.strokeRect(8,8,W-16,H-16);
      c.fillStyle="#ffe2a0";c.font="900 62px 'Songti SC',serif";c.textAlign="center";c.textBaseline="middle";
      c.fillText(special?"特 快 办 公 室":room.n,W/2,H/2+2);
    }),roughness:.8}));
  banner.position.set(0,3.05,-d/2+.16); g.add(banner);
  /* 办公桌两排对坐 */
  var seed=room.n.length;
  [-3.2,-.4,2.4].forEach(function(x,i){
    officeDesk(g,x,-1.7,0,seed+i); officeDesk(g,x,1.2,Math.PI,seed+i+4);
    col(x,-.25,1.9,2.2);
  });
  /* 文件柜 + 书架 + 试卷山 */
  cabinetRow(g,-w/2+.35,-.4,4,Math.PI/2); col(-w/2+.35,-.4,.7,5);
  var shelf=new THREE.Group(); shelf.position.set(w/2-.4,0,-1.2); shelf.rotation.y=-Math.PI/2; g.add(shelf);
  box(3.6,2.2,.36,mat(0x7a5c40,.7),0,1.1,-.06,shelf);
  for(var lv=0;lv<4;lv++){
    box(3.5,.06,.4,mat(0x8a6a4a,.65),0,.18+lv*.55,0,shelf);
    for(var b=0;b<16;b++){
      if((b*7+lv)%9===0)continue;
      box(.07,.42,.26,mat([0xa03424,0x2c4a72,0x3c6b4c,0xe8a13a,0x5a3c6e,0xd8d2c0][(b+lv)%6],.85),
        -1.62+b*.21,.42+lv*.55,0,shelf).castShadow=false;
    }
  }
  col(w/2-.4,-1.2,.8,3.8);
  [[4.2,2.9],[3.4,3.2],[-4.4,3.0]].forEach(function(q,i){       /* 成摞试卷 */
    for(var s=0;s<5+i;s++){var pp=box(.62,.09,.44,mat(s%2?0xf0ead8:0xe4dcc6,.95),q[0],.06+s*.095,q[1],g);
      pp.rotation.y=(s%3-1)*.09}
    col(q[0],q[1],.7,.55,.6);   /* 试卷山实体, 跳得上去 (A281) */
  });
  /* 饮水机 + 绿植 + 沙发 */
  box(.4,1.0,.4,mat(0xe8eaec,.4),w/2-.6,.5,-d/2+.6,g);
  var bt=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.46,12),
    __stdMat({color:0x7ab0d8,transparent:true,opacity:.72,roughness:.15}));
  bt.position.set(w/2-.6,1.26,-d/2+.6); g.add(bt);
  box(2.2,.55,.9,mat(0x4a5a68,.95),-2.6,.35,d/2-.75,g);
  box(2.2,.75,.24,mat(0x42525e,.95),-2.6,.85,d/2-.42,g);
  [-3.75,-1.45].forEach(function(x){box(.26,.7,.9,mat(0x42525e,.95),x,.5,d/2-.75,g)});
  col(w/2-.6,-d/2+.6,.5,.5);   /* 饮水机实体 (A281) */
  col(-2.6,d/2-.72,2.6,1.05);  /* 沙发实体, 坐姿传送、起身滑出 (A281) */
  col(4.6,d/2-.7,.7,.7);       /* 绿植盆实体 (A281) */
  var pot=new THREE.Mesh(new THREE.CylinderGeometry(.3,.24,.5,12),mat(0x9a5a44,.8));
  pot.position.set(4.6,.25,d/2-.7); g.add(pot);
  for(var lf=0;lf<7;lf++){
    var leaf=new THREE.Mesh(new THREE.IcosahedronGeometry(.34,0),
      __stdMat({color:lf%2?0x3d6b3a:0x4a7a44,roughness:1,flatShading:true}));
    leaf.position.set(4.6+Math.cos(lf*2.4)*.34,.95+ (lf%3)*.26,d/2-.7+Math.sin(lf*2.4)*.3);
    leaf.scale.y=.7; g.add(leaf);
  }
  /* 老师在批卷子 */
  var nT=!indoorAwake(timeMin)?0:(mode==="gao"&&timeMin>400&&timeMin<1320?3:1); /* A482 深夜办公室没人批卷子 */
  [[-3.2,-.85,Math.PI],[2.4,.35,0],[-.4,-.85,Math.PI]].slice(0,nT).forEach(function(q,i){
    var t=inPerson(teacherLooks[(seed+i)%4],q[0],q[1],q[2],i===0?(special?"值班老师":"学科老师"):null);
    sitPose(t); t.userData.hips.rotation.x=.3;
  });
  /* A730 办公室精细: 桌上水杯/红笔/卷子/墙面通用纸张 */
  [-3.2,-.4,2.4].forEach(function(x,i){
    var cup=new THREE.Mesh(new THREE.CylinderGeometry(.05,.045,.18,10),
      mat([0x2c4a72,0xa03424,0x3c6b4c][i%3],.4));
    cup.position.set(x+.55,.88,-1.95); g.add(cup);
    box(.34,.03,.26,mat(0xf2eee2,.95),x-.3,.8,-1.55,g).rotation.y=.15;
    box(.18,.025,.03,mat(0xc0271c,.6),x+.1,.8,-1.4,g).rotation.y=.4;
  });
  [[-4.6,-d/2+.14],[4.6,-d/2+.14]].forEach(function(pp){
    box(.42,.58,.015,mat(0xf6f2e6,.95),pp[0],2.1,pp[1],g).castShadow=false;
    box(.42,.09,.017,mat(0xa03424,.9),pp[0],2.33,pp[1]+.012,g).castShadow=false;
  });
  act(-2.6,d/2-1.7,1.9,"在沙发上坐一会儿",function(){
    setPose("sit",IN.x-2.6,IN.z+d/2-.8,Math.PI);
    toast("办公室的沙发","来这儿坐着的，不是被谈话就是等签字。今天你是自愿的。")});
  if(special||indoor.b.id==="lide"){
    actS(-.4,-2.9,2.4,special?"开请假条（特快办公室）":"找老师开请假条",function(){
      if(mode!=="gao"){toast("请假条","漫游模式不用请假——整个校园都是你的。");return}
      if(!indoorAwake(timeMin)){toast("办公室没人","灯关着，老师都回去了。假条明天早读前再来开。");return} /* A482 */
      /* A213: 假条本身也一天只开一次——旧版只锁心情/睡眠加成,
         leaveUntil 每次照样往后延, 反复来开就能整天不算迟到。
         「算了，我还能撑」不占请假机会 (leave 只管真请假),
         但三条路的加成共用 leaveGain 一份, 先撑住领了心情,
         回来真请假照样批、只是不再重复涨。 */
      var _gainLeft=!smallDone("leaveGain");
      showEvent(special?"特快办公室":"请假条",
        "老师从抽屉里抽出一沓请假条，笔尖悬着：「哪儿不舒服？请几节？」<br><br>窗外是立德楼的走廊，下一节的铃还没响。",
        [{label:"请两节课，回宿舍躺会儿",
          sub:smallSub("leave","两节之内错过作息不扣心情"+(_gainLeft?"":" · 今天的加成已经领过了"),
                       "今天已经请过假了 · 明天再来"),
          fn:function(){
            if(smallGain("leave")){
              leaveUntil=timeMin+105; if(typeof syncDayState==="function")syncDayState();   /* 假条时限跟当日状态走 (A232) */
              if(smallGain("leaveGain"))stats.mood=Math.min(100,stats.mood+6);
              toast("假条到手","红章一盖，名正言顺。两节课内自由活动，不算旷课。");
            }else toast("今天请过了","老师把假条本合上：「今天已经请过一次了。真不舒服就回宿舍躺着，别在这儿续假。」"+smallNote());}},
         {label:"请半天，出去透透气",
          sub:smallSub("leave","半天内不扣心情"+(_gainLeft?" · 睡眠 +6":" · 今天的加成已经领过了"),
                       "今天已经请过假了 · 明天再来"),
          fn:function(){
            if(smallGain("leave")){
              leaveUntil=timeMin+300; if(typeof syncDayState==="function")syncDayState();
              if(smallGain("leaveGain"))stats.sleep=Math.min(100,stats.sleep+6);
              toast("半天假","「回来把卷子补上。」校门外凤台路的风都是自由的。");
            }else toast("今天请过了","老师把假条本合上：「今天已经请过一次了。真不舒服就回宿舍躺着，别在这儿续假。」"+smallNote());}},
         {label:"算了，我还能撑",
          sub:smallSub("leaveGain","心情 +4 · 不占请假机会"),
          fn:function(){
            if(smallGain("leaveGain")){
              stats.mood=Math.min(100,stats.mood+4);
              toast("转身回班","假条又放回抽屉。高三嘛，撑一撑就过去了。真撑不住再来，假还给你留着。");
            }else toast("回去上课吧",smallDone("leave")?
              "老师摆摆手：「加成今天领过了，假今天也请过了——回去上课吧。」"+smallNote():
              "老师摆摆手：「加成今天领过了。假条还给你留着，真撑不住再来请——先回去上课。」"+smallNote());}}]);
    });
  }
  if(special)toast("特快办公室","只有二中才有的名字。一楼西头，请假、签字、找人，都往这儿跑。");
  return {w:w,d:d,spawn:[-w/2+1.5,d/2-1.6]};
}
function buildLab(room){
  /* 用户确认: 实验楼是考试的地方, 平时没人。考场中性布局: 单人单桌拉开间距、
     桌角座位号、监考桌、挂钟、黑板考场牌; 不编造标语与科目安排。 */
  var w=14.5,d=9.5,g=interiorG, exam=typeof labExamNow==="function"&&labExamNow(mode,(typeof campaignDay==="function")?campaignDay().exam:null,timeMin); /* A481 认考试日, 不再每天下午都考试 */
  roomShell(w,d,{plate:room.n,floor:"tile",low:0xaebbc2});
  box(6.8,1.6,.12,mat(0x5a6a72,.6),-.8,2.05,-d/2+.2,g);
  var bd=new THREE.Mesh(new THREE.PlaneGeometry(6.5,1.45),__stdMat({
    map:canvasTex(1024,230,function(c,W,H){
      c.fillStyle="#24473a";c.fillRect(0,0,W,H);
      c.fillStyle="rgba(246,250,246,.94)";c.textAlign="center";
      c.font="900 60px 'Songti SC',serif";
      c.fillText(exam?"考 试 进 行 中":"考 场",W/2,92);
      c.font="600 34px 'Kaiti SC','KaiTi',serif";
      c.fillText(exam?"手机关机 · 草稿纸自备":"平时空楼 · 考试才开",W/2,172);
    }),roughness:.85}));
  bd.position.set(-.8,2.05,-d/2+.28); g.add(bd);
  /* 挂钟 (黑板上方) */
  var clock=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.07,28),
    __stdMat({map:inTex("examclock",256,256,function(c,W,H){
      c.fillStyle="#f6f4ee";c.beginPath();c.arc(128,128,126,0,7);c.fill();
      c.strokeStyle="#2a2e34";c.lineWidth=10;c.beginPath();c.arc(128,128,120,0,7);c.stroke();
      c.fillStyle="#2a2e34";c.font="900 34px Georgia";c.textAlign="center";c.textBaseline="middle";
      for(var i=1;i<=12;i++){var a=i*Math.PI/6;c.fillText(i,128+Math.sin(a)*94,128-Math.cos(a)*94)}
      c.lineWidth=9;c.beginPath();c.moveTo(128,128);c.lineTo(128+52,128-30);c.stroke();
      c.lineWidth=6;c.beginPath();c.moveTo(128,128);c.lineTo(128-14,128-86);c.stroke();
      c.strokeStyle="#c0392b";c.lineWidth=3;c.beginPath();c.moveTo(128,128);c.lineTo(128+70,128+52);c.stroke();
    }),roughness:.4}));
  clock.rotation.x=Math.PI/2; clock.position.set(-.8,3.25,-d/2+.22); g.add(clock);
  /* 监考桌 + 试卷袋 */
  box(1.7,.08,.75,mat(0x8a6a4a,.55),-.8,.78,-d/2+1.35,g);
  [-.75,.75].forEach(function(o){box(.08,.76,.65,mat(0x6a5238,.7),-.8+o,.38,-d/2+1.35,g)});
  box(.52,.07,.38,mat(0xb08a56,.9),-1.25,.86,-d/2+1.35,g);
  box(.44,.05,.32,mat(0xf8f4ea,.95),-.35,.85,-d/2+1.35,g);
  col(-.8,-d/2+1.35,1.8,.9);
  /* 单人单桌考场: 5列x6排, 间距拉开, 桌角座位号 */
  var seatNo=1, deskPos=[];
  for(var cx2=0;cx2<5;cx2++)for(var rz=0;rz<6;rz++){
    var x=-5.2+cx2*2.6, z=-2.2+rz*1.32;
    box(.95,.06,.62,mat(0xc8a878,.55),x,.76,z,g);                 /* 桌面 */
    box(.88,.16,.54,mat(0x7d8a94,.6),x,.64,z,g);                  /* 桌斗 */
    [-.42,.42].forEach(function(o){[-.25,.25].forEach(function(zo){
      box(.05,.72,.05,mat(0x5a6068,.4),x+o,.36,z+zo,g)})});
    box(.46,.05,.44,mat(0x3c4658,.6),x,.47,z+.68,g);              /* 椅子 */
    box(.46,.5,.05,mat(0x3c4658,.6),x,.78,z+.9,g);
    [-.19,.19].forEach(function(o){[-.18,.18].forEach(function(zo){
      box(.04,.46,.04,mat(0x5a6068,.4),x+o,.23,z+.68+zo,g)})});
    var tag=new THREE.Mesh(new THREE.PlaneGeometry(.17,.11),__stdMat({
      map:canvasTex(96,64,function(c,W,H){
        c.fillStyle="#f8f4ea";c.fillRect(0,0,W,H);
        c.strokeStyle="#9e1f14";c.lineWidth=4;c.strokeRect(3,3,W-6,H-6);
        c.fillStyle="#2a2e34";c.font="900 38px Georgia";c.textAlign="center";c.textBaseline="middle";
        c.fillText(seatNo,W/2,H/2+2);
      }),roughness:.9}));
    tag.rotation.x=-Math.PI/2; tag.position.set(x-.34,.795,z-.2); g.add(tag);
    if(exam){var pp=box(.42,.014,.3,mat(0xf8f4ea,.95),x,.8,z+.02,g); pp.rotation.y=(seatNo%5-2)*.05;
      box(.3,.012,.22,mat(0xeef0e8,.95),x+.3,.8,z+.14,g)}          /* 卷子+草稿纸 */
    deskPos.push([x,z]); seatNo++;
    col(x,z+.15,1.0,1.15);
  }
  /* 后墙: 考场座位表 (通用格线, 不写真名) + 储物柜 */
  var chart=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.5),__stdMat({
    map:inTex("seatchart",440,300,function(c,W,H){
      c.fillStyle="#f8f4ea";c.fillRect(0,0,W,H);
      c.fillStyle="#24365a";c.font="900 34px 'Songti SC',serif";c.textAlign="center";
      c.fillText("座 位 表",W/2,42);
      c.strokeStyle="rgba(60,70,88,.7)";c.lineWidth=2;
      for(var r=0;r<6;r++)for(var q=0;q<5;q++){
        c.strokeRect(30+q*78,62+r*38,72,33);
        c.fillStyle="#5a6068";c.font="700 17px Georgia";
        c.fillText(r*5+q+1,66+q*78,84+r*38);
      }
    }),roughness:.9}));
  chart.position.set(w/2-.15,2.0,0); chart.rotation.y=-Math.PI/2; g.add(chart);   /* 贴东墙 (旧版压着门洞) */
  cabinetRow(g,-w/2+.35,0,4,Math.PI/2); col(-w/2+.35,0,.7,5);   /* 储物柜实体 (A281) */
  if(exam){
    for(var i=0;i<16;i++){
      var dp=deskPos[(i*2+1)%deskPos.length];
      var p=inPerson(npcLooks[i%npcLooks.length],dp[0],dp[1]+.68,Math.PI); sitPose(p);
      p.userData.hips.rotation.x=.42;
    }
    var t=inPerson(teacherLooks[1],.6,-3.2,.15,"监考老师"); t.userData.armL.rotation.x=-.4;
    var t2=inPerson(teacherLooks[2],4.6,4.0,Math.PI+.2,null);
    toast("考试进行中","平时安安静静的实验楼，今天灯全亮着。翻卷子的声音此起彼伏。");
  }else toast("实验楼考场","单人单桌、座位号还贴在桌角。平时没人，考试才来。");
  /* A730 考场精细: 监考桌水杯/墙面通用纸张/门口磨痕 */
  var _lc=new THREE.Mesh(new THREE.CylinderGeometry(.05,.045,.18,10),
    mat(0x2c4a72,.4));
  _lc.position.set(-.15,.92,-d/2+1.2); g.add(_lc);
  [[-4.5,-d/2+.14],[3.5,-d/2+.14]].forEach(function(pp){
    box(.42,.58,.015,mat(0xf6f2e6,.95),pp[0],2.1,pp[1],g).castShadow=false;
    box(.42,.09,.017,mat(0xa03424,.9),pp[0],2.33,pp[1]+.012,g).castShadow=false;
  });
  box(1.3,.01,1.1,mat(0xb9b2a2,.98),-w/2+1.5,.008,d/2-.7,g).castShadow=false;
  actS(-1.2,1.2,2.0,"在考场座位坐一会儿",function(){
    /* 认现在 (A560): exam 是进门那一刻冻住的——开考前进来等,
       铃响了还说「空考场」; 考完待着不走还「开始答题」,
       疲劳 +5 还能连点连加。坐下时按现在的钟重判, 疲劳
       一场考试只记一次。 */
    var examNow=typeof labExamNow==="function"&&labExamNow(mode,(typeof campaignDay==="function")?campaignDay().exam:null,timeMin);
    setPose("sit",IN.x-2.6,IN.z+1.1,Math.PI);
    toast(examNow?"开始答题":"空考场",examNow?"先易后难，草稿纸对折用。监考老师从过道走过去。":"桌角的座位号还没撕。下一场考试，又是满屋子翻卷子声。");
    if(examNow&&smallGain("examseat")){stats.fatigue=Math.min(100,stats.fatigue+5);renderStats()}
  });
  return {w:w,d:d,spawn:[-w/2+1.5,d/2-1.6]};
}
function buildDorm(room){
  var w=9.5,d=8,g=interiorG, teacher=!!room.teacher;
  /* 参观认身份 (A584): 房间表 visit 写死会把女生住校生
     在自己宿舍也当参观; 按身份与楼栋现算, 自己那栋是家 */
  var visit=(typeof dormVisitFor==="function"&&indoor.b)?
    dormVisitFor(typeof identity!=="undefined"?identity:"boy",
      indoor.b.id,teacher):!!room.visit;
  roomShell(w,d,{plate:room.n,floor:"dorm",low:0xc9cfc8,windows:false,
    winN:[{x:.6,w:2.3,y1:0,y2:2.56}],winS:[{x:2.6,w:1.7,y1:1.45,y2:2.85}]});
  /* 壁挂空调 (第三轮确证) */
  box(1.05,.34,.24,mat(0xf2f2ee,.35),-2.6,3.05,-d/2+.3,g);
  box(.95,.09,.06,mat(0xc9ced4,.5),-2.6,2.92,-d/2+.44,g);
  for(var av2=0;av2<4;av2++)box(.9,.025,.03,mat(0x9aa2ac,.6),-2.6,2.98+av2*.07,-d/2+.44,g).castShadow=false;
  box(.16,.07,.04,new THREE.MeshBasicMaterial({color:0x1d4c3a}),-2.2,3.1,-d/2+.44,g);
  /* 尽头玻璃门 + 阳台黑栏杆 (确证) */
  var gd=box(2.2,2.5,.1,__stdMat({color:0x9fc0d8,transparent:true,opacity:.45,
    roughness:.12,metalness:.25}),.6,1.25,-d/2+.16,g);
  box(2.4,.12,.16,mat(0xe8e6dc,.5),.6,2.56,-d/2+.16,g);
  box(.09,2.5,.14,mat(0xe8e6dc,.5),.6,1.25,-d/2+.18,g);
  col(.6,-d/2+.42,4.9,.34);   /* 玻璃门+粉紫窗帘实体 (A282): 以前能贴进窗帘玻璃里 */
  /* 阳台真建在北墙外 (旧版玻璃门后贴 viewTex 图+栏杆在屋里):
     阳台板/黑栏杆/侧墙 + 院落地面/行道树/对面宿舍楼实体 */
  (function(){
    var _fi2=(typeof indoor!=="undefined"&&indoor&&indoor.b)?Math.max(0,indoor.b.floors.indexOf(indoor.floor)):0;
    var _gy2=-_fi2*3.3;
    box(3.4,.16,1.7,mat(0xd8d2c2,.9),.6,-.08,-d/2-.85,g).castShadow=false;
    box(3.4,.16,1.7,mat(0xf0ece0,.95),.6,3.62,-d/2-.85,g).castShadow=false;
    [-1.05,2.25].forEach(function(sx){box(.16,3.7,1.7,mat(0xe8e0cc,.92),sx,1.85,-d/2-.85,g).castShadow=false});
    for(var i=0;i<13;i++)box(.05,1.1,.05,mat(0x22262c,.5),-.85+i*.24,.62,-d/2-1.62,g);
    box(3.1,.07,.07,mat(0x22262c,.5),.6,1.2,-d/2-1.62,g);
    box(60,.1,26,mat(0x9aa488,1),0,_gy2-.05,-d/2-14,g).castShadow=false;
    box(44,16,3,mat(0xa97a64,.95),0,_gy2+6.2,-d/2-17,g).castShadow=false;
    box(44,3.3,3,mat(0xe6dcc2,.92),0,_gy2+15.8,-d/2-17,g).castShadow=false;
    for(var _f2=0;_f2<5;_f2++)for(var _bx2=-18;_bx2<=18;_bx2+=4.5){
      box(1.7,1.8,.14,mat(0x2e3a36,.55),_bx2,_gy2+_f2*3.3+1.9,-d/2-15.4,g).castShadow=false;
      box(1.5,1.6,.1,__stdMat({color:0x54707f,roughness:.15,metalness:.25}),
        _bx2,_gy2+_f2*3.3+1.9,-d/2-15.46,g).castShadow=false;
      box(2.0,.08,.5,mat(0xf4eedd,.9),_bx2,_gy2+_f2*3.3+.92,-d/2-15.2,g).castShadow=false;
    }
    for(var _tx2=-16;_tx2<=16;_tx2+=8){
      box(.22,2.6,.22,mat(0x5a4632,.95),_tx2,_gy2+1.3,-d/2-8.5,g).castShadow=false;
      var _tc2=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7,1),
        __stdMat({color:0x3f6a38,roughness:1,flatShading:true}));
      _tc2.position.set(_tx2,_gy2+3.9,-d/2-8.5); g.add(_tc2);
    }
  })();
  /* 粉紫窗帘两大片 + 窗帘杆 (8人间照片) */
  box(4.6,.05,.05,mat(0xc9ced4,.3),.6,2.86,-d/2+.42,g);
  [-1.05,2.25].forEach(function(cx){
    var cur=new THREE.Mesh(new THREE.PlaneGeometry(1.55,2.8,18,1),__stdMat({
      map:inTex("dormcurtain",256,256,function(c,W2,H2){
        for(var x=0;x<W2;x++){
          var k=.5+.5*Math.sin(x/W2*Math.PI*14);
          c.fillStyle="rgb("+Math.round(150+k*70)+","+Math.round(74+k*46)+","+Math.round(128+k*58)+")";
          c.fillRect(x,0,1,H2);
        }
        c.fillStyle="rgba(90,40,80,.5)";
        for(var q=0;q<8;q++){c.beginPath();c.arc(18+q*32,14,7,0,7);c.fill()}
      }),roughness:1,side:THREE.DoubleSide}));
    var cp=cur.geometry.attributes.position;
    for(var vi=0;vi<cp.count;vi++)cp.setZ(vi,Math.sin(cp.getX(vi)*11)*.09);
    cur.geometry.computeVertexNormals();
    cur.position.set(cx,1.44,-d/2+.46); cur.castShadow=true; g.add(cur);
  });
  /* 亮面大瓷砖反光带 */
  var gloss=new THREE.Mesh(new THREE.PlaneGeometry(2.0,d-1.4),
    new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.16,depthWrite:false}));
  gloss.rotation.x=-Math.PI/2; gloss.position.set(.55,.025,-.4); g.add(gloss);
  /* 阳台晾衣 */
  box(2.6,.035,.035,mat(0x8d9299,.4),.6,2.25,-d/2-1.35,g);
  [[-.1,0xf2f0ea],[.45,0x2c3138],[.95,0x9ec0d8],[1.35,0xe8a8b8]].forEach(function(q){
    var cl=box(.42,.62,.035,mat(q[1],.98),q[0],1.9,-d/2-1.35,g); cl.rotation.z=.05;
  });
  /* 南墙小窗 */
  var win=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.3),
    __stdMat({color:0xbdd4e2,transparent:true,opacity:.16,
      roughness:.08,metalness:.2,side:THREE.DoubleSide}));
  win.position.set(2.6,2.15,d/2-.14); win.rotation.y=Math.PI; g.add(win);
  box(1.86,.1,.14,mat(0xe8e6dc,.5),2.6,2.85,d/2-.14,g);
  box(1.86,.1,.18,mat(0xe8e6dc,.5),2.6,1.45,d/2-.16,g);
  box(.09,1.35,.12,mat(0xe8e6dc,.5),2.6,2.15,d/2-.15,g);
  if(teacher){
    box(1.7,.5,2.3,mat(0x7a5c40,.7),-3.2,.32,-1.4,g);
    box(1.6,.22,2.2,mat(0xd8e0ea,.98),-3.2,.66,-1.4,g);
    box(.65,.15,.4,mat(0xf4f0e6,.98),-3.2,.82,-2.25,g);
    box(1.7,1.0,.14,mat(0x6d543c,.7),-3.2,.8,-2.62,g);
    officeDesk(g,2.2,-2.2,0,5); col(2.2,-2.2,1.9,1.2);
    col(-3.2,-1.4,1.8,2.4);   /* 教师床实体 (A281) */
    cabinetRow(g,w/2-.35,1.2,3,-Math.PI/2); col(w/2-.35,1.2,.7,3.8);
    box(2.0,.55,.9,mat(0x6a5a4a,.95),1.8,.35,2.9,g);
    box(2.0,.75,.24,mat(0x5f5042,.95),1.8,.85,3.3,g);
    col(1.8,2.95,2.1,1.05);   /* 教师宿舍沙发实体 (A281) */
    toast(room.n,"教师宿舍：备课桌、单人床，窗外就是食堂和操场。");
    return {w:w,d:d,spawn:[-w/2+1.5,d/2-1.6]};
  }
  /* 金属上下铺四组 + 柜子 + 长桌 */
  var seed=(room.n.charCodeAt(0)||3);
  [[-3.7,-2.2,0],[-3.7,.9,0],[3.9,-2.2,Math.PI],[3.9,.9,Math.PI]].forEach(function(q,i){
    bunk(g,q[0],q[1],q[2],seed+i*2,visit); col(q[0],q[1],1.25,2.3);
  });
  cabinetRow(g,-.95,d/2-.35,3,Math.PI); col(-.95,d/2-.35,3.8,.7);
  /* A727 衣柜东头全身镜柜: 镜面朝屋里, 镜像克隆藏在柜体
     腔里 (同服装店试衣镜一套), 站镜前换装实时照得见 */
  (function(){
    var frameM=mat(0x6d4c2e,.8),cavM=mat(0x3a414c,.95);
    box(.09,2.14,.95,frameM,1.24,1.07,3.5,g);
    box(.09,2.14,.95,frameM,2.46,1.07,3.5,g);
    box(1.31,.09,.95,frameM,1.85,2.16,3.5,g);
    box(1.31,.09,.95,frameM,1.85,.045,3.5,g);
    box(1.24,2.1,.08,cavM,1.85,1.07,3.94,g).castShadow=false;
    box(.06,2.02,.86,cavM,1.31,1.07,3.5,g).castShadow=false;
    box(.06,2.02,.86,cavM,2.39,1.07,3.5,g).castShadow=false;
    var strip=new THREE.Mesh(new THREE.BoxGeometry(1.0,.04,.06),
      new THREE.MeshBasicMaterial({color:0xfff2d8}));
    strip.position.set(1.85,2.06,3.16); g.add(strip);
    if(typeof mirrorSurface==="function"&&typeof mirrorById==="function")
      mirrorSurface(mirrorById("dorm"),g,0,-430);
    col(1.85,3.5,1.34,.98);
  })();
  /* 中间是空过道 (8人间照片: 两侧各2组上下铺, 没有长桌) */
  var suit=box(.52,.82,.3,mat(0x22262c,.5),-3.2,.45,d/2-1.15,g); suit.rotation.y=.2;  /* 门口行李箱 */
  col(-3.2,d/2-1.15,.62,.45,.86);   /* 行李箱实体, 跳得上去 (A281) */
  box(.3,.07,.06,mat(0x3c4048,.5),-3.2,.92,d/2-1.15,g);
  [[-1.4,0x2c4a72],[1.6,0xa03424]].forEach(function(q,i){                            /* 过道边鞋架 */
    for(var sh2=0;sh2<3;sh2++){box(1.0,.05,.34,mat(0x8d9299,.5),q[0]*2.2,.18+sh2*.3,2.6,g);
      for(var pr=0;pr<3;pr++)box(.11,.09,.28,mat([0xf0ece0,0x22262c,0xc96a5a][(pr+sh2)%3],.8),
        q[0]*2.2-.32+pr*.32,.26+sh2*.3,2.6,g).castShadow=false;}
    col(q[0]*2.2,2.6,1.05,.42,.78);   /* 鞋架实体, 跳得上去 (A281) */
  });
  /* 洗漱台 + 暖壶 + 拖把 */
  box(1.7,.85,.6,mat(0xdde2e4,.35),-3.6,.43,d/2-.55,g);
  col(-3.6,d/2-.55,1.8,.7);   /* 洗漱台实体 (A281) */
  box(1.4,.1,.44,mat(0xf4f6f6,.25),-3.6,.9,d/2-.55,g);
  [-4.0,-3.2].forEach(function(x){box(.06,.32,.06,mat(0xc9ced4,.25),x,1.08,d/2-.78,g);
    box(.06,.06,.26,mat(0xc9ced4,.25),x,1.22,d/2-.66,g)});
  var mirror=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.85),
    __stdMat({color:0xbdd0de,roughness:.08,metalness:.65}));
  mirror.position.set(-3.6,1.85,d/2-.15); mirror.rotation.y=Math.PI; g.add(mirror);
  [[-2.3,0xc0271c],[-1.95,0x2c6aa0],[-1.6,0x3c8a5c]].forEach(function(q){
    var th=new THREE.Mesh(new THREE.CylinderGeometry(.13,.14,.46,12),mat(q[1],.4));
    th.position.set(q[0],.23,d/2-.55); g.add(th);
    var cap=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.1,12),mat(0xf0ece0,.5));
    cap.position.set(q[0],.51,d/2-.55); g.add(cap);
  });
  col(-1.95,d/2-.55,1.05,.42);   /* 三个暖壶实体 (A282): 以前能从壶身上趟过去 */
  /* 墙上课表 + 倒计时 */
  var sch=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1.6),__stdMat({
    map:inTex("dormnote",300,384,function(c,W,H){
      c.fillStyle="#f6f1e2";c.fillRect(0,0,W,H);
      c.fillStyle="#9e1f14";c.font="900 34px 'Songti SC',serif";c.textAlign="center";
      c.fillText("作 息 表",W/2,48);
      c.fillStyle="#3a3a3e";c.font="600 23px sans-serif";c.textAlign="left";
      ["6:20  到班早读","7:10  早饭","9:20  大课间","13:05 午休25分","17:40 晚饭","22:00 回寝","22:20 熄灯"].forEach(function(t,i){
        c.fillText(t,34,102+i*38)});
      c.fillStyle="#c0271c";c.font="900 27px 'Kaiti SC','KaiTi',serif";
      c.fillText("熄灯后不许说话！",34,H-24);
    }),roughness:.9}));
  sch.position.set(-1.9,2.05,-d/2+.16); g.add(sch);
  if(visit){
    toast(room.n,"参观模式：8人间两侧各两组上下铺、粉紫窗帘、玻璃阳台门，整整齐齐，看一眼就走，不翻东西。");
  }else if(mode==="gao"&&indoorAwake(timeMin)&&(timeMin<400||timeMin>1300)){   /* A487 深夜室友睡了, 不站着聊到三点 */
    var r1=inPerson(npcLooks[2],3.1,.9,-Math.PI/2,"室友"); sitPose(r1);
    var r2=inPerson(npcLooks[5],-2.4,-2.6,.6,null);
    actS(.9,1.9,2.0,"和室友聊两句",function(){
      /* 认现在 (A560): 室友是熄灯前建进来的, 待到熄灯后还
         能「聊到熄灯」领心情, 跟深夜室友睡了 (A487) 对不上。 */
      if(!indoorAwake(timeMin)){toast("室友睡了","熄灯了，屋里只剩呼吸声。卧谈会明天再开，今晚先睡。");return}
      showEvent("卧谈会预备","「今天那道导数你做出来没？」「别提了，食堂晚饭的鸡腿倒是抢到了。」<br><br>暖壶碰着床腿叮当响，熄灯铃还没来。",
        [{label:"聊到熄灯",sub:smallSub("roommate@"+room.n,"心情 +8 · 睡眠 -3"),fn:function(){
            if(smallGain("roommate@"+room.n)){
              stats.mood=Math.min(100,stats.mood+8);
              stats.sleep=Math.max(0,stats.sleep-3);}}},
         {label:"早点睡",sub:smallSub("roommate@"+room.n,"睡眠 +9"),fn:function(){
            if(smallGain("roommate@"+room.n))stats.sleep=Math.min(100,stats.sleep+9)}}]);
    });
  }
  actS(-2.6,-2.2,2.1,visit?"看看床铺":"躺下歇一会儿",function(){
    if(visit){toast("床铺","被子叠成豆腐块，床帘拉得严严实实。参观到此为止。");return}
    /* A727 对照恶霸鲁尼宿舍床: 晚自习后上床睡觉直接过天,
       不用干等熄灯结算; 白天照旧只是躺一会儿 */
    if(mode==="gao"&&typeof timeMin!=="undefined"&&timeMin>=1260&&
       typeof dayOver!=="undefined"&&!dayOver&&
       typeof finishDay==="function"){
      showEvent("上床睡觉","熄灯铃快来了。这一天过得怎么样，明天睁眼再算。",
        [{label:"睡觉 · 过到明天",sub:"睡眠补满 · 今天就此结算",fn:function(){
            setPose("lie",IN.x-3.7,IN.z-2.2,0);
            stats.sleep=Math.min(100,stats.sleep+38);
            stats.fatigue=Math.max(0,stats.fatigue-34);
            renderStats();
            setTimeout(function(){finishDay()},650);
          }},
         {label:"先躺一会儿",sub:"还不睡，躺着歇歇",fn:function(){
            setPose("lie",IN.x-3.7,IN.z-2.2,0);
            var _g2=smallGain("bed@"+room.n);
            if(_g2){stats.sleep=Math.min(100,stats.sleep+12);
              stats.fatigue=Math.max(0,stats.fatigue-8);}
            renderStats();
            toast("躺下了","床板有点硬，可这是全校最踏实的地方。挪动摇杆起来。");
          }}]);
      return;
    }
    setPose("lie",IN.x-3.7,IN.z-2.2,0);
    var _g=smallGain("bed@"+room.n);
    if(_g){stats.sleep=Math.min(100,stats.sleep+12);
      stats.fatigue=Math.max(0,stats.fatigue-8);}
    renderStats();
    toast("躺下了","床板有点硬，可这是全校最踏实的地方。挪动摇杆起来。"+(_g?"":smallNote()));
  });
  actS(.2,1.5,1.8,"坐在床边写题",function(){
    setPose("sit",IN.x+3.2,IN.z+.9,-Math.PI/2);
    stats.fatigue=Math.min(100,stats.fatigue+3);
    var _g=smallGain("bedstudy@"+room.n);
    if(_g)stats.mood=Math.min(100,stats.mood+3);
    renderStats();
    toast("床边","卷子摊在膝盖上。熄灯前还能再做一道。"+(_g?"":smallNote()));
  });
  if(!visit&&!teacher&&indoor.b&&(indoor.b.id==="boy1"||indoor.b.id==="boy2")&&indoorAwake(timeMin)&&!isClassTime()){ /* A482 上课/深夜小猴子不在上铺 */
    /* 小猴子 (2026-12-21 用户确认: 朋友的外号)。只用外号的虚构化室友,
       不用真名、不复制真人脸、不编具体真事; 上铺探头, 床边挂着零食袋。 */
    var mk=inPerson({h:1.70,kind:"tee",jacket:0x2c2c30,print:0xf2c94c,pants:0x3a4048,pack:false,hairStyle:"buzz",face:1},
      3.35,-2.2,-Math.PI/2,"小猴子");
    mk.position.y=1.16;                       /* 坐在上铺 */
    var mu=mk.userData; mu.hips.position.y=.52;
    mu.legL.rotation.x=-.5; mu.legR.rotation.x=-1.15;   /* 一条腿晃着 */
    mu.armR.rotation.x=-.9;
    box(.26,.34,.07,mat(0xe87e1e,.7),3.05,1.72,-1.45,g);        /* 床栏上的零食袋 */
    box(.20,.26,.06,mat(0xc0271c,.7),3.05,1.66,-2.95,g);
    actS(2.2,-2.2,2.2,"小猴子在上铺 · 喊他一声",function(){
      /* 认现在 (A560): 上课/熄灯后他不在上铺 (A482), 待在
         屋里跨过铃声还能喊他接零食, 现场对不上。 */
      if(!indoorAwake(timeMin)){toast("上铺没动静","熄灯了，小猴子睡得正香。零食袋还在床栏上，明天再喊他。");return}
      if(isClassTime()){toast("上铺空着","上课了，小猴子在教室里。床栏上的零食袋晃了晃，人不在。");return}
      var ls=["「来了来了——别喊，宿管刚过去。给你留了一包，床栏上自己拿。」",
        "「今天岳主任查连廊厕所，我从三楼就看见他了，跑得比铃还快。」",
        "「熄灯以后别睡啊，卧谈会你先开个头。昨天说到哪儿了？」",
        "「食堂鸡腿我抢到两个。别问怎么抢的，问就是天赋。」",
        "「你说咱考完去哪儿？先去大门口拍张照吧，三年没拍过。」"];
      showEvent("小猴子",ls[Math.floor(Math.random()*ls.length)]+
        "<br><br><span style='color:#93a0ba'>上铺那个位置永远是他的，床栏上永远挂着零食。</span>",
        [{label:"接过零食",sub:smallSub("monkey","心情 +6 · 饥饿 -6"),fn:function(){
            if(smallGain("monkey")){
              stats.mood=Math.min(100,stats.mood+6);
              stats.hunger=Math.max(0,stats.hunger-6);}
            renderStats();
            toast("小猴子","「吃吧，保安亭那小山上没我这包——我藏得好。」")}},
         {label:"约熄灯后卧谈会",sub:smallSub("monkey","心情 +4"),fn:function(){
            if(smallGain("monkey"))stats.mood=Math.min(100,stats.mood+4);
            renderStats()}},
         {label:"让他先睡",sub:"",fn:function(){}}]);
    });
  }
  /* 衣柜换装 (A580): 只认自己宿舍——男生进女生宿舍是参观,
     女生回自己宿舍能换, 走读生没宿舍衣柜 (回家换) */
  if(!teacher&&typeof wardrobeOk==="function"&&indoor.b&&
     wardrobeOk(identity,indoor.b.id))
    actS(1.85,d/2-1.85,2.0,"衣柜镜 · 站镜子前换装",function(){
      if(typeof openFit==="function")openFit("dorm","outfit","dorm");
    });
  /* A730 宿舍精细杂物 (全宿舍铺): 床边水杯/卷子/拖鞋/衣物/
     墙面通用纸张/柜顶行李, 位置按房间种子固定 */
  if(!teacher){
    var _dc=[0x2c4a72,0xa03424,0x3c6b4c,0xc96a8a,0xe8a13a];
    [[-3.7,-2.2],[-3.7,.9],[3.9,-2.2],[3.9,.9]].forEach(function(q,qi){
      var sd2=seed+qi*3;
      var cup=new THREE.Mesh(new THREE.CylinderGeometry(.05,.045,.18,10),
        mat(_dc[sd2%5],.4));
      cup.position.set(q[0]+(q[0]<0?.78:-.78),.72,q[1]-.7); g.add(cup);
      box(.3,.025,.22,mat(0xf2eee2,.95),q[0],.68,q[1]+.55,g).rotation.y=.2;
      box(.11,.05,.28,mat(_dc[(sd2+1)%5],.9),
        q[0]+(q[0]<0?.85:-.85),.03,q[1]+.35,g);
      box(.11,.05,.28,mat(_dc[(sd2+1)%5],.9),
        q[0]+(q[0]<0?.85:-.85),.03,q[1]+.68,g);
      box(.42,.16,.3,mat(_dc[(sd2+2)%5],.98),q[0],1.98,q[1]-.6,g);
    });
    [[-2.9,-d/2+.14],[2.9,-d/2+.14]].forEach(function(pp,pi){
      box(.42,.58,.015,mat(0xf6f2e6,.95),pp[0],2.1,pp[1],g).castShadow=false;
      box(.42,.09,.017,mat(0xa03424,.9),pp[0],2.33,pp[1]+.012,g).castShadow=false;
      for(var ln=0;ln<4;ln++)
        box(.32,.025,.017,mat(0x9aa2ac,.9),pp[0],2.13-ln*.11,pp[1]+.012,g)
          .castShadow=false;
    });
    box(.62,.4,.42,mat(0x5a3c6e,.8),-.95,2.32,d/2-.35,g);
    box(.52,.34,.38,mat(0x2c4a72,.8),.15,2.29,d/2-.35,g);
    /* 宿舍存档本 (对照恶霸鲁尼宿舍存档本): 柜子边真存档点 */
    box(.24,.05,.34,mat(0x5a3c28,.7),1.85,.62,d/2-1.02,g);
    if(!visit)actS(1.85,d/2-1.85,1.9,"存档本 · 记一笔",function(){
      toast("存档本","这一天记下来了。存档码和槽位都在里面，换手机也能找回。");
      if(typeof openSave==="function")openSave();
    });
  }
  actS(.6,-d/2+1.2,1.9,"去阳台透透气",function(){
    var _g=smallGain("balcony@"+room.n);
    if(_g)stats.mood=Math.min(100,stats.mood+4);
    toast("阳台","黑栏杆外是整排宿舍楼的灯，晾的便服在晚风里晃。"+(_g?"":smallNote()));
    renderStats();
  });
  return {w:w,d:d,spawn:[-w/2+1.5,d/2-1.7]};
}
function buildCorridor(room){
  var doors=room.doors||[], w=Math.max(18,doors.length*5.6), d=6.5,g=interiorG;
  /* 北墙门窗真开洞, 门后建真教室/办公室一角 (旧版门是贴在墙上的实心盒+
     发光黄窗, 窗是贴图——和教室门口穿模同一类假) */
  var _pos=doors.map(function(dr,i){
    return doors.length===1?0:-w/2+3.2+i*((w-6.4)/Math.max(1,doors.length-1))});
  var _winN=[];
  doors.forEach(function(dr,i){
    var cx=_pos[i], isC=dr.type==="class"||dr.type==="empty";
    if(isC){_winN.push({x:cx-1.7,w:1.2,y1:0,y2:2.42,door:true});
      _winN.push({x:cx+1.7,w:1.2,y1:0,y2:2.42,door:true});
      _winN.push({x:cx,w:1.72,y1:1.16,y2:2.84});}
    else _winN.push({x:cx,w:1.2,y1:0,y2:2.42,door:true});
  });
  roomShell(w,d,{plate:room.n,floor:"tile",low:0xb9a888,winN:_winN});
  /* 门后房间带: 地面/后墙/隔墙/课桌黑板或工位柜子, 隔门窗看得见 */
  box(w,.14,4.6,mat(0xd8d2c2,.9),0,-.07,-d/2-2.3,g).castShadow=false;
  box(w,3.7,.24,mat(0xf1ebdc,.96),0,1.85,-d/2-4.6,g).castShadow=false;
  box(w,.16,4.8,mat(0xf0ece0,.95),0,3.78,-d/2-2.3,g).castShadow=false;
  doors.forEach(function(dr,i){
    var cx=_pos[i], isC=dr.type==="class"||dr.type==="empty";
    var x1=i===0?-w/2:(cx+_pos[i-1])/2;
    box(.18,3.7,4.6,mat(0xf1ebdc,.96),x1,1.85,-d/2-2.3,g).castShadow=false;
    if(i===doors.length-1)box(.18,3.7,4.6,mat(0xf1ebdc,.96),w/2,1.85,-d/2-2.3,g).castShadow=false;
    if(isC){
      box(.08,1.35,3.4,mat(0x274d3d,.6),cx+2.55,1.95,-d/2-2.3,g).castShadow=false;
      box(.05,1.1,1.7,mat(0xdfe8e2,.35),cx+2.5,1.95,-d/2-2.3,g).castShadow=false;
      for(var _dx=cx-1.9;_dx<cx+1.9;_dx+=1.14)for(var _dz=-d/2-1.5;_dz>-d/2-4.1;_dz-=1.2){
        box(.46,.05,.66,mat(0xdec294,.55),_dx,.74,_dz,g).castShadow=false;
        box(.4,.6,.56,mat(0xb4ac9c,.6),_dx,.4,_dz,g).castShadow=false;
        box(.42,.05,.42,mat(0x5a6068,.5),_dx-.52,.46,_dz,g).castShadow=false;
        box(.05,.52,.42,mat(0x5a6068,.5),_dx-.73,.74,_dz,g).castShadow=false;
      }
      box(3.6,1.9,.1,mat(0xbdd4e2,.2),cx,1.95,-d/2-4.45,g).castShadow=false;
    }else{
      for(var _od=0;_od<2;_od++){
        box(1.5,.06,.75,mat(0xdec294,.55),cx-1+_od*2,.74,-d/2-2.2,g).castShadow=false;
        box(1.34,.62,.62,mat(0xb4ac9c,.6),cx-1+_od*2,.39,-d/2-2.2,g).castShadow=false;
        box(.56,.36,.04,mat(0x22262c,.4),cx-1.2+_od*2,1.02,-d/2-2.4,g).castShadow=false;
      }
      box(3.8,1.9,.42,mat(0x8a94a0,.5),cx,.95,-d/2-4.25,g).castShadow=false;
    }
  });
  /* 一排门 + 红底金字门牌, 点门直接进。教室前后两扇 (东前门/西后门), 窗在两扇门之间 */
  doors.forEach(function(dr,i){
    var cx=doors.length===1?0:-w/2+3.2+i*((w-6.4)/Math.max(1,doors.length-1));
    var isClass=dr.type==="class"||dr.type==="empty";
    var list=isClass?[[cx-1.7,"back","后门"],[cx+1.7,"front","前门"]]:[[cx,null,null]];
    if(isClass){   /* 前后门之间的走廊窗: 真洞口+玻璃, 看见真课桌 */
      var cwin=new THREE.Mesh(new THREE.PlaneGeometry(1.72,1.68),
        __stdMat({color:0xbdd4e2,transparent:true,opacity:.16,
          roughness:.08,metalness:.2,side:THREE.DoubleSide}));
      cwin.position.set(cx,2.0,-d/2); g.add(cwin);
      box(1.9,.1,.3,mat(0x2e3a36,.5),cx,2.88,-d/2,g).castShadow=false;
      [-.9,.9].forEach(function(o){box(.09,1.76,.3,mat(0x2e3a36,.5),cx+o,2.0,-d/2,g).castShadow=false});
      box(.07,1.68,.07,mat(0x2e3a36,.5),cx,2.0,-d/2,g).castShadow=false;
      box(2.0,.07,.4,mat(0xe8e0cc,.8),cx,1.1,-d/2+.05,g);
    }
    list.forEach(function(q){
      var x=q[0];
      var _dlm=mat(dr.type==="empty"?0x4a4038:0x3d2c22,.6);
      box(1.18,1.34,.08,_dlm,x,.67,-d/2,g);
      box(1.18,.28,.08,_dlm,x,2.28,-d/2,g);
      box(.16,.8,.08,_dlm,x-.51,1.74,-d/2,g);
      box(.16,.8,.08,_dlm,x+.51,1.74,-d/2,g);
      box(.86,.8,.03,__stdMat({color:0xaecad8,transparent:true,opacity:.25,
        roughness:.1,metalness:.2,side:THREE.DoubleSide}),x,1.74,-d/2,g).castShadow=false;
      box(.05,.8,.06,mat(0x2a2018,.6),x,1.74,-d/2,g).castShadow=false;
      box(1.42,.13,.34,mat(0x4a3426,.8),x,2.48,-d/2,g);
      [-.66,.66].forEach(function(o){box(.13,2.5,.34,mat(0x4a3426,.8),x+o,1.25,-d/2,g)});
      if(q[1]!=="back"){
        var pm=plateMesh(dr.n); pm.position.set(x,2.84,-d/2+.15); g.add(pm);   /* 贴墙 */
        box(1.78,.5,.05,mat(0x4a3426,.7),x,2.84,-d/2+.11,g).castShadow=false;
      }
      var knob=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),
        __stdMat({color:0xc9ced4,roughness:.25,metalness:.8}));
      knob.position.set(x+.46,1.05,-d/2+.14); g.add(knob);
      (function(target,which,nm){
        act(x,-d/2+1.3,1.6,"推门进 "+target.n+(nm?" · "+nm:""),function(){
          window.__enterDoor=which;
          enterRoom(indoor.b,indoor.floor,target)});
      })(dr,q[1],q[2]);
    });
  });
  /* 栏板一侧: 白柱 + 米黄栏板 + 金字, 望出去是院落 */
  for(var i=0;i<=Math.round(w/3.4);i++)
    box(.34,3.7,.34,mat(0xf4efe0,.85),-w/2+i*3.4,1.85,d/2-.5,g);
  box(w,.95,.18,mat(0xe3d5b8,.9),0,.48,d/2-.5,g);
  box(w,.12,.3,mat(0xf6f0de,.85),0,1.0,d/2-.5,g);
  /* 栏板实体 (A282): 以前整排只有模型, 人能贴进栏板里半个身子;
     出口门在南墙西头 (-w/2+1.5), 栏板分两段登记、门前留 1.6 米
     缺口照常出门, 栏板顶 h1.06 跳得上去站着看院子 */
  var _rdx=-w/2+1.5;
  col((-w/2+_rdx-.8)/2,d/2-.5,(_rdx-.8)-(-w/2),.34,1.06);
  col((_rdx+.8+w/2)/2,d/2-.5,w/2-(_rdx+.8),.34,1.06);
  var gold=new THREE.Mesh(new THREE.PlaneGeometry(w*.82,.7),__stdMat({transparent:true,
    map:inTex("railgold",1400,110,function(c,W,H){
      c.clearRect(0,0,W,H);
      var gr=c.createLinearGradient(0,10,0,H-10);
      gr.addColorStop(0,"#ffe9a8");gr.addColorStop(.55,"#dfb44a");gr.addColorStop(1,"#b8861c");
      c.fillStyle=gr;c.font="900 72px 'Kaiti SC','KaiTi','Songti SC',serif";
      c.textAlign="center";c.textBaseline="middle";
      c.fillText("求 真        立 德        进 取        笃 行",W/2,H/2+2);
    }),roughness:.45,metalness:.3}));
  gold.position.set(0,.5,d/2-.38); gold.rotation.y=Math.PI; g.add(gold);
  /* 饮水机 / 垃圾桶 / 宣传栏 */
  box(.4,1.0,.4,mat(0xe8eaec,.4),w/2-1.0,.5,-d/2+.7,g);
  var bt=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.46,12),
    __stdMat({color:0x7ab0d8,transparent:true,opacity:.72,roughness:.15}));
  bt.position.set(w/2-1.0,1.26,-d/2+.7); g.add(bt);
  box(.55,.85,.45,mat(0x1e7a4c,.7),-w/2+1.0,.43,-d/2+.7,g);
  col(w/2-1.0,-d/2+.7,.5,.5); col(-w/2+1.0,-d/2+.7,.65,.55);   /* 饮水机/垃圾桶实体 (A281) */
  if(indoorAwake(timeMin)&&mode==="gao"&&!isClassTime()){ /* A482 回寝时段走廊没人 */
    for(var q=0;q<4;q++){
      var p=inPerson(npcLooks[(q*3+1)%npcLooks.length],-w/4+q*3.2,(q%2)?.8:-.6,q*1.4);
    }
    toast(room.n,"课间走廊：接水的、趴栏杆看院子的、追着问作业的。");
  }
  return {w:w,d:d,spawn:[-w/2+1.5,1.2]};
}

function buildCanteen(room){
  /* 用户确认: 食堂三层, 一二层学生食堂, 三层教师食堂; 打饭窗口十几个;
     没有饭卡, 食堂扫脸支付 (2026-12-24 用户纠正)。
     大厅按室外 46x28m 体量留出后厨/楼梯间后取 34x16.5m; 学生层 14 个窗口,
     教师层窗口数未确证, 中性取 8 个。菜单牌只标窗口号, 不编菜名价格。 */
  var w=34,d=16.5,g=interiorG,teacher=room.n.indexOf("教师")>=0;
  var _cwins=[]; for(var _cwx=-12.8;_cwx<=13;_cwx+=3.2)_cwins.push({x:_cwx,w:2.9,y1:.8,y2:3.9});
  roomShell(w,d,{plate:room.n,floor:"canteen",low:0xb8c4c0,h:4.4,big:1,windows:false,winS:_cwins});
  /* 餐厅确证: 棕色亮面地砖 + 木条长吊顶 + 长条灯 + 灰方柱 + 整面窗 */
  var brown=new THREE.Mesh(new THREE.PlaneGeometry(w,d),__stdMat({
    map:inTex("canteenfloor",256,256,function(c,W,H){
      c.fillStyle="#7a5a42";c.fillRect(0,0,W,H);
      for(var y=0;y<4;y++)for(var x=0;x<4;x++){
        c.fillStyle=(x+y)%2?"#81634a":"#73553e";c.fillRect(x*64,y*64,64,64);
        c.fillStyle="rgba(255,230,200,.34)";
        c.beginPath();c.moveTo(x*64+8,y*64+56);c.lineTo(x*64+36,y*64+8);c.lineTo(x*64+50,y*64+8);c.lineTo(x*64+22,y*64+56);c.fill();
      }
      c.strokeStyle="rgba(70,50,34,.9)";c.lineWidth=2.6;
      for(var q=0;q<=4;q++){c.beginPath();c.moveTo(q*64,0);c.lineTo(q*64,H);c.stroke();
        c.beginPath();c.moveTo(0,q*64);c.lineTo(W,q*64);c.stroke()}
    },8,5),roughness:.16,metalness:.06}));
  brown.rotation.x=-Math.PI/2; brown.position.y=.02; brown.receiveShadow=true; g.add(brown);
  for(var sx=-w/2+.5;sx<w/2;sx+=.62)                                  /* 木条长吊顶 */
    box(.3,.09,d-.6,mat((Math.round(sx*10)%2)?0x9a744e:0x8a6844,.7),sx,4.55,0,g).castShadow=false;
  for(var lz=-4;lz<=4;lz+=2.7){                                       /* 长条灯 */
    var strip=box(w-4,.07,.22,__stdMat({color:0xffffff,
      emissive:0xfff2dc,emissiveIntensity:2.0}),0,4.42,lz,g); strip.castShadow=false;
  }
  [-12.75,-4.25,4.25,12.75].forEach(function(x){[-2.2,3.4].forEach(function(z){
    box(.72,4.5,.72,mat(0x8d9299,.8),x,2.25,z,g);                     /* 灰色方柱 */
    box(.84,.5,.84,mat(0x6d7278,.8),x,.25,z,g); col(x,z,.9,.9);
  })});
  for(var wx=-12.8;wx<=13;wx+=3.2){                                    /* 南墙整面窗: 真洞口+玻璃, 窗外院落对面楼 */
    var fw=new THREE.Mesh(new THREE.PlaneGeometry(2.9,3.1),
      __stdMat({color:0xbdd4e2,transparent:true,opacity:.15,
        roughness:.08,metalness:.2,side:THREE.DoubleSide}));
    fw.position.set(wx,2.35,d/2-.15); fw.rotation.y=Math.PI; g.add(fw);
    box(.12,3.3,.16,mat(0x26282e,.45),wx-1.5,2.35,d/2-.16,g);
    box(3.0,.12,.16,mat(0x26282e,.45),wx,3.95,d/2-.16,g);
    box(3.0,.1,.14,mat(0x26282e,.45),wx,2.35,d/2-.16,g);
  }
  /* 一排打饭窗口: 不锈钢台面 + 玻璃档口 + 窗口号牌 + 菜盆 (菜名价格未确证, 不编) */
  var steel=__stdMat({color:0xc4c9ce,roughness:.22,metalness:.75});
  var nWin=teacher?8:14, winSpan=teacher?18:30, winStep=winSpan/(nWin-1);
  box(winSpan+2.4,1.05,1.1,steel,0,.53,-d/2+1.5,g);
  box(winSpan+2.4,.09,1.35,steel,0,1.1,-d/2+1.5,g);                 /* 不锈钢台面 */
  box(winSpan+2.4,.07,.5,steel,0,.98,-d/2+2.42,g);                   /* 台前不锈钢滑轨 */
  var glass=new THREE.Mesh(new THREE.PlaneGeometry(winSpan+2.4,1.15),
    __stdMat({transparent:true,opacity:.92,roughness:.12,metalness:.15,side:THREE.DoubleSide,
      map:inTex("canteenglass",512,128,function(c,W,H){
        var gr=c.createLinearGradient(0,0,0,H);
        gr.addColorStop(0,"rgba(190,214,228,.62)");gr.addColorStop(.55,"rgba(150,180,198,.5)");
        gr.addColorStop(1,"rgba(215,230,238,.78)"); c.fillStyle=gr; c.fillRect(0,0,W,H);
        for(var i=0;i<90;i++){ /* 蒸汽凝珠与水痕 */
          var x=(i*67)%W,y=(i*41)%H;
          c.fillStyle="rgba(245,250,252,.75)"; c.beginPath(); c.arc(x,y,2+(i%4),0,7); c.fill();
          if(i%3===0){c.fillStyle="rgba(240,248,250,.55)"; c.fillRect(x-1,y,2.4,18+(i%5)*7)}
        }
        c.fillStyle="rgba(255,255,255,.35)"; c.beginPath();
        c.moveTo(40,H);c.lineTo(190,0);c.lineTo(250,0);c.lineTo(110,H);c.fill(); /* 反光 */
      },6,1)}));
  glass.position.set(0,1.85,-d/2+1.15); g.add(glass);                /* 玻璃档口 (挂着蒸汽, 不再透得像没有) */
  box(winSpan+2.5,.09,.12,steel,0,2.45,-d/2+1.15,g);                /* 档口上框 */
  box(winSpan+2.5,.09,.12,steel,0,1.26,-d/2+1.15,g);                /* 出餐口下框 */
  box(winSpan+2.4,.62,.24,mat(0x9e1f14,.7),0,2.78,-d/2+1.15,g);
  var hallSign=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.58),__stdMat({
    map:canvasTex(720,92,function(c,W,H){
      c.fillStyle="#9e1f14";c.fillRect(0,0,W,H);
      c.fillStyle="#f6e3b0";c.font="900 56px 'Songti SC',serif";c.textAlign="center";c.textBaseline="middle";
      c.fillText(teacher?"教 师 食 堂":"学 生 食 堂",W/2,H/2+2);
    }),roughness:.7}));
  hallSign.position.set(0,3.55,-d/2+.15); g.add(hallSign);   /* 贴北墙 (旧版离墙半米悬着) */
  for(var wi=0;wi<nWin;wi++)(function(i){
    var x=-winSpan/2+i*winStep;
    box(.09,1.5,.09,steel,x-winStep/2,1.85,-d/2+1.15,g);             /* 档口竖框 */
    if(i===nWin-1)box(.09,1.5,.09,steel,x+winStep/2,1.85,-d/2+1.15,g);
    box(1.15,.06,.34,steel,x,1.16,-d/2+1.62,g);                      /* 出餐口台板 */
    var sign=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.5),__stdMat({
      map:canvasTex(300,100,function(c,W,H){
        c.fillStyle="#f6e3b0";c.fillRect(0,0,W,H);
        c.strokeStyle="#9e1f14";c.lineWidth=5;c.strokeRect(4,4,W-8,H-8);
        c.fillStyle="#8e2418";c.font="900 46px 'Songti SC',serif";c.textAlign="center";c.textBaseline="middle";
        c.fillText((i+1)+" 号窗口",W/2,H/2+2);
      }),roughness:.7}));
    sign.position.set(x,2.78,-d/2+1.3); g.add(sign);
    /* 玻璃后的菜盆 + 保温台 */
    for(var q=0;q<3;q++){
      box(.58,.13,.46,steel,x-.62+q*.62,1.2,-d/2+1.5,g);
      box(.52,.09,.4,mat([0x8a4a26,0xc96a2e,0x5a7a3c,0xd8a83a,0xa03a2c][(i+q)%5],.55),x-.62+q*.62,1.3,-d/2+1.5,g);
    }
    /* 扫脸支付设备 (2026-12-24 用户纠正: 没有饭卡, 食堂扫脸支付;
       设备样子/具体位置未确证, 中性小屏带过, 不编品牌) */
    var facePay=box(.3,.34,.12,mat(0x2a2e34,.4),x+winStep/2-.28,1.32,-d/2+1.95,g);
    facePay.rotation.x=-.35;
    box(.24,.12,.03,__stdMat({color:0x9fd8c8,emissive:0x2a6a58,emissiveIntensity:.8}),
      x+winStep/2-.28,1.42,-d/2+2.0,g).rotation.x=-.35;
    if(i%2===0&&((timeMin>=400&&timeMin<465)||(timeMin>=690&&timeMin<755)||(timeMin>=1030&&timeMin<1095))){ /* 窗口工作人员只在备餐+饭点 (A487 深夜窗口后没人站着) */
      var a=inPerson({kind:"tee",jacket:0xf2f0ea,print:0xc9ced4,pants:0x3a4048,pack:false,pony:true},
        x,-d/2+.6,0,i===6?"食堂阿姨":null);
      a.userData.armR.rotation.x=-.9;
      var cap=new THREE.Mesh(new THREE.SphereGeometry(.19,12,8,0,Math.PI*2,0,Math.PI*.55),mat(0xf6f6f2,.8));
      cap.position.y=1.98; a.add(cap);
      box(.5,.62,.05,mat(0xe8e2d2,.95),0,1.18,.17,a);          /* 围裙 */
    }
  })(wi);
  col(0,-d/2+1.3,winSpan+2.4,1.7);
  /* 排队区: 窗口前地面排队线 (照片式黄色地贴线, 中性) */
  for(var qx=0;qx<nWin;qx++){
    var lx=-winSpan/2+qx*winStep;
    var line=box(.07,.012,2.6,mat(0xd8b83a,.8),lx-winStep/2+.1,.045,-d/2+3.9,g); line.castShadow=false;
  }
  /* 不锈钢长桌 + 圆凳 + 蓝边碗 */
  var seed=0;
  (teacher?[-8.4,-2.8,2.8,8.4]:[-12.6,-8.4,-4.2,0,4.2,8.4,12.6]).forEach(function(x){
    (teacher?[-.6,2.6,5.6]:[-1.2,1.8,4.8]).forEach(function(z){
      box(3.2,.08,1.05,steel,x,.76,z,g);
      [-1.4,1.4].forEach(function(o){box(.09,.74,.9,steel,x+o,.37,z,g)});
      for(var i=0;i<4;i++)[-.82,.82].forEach(function(zo){
        var st=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.07,14),mat(0x2b5f9e,.55));
        st.position.set(x-1.2+i*.8,.5,z+zo); g.add(st);
        var leg=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.48,8),steel);
        leg.position.set(x-1.2+i*.8,.25,z+zo); g.add(leg);
      });
      if(seed%2===0)for(var b=0;b<3;b++){                       /* 不锈钢碗+筷子 (用户确认: 没有餐盘, 没有粉色座位牌) */
        var bowl=new THREE.Mesh(new THREE.CylinderGeometry(.13,.08,.09,14),steel);
        bowl.position.set(x-.9+b*.85,.85,z+(b%2?.22:-.22)); g.add(bowl);
        var soup=new THREE.Mesh(new THREE.CylinderGeometry(.115,.115,.02,14),
          mat([0xc9a06a,0x8a6a44,0xd8c49a][b%3],.35));
        soup.position.set(x-.9+b*.85,.89,z+(b%2?.22:-.22)); g.add(soup);
        var plate2=new THREE.Mesh(new THREE.CylinderGeometry(.16,.11,.035,16),steel);
        plate2.position.set(x-.55+b*.85,.82,z+(b%2?.3:-.3)); g.add(plate2);
        [-.015,.015].forEach(function(o){var ck=box(.012,.012,.26,mat(0x5a4230,.7),
          x-.72+b*.85+o,.83,z+(b%2?.22:-.22),g); ck.rotation.y=.3; ck.castShadow=false});
      }
      col(x,z,3.3,1.15); seed++;
    });
  });
  /* 墙上标语 + 洗手池 + 回收台 */
  var sl=new THREE.Mesh(new THREE.PlaneGeometry(7.5,.8),__stdMat({transparent:true,
    map:inTex("canteenslogan",1100,118,function(c,W,H){
      c.clearRect(0,0,W,H);c.fillStyle="#9e1f14";
      c.font="900 76px 'Kaiti SC','KaiTi','Songti SC',serif";c.textAlign="center";c.textBaseline="middle";
      c.fillRect(80,H/2-7,W-160,14);   /* 食堂标语未确证, 只做红牌形 */
    }),roughness:.8}));
  sl.position.set(w/2-.15,3.4,0); sl.rotation.y=-Math.PI/2; g.add(sl);   /* 贴东墙, 不再压南窗 */
  box(3.4,.9,.7,steel,-w/2+2.2,.45,d/2-.7,g);
  for(var t=0;t<4;t++){box(.06,.36,.06,steel,-w/2+1.0+t*.85,1.08,d/2-.92,g);
    box(.06,.06,.3,steel,-w/2+1.0+t*.85,1.24,d/2-.78,g)}
  box(2.6,1.0,.9,steel,w/2-1.8,.5,d/2-.75,g);
  col(-w/2+2.2,d/2-.7,3.5,.8); col(w/2-1.8,d/2-.75,2.7,1.0);   /* 洗手池/回收台实体 (A281) */
  /* A730 食堂精细: 回收台边剩饭桶/洗手池水痕/地面磨痕 */
  var _bin=new THREE.Mesh(new THREE.CylinderGeometry(.34,.28,.72,14),
    mat(0x4a5560,.6));
  _bin.position.set(w/2-3.7,.36,d/2-.75); g.add(_bin);
  box(2.6,.012,.5,mat(0x8a949c,.98),-w/2+2.2,.012,d/2-1.45,g).castShadow=false;
  [-6,0,6].forEach(function(x){
    box(1.4,.01,1.1,mat(0xb9b2a2,.98),x,.008,-d/2+1.8,g).castShadow=false;
  });
  var rec=plateMesh("餐具回收",false); rec.position.set(w/2-1.8,.66,d/2-1.22); rec.rotation.y=Math.PI; g.add(rec);   /* 贴回收台正面 */
  /* 饭点人潮: 学生吃饭只在一二层学生食堂排队; 三层教师食堂是老师 */
  /* 饭点跟真实作息 (早饭7:10/午饭12:00/晚饭17:40 前后排队窗):
     漫游跟随现实时间同理, 非饭点窗口不开、没人坐着吃饭 (A480) */
  var meal=mealWindowAt(timeMin);   /* 与加餐面板同一把尺 (A560) */
  if(teacher){
    var tn=meal?9:(indoorAwake(timeMin)?1:0);   /* 非饭点值班老师, 深夜教师食堂也空 (A480/A487) */
    for(var i=0;i<tn;i++){
      var tx=[-8.4,-2.8,2.8,8.4][i%4]+(i%2?.8:-.8), tz=[-.6,2.6,5.6][i%3]+(i%2?.82:-.82);
      var tp2=inPerson(teacherLooks[i%4],tx,tz,i%2?Math.PI:0,i===0?"值班老师":null); sitPose(tp2);
      tp2.userData.hips.rotation.x=.24;
    }
  }else{
    if(meal)for(var qi=0;qi<7;qi++)for(var qj=0;qj<3;qj++){       /* 窗口前排队 */
      if(qj===2&&qi%2)continue;
      inPerson(npcLooks[(qi*3+qj)%npcLooks.length],
        -winSpan/2+(qi*2+1)*winStep+(qj%2?.14:-.1),-d/2+3.1+qj*.85,Math.PI+(qj%2?.16:-.12));
    }
    var n=meal?18:0;   /* 非饭点学生食堂空荡荡, 没人坐着吃饭 (A480) */
    for(var i=0;i<n;i++){
      var x=[-12.6,-8.4,-4.2,0,4.2,8.4,12.6][i%7]+(i%2?.8:-.8), z=[-1.2,1.8,4.8][i%3]+(i%2?.82:-.82);
      var p=inPerson(npcLooks[(i*3)%npcLooks.length],x,z,i%2?Math.PI:0); sitPose(p);
      p.userData.hips.rotation.x=.3;
    }
  }
  actS(-2.6,-d/2+3.1,2.6,"窗口点餐",function(){
    /* 认现在不认进门那一刻 (A560): 房间是进门时建的, meal 闭包
       冻在那一刻——11:50 进来等到 12:00 窗口还说没开, 饭点进来
       待到窗口关了照样能打饭, 跟「食堂没有夜宵」对不上。点餐
       时按现在的钟重判, 与加餐面板 mealWindowAt 同一把尺。
       三层是教师食堂, 学生窗口在一二层, 这儿不给学生打饭。 */
    if(teacher){toast("教师食堂","三层是老师吃饭的地方。学生窗口在一二层，下楼排队去。");return}
    if(!mealWindowAt(timeMin)){toast("窗口没开","非饭点窗口关着，食堂没有夜宵。早饭 7:10、午饭 12:00、晚饭 17:40 再来。");return}
    /* 食堂按早午晚三顿算 (A212): 三顿照常吃, 同一顿连点不再刷 */
    var mk="meal"+(timeMin<600?"b":timeMin<1020?"l":"d");
    function eat(hunger,mood,sleep,title,tx){
      if(smallGain(mk)){
        stats.hunger=Math.max(0,stats.hunger-hunger);
        if(mood)stats.mood=Math.min(100,stats.mood+mood);
        if(sleep)stats.sleep=Math.min(100,stats.sleep+sleep);
        toast(title,tx);
      }else toast("这一顿吃过了","阿姨认得你了：「刚吃完又来？下一顿再来，鸡腿给你留着。」");
      renderStats();
    }
    showEvent("食堂窗口","阿姨的勺子在菜盆上方悬着：「同学，吃啥？米饭够不够？」<br><br>轮到你往窗口前一站，扫脸支付。蒸汽扑在玻璃上，后面排队的人已经在探头了。",
      [{label:"米饭套餐，一荤一素",sub:smallSub(mk,"饥饿 -52 · 心情 +9","这一顿已经吃过了 · 下一顿再来"),fn:function(){
          eat(52,9,0,"打到饭了","阿姨手没抖！今天这顿，值了。");}},
       {label:"面食窗口，大碗",sub:smallSub(mk,"饥饿 -46 · 心情 +7","这一顿已经吃过了 · 下一顿再来"),fn:function(){
          eat(46,7,0,"热汤面","汤头滚烫。吃完一头汗。");}},
       {label:"粥和包子，清淡点",sub:smallSub(mk,"饥饿 -34 · 睡眠 +3","这一顿已经吃过了 · 下一顿再来"),fn:function(){
          eat(34,0,3,"粥和包子","胃里暖暖的，下午第一节应该不困——应该。");}}]);
  });
  act(0,2.6,2.0,"坐下吃饭",function(){
    setPose("sit",IN.x+.8,IN.z+2.42,Math.PI);
    toast("不锈钢长桌","桌面映着日光灯。对面同学把不吃的青椒全挑了出来。");
  });
  toast(room.n,teacher?"三层教师食堂。学生在一二层吃饭，这层安静得多。":meal?"饭点！十几个窗口前排起长队，蒸汽和饭香一起往外冒。":"非饭点空荡荡的，只有回收台边摞着碗筷。");
  return {w:w,d:d,spawn:[-w/2+1.5,d/2-1.7]};
}
/* 校园没有超市 (用户 2026-12-21 确认): 第五轮搜索的超市是他校, 整间删除 */
function buildHall(room){
  var kind=room.type,g=interiorG;
  if(kind==="gym"){
    /* 用户确认: 体育馆里面是篮球场。室外 44x32m 蓝顶大空间 (风雨操场 H=15.55m),
       场内按标准篮球场 28x15m 划线 (FIBA: 中圈 r1.8 / 三分 6.75 / 限制区 5.8x4.9),
       木地板 + 移动篮架 + 记分牌。看台有无未确证: 不做看台, 只放简易边线长凳与记录台。 */
    var w=36,d=22;
    var _gwins=[]; for(var _gwx=-15;_gwx<=15;_gwx+=5)_gwins.push({x:_gwx,w:3.6,y1:5.1,y2:7.7});
    roomShell(w,d,{plate:room.n,floor:"gym",low:0x7a8a94,h:9,big:1,windows:false,
      winS:_gwins,winN:_gwins.map(function(o){return {x:o.x,w:o.w,y1:o.y1,y2:o.y2}})});
    var court=new THREE.Mesh(new THREE.PlaneGeometry(31,18),__stdMat({
      transparent:true,roughness:.35,map:inTex("gymcourt2",1240,720,function(c,W,H){
        c.clearRect(0,0,W,H);
        var S=40, cx=W/2, cy=H/2;                 /* 40px = 1m, 场 28x15 居中 */
        function X(m){return cx+m*S} function Y(m){return cy+m*S}
        c.fillStyle="rgba(47,95,158,.85)";        /* 限制区填色 (中性蓝, 无校名图案) */
        c.fillRect(X(-14),Y(-2.45),5.8*S,4.9*S); c.fillRect(X(14-5.8),Y(-2.45),5.8*S,4.9*S);
        c.strokeStyle="rgba(255,255,255,.97)"; c.lineWidth=5;
        c.strokeRect(X(-14),Y(-7.5),28*S,15*S);   /* 边线/端线 */
        c.beginPath();c.moveTo(cx,Y(-7.5));c.lineTo(cx,Y(7.5));c.stroke();
        c.beginPath();c.arc(cx,cy,1.8*S,0,7);c.stroke();
        [-1,1].forEach(function(sd){
          var bx=sd*14, rimX=sd*(14-1.575);
          c.strokeRect(X(Math.min(bx,bx-sd*5.8)),Y(-2.45),5.8*S,4.9*S);
          c.beginPath();c.arc(X(bx-sd*5.8),cy,1.8*S,0,7);c.stroke();      /* 罚球圈 */
          c.beginPath();                                                    /* 三分线 */
          c.moveTo(X(bx),Y(-6.6)); c.lineTo(X(bx-sd*2.99),Y(-6.6));
          c.arc(X(rimX),cy,6.75*S, sd<0?-1.36:Math.PI+1.36, sd<0?1.36:Math.PI-1.36, sd>0);
          c.lineTo(X(bx),Y(6.6)); c.stroke();
          c.beginPath();c.arc(X(rimX),cy,1.25*S, sd<0?-1.57:Math.PI-1.57, sd<0?1.57:Math.PI+1.57, sd>0);c.stroke();
        });
      })}));
    court.rotation.x=-Math.PI/2; court.position.y=.03; g.add(court);
    [-1,1].forEach(function(sd){                                /* 移动式篮架: 篮筐高3.05 */
      var rimX=sd*(14-1.575), boardX=sd*(14-1.2), baseX=sd*(14+1.1);
      box(2.4,.55,1.5,mat(0x2c4a72,.6),baseX,.28,0,g);          /* 配重底座 */
      box(2.4,.5,1.56,mat(0x24405e,.8),baseX,.8,0,g);           /* 防撞垫 */
      var arm=box(3.4,.18,.18,mat(0x2c4a72,.5),(baseX+boardX)/2,3.72,0,g);
      arm.rotation.z=sd*.10;
      box(.22,3.2,.22,mat(0x2c4a72,.5),baseX-sd*.6,2.1,0,g);
      [-.55,.55].forEach(function(zo){
        var strut=box(2.6,.09,.09,mat(0x3a5a82,.5),(baseX+boardX)/2+.2*sd,2.9,zo*.6,g);
        strut.rotation.z=sd*.34; strut.rotation.y=-zo*.18;
      });
      var board=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.05),__stdMat({
        map:inTex("backboard",360,210,function(c,W,H){
          c.fillStyle="rgba(232,240,244,.92)";c.fillRect(0,0,W,H);
          c.strokeStyle="#2a2e34";c.lineWidth=8;c.strokeRect(5,5,W-10,H-10);
          c.strokeStyle="#d86a2a";c.lineWidth=7;c.strokeRect(W/2-59,H-95,118,90);
        }),roughness:.25,side:THREE.DoubleSide}));
      board.position.set(boardX,3.45,0); board.rotation.y=Math.PI/2; g.add(board);
      box(.07,1.12,1.87,mat(0x2a2e34,.5),boardX+sd*.05,3.45,0,g);
      var rim=new THREE.Mesh(new THREE.TorusGeometry(.225,.02,6,20),mat(0xd86a2a,.45));
      rim.rotation.x=Math.PI/2; rim.position.set(rimX,3.05,0); g.add(rim);
      var netGeo=new THREE.CylinderGeometry(.225,.14,.4,10,3,true);
      netGeo.translate(0,-.2,0);   /* 原点落筐口, 进球绕筐摆 (A40) */
      var net=new THREE.Mesh(netGeo,
        new THREE.MeshBasicMaterial({color:0xf0f0ea,wireframe:true,transparent:true,opacity:.8}));
      net.position.set(rimX,3.04,0); g.add(net);
      if(sd>0)window.__gymNetEast=net;   /* 投篮投东筐, 网跟着甩 */
      col(baseX,0,2.6,1.7);
      col(boardX,0,.18,1.87,3.98,2.9);   /* 篮板实体 (A285): 下沿 2.9 米带底高, 地面不挡、跳起/飞行挡 */
    });
    /* 高窗 (南北长墙) + 屋顶钢梁与灯: 蓝顶大空间 */
    [-1,1].forEach(function(sd){
      for(var i=0;i<7;i++){
        var wx=-15+i*5;
        var win=new THREE.Mesh(new THREE.PlaneGeometry(3.6,2.6),
          __stdMat({color:0xbdd4e2,transparent:true,opacity:.18,
            roughness:.08,metalness:.2,side:THREE.DoubleSide}));
        win.position.set(wx,6.4,sd*(d/2-.15)); if(sd>0)win.rotation.y=Math.PI; g.add(win);
        box(3.8,.14,.16,mat(0x3a3e44,.5),wx,7.78,sd*(d/2-.15),g);
        box(3.8,.14,.16,mat(0x3a3e44,.5),wx,5.02,sd*(d/2-.15),g);
        [-1.2,0,1.2].forEach(function(o){box(.09,2.6,.12,mat(0x3a3e44,.5),wx+o,6.4,sd*(d/2-.15),g)});
      }
      box(w-1,1.1,.18,mat(0x2f5f9e,.85),0,.55,sd*(d/2-.22),g);  /* 墙面防撞垫 */
    });
    for(var tx=-15;tx<=15;tx+=5){                               /* 钢屋架 + 吊灯 */
      box(.18,.3,d-1,mat(0x4a5058,.5),tx,8.7,0,g);
      box(.12,.16,d-1,mat(0x5a6068,.5),tx,7.95,0,g);
      for(var tz=-9;tz<=9;tz+=3){
        var diag=box(.07,.95,.07,mat(0x5a6068,.5),tx,8.32,tz,g); diag.rotation.x=.6;
      }
      [-5,0,5].forEach(function(lz){
        box(.06,.7,.06,mat(0x3a3e44,.5),tx,7.6,lz,g);
        var lamp=new THREE.Mesh(new THREE.CylinderGeometry(.42,.55,.3,14),
          __stdMat({color:0xd8dde2,roughness:.4,metalness:.4}));
        lamp.position.set(tx,7.15,lz); g.add(lamp);
        var bulb=box(.7,.06,.7,__stdMat({color:0xffffff,
          emissive:0xfff2dc,emissiveIntensity:1.8}),tx,6.98,lz,g); bulb.castShadow=false;
      });
    }
    /* 记分牌 (东山墙, 通用显示, 不编班级比分) */
    var score=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.7),new THREE.MeshBasicMaterial({
      map:inTex("score2",512,256,function(c,W,H){
        c.fillStyle="#14181e";c.fillRect(0,0,W,H);
        c.strokeStyle="#3a4048";c.lineWidth=6;c.strokeRect(4,4,W-8,H-8);
        c.fillStyle="#ff3a22";c.font="900 92px Georgia";c.textAlign="center";
        c.shadowColor="#ff3a22";c.shadowBlur=12;
        c.fillText("0 0 : 0 0",W/2,122);
        c.shadowBlur=0;c.fillStyle="#f2c94c";c.font="700 34px sans-serif";
        c.fillText("主 队          客 队",W/2,196);
        c.fillStyle="#7ae0a8";c.font="700 30px Georgia";c.fillText("10:00",W/2,238);
      })}));
    box(.14,1.86,3.56,mat(0x22262c,.55),w/2-.16,5.6,0,g);          /* 记分牌箱体贴山墙 */
    score.position.set(w/2-.24,5.6,0); score.rotation.y=-Math.PI/2; g.add(score);
    /* 边线简易长凳 + 记录台 (看台未确证, 不编造) */
    [-9,-3,3,9].forEach(function(x){
      box(4.4,.09,.42,mat(0x8a6a4a,.6),x,.46,d/2-1.3,g);
      [-1.9,1.9].forEach(function(o){box(.09,.44,.38,mat(0x4a5058,.5),x+o,.22,d/2-1.3,g)});
      col(x,d/2-1.3,4.5,.6);
    });
    box(3.2,.76,.8,mat(0x6a4a34,.6),0,.38,-d/2+1.4,g);          /* 记录台 */
    box(3.3,.06,.9,mat(0x2f5f9e,.7),0,.79,-d/2+1.4,g);
    col(0,-d/2+1.4,3.3,1.0);
    /* 球车 */
    box(1.5,.9,.9,new THREE.MeshBasicMaterial({color:0x8d9299,wireframe:true}),-14.5,.62,8.6,g);
    [[-15.15,8.25],[-13.85,8.25],[-15.15,8.95],[-13.85,8.95]].forEach(function(q){
      var wh=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.05,10),mat(0x2c3138,.6));
      wh.rotation.x=Math.PI/2; wh.position.set(q[0],.09,q[1]); g.add(wh);
      box(.05,.14,.05,mat(0x5a6068,.5),q[0],.2,q[1],g).castShadow=false;   /* 车腿连轮子 */
    });
    for(var b=0;b<7;b++){
      var ball=new THREE.Mesh(new THREE.SphereGeometry(.12,14,10),mat(0xc96a2e,.65));
      ball.position.set(-15.1+(b%4)*.4,.78+Math.floor(b/4)*.26,8.6+(b%2)*.3-.15); g.add(ball);
    }
    col(-14.5,8.6,1.6,1.0);   /* 球车实体 (A281) */
    if(indoorAwake(timeMin))for(var q=0;q<6;q++)inPerson(npcLooks[(q*3+3)%npcLooks.length],-6+q*2.4,(q%2?3.2:-2.4),q*1.2); /* A482 凌晨体育馆没人 */
    actS(8.6,0,3.0,"投一个篮",function(){
      shootBall(IN.x+8.6,IN.z,IN.x+12.425,3.05,IN.z,null,{net:window.__gymNetEast})});
    act(0,8.4,2.4,"在场边长凳坐一会儿",function(){
      setPose("sit",IN.x,IN.z+9.7,Math.PI);
      toast("体育馆","木地板反着光，球砸在地上的回声特别大。")});
    toast("室内篮球场","蓝顶下面的大空间，标准篮球场、移动篮架、记分牌，还有一车篮球。");
    return {w:w,d:d,spawn:[-w/2+1.5,d/2-1.7]};
  }
  if(kind==="art"){
    var w2=37,d2=25;   /* 同学反馈里面太小: 按蓝顶大体量放大, 十二排阶梯座席 */
    roomShell(w2,d2,{plate:room.n,floor:"gym",low:0x6a4a52,h:9.5,big:1,windows:false,wall:0xe8ded2});
    /* 舞台 + 红幕布 + 灯光架 */
    box(21,1.05,7,mat(0x8a6a4a,.55),0,.53,-d2/2+3.8,g);
    box(21,.12,7.2,mat(0xa8845c,.45),0,1.1,-d2/2+3.8,g);
    col(0,-d2/2+3.8,21,7.2,1.16);   /* 舞台面能踩, 走到边上会落下去, 不悬空 */
    var curtainM=__stdMat({map:inTex("curtain",256,256,function(c,W,H){
      for(var x=0;x<W;x+=32){
        var gr=c.createLinearGradient(x,0,x+32,0);
        gr.addColorStop(0,"#5e1220");gr.addColorStop(.5,"#9e1f30");gr.addColorStop(1,"#4e0e1a");
        c.fillStyle=gr;c.fillRect(x,0,32,H);
      }
      c.fillStyle="rgba(242,201,76,.9)";c.fillRect(0,H-14,W,6);
    },6,2),roughness:1,side:THREE.DoubleSide});
    var back=new THREE.Mesh(new THREE.PlaneGeometry(22,7.6),curtainM);
    back.position.set(0,5.0,-d2/2+.55); g.add(back);
    [-1,1].forEach(function(sd){
      var side=new THREE.Mesh(new THREE.PlaneGeometry(4.4,7.6),curtainM);
      side.position.set(sd*10.4,5.0,-d2/2+2.6); side.rotation.y=-sd*.5; g.add(side);
      box(.6,8.6,.6,mat(0x3a2c22,.8),sd*11.4,4.3,-d2/2+3.0,g);
      col(sd*11.4,-d2/2+3.0,.7,.7);   /* 幕布侧柱实体 (A281) */
    });
    box(23.4,1.0,.3,mat(0x7a1626,1),0,8.7,-d2/2+2.8,g);
    box(22.4,.12,.12,mat(0x2c3138,.5),0,8.86,-d2/2+.55,g);        /* 幕布轨道 */
    [-9,0,9].forEach(function(_hx){box(.05,1.0,.05,mat(0x2c3138,.5),_hx,9.35,-d2/2+.55,g)});   /* 轨道吊杆到顶 */
    var ban=new THREE.Mesh(new THREE.PlaneGeometry(9.5,1.05),__stdMat({
      map:inTex("stagebanner",1100,122,function(c,W,H){
        c.fillStyle="#a81c12";c.fillRect(0,0,W,H);
        c.fillStyle="#ffe2a0";c.font="900 72px 'Songti SC',serif";c.textAlign="center";c.textBaseline="middle";
        c.fillText("新 郑 二 中",W/2,H/2+2);
      }),roughness:.8}));
    ban.position.set(0,7.4,-d2/2+.72); g.add(ban);
    box(9.7,.06,.06,mat(0x3a3e44,.5),0,7.96,-d2/2+.72,g);          /* 横幅横杆 */
    [-4.2,0,4.2].forEach(function(_x){                              /* 吊绳到顶棚 */
      box(.03,1.95,.03,mat(0x2c3138,.7),_x,8.92,-d2/2+.72,g).castShadow=false;});   /* 绳上端进顶棚 */
    /* 钢琴 + 谱架 + 音箱 */
    var piano=new THREE.Group(); piano.position.set(-4.6,1.16,-d2/2+3.0); piano.rotation.y=.5; g.add(piano);
    box(2.5,.32,1.45,mat(0x14161a,.22),0,.68,0,piano);
    var lid=box(2.5,.07,1.4,mat(0x1c1f24,.2),0,1.25,-.35,piano); lid.rotation.x=-.52;
    box(1.35,.09,.36,mat(0xf6f2e6,.4),.3,.68,.82,piano);
    [[-1.1,-.6],[1.1,-.6],[1.1,.6]].forEach(function(q){box(.12,.68,.12,mat(0x14161a,.3),q[0],.34,q[1],piano)});
    /* 钢琴实体 (A281/A289): 舞台上挡人, 跳得上琴盖。琴身转了
       .5 弧度, 以前一只 2.9×2.2 正盒子盖不住斜琴身, 南北
       两角各露一截能贴进琴身, 盒子另外两角是空气。改沿琴
       轴线排三只盒子 (中心往琴键侧偏 .15 盖住键盘)。 */
    for(var _pi=-1;_pi<=1;_pi++){
      col(-4.6+_pi*.85*Math.cos(.5)+.15*Math.sin(.5),
          -d2/2+3.0-_pi*.85*Math.sin(.5)+.15*Math.cos(.5),1.3,1.6,2.0);
    }
    [-12.6,12.6].forEach(function(x){   /* 音箱落地 (旧版底离地 0.3m 悬着) */
      col(x,-d2/2+3.4,1.1,.9);   /* 落地音箱实体 (A281) */
      box(1.0,1.7,.8,mat(0x1c2026,.7),x,.85,-d2/2+3.4,g);
      [1.25,.55].forEach(function(y){
        var cone=new THREE.Mesh(new THREE.CylinderGeometry(.3,.36,.08,18),mat(0x333a44,.6));
        cone.rotation.x=Math.PI/2; cone.position.set(x,y,-d2/2+3.84); g.add(cone);
      });
    });
    box(24,.14,.14,mat(0x2c3138,.5),0,8.4,-2,g);                 /* 灯光架 */
    [-11,11].forEach(function(_hx){box(.05,1.15,.05,mat(0x2c3138,.5),_hx,8.95,-2,g)});   /* 吊杆到顶棚 */
    for(var i=0;i<8;i++){   /* 舞台灯夹在灯光架上, 不是悬在半空 */
      box(.06,.34,.06,mat(0x2c3138,.5),-7.5+i*2.15,8.22,-2,g).castShadow=false;
      var lt=box(.34,.42,.42,mat(0x1c2026,.5),-7.5+i*2.15,7.92,-2,g); lt.rotation.x=.6;
      var bulb=new THREE.Mesh(new THREE.CircleGeometry(.15,14),
        new THREE.MeshBasicMaterial({color:[0xffe2a0,0x9ec0ff,0xffb0c0,0xb0ffd0][i%4]}));
      bulb.position.set(-7.5+i*2.15,7.78,-2.22); bulb.rotation.x=-.6; g.add(bulb);
    }
    /* 米色吸音墙板 + 吊顶筒灯 (报告厅照) */
    [-1,1].forEach(function(sd){
      for(var ap=0;ap<12;ap++){
        box(.12,6.4,1.7,mat(ap%2?0xdccbb2:0xd2bfa2,.95),sd*(w2/2-.22),4.2,-9.5+ap*1.85,g).castShadow=false;
        box(.16,6.4,.09,mat(0x8a6a4a,.8),sd*(w2/2-.22),4.2,-8.6+ap*1.85,g).castShadow=false;
      }
    });
    for(var dl=0;dl<24;dl++){
      var can=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.2,10),mat(0x3a3e45,.5));
      can.position.set(-13+(dl%8)*3.7,9.72,-4+Math.floor(dl/8)*5.5); g.add(can);   /* 筒灯贴顶棚, 不悬空 */
      var gl=new THREE.Mesh(new THREE.CircleGeometry(.11,10),
        new THREE.MeshBasicMaterial({color:0xffe8bc}));
      gl.rotation.x=Math.PI/2; gl.position.set(-13+(dl%8)*3.7,9.6,-4+Math.floor(dl/8)*5.5); g.add(gl);
    }
    /* 红色阶梯座席 (2026-12-22 按用户照片重做: 旧版 1.43m 一座的红方块,
       跟现实差太远。真实报告厅座: 座宽0.54/座距0.58密排, 绒面曲面靠背+
       头枕, 共享扶手, 铸铁中脚落地, 靠背壳+座号牌, 四个座区+三条过道。
       阶梯台/座椅/舞台全部登记可踩表面, 过道一级一级走上去不穿模。) */
    var seatFabric=__stdMat({roughness:.97,map:inTex("seatfabric",256,256,function(c,W,H){
      c.fillStyle="#8e2432";c.fillRect(0,0,W,H);
      for(var x=0;x<W;x+=4){c.fillStyle=(x/4)%2?"rgba(255,180,170,.07)":"rgba(40,4,10,.13)";c.fillRect(x,0,2,H)}
      for(var i=0;i<2600;i++){c.fillStyle=i%2?"rgba(255,200,190,.06)":"rgba(30,2,8,.10)";
        c.fillRect((i*67)%W,(i*131)%H,2,2)}
    },2,2)});
    var shellM=mat(0x5e1a22,.72), ironM=mat(0x2c2c30,.45), woodEndM=mat(0x6d4a30,.55);
    var carpetM=__stdMat({roughness:1,map:inTex("hallcarpet",256,256,function(c,W,H){
      c.fillStyle="#4a3438";c.fillRect(0,0,W,H);
      for(var i=0;i<3200;i++){c.fillStyle=["rgba(140,90,90,.16)","rgba(20,10,12,.2)","rgba(190,150,130,.08)"][i%3];
        c.fillRect((i*73)%W,(i*149)%H,2.4,2.4)}
    },10,1)});
    var ROWS=12, blocks=[[-14.6,-7.9],[-6.7,-.95],[.95,6.7],[7.9,14.6]], seatList=[];
    var SB=geoBatch(g);
    for(var tr=0;tr<ROWS;tr++){
      var th=.2+tr*.19, tz=-2.6+tr*1.22;
      var tier=box(32.4,th,1.3,carpetM,0,th/2,tz,g); tier.castShadow=false;
      col(0,tz,32.4,1.3,th);                                        /* 阶梯台面可踩 (含两侧过道台阶) */
      SB.box(mat(0xc9a86a,.5),32.4,.028,.07,0,th+.004,tz-.615);     /* 台口防滑铜条 */
      [-7.3,0,7.3].forEach(function(ax){                            /* 过道台阶灯 */
        SB.box(__stdMat({color:0xffe2a0,emissive:0xffc978,emissiveIntensity:1.6}),
          .3,.035,.05,ax,th+.01,tz-.58);
      });
      blocks.forEach(function(bl){
        var bw=bl[1]-bl[0], cnt=Math.floor(bw/.58), x0=bl[0]+(bw-cnt*.58)/2+.29;
        for(var q=0;q<cnt;q++)seatList.push({x:x0+q*.58,z:tz,th:th});
        [bl[0]+.03,bl[1]-.03].forEach(function(ex){                 /* 座区端头木饰面板 */
          SB.box(woodEndM,.07,.7,.66,ex,th+.35,tz+.06);
          SB.box(mat(0x8a6238,.5),.09,.06,.7,ex,th+.72,tz+.06);
        });
      });
    }
    SB.flush();
    (function(){
      var N=seatList.length;
      if(window.__seatParts&&window.__seatParts.length){
        /* Blender 座椅 GLB: 每个部件一份 InstancedMesh, 480 座同变换 */
        var M4=new THREE.Matrix4();
        window.__seatParts.forEach(function(part){
          var material=/Cushion|Back|Headrest/.test(part.name)?seatFabric:part.mat;
          var im=new THREE.InstancedMesh(part.geo,material,N);
          seatList.forEach(function(s,i){
            M4.makeTranslation(s.x,s.th,s.z); im.setMatrixAt(i,M4);
          });
          im.instanceMatrix.needsUpdate=true;
          im.castShadow=!LOWGPU; im.receiveShadow=true; g.add(im);
        });
        seatList.forEach(function(s){col(s.x,s.z+.02,.54,.52,s.th+.53)});
        return;
      }
      function inst(geo,material,place,count){
        var im=new THREE.InstancedMesh(geo,material,count||N);
        var M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),
            V=new THREE.Vector3(),SC=new THREE.Vector3(),idx=0;
        seatList.forEach(function(s,i){place(s,function(x,y,z,sx,sy,sz,rx){
          E.set(rx||0,0,0);Q.setFromEuler(E);V.set(x,y,z);SC.set(sx,sy,sz);
          M.compose(V,Q,SC);im.setMatrixAt(idx++,M);
        },i)});
        im.count=idx;im.instanceMatrix.needsUpdate=true;
        im.castShadow=!LOWGPU;im.receiveShadow=true;g.add(im);return im;
      }
      var sph=new THREE.SphereGeometry(1,16,12);
      var cush=inst(sph,seatFabric,function(s,put){put(s.x,s.th+.455,s.z-.03,.262,.078,.238,-.07)});
      var back=inst(sph,seatFabric,function(s,put){put(s.x,s.th+.83,s.z+.265,.262,.345,.095,.15)});
      inst(sph,seatFabric,function(s,put){put(s.x,s.th+1.09,s.z+.325,.175,.135,.062,.15)});   /* 头枕 */
      inst(sph,shellM,function(s,put){put(s.x,s.th+.85,s.z+.345,.27,.36,.045,.15)});          /* 靠背壳 */
      inst(new THREE.BoxGeometry(1,1,1),mat(0xe8dcc2,.5),
        function(s,put){put(s.x,s.th+1.04,s.z+.405,.1,.055,.012,.15)});                      /* 座号牌 */
      inst(new THREE.CylinderGeometry(1,1,1,10),ironM,
        function(s,put){put(s.x,s.th+.22,s.z+.17,.038,.44,.038)});                           /* 铸铁中脚 */
      inst(new THREE.BoxGeometry(1,1,1),ironM,
        function(s,put){put(s.x,s.th+.025,s.z+.1,.3,.05,.46)});                              /* 脚掌 */
      /* 共享扶手: 每座左右各一根, 相邻座共用同一位置自动重合 */
      inst(sph,woodEndM,function(s,put){
        put(s.x-.29,s.th+.665,s.z+.03,.04,.032,.215);put(s.x+.29,s.th+.665,s.z+.03,.04,.032,.215)},N*2);
      inst(new THREE.BoxGeometry(1,1,1),ironM,function(s,put){
        put(s.x-.29,s.th+.52,s.z+.16,.045,.24,.06);put(s.x+.29,s.th+.52,s.z+.16,.045,.24,.06)},N*2);
      /* 绒面深浅逐座微差, 不是一排复制粘贴的塑料红 */
      var colr=new THREE.Color();
      [cush,back].forEach(function(im){
        seatList.forEach(function(s,i){
          var v=.88+((i*37)%13)/13*.2; colr.setRGB(v,v*.97,v*.98); im.setColorAt(i,colr);
        });
        if(im.instanceColor)im.instanceColor.needsUpdate=true;
      });
      seatList.forEach(function(s){col(s.x,s.z+.02,.54,.52,s.th+.53)});  /* 座面可踩, 不穿椅子 */
    })();
    /* 舞台两侧台阶: 不用互动也能走上舞台 */
    [-8.6,8.6].forEach(function(sx){
      box(1.5,.39,.62,mat(0x8a6a4a,.6),sx,.195,-4.95,g); col(sx,-4.95,1.5,.62,.39);
      box(1.5,.78,.62,mat(0x96754e,.6),sx,.39,-5.55,g);  col(sx,-5.55,1.5,.62,.78);
    });
    actS(0,-d2/2+6.4,2.6,"站上舞台",function(){
      player.position.set(IN.x,1.16,IN.z-d2/2+3.2); player.rotation.y=0; pose=null;
      var _g=smallGain("stage");
      if(_g)stats.mood=Math.min(100,stats.mood+6);
      toast("舞台中央","红幕布在身后，台下全是空座位。成人仪式那天，这里站满了人。"+(_g?"":smallNote()));
      renderStats();
    });
    act(-3.2,2.2,2.6,"坐在观众席",function(){
      setPose("sit",IN.x-3.245,IN.z+3.5,Math.PI);
      player.position.y=1.21;   /* 第六排阶梯台面+座面, 不埋进椅子里 */
      toast("观众席","绒面椅子有点旧了。闭上眼还能听见合唱排练。")});
    toast("艺术馆","红幕布、钢琴、一排排座位——晚会和成人仪式都在这儿。过道台阶一级一级往上走，舞台两边也能上去。");
    /* 前侧门进: 地面层沿过道上阶梯。落点离西墙 3.3m、镜头朝舞台偏东,
       旧版落点贴墙+镜头挤墙角, 西墙占三分之一画面 (2026-12-22 实机自查) */
    return {w:w2,d:d2,entry:[-14.2,-4.8,0],entryYaw:.32};   /* 镜头从东南看舞台, 西墙不占画面 */
  }
  if(kind==="guard"){
    var w3=8.5,d3=6;
    roomShell(w3,d3,{plate:room.n,floor:"tile",low:0xb9c0c4});
    box(3.4,.09,1.0,mat(0x6d7a84,.5),.6,.8,-1.2,g);              /* 值班台 */
    box(3.2,.76,.9,mat(0x55636e,.7),.6,.38,-1.2,g);
    /* 监控墙 */
    for(var r=0;r<2;r++)for(var q=0;q<3;q++){
      box(1.35,.85,.07,mat(0x14181e,.4),-1.6+q*1.55,1.7+r*1.0,-d3/2+.22,g);
      var cam=new THREE.Mesh(new THREE.PlaneGeometry(1.24,.74),new THREE.MeshBasicMaterial({
        map:inTex("cctv"+((r*3+q)%3),256,154,function(c,W,H){
          c.fillStyle="#5a6e7a";c.fillRect(0,0,W,H);
          c.fillStyle="#7d94a4";c.fillRect(0,0,W,H*.4);
          c.fillStyle="#96523c";c.fillRect(18,H*.32,96,H*.5);c.fillRect(150,H*.26,88,H*.56);
          c.fillStyle="#2e3d55";c.beginPath();c.moveTo(10,H*.32);c.lineTo(66,H*.16);c.lineTo(122,H*.32);c.fill();
          c.fillStyle="#4a5560";c.fillRect(0,H*.82,W,H*.18);
          c.fillStyle="#e8f0f4";c.font="700 17px monospace";
          c.fillText("CAM "+(r*3+q+1)+"  "+fmt(timeMin),10,22);
          c.fillStyle="#ff3a22";c.beginPath();c.arc(W-20,18,6,0,7);c.fill();
        })}));
      cam.position.set(-1.6+q*1.55,1.7+r*1.0,-d3/2+.27); g.add(cam);
    }
    /* 零食暂存架 + 登记本 + 伸缩门遥控 */
    var shelf=new THREE.Group(); shelf.position.set(w3/2-.5,0,.4); shelf.rotation.y=-Math.PI/2; g.add(shelf);
    for(var lv=0;lv<4;lv++){
      box(3.2,.07,.55,mat(0x8d9299,.4),0,.3+lv*.55,0,shelf);
      for(var b=0;b<9;b++){
        if((b+lv)%7===0)continue;
        box(.26,.34,.14,mat([0xc0271c,0xe87e1e,0xf2c94c,0x2e7a4c,0x2b5f9e,0xc96a8a][(b+lv)%6],.6),
          -1.35+b*.34,.52+lv*.55,0,shelf).castShadow=false;
      }
    }
    [-1.6,1.6].forEach(function(x){box(.08,2.1,.55,mat(0x7d8288,.4),x,1.05,0,shelf)});
    var tag=plateMesh("零食暂存",false); tag.position.set(w3/2-.15,2.45,.4); tag.rotation.y=-Math.PI/2; g.add(tag);   /* 贴东墙 */
    box(.6,.05,.44,mat(0xf0ead8,.9),.2,.88,-1.15,g);
    box(.3,.08,.2,mat(0x22262c,.5),1.3,.9,-1.2,g);
    col(.6,-1.2,3.5,1.1); col(w3/2-.5,.4,.75,3.3);   /* 值班台/零食暂存架实体 (A281) */
    var guard=inPerson({kind:"jacket",jacket:0x24365a,inner:0x9ec0d8,pants:0x1d2636,pack:false},
      .6,-.25,Math.PI,"保安大叔");
    sitPose(guard);
    box(.23,.09,.25,mat(0x1d2636,.7),0,1.75,0,guard);              /* 大檐帽 */
    box(.2,.03,.13,mat(0x141a26,.6),0,1.71,.16,guard);
    actS(.6,.8,2.2,"和保安大叔聊两句",function(){
      showEvent("保安亭","「又来啦？零食都在架子上，放学自己认领——写了名字的别拿错。」<br><br>监控墙上六个画面，校门、广场、操场都在眼皮底下。",
        [{label:"看看零食架",sub:smallSub("guard","心情 +4"),fn:function(){
            if(smallGain("guard"))stats.mood=Math.min(100,stats.mood+4);
            toast("零食暂存架","辣条、薯片、干脆面按班分好。亭子外头那座小山，只是冰山一角。");}},
         {label:"问今天查得严不严",sub:"打听消息",fn:function(){
            toast("大叔压低声音","「看运气。有人兜里揣三包都没事，有人一根棒棒糖就被摸出来。」");}}]);
    });
    toast("保安亭","监控墙、登记本，和一整架暂存零食。");
    return {w:w3,d:d3,spawn:[-w3/2+1.5,d3/2-1.6]};
  }
  /* 行政楼大厅 */
  var w4=19,d4=12.5;
  roomShell(w4,d4,{plate:room.n,floor:"canteen",low:0xc9bda6,h:5.6,big:1,wall:0xf2ecdf});
  var mural=new THREE.Mesh(new THREE.PlaneGeometry(10.5,3.1),__stdMat({
    map:inTex("adminmural",1200,356,function(c,W,H){
      var gr=c.createLinearGradient(0,0,0,H);
      gr.addColorStop(0,"#dfe8f0");gr.addColorStop(.6,"#f2e4c8");gr.addColorStop(1,"#d8c4a0");
      c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.fillStyle="rgba(110,130,150,.55)";
      [[80,190,300,90],[340,160,380,120],[760,180,360,100]].forEach(function(m){
        c.beginPath();c.moveTo(m[0],m[1]+m[3]);c.lineTo(m[0]+m[2]/2,m[1]-m[3]*.6);
        c.lineTo(m[0]+m[2],m[1]+m[3]);c.fill()});
      c.fillStyle="#96523c";c.fillRect(180,238,220,64);c.fillRect(800,238,220,64);
      c.fillStyle="#dcd4c2";c.fillRect(500,150,200,152);
      c.fillStyle="#2e3d55";c.fillRect(488,136,224,18);
      c.fillStyle="#4a6a8c";
      for(var r=0;r<6;r++)for(var q=0;q<7;q++)c.fillRect(516+q*26,168+r*22,17,14);
      c.fillStyle="#2f6fb4";c.beginPath();c.moveTo(150,238);c.lineTo(290,196);c.lineTo(430,238);c.fill();
      c.beginPath();c.moveTo(770,238);c.lineTo(910,196);c.lineTo(1050,238);c.fill();
      c.fillStyle="#9e1f14";c.font="900 58px 'Kaiti SC','KaiTi','Songti SC',serif";c.textAlign="center";
      c.fillText("立 德 树 人",W/2,74);
      c.strokeStyle="#8a6a4a";c.lineWidth=10;c.strokeRect(5,5,W-10,H-10);
    }),roughness:.85}));
  mural.position.set(0,2.9,-d4/2+.18); g.add(mural);
  /* 接待台 + 校史展柜 + 沙发 + 楼层指示 */
  box(4.6,1.12,1.1,mat(0x5a4030,.55),0,.56,-2.6,g);
  box(4.9,.1,1.3,mat(0x2c2c30,.3),0,1.17,-2.6,g);
  var recP=plateMesh("接 待",false); recP.position.set(0,.72,-2.0); g.add(recP);
  col(0,-2.6,4.8,1.3);
  [-1,1].forEach(function(sd){
    for(var i=0;i<3;i++){
      var x=sd*(w4/2-.55),z=-3.6+i*3.4;
      box(.7,2.3,2.6,mat(0x6d543c,.6),x,1.15,z,g);
      col(x,z,.85,2.7);   /* 校史展柜实体 (A281) */
      var gl=new THREE.Mesh(new THREE.PlaneGeometry(2.3,1.7),
        __stdMat({color:0xcfe2ee,transparent:true,opacity:.3,roughness:.08,metalness:.3}));
      gl.position.set(x-sd*.38,1.35,z); gl.rotation.y=-sd*Math.PI/2; g.add(gl);
      for(var t=0;t<4;t++){                                       /* 奖杯 */
        var cup=new THREE.Mesh(new THREE.CylinderGeometry(.15,.07,.3,12),
          __stdMat({color:0xf2c94c,roughness:.2,metalness:.9}));
        cup.position.set(x,1.15+(t%2)*.72,z-.85+t*.55); g.add(cup);
        box(.16,.2,.16,mat(0x3a2c22,.6),x,.92+(t%2)*.72,z-.85+t*.55,g);
      }
    }
    box(3.4,.6,1.1,mat(0x5a2c2c,.95),sd*5.2,.38,3.6,g);           /* 沙发 */
    box(3.4,.85,.26,mat(0x4e2626,.95),sd*5.2,.95,4.05,g);
    box(1.8,.08,.9,mat(0x3a2c22,.4),sd*5.2,.46,2.4,g);
    col(sd*5.2,3.7,3.5,1.0); col(sd*5.2,2.4,1.9,.8);   /* 沙发/茶几实体 (A281) */
  });
  /* 红地毯 + 盆栽 + 国旗 */
  var carpet=new THREE.Mesh(new THREE.PlaneGeometry(3.2,d4-2),mat(0x8e2418,1));
  carpet.rotation.x=-Math.PI/2; carpet.position.y=.025; g.add(carpet);
  [-3.4,3.4].forEach(function(x){[-4.6,4.6].forEach(function(z){
    col(x,z,.9,.9);   /* 盆栽实体 (A281) */
    var pot=new THREE.Mesh(new THREE.CylinderGeometry(.42,.33,.62,12),mat(0x7a4a38,.8));
    pot.position.set(x,.31,z); g.add(pot);
    for(var i=0;i<6;i++){
      var lf=new THREE.Mesh(new THREE.IcosahedronGeometry(.44,0),
        __stdMat({color:i%2?0x33552f:0x3d6b3a,roughness:1,flatShading:true}));
      lf.position.set(x+Math.cos(i*2.2)*.4,1.15+(i%3)*.34,z+Math.sin(i*2.2)*.36); lf.scale.y=.75; g.add(lf);
    }
  })});
  [-6.4,6.4].forEach(function(x,i){
    col(x,-d4/2+1.0,.3,.3);   /* 室内国旗杆实体 (A281) */
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,3.4,8),
      __stdMat({color:0xc9a83a,roughness:.3,metalness:.8}));
    pole.position.set(x,1.7,-d4/2+1.0); g.add(pole);
    var fl=new THREE.Mesh(new THREE.PlaneGeometry(1.35,.9),__stdMat({
      map:cnFlagTex(),
      side:THREE.DoubleSide,roughness:.9}));
    fl.position.set(x+(i?.7:-.7),2.85,-d4/2+1.0); g.add(fl);
  });
  var guide=new THREE.Mesh(new THREE.PlaneGeometry(1.5,2.2),__stdMat({
    map:inTex("floorguide",300,440,function(c,W,H){
      c.fillStyle="#24365a";c.fillRect(0,0,W,H);
      c.fillStyle="#f0d9a8";c.font="900 38px 'Songti SC',serif";c.textAlign="center";
      c.fillText("楼层指示",W/2,56);
      c.fillStyle="#dbe4f0";c.font="600 25px sans-serif";c.textAlign="left";
      ["一楼  大厅 · 接待","二楼  行政办公室","三楼  教务 · 会议","四楼  资料 · 档案",
       "五楼以上  办公室","楼顶  看全景"].forEach(function(t,i){c.fillText(t,28,122+i*50)});
    }),roughness:.6}));
  guide.position.set(-8.1,1.9,-d4/2+.15); g.add(guide);   /* 贴北墙壁画边上, 不压南窗 */
  inPerson(teacherLooks[3],0,-3.6,0,"值班老师");
  act(5.2,2.6,2.2,"在沙发上坐一会儿",function(){
    setPose("sit",IN.x+5.2,IN.z+3.6,Math.PI);
    toast("行政楼大厅","红地毯、奖杯柜、墙上整幅校园画。平时学生很少进来。")});
  act(0,-1.4,2.4,"问值班老师",function(){
    toast("值班老师","「找哪个办公室？楼层指示在那边。楼顶也能上，注意安全。」")});
  toast("行政楼大厅","米白方砖楼里面是这样：接待台、校史奖杯、整幅校园壁画。");
  return {w:w4,d:d4,spawn:[-w4/2+1.5,d4/2-1.7]};
}


