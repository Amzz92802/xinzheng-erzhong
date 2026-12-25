/* 重生之我在新郑二中上高三 · 06b-massing-boot.js
   白模校准/主循环 tick/校训校徽门卫/boot 加载
   2026-12-23 继续拆分: index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
/* ================= 白模校准 (2026-12-22 返工第一步) =================
   用户选定顺序: 先按官方图纸参数化生成全校白模, 校准各楼位置/大小/高矮,
   与同学确认骨架后再做外观与内部。不用 AI 猜结构。
   数值来源分三档, 白模标注与图例里逐项写明:
   [官方] 环评: 占地98887.53㎡, 教学3栋5层/实验2栋5层/艺术中心2层/
          行政9层局部7层/女宿2栋6层/男宿2栋6层/教师公寓6层/食堂3层;
          总平面1:800: 风雨操场H=15.55m; 规划许可证: 新建教学5层20.25m
          45.2x20.1m、新建宿舍4层14.8m 39.8x16.9m (仅作尺度参照, 新建楼不入校)。
   [量测] 各楼平面长宽与位置: 用户卫星图/航拍量测 (操场外宽约94m定标, ±8%)。
   [推算] 层高与檐口高: 教学/实验3.7m、宿舍3.3m、行政3.9m、食堂4.4m;
          教室单间官方无尺寸, 环评教学楼总14369.55㎡/3栋/5层=单层约958㎡,
          每层6间+走廊楼梯反推, 与照片数窗开间8.4-9.6m交叉验证, 为推算非官方。
   连廊: 官方文件 (总平面/环评/方案公示) 无连廊位置宽度层数标注,
          按用户口述 (西侧连三栋/厕所左男右女男靠行政楼/开敞) + 照片航拍校准。 */
var MASSING=[
 /* x,z,w,d,檐口高,屋顶高,层数,名称,屋顶型,来源 */
 [50,8,18,30,35.1,0,9,"行政楼主楼","flat","环评9层"],
 [54,-16,24,15,27.3,0,7,"行政楼北翼","flat","环评局部7层"],
 [54,32,24,15,27.3,0,7,"行政楼南翼","flat","环评局部7层"],
 [28,8,22,13,4.9,0,1,"行政楼西侧附楼","flat","照片+长航拍确证单层白平顶·官方14栋未单列"],
 [28,-72,64,13.5,18.5,1.8,5,"立德楼（高三）","gable","环评5层"],
 [28,-104,64,13.5,18.5,1.8,5,"教学楼第二栋","gable","环评5层"],
 [28,-136,64,13.5,18.5,1.8,5,"教学楼北栋","gable","环评5层"],
 [94,-104,46,13,18.5,1.8,5,"实验楼南栋","gable","环评5层"],
 [94,-136,46,13,18.5,1.8,5,"实验楼北栋","gable","环评5层"],
 [110.5,-120,13,45,18.5,1.8,5,"实验楼东翼","gable","用户确认东侧相连·U型"],
 [0.5,-88,5.2,18.5,18.5,1.4,5,"西侧连廊","gable","口述+照片"],
 [0.5,-120,5.2,18.5,18.5,1.4,5,"西侧连廊","gable","口述+照片"],
 [98,-70,46,34,12,4.1,2,"艺术馆","gable","环评2层·高未核实"],
 [98,78,44,32,12,3.55,0,"体育馆","gable","总平面H=15.55m"],
 [26,82,56,14.5,19.8,3.2,6,"女生宿舍一栋","gable","环评6层"],
 [26,118,56,14.5,19.8,3.2,6,"女生宿舍二栋","gable","环评6层"],
 [92,118,50,14.5,19.8,3.2,6,"男生宿舍一栋","gable","环评6层"],
 [92,152,56,14.5,19.8,3.2,6,"男生宿舍二栋","gable","环评6层"],
 [-36,118,52,14.5,19.8,3.2,6,"教师公寓","gable","环评6层"],
 [-81,80,36,36,13.2,0,3,"食堂","flat","环评3层·用户确认正方形"],
 [-35,69,26,14,10.2,0,3,"浴室","flat","用户确认北墙与食堂齐平"]];
var massing=false, massScene=null, massCam={tx:-3,tz:0,th:.5,ph:.62,r:400};
function massLabel(name,sub){
  var t=canvasTex(512,150,function(g,W,H){
    g.fillStyle="rgba(13,22,40,.88)"; g.beginPath(); g.roundRect(36,10,W-72,104,12); g.fill();
    g.strokeStyle="rgba(232,192,122,.85)"; g.lineWidth=3; g.stroke();
    g.textAlign="center";
    g.fillStyle="#f4efe4"; g.font="700 40px 'PingFang SC','Microsoft YaHei',sans-serif";
    g.fillText(name,W/2,58);
    g.fillStyle="#f2c94c"; g.font="600 30px 'PingFang SC','Microsoft YaHei',sans-serif";
    g.fillText(sub,W/2,100);
    g.fillStyle="rgba(232,192,122,.9)"; g.beginPath();
    g.moveTo(W/2-10,114); g.lineTo(W/2+10,114); g.lineTo(W/2,140); g.fill();
  });
  var s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));
  s.scale.set(30,8.8,1); return s;
}
function buildMassing(){
  var sc=new THREE.Scene(); sc.background=new THREE.Color(0xc7d3de);
  sc.fog=new THREE.Fog(0xc7d3de,520,1100);
  sc.add(new THREE.HemisphereLight(0xeaf2fa,0x8a927f,1.05));
  var sun2=new THREE.DirectionalLight(0xfff2dc,2.2);
  sun2.position.set(180,260,120); sc.add(sun2);
  sc.add(new THREE.AmbientLight(0xffffff,.25));
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(760,760),
    __stdMat({color:0xd9dee2,roughness:1}));
  ground.rotation.x=-Math.PI/2; ground.position.y=-.06; sc.add(ground);
  /* 50m 主网格 + 10m 细网格 (真实米数, 一格一格数得出距离) */
  function grid(step,color,op){
    var pts=[];
    for(var i=-200;i<=200;i+=step){pts.push(i,0,-200,i,0,200,-200,0,i,200,0,i)}
    var geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));
    var l=new THREE.LineSegments(geo,new THREE.LineBasicMaterial(
      {color:color,transparent:true,opacity:op}));
    l.position.y=.02; sc.add(l);
  }
  grid(10,0xaeb8c0,.4); grid(50,0x7d8a96,.75);
  /* 校园边界近似 (卫星图: 北直/东直/西南弧切) + 面积与官方占地对照 */
  var bound=[[-148,-172],[142,-172],[142,166],[70,172],[-30,168],[-105,128],[-140,52],[-148,-60]];
  var area=0;
  for(var bi=0;bi<bound.length;bi++){var p1=bound[bi],p2=bound[(bi+1)%bound.length];
    area+=p1[0]*p2[1]-p2[0]*p1[1]}
  area=Math.abs(area/2);
  var bpts=[];
  bound.forEach(function(p,i){var q=bound[(i+1)%bound.length];bpts.push(p[0],.15,p[1],q[0],.15,q[1])});
  var bgeo=new THREE.BufferGeometry();
  bgeo.setAttribute("position",new THREE.Float32BufferAttribute(bpts,3));
  sc.add(new THREE.LineSegments(bgeo,new THREE.LineBasicMaterial({color:0xb03a2a})));
  /* 操场椭圆 + 篮球场 + 行政广场 + 校门轴线 */
  function outline(pts,color){
    var g2=new THREE.BufferGeometry();
    g2.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));
    sc.add(new THREE.LineSegments(g2,new THREE.LineBasicMaterial({color:color})));
  }
  var oval=[];
  for(var oi=0;oi<64;oi++){var a1=oi/64*Math.PI*2,a2=(oi+1)/64*Math.PI*2;
    oval.push(-83+Math.cos(a1)*47,.12,-80+Math.sin(a1)*82,-83+Math.cos(a2)*47,.12,-80+Math.sin(a2)*82)}
  outline(oval,0x9e4a38);
  outline([-129,.12,4.5,-37,.12,4.5,-37,.12,4.5,-37,.12,37.5,-37,.12,37.5,-129,.12,37.5,-129,.12,37.5,-129,.12,4.5],0x2a5d8f);
  outline([66,.12,-29,128,.12,-29,128,.12,-29,128,.12,45,128,.12,45,66,.12,45,66,.12,45,66,.12,-29],0x8a7a4a);
  outline([136,.4,8,59,.4,8],0xc9a227);
  var gateLab=massLabel("东校门 · 凤台路","进门正对行政楼");
  gateLab.position.set(136,16,8); sc.add(gateLab);
  var trackLab=massLabel("操场","94×164m · 量测");
  trackLab.position.set(-83,15,-80); sc.add(trackLab);
  var northLab=massLabel("北 ↑","杨庄村方向");
  northLab.position.set(-3,14,-196); sc.add(northLab);
  /* 白模体块: 墙体近白微分色, 屋顶浅灰, 棱线描边 */
  var wallM=__stdMat({color:0xf4f5f4,roughness:.92});
  var roofM=__stdMat({color:0xdfe5ea,roughness:.9});
  var edgeM=new THREE.LineBasicMaterial({color:0x77828e,transparent:true,opacity:.8});
  MASSING.forEach(function(b){
    var x=b[0],z=b[1],w=b[2],d=b[3],h=b[4],rh=b[5];
    var body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallM);
    body.position.set(x,h/2,z); sc.add(body);
    var eg=new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry),edgeM);
    eg.position.copy(body.position); sc.add(eg);
    if(b[8]==="gable"&&rh>0){
      var alongX=w>=d, hw=(alongX?w:d)/2+.5, hd=(alongX?d:w)/2+.5;
      var verts=alongX?
        [-hw,0,-hd, hw,0,-hd, hw,0,hd, -hw,0,hd, -hw,rh,0, hw,rh,0]:
        [-hd,0,-hw, hd,0,-hw, hd,0,hw, -hd,0,hw, 0,rh,-hw, 0,rh,hw];
      var idx=[0,1,5,0,5,4, 3,5,2,3,4,5, 0,4,3, 1,2,5];
      var pg=new THREE.BufferGeometry();
      pg.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));
      pg.setIndex(idx); pg.computeVertexNormals();
      var prism=new THREE.Mesh(pg,roofM); prism.position.set(x,h,z); sc.add(prism);
      var peg=new THREE.LineSegments(new THREE.EdgesGeometry(pg),edgeM);
      peg.position.copy(prism.position); sc.add(peg);
    }else{
      var slab=new THREE.Mesh(new THREE.BoxGeometry(w+1.2,.7,d+1.2),roofM);
      slab.position.set(x,h+.35,z); sc.add(slab);
    }
    var sub=(b[6]?b[6]+"层 · ":"")+"高"+(h+rh).toFixed(1).replace(/\.0$/,"")+"m";
    var lab=massLabel(b[7],sub);
    lab.position.set(x,h+rh+8.5,z); sc.add(lab);
  });
  massScene=sc;
  return area;
}
var massArea=0;
function setMassCam(name){
  var portrait=VW()<VH();
  var presets={
    top:{tx:-3,tz:0,th:.42,ph:.95,r:portrait?520:405},
    gate:{tx:55,tz:8,th:Math.PI/2,ph:.34,r:185},
    teach:{tx:45,tz:-104,th:Math.PI,ph:.72,r:215},
    dorm:{tx:8,tz:105,th:0,ph:.72,r:225}};
  var p=presets[name]||presets.top;
  massCam={tx:p.tx,tz:p.tz,th:p.th,ph:p.ph,r:p.r};
  document.querySelectorAll("#massBar [data-cam]").forEach(function(b){
    b.classList.toggle("sel",b.getAttribute("data-cam")===name)});
}
function toggleMassing(on){
  massing=on;
  /* 进白模清瞬时输入 (A182): 摇杆/转视角/跳跃登记不带进白模,
     退出时不按旧手指接着走/转。 */
  if(on&&typeof resetTransientInput==="function")resetTransientInput();
  if(on&&!massScene)massArea=buildMassing();
  $("massBar").classList.toggle("on",on);
  $("massLegend").classList.toggle("on",on);
  if(on){
    $("menu").classList.add("hidden"); $("hud").classList.add("hidden");
    closeOverlays();   /* A199: 同 startNavPilot, 剩余面板决定暂停 */
    setMassCam("top");
    $("massLegend").innerHTML=
      "<b>官方数值</b> 占地 98887.53㎡（环评）· 白模边界近似约 "+Math.round(massArea)+
      "㎡；层数按环评，体育馆总高 15.55m 按总平面 H 标注。<br>"+
      "<b>量测/推算</b> 各楼长宽位置为卫星图量测（±8%），层高为推算；"+
      "教室单间官方无尺寸，环评教学楼单层约 958㎡、每层 6 间反推开间，与照片数窗交叉验证。<br>"+
      "<b>连廊</b> 官方文件无标注，按口述（西侧连三栋、三栋中间全程步行贯通不断开、厕所左男右女男靠行政楼）+照片校准。<br>"+
      "<b>教室</b> 开间 9.6m×进深 10.2m 为反推值（环评单层约 958㎡÷6 间，与照片数窗 8.4–9.6m 交叉验证），非官方单间尺寸；南北真窗按真实教室照片。<br>"+
      "<b>食堂/浴室/实验楼</b> 按用户看白模纠正：食堂正方形平面 36×36m、浴室北墙与食堂北墙齐平、实验楼东侧相连成 U 型。<br>"+
      "<b>行政楼西侧附楼</b> 用户指出西侧还有一栋：按用户照片+长航拍逐帧核对，为单层白平顶附楼约 22×13m、高约 4.9m，米白方砖与行政楼同材质，南边停车场；官方 14 栋主体清单未单列、门牌看不清，用途未确证不编名。白模此前漏画，现已补上。"+
      "网格每大格 50m。新建教学楼按要求不放入。<br>"+
      "行走实测：大门通道可进、围栏挡得住、走廊栏杆不穿模（中心离栏板面≥0.56m）、教室前门可步行进、连廊三栋贯通、东西楼梯逐层可上（踏步高约 0.154m）、附楼走廊栏杆不卡、宿舍门可进。<br>"+
      "全校自查清单分三类记进仓库 docs/06（能解决的/受网页限制升级可解的/需补素材的）。<br>"+
      "<b>升级路线图已记进知识库</b> 网页版是测试版：先把还原、玩法、作息跑通给同学试玩，以后升级引擎版；建筑参数、房间表、作息事件数据与模型都按可迁移来存，照片级写实、手机帧率这类受网页限制的标为 B 类·升级可解。四阶段：素材环绕拍摄→UE 切片（校门到立德楼一小块先做到目标质感）→全校扩建→发布。UE 切片按开发机 RTX 3060 6GB 能跑来定档（6GB 显存预算）。路线图在仓库 docs/05。<br>"+
      "<b>外立面证据档（逐栋）</b> 照片·口述确证：校门石牌坊与金字、行政楼米白方砖+深灰竖条、教学楼/实验楼红砖下层+米黄顶层+白腰线+深蓝灰坡顶+开敞走廊、艺术馆/体育馆亮蓝大屋顶+红砖墙+金字、宿舍红砖6层+深蓝顶、食堂白屋顶近正方体、附楼单层白平顶。留白未核实（中性结构、不编造）：浴室外观、附楼用途与门牌、校门南字墙文字、崇德楼是哪栋、报告厅真实尺寸、艺术馆总高。各楼正立面平拍补齐后逐栋再对照细化。<br>"+
      "<b>已知问题清单（自查入表，证据在仓库 docs/06）</b>A19 入夜路灯齐亮→逐盏起辉窗灯逐间亮（门槛/闪烁单测）；A20 绑骨未试→样例管线接通后自有角色已 Mixamo 真绑骨进游戏（见 A35）；A21/A22 教学楼平面感→深度层三栋默认开 9001 实例；A23 第二批实验楼/宿舍/行政/两馆/食堂平面图开窗法（洞口侧壁进深、不用CSG）做完，全校 30115 实例/361k 三角，十机位同机位对比；A24 深度层分 47 块视锥剔除（地面机位三角省 57%~94%），真机 P50 待回填；A25 环境声四层（鸟/蝉/虫/风）合成接入，混音逻辑单测 15/15；A26 夜景对照操场照片（亮窗冷白为主/教学楼约38%/行政楼约9%/球场高杆灯照亮/深紫夜空）；A27 教学楼西山墙/行政楼西面/宿舍腰线逐栋对照（深度层31358实例、机位K）；A28 夏日扇风+绑骨坐姿回退；A29 教室吊扇按季节转；A30 夜景第二批（高杆灯冷白大光晕/草皮光池/行道树长影）；A31 人声层按作息驱动；A32 雨天湿地面水洼+路灯反光、补齐缺席的12盏路灯；A33 雨后彩虹+云影；A34 大课间跑操方阵真跑+国旗五星；A35 Mixamo真绑骨换上（步频按自然速度校准）；A36 全校统一风场（树冠阵风横扫/国旗云落叶雨雪同风）；A37 四季树冠（落叶乔木换色收冠/松常青/海棠只春天开/落叶量随季节，单测31/31）；A38 四季地面（草坪草丛枯荣/绿篱常青压暗/树下落叶积层，人造草常绿，单测22/22）；A39 四季穿衣（隆冬羽绒服围巾/冷季长袖/夏日全员短袖/冷天哈气/方阵加厚）；A40 投篮真物理（真球径24cm/最近篮筐/五种结果/篮网甩动/弹跳滚动/连进计数）；A41 高三太阳月亮按这一年日期（高考日出5:15/隆冬7:35/真月相真位置，单测11关键日）；A42 凤台路车流（四车道靠右+电动车非机动车道/密度按时段/跟车不穿模/夜里车灯光池）+春夏花坛蝴蝶；A43 行政广场鸽群（啄食踱步/按来速惊飞连锁炸窝/盘旋落回/夜雨雪收巢）；A44 篮球场半场3v3（午饭间/晚饭间开打/运球传球突破跳投/防守贴防/抢板换发/拍球打铁刷网声按距离）；A45 宿舍阳台晾衣（五栋北阳台232件/风场摆动+着色器布面波浪/下雨逐件收/雪天僵硬/隆冬厚衣，单测10/10）；浴室/附楼未确证留白。待真机复测：卡顿档位、黑屏抢救。等素材：各楼正立面平拍、报告厅尺寸、浴室外观、附楼用途、校门南字墙、崇德楼。<br>"+
      "<b>仍解决不了/留白</b> 照片级写实需返校环绕拍摄或扫描；手机真机帧率手感需真机；报告厅真实尺寸、浴室外观、附楼用途、校门南字墙文字、崇德楼是哪栋均无确证素材，不编造；各楼正立面平拍、连廊楼梯间宿舍食堂内部近照补齐后才能再细化。";
  }else{
    if(mode==="menu")$("menu").classList.remove("hidden");
    else $("hud").classList.remove("hidden");
    if(typeof flushQueuedEvents==="function")flushQueuedEvents();   /* 退出白模播排队事件 (A209) */
  }
}
if($("btnMassMenu"))$("btnMassMenu").onclick=function(){toggleMassing(true)}; /* A255 开始界面已撤白模入口 */
$("btnMassPause").onclick=function(){toggleMassing(true)};
$("btnNavPilot").onclick=function(){navPilotOn?stopNavPilot():startNavPilot()};
if(/navpilot/.test(location.hash))setTimeout(function(){
  if(mode==="menu")$("btnRoam").onclick();
  startNavPilot();
},900);
$("massExit").onclick=function(){toggleMassing(false)};
$("massZoomIn").onclick=function(){massCam.r=Math.max(60,massCam.r*.78)};
$("massZoomOut").onclick=function(){massCam.r=Math.min(700,massCam.r*1.28)};
document.querySelectorAll("#massBar [data-cam]").forEach(function(b){
  b.onclick=function(){setMassCam(b.getAttribute("data-cam"))}});
(function(){
  /* 白模拖镜多指 (A181): 以前第二根手指落下直接抢走 drag,
     机位跳一截、第一指抬起 drag 就没了。同游戏内转视角:
     主指不被抢, 第二指登记备指, 主指抬起备指从当前位置接替。
     A190 补齐同类漏网 (A183/A184 只修了游戏内): 备指没记时刻,
     抬手事件被系统丢了的僵死备指会在主指抬起时复活占位, 之后
     真手指再落全是备指、机位纹丝不动; 主指僵死同理没人接管;
     鼠标拖出窗口松手回来悬停机位跟着转; Firefox 滚轮行模式
     缩放几乎没反应、触控板捏合把整页放大。顺带双指捏合缩放
     (手机核对骨架不用再去点放大/缩小按钮): 两指都在时只缩放
     不旋转, 一指抬起另一指从当前位置接着拖, 机位不跳。 */
  var drag=null, standby={}, pinchD=0;
  function firstStandby(){
    /* 只认真落下的第二指 (pinch): 僵死主指降的备指不算,
       不然接管的新主指一动就被当捏合、机位不转 (A190 自查)。 */
    for(var id in standby)if(standby[id].pinch)return standby[id];
    return null;
  }
  function pinchDist(){
    var p=firstStandby();
    return (drag&&p)?Math.hypot(drag.x-p.x,drag.y-p.y):0;
  }
  function pinchZoom(){
    var d=pinchDist();
    if(pinchD>0&&d>0)
      massCam.r=Math.max(60,Math.min(700,massCam.r*pinchD/d));
    pinchD=d;
  }
  function promote(now){
    var bestId=null, best=null;
    for(var id in standby){
      var p=standby[id];
      if(!standbyPromotable(p.t,now,
          touchAliveNear(__liveTouches,p.x,p.y,36,1)))continue;
      if(!best||p.t>best.t){best=p;bestId=id}
    }
    drag=null; pinchD=0;
    if(best){
      delete standby[bestId];
      drag={id:isNaN(+bestId)?bestId:+bestId,x:best.x,y:best.y,t:now};
      pinchD=pinchDist();   /* 还剩第三指时接着捏合, 不跳 */
    }else standby={};   /* 僵死备指一并清掉, 不留着复活 */
  }
  addEventListener("pointerdown",function(e){
    if(!massing||e.target!==renderer.domElement)return;
    var now=performance.now();
    if(drag&&e.pointerId!==drag.id){
      /* 主指僵死接管 (同 A179): 久没动静且活手指名单里没有它,
         新指接管拖镜, 旧指降备指记最后真动静, 还按着能再接回。
         主指按住不动想捏合时名单里有它, 不误抢。 */
      if(touchStaleTakeover(now-drag.t,1400)&&
         !touchAliveNear(__liveTouches,drag.x,drag.y,36,1)){
        standby[drag.id]={x:drag.x,y:drag.y,t:drag.t,pinch:false};
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:now};
      }else
        standby[e.pointerId]={x:e.clientX,y:e.clientY,t:now,pinch:true};
      pinchD=pinchDist();
      return;
    }
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:now}});
  addEventListener("pointermove",function(e){
    var now=performance.now();
    if(standby[e.pointerId]){
      standby[e.pointerId]={x:e.clientX,y:e.clientY,t:now,pinch:true};
      if(massing&&drag)pinchZoom();   /* 双指捏合只缩放 (A190) */
      return;
    }
    if(!massing||!drag||e.pointerId!==drag.id)return;
    /* 鼠标拖出窗口松手 (同 A184): 回窗口悬停不许机位跟着转 */
    if(mouseDragReleased(e.pointerType,e.buttons)){promote(now);return}
    if(firstStandby()){   /* 捏合中主指移动同样只缩放 */
      drag.x=e.clientX; drag.y=e.clientY; drag.t=now;
      pinchZoom();
      return;
    }
    massCam.th-=(e.clientX-drag.x)*.005;
    massCam.ph=Math.max(.12,Math.min(1.45,massCam.ph+(e.clientY-drag.y)*.004));
    drag.x=e.clientX; drag.y=e.clientY; drag.t=now;
  });
  function end(e){
    if(standby[e.pointerId]){
      delete standby[e.pointerId];
      pinchD=pinchDist();
      if(drag)drag.t=performance.now();   /* 剩指锚在当前位置接着拖 */
      return;
    }
    if(!drag||e.pointerId!==drag.id)return;
    promote(performance.now());
  }
  addEventListener("pointerup",end);
  addEventListener("pointercancel",end);
  addEventListener("blur",function(){drag=null;standby={};pinchD=0});
  addEventListener("wheel",function(e){
    if(!massing)return;
    if(e.ctrlKey)e.preventDefault();   /* 触控板捏合归白模缩放 (同 A184) */
    var dy=wheelDeltaPx(e.deltaY,e.deltaMode);   /* Firefox 行模式折算 */
    massCam.r=Math.max(60,Math.min(700,massCam.r*(1+dy*.001)));
  },{passive:false});
})();
/*__frameCapPureStart*/
/* 帧间隔上限 (A149 闲置限帧): 游戏中手机锁 60 帧 (A148, 120Hz 屏不
   空转一倍); 主菜单环绕镜头慢, 手机 30 帧足够; 暂停/面板打开时画面
   本来就冻结, 手机 20 帧、桌面 30 帧只为天气/时间滑杆留反馈; 白模
   手机 30 帧。停在菜单或面板里不再满速烧 GPU——发烫有一半是这么来的。 */
function frameCapMs(isPhone,modeName,isPaused,isMassing){
  if(isMassing)return isPhone?33:0;
  if(modeName==="menu")return 33;   /* A256 桌面菜单也锁30帧: 高刷屏不空转烧GPU, 缓推镜头看不出差 */
  if(isPaused)return isPhone?50:33;
  return isPhone?15.5:0;
}
/*__frameCapPureEnd*/
/*__roamTimePureStart*/
/* 漫游手动时间回绕 (A221): 手动时间每真实秒走 .28 游戏分钟, 旧版
   只加不回绕——雪夜 20:25 进漫游逛十来分钟 timeMin 就越过 1440。
   天空/时钟都取模照常转, 可夜巡 (timeMin>=1305 判夜)、跑操方阵
   时段、林小满放学选项这些直接拿 timeMin 比较的判定全卡在
   「深夜」: 第二天上午夜巡老师还举着手电满校园巡。推进时回绕
   到 [0,1440), 所有判定跟时钟看到的是同一个时间。 */
function wrapDayMinutes(m){
  m=m%1440; return m<0?m+1440:m;
}
/*__roamTimePureEnd*/
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden){last=now;__qLast=0;return}   /* A256 切后台整帧停算停画(内嵌浏览器rAF不停时也不烧), 回来不跳dt */
  var _mode=(typeof mode!=="undefined")?mode:"menu";
  var _idle=_mode==="menu"||(typeof paused!=="undefined"&&paused)||massing;
  var _cap=frameCapMs(IS_PHONE,_mode,typeof paused!=="undefined"&&paused,massing);
  /* 热降频 (A162): 锁 30 帧期间 cap 抬到 33ms; 到探针时刻放开
     约 0.9 秒真测一轮 (先清采样缓冲, 只看探针帧), 判定在
     __adaptQuality。锁帧的 33ms 间隔同闲置限帧一样不进统计。 */
  var _thermalHold=false;
  if(window.__thermal30&&!_idle){
    if(!window.__thermalProbing&&now>=__thermalProbeAt){
      window.__thermalProbing=true; __thermalProbeUntil=now+900;
      __perfBuf=[]; __qLast=0;
    }
    if(!window.__thermalProbing){_cap=Math.max(_cap,33); _thermalHold=true}
  }
  /* A256 菜单闲置降帧(GTA吸引模式思路): 25秒没碰菜单, 背景镜头降到15帧省电, 一碰立刻回30 */
  if(_mode==="menu"&&now-(window.__menuActiveAt||now)>25000)_cap=Math.max(_cap,66);
  if(_cap&&now-(window.__lastR||0)<_cap)return;
  /* 闲置限帧的帧间隔是自己定的, 不能喂给帧率统计 (A149): 不然菜单
     33ms/暂停 50ms 会被当成卡顿, 误触发降分辨率关阴影。重置采样钟,
     回到游戏第一帧也不把闲置间隔算进去。 */
  if(_idle||_thermalHold)__qLast=0; else __adaptQuality(now);
  if(LOWGPU&&now-(window.__lastR||0)<220)return; window.__lastR=now;
  /* dt 上限 .05→.07 (A149): 帧率掉到 15 帧上下时旧上限让游戏整体
     慢动作 (走路爬楼都变慢, 「二楼上不去」有它一份)。0.07 单步
     奔跑约 0.52m, 碰撞是推出式+室内钳制, 不穿墙; 再低帧仍慢动作
     保物理稳定。 */
  var dt=Math.min(.07,(now-last)/1000); last=now;
  /* 远平面按场景收放 (A150): 室内只画室内, 上楼顶/出楼/白模自动放回 */
  var _far=cameraFarFor(IS_PHONE,typeof indoor!=="undefined"&&!!indoor,massing);
  if(!massing&&!(typeof indoor!=="undefined"&&indoor))
    _far=Math.round(_far*(window.__gfxFar||1));   /* A256 设置三档视距 */
  if(camera.far!==_far){camera.far=_far;camera.updateProjectionMatrix()}
  /* 场景分区摘挂 (A159): 进楼摘室外整组、室外摘室内两组, tick 前
     先对齐 (室内遮挡淡出射线查的组在场景里), tick 里进出楼切换
     后渲染前再对齐一次, 当帧画面就对。只查三个 parent, 几乎零成本。 */
  __syncScenePartition();
  var frozen=massing||(paused&&mode!=="menu");
  if(!frozen)elapsed+=dt;   /* 暂停/白模时动画时钟也冻住,恢复不跳相位 */
  if(massing&&massScene){   /* 白模校准: 游戏冻结, 只转白模机位 */
    var mc=massCam;
    camera.position.set(mc.tx+Math.sin(mc.th)*Math.cos(mc.ph)*mc.r,
      Math.sin(mc.ph)*mc.r, mc.tz+Math.cos(mc.th)*Math.cos(mc.ph)*mc.r);
    camera.lookAt(mc.tx,0,mc.tz);
    renderer.render(massScene,camera);
    return;
  }
  try{ tick(dt); if(!frozen){updateTreeFade(dt); updateIndoorFade(dt)}
    __tickErrStreak=0; __tickErrWarned=false;
  }catch(e){
    /* tick 连续报错不再静默冻死 (A128): 以前只 console.error 一次,
       某个子系统每帧抛错时它后面的更新全停、画面像卡住, 玩家
       不知道发生了什么。连错约 1.5 秒就明说并指路刷新/留言。 */
    __tickErrStreak++;
    if(__tickErrStreak===1)console.error(e);
    if(tickErrAction(__tickErrStreak,__tickErrWarned)==="warn"){
      __tickErrWarned=true;
      toast("校园有一处没跑起来","画面可能停在原地。刷新一下页面就能回来；要是还这样，在留言箱写一句（会自动带上版本号），作者好定位。",true);
    }
  }
  __syncScenePartition();   /* A159: tick 里刚进/出楼, 渲染前再对齐分区 */
  __flushShadow(now);   /* A154: 阴影重绘请求合并后在这里统一发 */
  if(glLost)return;   /* 上下文丢了等恢复事件, 别硬画 */
  try{ renderer.render(scene,camera); glErrStreak=0; }
  catch(e){ if(++glErrStreak===3)glRescue("render"); }
  glWatchdog(now);
}
/* 黑帧看门狗: 游戏中每 2 秒抽查画面 25 个点, 全是一个颜色=几何没画出来
   (上下文假死/驱动抽风), 按阶梯抢救: 重传资源→降像素比关阴影→提示刷新。
   夜里看天也有星星路灯人物, 25 点同色只会是真黑屏, 不误报。 */
var glErrStreak=0, glBlankStreak=0, glRescueStep=0, glWatchAt=0;
var __tickErrStreak=0, __tickErrWarned=false;
/*__tickErrPureStart*/
function tickErrAction(streak,warned){return streak>=90&&!warned?"warn":"wait"}
/*__tickErrPureEnd*/
/* 导航引导 (A140/A141): 方向箭头与距离必须用同一个出发点。人在楼里
   时出发点是楼栋锚点 effPos, 不是室内场景坐标; 作息有备选地点
   (大课间院落/午休回寝) 时引导去更近的那个, 与 tryTask 判定一致。 */
/*__navGuidePureStart*/
function navArrow(fromX,fromZ,toX,toZ,yawNow){
  var ta=Math.atan2(toX-fromX,toZ-fromZ),
      df=(((yawNow+Math.PI)-ta+Math.PI*3)%(Math.PI*2))-Math.PI;
  return ["↑","↗","→","↘","↓","↙","←","↖"][((Math.round(df/(Math.PI/4))%8)+8)%8];
}
function nearestGuideTarget(ep,s){
  var best={x:s.x,z:s.z,p:s.p,d:Math.hypot(ep.x-s.x,ep.z-s.z),alt:false};
  if(s.alt){
    var ad=Math.hypot(ep.x-s.alt.x,ep.z-s.alt.z);
    if(ad<best.d)best={x:s.alt.x,z:s.alt.z,p:s.alt.p||s.p,d:ad,alt:true};
  }
  return best;
}
/*__navGuidePureEnd*/
/*__watchdogPureStart*/
/* 黑帧看门狗抽查要 readPixels 同步读回, 会卡住 GPU 流水线 (A153):
   手机从每 2 秒放宽到 4.5 秒, 真黑屏最多晚几秒抢救, 平时少一半顿挫。 */
function watchdogIntervalMs(isPhone){return isPhone?4500:2000}
/*__watchdogPureEnd*/
var __glPx=null;
function glWatchdog(now){
  if(mode==="menu"||massing||now-glWatchAt<watchdogIntervalMs(IS_PHONE))return;
  glWatchAt=now;
  try{
    var gl=renderer.getContext(), w=gl.drawingBufferWidth, h=gl.drawingBufferHeight;
    if(w<10||h<10)return;
    var px=__glPx||(__glPx=new Uint8Array(4)), first=null, same=true;
    for(var i=0;i<5&&same;i++)for(var j=0;j<5;j++){
      gl.readPixels(Math.floor(w*(.12+.19*i)),Math.floor(h*(.12+.19*j)),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
      var key=px[0]+","+px[1]+","+px[2];
      if(first===null)first=key; else if(key!==first){same=false;break}
    }
    if(!same){glBlankStreak=0;return}
    if(++glBlankStreak>=2){glBlankStreak=0;glRescue("blank")}
  }catch(e){}
}
function glRescue(why){
  glRescueStep++;
  if(glRescueStep===1){glRecover(why);return}
  if(glRescueStep===2){
    __prCur=Math.min(__prCur,.85); __applyPR();
    __qLevel=3; __applyQuality(); glRecover(why);
    toast("画面已降档抢救","刚才校园没画出来，已降低分辨率关掉阴影再试。还黑的话刷新页面就能回来。",true);
    return;
  }
  if(glRescueStep===3)
    toast("画面还是黑的","刷新一下页面，校园马上回来；存档码在暂停菜单里，先复制一份再刷新更稳。",true);
}
var __ambList=null,__ambFrame=0,__fxFrame=0;
var __reducedMotion=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):null;
/*__ambientDivisorPureStart*/
/* 减少动态 (A110): 系统开了 prefers-reduced-motion, 镜头步伐晃/落地沉/冲刺 FOV 全收掉,
   移动本身不变; 主菜单环绕此前已停, 这次补齐游戏内镜头。 */
function camFxScale(reduced){return reduced?0:1}
function ambientDivisor(modeName,p50,lowGpu,phone){
  /* 手机小生物降频更狠 (A148): 起步分三组, 卡时四/六组, dt 同步放大速度不变 */
  if(phone){
    if(modeName==="menu"||lowGpu||p50>28)return 6;
    if(p50>20)return 4;
    return 3;
  }
  if(modeName==="menu"||lowGpu||p50>30)return 4;
  if(p50>22)return 3;
  return 2;
}
/*__ambientDivisorPureEnd*/
/*__outdoorFxPureStart*/
/* 室内停室外系统 + 手机远处大件跳过 (A158): 室内场景在 z=430 独立
   搭、镜头远平面 220/240m, 室外校园整片被裁掉看不见——可车流/鸽群/
   3v3/橘猫/保洁/跑操方阵/46 套小生物以前照样每帧算位置、上传实例
   矩阵, 上课爬楼这段时间手机白烧。室内整组停算, 出楼自动续上
   (状态冻结在原地, 没人看见的那段不演); 同学/岳主任/夜巡路线与
   作息照走, 雷闪闪光、路灯窗灯照常。雪/雨/落叶粒子以玩家为中心,
   以前人在教室里也照样下——室内隐藏停算, 楼顶照常下。
   室外手机再加一层: 锚点在 170m 外的大件 (凤台路车流/广场鸽群与
   保洁/球场 3v3/跑操方阵) 整组跳过, 那个距离隔着楼和雾看不见;
   主菜单背景照常演, 桌面不变。 */
function precipVisible(on,isIndoor){return !!on&&!isIndoor}
var __shelterNear=[];   /* 本帧粒子盒内的遮蔽 (A300), tick 里刷新 */
/* 降水粒子隔帧 (A170): 雪1392/雨1276/落叶151 个点以前手机每帧
   逐个算位置再整表上传显卡, 下雪下雨时是帧里固定一笔 CPU+上传。
   手机隔帧算、dt 翻倍 (30Hz 落速不变, 肉眼分不出), 上传减半;
   桌面照旧每帧。返回 0 表示这帧跳过。 */
function precipStep(isPhone,frame){return isPhone?(frame%2===0?2:0):1}
function outdoorFxActive(isIndoor){return !isIndoor}
function farFxSkip(isPhone,modeName,dist,limit){
  return !!isPhone&&modeName!=="menu"&&dist>limit;
}
/*__outdoorFxPureEnd*/
function __secondaryFx(name,dt,slot){
  var f=window[name]; if(typeof f!=="function")return;
  var slow=mode==="menu"||LOWGPU||IS_PHONE||(window.__perf&&window.__perf.p50>26);
  if(slow&&((__fxFrame+slot)&1))return;
  f(slow?dt*2:dt);
}
/* tick 每帧小对象复用 (A174): 镜头目标点/前倾助手以前每帧新建
   Vector3 和闭包, 云和纪念章每帧 forEach 建闭包——单看都小, 60 帧
   叠起来就是 GC 顿挫的一份。目标点改 scratch (tick 内用完即弃),
   前倾改模块函数, 云/纪念章改 for 循环, 数值不变。 */
var __camWant=null;
function __leanFromAccel(ovx,ovz,dt,leanS){
  var _fx=Math.sin(player.rotation.y), _fz=Math.cos(player.rotation.y);
  var _acc=((moveVel.x-ovx)*_fx+(moveVel.z-ovz)*_fz)/Math.max(dt,.001);
  return leanS+(Math.max(-.07,Math.min(.13,_acc*.016))-leanS)*Math.min(1,dt*6);
}
/* 远处大件跳过判定 (A176 提模块函数, 原 tick 每帧建闭包) */
function __fxFar(x,z,lim){
  return farFxSkip(IS_PHONE,mode,
    Math.hypot(player.position.x-x,player.position.z-z),lim);
}
function tick(dt){
  __fxFrame++;
  /* A256 一帧锁存消费(触控清单): 两帧之间按下又抬起的短按在这里补触发一次,
     排在所有读动作的逻辑之前; 队列平时为空, 零分配零成本。 */
  if(window.__latchedActs&&window.__latchedActs.length){
    var _la=window.__latchedActs.splice(0,window.__latchedActs.length);
    for(var _lai=0;_lai<_la.length;_lai++)
      if(typeof fightAct==="function")fightAct(_la[_lai]);
  }
  /* 降水/落叶粒子室内同步 (A158): 暂停菜单里切雪/雨也要立刻对,
     放在暂停早退之前; 出楼下一帧自动恢复, 状态源仍是 snow/weather */
  var _inFx=typeof indoor!=="undefined"&&!!indoor;
  if(typeof snowPts!=="undefined"&&snowPts)
    snowPts.visible=precipVisible(typeof snow!=="undefined"&&snow,_inFx);
  if(typeof rainPts!=="undefined"&&rainPts)
    rainPts.visible=precipVisible(typeof weather!=="undefined"&&weather==="rain",_inFx);
  if(_inFx&&typeof leafPts!=="undefined"&&leafPts)leafPts.visible=false;
  if(paused&&mode!=="menu"){
    /* 暂停真冻结: NPC/车流/小生物/天气粒子都不再后台跑。
       只保留季节换装渐变和路灯起辉,让暂停菜单里改天气/拖时间仍有反馈。 */
    updateTreeSeason(dt);
    updateClothSeason(dt);
    if(typeof updateDuskLamps==="function")updateDuskLamps(dt);
    return;
  }
  var _pStep=precipStep(IS_PHONE,__fxFrame), _pDt=dt*_pStep;   /* 雪/雨/落叶粒子隔帧 (A170) */
  updateWind(dt);   /* 全校一个风 (A36): 树冠/国旗/云/落叶/雨雪同强度同风向 */
  updateTreeSeason(dt);   /* 四季树冠渐变 (A37) */
  updateClothSeason(dt);   /* 四季穿衣 (A39): 季节变了全员换装 */
  var wind=window.__windNow||.3;
  /* flag wave: 风大旗面抖得快、甩得开; 没风时垂着慢慢晃。
     A153: 镜头离旗台太远时波浪看不见, 跳过逐顶点算+整表上传
     (相位吃 elapsed 绝对时间, 回来时旗面位置连续不跳)。 */
  if(Math.hypot(camera.position.x-92,camera.position.z-8)<(IS_PHONE?180:300)){
    var fp=flag.geometry.attributes.position;
    for(var i=0;i<fp.count;i++){
      var fx=fp.getX(i), fy=fp.getY(i);
      fp.setZ(i,(Math.sin(elapsed*(3+wind*5)+fx*1.7+fy*.9)
        +.45*Math.sin(elapsed*(4.6+wind*6)+fx*3.1-fy*1.6))
        *(.12+wind*.24)*((fx+2.3)/4.6));   /* A513 双频波, 不是整块板 */
    }
    fp.needsUpdate=true;
    /* 灯杆红牌同风布浪 (A513): 上沿横担固定, 下摆晃得开 */
    (window.__poleBanners||[]).forEach(function(pb){
      if(Math.hypot(camera.position.x-pb.mesh.getWorldPosition(_pv3||(_pv3=new THREE.Vector3())).x,
          camera.position.z-_pv3.z)>160)return;
      var bp=pb.mesh.geometry.attributes.position, bb=pb.base;
      for(var j=0;j<bp.count;j++){
        var bx=bb[j*3], by=bb[j*3+1];
        var free=(1.7-by)/3.4;
        bp.setZ(j,(Math.sin(elapsed*(2.4+wind*4)+pb.phase+by*1.5+bx*2.2)
          +.5*Math.sin(elapsed*(3.9+wind*5)+pb.phase*1.7-by*2.6))
          *(.03+wind*.075)*free);
        bp.setX(j,bx+Math.sin(elapsed*(1.8+wind*3)+pb.phase+by)*.02*free);
      }
      bp.needsUpdate=true;
    });
  }
  for(var _cli=0;_cli<clouds.length;_cli++){var _cl=clouds[_cli];
    _cl.position.x+=dt*(.6+wind*2.2+_cli%3*.4); if(_cl.position.x>520)_cl.position.x=-520}
  /* 鸟群绕教学楼上空盘旋, 落叶在人物周围飘; 黄昏降高收圈归巢, 清晨反着升起。
     A153: 看不见就不算 (位置由 elapsed 绝对时间推, 重新可见不跳)。
     A176: 原来包在每帧新建的 IIFE 里, 现在内联+for 循环。 */
  if(birdFlock.visible){
    var ba=elapsed*.045;
    var el=window.__sunEl==null?20:window.__sunEl;
    var dk=Math.max(0,Math.min(1,(6-el)/11));   /* 太阳高 6° 开始归巢, -5° 落进树冠 */
    var br=150-dk*62, bh=58-dk*34;
    birdFlock.position.set(Math.sin(ba)*br,bh+Math.sin(elapsed*.23)*6*(1-dk*.6),-40+Math.cos(ba)*br);
    birdFlock.rotation.y=ba+Math.PI/2;
    for(var _bwi=0;_bwi<birdWings.length;_bwi++){var _bw=birdWings[_bwi];
      _bw.w.rotation.z=_bw.sd*Math.sin(elapsed*(7+dk*3)+_bw.ph)*.55}
  }
  if(_pStep&&typeof shelters!=="undefined")   /* 遮蔽近表 (A300): 雪/雨/落叶共用 */
    sheltersNear(player.position.x,player.position.z,82,shelters,__shelterNear);
  if(leafPts.visible&&_pStep){   /* 落叶粒子手机隔帧 (A170) */
    var lp=leafPts.geometry.attributes.position;
    leafPts.position.set(player.position.x,0,player.position.z);
    for(var li2=0;li2<lp.count;li2++){
      /* 落叶跟风走: 阵风过来整片往东偏南卷, 落得也慢些 (被风托着) */
      var oldLy=lp.getY(li2);
      var ly=oldLy-leafVel[li2]*_pDt*(1-.3*Math.min(1,wind));
      var lx2=lp.getX(li2)+Math.sin(elapsed*1.7+li2)*_pDt*1.3+_pDt*(.3+wind*2.6);
      var lz2=lp.getZ(li2)+_pDt*wind*.9;
      if(lx2>78)lx2=-78;
      if(lz2>78)lz2=-78;
      /* 落台面 (A273): 以前落叶只认地面 .15, 落进绿篱/
         花坛/乒乓台/车顶整片沉进去。现在查落点高度表
         (A269, 局部坐标加玩家位置换世界坐标), 落到台面
         就回高处再来; 台下飘进去的不误收 */
      var leafLanded=ly<.15||(ly<1.85&&typeof surfaceTopAt==="function"&&
        particleCrossedSurface(oldLy,ly,
          surfaceTopAt(player.position.x+lx2,player.position.z+lz2).y,.15));
      /* 落叶不穿屋顶 (A300): 飘进楼/棚体积的叶子换个地方重新落,
         不在走廊和棚底下冒出来; 棚下地面吹进来的也一并回收 */
      if(!leafLanded&&precipUnderShelter(ly,
          shelterTopAt(player.position.x+lx2,player.position.z+lz2,__shelterNear))){
        leafLanded=true; lx2=(Math.random()-.5)*150; lz2=(Math.random()-.5)*150;
      }
      lp.setY(li2,leafLanded?14+Math.random()*5:ly);
      lp.setX(li2,lx2);
      lp.setZ(li2,lz2);
    }
    lp.needsUpdate=true;
  }
  for(var _mdi=0;_mdi<medals.length;_mdi++){var _md=medals[_mdi];
    if(!_md.got&&Math.hypot(_md.def.x-camera.position.x,_md.def.z-camera.position.z)<(IS_PHONE?95:150)){
      _md.g.rotation.y=elapsed*1.6+_mdi;
      _md.g.position.y=1.7+Math.sin(elapsed*2.2+_mdi*1.3)*.22}}   /* A153: 远处纪念章不转, 省矩阵更新 */
  if(marker.visible)marker.userData.ring.scale.setScalar(1+Math.sin(elapsed*3.4)*.14);
  if(precipVisible(snow,_inFx)&&_pStep){   /* A158 教室里不下雪; A170 手机隔帧算 */
    var sp=snowPts.geometry.attributes.position;
    snowPts.position.set(player.position.x,0,player.position.z);
    for(var j=0;j<sp.count;j++){
      var y=sp.getY(j)-snowVel[j]*_pDt;
      /* 雪跟风斜飘: 阵风时整片往东偏南压过去, 不再直上直下 */
      var sx2=sp.getX(j)+Math.sin(elapsed*1.4+j)*_pDt*1.1+_pDt*wind*2.4;
      var sz2=sp.getZ(j)+_pDt*wind*.85;
      if(sx2>78)sx2=-78;
      if(sz2>78)sz2=-78;
      /* 雪落屋顶/棚顶回收 (A300): 以前整片穿进走廊和楼里,
         车棚雨棚牌坊底下照样下; 落到遮蔽顶面就回高处再来 */
      if(y<0||precipUnderShelter(y,shelterTopAt(
          player.position.x+sx2,player.position.z+sz2,__shelterNear)))y=46;
      sp.setY(j,y); sp.setX(j,sx2); sp.setZ(j,sz2);
    }
    sp.needsUpdate=true;
  }
  updateNPCs(dt);
  updatePatrol(dt); if(typeof updateDormCheck==="function")updateDormCheck(dt); if(typeof updateNightEvent==="function")updateNightEvent(dt); updateYue(dt); updateFriends(dt); if(!paused)updateBall(dt);   /* 暂停时球停在半空, 不在面板后进筐结算 (A215, 计时跑同规矩) */
  updateGate(dt);
  if(rainPts.visible&&_pStep){   /* 雨粒子手机隔帧 (A170) */
    var rp=rainPts.geometry.attributes.position;
    rainPts.position.set(player.position.x,0,player.position.z);
    for(var rj=0;rj<rp.count;rj++){
      var ry2=rp.getY(rj)-26*_pDt;
      /* 雨被风吹斜: 下雨风最劲, 雨线整片往东偏南斜着砸 */
      var rx3=rp.getX(rj)+_pDt*wind*6.5;
      var rz3=rp.getZ(rj)+_pDt*wind*2.3;
      if(rx3>68)rx3=-68;
      if(rz3>68)rz3=-68;
      /* 雨落屋顶/棚顶回收 (A300): 躲进车棚雨棚连廊真能躲雨,
         雨线不再穿顶砸进来 */
      if(ry2<0||precipUnderShelter(ry2,shelterTopAt(
          player.position.x+rx3,player.position.z+rz3,__shelterNear)))ry2=44;
      rp.setY(rj,ry2); rp.setX(rj,rx3); rp.setZ(rj,rz3);
    }
    rp.needsUpdate=true;
  }
  if(typeof updateDuskLamps==="function")updateDuskLamps(dt);     /* 入夜路灯逐盏起辉/窗灯逐间亮 (室内也算: 出楼窗灯是对的) */
  if(typeof updateThunder==="function")updateThunder(dt);       /* 夏日雷阵雨 (A57, 闪光雷声室内也要) */
  if(typeof updateWetPrints==="function")updateWetPrints(dt);   /* 湿脚印蒸发 (A335, 室内走廊里的也要干) */
  /* 室外活校园整组 (A158): 室内看不见就整组停算, 出楼续上; 室外
     手机锚点 170m 外的大件整组跳过。次要环境隔帧规则不变。 */
  if(outdoorFxActive(_inFx)){
    __secondaryFx("updateRainFx",dt,0);
    __secondaryFx("updateSkyFx",dt,1);          /* 雨后彩虹 + 云影飘过地面 */
    __secondaryFx("updateSnowPrints",dt,0);     /* 雪地脚印淡出 */
    if(typeof updateTraffic==="function"&&!__fxFar(150,8,210))updateTraffic(dt);   /* 凤台路车流 (A42) */
    __secondaryFx("updateButterflies",dt,1);    /* 春夏花坛蝴蝶 (A42) */
    if(typeof updatePigeons==="function"&&!__fxFar(100,8,170))updatePigeons(dt);   /* 行政广场鸽群 (A43) */
    if(typeof updatePickup==="function"&&!__fxFar(-83,13,170))updatePickup(dt);   /* 篮球场半场3v3 (A44) */
    else if(typeof __crowdPick!=="undefined")__crowdPick.length=0;   /* 远距停算撤身体圈, 不留冻结的影子推同学 (A240) */
    __secondaryFx("updateLaundry",dt,0);        /* 宿舍阳台晾衣 (A45) */
    if(typeof updateCat==="function"&&
       !(typeof __cat!=="undefined"&&__cat&&__fxFar(__cat.x,__cat.z,170)))
      updateCat(dt);                            /* 校园橘猫 (A46, 跟人时离人近照常算) */
    __secondaryFx("updateSteam",dt,1);          /* 食堂蒸汽 (A47) */
    if(typeof updateSweeper==="function"&&!__fxFar(100,8,170))updateSweeper(dt);   /* 保洁大爷扫广场 (A48) */
    else if(typeof __sweeper!=="undefined"&&__sweeper&&
       typeof __setPersonAttached==="function"){
      /* 传送/进楼后停算的大爷若还挂在场景里, 60 个部件照样逐帧遍历;
         摘出去, 回广场 updateSweeper 按距离重新挂回 (A158) */
      __setPersonAttached(__sweeper.g,false);
      for(var _spi=0;_spi<__sweeper.props.length;_spi++)__sweeper.props[_spi].visible=false;
    }
    __secondaryFx("updateFireflies",dt,0);      /* 夏夜萤火虫 (A51) */
    __secondaryFx("updateFrost",dt,1);          /* 冬晨霜 (A52) */
    __secondaryFx("updateFluff",dt,0);          /* 春日飘絮 (A56) */
    /* 小生物自适应降频: 流畅时分两组, 卡时分三/四组, 主菜单直接四组;
       每组 dt 按组数放大, 移动速度不变, 只是更新率降下来。 */
    if(!__ambList)__ambList=["updateDragonflies","updateSparrows","updateSwallows","updateSnowmen","updateBats","updateSnails","updateDew","updateEaveDrips","updateAcDrips","updateGlassGlint","updateGeese","updateIcicles","updateBees","updateMagpies","updateLeafDevils","updateLampMidges","updateDoves","updateCicadaShells","updateCrows","updateHoopoes","updateWagtails","updatePeckers","updateHoppers","updateGroundMist","updateOwls","updateLadybugs","updateCrickets","updateWhitewash","updateAnts","updateWorms","updateSnowDrops","updateNests","updateWebs","updateGeckos","updateMeteors","updateMantises","updateShrooms","updateHedgehogs","updateDapple","updateKatydids","updateDandelions","updateMosquitoes","updateMeltDrips","updateShimmer","updatePetalsSimple","updateFrostPanes","updateMilkyWay"].map(function(n){
      return typeof window[n]==="function"?window[n]:null}).filter(Boolean);
    var __ambDiv=ambientDivisor(mode,window.__perf?window.__perf.p50:0,LOWGPU,IS_PHONE);
    window.__ambDiv=__ambDiv;
    __ambFrame=(__ambFrame+1)%__ambDiv;
    for(var __ai=__ambFrame;__ai<__ambList.length;__ai+=__ambDiv)__ambList[__ai](dt*__ambDiv);
  }else if(typeof __crowdPick!=="undefined")__crowdPick.length=0;   /* 进楼整组停算, 3v3 身体圈一并撤 (A240) */
  labLights.visible=typeof labExamNow==="function"&&labExamNow(mode,(typeof campaignDay==="function")?campaignDay().exam:null,timeMin); /* A481 灯跟考试日走, 上午场也亮 */
  bLight.visible=!!(indoor&&indoor.mode==="building");   /* 室外不带这盏点光源进着色器 */
  if(window.__classClock&&Math.floor(timeMin)!==window.__clkMin){
    window.__clkMin=Math.floor(timeMin); window.__classClock();
    if(boardRedraw)boardRedraw();   /* 前黑板本节科目/倒计时跟着走 */
  }
  /* 大课间跑操方阵 (04a): 室内/手机离操场 215m 外整组停算 (A158),
     回到能看见的距离 updateRunGroup 先按作息定显隐再画, 不留僵尸方阵 */
  if(outdoorFxActive(_inFx)&&
     !farFxSkip(IS_PHONE,mode,Math.hypot(player.position.x+83,player.position.z+80),215))
    updateRunGroup(dt);
  else if(typeof runGroup!=="undefined"&&runGroup){
    runGroup.visible=false;
    if(typeof __crowdRun!=="undefined")__crowdRun.length=0;   /* 停算撤身体圈, 不留冻结方阵推同学 (A240) */
  }
  if(_inFx&&typeof __sweeper!=="undefined"&&__sweeper&&
     typeof __setPersonAttached==="function"){
    __setPersonAttached(__sweeper.g,false);
    for(var _spi=0;_spi<__sweeper.props.length;_spi++)__sweeper.props[_spi].visible=false;
  }

  if(mode==="menu"){
    /* A256 主菜单实景镜头(GTA式): 四个机位轮换缓推+淡入淡出, 不再单机位来回晃。
       机位都取已确证地标: 行政广场全景/东校门中轴/立德楼院落/操场。
       菜单压左侧, 镜头主体偏右; 桌面鼠标轻微视差。减少动态时定格第一机位。 */
    for(var _lsi=0;_lsi<labelSprites.length;_lsi++)
      if(labelSprites[_lsi].visible)labelSprites[_lsi].visible=false;
    var _still=__reducedMotion&&__reducedMotion.matches;
    var _shots=[
      {a:[142,24,62],b:[128,20,52],look:[38,11,-18]},
      {a:[152,5.5,30],b:[138,4.2,22],look:[64,9,6]},
      {a:[76,4.5,-24],b:[64,3.6,-33],look:[26,12,-66]},
      {a:[-14,17,-6],b:[-26,14,-16],look:[-83,2,-80]}];
    var _dur=9,_t=_still?0:elapsed,_idx=Math.floor(_t/_dur)%_shots.length,
        _k=_still?.35:(_t%_dur)/_dur,_e=_k*_k*(3-2*_k),_sh=_shots[_idx];
    var _par=window.__menuPar;
    if(_par&&!_still){_par.x+=(_par.tx-_par.x)*Math.min(1,dt*2.2);
      _par.y+=(_par.ty-_par.y)*Math.min(1,dt*2.2)}
    camera.position.set(
      _sh.a[0]+(_sh.b[0]-_sh.a[0])*_e+(_par?_par.x*3:0),
      _sh.a[1]+(_sh.b[1]-_sh.a[1])*_e+(_par?_par.y*1.6:0),
      _sh.a[2]+(_sh.b[2]-_sh.a[2])*_e);
    camera.lookAt(_sh.look[0],_sh.look[1],_sh.look[2]);
    var _fade=$("menuFade");
    if(_fade){var _ft=_still?0:Math.min(_t%_dur,_dur-(_t%_dur));
      _fade.style.opacity=_ft<.7?String((1-_ft/.7)*.92):"0"}
    __zoneLOD();   /* 主菜单也剔远处同学 (A150), 焦点是环绕镜头 */
    return;
  }
  if(paused)return;

  /* input vector */
  var ix=0,iz=0;
  if(keys["w"]||keys["arrowup"])iz-=1;
  if(keys["s"]||keys["arrowdown"])iz+=1;
  if(keys["a"]||keys["arrowleft"])ix-=1;
  if(keys["d"]||keys["arrowright"])ix+=1;
  ix+=joyVec.x; iz+=joyVec.y;
  var len=Math.hypot(ix,iz); if(len>1){ix/=len;iz/=len;len=1}
  var running=keys["shift"]||runToggle||len>.92; /* A521 摇杆推满=跑, 无单独疾跑键 */
  if(len>.08&&pose){pose=null; if(player.position.y<groundY())player.position.y=groundY();
    player.userData.hips.rotation.x=0; player.userData.head.rotation.x=0;
    /* 起身滑出家具 (A281): 坐/趴/躺传送进课桌椅沙发床铺, 家具
       有实体后起身陷在碰撞盒里会被两排课桌来回推。陷着才滑到
       最近净空位 (偏向推的方向), 没陷一点不动 */
    if(indoor&&indoor.mode==="room"&&typeof poseExitSpot==="function"){
      var _pes=poseExitSpot(indoorCols,player.position,
        Math.cos(yaw)*ix+Math.sin(yaw)*iz,-Math.sin(yaw)*ix+Math.cos(yaw)*iz,
        {x1:IN.x-indoor.w/2+.3,x2:IN.x+indoor.w/2-.3,
         z1:IN.z-indoor.d/2+.3,z2:IN.z+indoor.d/2-.3});
      if(_pes){player.position.x=_pes[0];player.position.z=_pes[1]}
    }}
  var _spdF=len>.08?Math.pow(len,1.04):len; /* A515 推量控速更跟手 */   /* 摇杆曲线 (A178 收一档): 轻推慢挪好控制, 不用顶满才走得动 (键盘len=1不受影响) */
  var speed=(running?(indoor?6.0:7.4):2.7)*_spdF*moveMul*(flying?4.2:1);
  if(window.__limpUntil&&elapsed<window.__limpUntil)speed*=.52;   /* 摔伤一瘸一拐 */
  if(airborne&&window.__fallFromY==null)window.__fallFromY=player.position.y;
  if(airborne)window.__fallFromY=Math.max(window.__fallFromY||0,player.position.y);   /* 真人快走/跑, 路才有真实长度 */
  if(camMode===0&&observing&&!flying)speed=Math.min(speed,1.7*len);
  if(window.__procLocoOn&&!flying&&(typeof rigTrial==="undefined"||rigTrial.on)&&
     typeof procStairInfo==="function"&&procStairInfo()){
    speed=Math.min(speed,procStairSpeedCap()*len);   /* A479: 楼梯也能跑, 上限 2.24 保证落脚规划跟得上一步两级踩踏面中心 */
  }   /* 举着望远镜只能慢慢挪, Shift 也不冲 */
  if(mode==="gao"&&stats.fatigue>86&&!flying)speed*=.72;
  var _fwdX=-Math.sin(yaw), _fwdZ=-Math.cos(yaw), _rgtX=Math.cos(yaw), _rgtZ=-Math.sin(yaw);
  var mx=(_rgtX*ix-_fwdX*iz), mz=(_rgtZ*ix-_fwdZ*iz);
  /* GTA式移动惯性只给第三人称(越肩跟随): 起步加速、松手滑步停、空中保留动量;
     近景过肩/第一人称/高空俯瞰和飞行保持原来的即时移动, 一点不动 */
  var _gta=(camMode===0&&!flying&&!pose);
  var _px0=player.position.x, _pz0=player.position.z, _turnDiff=0;
  if(lastPX!=null&&Math.hypot(_px0-lastPX,_pz0-lastPZ)>4){moveVel.x=0;moveVel.z=0}  /* 传送/进门/剧情挪位后不带旧动量滑出去 */
  if(typeof __ride!=="undefined"&&__ride.bike){rideMove(dt,ix,iz,running)}
  else if(len>.08){
    var target=Math.atan2(mx,mz), diff=((target-player.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
    _turnDiff=diff;
    if(_gta){
      var _dvx=mx/len*speed, _dvz=mz/len*speed;      /* 期望速度: 摇杆推多少走多快(线性) */
      var _k=airborne?1.4:(running?7.6:10.5); /* A515 起步响应 */          /* 空中几乎改不了向, 跳出去的动量带到底 */
      if(!airborne&&moveVel.x*_dvx+moveVel.z*_dvz<0)_k*=1.9;   /* 急转身先刹再转 */
      if(indoor)_k*=1.55;                            /* 室内空间小, 起停更跟手不撞墙 */
      var _a=1-Math.exp(-dt*_k), _ovx=moveVel.x, _ovz=moveVel.z;
      moveVel.x+=(_dvx-moveVel.x)*_a; moveVel.z+=(_dvz-moveVel.z)*_a;
      accelLeanS=__leanFromAccel(_ovx,_ovz,dt,accelLeanS);
      moveCollide(player.position,moveVel.x*dt,moveVel.z*dt);   /* 分步碰撞 (A235): 高速不穿墙 */
    }else{
      moveVel.x=0; moveVel.z=0; accelLeanS=0;
      moveCollide(player.position,mx*speed*dt,mz*speed*dt);
    }
    if(!(camMode===0&&observing))   /* 举镜时人不转向移动方向, 始终面朝看的方向挪步 */
      player.rotation.y+=diff*Math.min(1,dt*(camMode===0?(running?7.4:10.5)*(Math.abs(diff)>2.4?1.8:1):13)); /* A515 转身跟手 */  /* 第三人称转身带弧线; 掉头时转快些不拖 */
    if(mode==="gao"&&running)stats.fatigue=Math.min(100,stats.fatigue+dt*.55);
  }else if(_gta&&(Math.abs(moveVel.x)>.02||Math.abs(moveVel.z)>.02)){
    /* 松手滑步停: 冲刺停下要滑出约一米再站稳, 室内收得快, 空中不减速 */
    var _k2=airborne?.35:(indoor?12:9.5); /* A515 松手停得利落 */
    var _a2=1-Math.exp(-dt*_k2), _ovx2=moveVel.x, _ovz2=moveVel.z;
    moveVel.x+=(0-moveVel.x)*_a2; moveVel.z+=(0-moveVel.z)*_a2;
    accelLeanS=__leanFromAccel(_ovx2,_ovz2,dt,accelLeanS);
    moveCollide(player.position,moveVel.x*dt,moveVel.z*dt);   /* 滑步停同样分步 (A235) */
    if(Math.hypot(moveVel.x,moveVel.z)<.05){moveVel.x=0;moveVel.z=0}
  }else{
    if(!_gta){moveVel.x=0;moveVel.z=0}
    accelLeanS*=Math.exp(-dt*6);
  }
  /* 实测速度(碰撞后): 动画/摆动/FOV都跟真实脚步走, 贴墙跑不再原地踏步 */
  var _actRaw=Math.min(9,Math.hypot(player.position.x-_px0,player.position.z-_pz0)/Math.max(dt,.001));
  actSpdS+=((_gta?_actRaw:0)-actSpdS)*(1-Math.exp(-dt*10));
  lastPX=player.position.x; lastPZ=player.position.z;
  if(camMode===0&&observing&&!pose&&!flying)   /* 举镜朝向: 人面朝看的方向, 站着转鼠标人也跟着转 */
    player.rotation.y+=angDiff(yaw+Math.PI,player.rotation.y)*Math.min(1,dt*10);
  var _leanTgt=(_gta&&!observing)?Math.max(-1,Math.min(1,_turnDiff))*Math.min(1,actSpdS/5)*-.09:0;
  turnLeanS+=(_leanTgt-turnLeanS)*Math.min(1,dt*6);   /* 转弯往弯心侧倾, 停下回正 */
  if(flying){
    var vy=((keys[" "]||flyUp)?12:0)-((keys["c"]||flyDown)?12:0);
    player.position.y=Math.max(indoor?0:1,Math.min(indoor?3.2:95,player.position.y+vy*dt));
    airborne=false; velY=0;
  }else if(jumpAnim.pre>0&&!airborne){
    jumpAnim.pre-=dt;
    if(jumpAnim.pre<=0){velY=jumpAnim.held?5.0:3.35; airborne=true; jumpAnim.airT=0; takeoffSound()}
    /* 按住跳约0.8m: 绿篱花坛白矮墙都上得去; 轻点松手只小跳约0.35m */
  }else if(airborne){
    jumpAnim.airT+=dt;
    if(jumpAnim.coyote>0)jumpAnim.coyote-=dt;
    if(jumpAnim.buffer>0)jumpAnim.buffer-=dt;
    player.position.y+=velY*dt;
    velY-=(velY>1.2?15.5:(velY>-1.2?12.5:21))*dt;   /* 上升利落/顶点微滞空/下落加速, 跳跃弧线有重量感不飘 */
    var _gy=groundY();
    /* 还在往上跳时不提前粘到台面, 到顶附近才落上去 (攀绿篱的手感);
       脚下表面比人高出一大截时不许吸附上去 (楼梯间跳跃穿模) */
    if(_gy-player.position.y<=.38&&player.position.y<=_gy&&(velY<=1.6||_gy-player.position.y<.12)){
      jumpAnim.landAmt=Math.max(.35,Math.min(1,Math.abs(velY)/6.5));
      jumpAnim.landDur=.20+.16*jumpAnim.landAmt;      /* 落地缓冲: 跌得越狠蹲得越深越久 */
      jumpAnim.land=jumpAnim.landDur;
      if(window.__fallFromY!=null&&window.__fallFromY-_gy>4.2){
        window.__limpUntil=elapsed+22;
        landmarkCaption("","落地没站稳，脚踝扭了——一瘸一拐走一会儿。现实里跳楼真会摔坏，别学");
        if(window.__fallFromY-_gy>7.5)
          toast("老师惊呼","「谁从楼上跳下来的？！」同学围过来，老师跑过来扶你去医务室。",true);
        stats.mood=Math.max(0,stats.mood-5); renderStats();
      }
      window.__fallFromY=null;
      player.position.y=_gy; airborne=false; velY=0;
      if(jumpAnim.buffer>0){var _held=jumpAnim.held; startJump(); jumpAnim.held=_held}
    }
  }else if(!pose&&!(indoor&&indoor.mode==="building")){
    var _g2=groundY(), _d=_g2-player.position.y;
    if(_d<-.72){airborne=true; velY=0; jumpAnim.kind="fall"; jumpAnim.variant=0;
      jumpAnim.airT=0; jumpAnim.coyote=.12; jumpAnim.mirror=false; jumpAnim.held=false}   /* 从看台/舞台/阶梯台边走空, 落下去 */
    else player.position.y+=Math.max(-dt*9,Math.min(dt*9,_d));  /* 台阶路缘逐级跟脚 (室内外同一套) */
  }
  if(typeof crowdPushPlayer==="function")crowdPushPlayer();   /* 整队人群实体 (A239): 移动完再推, 方阵/3v3 的人不留一帧穿身 */
  if(typeof crowdPushNPCs==="function")crowdPushNPCs();       /* 同学同样不穿整队 (A240) */
  if(typeof trafficPushPeople==="function")trafficPushPeople(); /* 车身实体: 停着的车也挡人 (A242) */
  /* 方向步态输入: 实际速度相对朝向分解 (举镜横移/倒退、转身弧线里侧步) */
  var _vx=_gta?moveVel.x:(len>.08?mx*speed:0), _vz=_gta?moveVel.z:(len>.08?mz*speed:0);
  var _vm=Math.hypot(_vx,_vz);
  if(_vm>.15){var _ry=player.rotation.y;
    player.userData.wantDirF=(_vx*Math.sin(_ry)+_vz*Math.cos(_ry))/_vm;
    player.userData.wantDirS=(-_vx*Math.cos(_ry)+_vz*Math.sin(_ry))/_vm}
  var _animSpd=(typeof __ride!=="undefined"&&__ride.bike)?0:
    _gta?Math.min(8,actSpdS/Math.max(moveMul,1))
                          :(len>.08?Math.min(8,speed/Math.max(moveMul,1)):0);
  animatePerson(player,_animSpd,dt,airborne||flying);
  if(typeof updateRigTrial==="function")updateRigTrial(dt,_animSpd,airborne&&!flying);   /* 绑骨试验: 同一速度信号混合动作 */
  if(typeof rideUpdate==="function")rideUpdate(dt);   /* A516 骑行姿势/车轮/老师反应 */
  updateFootsteps(_animSpd);   /* 脚步声跟步态相位走, 脚落地才响 */
  applyPose();
  if(_gta&&!pose){   /* 起步前倾/刹车后仰+转弯侧倾, 只叠在第三人称的主角身上 */
    var _pu=player.userData;
    if(_pu.torso){_pu.torso.rotation.z+=turnLeanS; _pu.torso.rotation.x+=accelLeanS}
    _pu.hips.rotation.z+=turnLeanS*.55;
  }
  /* 跳跃蓄力/落地: 下蹲-伸展与落地吸震, 叠在走跑姿势上连续过渡, 按套别分深浅:
     原地跳深蹲双脚落; 跑跳/冲刺单脚点地浅蹲, 落地前后脚错开顺势往前跑;
     走空跌落双脚深吸震。 */
  if(!pose&&!flying&&(jumpAnim.pre>0||jumpAnim.land>0)){
    var _ju=player.userData, _js=0, _jk=jumpAnim.kind;
    var _deep=_jk==="stand"?1:(_jk==="fall"?.95:(_jk==="run"?.52:.36));
    if(jumpAnim.pre>0)_js=Math.sin((1-jumpAnim.pre/Math.max(jumpAnim.preDur,.01))*Math.PI*.5)*_deep;
    else{jumpAnim.land-=dt; var _lp=1-Math.max(0,jumpAnim.land)/Math.max(jumpAnim.landDur,.01);
      _js=Math.sin(Math.min(1,_lp)*Math.PI)*jumpAnim.landAmt*(_jk==="sprint"?.62:_jk==="run"?.78:1)}
    if(_js>.01){
      var _stag=(jumpAnim.land>0&&(_jk==="run"||_jk==="sprint"))?1:0;  /* 跑动落地错步 */
      _ju.hips.position.y-=.17*_js;
      var _stL=_stag?(jumpAnim.mirror?.95:.42):.85, _stR=_stag?(jumpAnim.mirror?.42:.95):.85;
      _ju.kneeL.rotation.x+=_stL*_js;
      _ju.kneeR.rotation.x+=_stR*_js;
      _ju.legL.rotation.x-=(_stag?(jumpAnim.mirror?.10:.52):.38)*_js;
      _ju.legR.rotation.x-=(_stag?(jumpAnim.mirror?.52:.10):.38)*_js;
      if(_ju.ankleL){_ju.ankleL.rotation.x-=.3*_js; _ju.ankleR.rotation.x-=.3*_js}
      if(_ju.torso)_ju.torso.rotation.x+=(_stag?.38:.30)*_js;
      _ju.hips.rotation.x+=.16*_js;
      if(jumpAnim.pre>0&&_jk!=="stand"){
        if(jumpAnim.mirror){_ju.armL.rotation.x+=.70*_js; _ju.armR.rotation.x-=.85*_js}
        else{_ju.armL.rotation.x-=.85*_js; _ju.armR.rotation.x+=.70*_js}   /* 跑跳蓄力: 摆臂一前一后, 跟镜像走 */
      }else{
        var _armBack=jumpAnim.pre>0?.75:-.55;         /* 原地蓄力双臂后摆, 落地前伸找平衡 */
        _ju.armL.rotation.x+=_armBack*_js; _ju.armR.rotation.x+=_armBack*_js;
      }
      _ju.armL.rotation.z-=.28*_js; _ju.armR.rotation.z+=.28*_js;
      if(_ju.head)_ju.head.rotation.x-=.14*_js;
    }
  }
  /* 举望远镜: 双手把镜子从胸前举到眼前, 肘子向外张; 松开右键顺势放下 */
  if(camMode===0&&!pose&&!flying){
    var _bu=player.userData;
    if(binoAmt>.01){
      _bu.armL.rotation.x+=(-1.82-_bu.armL.rotation.x)*binoAmt;
      _bu.armR.rotation.x+=(-1.82-_bu.armR.rotation.x)*binoAmt;
      _bu.armL.rotation.z+=(-.58-_bu.armL.rotation.z)*binoAmt;
      _bu.armR.rotation.z+=( .58-_bu.armR.rotation.z)*binoAmt;
      _bu.elbowL.rotation.x+=(-2.18-_bu.elbowL.rotation.x)*binoAmt;
      _bu.elbowR.rotation.x+=(-2.18-_bu.elbowR.rotation.x)*binoAmt;
    }
    binoProp.visible=binoAmt>.04;
    if(binoProp.visible){
      binoProp.position.set(0,-.30+.405*binoAmt,.17-.035*binoAmt);
      var _bs=Math.min(1,.35+binoAmt*.85); binoProp.scale.setScalar(_bs);
    }
  }else binoProp.visible=false;
  updateRace(dt);
  checkThresholds(dt); updateOutdoorDoors(dt);

  /* camera */
  sprintAmt+=(((camMode===0&&!flying&&!observing&&actSpdS>4.6)?1:0)-sprintAmt)*Math.min(1,dt*3.2);  /* 跟实测速度: 加速到位镜头才拉开, 滑停时慢慢收回 */
  binoAmt+=(((camMode===0&&observing&&!flying&&!pose)?1:0)-binoAmt)*(1-Math.exp(-dt*6.5));   /* 举镜/放下约半秒, 不瞬切 */
  var _vk=1-Math.exp(-dt*6);
  velS.x+=((_gta?moveVel.x:(len>.08?mx*speed:0))-velS.x)*_vk;
  velS.z+=((_gta?moveVel.z:(len>.08?mz*speed:0))-velS.z)*_vk;
  if(wasAirborne&&!airborne&&!flying)landSound(jumpAnim.landAmt||.5);   /* 落地砸地声, 四种视角都听得见 */
  if(camMode===0&&wasAirborne&&!airborne&&!flying)landDip=.17*camFxScale(__reducedMotion&&__reducedMotion.matches);   /* 落地镜头下沉一下再回弹 */
  wasAirborne=airborne;
  landDip*=Math.exp(-dt*7);
  /* 奔跑摆动幅度平滑进出, 四种视角共用 */
  var _moving=(camMode===0?actSpdS>.45:len>.08)&&!flying;
  /* 摆动只给默认第三人称(越肩跟随), 幅度/步频跟实测速度走, 其他视角不动 */
  swayAmt+=(((camMode===0&&_moving)?(.016+.034*Math.min(1,actSpdS/7))*(1-binoAmt*.9)*camFxScale(__reducedMotion&&__reducedMotion.matches):0)-swayAmt)*Math.min(1,dt*5);  /* 举镜时步伐摆动收住, 只剩手持呼吸晃 */
  if(camMode===0&&_moving)bobPhase+=dt*(6.2+actSpdS*.66);
  if(firstPerson){
    var _eyeY=player.position.y+eyeHeightFor(playerHCm());   /* 眼高跟捏的身高走 (A108) */
    camera.position.set(player.position.x,_eyeY,player.position.z);
    camera.lookAt(player.position.x+_fwdX*Math.cos(pitch-.3),_eyeY-Math.sin(pitch-.3)*1.4,player.position.z+_fwdZ*Math.cos(pitch-.3));
    setDof(0);
  }else{
    /* 镜头朝向平滑跟随输入朝向: 拖动转身时镜头滞后半拍再追上 (GTA手感);
       传送/进门角度跳变时直接吸附, 不甩一圈 */
    if(camMode!==0||camYaw==null||Math.abs(angDiff(yaw,camYaw))>1.2||indoor){camYaw=yaw;camPitchS=pitch}
    else{
      camYaw+=angDiff(yaw,camYaw)*(1-Math.exp(-dt*(7+binoAmt*2)));   /* 举镜转头带一点镜筒的重量感 */
      camPitchS+=(pitch-camPitchS)*(1-Math.exp(-dt*8));
    }
    /* 冲刺赶路时久未手动转镜, 俯仰慢慢回到赶路机位 (GTA式自动回正, 只动俯仰不动朝向) */
    if(camMode===0&&!indoor&&len>.08&&running&&iz<-.45&&!drag&&!observing&&
       performance.now()/1000-camManualAt>2.5)
      pitch+=(.22-pitch)*Math.min(1,dt*.55);
    /* GTA式镜头自动回身后: 朝前跑一阵子没手动转镜, 镜头慢慢绕回移动方向正后方;
       一动鼠标/拖动就重新计时, 绝不跟玩家抢镜头。横移/倒退时不回正。 */
    if(camMode===0&&!indoor&&_gta&&actSpdS>2.2&&iz<-.3&&!drag&&!observing&&
       performance.now()/1000-camManualAt>2.8){
      var _yd=angDiff(Math.atan2(-moveVel.x,-moveVel.z),yaw);
      if(Math.abs(_yd)<1.25)yaw+=_yd*Math.min(1,dt*.38);
    }
    var _effDist=camDist, _effPitch=camPitchS, _shoulder=0;
    if(camMode===0){
      if(indoor){_shoulder=.3; _effDist=Math.min(camDist,5.6)}
      else{_shoulder=.62+sprintAmt*.16;   /* 冲刺时人物更靠左下, 前方路展开更多 */
        _effDist=Math.max(3.4,Math.min(7.6,3.4+(camDist-5)*.3))+sprintAmt*1.15;  /* 冲刺镜头拉远 */
        _effPitch=Math.max(-.06,camPitchS*.55-sprintAmt*.05)}   /* 机位压低到肩高附近, 人物在画面左下 */
    }
    if(indoor&&indoor.mode==="building"&&bState){
      var _plx=player.position.x-IN.x, _plz=player.position.z-IN.z;
      if(_plx>bState.W/2-.5||_plx<-bState.W/2+.5||Math.abs(_plz)>bState.D/2+.4)
        _effDist=Math.min(_effDist,2.9);   /* 楼梯间/连廊窄: 镜头收近, 不钻进梯段和柱子 */
    }
    if(camMode===0&&binoAmt>.01){   /* 望远镜: 镜头从越肩一路推到眼前, 人物退到镜筒后面 */
      _effDist+=(.04-_effDist)*binoAmt;
      _shoulder+=(0-_shoulder)*binoAmt;
      _effPitch+=(0-_effPitch)*binoAmt;
    }
    if(camMode===1){_effDist=3.4; _effPitch=Math.max(.02,pitch*.7); _shoulder=.85}     /* 近景过肩 */
    else if(camMode===3){_effDist=26; _effPitch=Math.max(camPitchS,.92); _shoulder=0}      /* 高空俯瞰 */
    /* 第三人称镜头高度滞后跟随: 跳跃/下台阶时人不带着镜头一起窜, 上下楼梯平滑过渡 */
    if(camMode!==0||camYS==null||Math.abs(player.position.y-camYS)>2.6)camYS=player.position.y;
    else camYS+=(player.position.y-camYS)*(1-Math.exp(-dt*(player.position.y>camYS?5.5:3.6)));
    var _focusY=camMode===0?camYS:player.position.y;
    var cp=Math.cos(_effPitch);
    if(!__camWant)__camWant=new THREE.Vector3();
    var want=__camWant;
    want.set(
      player.position.x+Math.sin(camYaw)*cp*_effDist+Math.cos(camYaw)*_shoulder,
      _focusY+Math.sin(_effPitch)*_effDist+(camMode===3?1.5:1.42+(camMode===0?binoAmt*.19:0)),  /* 举镜时升到眼高 */
      player.position.z+Math.cos(camYaw)*cp*_effDist-Math.sin(camYaw)*_shoulder);
    want.y=Math.max(1.1,want.y);
    if(!indoor&&typeof colliders!=="undefined"){
      /* 室外镜头避障 (A236): 人到镜头之间有楼/墙/树干就把镜头拉到
         障碍前面。拉近只认墙面 (camPullT), 不再有 1.5 米最小退距
         把镜头推穿墙; 低台阶/花坛 (h 小) 镜头在上方越过, 不拉近。 */
      var _ox=player.position.x, _oz=player.position.z, _oy=player.position.y+1.55;
      var _dx=want.x-_ox, _dz=want.z-_oz, _dy=want.y-_oy, _best=1;
      var _camCols=colliderCandidates(Math.min(_ox,want.x),Math.min(_oz,want.z),
        Math.max(_ox,want.x),Math.max(_oz,want.z));
      for(var _ci=0;_ci<_camCols.length;_ci++){
        var _c=_camCols[_ci];
        if(_ox>_c.x1-.2&&_ox<_c.x2+.2&&_oz>_c.z1-.2&&_oz<_c.z2+.2)continue; /* 人站在其上/其内 */
        var _t0=camRayBoxT(_ox,_oz,_dx,_dz,_c);
        if(_t0<0||_t0>=_best)continue;
        var _top=(_c.h!=null?_c.h+.25:40);
        if(_oy+_dy*_t0>_top)continue;              /* 镜头从障碍上方越过 */
        if(_c.yb!=null&&_oy+_dy*_t0<_c.yb-.05)continue;   /* 镜头从牌面底下过 (A283) */
        _best=_t0;
      }
      if(_best<1){
        var _pull=camPullT(_best,Math.hypot(_dx,_dz));
        want.x=_ox+_dx*_pull; want.z=_oz+_dz*_pull;
        want.y=Math.max(_oy+_dy*_pull,player.position.y+1.15);
      }
    }
    if(indoor){                                   /* 镜头留在屋里, 不被墙挡 */
      if(indoor.mode==="building"&&bState){
        var _inBay=roomAt(player.position.x-IN.x,player.position.z-IN.z,currentLevel());
        var _tw=!_inBay&&bState.teach&&(player.position.x-IN.x<-bState.W/2+1.5||Math.abs(player.position.z-IN.z)>bState.D/2);
        if(_tw&&Math.abs(player.position.z-IN.z)>bState.D/2+.4){
          /* 连廊上: 东边是开敞院落, 镜头可以退到栏板外 (改前夹在±2m, 人堵满屏显窄) */
          want.x=Math.max(IN.x+bState.teach.bridgeX-1.85,Math.min(IN.x+bState.teach.bridgeX+1.85,want.x)   /* 镜头在栏板内侧, 柱子不挡人 */);
          want.z=Math.max(IN.z-18.6,Math.min(IN.z+18.6,want.z));
          want.y=Math.min(want.y,player.position.y+3.2);
        }else{
          var _cbay=roomAt(player.position.x-IN.x,player.position.z-IN.z,currentLevel());
          if(_cbay){
            /* 人在真房间里: 镜头钳在本间内 (旧版镜头锁走廊, 北墙整面挡室内) */
            want.x=Math.max(IN.x+_cbay.x1+.4,Math.min(IN.x+_cbay.x2-.4,want.x));
            want.z=Math.max(IN.z-bState.D/2-bState.roomDepth+.4,
              Math.min(IN.z-bState.D/2-.35,want.z));
          }else{
            /* 走廊/楼梯间: 北墙不穿; 教学楼南开敞走廊镜头可退栏板外,
               宿舍食堂等通用楼南边有柱列, 镜头退到柱外会被柱子挡满屏, 夹在走廊内 */
            want.x=Math.max(IN.x+bState.xMin+.35,Math.min(IN.x+bState.xMax-.35,want.x));
            want.z=Math.max(IN.z-bState.D/2+.32,
              Math.min(IN.z+bState.D/2+(bState.teach?1.0:-.35),want.z));
          }
          want.y=Math.min(want.y,player.position.y+2.7);
          want.y=Math.max(want.y,player.position.y+.55);
        }
      }else{
        want.x=Math.max(IN.x-indoor.w/2+.35,Math.min(IN.x+indoor.w/2-.35,want.x));
        want.z=Math.max(IN.z-indoor.d/2+.35,Math.min(IN.z+indoor.d/2-.35,want.z));   /* 南墙也是墙, 镜头不许退到墙外看墙皮 */
        /* 人贴东/西墙角时镜头被钳到贴脸 (前门角倒计时牌挡满屏): 沿墙往屋子中间滑开保持 2.1m */
        var _cdz=want.z-player.position.z;
        if(indoor.w>5&&Math.abs(player.position.x-IN.x)>indoor.w/2-1.7&&
           Math.hypot(want.x-player.position.x,_cdz)<2.1){
          var _need=Math.sqrt(Math.max(0,2.1*2.1-_cdz*_cdz));
          want.x=player.position.x+(player.position.x>=IN.x?-_need:_need);
          want.x=Math.max(IN.x-indoor.w/2+.35,Math.min(IN.x+indoor.w/2-.35,want.x));
        }
        want.y=Math.min(want.y,indoor.d>12?6.2:3.15);
      }
    }
    var baseFov=VW()<VH()*0.8?74:58;
    /* FOV动态只给默认第三人称: 基础略宽, 跑起来再打开; 其他视角保持原公式 */
    var wantFov=camMode===0?(VW()<VH()*0.8?74:60)+(indoor?6:0)+(sprintAmt*6+(_moving?2:0))*camFxScale(__reducedMotion&&__reducedMotion.matches)
                           :(indoor?baseFov+7:baseFov);
    if(camMode===0&&binoAmt>.01)wantFov+=(binoFov-wantFov)*binoAmt;   /* 望远镜拉近远景, 倍率滚轮调 */
    if(Math.abs(camera.fov-wantFov)>.05){camera.fov+=(wantFov-camera.fov)*(1-Math.exp(-dt*(4.5+binoAmt*5)));camera.updateProjectionMatrix()}
    setDof(camMode===0?.55+sprintAmt*.15:0);
    /* 被障碍拉近时跟快一点, 免得镜头在墙里多停半秒; 拉远恢复慢一点不晃 */
    var _camFar=camera.position.distanceTo(player.position)>want.distanceTo(player.position)+.6;
    camera.position.lerp(want,Math.min(1,dt*(_camFar?20:9)));
    if(indoor&&indoor.mode==="building"&&bState&&
       (roomAt(player.position.x-IN.x,player.position.z-IN.z,currentLevel())||
        !(bState.teach&&Math.abs(player.position.z-IN.z)>bState.D/2+.4))){
      var _cbay2=roomAt(player.position.x-IN.x,player.position.z-IN.z,currentLevel());
      if(_cbay2){
        camera.position.x=Math.max(IN.x+_cbay2.x1+.35,Math.min(IN.x+_cbay2.x2-.35,camera.position.x));
        camera.position.z=Math.max(IN.z-bState.D/2-bState.roomDepth+.35,
          Math.min(IN.z-bState.D/2-.35,camera.position.z));
      }else{
        camera.position.x=Math.max(IN.x+bState.xMin+.3,Math.min(IN.x+bState.xMax-.3,camera.position.x));
        camera.position.z=Math.max(IN.z-bState.D/2+.28,Math.min(IN.z+bState.D/2+(bState.teach?1.0:-.35),camera.position.z));
      }
      camera.position.y=Math.max(player.position.y+.5,Math.min(player.position.y+2.8,camera.position.y));
    }
    if(indoor&&indoor.mode==="room"){   /* 换场景第一帧镜头也得在屋里, 不从墙外飘进来 */
      camera.position.x=Math.max(IN.x-indoor.w/2+.3,Math.min(IN.x+indoor.w/2-.3,camera.position.x));
      camera.position.z=Math.max(IN.z-indoor.d/2+.3,Math.min(IN.z+indoor.d/2-.3,camera.position.z));
      camera.position.y=Math.max(.55,Math.min(indoor.d>12?6.4:3.2,camera.position.y));
    }
    binoFxUpdate();
    /* 奔跑摆动: 上下颠 + 左右晃, 幅度随速度平滑进出 */
    camera.position.y+=Math.sin(bobPhase*2)*swayAmt-landDip;
    if(camMode===0&&actSpdS<.45&&!flying)camera.position.y+=Math.sin(elapsed*1.35)*.016;  /* 站着时镜头极轻的呼吸感 */
    camera.position.x+=Math.cos(camYaw)*Math.sin(bobPhase)*swayAmt*.7;
    camera.position.z+=-Math.sin(camYaw)*Math.sin(bobPhase)*swayAmt*.7;
    if(!indoor&&typeof colliders!=="undefined"){
      /* 跟随直线切墙钳制 (A236): 绕墙角转镜头时目标点在墙外, 平滑
         跟随的直线却切进建筑——对实际镜头位置再查一遍人到镜头线段,
         切进去就当场钳回墙外, 不在墙里停半秒。 */
      var _fx=player.position.x, _fz=player.position.z, _fy=player.position.y+1.55;
      var _gx=camera.position.x-_fx, _gz=camera.position.z-_fz, _gy=camera.position.y-_fy, _gbest=1;
      var _gCols=colliderCandidates(Math.min(_fx,camera.position.x),Math.min(_fz,camera.position.z),
        Math.max(_fx,camera.position.x),Math.max(_fz,camera.position.z));
      for(var _gi=0;_gi<_gCols.length;_gi++){
        var _gc=_gCols[_gi];
        if(_fx>_gc.x1-.2&&_fx<_gc.x2+.2&&_fz>_gc.z1-.2&&_fz<_gc.z2+.2)continue;
        var _gt0=camRayBoxT(_fx,_fz,_gx,_gz,_gc);
        if(_gt0<0||_gt0>=_gbest)continue;
        var _gtop=(_gc.h!=null?_gc.h+.25:40);
        if(_fy+_gy*_gt0>_gtop)continue;
        if(_gc.yb!=null&&_fy+_gy*_gt0<_gc.yb-.05)continue;   /* 同上 (A283) */
        _gbest=_gt0;
      }
      if(_gbest<1){
        var _gpull=camPullT(_gbest,Math.hypot(_gx,_gz));
        camera.position.x=_fx+_gx*_gpull; camera.position.z=_fz+_gz*_gpull;
        camera.position.y=Math.max(_fy+_gy*_gpull,player.position.y+1.15);
      }
    }
    if(camMode===0||camMode===1)   /* 镜头到眼前/被墙逼到贴脸时人物退场, 拉开自动回来 (A236) */
      player.visible=!camPlayerHidden(Math.hypot(camera.position.x-player.position.x,camera.position.z-player.position.z),camMode===0?binoAmt:0)   /* 水平距: 镜头高出脚下 1.15 米+, 三维距永远 >.95 判不出贴脸 */
        &&(typeof drone==="undefined"||!drone);
    /* 注视点在人物前方: 人物落在画面左下, 路和建筑在右边展开 (越肩构图);
       注视点本身平滑, 转身不甩头。俯瞰仍看人。 */
    var _ahead=camMode===0?1.9+binoAmt*28:0;   /* 举镜时视线落到远处风景上, 不再盯着人物前方 */
    var _lx=player.position.x-Math.sin(camYaw)*_ahead+Math.cos(camYaw)*_shoulder*.9
            +(camMode===0?velS.x*(.16+sprintAmt*.14):0);   /* 视线朝移动方向预判, 冲刺看得更远 */
    var _lz=player.position.z-Math.cos(camYaw)*_ahead-Math.sin(camYaw)*_shoulder*.9
            +(camMode===0?velS.z*(.16+sprintAmt*.14):0);
    var _ly=(camMode===0?camYS:player.position.y)+focusYFor(playerHCm(),camMode===0?(indoor?1.45:1.42):(indoor?1.45:1.55))-landDip*.6;
    if(camMode===0&&binoAmt>.01){
      /* 望远镜俯仰: 鼠标上抬看楼顶/旗杆, 下压看操场; 手持呼吸晃, 走动时晃得更明显 */
      var _gaze=Math.max(-.62,Math.min(.68,-(camPitchS-.18)));
      var _sway=(.0035+Math.min(1,actSpdS/2)*.01)*binoAmt;
      var _sx=Math.sin(elapsed*1.13)*_sway+Math.sin(elapsed*2.71)*_sway*.4;
      var _sy=Math.sin(elapsed*.91+1.7)*_sway*.8;
      _lx+=Math.cos(camYaw)*_sx*_ahead; _lz+=-Math.sin(camYaw)*_sx*_ahead;
      _ly+=((camYS+1.61+Math.tan(_gaze+_sy)*_ahead)-_ly)*binoAmt;
    }
    if(!lookS)lookS=new THREE.Vector3(_lx,_ly,_lz);
    if(camMode!==0||lookS.distanceTo(player.position)>(camMode===0?46:7))lookS.set(_lx,_ly,_lz);
    else{
      var _lk=1-Math.exp(-dt*10);
      lookS.x+=(_lx-lookS.x)*_lk; lookS.y+=(_ly-lookS.y)*_lk; lookS.z+=(_lz-lookS.z)*_lk;
    }
    camera.lookAt(lookS.x,lookS.y,lookS.z);
    /* 转弯侧倾 + 奔跑摆动滚转, 都很小, 只给手感不晕 */
    var _lean=Math.max(-.03,Math.min(.03,angDiff(yaw,camYaw)*-.05));
    camera.rotateZ(_lean+Math.sin(bobPhase)*swayAmt*.35);
  }

  /* 手法迁移挂钩 (A500): 镜头漫游接管镜头, 地标/同行/花瓣每帧 */
  if(mode!=="menu"&&!paused){
    if(__camTour&&(typeof len!=="undefined"&&len>.12))stopCamTour();
    updateCamTour(dt);
    updateLandmarks();
    if(__scenic)npcs.forEach(function(n){n.g.visible=false});
    updateCompanion(dt);
    updatePetals(dt); /* 精细版海棠花瓣 */
    updateActAnim(dt);
    updateBodyFeel(dt);
    updateCouples(dt);
  }

  /* time */
  if(mode==="roam"){ if(manualTime)timeMin=wrapDayMinutes(timeMin+dt*.28);
    else timeMin=shanghaiNow().min; }
  else if(mode==="gao"&&!timePaused&&!dayOver){
    var dm=dt*speeds[speedIdx];
    stats.hunger=Math.min(100,stats.hunger+dm*.07);
    stats.fatigue=Math.min(100,stats.fatigue+dm*.034);
    stats.sleep=Math.max(0,stats.sleep-dm*.03);
    stats.mood=Math.max(0,Math.min(100,stats.mood-dm*.007));
    /* 分步走时间: 快进再快, 每两分钟判一次节点, 到点在附近就算赶上 */
    var left=dm, prevT=timeMin;
    while(left>0&&!dayOver){
      var step=Math.min(2,left); left-=step; timeMin+=step;
      tryTask(false);
      while(taskIdx<schedule.length&&timeMin>schedule[taskIdx].e&&!dayOver){
        var missed=schedule[taskIdx]; taskIdx++;
        if(missed.exam)onExamMissed(missed);
        else if(timeMin>leaveUntil){
          stats.mood=Math.max(0,stats.mood-3);
          if(taskIdx<schedule.length)toast("错过了"+missed.n,"不强制拉回——想赶就赶下一项："+schedule[taskIdx].n+"（"+fmt(schedule[taskIdx].t)+"），想逛就继续逛。");
        }
        tryTask(false);
      }
      if(timeMin>=1354&&!dayOver)finishDay();
    }
    /* 到点响铃: 正常/快一档才响, 极速快进不连环叮咚 */
    if(speedIdx<=2){var bk=bellCross(prevT,timeMin); if(bk)schoolBell(bk)}
  }

  hudTick+=dt;
  __zoneLOD();
  if(hudTick>.12){
    hudTick=0; applySky();
    if(typeof updateAmbience==="function")updateAmbience(.12);   /* 环境声四层跟时间天气走 */
    setTextIf("clock",fmt(timeMin));
    var actNow=currentAct(), pr=$("prompt");
    if(actNow){setHtmlIf("prompt","<b>"+(document.body.classList.contains("touch")?"点「互动」":"按 E")+"</b> "+escHtml(actNow.label));
      if(pr.classList.contains("hidden"))pr.classList.remove("hidden")}
    else if(!pr.classList.contains("hidden"))pr.classList.add("hidden");
    /* A515 情境互动键文案 (GTA 同一键干不同的事, 键面跟着变) */
    var _actBtn=$("btnAct");
    if(_actBtn){var _al=actNow?actNow.label:"";
      var _at=/下车/.test(_al)?"下车":/骑|上车/.test(_al)?"骑车":
        /刹车/.test(_al)?"刹车":/说话/.test(_al)?"说话":
        /纪念章/.test(_al)?"收下":/翻/.test(_al)?"翻越":"互动";
      if(_actBtn.textContent!==_at)_actBtn.textContent=_at;}
    /* A519 情境按钮 (圣安地列斯手机版): 骑车时只留转向/加速/铃铛/刹车下车,
       动作与望远收起; 步行时全套回来。键面文案跟着换。 */
    var _riding=!!(typeof __ride!=="undefined"&&__ride.bike);
    /* A520 打架情境: 同学在身前 3.5 米内, 躲闪键浮现、望远收起 */
    var _fightCtx=false;
    if(!_riding&&typeof npcs!=="undefined")for(var _ni=0;_ni<npcs.length;_ni++){
      var _n=npcs[_ni]; if(_n.teacher||!_n.g.visible)continue;
      if(Math.hypot(_n.g.position.x-player.position.x,_n.g.position.z-player.position.z)<3.5){_fightCtx=true;break}}
    document.body.classList.toggle("fightctx",_fightCtx);
    document.body.classList.toggle("riding",_riding);
    var _rb=$("btnRun"),_jb=$("btnJump");
    if(_rb&&_rb.textContent!==(_riding?"加速":"奔跑"))_rb.textContent=_riding?"加速":"奔跑";
    if(_jb&&_jb.textContent!==(_riding?"铃铛":"跳"))_jb.textContent=_riding?"铃铛":"跳";
    if(typeof drawMinimap==="function")drawMinimap();
    if(typeof updateTrouble==="function")updateTrouble(.12);
    if(typeof funTick==="function")funTick(.12);
    if(indoor)setTextIf("place",indoor.b.n+" · "+indoor.floor.n+" · "+indoor.room.n);
    else if(onRoof)setTextIf("place",onRoof.roof.label);
    else{
      var best=null,bd=1e9;
      for(var _pli=0;_pli<places.length;_pli++){var _pl2=places[_pli];
        var d=Math.hypot(player.position.x-_pl2.x,player.position.z-_pl2.z);
        if(d<_pl2.r&&d<bd){bd=d;best=_pl2}}
      setTextIf("place",best?best.n:(player.position.x>140?"凤台路 · 校门外":player.position.x<-150||player.position.z>172?"校外":""));
    }
    if(mode==="roam")setTextIf("phase",(manualTime?"手动时间":"新郑时间")+" · 漫游"+(freeMode?" · 开放":""));
    snackEvent();
    if(!indoor&&!window.__lab && groundActOk(player.position.y) && Math.hypot(player.position.x-94,player.position.z+96)<18){window.__lab=1;toast("实验楼","平时没人，安安静静的——只有考试时才会来这儿。门口金圈能进楼。")}   /* 飞过实验楼不触发门口提示 (A233) */
    if(mode==="gao"){
      renderStats();
      setTextIf("phase",campaignDay().label+" · "+seasonForDay(campaign.day).name+" · "+
        seasonForDay(campaign.day).wxName+" · 学力 "+Math.round(stats.study)+" · ¥"+Math.round(stats.money||0));
      if(taskIdx<schedule.length&&!dayOver){
        var s=schedule[taskIdx], _ep=effPos(), _gt=nearestGuideTarget(_ep,s);
        /* 人在对的楼里引导也算已到 (A225): 实验楼北栋/宿舍二栋
           锚点离作息点几十米, 旧版在考场里还提示「先出实验楼 · 32 米」 */
        if(indoor&&typeof taskBuildingMatch==="function"&&taskBuildingMatch(s,indoor.b.id))
          _gt={x:s.x,z:s.z,p:s.p,d:0,alt:false};
        marker.visible=!indoor; marker.position.set(_gt.x,0,_gt.z);
        var d=Math.round(_gt.d), _ar=navArrow(_ep.x,_ep.z,_gt.x,_gt.z,yaw);
        setTextIf("taskTitle",fmt(s.t)+"–"+fmt(s.e)+"  "+s.n+(s.subj?" · "+s.subj:"")+(timeMin<s.t-20?"（还没到）":timeMin>s.t+10?"（不急，慢慢来）":""));
        /* 楼顶/天上悬在点位上空不算到 (A233), 引导如实说先落地 */
        var _skyGuide=!indoor&&(onRoof||!groundActOk(player.position.y));
        setHtmlIf("taskSub",(_gt.d<=8.5&&_skyGuide?(onRoof?"楼顶不算到 · 先下楼去 ":"天上不算到 · 先落地去 ")+escHtml(_gt.p):
          _gt.d<=8.5?"● 已在附近 · "+escHtml(_gt.p):
          (indoor&&_gt.d>12?"先出"+escHtml(indoor.b.n)+" · ":"")+_ar+" 去 "+escHtml(_gt.p)+
          " · <span class=\"dist\">"+d+" 米</span>")+
          " · 已完成 "+doneCount+"/"+schedule.length);
      }
    }else if(mode==="roam"){
      var nm=null,nd=1e9,_ep2=effPos();
      for(var _mni=0;_mni<medals.length;_mni++){var _mx=medals[_mni];
        if(!_mx.got){var d=Math.hypot(_ep2.x-_mx.def.x,_ep2.z-_mx.def.z);
          if(d<nd){nd=d;nm=_mx}}}
      setHtmlIf("taskSub",nm?((indoor?"先出"+escHtml(indoor.b.n)+" · ":"")+
        navArrow(_ep2.x,_ep2.z,nm.def.x,nm.def.z,yaw)+" 最近的纪念章在 "+escHtml(nm.def.n)+
        " · <span class=\"dist\">"+Math.round(nd)+" 米</span> · M 看地图"):
        "十四枚纪念章都集齐了，校园随你逛。");
    }
  }
}
addEventListener("resize",layoutViewport);
layoutViewport();
/* 回到现实时间按钮 */
(function(){
  var row=document.querySelector("#weatherRow");
  var b=document.createElement("button");
  b.textContent="回到新郑现实时间";
  b.onclick=function(){
    /* 高三这一天不动车表 (A120): 旧版把作息跳到现实钟点, 课和考试
       一并跳过; 漫游走 setWeather 收尾雨声/雪/天气行选中态, 旧版
       只藏雨点, 雨声还在响、天气行还亮着「下雨」。 */
    if(!realTimeResetAllowed(mode)){
      toast("高三这一天不动车表","作息按关键日走，钟不能拨到现实时间。想看新郑现在的天空，回主菜单进漫游。");
      return;
    }
    setWeather("clear",true); __rainbowAge=1e9;   /* 主动切回现实, 不出雨后彩虹 */
    manualTime=false; timeMin=shanghaiNow().min; syncTimeUI(); applySky();
    toast("新郑现在 "+fmt(timeMin),"天空回到现实：日出 "+fmt(sunEvent("rise"))+"、日落 "+fmt(sunEvent("set"))+"。");
  };
  row.parentNode.insertBefore(b,row.nextSibling);
  b.className="rowbtn"; b.style.justifyContent="center";
})();

/* ============ 第六轮确证: 校训 / 校徽1909 / 黑制服门卫 ============
   校训「和谐 求真 安康 无憾」; 校徽环字河南省新郑市第二中学 /
   XINZHENG SECOND HIGH SCHOOL / -1909- 蚕形纹 (1909 甲种蚕桑学堂起源)。
   牌子位置未确证, 中性放在行政楼广场宣传牌上, 不钉在楼面上编位置。 */
(function(){
  var emblem=canvasTex(420,420,function(c,W,H){
    c.clearRect(0,0,W,H);
    c.fillStyle="#7e1a12"; c.beginPath(); c.arc(210,210,198,0,7); c.fill();
    c.strokeStyle="#e8c07a"; c.lineWidth=6; c.beginPath(); c.arc(210,210,192,0,7); c.stroke();
    c.lineWidth=3; c.beginPath(); c.arc(210,210,138,0,7); c.stroke();
    c.fillStyle="#f6e3b0"; c.textAlign="center"; c.textBaseline="middle";
    var top="河南省新郑市第二中学";
    c.font="900 34px 'Songti SC','SimSun',serif";
    top.split("").forEach(function(ch,i){
      var a=-Math.PI/2+(i-(top.length-1)/2)*.21;
      c.save(); c.translate(210+Math.cos(a)*165,210+Math.sin(a)*165); c.rotate(a+Math.PI/2);
      c.fillText(ch,0,0); c.restore();
    });
    c.font="700 17px Georgia,serif";
    var bot="XINZHENG SECOND HIGH SCHOOL";
    bot.split("").forEach(function(ch,i){
      var a=Math.PI/2-(i-(bot.length-1)/2)*.082;
      c.save(); c.translate(210+Math.cos(a)*165,210+Math.sin(a)*165); c.rotate(a-Math.PI/2);
      c.fillText(ch,0,0); c.restore();
    });
    /* 蚕形纹: 盘曲的蚕身 + 桑叶 */
    c.strokeStyle="#f2c94c"; c.lineWidth=17; c.lineCap="round";
    c.beginPath(); c.moveTo(138,262);
    c.bezierCurveTo(150,196,214,178,252,204);
    c.bezierCurveTo(282,224,276,262,246,268); c.stroke();
    c.strokeStyle="#7e1a12"; c.lineWidth=3;
    for(var i=0;i<7;i++){var t=i/6,x=146+t*118,y=252-Math.sin(t*2.6)*52;
      c.beginPath(); c.moveTo(x,y-11); c.lineTo(x+6,y+11); c.stroke()}
    c.fillStyle="#f2c94c"; c.beginPath(); c.arc(132,268,15,0,7); c.fill();
    c.fillStyle="#5a7a3c";
    c.beginPath(); c.moveTo(238,150);
    c.quadraticCurveTo(292,128,300,168); c.quadraticCurveTo(268,196,238,178); c.closePath(); c.fill();
    c.fillStyle="#f6e3b0"; c.font="900 34px Georgia,serif"; c.fillText("- 1909 -",210,322);
  });
  var g=new THREE.Group(); g.position.set(74,0,26); g.rotation.y=Math.PI/2.6; scene.add(g);
  [-2.6,2.6].forEach(function(x){box(.16,2.6,.16,0x3a4048,x,1.3,0,g)});
  var board=new THREE.Mesh(new THREE.BoxGeometry(7.2,2.5,.16),
    [mat(0x2c3138),mat(0x2c3138),mat(0x2c3138),mat(0x2c3138),
     __stdMat({map:canvasTex(1024,360,function(c,W,H){
       c.fillStyle="#202b3e"; c.fillRect(0,0,W,H);
       c.strokeStyle="#c9a45c"; c.lineWidth=5; c.strokeRect(14,14,W-28,H-28);
       c.fillStyle="#c9a45c"; c.font="600 30px 'PingFang SC',sans-serif";
       c.textAlign="center"; c.fillText("校 训",W/2+90,66);
       c.fillStyle="#f6e3b0"; c.font="900 96px 'Kaiti SC','KaiTi','Songti SC',serif";
       c.textBaseline="middle"; c.fillText("和谐  求真  安康  无憾",W/2+90,H/2+22);
       c.fillStyle="#93a0ba"; c.font="600 24px 'PingFang SC',sans-serif";
       c.fillText("一九零九年 · 甲种蚕桑学堂起源",W/2+90,H-46);
     }),roughness:.6}),mat(0x2c3138)]);
  board.position.y=2.7; board.castShadow=true; g.add(board);
  var em=new THREE.Mesh(new THREE.CircleGeometry(.95,36),
    __stdMat({map:emblem,transparent:true,roughness:.45}));
  em.position.set(-2.75,2.7,.11); g.add(em);
  box(7.6,.16,.8,0x333f52,0,4.08,0,g);
  colliders.push({x1:71,x2:77,z1:24.4,z2:27.6});
  /* 黑制服门卫站石墩旁 (第六轮校门确证) */
  var guard=person({kind:"jacket",jacket:0x1a1c20,inner:0x2c3138,pants:0x1a1c20,pack:false,shoe:0x141518});
  guard.position.set(131.5,0,14.5); guard.rotation.y=Math.PI/2;
  box(.23,.09,.25,mat(0x141518,.7),0,1.76,0,guard);              /* 制服帽 */
  box(.2,.03,.13,mat(0x141518,.7),0,1.72,.16,guard);
  box(.09,.035,.02,mat(0xc9a45c,.4),-.09,1.36,.115,guard);            /* 胸牌 */
  var tag=nameSprite("门卫",1.25,"#e8e2d2"); tag.position.y=2.02; guard.add(tag);
  colliders.push({x1:131.28,x2:131.72,z1:14.28,z2:14.72});   /* 门卫也是实体 (A238): 以前站岗的人没碰撞, 能从他身上穿过去 */
  __freezeTree(guard);   /* A152: 门卫站岗不动, 换季只切显隐/材质 */
})();
/* 面板无障碍 (A136/A146): 每个 overlay 标 dialog 并指向自己的标题,
   读屏打开面板先报这是哪一层; 标题动态变的事件/结算面板靠 labelledby
   跟随。A146 再把焦点真落到最上面一层标题上: 以前只标了语义, 焦点
   还留在面板后面的 HUD 按钮上, 读屏不报、Tab 第一站也绕。关掉一层
   回到下一层标题; 全关掉把藏起来的焦点清掉。只聚焦标题不聚焦输入框,
   手机打开留言箱不会自己弹键盘。 */
function focusTopOverlay(){
  var ovs=document.querySelectorAll(".overlay:not(.hidden)");
  var top=ovs.length?ovs[ovs.length-1]:null;
  var ae=document.activeElement;
  if(!top){
    if(ae&&ae.closest&&ae.closest(".overlay.hidden"))ae.blur();
    return;
  }
  if(!shouldFocusTopOverlay(ovs.length,!!(ae&&top.contains(ae))))return;
  var h=top.querySelector("h2");
  if(h){
    h.tabIndex=-1;
    try{h.focus({preventScroll:true})}catch(e){h.focus()}
  }
}
document.querySelectorAll(".overlay").forEach(function(ov){
  var h=ov.querySelector("h2"); if(!h)return;
  if(!h.id)h.id=ov.id+"Title";
  h.tabIndex=-1;
  ov.setAttribute("role","dialog"); ov.setAttribute("aria-modal","true");
  ov.setAttribute("aria-labelledby",h.id);
});
if(window.MutationObserver){
  var __overlayFocusQueued=false;
  var __overlayObserver=new MutationObserver(function(){
    if(__overlayFocusQueued)return;
    __overlayFocusQueued=true;
    setTimeout(function(){
      __overlayFocusQueued=false;
      focusTopOverlay();
    },0);
  });
  document.querySelectorAll(".overlay").forEach(function(ov){
    __overlayObserver.observe(ov,{attributes:true,attributeFilter:["class"]});
  });
}
if(typeof syncWeatherRow==="function")syncWeatherRow(weather);
if(typeof syncFreeStateUI==="function")syncFreeStateUI();
/* boot: 主菜单先给一幕黄昏校园, 点漫游才切新郑现实时间 */
timeMin=sunEvent("set")-24;
applyTreeSeason(treeLookForMonth(shanghaiNow().m),true);   /* 菜单背景树先按真实月份 (A37) */
applySky();
if(IS_PHONE&&window.__envTex){   /* A156: 只给玻璃/金属/低粗糙挂环境图 */
  var __envSeen=new Set();
  scene.traverse(function(o){
    if(!o.material)return;
    (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){
      if(__envSeen.has(m)||!m.isMeshStandardMaterial||m.envMap)return;
      __envSeen.add(m);
      if((m.metalness||0)>=.25||(m.roughness!=null&&m.roughness<=.3)){
        m.envMap=window.__envTex;
        m.envMapIntensity=(m.envMapIntensity==null?1:m.envMapIntensity)*.38;
        m.needsUpdate=true;
      }
    });
  });
}
/* 室外世界收进一组 (A159): 根在原点世界坐标不变; 天空/星月/降水
   粒子跟镜头或玩家走、主角与特殊人物有自己的摘挂、灯光要常驻
   着色器判定, 这些留在 scene, 其余 (楼/树/地面/深度层/同学/小
   生物/车流鸽群等) 全进组, 进楼整组摘出。同学进组后靠
   __setPersonAttached 从组里摘/挂回 scene (A156 远人剔除不变)。 */
(function(){
  var keep=new Set();
  [sun,sun.target,hemi,amb,skyDome,player,interiorG,buildingG,bLight,
   typeof starPts!=="undefined"?starPts:null,
   typeof moonSpr!=="undefined"?moonSpr:null,
   typeof sunSpr!=="undefined"?sunSpr:null,
   typeof snowPts!=="undefined"?snowPts:null,
   typeof rainPts!=="undefined"?rainPts:null,
   typeof leafPts!=="undefined"?leafPts:null,
   typeof xiaoman!=="undefined"?xiaoman:null,
   typeof yue!=="undefined"?yue:null,
   typeof patrol!=="undefined"?patrol:null,
   typeof patrolSpot!=="undefined"?patrolSpot:null,
   typeof patrolSpot!=="undefined"&&patrolSpot?patrolSpot.target:null,
   typeof patrolCone!=="undefined"?patrolCone:null
  ].forEach(function(o){if(o)keep.add(o)});
  __outdoorRoot=new THREE.Group(); __outdoorRoot.name="outdoorRoot";
  var top=0,nodes=0;
  scene.children.slice().forEach(function(o){
    if(!keep.has(o)){__outdoorRoot.add(o); top++}});
  scene.add(__outdoorRoot);
  __outdoorRoot.traverse(function(){nodes++});
  window.__partitionStats={outdoorTop:top,outdoorNodes:nodes};
})();
__freezeWorlds(scene);   /* A154: 全校建完, 静态对象世界矩阵一并冻结 */
/* 加载进度已在 index.html 按文件真实推进, 这里只收尾亮菜单 */
$("loadBar").firstElementChild.style.width="100%";
$("loadTx").textContent="铃响了…";
if($("verTag"))$("verTag").textContent="版本 "+GAME_VERSION+" · 哪儿不像、哪儿卡，留言箱写一句就行";
setTimeout(function(){$("loading").classList.add("hidden");$("menu").classList.remove("hidden")},220);

/* ===== 《放学以后》手法迁移 (A500, 只学手法原创实现) =====
   地标字幕只给已确证名字的地点 (用户: 不知道叫什么就不用加了):
   崇德楼/行政楼附楼等未确证不挂名, 宁可少加不许编。 */
var LANDMARKS=[
 {n:"东校门",sub:"凤台路边的石牌坊，每次重生都在这儿",x:130,z:8,r:17},
 {n:"行政楼",sub:"进门正对着，北边第一栋就是立德楼",x:92,z:8,r:24},
 {n:"立德楼",sub:"高三这一年，天天在这栋楼里",x:28,z:-66,r:20},
 {n:"求真石",sub:"立德楼前院落里的石头",x:55,z:-50,r:11},
 {n:"实验楼",sub:"平时安安静静，只有考试时才来",x:94,z:-120,r:24},
 {n:"艺术馆",sub:"蓝屋顶的那栋",x:98,z:-70,r:22},
 {n:"体育馆",sub:"蓝屋顶，男生宿舍在它南边",x:98,z:78,r:22},
 {n:"操场",sub:"西北角的红跑道",x:-83,z:-80,r:52},
 {n:"篮球场",sub:"操场南边一排五块场",x:-83,z:21,r:26},
 {n:"食堂",sub:"三餐饭点开窗，没有夜宵，扫脸支付",x:-81,z:80,r:26},
 {n:"浴室",sub:"食堂东边三层，洗澡来这儿",x:-35,z:69,r:15},
 {n:"女生宿舍",sub:"行政楼南边两栋",x:26,z:100,r:27},
 {n:"男生宿舍",sub:"东南角，体育馆南边两栋",x:92,z:135,r:29},
 {n:"西侧连廊",sub:"三栋教学楼中间直接贯通，厕所和热水房在连廊上",x:2,z:-88,r:15}
];
var __lmCool={},__lmTimer=null;
function landmarkCaption(n,sub){
  var el=$("landmarkCap"); if(!el)return;
  el.querySelector("b").textContent=n;
  el.querySelector("span").textContent=sub||"";
  el.classList.add("on");
  clearTimeout(__lmTimer);
  __lmTimer=setTimeout(function(){el.classList.remove("on")},3800);
}
function updateLandmarks(){
  if(indoor||onRoof||mode==="menu"||paused)return;
  for(var i=0;i<LANDMARKS.length;i++){var L=LANDMARKS[i];
    if(Math.hypot(player.position.x-L.x,player.position.z-L.z)<L.r){
      if(elapsed-(__lmCool[L.n]||-999)>90){
        __lmCool[L.n]=elapsed; landmarkCaption(L.n,L.sub);
      }
      return;
    }
  }
}
/* 预设镜头漫游 + 对称中轴推镜: 六机位缓推, 任意移动输入退出 */
var CAM_SHOTS=[
 {n:"东校门",sub:"中轴推镜，进校主路一眼到头",a:[143,3.4,8],b:[112,2.7,8],look:[55,7,8]},
 {n:"立德楼",sub:"高三这一年",a:[60,2.0,-36],b:[45,3.2,-47],look:[28,10,-66]},
 {n:"树冠",sub:"低角度仰拍，天从枝叶缝里透出来",a:[-38,1.0,-28],b:[-45,1.5,-37],look:[-54,11,-47]},
 {n:"食堂",sub:"饭点的烟火气",a:[-38,3.0,50],b:[-57,4.2,65],look:[-81,8,80]},
 {n:"西侧连廊",sub:"三栋楼中间直接贯通",a:[20,6,-84],b:[7,8.5,-94],look:[0,9,-106]},
 {n:"操场",sub:"西北角的红跑道",a:[-28,13,-8],b:[-45,18,-28],look:[-83,2,-80]}
];
var __camTour=null;
function startCamTour(oneShot){
  if(mode==="menu"||indoor)return false;
  __camTour={i:0,t:0,one:!!oneShot};
  landmarkCaption(CAM_SHOTS[0].n,CAM_SHOTS[0].sub);
  return true;
}
function stopCamTour(){__camTour=null}
function updateCamTour(dt){
  if(!__camTour)return false;
  if(mode==="menu"||indoor||paused){stopCamTour();return false}
  var sh=CAM_SHOTS[__camTour.i],dur=__camTour.one?4.5:7;
  __camTour.t+=dt;
  var k=Math.min(1,__camTour.t/dur);
  k=k*k*(3-2*k);
  camera.position.set(
    sh.a[0]+(sh.b[0]-sh.a[0])*k,
    sh.a[1]+(sh.b[1]-sh.a[1])*k,
    sh.a[2]+(sh.b[2]-sh.a[2])*k);
  camera.lookAt(sh.look[0],sh.look[1],sh.look[2]);
  if(__camTour.t>=dur){
    if(__camTour.one||__camTour.i>=CAM_SHOTS.length-1){stopCamTour();return false}
    __camTour.i++; __camTour.t=0;
    landmarkCaption(CAM_SHOTS[__camTour.i].n,CAM_SHOTS[__camTour.i].sub);
  }
  return true;
}
/* 赏景模式: 关 NPC 与随机事件, 只看校园 */
var __scenic=false;
function setScenic(on){
  __scenic=!!on;
  if(__scenic)setCompanion(false);
  npcs.forEach(function(n){if(__scenic)n.g.visible=false});
  toast("赏景模式",__scenic?"同学和随机事件都关了，校园只剩你和风景。":"同学回来了，校园又热闹了。");
}
/* 双人同行: 一位同学走在旁边, 跟随+避障靠现有碰撞滑行 */
var __companion=-1;
function setCompanion(on){
  if(!on){__companion=-1;return}
  var best=-1,bd=1e9;
  npcs.forEach(function(n,i){
    if(n.teacher||!n.g.visible)return;
    var d=Math.hypot(n.g.position.x-player.position.x,n.g.position.z-player.position.z);
    if(d<bd){bd=d;best=i}
  });
  if(best<0){toast("同学同行","附近没有同学，走近一点再叫。");return}
  __companion=best;
  toast("同学同行",(npcs[best].name||"同学")+"陪你逛，走你旁边。再点一次就散了。");
}
function updateCompanion(dt){
  if(__companion<0||__scenic)return;
  var n=npcs[__companion]; if(!n)return;
  if(deepNightEmpty(timeMin)||indoor){n.g.visible=false;return}
  n.present=true; n.g.visible=true;
  var side=1.15;
  var tx=player.position.x+Math.cos(player.rotation.y)*side,
      tz=player.position.z-Math.sin(player.rotation.y)*side;
  var dx=tx-n.g.position.x,dz=tz-n.g.position.z,d=Math.hypot(dx,dz);
  if(d>26){n.g.position.set(tx,player.position.y,tz);return}
  var sp=d>1.4?Math.min(7.5,d*2.2):0;
  if(sp>0){
    n.g.position.x+=dx/d*sp*dt; n.g.position.z+=dz/d*sp*dt;
    var target=Math.atan2(dx,dz);
    n.g.rotation.y+=(((target-n.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI)*Math.min(1,dt*8);
  }
  n.g.position.y+=(player.position.y-n.g.position.y)*Math.min(1,dt*6);
  animatePerson(n.g,sp,dt);
}
/* 花瓣/落叶粒子: 春粉秋金, 围着玩家飘, 雪雨天收起 */
var __petalsSimple=null;
function updatePetalsSimple(dt){
  var season=(typeof __seasonGNow==="function")?__seasonGNow():"spring";
  var show=!indoor&&mode!=="menu"&&!snow&&weather!=="rain"&&
    (season==="spring"||season==="autumn");
  if(!show){if(__petalsSimple)__petalsSimple.visible=false;return}
  if(!__petalsSimple){
    var N=IS_PHONE?130:240,pos=new Float32Array(N*3);
    for(var i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*36;
      pos[i*3+1]=Math.random()*9;pos[i*3+2]=(Math.random()-.5)*36}
    var geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
    __petalsSimple=new THREE.Points(geo,new THREE.PointsMaterial({
      color:0xf2c9d4,size:.14,transparent:true,opacity:.85,depthWrite:false}));
    __petalsSimple.frustumCulled=false; scene.add(__petalsSimple);
  }
  __petalsSimple.visible=true;
  __petalsSimple.material.color.set(season==="spring"?0xf2c9d4:0xe0aa4e);
  var p=__petalsSimple.geometry.attributes.position;
  for(var j=0;j<p.count;j++){
    var y=p.getY(j)-dt*(.35+((j*37)%10)*.05);
    var x=p.getX(j)+Math.sin(elapsed*1.3+j)*dt*.6;
    if(y<0)y=9;
    p.setY(j,y); p.setX(j,x>18?-18:x);
  }
  p.needsUpdate=true;
  __petalsSimple.position.set(player.position.x,player.position.y,player.position.z);
}
/* 自制 BGM: 钢琴式和弦垫 + 字幕时间轴 (原创, 无采样) */
var __bgm={on:false,timer:null,step:0};
var BGM_CHORDS=[[261.6,329.6,392],[392,493.9,587.3],[440,523.3,659.3],[349.2,440,523.3]];
var BGM_LINES=["铃响了，这一世再走一遍","走廊那头的光，落得刚刚好",
  "操场上的风，把校服吹得鼓起来","食堂窗口前，队伍排得老长",
  "晚自习的灯，一排排亮着","这一年，慢慢过"];
function bgmChord(){
  if(!__bgm.on)return;
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}}
  if(AC.state==="suspended"&&__soundLevel!==2)AC.resume();
  var ch=BGM_CHORDS[__bgm.step%BGM_CHORDS.length];
  ch.forEach(function(f,i){
    var o=AC.createOscillator(),g=AC.createGain();
    o.type="triangle"; o.frequency.value=f;
    var t0=AC.currentTime+i*.35;
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(.045,t0+.5);
    g.gain.exponentialRampToValueAtTime(.0008,t0+4.6);
    o.connect(g); g.connect(typeof audioOut==="function"?audioOut():AC.destination);
    o.start(t0); o.stop(t0+4.8);
  });
  if(__bgm.step%2===0)
    landmarkCaption("",BGM_LINES[(__bgm.step/2)%BGM_LINES.length]);
  __bgm.step++;
  __bgm.timer=setTimeout(bgmChord,4200);
}
function setBgm(on){
  __bgm.on=!!on;
  clearTimeout(__bgm.timer);
  if(__bgm.on){bgmChord();toast("校园 BGM","自制和弦垫开着，字幕慢慢换。")}
}
/* ===== 动作轮盘/打架/代入感 (A507, GTA5 手法校园版) ===== */
var __actAnim=null,__fight={hits:0,cool:0};
var WHEEL_ACTS=[
 ["wave","挥手打招呼"],["nod","点头"],["shake","摇头"],["point","指方向"],
 ["heart","比心"],["thumb","点赞"],["stretch","伸懒腰"],["yawn","打哈欠"],
 ["crouch","蹲下"],["sit","坐下歇会儿"],["lie","躺草坪"],["lean","靠墙靠栏杆"],
 ["phone","偷偷看手机"],["selfie","举手机自拍"],["drink","喝保温杯"],
 ["pushup","俯卧撑"],["legpress","拉伸压腿"],["umbrella","撑伞/收伞"],
 ["push","推搡"],["punch","出拳"],["dodge","躲闪"],
 ["armwrestle","掰手腕"],["gomoku","纸上五子棋"],
 ["climb","翻墙攀爬"],["confess","表白"],
 ["prank","贴纸条整蛊"],["smoke","躲着抽烟"],["cheat","传纸条偷看"],["skip","逃课翻墙出校"]
];
function doWheelAct(id){
  closeOverlays();
  var u=player.userData;
  if(id==="push"||id==="punch"){fightAct(id);return}
  if(id==="prank"){__actAnim={id:"point",t:0,dur:1.2};
    landmarkCaption("","趁人不注意，往同学背上贴了张「我是大聪明」——他还不知道，周围人憋笑憋得肩膀直抖。无伤害整蛊，被发现就挨一顿追。");
    if(Math.random()<.35&&typeof addTrouble==="function")addTrouble(1,"整蛊");
    stats.mood=Math.min(100,stats.mood+3);renderStats();return}
  if(id==="climb"){
    /* 翻墙攀爬 (A509): 朝前上方窜起翻过栏杆墙头, 落地翻滚;
       高处跳下摔伤一瘸一拐 (见落地判定), 不血腥不死亡 */
    velY=6.2; airborne=true; jumpAnim.kind="run"; jumpAnim.airT=0;
    moveVel.x+=Math.sin(player.rotation.y)*3.2;
    moveVel.z+=Math.cos(player.rotation.y)*3.2;
    __actAnim={id:"stretch",t:0,dur:.8};
    landmarkCaption("","手撑墙头翻过去——现实里别学，摔了真疼");
    return;
  }
  if(id==="confess"){
    __actAnim={id:"confess",t:0,dur:2.6};
    /* 想什么时候谈就什么时候谈 (A510): 随时表白, 对方按好感回应 */
    var best=null,bd=3.4;
    npcs.forEach(function(n){if(n.teacher||!n.g.visible)return;
      var d=Math.hypot(n.g.position.x-player.position.x,n.g.position.z-player.position.z);
      if(d<bd){bd=d;best=n}});
    if(!best){landmarkCaption("","先走近那个人，再说出口");return}
    var aff=(stats.social||50)+Math.random()*45;
    if(window.__partner===best){landmarkCaption("","已经在一起了，一起好好学习");return}
    if(aff>82){window.__partner=best;
      toast("她/他答应了",(best.name||"同学")+"低着头笑：「那……一起努力，考上同一座城市。」晚自习后一起走一段，老师路过记得自然点。");
      stats.mood=Math.min(100,stats.mood+10);renderStats();
    }else if(aff>55){
      toast("犹豫了",(best.name||"同学")+"脸红了：「我……让我想想。先把这次模考考好，行吗？」");
    }else{
      toast("被拒绝了",(best.name||"同学")+"小声说：「对不起，我现在只想学习。」风有点凉，回去背单词吧。");
      stats.mood=Math.max(0,stats.mood-6);renderStats();
    }
    return;
  }
  if(id==="smoke"){
    /* 抽烟被逮 (A512): 躲厕所角落, 岳主任巡查可能逮个正着 */
    __actAnim={id:"drink",t:0,dur:2.4};
    var hidden=indoor||Math.hypot(player.position.x-2,player.position.z+88)<18;
    landmarkCaption("",hidden?"躲在角落里，烟味散不掉，心跳得厉害":"大庭广众掏烟？老师一眼就看见了");
    if(Math.random()<(hidden?.35:.8))setTimeout(function(){
      toast("岳主任逮住了","「烟掐了！跟我去办公室！」——厕所角落那点烟味，瞒不过他。",true);
      stats.mood=Math.max(0,stats.mood-6);renderStats();
    },1500);
    return;
  }
  if(id==="cheat"){
    var examNow=(typeof schedule!=="undefined")&&schedule.some(function(s){
      return s.exam&&timeMin>=s.t&&timeMin<s.e});
    if(!examNow){landmarkCaption("","没考试，传什么纸条");return}
    __actAnim={id:"phone",t:0,dur:1.8};
    if(Math.random()<.45)setTimeout(function(){
      toast("监考发现了","纸条被抽走，监考老师敲敲你的桌子：「自己做。」这一科心里全乱了。",true);
      stats.study=Math.max(0,stats.study-3);renderStats();
    },1200);
    else setTimeout(function(){
      landmarkCaption("","偷看了一眼，心虚得手心出汗——下次还是自己背吧");
    },1200);
    return;
  }
  if(id==="skip"){
    /* 逃课翻墙出校 (A512): 翻出校门, 门卫可能拦, 还能翻回来 */
    if(player.position.x>140){
      player.position.set(129.5,0,8);
      landmarkCaption("","翻回来了，落地拍拍裤子上的灰，装作没事人");
      return;
    }
    velY=6.4;airborne=true;jumpAnim.kind="run";jumpAnim.airT=0;
    setTimeout(function(){
      if(Math.random()<.4){
        toast("门卫拦住了","「哪个班的？上课时间往外跑！」被拎回来了。",true);
        player.position.set(124,0,8);
      }else{
        player.position.set(146,0,8);
        landmarkCaption("","翻出去了！凤台路边的风都是自由的——别忘了还能翻回来");
      }
    },650);
    return;
  }
  if(id==="armwrestle"||id==="gomoku"){
    if(isClassTime()){landmarkCaption("","上课呢，老师在讲台上看着——下课再玩");return}
    __actAnim={id:"thumb",t:0,dur:1.6};
    var win=Math.random()<.5;
    setTimeout(function(){landmarkCaption("",
      id==="armwrestle"?(win?"掰赢了！同桌甩着手腕说再来一局":"输了，手腕被压在桌上，同桌得意洋洋")
      :(win?"五子连珠！纸上画的棋盘被圈起来":"输了，对面斜着连了五颗，还画了个圈炫耀"));
      stats.mood=Math.max(0,Math.min(100,stats.mood+(win?4:1)));
      stats.social=Math.min(100,stats.social+2); renderStats();
    },900);
    return;
  }
  if(id==="phone"){
    var safe=indoor||deepNightEmpty(timeMin);
    __actAnim={id:id,t:0,dur:2.6};
    landmarkCaption("",safe?"躲着看两眼手机，赶紧收起来":
      "大白天掏手机——老师要是路过就完了，赶紧收起来");
    if(!safe&&Math.random()<.3)setTimeout(function(){
      toast("老师路过","「手机收起来！」你手一抖，差点没拿稳。")},1400);
    return;
  }
  if(id==="selfie"){__actAnim={id:id,t:0,dur:2.2};
    setTimeout(function(){landmarkCaption("","咔嚓。这一世的自己，留个影")},900);return}
  if(id==="umbrella"){
    __actAnim={id:"umbrella",t:0,dur:2.2};
    if(window.__umbrella){window.__umbrella.removeFromParent();window.__umbrella=null;
      landmarkCaption("","伞收了，甩甩水")}
    else{
      var um=new THREE.Group();
      var canopy=new THREE.Mesh(new THREE.ConeGeometry(.62,.22,10),
        mat(0x2c4a6a,.7)); canopy.position.y=2.05; um.add(canopy);
      var pole=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.95,6),
        mat(0x333333,.5)); pole.position.y=1.6; um.add(pole);
      um.position.set(.32,0,.1); player.add(um); window.__umbrella=um;
      landmarkCaption("",weather==="rain"?"伞撑开了，雨打在伞面上":"没下雨也撑伞，遮阳也行");
    }
    return;
  }
  __actAnim={id:id,t:0,dur:id==="crouch"||id==="sit"||id==="lie"||id==="lean"?3.2:2.0};
}
function fightAct(kind){
  var best=null,bd=3.2;
  npcs.forEach(function(n){
    if(n.teacher||!n.g.visible)return;
    var d=Math.hypot(n.g.position.x-player.position.x,n.g.position.z-player.position.z);
    if(d<bd){bd=d;best=n}
  });
  __actAnim={id:kind,t:0,dur:.7};
  if(!best){landmarkCaption("","对着空气"+(kind==="punch"?"挥了一拳":"推了一把")+"，没人理你");return}
  var dx=best.g.position.x-player.position.x,dz=best.g.position.z-player.position.z;
  var d=Math.max(.4,Math.hypot(dx,dz));
  best.g.position.x+=dx/d*(kind==="punch"?.85:.55);
  best.g.position.z+=dz/d*(kind==="punch"?.85:.55);
  best.g.rotation.x=-.28;
  setTimeout(function(){best.g.rotation.x=0},650);
  __fight.hits++; if(typeof addTrouble==="function")addTrouble(1,"打架"); /* A522 麻烦值 */
  stats.social=Math.max(0,stats.social-6);
  stats.mood=Math.max(0,stats.mood-4); renderStats();
  chime([196,147]);
  if(__fight.hits===1)
    toast("推搡起来了",(best.name||"同学")+"踉跄退了两步，周围同学围过来劝：「别打了别打了！」");
  else if(__fight.hits>=2){
    __fight.hits=0;
    toast("老师赶来了","「都住手！跟我去办公室！」围观的人一下散了。打架在高中是大事，关系也僵了。",true);
    stats.social=Math.max(0,stats.social-8); renderStats();
  }
}
/* ============ 自行车 / 老师电动车 (A516/A517) ============
   用户确认: 校园可以骑车, 老师有电动车, 老师的车玩家也可以骑
   (被老师发现会被叫住批评, 没被发现没事)。车棚/停放点具体位置
   未确证不编建筑: 车停校门内侧/宿舍楼下/行政楼旁中性位置,
   上车提示标注停放点待确认。操作按 GTA 载具逻辑: 摇杆上下油门
   刹车分开、左右转向、奔跑键加速、跳键铃铛、互动键上车下车;
   不能骑进教学楼走廊, 上课时骑车乱逛老师会管。 */
var __ride={bike:null,speed:0,steer:0,pedal:0,caughtCd:0,classCd:0,bellCd:0};
var __bikes=[];
function __bikeTube(parent,a,b,r,color){
  var d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  var len=d.length();
  var m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,7),mat(color,.55));
  m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  m.castShadow=true; parent.add(m); return m;
}
function makeBike(color,ebike){
  var g=new THREE.Group();
  var wheelR=ebike?.30:.34, wz=ebike?.50:.54;
  function wheel(z){
    var w=new THREE.Group(); w.position.set(0,wheelR,z);
    var tire=new THREE.Mesh(new THREE.TorusGeometry(wheelR-.03,ebike?.045:.028,8,22),
      mat(0x1c1e22,.9));
    tire.rotation.y=Math.PI/2; tire.castShadow=true; w.add(tire);
    for(var i=0;i<3;i++){
      var sp=new THREE.Mesh(new THREE.BoxGeometry(.012,(wheelR-.04)*2,.012),
        mat(0xb9c0c8,.4));
      sp.rotation.x=i*Math.PI/3; w.add(sp);
    }
    var hub=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.07,8),mat(0x8d949c,.4));
    hub.rotation.z=Math.PI/2; w.add(hub);
    g.add(w); return w;
  }
  var wf=wheel(wz), wr=wheel(-wz);
  var crank=new THREE.Group(); crank.position.set(0,.34,-.06); g.add(crank);
  [-1,1].forEach(function(s){
    var arm=new THREE.Mesh(new THREE.BoxGeometry(.02,.30,.03),mat(0x555c64,.45));
    arm.position.set(s*.09,0,0); arm.rotation.x=s>0?0:Math.PI; crank.add(arm);
    var pd=new THREE.Mesh(new THREE.BoxGeometry(.11,.025,.09),mat(0x2c2f34,.8));
    pd.position.set(s*.13,s>0?.15:-.15,0); crank.add(pd);
  });
  if(ebike){
    /* 电动车: 踏板电池仓+长座+后货架+车头灯+后视镜 */
    var body=new THREE.Mesh(new THREE.SphereGeometry(.5,14,10),mat(color,.42));
    body.scale.set(.42,.52,1.25); body.position.set(0,.52,-.08);
    body.castShadow=true; g.add(body);
    var floor=new THREE.Mesh(new THREE.BoxGeometry(.34,.07,.62),mat(0x2c2f34,.85));
    floor.position.set(0,.30,.16); g.add(floor);
    var seat=new THREE.Mesh(new THREE.SphereGeometry(.5,12,8),mat(0x24262a,.75));
    seat.scale.set(.34,.16,.95); seat.position.set(0,.86,-.28); seat.castShadow=true; g.add(seat);
    __bikeTube(g,[0,.55,.42],[0,1.02,.34],.035,color);
    __bikeTube(g,[-.30,1.04,.32],[.30,1.04,.32],.024,0x3a3f46);
    var lamp=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),
      __stdMat({color:0xfff2cf,emissive:0xffd98a,emissiveIntensity:.7,roughness:.3}));
    lamp.position.set(0,.94,.46); g.add(lamp);
    [-1,1].forEach(function(s){
      __bikeTube(g,[s*.24,1.05,.32],[s*.34,1.22,.28],.012,0x3a3f46);
      var mir=new THREE.Mesh(new THREE.CircleGeometry(.055,12),mat(0xc8d4de,.25));
      mir.position.set(s*.35,1.24,.27); mir.rotation.y=Math.PI; g.add(mir);
    });
    var rack=new THREE.Mesh(new THREE.BoxGeometry(.36,.03,.34),mat(0x555c64,.5));
    rack.position.set(0,.78,-.62); g.add(rack);
    var shield=new THREE.Mesh(new THREE.SphereGeometry(.5,12,8),
      __stdMat({color:color,roughness:.45,side:THREE.DoubleSide}));
    shield.scale.set(.5,.62,.28); shield.position.set(0,.62,.44); g.add(shield);
  }else{
    __bikeTube(g,[0,.34,-.06],[0,.92,-.24],.026,color);          /* 座管 */
    __bikeTube(g,[0,.34,-.06],[0,.88,.34],.026,color);           /* 下管 */
    __bikeTube(g,[0,.92,-.24],[0,.88,.34],.024,color);           /* 上管 */
    __bikeTube(g,[0,.88,.34],[0,wheelR,wz],.022,0x3a3f46);       /* 前叉 */
    __bikeTube(g,[0,.92,-.24],[0,wheelR,-wz],.018,color);        /* 后叉 */
    __bikeTube(g,[0,.34,-.06],[0,wheelR,-wz],.018,color);
    __bikeTube(g,[0,.88,.34],[0,1.0,.30],.024,0x3a3f46);
    __bikeTube(g,[-.27,1.01,.30],[.27,1.01,.30],.02,0x3a3f46);   /* 车把 */
    var seat2=new THREE.Mesh(new THREE.SphereGeometry(.5,10,7),mat(0x2c2620,.8));
    seat2.scale.set(.22,.09,.42); seat2.position.set(0,.96,-.26);
    seat2.castShadow=true; g.add(seat2);
    var basket=new THREE.Mesh(new THREE.BoxGeometry(.34,.24,.26),
      __stdMat({color:0x6a7078,roughness:.7,wireframe:true}));
    basket.position.set(0,.82,.52); g.add(basket);
    var rack2=new THREE.Mesh(new THREE.BoxGeometry(.3,.025,.36),mat(0x8d949c,.45));
    rack2.position.set(0,.72,-.56); g.add(rack2);
    __bikeTube(g,[0,.34,-.06],[.05,.05,-.2],.014,0x555c64);      /* 脚撑 */
  }
  g.userData.wf=wf; g.userData.wr=wr; g.userData.crank=crank;
  g.userData.wheelR=wheelR;
  scene.add(g);
  return g;
}
function parkBike(x,z,ry,color,ebike,owner){
  var g=makeBike(color,ebike);
  g.position.set(x,0,z); g.rotation.y=ry;
  g.rotation.z=ebike?0:.06;   /* 自行车靠脚撑微斜 */
  var b={g:g,ebike:!!ebike,owner:owner||"",x:x,z:z,ry:ry};
  __bikes.push(b); return b;
}
/* 中性停放区 (具体车棚未确证, 待用户确认): 校门内侧/宿舍楼下自行车,
   行政楼旁/立德楼东侧老师电动车 */
parkBike(124,17.6,-Math.PI/2,0x2c5a8a,false,"");
parkBike(124,18.8,-Math.PI/2,0xb03a30,false,"");
parkBike(123,20.0,-Math.PI/2+.15,0x3c6b4c,false,"");
parkBike(86,96.5,Math.PI,0x35486e,false,"");
parkBike(87.3,96.5,Math.PI,0x8a5a2c,false,"");
parkBike(76,18.2,-Math.PI/2,0x7a2e3a,true,"teacher");
parkBike(76,19.6,-Math.PI/2,0x2e4a6e,true,"teacher");
parkBike(64,-51.5,Math.PI/2,0x4a4e55,true,"teacher");
/* 老师骑电动车进出校门 (环境): 校门<->行政楼南侧往返, 白天才有 */
var __teacherRide=null;
(function(){
  var g=makeBike(0x5e3a6e,true);
  var rider=person({detail:1,kind:"jacket",jacket:0x4a4238,inner:0xe8e2d2,
    pants:0x2c3138,pack:false,hair:0x1e1a16});
  rider.userData.noIdle=1;
  __teacherRide={g:g,rider:rider,t:0,dir:1,pause:0};
})();
function rideAct(){
  if(mode==="menu"||flying)return null;
  if(__ride.bike){
    if(Math.abs(__ride.speed)>2.2)
      return {label:"刹车 · 慢下来再下车",fn:function(){__ride.speed*=.25;chime([392])}};
    return {label:"下车 · 把车停好",fn:function(){dismountBike()}};
  }
  if(indoor)return null;
  var best=null,bd=2.6;
  __bikes.forEach(function(b){
    var d=Math.hypot(player.position.x-b.g.position.x,
      player.position.z-b.g.position.z);
    if(d<bd){bd=d;best=b}
  });
  if(!best)return null;
  return {label:best.ebike?"骑老师的电动车（别被老师看见）":"骑自行车",
    fn:function(){mountBike(best)}};
}
function mountBike(b){
  __ride.bike=b; __ride.speed=0; __ride.steer=0;
  player.position.x=b.g.position.x; player.position.z=b.g.position.z;
  player.rotation.y=b.g.rotation.y;
  b.g.rotation.z=0;
  pose=null; airborne=false; velY=0;
  chime([659,880]);
  if(navigator.vibrate)try{navigator.vibrate(12)}catch(_e){}
  toast(b.ebike?"骑上老师的电动车了":"骑上自行车了",
    (b.ebike?"拧把加速比自行车快。被老师发现骑老师的车会被叫住批评，没被发现就没事。":
     "摇杆上下踩/刹、左右转向，奔跑键加速，跳键按铃铛，互动键下车。")+
    "停放点位置待确认，先停中性区域。不能骑进教学楼走廊。");
}
function dismountBike(){
  var b=__ride.bike; if(!b)return;
  b.g.position.set(player.position.x,0,player.position.z);
  b.g.rotation.y=player.rotation.y;
  b.g.rotation.z=b.ebike?0:.06;
  var side=player.rotation.y+Math.PI/2;
  player.position.x+=Math.sin(side)*.62;
  player.position.z+=Math.cos(side)*.62;
  player.position.y=groundY();
  __ride.bike=null; __ride.speed=0;
  moveVel.x=0; moveVel.z=0;
  chime([587,440]);
  toast("停好车了",b.ebike?"老师的电动车停回原地附近，别让人看出来动过。":"车停在这儿，下次来还能骑。");
}
function rideBell(){
  if(__ride.bellCd>0)return;
  __ride.bellCd=.5;
  chime([1568,2093,1568]);
  if(navigator.vibrate)try{navigator.vibrate(6)}catch(_e){}
}
function rideMove(dt,ix,iz,running){
  var b=__ride.bike; if(!b)return;
  var preX=player.position.x, preZ=player.position.z;
  var throttle=-iz;              /* 摇杆上推=油门, 下拉=刹车/倒车 */
  if(window.__thrSlider&&Math.abs(window.__thrSlider)>.05)throttle=window.__thrSlider; /* A520 竖向油门滑条优先 */
  var steerIn=ix;
  var maxSpd=b.ebike?(running?12.5:10.5):(running?8.2:6.4);
  var accel=b.ebike?5.2:3.4;
  if(throttle>.08){
    __ride.speed+=accel*throttle*dt*(1-Math.max(0,__ride.speed)/maxSpd*.75);
  }else if(throttle<-.08){
    if(__ride.speed>.3)__ride.speed-=9*dt;          /* 刹车 */
    else __ride.speed=Math.max(-1.3,__ride.speed-2.2*dt);
  }else{
    __ride.speed-=__ride.speed*Math.min(1,dt*.55);  /* 滑行阻力 */
    if(Math.abs(__ride.speed)<.04)__ride.speed=0;
  }
  __ride.speed=Math.max(-1.3,Math.min(maxSpd,__ride.speed));
  __ride.steer+=(steerIn-__ride.steer)*Math.min(1,dt*9);
  var turnRate=__ride.steer*1.55/(1+Math.abs(__ride.speed)*.16)
    *Math.sign(__ride.speed||1)*Math.min(1,Math.abs(__ride.speed)/1.2+.25);
  player.rotation.y-=turnRate*dt;
  var fx=Math.sin(player.rotation.y), fz=Math.cos(player.rotation.y);
  moveVel.x=fx*__ride.speed; moveVel.z=fz*__ride.speed;
  moveCollide(player.position,moveVel.x*dt,moveVel.z*dt);
  if(indoor){   /* 不能骑进楼: 退回门口下车 */
    player.position.x=preX; player.position.z=preZ;
    __ride.speed=0;
    toast("不能骑进楼里","教学楼走廊不许骑车，下车再进去。");
    dismountBike();
    return;
  }
  __ride.pedal+=dt*__ride.speed*(b.ebike?.35:1.9);
  if(mode==="gao"&&!b.ebike&&__ride.speed>2)
    stats.fatigue=Math.min(100,stats.fatigue+dt*.25);
}
function ridePosePerson(u,pedal,ebike){
  /* 程序化人物骑行姿势: 手扶把、腿踩踏、躯干微前倾 */
  var s=Math.sin(pedal), c=Math.cos(pedal);
  u.armL.rotation.x=-.82; u.armR.rotation.x=-.82;
  u.armL.rotation.z=-.30; u.armR.rotation.z=.30;
  u.elbowL.rotation.x=-.38; u.elbowR.rotation.x=-.38;
  if(ebike){
    u.legL.rotation.x=-.62; u.legR.rotation.x=-.62;
    u.kneeL.rotation.x=.78; u.kneeR.rotation.x=.78;
  }else{
    u.legL.rotation.x=-.58-s*.34; u.legR.rotation.x=-.58+s*.34;
    u.kneeL.rotation.x=.72+c*.34; u.kneeR.rotation.x=.72-c*.34;
  }
  if(u.ankleL){u.ankleL.rotation.x=-.15;u.ankleR.rotation.x=-.15}
  if(u.torso)u.torso.rotation.x=.20;
  u.hips.position.y=.94;
  u.head.rotation.x=-.08;
}
function rideUpdate(dt){
  __ride.caughtCd=Math.max(0,__ride.caughtCd-dt);
  __ride.classCd=Math.max(0,__ride.classCd-dt);
  __ride.bellCd=Math.max(0,__ride.bellCd-dt);
  /* 老师骑电动车环境往返 */
  var tr=__teacherRide;
  if(tr){
    var day=typeof timeMin!=="undefined"&&timeMin>360&&timeMin<1140&&mode!=="menu";
    tr.g.visible=day; tr.rider.visible=day;
    if(day){
      if(tr.pause>0){tr.pause-=dt}
      else{
        tr.t+=dt*tr.dir/16;
        if(tr.t>=1){tr.t=1;tr.dir=-1;tr.pause=14}
        if(tr.t<=0){tr.t=0;tr.dir=1;tr.pause=20}
      }
      var x=132+(76-132)*tr.t, z=14.5+Math.sin(tr.t*Math.PI)*3.5;
      var heading=tr.dir>0?-Math.PI/2:Math.PI/2;
      tr.g.position.set(x,0,z); tr.g.rotation.y=heading;
      tr.g.rotation.z=0;
      var spin=tr.pause>0?0:dt*5.5/.3;
      tr.g.userData.wf.rotation.x+=spin; tr.g.userData.wr.rotation.x+=spin;
      tr.rider.position.set(x,.5,z); tr.rider.rotation.y=heading;
      ridePosePerson(tr.rider.userData,0,true);
    }
  }
  var b=__ride.bike;
  if(!b)return;
  if(mode==="menu"){__ride.bike=null;__ride.speed=0;return}
  /* 车跟人走, 转弯侧倾, 车轮/脚踏转 */
  b.g.position.set(player.position.x,groundY(),player.position.z);
  b.g.rotation.y=player.rotation.y;
  b.g.rotation.z=-__ride.steer*Math.min(1,Math.abs(__ride.speed)/7)*.22;
  var wspin=dt*__ride.speed/b.g.userData.wheelR;
  b.g.userData.wf.rotation.x+=wspin;
  b.g.userData.wr.rotation.x+=wspin;
  b.g.userData.crank.rotation.x=b.ebike?0:__ride.pedal;
  player.position.y=groundY()+(b.ebike?.46:.5);
  /* 程序化人物姿势 (绑骨时由 rigLifeOverlay 同步叠) */
  if(!(typeof rigTrial!=="undefined"&&rigTrial.on&&rigTrial.group&&
       rigTrial.group.visible))
    ridePosePerson(player.userData,__ride.pedal,b.ebike);
  /* 老师反应 */
  var nearTeacher=null,nd=10;
  npcs.forEach(function(n){
    if(!n.teacher||!n.g.visible)return;
    var d=Math.hypot(player.position.x-n.g.position.x,
      player.position.z-n.g.position.z);
    if(d<nd){nd=d;nearTeacher=n}
  });
  if(yue.visible&&Math.hypot(player.position.x-yue.position.x,
      player.position.z-yue.position.z)<nd)nearTeacher={name:"岳主任"};
  if(nearTeacher&&Math.abs(__ride.speed)>.8){
    if(b.ebike&&__ride.caughtCd<=0){
      __ride.caughtCd=25; __ride.speed*=.15;
      stats.mood=Math.max(0,stats.mood-4); renderStats();
      toast(nearTeacher.name+"叫住你了",
        "「谁让你骑老师电动车的？下来！」批评了几句，幸好没记名。没被发现的时候倒是没事。",true);
      if(navigator.vibrate)try{navigator.vibrate([30,40,30])}catch(_e){}
    }else if(!b.ebike&&mode==="gao"&&typeof isClassTime==="function"&&
        isClassTime()&&__ride.classCd<=0){
      __ride.classCd=30;
      toast(nearTeacher.name+"提醒你",
        "「上课时间还在校园里骑车？赶紧回教室。」");
    }
  }
}
/* 小地图 (GTA 式): 圆形、随速度缩放、玩家箭头+作息/纪念章标记 */
var __minimapRange=62;
function drawMinimap(){
  var cv=$("minimap"); if(!cv||mode==="menu")return;
  var ctx=cv.getContext("2d"), W=cv.width, C=W/2;
  var spd=(typeof __ride!=="undefined"&&__ride.bike)?Math.abs(__ride.speed):
    (typeof actSpdS!=="undefined"?actSpdS:0);
  var targetR=58+Math.min(1,spd/9)*62;
  __minimapRange+=(targetR-__minimapRange)*.08;
  var R=__minimapRange, sc=C/R;
  ctx.clearRect(0,0,W,W);
  ctx.save();
  ctx.beginPath(); ctx.arc(C,C,C-2,0,7); ctx.clip();
  ctx.fillStyle="rgba(24,36,30,.88)"; ctx.fillRect(0,0,W,W);
  var px=player.position.x, pz=player.position.z;
  function X(wx){return C+(wx-px)*sc}
  function Z(wz){return C+(wz-pz)*sc}
  (typeof mapRects!=="undefined"?mapRects:[]).forEach(function(r){
    var x=X(r.x-r.w/2), z=Z(r.z-r.d/2), w=r.w*sc, d=r.d*sc;
    if(x+w<0||z+d<0||x>W||z>W)return;
    ctx.fillStyle=r.c||"#8a6a52";
    ctx.globalAlpha=r.h?.95:.55;
    if(r.oval){ctx.beginPath();ctx.ellipse(X(r.x),Z(r.z),w/2,d/2,0,0,7);ctx.fill()}
    else ctx.fillRect(x,z,Math.max(1.5,w),Math.max(1.5,d));
  });
  ctx.globalAlpha=1;
  /* 自行车/电动车小点 */
  __bikes.forEach(function(b){
    var x=X(b.g.position.x), z=Z(b.g.position.z);
    if(x<4||z<4||x>W-4||z>W-4)return;
    ctx.fillStyle=b.ebike?"#ff9a5c":"#7ec8ff";
    ctx.beginPath(); ctx.arc(x,z,3.2,0,7); ctx.fill();
  });
  /* 作息目标/纪念章 */
  var tx=null,tz=null;
  if(mode==="gao"&&typeof schedule!=="undefined"&&taskIdx<schedule.length){
    tx=schedule[taskIdx].x; tz=schedule[taskIdx].z;
  }
  if(tx!=null){
    var gx=X(tx), gz=Z(tz);
    gx=Math.max(10,Math.min(W-10,gx)); gz=Math.max(10,Math.min(W-10,gz));
    ctx.fillStyle="#ffd76a";
    ctx.beginPath(); ctx.arc(gx,gz,5,0,7); ctx.fill();
    ctx.strokeStyle="rgba(255,215,106,.7)"; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(gx,gz,8.5,0,7); ctx.stroke();
  }
  /* 玩家箭头 */
  ctx.translate(C,C); ctx.rotate(Math.PI-player.rotation.y);
  ctx.fillStyle="#fff";
  ctx.beginPath(); ctx.moveTo(0,-9); ctx.lineTo(6,7); ctx.lineTo(0,3.5);
  ctx.lineTo(-6,7); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle="rgba(255,255,255,.85)";
  ctx.font="700 15px sans-serif"; ctx.textAlign="center";
  ctx.fillText("N",C,17);
}

function updateActAnim(dt){
  if(!__actAnim)return;
  var a=__actAnim; a.t+=dt;
  var k=Math.sin(Math.min(1,a.t/a.dur)*Math.PI);
  var u=player.userData;
  if(a.id==="wave"){u.armR.rotation.x=-2.6*k;u.elbowR.rotation.z=Math.sin(a.t*14)*.5*k}
  else if(a.id==="nod")u.head.rotation.x=.42*k;
  else if(a.id==="shake")u.head.rotation.y=Math.sin(a.t*9)*.5*k;
  else if(a.id==="point"){u.armR.rotation.x=-1.5*k;u.elbowR.rotation.x=-.1*k}
  else if(a.id==="heart"){u.armL.rotation.x=-2.4*k;u.armR.rotation.x=-2.4*k;
    u.elbowL.rotation.x=-1.9*k;u.elbowR.rotation.x=-1.9*k}
  else if(a.id==="thumb"){u.armR.rotation.x=-.9*k;u.elbowR.rotation.x=-1.8*k}
  else if(a.id==="stretch"){u.armL.rotation.x=-3*k;u.armR.rotation.x=-3*k;
    u.torso.rotation.x=-.22*k}
  else if(a.id==="yawn"){u.armR.rotation.x=-1.9*k;u.elbowR.rotation.x=-2.2*k;
    u.head.rotation.x=-.25*k}
  else if(a.id==="crouch"||a.id==="sit"){u.hips.position.y-=.42*k;
    u.kneeL.rotation.x+=1.5*k;u.kneeR.rotation.x+=1.5*k}
  else if(a.id==="lie"){u.hips.rotation.x=-1.35*k;u.hips.position.y-=.55*k}
  else if(a.id==="lean"){u.torso.rotation.x=.24*k;u.armL.rotation.x=.5*k;
    u.armR.rotation.x=.5*k}
  else if(a.id==="phone"||a.id==="drink"){u.armR.rotation.x=-1.15*k;
    u.elbowR.rotation.x=-1.5*k;u.head.rotation.x=.38*k}
  else if(a.id==="selfie"){u.armR.rotation.x=-1.7*k;u.elbowR.rotation.x=-.35*k;
    u.head.rotation.z=.14*k}
  else if(a.id==="pushup"){u.hips.rotation.x=1.25*k;
    u.hips.position.y-=(.62+Math.sin(a.t*6)*.09)*k}
  else if(a.id==="legpress"){u.legR.rotation.x=-1.15*k;u.torso.rotation.x=.5*k}
  else if(a.id==="push"){u.armL.rotation.x=-1.45*k;u.armR.rotation.x=-1.45*k}
  else if(a.id==="punch"){u.armR.rotation.x=-1.55*k;u.torso.rotation.y=.45*k}
  else if(a.id==="dodge"){u.hips.position.x+=.0;u.torso.rotation.z=.55*k;
    u.head.rotation.z=.4*k}
  if(a.t>=a.dur)__actAnim=null;
}
/* 代入感身体反馈 (A508): 饿/累/冷热/跑喘, 低打扰小字, 不弹窗 */
var __bodyAt=0;
function updateBodyFeel(dt){
  if(mode!=="gao"||paused)return;
  __bodyAt-=dt; if(__bodyAt>0)return;
  __bodyAt=55+Math.random()*50;
  var season=(typeof __seasonGNow==="function")?__seasonGNow():"";
  var line=null;
  if(stats.hunger>78)line="肚子咕咕叫了，下一顿得好好吃";
  else if(stats.sleep<26)line="眼皮打架，哈欠一个接一个";
  else if(season==="winter"&&!indoor)line="哈出一口白气，搓搓手往袖子里缩";
  else if(season==="summer"&&!indoor)line="后背出汗了，拿课本扇两下风";
  else if(stats.fatigue>80)line="腿有点沉，跑操的后劲还没过";
  if(line)landmarkCaption("",line);
}
/* NPC 情侣与老师逮情侣 (A511): 课间/晚自习后成对走, 含蓄纯情;
   巡查老师靠近时慌张分开, 玩家自己谈也同样会被提醒 */
var __coupleAt=0;
function updateCouples(dt){
  if(mode==="menu"||paused||__scenic||deepNightEmpty(timeMin))return;
  __coupleAt-=dt; if(__coupleAt>0)return;
  __coupleAt=.8;
  var pairs=[[1,2],[5,6]];
  var teacherNear=false;
  npcs.forEach(function(n){if(n.teacher&&n.g.visible&&
    Math.hypot(n.g.position.x-player.position.x,n.g.position.z-player.position.z)<16)
    teacherNear=true});
  if(window.__partner&&teacherNear&&Math.random()<.25){
    landmarkCaption("","老师往这边来了——你俩赶紧装作讨论题，自然点");
  }
  pairs.forEach(function(pr){
    var a=npcs[pr[0]],b=npcs[pr[1]];
    if(!a||!b||!a.g.visible||!b.g.visible)return;
    var d=Math.hypot(a.g.position.x-player.position.x,a.g.position.z-player.position.z);
    if(d>42)return;
    var tx=a.g.position.x+.85,tz=a.g.position.z+.3;
    b.g.position.x+=(tx-b.g.position.x)*.25;
    b.g.position.z+=(tz-b.g.position.z)*.25;
    if(teacherNear&&d<20&&Math.random()<.3){
      b.g.position.x+=2.6;   /* 被逮前慌张分开 */
      landmarkCaption("","那边一对赶紧分开走，老师在后面喊：「以学习为重！」");
    }
  });
}
setTimeout(function(){requestAnimationFrame(frame)},0);

/* rig-student.glb 的 base64 文本 (见 01a 说明; 06a setRigTrial 解码) */
/* rig-student.glb */
var __RIG_B64=[
"Z2xURgIAAABEDwEA1GYAAEpTT057ImFzc2V0Ijp7InZlcnNpb24iOiIyLjAiLCJnZW5lcmF0b3IiOiJnbHRmcGFjayAxLjMifSwiZXh0ZW5zaW",
"9uc1VzZWQiOlsiS0hSX21lc2hfcXVhbnRpemF0aW9uIiwiRVhUX21lc2hvcHRfY29tcHJlc3Npb24iXSwiZXh0ZW5zaW9uc1JlcXVpcmVkIjpb",
"IktIUl9tZXNoX3F1YW50aXphdGlvbiIsIkVYVF9tZXNob3B0X2NvbXByZXNzaW9uIl0sImJ1ZmZlcnMiOlt7ImJ5dGVMZW5ndGgiOjQzMDkyfS",
"x7ImJ5dGVMZW5ndGgiOjE1NTM2MCwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaG9wdF9jb21wcmVzc2lvbiI6eyJmYWxsYmFjayI6dHJ1ZX19fV0s",
"ImJ1ZmZlclZpZXdzIjpbeyJidWZmZXIiOjEsImJ5dGVPZmZzZXQiOjAsImJ5dGVMZW5ndGgiOjIxMTM2LCJieXRlU3RyaWRlIjo4LCJ0YXJnZX",
"QiOjM0OTYyLCJleHRlbnNpb25zIjp7IkVYVF9tZXNob3B0X2NvbXByZXNzaW9uIjp7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6MCwiYnl0ZUxl",
"bmd0aCI6OTc2OCwiYnl0ZVN0cmlkZSI6OCwibW9kZSI6IkFUVFJJQlVURVMiLCJjb3VudCI6MjY0Mn19fSx7ImJ1ZmZlciI6MSwiYnl0ZU9mZn",
"NldCI6MjExMzYsImJ5dGVMZW5ndGgiOjEwNTY4LCJieXRlU3RyaWRlIjo0LCJ0YXJnZXQiOjM0OTYyLCJleHRlbnNpb25zIjp7IkVYVF9tZXNo",
"b3B0X2NvbXByZXNzaW9uIjp7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6OTc2OCwiYnl0ZUxlbmd0aCI6NTMxNSwiYnl0ZVN0cmlkZSI6NCwibW",
"9kZSI6IkFUVFJJQlVURVMiLCJmaWx0ZXIiOiJPQ1RBSEVEUkFMIiwiY291bnQiOjI2NDJ9fX0seyJidWZmZXIiOjEsImJ5dGVPZmZzZXQiOjMx",
"NzA0LCJieXRlTGVuZ3RoIjoxMDU2OCwiYnl0ZVN0cmlkZSI6NCwidGFyZ2V0IjozNDk2MiwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaG9wdF9jb2",
"1wcmVzc2lvbiI6eyJidWZmZXIiOjAsImJ5dGVPZmZzZXQiOjE1MDg0LCJieXRlTGVuZ3RoIjozODEsImJ5dGVTdHJpZGUiOjQsIm1vZGUiOiJB",
"VFRSSUJVVEVTIiwiY291bnQiOjI2NDJ9fX0seyJidWZmZXIiOjEsImJ5dGVPZmZzZXQiOjQyMjcyLCJieXRlTGVuZ3RoIjoxMDU2OCwiYnl0ZV",
"N0cmlkZSI6NCwidGFyZ2V0IjozNDk2MiwiZXh0ZW5zaW9ucyI6eyJFWFRfbWVzaG9wdF9jb21wcmVzc2lvbiI6eyJidWZmZXIiOjAsImJ5dGVP",
"ZmZzZXQiOjE1NDY4LCJieXRlTGVuZ3RoIjoyNTgwLCJieXRlU3RyaWRlIjo0LCJtb2RlIjoiQVRUUklCVVRFUyIsImNvdW50IjoyNjQyfX19LH",
"siYnVmZmVyIjoxLCJieXRlT2Zmc2V0Ijo1Mjg0MCwiYnl0ZUxlbmd0aCI6MTA1NjgsImJ5dGVTdHJpZGUiOjQsInRhcmdldCI6MzQ5NjIsImV4",
"dGVuc2lvbnMiOnsiRVhUX21lc2hvcHRfY29tcHJlc3Npb24iOnsiYnVmZmVyIjowLCJieXRlT2Zmc2V0IjoxODA0OCwiYnl0ZUxlbmd0aCI6NT",
"cyOSwiYnl0ZVN0cmlkZSI6NCwibW9kZSI6IkFUVFJJQlVURVMiLCJjb3VudCI6MjY0Mn19fSx7ImJ1ZmZlciI6MSwiYnl0ZU9mZnNldCI6NjM0",
"MDgsImJ5dGVMZW5ndGgiOjMxMTI4LCJ0YXJnZXQiOjM0OTYzLCJleHRlbnNpb25zIjp7IkVYVF9tZXNob3B0X2NvbXByZXNzaW9uIjp7ImJ1Zm",
"ZlciI6MCwiYnl0ZU9mZnNldCI6MjM3ODAsImJ5dGVMZW5ndGgiOjU3MTIsImJ5dGVTdHJpZGUiOjIsIm1vZGUiOiJUUklBTkdMRVMiLCJjb3Vu",
"dCI6MTU1NjR9fX0seyJidWZmZXIiOjEsImJ5dGVPZmZzZXQiOjk0NTM2LCJieXRlTGVuZ3RoIjoyMTEyLCJleHRlbnNpb25zIjp7IkVYVF9tZX",
"Nob3B0X2NvbXByZXNzaW9uIjp7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6Mjk0OTIsImJ5dGVMZW5ndGgiOjE0ODAsImJ5dGVTdHJpZGUiOjY0",
"LCJtb2RlIjoiQVRUUklCVVRFUyIsImNvdW50IjozM319fSx7ImJ1ZmZlciI6MSwiYnl0ZU9mZnNldCI6OTY2NDgsImJ5dGVMZW5ndGgiOjEyMj",
"gsImV4dGVuc2lvbnMiOnsiRVhUX21lc2hvcHRfY29tcHJlc3Npb24iOnsiYnVmZmVyIjowLCJieXRlT2Zmc2V0IjozMDk3MiwiYnl0ZUxlbmd0",
"aCI6ODg4LCJieXRlU3RyaWRlIjo0LCJtb2RlIjoiQVRUUklCVVRFUyIsImNvdW50IjozMDd9fX0seyJidWZmZXIiOjEsImJ5dGVPZmZzZXQiOj",
"k3ODc2LCJieXRlTGVuZ3RoIjozNjYwLCJleHRlbnNpb25zIjp7IkVYVF9tZXNob3B0X2NvbXByZXNzaW9uIjp7ImJ1ZmZlciI6MCwiYnl0ZU9m",
"ZnNldCI6MzE4NjAsImJ5dGVMZW5ndGgiOjc5MCwiYnl0ZVN0cmlkZSI6MTIsIm1vZGUiOiJBVFRSSUJVVEVTIiwiZmlsdGVyIjoiRVhQT05FTl",
"RJQUwiLCJjb3VudCI6MzA1fX19LHsiYnVmZmVyIjoxLCJieXRlT2Zmc2V0IjoxMDE1MzYsImJ5dGVMZW5ndGgiOjUzODI0LCJleHRlbnNpb25z",
"Ijp7IkVYVF9tZXNob3B0X2NvbXByZXNzaW9uIjp7ImJ1ZmZlciI6MCwiYnl0ZU9mZnNldCI6MzI2NTIsImJ5dGVMZW5ndGgiOjEwNDM3LCJieX",
"RlU3RyaWRlIjo4LCJtb2RlIjoiQVRUUklCVVRFUyIsImZpbHRlciI6IlFVQVRFUk5JT04iLCJjb3VudCI6NjcyOH19fV0sImFjY2Vzc29ycyI6",
"W3siYnVmZmVyVmlldyI6MCwiYnl0ZU9mZnNldCI6MCwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjI2NDIsInR5cGUiOiJWRUMzIiwibW",
"luIjpbMCwwLDBdLCJtYXgiOlsxNjM4MywxNTk5OSwyODc2XX0seyJidWZmZXJWaWV3IjoxLCJieXRlT2Zmc2V0IjowLCJjb21wb25lbnRUeXBl",
"Ijo1MTIwLCJjb3VudCI6MjY0MiwidHlwZSI6IlZFQzMiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjIsImJ5dGVPZmZzZXQiOj",
"AsImNvbXBvbmVudFR5cGUiOjUxMjEsImNvdW50IjoyNjQyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6",
"MywiYnl0ZU9mZnNldCI6MCwiY29tcG9uZW50VHlwZSI6NTEyMSwiY291bnQiOjI2NDIsInR5cGUiOiJWRUM0In0seyJidWZmZXJWaWV3Ijo0LC",
"JieXRlT2Zmc2V0IjowLCJjb21wb25lbnRUeXBlIjo1MTIxLCJjb3VudCI6MjY0MiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7",
"ImJ1ZmZlclZpZXciOjUsImJ5dGVPZmZzZXQiOjAsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoxNTU2NCwidHlwZSI6IlNDQUxBUiJ9LH",
"siYnVmZmVyVmlldyI6NiwiYnl0ZU9mZnNldCI6MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjMzLCJ0eXBlIjoiTUFUNCJ9LHsiYnVm",
"ZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI1MSwidHlwZSI6IlNDQUxBUiIsIm1pbiI6Wz",
"BdLCJtYXgiOls4LjMzMzMzMzk3XX0seyJidWZmZXJWaWV3Ijo3LCJieXRlT2Zmc2V0IjoxMDA0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3Vu",
"dCI6MSwidHlwZSI6IlNDQUxBUiIsIm1pbiI6WzBdLCJtYXgiOlswXX0seyJidWZmZXJWaWV3Ijo4LCJieXRlT2Zmc2V0IjowLCJjb21wb25lbn",
"RUeXBlIjo1MTI2LCJjb3VudCI6MjUxLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MCwiY29tcG9uZW50VHlw",
"ZSI6NTEyMiwiY291bnQiOjI1MSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOj",
"IwMDgsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyNTEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3",
"Ijo5LCJieXRlT2Zmc2V0Ijo0MDE2LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjUxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOn",
"RydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NjAyNCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjI1MSwidHlwZSI6IlZF",
"QzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjgwMzIsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW",
"50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6ODA0MCwiY29tcG9uZW50",
"VHlwZSI6NTEyMiwiY291bnQiOjI1MSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZX",
"QiOjEwMDQ4LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjUxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVy",
"VmlldyI6OSwiYnl0ZU9mZnNldCI6MTIwNTYsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyNTEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaX",
"plZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoxNDA2NCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjI1MSwidHlw",
"ZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjE2MDcyLCJjb21wb25lbnRUeXBlIjo1MT",
"IyLCJjb3VudCI6MjUxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MTgwODAs",
"ImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyNTEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LC",
"JieXRlT2Zmc2V0IjoyMDA4OCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjI1MSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVl",
"fSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjIyMDk2LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjUxLCJ0eXBlIjoiVkVDNC",
"IsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MjQxMDQsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50",
"IjoyNTEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjoyNjExMiwiY29tcG9uZW",
"50VHlwZSI6NTEyMiwiY291bnQiOjI1MSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZz",
"ZXQiOjI4MTIwLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjUxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZm",
"VyVmlldyI6OSwiYnl0ZU9mZnNldCI6MzAxMjgsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6",
"ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MzAxMzYsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoxLCJ0eXBlIj",
"oiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MzAxNDQsImNvbXBvbmVudFR5cGUiOjUxMjIs",
"ImNvdW50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MzAxNTIsImNvbX",
"BvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyNTEsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRl",
"T2Zmc2V0IjozMjE2MCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjI1MSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7Im",
"J1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjM0MTY4LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjUxLCJ0eXBlIjoiVkVDNCIsIm5v",
"cm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6MzYxNzYsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyNT",
"EsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0IjozODE4NCwiY29tcG9uZW50VHlw",
"ZSI6NTEyMiwiY291bnQiOjI1MSwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOj",
"QwMTkyLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjUxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmll",
"dyI6OSwiYnl0ZU9mZnNldCI6NDIyMDAsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOn",
"RydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDIyMDgsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoxLCJ0eXBlIjoiVkVD",
"NCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDIyMTYsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW",
"50IjoxLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6NywiYnl0ZU9mZnNldCI6MTAwOCwiY29tcG9uZW50",
"VHlwZSI6NTEyNiwiY291bnQiOjIyLCJ0eXBlIjoiU0NBTEFSIiwibWluIjpbMF0sIm1heCI6WzAuNzAwMDAwMDQ4XX0seyJidWZmZXJWaWV3Ij",
"o4LCJieXRlT2Zmc2V0IjozMDEyLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo5",
"LCJieXRlT2Zmc2V0Ijo0MjIyNCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjIyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydW",
"V9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDI0MDAsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyMiwidHlwZSI6IlZFQzQi",
"LCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjQyNTc2LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudC",
"I6MjIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0Mjc1MiwiY29tcG9uZW50",
"VHlwZSI6NTEyMiwiY291bnQiOjIyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldC",
"I6NDI5MjgsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZp",
"ZXciOjksImJ5dGVPZmZzZXQiOjQzMTA0LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZC",
"I6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0MzI4MCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjIyLCJ0eXBlIjoi",
"VkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDM0NTYsImNvbXBvbmVudFR5cGUiOjUxMjIsIm",
"NvdW50IjoyMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjQzNjMyLCJjb21w",
"b25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2",
"Zmc2V0Ijo0MzgwOCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjIyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVm",
"ZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDM5ODQsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyMiwidHlwZSI6IlZFQzQiLCJub3JtYW",
"xpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjQ0MTYwLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjIsInR5",
"cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0NDMzNiwiY29tcG9uZW50VHlwZSI6NT",
"EyMiwiY291bnQiOjIyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDQ1MTIs",
"ImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksIm",
"J5dGVPZmZzZXQiOjQ0Njg4LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0s",
"eyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0NDg2NCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjIyLCJ0eXBlIjoiVkVDNCIsIm",
"5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDUwNDAsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50Ijoy",
"MiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjQ1MjE2LCJjb21wb25lbnRUeX",
"BlIjo1MTIyLCJjb3VudCI6MjIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0",
"NTM5MiwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjIyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldy",
"I6OSwiYnl0ZU9mZnNldCI6NDU1NjgsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0",
"cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjQ1NzQ0LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjIsInR5cGUiOiJWRU",
"M0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0NTkyMCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291",
"bnQiOjIyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDYwOTYsImNvbXBvbm",
"VudFR5cGUiOjUxMjIsImNvdW50IjoyMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZz",
"ZXQiOjQ2MjcyLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MjIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZX",
"JWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0NjQ0OCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjIyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6",
"ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDY2MjQsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoyMiwidHlwZS",
"I6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjQ2ODAwLCJjb21wb25lbnRUeXBlIjo1MTIy",
"LCJjb3VudCI6MjIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0Njk3NiwiY2",
"9tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjIyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6NywiYnl0",
"ZU9mZnNldCI6MTA5NiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjMyLCJ0eXBlIjoiU0NBTEFSIiwibWluIjpbMF0sIm1heCI6WzEuMD",
"MzMzMzNDJdfSx7ImJ1ZmZlclZpZXciOjcsImJ5dGVPZmZzZXQiOjEyMjQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxLCJ0eXBlIjoi",
"U0NBTEFSIiwibWluIjpbMF0sIm1heCI6WzBdfSx7ImJ1ZmZlclZpZXciOjgsImJ5dGVPZmZzZXQiOjMyNzYsImNvbXBvbmVudFR5cGUiOjUxMj",
"YsImNvdW50IjozMiwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjQ3MTUyLCJjb21wb25lbnRUeXBlIjo1MTIy",
"LCJjb3VudCI6MzIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0NzQwOCwiY2",
"9tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0",
"ZU9mZnNldCI6NDc2NjQsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjozMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7Im",
"J1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjQ3OTIwLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MzIsInR5cGUiOiJWRUM0Iiwibm9y",
"bWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0ODE3NiwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjMyLC",
"J0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDg0MzIsImNvbXBvbmVudFR5cGUi",
"OjUxMjIsImNvdW50IjozMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjQ4Nj",
"g4LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MzIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5",
"LCJieXRlT2Zmc2V0Ijo0ODk0NCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydW",
"V9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NDkyMDAsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjozMiwidHlwZSI6IlZFQzQi",
"LCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjQ5NDU2LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudC",
"I6MzIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo0OTcxMiwiY29tcG9uZW50",
"VHlwZSI6NTEyMiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldC",
"I6NDk5NjgsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjozMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZp",
"ZXciOjksImJ5dGVPZmZzZXQiOjUwMjI0LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MzIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZC",
"I6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo1MDQ4MCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjMyLCJ0eXBlIjoi",
"VkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NTA3MzYsImNvbXBvbmVudFR5cGUiOjUxMjIsIm",
"NvdW50IjozMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjUwOTkyLCJjb21w",
"b25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MzIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2",
"Zmc2V0Ijo1MTI0OCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVm",
"ZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NTE1MDQsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjozMiwidHlwZSI6IlZFQzQiLCJub3JtYW",
"xpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjUxNzYwLCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MSwidHlw",
"ZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjUxNzY4LCJjb21wb25lbnRUeXBlIjo1MT",
"IyLCJjb3VudCI6MzIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo1MjAyNCwi",
"Y29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYn",
"l0ZU9mZnNldCI6NTIyODAsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjozMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7",
"ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjUyNTM2LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MzIsInR5cGUiOiJWRUM0Iiwibm",
"9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ijo5LCJieXRlT2Zmc2V0Ijo1Mjc5MiwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjMy",
"LCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRydWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NTMwNDgsImNvbXBvbmVudFR5cG",
"UiOjUxMjIsImNvdW50IjozMiwidHlwZSI6IlZFQzQiLCJub3JtYWxpemVkIjp0cnVlfSx7ImJ1ZmZlclZpZXciOjksImJ5dGVPZmZzZXQiOjUz",
"MzA0LCJjb21wb25lbnRUeXBlIjo1MTIyLCJjb3VudCI6MzIsInR5cGUiOiJWRUM0Iiwibm9ybWFsaXplZCI6dHJ1ZX0seyJidWZmZXJWaWV3Ij",
"o5LCJieXRlT2Zmc2V0Ijo1MzU2MCwiY29tcG9uZW50VHlwZSI6NTEyMiwiY291bnQiOjMyLCJ0eXBlIjoiVkVDNCIsIm5vcm1hbGl6ZWQiOnRy",
"dWV9LHsiYnVmZmVyVmlldyI6OSwiYnl0ZU9mZnNldCI6NTM4MTYsImNvbXBvbmVudFR5cGUiOjUxMjIsImNvdW50IjoxLCJ0eXBlIjoiVkVDNC",
"IsIm5vcm1hbGl6ZWQiOnRydWV9XSwibWF0ZXJpYWxzIjpbeyJuYW1lIjoiU3R1ZGVudE1hdCIsInBick1ldGFsbGljUm91Z2huZXNzIjp7Im1l",
"dGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuODUwMDAwMDI0fSwiZG91YmxlU2lkZWQiOnRydWV9XSwibWVzaGVzIjpbeyJwcm",
"ltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjowLCJOT1JNQUwiOjEsIkNPTE9SXzAiOjIsIkpPSU5UU18wIjozLCJXRUlHSFRT",
"XzAiOjR9LCJpbmRpY2VzIjo1LCJtYXRlcmlhbCI6MH1dfV0sInNraW5zIjpbeyJuYW1lIjoiQXJtYXR1cmUiLCJqb2ludHMiOlszMyw1LDQsMy",
"wyLDEsMTAsOSw4LDcsNiwzMiwzMSwzMCwxOCwxNywxNiwxNSwxNCwxMywxMiwxMSwyMSwyMCwxOSwyOSwyOCwyNywyNiwyNSwyNCwyMywyMl0s",
"ImludmVyc2VCaW5kTWF0cmljZXMiOjZ9XSwiYW5pbWF0aW9ucyI6W3sibmFtZSI6ImlkbGUiLCJzYW1wbGVycyI6W3siaW5wdXQiOjcsIm91dH",
"B1dCI6OX0seyJpbnB1dCI6Nywib3V0cHV0IjoxMH0seyJpbnB1dCI6Nywib3V0cHV0IjoxMX0seyJpbnB1dCI6Nywib3V0cHV0IjoxMn0seyJp",
"bnB1dCI6Nywib3V0cHV0IjoxM30seyJpbnB1dCI6OCwib3V0cHV0IjoxNH0seyJpbnB1dCI6Nywib3V0cHV0IjoxNX0seyJpbnB1dCI6Nywib3",
"V0cHV0IjoxNn0seyJpbnB1dCI6Nywib3V0cHV0IjoxN30seyJpbnB1dCI6Nywib3V0cHV0IjoxOH0seyJpbnB1dCI6Nywib3V0cHV0IjoxOX0s",
"eyJpbnB1dCI6Nywib3V0cHV0IjoyMH0seyJpbnB1dCI6Nywib3V0cHV0IjoyMX0seyJpbnB1dCI6Nywib3V0cHV0IjoyMn0seyJpbnB1dCI6Ny",
"wib3V0cHV0IjoyM30seyJpbnB1dCI6Nywib3V0cHV0IjoyNH0seyJpbnB1dCI6Nywib3V0cHV0IjoyNX0seyJpbnB1dCI6OCwib3V0cHV0Ijoy",
"NiwiaW50ZXJwb2xhdGlvbiI6IlNURVAifSx7ImlucHV0Ijo4LCJvdXRwdXQiOjI3LCJpbnRlcnBvbGF0aW9uIjoiU1RFUCJ9LHsiaW5wdXQiOj",
"gsIm91dHB1dCI6MjgsImludGVycG9sYXRpb24iOiJTVEVQIn0seyJpbnB1dCI6Nywib3V0cHV0IjoyOX0seyJpbnB1dCI6Nywib3V0cHV0Ijoz",
"MH0seyJpbnB1dCI6Nywib3V0cHV0IjozMX0seyJpbnB1dCI6Nywib3V0cHV0IjozMn0seyJpbnB1dCI6Nywib3V0cHV0IjozM30seyJpbnB1dC",
"I6Nywib3V0cHV0IjozNH0seyJpbnB1dCI6OCwib3V0cHV0IjozNSwiaW50ZXJwb2xhdGlvbiI6IlNURVAifSx7ImlucHV0Ijo4LCJvdXRwdXQi",
"OjM2LCJpbnRlcnBvbGF0aW9uIjoiU1RFUCJ9LHsiaW5wdXQiOjgsIm91dHB1dCI6MzcsImludGVycG9sYXRpb24iOiJTVEVQIn1dLCJjaGFubm",
"VscyI6W3sic2FtcGxlciI6MCwidGFyZ2V0Ijp7Im5vZGUiOjMzLCJwYXRoIjoidHJhbnNsYXRpb24ifX0seyJzYW1wbGVyIjoxLCJ0YXJnZXQi",
"Onsibm9kZSI6MzMsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjIsInRhcmdldCI6eyJub2RlIjo1LCJwYXRoIjoicm90YXRpb24ifX",
"0seyJzYW1wbGVyIjozLCJ0YXJnZXQiOnsibm9kZSI6NCwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6NCwidGFyZ2V0Ijp7Im5vZGUi",
"OjMsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjUsInRhcmdldCI6eyJub2RlIjoyLCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbG",
"VyIjo2LCJ0YXJnZXQiOnsibm9kZSI6MTAsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjcsInRhcmdldCI6eyJub2RlIjo5LCJwYXRo",
"Ijoicm90YXRpb24ifX0seyJzYW1wbGVyIjo4LCJ0YXJnZXQiOnsibm9kZSI6OCwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6OSwidG",
"FyZ2V0Ijp7Im5vZGUiOjcsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjEwLCJ0YXJnZXQiOnsibm9kZSI6MzIsInBhdGgiOiJyb3Rh",
"dGlvbiJ9fSx7InNhbXBsZXIiOjExLCJ0YXJnZXQiOnsibm9kZSI6MzEsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjEyLCJ0YXJnZX",
"QiOnsibm9kZSI6MzAsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjEzLCJ0YXJnZXQiOnsibm9kZSI6MTgsInBhdGgiOiJyb3RhdGlv",
"biJ9fSx7InNhbXBsZXIiOjE0LCJ0YXJnZXQiOnsibm9kZSI6MTcsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjE1LCJ0YXJnZXQiOn",
"sibm9kZSI6MTYsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjE2LCJ0YXJnZXQiOnsibm9kZSI6MTUsInBhdGgiOiJyb3RhdGlvbiJ9",
"fSx7InNhbXBsZXIiOjE3LCJ0YXJnZXQiOnsibm9kZSI6MTQsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjE4LCJ0YXJnZXQiOnsibm",
"9kZSI6MTMsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjE5LCJ0YXJnZXQiOnsibm9kZSI6MTIsInBhdGgiOiJyb3RhdGlvbiJ9fSx7",
"InNhbXBsZXIiOjIwLCJ0YXJnZXQiOnsibm9kZSI6MjEsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjIxLCJ0YXJnZXQiOnsibm9kZS",
"I6MjAsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjIyLCJ0YXJnZXQiOnsibm9kZSI6MjksInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNh",
"bXBsZXIiOjIzLCJ0YXJnZXQiOnsibm9kZSI6MjgsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjI0LCJ0YXJnZXQiOnsibm9kZSI6Mj",
"csInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjI1LCJ0YXJnZXQiOnsibm9kZSI6MjYsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBs",
"ZXIiOjI2LCJ0YXJnZXQiOnsibm9kZSI6MjUsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjI3LCJ0YXJnZXQiOnsibm9kZSI6MjQsIn",
"BhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjI4LCJ0YXJnZXQiOnsibm9kZSI6MjMsInBhdGgiOiJyb3RhdGlvbiJ9fV19LHsibmFtZSI6",
"InJ1biIsInNhbXBsZXJzIjpbeyJpbnB1dCI6MzgsIm91dHB1dCI6Mzl9LHsiaW5wdXQiOjM4LCJvdXRwdXQiOjQwfSx7ImlucHV0IjozOCwib3",
"V0cHV0Ijo0MX0seyJpbnB1dCI6MzgsIm91dHB1dCI6NDJ9LHsiaW5wdXQiOjM4LCJvdXRwdXQiOjQzfSx7ImlucHV0IjozOCwib3V0cHV0Ijo0",
"NH0seyJpbnB1dCI6MzgsIm91dHB1dCI6NDV9LHsiaW5wdXQiOjM4LCJvdXRwdXQiOjQ2fSx7ImlucHV0IjozOCwib3V0cHV0Ijo0N30seyJpbn",
"B1dCI6MzgsIm91dHB1dCI6NDh9LHsiaW5wdXQiOjM4LCJvdXRwdXQiOjQ5fSx7ImlucHV0IjozOCwib3V0cHV0Ijo1MH0seyJpbnB1dCI6Mzgs",
"Im91dHB1dCI6NTF9LHsiaW5wdXQiOjM4LCJvdXRwdXQiOjUyfSx7ImlucHV0IjozOCwib3V0cHV0Ijo1M30seyJpbnB1dCI6MzgsIm91dHB1dC",
"I6NTR9LHsiaW5wdXQiOjM4LCJvdXRwdXQiOjU1fSx7ImlucHV0IjozOCwib3V0cHV0Ijo1Nn0seyJpbnB1dCI6MzgsIm91dHB1dCI6NTd9LHsi",
"aW5wdXQiOjM4LCJvdXRwdXQiOjU4fSx7ImlucHV0IjozOCwib3V0cHV0Ijo1OX0seyJpbnB1dCI6MzgsIm91dHB1dCI6NjB9LHsiaW5wdXQiOj",
"M4LCJvdXRwdXQiOjYxfSx7ImlucHV0IjozOCwib3V0cHV0Ijo2Mn0seyJpbnB1dCI6MzgsIm91dHB1dCI6NjN9LHsiaW5wdXQiOjM4LCJvdXRw",
"dXQiOjY0fSx7ImlucHV0IjozOCwib3V0cHV0Ijo2NX0seyJpbnB1dCI6MzgsIm91dHB1dCI6NjZ9LHsiaW5wdXQiOjM4LCJvdXRwdXQiOjY3fV",
"0sImNoYW5uZWxzIjpbeyJzYW1wbGVyIjowLCJ0YXJnZXQiOnsibm9kZSI6MzMsInBhdGgiOiJ0cmFuc2xhdGlvbiJ9fSx7InNhbXBsZXIiOjEs",
"InRhcmdldCI6eyJub2RlIjozMywicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MiwidGFyZ2V0Ijp7Im5vZGUiOjUsInBhdGgiOiJyb3",
"RhdGlvbiJ9fSx7InNhbXBsZXIiOjMsInRhcmdldCI6eyJub2RlIjo0LCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjo0LCJ0YXJnZXQi",
"Onsibm9kZSI6MywicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6NSwidGFyZ2V0Ijp7Im5vZGUiOjIsInBhdGgiOiJyb3RhdGlvbiJ9fS",
"x7InNhbXBsZXIiOjYsInRhcmdldCI6eyJub2RlIjoxMCwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6NywidGFyZ2V0Ijp7Im5vZGUi",
"OjksInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjgsInRhcmdldCI6eyJub2RlIjo4LCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbG",
"VyIjo5LCJ0YXJnZXQiOnsibm9kZSI6NywicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MTAsInRhcmdldCI6eyJub2RlIjozMiwicGF0",
"aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MTEsInRhcmdldCI6eyJub2RlIjozMSwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MT",
"IsInRhcmdldCI6eyJub2RlIjozMCwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MTMsInRhcmdldCI6eyJub2RlIjoxOCwicGF0aCI6",
"InJvdGF0aW9uIn19LHsic2FtcGxlciI6MTQsInRhcmdldCI6eyJub2RlIjoxNywicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MTUsIn",
"RhcmdldCI6eyJub2RlIjoxNiwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MTYsInRhcmdldCI6eyJub2RlIjoxNSwicGF0aCI6InJv",
"dGF0aW9uIn19LHsic2FtcGxlciI6MTcsInRhcmdldCI6eyJub2RlIjoxNCwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MTgsInRhcm",
"dldCI6eyJub2RlIjoxMywicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MTksInRhcmdldCI6eyJub2RlIjoxMiwicGF0aCI6InJvdGF0",
"aW9uIn19LHsic2FtcGxlciI6MjAsInRhcmdldCI6eyJub2RlIjoyMSwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MjEsInRhcmdldC",
"I6eyJub2RlIjoyMCwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MjIsInRhcmdldCI6eyJub2RlIjoyOSwicGF0aCI6InJvdGF0aW9u",
"In19LHsic2FtcGxlciI6MjMsInRhcmdldCI6eyJub2RlIjoyOCwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MjQsInRhcmdldCI6ey",
"Jub2RlIjoyNywicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MjUsInRhcmdldCI6eyJub2RlIjoyNiwicGF0aCI6InJvdGF0aW9uIn19",
"LHsic2FtcGxlciI6MjYsInRhcmdldCI6eyJub2RlIjoyNSwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MjcsInRhcmdldCI6eyJub2",
"RlIjoyNCwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MjgsInRhcmdldCI6eyJub2RlIjoyMywicGF0aCI6InJvdGF0aW9uIn19XX0s",
"eyJuYW1lIjoid2FsayIsInNhbXBsZXJzIjpbeyJpbnB1dCI6NjgsIm91dHB1dCI6NzB9LHsiaW5wdXQiOjY4LCJvdXRwdXQiOjcxfSx7ImlucH",
"V0Ijo2OCwib3V0cHV0Ijo3Mn0seyJpbnB1dCI6NjgsIm91dHB1dCI6NzN9LHsiaW5wdXQiOjY4LCJvdXRwdXQiOjc0fSx7ImlucHV0Ijo2OCwi",
"b3V0cHV0Ijo3NX0seyJpbnB1dCI6NjgsIm91dHB1dCI6NzZ9LHsiaW5wdXQiOjY4LCJvdXRwdXQiOjc3fSx7ImlucHV0Ijo2OCwib3V0cHV0Ij",
"o3OH0seyJpbnB1dCI6NjgsIm91dHB1dCI6Nzl9LHsiaW5wdXQiOjY4LCJvdXRwdXQiOjgwfSx7ImlucHV0Ijo2OCwib3V0cHV0Ijo4MX0seyJp",
"bnB1dCI6NjgsIm91dHB1dCI6ODJ9LHsiaW5wdXQiOjY4LCJvdXRwdXQiOjgzfSx7ImlucHV0Ijo2OCwib3V0cHV0Ijo4NH0seyJpbnB1dCI6Nj",
"gsIm91dHB1dCI6ODV9LHsiaW5wdXQiOjY4LCJvdXRwdXQiOjg2fSx7ImlucHV0Ijo2OCwib3V0cHV0Ijo4N30seyJpbnB1dCI6NjgsIm91dHB1",
"dCI6ODh9LHsiaW5wdXQiOjY5LCJvdXRwdXQiOjg5LCJpbnRlcnBvbGF0aW9uIjoiU1RFUCJ9LHsiaW5wdXQiOjY4LCJvdXRwdXQiOjkwfSx7Im",
"lucHV0Ijo2OCwib3V0cHV0Ijo5MX0seyJpbnB1dCI6NjgsIm91dHB1dCI6OTJ9LHsiaW5wdXQiOjY4LCJvdXRwdXQiOjkzfSx7ImlucHV0Ijo2",
"OCwib3V0cHV0Ijo5NH0seyJpbnB1dCI6NjgsIm91dHB1dCI6OTV9LHsiaW5wdXQiOjY4LCJvdXRwdXQiOjk2fSx7ImlucHV0Ijo2OCwib3V0cH",
"V0Ijo5N30seyJpbnB1dCI6NjksIm91dHB1dCI6OTh9XSwiY2hhbm5lbHMiOlt7InNhbXBsZXIiOjAsInRhcmdldCI6eyJub2RlIjozMywicGF0",
"aCI6InRyYW5zbGF0aW9uIn19LHsic2FtcGxlciI6MSwidGFyZ2V0Ijp7Im5vZGUiOjMzLCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIj",
"oyLCJ0YXJnZXQiOnsibm9kZSI6NSwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6MywidGFyZ2V0Ijp7Im5vZGUiOjQsInBhdGgiOiJy",
"b3RhdGlvbiJ9fSx7InNhbXBsZXIiOjQsInRhcmdldCI6eyJub2RlIjozLCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjo1LCJ0YXJnZX",
"QiOnsibm9kZSI6MiwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6NiwidGFyZ2V0Ijp7Im5vZGUiOjEwLCJwYXRoIjoicm90YXRpb24i",
"fX0seyJzYW1wbGVyIjo3LCJ0YXJnZXQiOnsibm9kZSI6OSwicGF0aCI6InJvdGF0aW9uIn19LHsic2FtcGxlciI6OCwidGFyZ2V0Ijp7Im5vZG",
"UiOjgsInBhdGgiOiJyb3RhdGlvbiJ9fSx7InNhbXBsZXIiOjksInRhcmdldCI6eyJub2RlIjo3LCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1w",
"bGVyIjoxMCwidGFyZ2V0Ijp7Im5vZGUiOjMyLCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoxMSwidGFyZ2V0Ijp7Im5vZGUiOjMxLC",
"JwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoxMiwidGFyZ2V0Ijp7Im5vZGUiOjMwLCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVy",
"IjoxMywidGFyZ2V0Ijp7Im5vZGUiOjE4LCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoxNCwidGFyZ2V0Ijp7Im5vZGUiOjE3LCJwYX",
"RoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoxNSwidGFyZ2V0Ijp7Im5vZGUiOjE2LCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjox",
"NiwidGFyZ2V0Ijp7Im5vZGUiOjE1LCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoxNywidGFyZ2V0Ijp7Im5vZGUiOjE0LCJwYXRoIj",
"oicm90YXRpb24ifX0seyJzYW1wbGVyIjoxOCwidGFyZ2V0Ijp7Im5vZGUiOjEzLCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoxOSwi",
"dGFyZ2V0Ijp7Im5vZGUiOjEyLCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoyMCwidGFyZ2V0Ijp7Im5vZGUiOjIxLCJwYXRoIjoicm",
"90YXRpb24ifX0seyJzYW1wbGVyIjoyMSwidGFyZ2V0Ijp7Im5vZGUiOjIwLCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoyMiwidGFy",
"Z2V0Ijp7Im5vZGUiOjI5LCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoyMywidGFyZ2V0Ijp7Im5vZGUiOjI4LCJwYXRoIjoicm90YX",
"Rpb24ifX0seyJzYW1wbGVyIjoyNCwidGFyZ2V0Ijp7Im5vZGUiOjI3LCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoyNSwidGFyZ2V0",
"Ijp7Im5vZGUiOjI2LCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoyNiwidGFyZ2V0Ijp7Im5vZGUiOjI1LCJwYXRoIjoicm90YXRpb2",
"4ifX0seyJzYW1wbGVyIjoyNywidGFyZ2V0Ijp7Im5vZGUiOjI0LCJwYXRoIjoicm90YXRpb24ifX0seyJzYW1wbGVyIjoyOCwidGFyZ2V0Ijp7",
"Im5vZGUiOjIzLCJwYXRoIjoicm90YXRpb24ifX1dfV0sIm5vZGVzIjpbeyJtZXNoIjowLCJza2luIjowLCJ0cmFuc2xhdGlvbiI6Wy0wLjkwMD",
"AwMDA5NSwtMC4wMDA0OTk5NjM3NiwtMC4xMzEwMDAxNjFdLCJzY2FsZSI6WzAuMDAwMTA5ODY5OTk0LDAuMDAwMTA5ODY5OTk0LDAuMDAwMTA5",
"ODY5OTk0XX0seyJuYW1lIjoibWl4YW1vcmlnOkxlZnRUb2VfRW5kIiwidHJhbnNsYXRpb24iOls1LjA2NjM5NDgxZS0wNyw0LjMzMjk3MDE0LC",
"04LjE4NjMyNTQzZS0wN10sInJvdGF0aW9uIjpbLTYuNTI5NDQ0MzZlLTA3LDEuMDgwNjg4ODllLTA3LC0xLjM0OTQzNTQ4ZS0wNywxXX0seyJu",
"YW1lIjoibWl4YW1vcmlnOkxlZnRUb2VCYXNlIiwidHJhbnNsYXRpb24iOls1LjI4OTkxMjIyZS0wNyw0LjI5NDg1MTc4LC0zLjI3ODI1NTQ2ZS",
"0wN10sInJvdGF0aW9uIjpbMC4xMTY2OTMwMzUsMC4wMDY5MDEwNTkzLDAuMDU4NjM0NDUyNSwwLjk5MTQxMTY4Nl0sInNjYWxlIjpbMC45OTk5",
"OTk5NCwxLDEuMDAwMDAwMTJdLCJjaGlsZHJlbiI6WzFdfSx7Im5hbWUiOiJtaXhhbW9yaWc6TGVmdEZvb3QiLCJ0cmFuc2xhdGlvbiI6Wy04Lj",
"Q4NDE0OTEzZS0wNywzNy40NjkzOTg1LC0xLjE5MzI1NzA1ZS0wOF0sInJvdGF0aW9uIjpbMC42MTcxNjUwMjksMC4wNTgzODgxMzI2LC0wLjA0",
"NjAwMzEzMzEsMC43ODMzMTQ3MDVdLCJzY2FsZSI6WzEuMDAwMDAwMTIsMSwwLjk5OTk5OTk0XSwiY2hpbGRyZW4iOlsyXX0seyJuYW1lIjoibW",
"l4YW1vcmlnOkxlZnRMZWciLCJ0cmFuc2xhdGlvbiI6Wy05Ljg3NjE2ODg2ZS0wNyw0NS4xNjQ4NjM2LC0yLjIzNjcxNzQ4ZS0xMF0sInJvdGF0",
"aW9uIjpbLTAuMDAxNDA2OTkyNDQsMS41NDE1NDEyMmUtMDYsLTAuMDAxMTcwNzkxMjIsMC45OTk5OTgzMzFdLCJzY2FsZSI6WzEsMC45OTk5OT",
"k5NCwxXSwiY2hpbGRyZW4iOlszXX0seyJuYW1lIjoibWl4YW1vcmlnOkxlZnRVcExlZyIsInRyYW5zbGF0aW9uIjpbOS4yODQwODQzMiwtNS42",
"Mjk1OTI5LC0wLjM3NjA3ODY5NV0sInJvdGF0aW9uIjpbLTMuODA3MzUxNWUtMDYsLTAuMDAwNTEzNTcyMzA0LC0wLjk5OTk3MjQ2MywwLjAwNz",
"QwODM1MjU3XSwic2NhbGUiOlsxLDEuMDAwMDAwMTIsMV0sImNoaWxkcmVuIjpbNF19LHsibmFtZSI6Im1peGFtb3JpZzpSaWdodFRvZV9FbmQi",
"LCJ0cmFuc2xhdGlvbiI6Wy01LjA2NjM5NDgxZS0wNyw0Ljc4ODE1NTA4LC0yLjg2ODQ3MzUzZS0wN10sInJvdGF0aW9uIjpbLTkuODY3NjUzMD",
"FlLTA4LC0xLjk5MzMxMTk3ZS0wNywyLjA0MDAyMzc2ZS0wNywxXSwic2NhbGUiOlsxLjAwMDAwMDEyLDEsMS4wMDAwMDAxMl19LHsibmFtZSI6",
"Im1peGFtb3JpZzpSaWdodFRvZUJhc2UiLCJ0cmFuc2xhdGlvbiI6WzMuMjc4MjU1NDZlLTA3LDYuNTU4MzM5NiwtNS4wNjYzOTQ4MWUtMDddLC",
"Jyb3RhdGlvbiI6WzAuMDc2Mjg1NTcwOSwtMC4wMDI1MDkyNjk4NiwtMC4wMzI3NzczNTQxLDAuOTk2NTQ0MDAzXSwic2NhbGUiOlswLjk5OTk5",
"OTk0LDEsMC45OTk5OTk4ODFdLCJjaGlsZHJlbiI6WzZdfSx7Im5hbWUiOiJtaXhhbW9yaWc6UmlnaHRGb290IiwidHJhbnNsYXRpb24iOlsyLj",
"U4Njc1M2UtMDcsMzcuNDY5MzQ1MSwtMS42Mjk4MTQ1MWUtMDldLCJyb3RhdGlvbiI6WzAuNjQ5OTg5ODQzLC0wLjAzNjI4NTkxMDgsMC4wMzEw",
"OTc1MzY5LDAuNzU4NDM4ODg1XSwic2NhbGUiOlswLjk5OTk5OTk0LDAuOTk5OTk5ODIxLDAuOTk5OTk5ODgxXSwiY2hpbGRyZW4iOls3XX0sey",
"JuYW1lIjoibWl4YW1vcmlnOlJpZ2h0TGVnIiwidHJhbnNsYXRpb24iOlsxLjQ2OTEzMjk0ZS0wNiw0NS4xNjUxMzA2LC0xLjQ0OTc5NDI0ZS0w",
"OF0sInJvdGF0aW9uIjpbMC4wMDEwODA0MTU3OSwxLjI0MjU2MDA3ZS0wNiwwLjAwMTE3MDc1MzA0LDAuOTk5OTk4NzQ4XSwic2NhbGUiOlsxLD",
"AuOTk5OTk5ODgxLDAuOTk5OTk5OTRdLCJjaGlsZHJlbiI6WzhdfSx7Im5hbWUiOiJtaXhhbW9yaWc6UmlnaHRVcExlZyIsInRyYW5zbGF0aW9u",
"IjpbLTkuMjg0MDgzMzcsLTUuNjI5NTkyOSwtMC4yMTU4NTI3NjddLCJyb3RhdGlvbiI6WzEuMjcyNTk2MjdlLTA1LC0wLjAwMTcyMDY1NzExLD",
"AuOTk5OTcxMDkyLDAuMDA3NDA4MzAxODFdLCJzY2FsZSI6WzAuOTk5OTk5ODgxLDEuMDAwMDAwMTIsMV0sImNoaWxkcmVuIjpbOV19LHsibmFt",
"ZSI6Im1peGFtb3JpZzpMZWZ0SGFuZEluZGV4NCIsInRyYW5zbGF0aW9uIjpbLTAuMDI1NDUwMjI1OSwwLjI0NjY5NzExMywtMC4zNzE3MDg3NT",
"FdLCJyb3RhdGlvbiI6Wy0xLjM3ODM1NzQxZS0wNyw4Ljg0NzU2NDQ2ZS0wOCwtNi4xODQ1NjM5N2UtMDksMV19LHsibmFtZSI6Im1peGFtb3Jp",
"ZzpMZWZ0SGFuZEluZGV4MyIsInRyYW5zbGF0aW9uIjpbLTEuNzMxMTIzODEsMS43NjkxMDA0MywtMC4yMzUwMzIwOTddLCJyb3RhdGlvbiI6Wy",
"0xLjI1OTE0ODEyZS0wNiwzLjY1MzA4NDE1ZS0wNiwyLjEyMjAxODQ5ZS0wNiwxXSwic2NhbGUiOlswLjk5OTk5OTk0LDEsMC45OTk5OTk4ODFd",
"LCJjaGlsZHJlbiI6WzExXX0seyJuYW1lIjoibWl4YW1vcmlnOkxlZnRIYW5kSW5kZXgyIiwidHJhbnNsYXRpb24iOlsxLjUzOTI4OTk1ZS0wNS",
"wwLjk0MjAxODg2NywtNS4xMjU5OTk0NWUtMDZdLCJyb3RhdGlvbiI6WzEuMDQzMDgxMjhlLTA3LDkuMzA1MDc3MjRlLTA3LDEuMzI5MjU5MjVl",
"LTA2LDFdLCJzY2FsZSI6WzEsMSwwLjk5OTk5OTg4MV0sImNoaWxkcmVuIjpbMTJdfSx7Im5hbWUiOiJtaXhhbW9yaWc6TGVmdEhhbmRJbmRleD",
"EiLCJ0cmFuc2xhdGlvbiI6WzIuNjQyNjI3ODFlLTA3LDE2LjQ2MTIxOTgsMS41MTczMzMxMWUtMDVdLCJyb3RhdGlvbiI6WzAuMzE4MzgyOTE5",
"LDAuMzkyNDMwNTQ0LC0wLjE0NjkzODQ3MywwLjg1MDMxNzQxOV0sInNjYWxlIjpbMS4wMDAwMDAxMiwwLjk5OTk5OTk0LDFdLCJjaGlsZHJlbi",
"I6WzEzXX0seyJuYW1lIjoibWl4YW1vcmlnOkxlZnRIYW5kIiwidHJhbnNsYXRpb24iOls1LjE2ODg0MDI5ZS0wOCwzMi45ODYxODcsMy4wODU3",
"NTYxOGUtMDVdLCJyb3RhdGlvbiI6Wy0wLjAwMDczOTI5MzE3MywtNS40MzI0ODg1OWUtMDcsMC4wMDA1ODE2OTkxMzIsMC45OTk5OTk1ODNdLC",
"JzY2FsZSI6WzEuMDAwMDAwMTIsMC45OTk5OTk5NCwxXSwiY2hpbGRyZW4iOlsxNF19LHsibmFtZSI6Im1peGFtb3JpZzpMZWZ0Rm9yZUFybSIs",
"InRyYW5zbGF0aW9uIjpbLTguMzgxOTAzMTdlLTA4LDE3Ljg3Nzk4MTIsLTEuODYxOTQ5NTdlLTA1XSwicm90YXRpb24iOlstMC4wMDgxMDAzMD",
"c1NSwxLjYyNzk3MjQyZS0wNSwtMC4wMDIwMDUwMTEzMSwwLjk5OTk2NTE5MV0sInNjYWxlIjpbMSwxLDAuOTk5OTk5OTRdLCJjaGlsZHJlbiI6",
"WzE1XX0seyJuYW1lIjoibWl4YW1vcmlnOkxlZnRBcm0iLCJ0cmFuc2xhdGlvbiI6Wy0xLjA0MzA4MTI4ZS0wNywxMy45Mjg2NDEzLC0yLjI1OT",
"k4ODFlLTA1XSwicm90YXRpb24iOlstMC4xMzM1MzYxOSwtMC4wMDAzNjY3NTgyOTMsMC4wMDI3MjE2NDg5LDAuOTkxMDQwMTddLCJzY2FsZSI6",
"WzEsMSwwLjk5OTk5OTk0XSwiY2hpbGRyZW4iOlsxNl19LHsibmFtZSI6Im1peGFtb3JpZzpMZWZ0U2hvdWxkZXIiLCJ0cmFuc2xhdGlvbiI6Wz",
"YuNjY2NDc1MywxMy4yNjU1MTM0LC0wLjAxMzkxODU0ODhdLCJyb3RhdGlvbiI6WzAuNTY1MTkyNTIxLDAuNDI0NTc5MTE0LC0wLjU2NjM4MzI0",
"MywwLjQyMzY3NDQzNF0sInNjYWxlIjpbMS4wMDAwMDAxMiwxLjAwMDAwMDEyLDEuMDAwMDAwMjRdLCJjaGlsZHJlbiI6WzE3XX0seyJuYW1lIj",
"oibWl4YW1vcmlnOkhlYWRUb3BfRW5kIiwidHJhbnNsYXRpb24iOlstMi4yNzM3MzY3NWUtMTMsMTYuNjE0ODIyNCwtMS4wMDY2NDY3NV0sInJv",
"dGF0aW9uIjpbLTMuNTUyNzEzNjhlLTE1LDAsMCwxXX0seyJuYW1lIjoibWl4YW1vcmlnOkhlYWQiLCJ0cmFuc2xhdGlvbiI6WzAsOC45Mjc4Mj",
"U5MywtMC41NDA5MTA5XSwicm90YXRpb24iOlstNS4zMjkwNzA1MmUtMTUsMCwwLDFdLCJjaGlsZHJlbiI6WzE5XX0seyJuYW1lIjoibWl4YW1v",
"cmlnOk5lY2siLCJ0cmFuc2xhdGlvbiI6WzAsMTUuMTg3MDEzNiwtOC45NDA2OTY3MmUtMDhdLCJyb3RhdGlvbiI6WzAuMDAzODU5NzIzNDUsMC",
"wwLDAuOTk5OTkyNTQ5XSwic2NhbGUiOlsxLDEsMS4wMDAwMDAxMl0sImNoaWxkcmVuIjpbMjBdfSx7Im5hbWUiOiJtaXhhbW9yaWc6UmlnaHRI",
"YW5kSW5kZXg0IiwidHJhbnNsYXRpb24iOlstMC4xNTQ5OTczNzksMC40MzA0MzU1MzgsLTAuMTEyNzUyNjkxXSwicm90YXRpb24iOls5LjMxMz",
"IyNTc1ZS0xMCw1LjQxNDc2ODM3ZS0wOCwtMi44MjAxNjE0NmUtMDcsMV0sInNjYWxlIjpbMC45OTk5OTk4ODEsMC45OTk5OTk4ODEsMC45OTk5",
"OTk5NF19LHsibmFtZSI6Im1peGFtb3JpZzpSaWdodEhhbmRJbmRleDMiLCJ0cmFuc2xhdGlvbiI6Wy0xLjM0NzIwMzg1LDEuODU4MjE0ODYsLT",
"IuMzI3MTQ4OTFdLCJyb3RhdGlvbiI6WzkuOTgzNzc4ZS0wNywyLjQ3MDMzMzEzZS0wNywtMS41Mjg3MDc4ZS0wNiwxXSwic2NhbGUiOlsxLDEs",
"MC45OTk5OTk5NF0sImNoaWxkcmVuIjpbMjJdfSx7Im5hbWUiOiJtaXhhbW9yaWc6UmlnaHRIYW5kSW5kZXgyIiwidHJhbnNsYXRpb24iOlstMS",
"45NzU4OTM5N2UtMDUsMi42NTA5MjQyMSwtNy41Njk3ODk4OWUtMDZdLCJyb3RhdGlvbiI6Wy0yLjQ4OTQyNTI0ZS0wNiwtNC44Mjc1OTc4OGUt",
"MDcsNC45MDk3ODcwOWUtMDYsMV0sInNjYWxlIjpbMSwxLDAuOTk5OTk5OTRdLCJjaGlsZHJlbiI6WzIzXX0seyJuYW1lIjoibWl4YW1vcmlnOl",
"JpZ2h0SGFuZEluZGV4MSIsInRyYW5zbGF0aW9uIjpbLTIuMDg2MTYyNTdlLTA3LDEzLjU5NjQ0NDEsLTQuNDU2ODQ0MThlLTA2XSwicm90YXRp",
"b24iOlswLjE3MTg1NzQxNywtMC41NDQ2NzA2NDEsMC4xMTUxNjg3NSwwLjgxMjczMzExNF0sInNjYWxlIjpbMS4wMDAwMDAyNCwxLDAuOTk5OT",
"k5OTRdLCJjaGlsZHJlbiI6WzI0XX0seyJuYW1lIjoibWl4YW1vcmlnOlJpZ2h0SGFuZCIsInRyYW5zbGF0aW9uIjpbOC4wOTA4NjQ4N2UtMDgs",
"MzIuOTg2MTY3OSwtMi45NjQyNzc4OGUtMDVdLCJyb3RhdGlvbiI6Wy0wLjAwMzYxMDUwMjkzLDIuMzc2MzE2NDhlLTA1LC0wLjAwNjU3MTIwMy",
"wwLjk5OTk3MTkyNl0sInNjYWxlIjpbMSwwLjk5OTk5OTg4MSwwLjk5OTk5OTk0XSwiY2hpbGRyZW4iOlsyNV19LHsibmFtZSI6Im1peGFtb3Jp",
"ZzpSaWdodEZvcmVBcm0iLCJ0cmFuc2xhdGlvbiI6WzguNTY4MTY3NjllLTA4LDE3Ljg3Nzk3NzQsLTEuNzA0NjMzMThlLTA2XSwicm90YXRpb2",
"4iOlstMC4wMDgwOTQ0NTA0NiwtMS4xNzk1MzU5NmUtMDUsMC4wMDE0NDUzMTM2OCwwLjk5OTk2NjIwNF0sInNjYWxlIjpbMSwxLDEuMDAwMDAw",
"MTJdLCJjaGlsZHJlbiI6WzI2XX0seyJuYW1lIjoibWl4YW1vcmlnOlJpZ2h0QXJtIiwidHJhbnNsYXRpb24iOls0LjA5NzgxOTMzZS0wOCwxMy",
"45Mjg2NDA0LDIuMDg1OTkwODVlLTA1XSwicm90YXRpb24iOlstMC4xMzM1MzgwMDgsMC4wMDAzNTI0NDkwNzUsLTAuMDAyNjE2MzY3MDcsMC45",
"OTEwNDAyM10sInNjYWxlIjpbMS4wMDAwMDAxMiwxLDFdLCJjaGlsZHJlbiI6WzI3XX0seyJuYW1lIjoibWl4YW1vcmlnOlJpZ2h0U2hvdWxkZX",
"IiLCJ0cmFuc2xhdGlvbiI6Wy02LjY2NjQ3NTMsMTMuMjY1NTI3NywtMC4wMTU3NDgwNTAxXSwicm90YXRpb24iOlswLjU2NTExNDM3OSwtMC40",
"MjQ2Mzc1NTYsMC41NjY0NjAzMTEsMC40MjM2MTcwOTVdLCJzY2FsZSI6WzAuOTk5OTk5OTQsMC45OTk5OTk4ODEsMV0sImNoaWxkcmVuIjpbMj",
"hdfSx7Im5hbWUiOiJtaXhhbW9yaWc6U3BpbmUyIiwidHJhbnNsYXRpb24iOlswLDEzLjQ5OTU4NTIsNC40NzAzNDgzNmUtMDhdLCJyb3RhdGlv",
"biI6Wy0yLjIxMTg5MTExZS0wOSwwLDAsMV0sInNjYWxlIjpbMSwxLDEuMDAwMDAwMTJdLCJjaGlsZHJlbiI6WzE4LDIxLDI5XX0seyJuYW1lIj",
"oibWl4YW1vcmlnOlNwaW5lMSIsInRyYW5zbGF0aW9uIjpbMCwxMS44MTIxMTI4LC0yLjk4MDIzMjI0ZS0wOF0sInJvdGF0aW9uIjpbNC4xOTA5",
"NTE1OWUtMDksMCwwLDFdLCJzY2FsZSI6WzEsMSwxLjAwMDAwMDEyXSwiY2hpbGRyZW4iOlszMF19LHsibmFtZSI6Im1peGFtb3JpZzpTcGluZS",
"IsInRyYW5zbGF0aW9uIjpbMCwxMC4xMjQzODk2LC0wLjA3ODE1NjM1OTVdLCJyb3RhdGlvbiI6Wy0wLjAwMzg1OTcyNjI1LDAsMCwwLjk5OTk5",
"MjU0OV0sInNjYWxlIjpbMSwxLjAwMDAwMDEyLDFdLCJjaGlsZHJlbiI6WzMxXX0seyJuYW1lIjoibWl4YW1vcmlnOkhpcHMiLCJ0cmFuc2xhdG",
"lvbiI6Wy0yLjU0MzEzMTU5ZS0wNiwwLjM1MDk2MjM3MSwtOTkuNTA3MzQ3MV0sInJvdGF0aW9uIjpbLTAuNzA3MTA2NzY5LDAsMCwwLjcwNzEw",
"Njc2OV0sInNjYWxlIjpbMSwwLjk5OTk5OTg4MSwxXSwiY2hpbGRyZW4iOls1LDEwLDMyXX0seyJuYW1lIjoiU3R1ZGVudCIsImNoaWxkcmVuIj",
"pbMF19LHsibmFtZSI6IkFybWF0dXJlIiwicm90YXRpb24iOlswLjcwNzEwNjgyOSwwLDAsMC43MDcxMDY4MjldLCJzY2FsZSI6WzAuMDA5OTk5",
"OTk5NzgsMC4wMDk5OTk5OTk3OCwwLjAwOTk5OTk5OTc4XSwiY2hpbGRyZW4iOlszNCwzM119XSwic2NlbmVzIjpbeyJuYW1lIjoiU2NlbmUiLC",
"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",
"GhkfEBMtEBUGABgPDw4OBRbwAEBQEBIAEBgAFgAQGQAXAAADMBAbCgAQGyAgATAfABAeABAeAB4AHwAeICABMB4AHiAFMBIPAB4gBRALMBQAAA",
"MQAA8dEA8QDRANMBYAGgsAAj8AHQAABRAIGhkfEBMtEBUGABgPDw4OBRbwABATIBAgEQAUIBAABDAUCAAQHwAQHQ8MABkAGQACMAMwGyAABjAH",
"MwAACTAWAAI/MBASIBMmEA8dEAANHRMAEBggGSMdEBsAAj8D8CAAAAAEMBAQFQAQGAAQHyAAAAYQCDAQFAAWIAMQEBMgEBUAAAMwEBkgEBsgEB",
"8gEBIgEBQgEBYgEBggEBogEBwgEB8gEBIAAAMwEBYAAAMwEBoAEB8NAAQ/MAcYEBAUAw8AAzAfAB4AEB4AEB4AHgAfAB4PAB8AHwAeAB8AHwAf",
"AB8AHwAfAB8AHwAfAB8AHwAeAB8AHg8AHwAeAB4AHgAQHgAeABAeAB4AHgAeDgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeDgAeAB",
"4AHgAeABAeAB4AHgAQHgAeAB4AHg4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4OAB4AHgAeAB4AEB4AHgAeAB4AEB4AHgAeAB4OAB4A",
"HgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHg4AHgAeAB4AHgAQHgAeAB4AHgAeABAeAB4AHgAeDgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeDg",
"AeAB4AHgAeABAeAB4AHgAeAB4AHgAQHgAeAB4AHg4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4OAB4AHgAeAB4AEB4AHgAeAB4AHgAeAB4AEB4A",
"HgAeAB4OAB4AHgAeAB4AHgAeAB4AHgAeAB4AHg4AHgAeAB4AHgAQHgAeAB4AHgAeAB4AHgAeIAAHEAoQDxANEA0QDRANMBYICgsMDwAdAB8gBj",
"AACDAACjAADDAADzAAAjAABDAABjAACBAQEyAADBAQEyAADxAADR8QFC0gGAkAAAQTHRATLRANEA0dEA0wFwAaDwAfDQAfIAcYEAsQCx8QDTAV",
"ABcJABkPAB8gBRYQCRAJHxANMBUAFwkAGQ8AHyAFFhAJEAkfEA0wFQAXCQAZDwAfIAUWEAkQCR8QDTAVABcJABkPAB8gBRYQCRAJHx0QFC0gFw",
"kAGQ8AHw8OAAY4CQcG8ABAESAQIBEgBhUQAAYwEwACNTAAEBMAAjAaIAAFMAYzOiAAEBYAAjAfIAAGMAc0OR8QDx8XEAAKMBUAAjgAHyARJRHw",
"AEARIBAgESAGFRAABjATAAI1MAAQEwACMBogAAUwBjM6IAAQFgACMB8gAAYwBzQ5HxAPHxcQAAowFQACOAAfIBElEfAAQBEgECARIAYVEAAGMB",
"MAAjUwABATAAIwGiAABTAGMzogABAWAAIwHyAABjAHNDkfEA8fFxAACjAVAAI4AB8gESUR8ABAUBASABAYABYAEBkAFwAAAzAQGwoAEBsgIAEw",
"HwAQHgAQHgAeAB8AHiAgATAeAB4gBTASDwAeIAUQCzAUAAADEAAPHRAPEA0QDTAWABoLAAI/AB0AAAUQCBoZHxATLRAVBgAYDw8ODgUW8ABAES",
"AQIBEgBhUQAAYwEwACNTAAEBMAAjAaIAAFMAYzOiAAEBYAAjAfIAAGMAc0OR8QDx8XEAAKMBUAAjgAHyARJRHwAEARIBAgESAGFRAABjATAAI1",
"MAAQEwACMBogAAUwBjM6IAAQFgACMB8gAAYwBzQ5HxAPHxcQAAowFQACOAAfIBElEfAAQBEgECARIAYVEAAGMBMAAjUwABATAAIwGiAABTAGMz",
"ogABAWAAIwHyAABjAHNDkfEA8fFxAACjAVAAI4AB8gESUR8ABAUBASABAYABYAEBkAFwAAAzAQGwoAEBsgIAEwHwAQHgAQHgAeAB8AHiAgATAe",
"AB4gBTASDwAeIAUQCzAUAAADEAAPHRAPEA0QDTAWABoLAAI/AB0AAAUQCBoZHxATLRAVBgAYDw8ODgUW8AAQEyAQIBEAFCAQAAQwFAgAEB8AEB",
"0PDAAZABkAAjADMBsgAAYwBzMAAAkwFgACPzAQEiATJhAPHRAADR0TABAYIBkjHRAbAAI/A/AgAAAABDAQEBUAEBgAEB8gAAAGEAgwEBQAFiAD",
"EBATIBAVAAADMBAZIBAbIBAfIBASIBAUIBAWIBAYIBAaIBAcIBAfIBASAAADMBAWAAADMBAaABAfDQAEPzAHGBAQFAMPAAMwHwAeABAeABAeAB",
"4AHwAeDwAfAB8AHgAfAB8AHwAfAB8AHwAfAB8AHwAfAB8AHgAfAB4PAB8AHgAeAB4AEB4AHgAQHgAeAB4AHg4AHgAeAB4AHgAeAB4AHgAeAB4A",
"HgAeAB4AHgAeAB4AHg4AHgAeAB4AHgAQHgAeAB4AEB4AHgAeAB4OAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeDgAeAB4AHgAeABAeAB",
"4AHgAeABAeAB4AHgAeDgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4OAB4AHgAeAB4AEB4AHgAeAB4AHgAQHgAeAB4AHg4AHgAeAB4AHgAe",
"AB4AHgAeAB4AHgAeAB4AHg4AHgAeAB4AHgAQHgAeAB4AHgAeAB4AEB4AHgAeAB4OAB4AHgAeAB4AHgAeAB4AHgAeAB4AHgAeDgAeAB4AHgAeAB",
"AeAB4AHgAeAB4AHgAeABAeAB4AHgAeDgAeAB4AHgAeAB4AHgAeAB4AHgAeAB4OAB4AHgAeAB4AEB4AHgAeAB4AHgAeAB4AHiAABxAKEA8QDRAN",
"EA0QDTAWCAoLDA8AHQAfIAYwAAgwAAowAAwwAA8wAAIwAAQwAAYwAAgQEBMgAAwQEBMgAA8QAA0fEBQtIBgJAAAEEx0QEy0QDRANHRANMBcAGg",
"8AHw0AHyAHGBALEAsfEA0wFQAXCQAZDwAfIAUWEAkQCR8QDTAVABcJABkPAB8gBRYQCRAJHxANMBUAFwkAGQ8AHyAFFhAJEAkfEA0wFQAXCQAZ",
"DwAfIAUWEAkQCR8dEBQtIBcJABkPAB8PDgAGOAkHBvAgAAAABDAQEBUAEBgAEB8AEB8AEB8AHgAQHgAQHgAeABAeAB4AEB4AHiAABhAAChAPEA",
"0wEBYAGAAQGwAfIAAFEAAIEAoQDDAQFAAWABAZABsgAAQQAAcQCRALMBAUABYAEBkAGyAABDAAAAcQCRALEA8wEBUAFwAZABsgAxAFMBMgEBUg",
"EBcgEBkgEBsgEB8gEBIgEBQgEBYgEBggEBogEBwgEB8gEBIAAAMwEBYAAAMwEBoAEB8PAAQ9AB8AHQAfAB0AHwAdAB8AHgAeABAeAB4AHgAeDg",
"AeAB4gBzAACTAACzAADzAAAjAABDAABjAACDAACjAADDAADzAAAjAABBAQEyAACBAQEyAADBAADR0QFC0gFwgAAAQTHRATIA0QDRANEA0QDRAN",
"EA0QDRANEA0fHR0WABktIB8AHQAdAB0AHQAdAB0AHQAfAB8NAB8gBxAKEA8QDRANEA0QDRANEA0QDR8fEBYtIBoAHwAdAB0AHQAdAB0AHQAdAB",
"8NAB8gBxAKEA8QDRANEA0QDRANEA0QDR8fEBYvIBoAHwAdAB0AHQAdAB0AHQAdAB8PAB8gBxAKEA8QDRANEA0QDRANEA0QDR8fEBYvIBoAHwAd",
"AB0AHQAdAB0AHQAdAB8PAB8gBxAKEA8QDRANEA0QDRANEA0QDR8fEBYvIBoAHwAdAB0AHQAdAB0AHQAdAB8PAB8gBxAKEA8QDRANEA0QDRANEA",
"0QDR8fEBYvIBoAHwAdAB0AHQAdAB0AHQAdAB8PAB8gBxAKEA8QDRANEA0QDRANEA0QDR8fEBYvIBoAHwAdAB0AHQAdAB0AHQAdAB8PAB8gBxAK",
"EA8QDRANEA0QDRANEA0QDR8fEBYvIBoAHwAdAB0AHQAdAB0AHQAdAB8PAB8PDgAHGRAMEA8QDRANEA0QDRANEA0QDR8fEBYvHx0ZCw0fDx8PHw",
"8fDx8PHw8fD/AgAAAABDAQEBUAEBgAEB8AEB8AEB8AHgAQHgAQHgAeABAeAB4AEB4AHiAABhAAChAPEA0wEBYAGAAaCwAfAB8gBTAABzAACTAA",
"CzAADzAAAjAABDAABjAACDAACjAADDAADzAAAhAQEwAQGAAbAB8AHwAfAB8AHwAfAB8AHwAfAB8PDgAGPjAKMBIAHgAeAB4AEB4AHgAQHgAeAB",
"4AHwAeABAeAB4OAAUQBzATABAfAB4AHgAQHgAeAB4AHgAeAB4AHgAeAB4AHg8AHgAeAB4AHgAeABAeAB4AHgAQHgAeAB4AHgAeAB4AHwAeDgAe",
"DgAeAB4AEB4AHgAeAB4AHgAeAB4AHgAeAB4OAB4AHgAeAB4AHgAQHgAeAB4AHgAQHgAeAB4AHgAeAB4AHgAeDg4ABj4wCjASDgAQHgAeAB4AHg",
"AeAB4AHgAeAB4AHg4AHgAeAB4AHgAeABAeAB4AHgAeAB4AEB4AHgAeAB4AHgAeDwAeDgAQHgAeAB4AHgAeAB4AHgAeAB4AHg4AHgAeAB4AHgAe",
"ABAeAB4AHgAeAB4AHgAQHgAeAB4AHgAeAB4ODgAGEAkQDBAPEA0QDTAQFwAZABsAHwAfDgAeAB4AHgAeAB4AHgAeAB4AHg4AHgAeAB4AHgAeAB",
"AeAB4AHgAeAB4AHgAeAB8AHiAABxAKEA8QDRANEA0QDRANMBYICgwPDQ0AHQAfIAgwAAowAAwwAA8wAAIwAAQwAAYwAAgQEBMgAAwQEBMgAA8Q",
"AA0fEBQtIBgJAAAEEx0QEy0QDRANEA0dEA0wFwAaAB8PAB8NAB8gCBkQCxAPEA8dEA0wFwAZABsPAB8NAB8gBxgQChAPEA8dEA0wFwAZABsPAB",
"8PAB8gBxgQChAPEA8dEA0wFwAZABsPAB8PAB8gBxgQChAPEA8dHRAWLSAZABsPAB8PAB8gBxgQCxofEBMFABUPDw4EFfAgAAAABDAQEBUAEBgA",
"EB8AEB8AEB8AHgAQHgAQHgAeABAeAB4AEB4AHiAABhAAChAPEA0wEBYAGAAaCwAfAB8gBTAABzAACTAACzAADzAAAjAABDAABjAACDAACjAADD",
"AADzAAAhAQEwAQGAAbAB8AHwAfAB8AHwAfAB8AHwAfAB8PDgAGPjAKMBIAHgAeAB4AEB4AHgAQHgAeAB4AHwAeABAeAB4OAAUQBzATABAfAB4A",
"HgAQHgAeAB4AHgAeAB4AHgAeAB4AHg8AHgAeAB4AHgAeABAeAB4AHgAQHgAeAB4AHgAeAB4AHwAeDgAeDgAeAB4AEB4AHgAeAB4AHgAeAB4AHg",
"AeAB4OAB4AHgAeAB4AHgAQHgAeAB4AHgAQHgAeAB4AHgAeAB4AHgAeDg4ABj4wCjASDgAQHgAeAB4AHgAeAB4AHgAeAB4AHg4AHgAeAB4AHgAe",
"ABAeAB4AHgAeAB4AEB4AHgAeAB4AHgAeDwAeDgAQHgAeAB4AHgAeAB4AHgAeAB4AHg4AHgAeAB4AHgAeABAeAB4AHgAeAB4AHgAQHgAeAB4AHg",
"AeAB4ODgAGEAkQDBAPEA0QDTAQFwAZABsAHwAfDgAeAB4AHgAeAB4AHgAeAB4AHg4AHgAeAB4AHgAeABAeAB4AHgAeAB4AHgAeAB8AHiAABxAK",
"EA8QDRANEA0QDRANMBYICgwPDQ0AHQAfIAgwAAowAAwwAA8wAAIwAAQwAAYwAAgQEBMgAAwQEBMgAA8QAA0fEBQtIBgJAAAEEx0QEy0QDRANEA",
"0dEA0wFwAaAB8PAB8NAB8gCBkQCxAPEA8dEA0wFwAZABsPAB8NAB8gBxgQChAPEA8dEA0wFwAZABsPAB8PAB8gBxgQChAPEA8dEA0wFwAZABsP",
"AB8PAB8gBxgQChAPEA8dHRAWLSAZABsPAB8PAB8gBxgQCxofEBMFABUPDw4EFQ4GCwQmJAYLBCYmBgQUAx4dGB1UBgQUAx4dGB1SBgsEJiQGCw",
"QmJgYEFAMeHRgdVAYEFAMeHRgdVAYEFAMeHRgdRgYUCCQSKAALGQQIDggEBgQEBAQEBAQEBAQGBgwEMBI3SgAfcAsFXV4FWVgDVVQDUVADTU4D",
"TfoBBgsEJiQGCwQmJAYLBCYmBgQUAx4dGB1SBgsEJiQGCwQmJAYLBCYmBgQUAx4dGB1GBhQIJBIoAAsZBAgOCAQGBAQEBAQEBAQEBAYGDAQwEj",
"dKAB9wCwVdXgVZWANVVANRUANNTgNN7AEECBYMPCQAEwMVFRUd2gEAA4gBAwsFPI8BBbwBQwVwwwEFA/IBdwMDpAH5AQMDpgKrAQMD2AGtAgMD",
"2gLfAQMDjALhAgMDjgOTAgMDwAKVAwMDwgPHAgMD9ALJAwMD9gP7AgMD3QGEBf0DAwMJuATRBNAE0QTQBOUE5ATlBOQE+QT4BPkE+ASNBaQFBA",
"gWCh0yACgDAwMDAwMDAwM1FjgICAgyDjsYMhg5TgAjdgMLBSB9jAEpBTyVAaQBRQMDWK0BvAFhAwN0xQHWAX0DA1FOUfYBBAgWCh0yACgDAwMD",
"AwMDAwM1FjgICAgyDjsYMhg5TgAjdgMLBSB9jAEpBTyVAaQBRQMDWK0BvAFhAwN0xQHWAX0DA1FOUQB2h1ZneKmGZYlomAFpAACgHT/P9w8d8g",
"paqvLUV7L1eE/WsCRclaEBAIfHzEYSRdDAAAAAIh0/z/MPCQQGfXQEWpVCMdW/auvQ8Qd0AABGXerhd2d5wAAAABUFEYACD+Oe/Mw/+BiQrwNS",
"rzRKDfYFMAADD///9v38DD/w/v799fb//vn8HwCN7j7Npn6BXCzRJwAASHzQB7sDJgb3AABMnroKpSwTwAAAAAYFP+/7D50O05ufDtao721mzA",
"w/8AxHRG1mDAmtBT/P8w9UNYcPzjXsVqBYDowMPnBZDVgOGwUzQNMMjf39jocADDAAiHgfAA31p8TEhjTjdc1tAAC6Hj51dghXBb8AABEnan9p",
"11TAAAAABgU/z/sPx3niVTi2Nq9AGxr8DD/wRLnMUx0JbsTGBT/N8w8ZRWw/iwcz/pIZ/Aw/8Emm+yiSGUHzKQU/T8MPXAzzE/UKcYkD/Aw/8A",
"X993WJAwX7+QAAAAUDAMAA//8AAD/w//////8fAJfHpsGitz2Ty9MEAACZ1nd7LQUqBL4AAAD46HxMKg+AAAAABT/P8w+dDrpuyg4jN+zl/vwM",
"P/D2Brg03ToxGnQFP8/zD1Q1B0mINQPo/p1IzAw9MANoDZ1EpgUwDAMMcv+OcAwMMDD3iI/3HwAr2ovdFgmTRs5DSQAAwt3I5cpgXAOJAAAE1y",
"DozwKYwAAAAGgXAAkEASI+YQQT8Qr/AAAbl/yMP/5s2tiWHaErlzcHgAAAAAUTzPMPEY2gpyPOKhn8DD/wP55eyyoZP+9qBg8BcKA1DwDz//X+",
"/Aw/8AX99/3+AwX7+x8AKkyObwFqeKrkAQwZDqsXZg80R9ECWgAAUg1kU3gFBsAAAAAIBT/P8w+wmmQIjfaFUjEtZswMP3AMqiq6ZgwVBT/P8w",
"9NzusKKZx1BPz2DowMPnD8mXEOmgU/DcMMDv/1+PUH9wQMMBDq5wAAAAEAAMMA//8fAI0JgUHIN+IXFsu4AACuinwGIQ5fB8IAAKbEXkzsy0jA",
"AAAAEgU/z/MJ5T5hIW0dzFiUDAwk8C4tBSUFP8/zDGYzhyOmMedOoGgMDDBwjyhosAUzTdMMaPP4DHGHBAwwEIp4HwCJxaYUAKQ8u4MBARsQxp",
"smL7dPxwXSAAAJT61gdhEWwAAAAAUFP8/zD6aypjGt1hw5HWNt/Aw/8KAvfciNR+OMZQU/z/MPTc7tDCmacwT8IK78DD/wCICsl7aCLgncBT8N",
"ww/x//X49fj6BvwMP/D+/vUVCvn8+fsfAA0XNrt+X3gBvLgZAADO+8QEajbhDFoBAFxOATFEMhWAAAAABQP8/w9JVnqFiuEITiyH/gw/8JUI9g",
"tFdRtMSwUDzPMPGUovrZ+x9zYMDDzwC871MgSIBgABcKA1CgBwDAwwMPn9B/cAAAAEDAwAAP//HwCaYJW0As1dQUQFFgAAvGFe3eWM7QeJAQDn",
"MPoOQWJ8wAAAAJ0VP8/zD6hxtdGUdmsb0PWM7Pw/sxx26RnaEi74j6PAAAAAUAkyTPMPKlUFBiybC/XwcPAP9Y8EEMYfpxLVBTAAAwz///4MAB",
"Ay/f0fAJxNbbfCgw+5dmTaZYcv+WXXa1BdrCP1ysK1OZjMm9zAAAAAxx8Af5gvbvP5ZWwpns+/OiHXrrBRO+v8riPF2tQlfedvRsAAAADhHwAd",
"85hbaFztmDhMDC4ojOlQRMIECADjEiB3xX9+2ikdwAAAAAUFM8zCJP8D/f3+JAgwQP4fAIWwy4wE4Y2rIEg6AQJx/OseHxUdTozYcaezVyR+Dg",
"rAAAAA+B0/z/MP80X1rkCNsy25Y5kZeeYAeL5gsDXm0kdEQQCewAAAAOYFP8/zDwkDdZf1BEhlRHMtzA/8swVoGg8flUTEFAUASAAM+wAMOBD8",
"/QAAAADSAjQ8AAAAgAAAAAAAAACAAAAAgNMCNDyNAmQwAAAAAAAAAACPAmSw0gI0PAAAAIACALTCXR3Hwjc3V8EAAIA/oP////8A7QCKiURGRM",
"0iIiIkIiIg7e3v7e/t7+3t7+3v7e/vioiIioiIiIqIiIqIiIiKiIiKiIiIioiIiIqIiIqGRkREREREREZERERERERGRERERERERkREREREREZE",
"RERERERGREREREREREZERERERERGRERERERERkRCJCIiIiIiIiIiIiIiIiIiJCIiIiIiIiIiIiIiIiIkIiIiIiIiIiIiIiIiIiQiIiIiIiIiIi",
"IiIiIiJCIiIiIiIiIiIiIiIiIkIiIiIiIiIiIiIiIiIiIkIiIiIiIiIiIiIiIiIiQiIiIiIiIiIiIiIiIiJCIiIiIg7e3v7e/t7+3v7asA7QCK",
"/////wDvAIiHREREyyIiIiIiIiTv7e/t7+3v7e/t7+3v7e2IiIiKiIiIioiIiIqIiIqIiIiKiIiIioiIiIqIiIpERERERERERkREREREREZERE",
"RERERERkREREREREZERERERERERkREREREREZERERERERERkREREREREYiIiIiIiIiIiIiIiIiIiQiIiIiIiIiIiIiIiIiIiQiIiIiIiIiIiIi",
"IiIiIiQiIiIiIiIiIiIiIiIiIiQiIiIiIiIiIiIiIiIiIiQiIiIiIiIiIiIiIiIiIiQiIiIiIiIiIiIiIiIiIiQiIiIiIiIiIiIiIiIiIiTv7e",
"/t7+3v7e/tqQDvAIivqlVVABD/iHhEREQ0IiIiIiIiJBASEBIQEhASEBIQEhASEgiIqIioiKiKiIqIioiKiKRERERkRERGRERERkRERGRERERk",
"RERGRERERkRERGIiIiKqq6qqBKquqqoEqrqqqgSq6qqqBKuqqqoErqqqqgS6qqqqBMiIiz8ECRD/iEEAAEAwgAACegAAAICAAAMwgXp/iURGRM",
"0iIiIkIiIg7e3v7e/tZ+0AiolERkTNIiIiJCIiIO3t7+3v7e/t7e/t7+3v/AAAAO+KiX+HREREyyIiIiIiIiTv7e/t7+1l7wCIh0RERMsiIiIi",
"IiIk7+3v7e/t7+3v7e/t7+38AAAA7YiHf3hEREQ0IiIiIiIiJBASEBIQEmUQ/4h4RERENCIiIiIiIiQQEhASEBIQEhASEBIQEvwAAAASCPhVgA",
"ACAA8IAAB9eiAAAAAMAAAAfQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoKmqmqoIICIBMzM1NVMxNVV1dVNTNTdXeZmZl1UzMRER",
"ACAgIBATNXmXl7u7l5UzEESGZoiKaIqKqqhmZmRCQiIAATMzNVVTMzMxETERAgAAFQlYPwMDBXdVVVEQACIiRmZozv7MysoQrMrO7u7uyqqqqs",
"qmZkIiARVVV3u9v///Hi5NZxcQAABEQAAAAAAACAAAAAAEEAAAREAAAAAAAAgAAAAABAAAAACqaqqrAiRGREZEREQkRERmisqszOzIhkQhARMB",
"AAAkRGRkZEYkRCIiJAICRkhoqqqqqmIAFVl7eXeXVVEqO6BABAQCEAIiQCJEZGZmZkZGZmZEZEADURJCIgAgA1U1VXdXdQkJDQ8RExMRExMRDx",
"EPDw/f/9u7mbmVVQ8PDzNTVTVTNVMQJIrK7v7v//8Q9VlESEYAFERQAAAIAAEAAAAAAIAAAAAAQAABAAAAgAD/HBwcHAAAAFAAAQAAAIAAAAAA",
"AABVVWVVEEQFAggARAEAAIqqAJBAAgAiq6oEAAAEQVQUVVX1FFBEAwMKiqAIAAARCAACJCQiJEREoCBAEAgBxgUDRX9UAQMDAwCIgAIAAgv/J7",
"BA7o4AAABAAAADdxQDAwAAAAAAAAAAfwACOBVhd70OQIIDUwJQxiAaYTclAwAgUIj2+vP2/9SEbEggDhAHH1UUg5OHoWNDMcAAAAAlVJAAiIgA",
"AMEAA0AAAABEkACAAEAAAAAVACAACDAAAAADAACAAH8InSdQhO0VChIIESMhCrTb7efKrtfcyvUh86PKKX2/3vNOJq7k87GtjV4YDT9NHy3AAA",
"AAg2r////u7u7u+BwcHBwcb3dvrKysruzMrJGqyqzK9mZmZnXAAAAABAAVACAACDAAAAADAACAAH/yki487TUFaFNi8l2Qmz3meIjyKOc3Fihw",
"rINYmW9mgPVaG71EmvTMFpQEudB4iNTAAAAAzxVrsVAsBFwwNKqoH5UDA1C7wFEEBF4AFQAgAAgwAAAAAwAAgAAAAAAAAAAAAAAAAAAAAAAAAA",
"AAACIAAPgpAAD4NZ3/+AAAoGVVVVUCIqiiggAARAAQEREzMTExEQICCIAAVVVREECAAAACCCCAAIACACCiCCAIACAhAARERAAACQoiCIigggBA",
"AQEAACAjAOUAAABAAAABAFVVVVUBBUURAAgQAQAijqIECBFERECCqqqACBEREQRBEERAEAgAgAAEEEQEQAICgiKgiEBAGIAQABBEBIIgCIgiIA",
"QDQJkAAABAAAADAARVVVVVAQAAEBBEQAIiKCAgAACAIIiIiiAICACIEEEEUQAIAABAAEEQQQRAAgiCIqqAABABABAEBEEUQAgiIgFFAQQHAPIA",
"AABAAAADABAAAABAAAADAAQAAAAAVVVVVQAEBEEAACQAiiCAACAABAQEAQBgQIAgqKIiIoCACABBERBBAAAAAERFERUAAiCCABggAgCiCAACAA",
"AQQREcCIT/AAAAQAAEAABVVFVVACCCAIAAIogEEBAhCAICCAAAARERFERAAEAEACAgIIAIAgiiKKqoAAARABBARFERRRAEEAQAQCCILQVVnAAA",
"AEAADAAAA1VVVVUQACIoikRXVQN1AEEQAxUVERQBAABFUXVVAAOEIiFRFQACKoqiKCAIkBBAihEAEiECSKqgo6IqBIAgAARgi7ogBAQCLAACow",
"AAAAAAAABAAAgAAAAAAABVVWlVAVFGEoCgCqwEmIqIqIBEE1UD1UKCKgOqPuquBAQEBKq7oCgEBAIBdVcDA0BUAIYCEBEAExM1MRM1UxAgIAIk",
"iKEEihAoivwEBAQEEQVUEERQRXAAAgL9AAAAQDAAAAASVVVlVVEAACEIqKKq/qiARAQEBBBAIisEu74IgAQEBARFB1FdAwNVdVEQA0QAAIIEAQ",
"QAQAiqrgRCJERCICAiEFRBCRcDRVdd9QMDAwMQAAAICAiIAjABAACyAAAAQCAAAAAVVVVVBAAAAhAEAAAEAAIAAEAAIAgAAAAAgAAAAAgAAAgE",
"gBAAAEABARgAACCAAAAAAAACQAAAEAAABAgwAAAQ1QAAAEAQAAAAAAAAAAAAAABVVVVVCAgBCAABEQERBEACCCIoiBABAQFFFFERFAAAAQiIoI",
"IAACEggiqqqqEERQRABBQBERVEACAiAAICAiLws0sAAAEEAAAAEAAAAPALAxFFVVUABAAAAAQAAABAAEAAAACAAAEAAABAAAAACAAIAAABACAA",
"AIAACAAgCAIAAAAAQPArRwAAACAAAAAQAAAAMANVVVVVAAAEACAAAAEABAAAAAAAgAQAQAAAQAAAACBAAAAAAASEAAAACACACCQAAEAIAAAAAA",
"gAAgICAAAhAATwpRkUBQACBQAAEQAABAAgAAABAAAAAgAAAJAAAAAQAAAAEAAAAABVVVVVQQAgCCCggAAAICAAAEAABgBgCCIiIAgKAgAAAREF",
"BAQAACABAEAAEAQCAIBEIABAAICAAIgABEUBEeO8ZQQEBC+AgrIGBAQAAAAAVVVVVQCAEAARBBAAQAAAAQABAAQGQABAAACABAAYBAggCAAAIC",
"BAAAAAAYAYBBAAKAAIICAAAAAEAICIAALACBEAIAAAAAAAEAAAwAAEVVVVVQSFYd0DAxErqoIEIBAQFVUQAFERRUFK7iiiRQQEVVQFSIAqAiAI",
"iAANA0qFEBAoiiiOBKKKqoiIQAFcAwAAqJAQRMAgCgIAAAgAAAAAAAAAEAAAgAAAAAAAmmmZViRAEwIgARMzV3d3UzETESAEFAoBEzU1MAIBEA",
"AKEodEAyICJEZkRCJCQiIkRCARABFywQggAwQSFyh/AwMHBRAVV1MwEREQBEA1igNAAAAkIkRGaGQgICRCIRURIKKoqIsRQFSQASQQQgAAABAD",
"AAAAEFEFBFQAAAEAAQAAhAAAAAgAEAAAAAAgQgBAAAAAAgAAQwRRVC1EAEBAAAAAEAEAAABVVFVVAAEAARERAAAAEAIBAQSAAAAiCAAAiAEAQg",
"AAAEgQAAEBEAAECAAASAAAgAiCAAAAAAgEIAMAKIhxIABAIAAAABACAAAAAAAAAAAAAABVVVVVggqq/wQEBAS6KIACBAhACLoEqAogAgQAARR1",
"VRERAxUiAoQAAAIQIQKqKwT4IIAgBAQEhFVEVVffVAMDAwNFQKBAQQAAjFEAQAQABAIAAAAAAAQAAAAMC1VVVRUAAIruBASqAhRBARSKqwSqAA",
"BAQQABAERQBAEEIAIFQQRABAAACAIKIIhBAAiBAABAFBAiCAiIIIkRDCQACAAAAAAAAFVVVQUCABFFUQUCCIIgBEVVEBAAgICAgCCiCAIABABC",
"AgIACICQAAgRQFAAAgRCAhIAIIIECAARERACDGAAAAAEAAAABAAAAAAAAAAAVVVVVQAIAAgEAAAEgAAAIAAAQEQAEEARBBEIAACBhAAIEAAAIA",
"iCICAAAACABAAAAQAABgCAAIIAIDARkwAAICIgAAgCAAAABAAAEABVAABUAAAEAAACAAAAAABAAAAgAABAMRFwEBAICCKIKooAAAAEAAAgAAAA",
"AFQAADBAvRAAEAAAIAgiAAAABAAAIAAAAAAAAAAAAFFVVVUIiIgCYAAAEBBERBFFVVURREEAiiqIqIiCCCKqqroAigSKoogExEVV1QMDUUREQQ",
"EAEAAAwAAEVwgAAgAAAAACAAAAAFVVVVUgigggEQEQAgoAgIFAEBBQQBAJBAAAABABgEQIAAACKqugIgAEBEAAVAEVERBAEAQABAAAAADAQBA5",
"AACACAIICAIAAAAAVVVVVQiCAgAAgAEAAgAAAAAgACAQABAAEAQAQAAAQgAgAIACAiCICAIAIAEQRBEQQEBAQBAAQAAAwAAALQAAQgAAACAAAA",
"AAAAAAAAAAAAAAUVVVVQAgAAAABAABAAAQBAEEAEAAAAICACAAIAAAggggAAgICAAAEABAQQEAEAAAQAAAABAAAAACAAAAAAIAIAAAAABVVVVU",
"AIAAAEAAACAAAgQAAQAQAAAAQAAAAAAQgQAAAAACCIiAAgQAAAEEABAQBAAAAQAAABAAAAACAgCCAgCAAAAAAEFVUUEIAAAAgAAAAAAQAAAAAA",
"QAAAACAAAAAAgACAAAEABAAABAAAAABAAAAIAAIAAAAAAAAAAAAAAAAFBVVVUABAAQAAQBAQEAEAAAgCAIACAAACAgggACAICAgBAAQEEBAEAB",
"AAAAAAAMALqACAAAAgAAgBHdVEADAwAAAAEAAAwABlVEFVUIAEAEACACAAAAEAAEABAABAAAAAIIiAIAAAQAAQABBAQAAQAEAAyIdiAAAEERQB",
"ABAIIIAAAAAAEAAAwACxBVVVUAAAIABAAAAAAAQAAAgAAAAAAgACAAAAAAAABAAEAAAEAAAAAAEAwo1oCAAEFBEAABBBAEAAAAAAEAAAwACAAA",
"AAEAAAwABQAAAABVVVVVAgAgAIEBCIAiqvqiBASqoiCAAgAAQERBBAQVEUQVV3cARAMDA1UQBEoiqqqsBIiACAEABABAADIggslIBFUAACKIRU",
"VQAAIAAAABADAAAARVVVVVBACAAAAEAABAAACAAEAQQAQAEAAAgAJAgAICAKAIgAiIgAICACAQBEQQEAQABAAAADK6qrIEAQBV3QMD3UUEEAMD",
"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"
].join("");


/* ============================================================
   A255 整改轮 (按检查报告排队顺序, 对标恶霸鲁尼骨架, 原创实现)
   主线任务链六章接通 -> 名册具身 -> 圈子接通 -> 麻烦闭环 ->
   课程双轨 -> 跑腿经济 -> 收集闭环。开始界面见 index/style。
   本层在全部脚本之后加载, 只包装既有入口, 不改校园还原与作息。
   ============================================================ */
(function(){
"use strict";
function esc(s){return String(s==null?"":s).replace(/[<>&"']/g,function(c){
  return {"<":"&lt;",">":"&gt;", "&":"&amp;",'"':"&quot;","'":"&#39;"}[c]})}
function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v))}
function circles(){return window.__circles||{}}
function subjLv(){return window.__subjLv||{}}
function dayKey(){
  try{ if(typeof mode!=="undefined"&&mode==="gao"&&typeof campaign!=="undefined"&&campaign)
    return "gao"+campaign.repeat+"-"+campaign.day; }catch(_e){}
  var d=new Date(); return "roam"+d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
}
var RIVAL={"学霸":"体育生","体育生":"学霸","艺术生":"班干部","班干部":"艺术生","普通同学":null};

/* ---------- 1. 名册具身: 13 人映射到在世 NPC, 其余同学全员有名有圈子 ---------- */
var EXTRA_NAMES=[["周子航","体育生"],["吴佳怡","学霸"],["郑浩然","普通同学"],
 ["孙悦","艺术生"],["胡天成","普通同学"],["朱琳","班干部"],["郭子睿","学霸"],
 ["何欣怡","普通同学"],["罗俊杰","体育生"],["梁诗雨","艺术生"]];
var embodied={};   /* rosterId -> npc */
function setTag(npc,name,color){
  try{
    if(npc.tag&&npc.tag.parent)npc.tag.parent.remove(npc.tag);
    var t=nameSprite(name,npc.teacher?1.5:1.25,color||"#e8e2d2");
    t.position.y=1.98; npc.g.add(t); npc.tag=t;
  }catch(_e){}
}
function embody(){
  if(typeof npcs==="undefined"||!window.__roster)return;
  var students=npcs.filter(function(n){return !n.teacher});
  var teachers=npcs.filter(function(n){return n.teacher});
  var si=0;
  window.__roster.forEach(function(r){
    if(r.circle==="老师"){
      var t=teachers.filter(function(n){return n.name===r.name})[0]||
            teachers.filter(function(n){return !n.rosterId})[0];
      if(t){t.rosterId=r.id;t.circle="老师";embodied[r.id]=t;
        if(t.name!==r.name){t.name=r.name;setTag(t,r.name,"#f0d9a8")}}
      return;
    }
    var n=students[si++]; if(!n)return;
    n.rosterId=r.id; n.circle=r.circle; embodied[r.id]=n;
    if(n.name!==r.name){n.name=r.name;setTag(n,r.name)}
  });
  var ei=0;
  students.forEach(function(n){
    if(n.rosterId)return;
    var e=EXTRA_NAMES[ei++%EXTRA_NAMES.length];
    n.circle=e[1];
    if(/^同学[A-Z]$/.test(n.name)||["值日生","校队队员","课代表","住校生","体育委员","班长"].indexOf(n.name)>=0){
      n.name=e[0]; setTag(n,n.name);
    }
  });
  teachers.forEach(function(n){ if(!n.circle)n.circle="老师" });
}
embody();
/* 改名同步: 名册面板改名后, 头顶名牌与对话名跟着变 (全员可改, 见名册面板) */
setInterval(function(){
  if(!window.__roster)return;
  window.__roster.forEach(function(r){
    var n=embodied[r.id];
    if(n&&n.name!==r.name){n.name=r.name;setTag(n,r.name,n.teacher?"#f0d9a8":"#e8e2d2")}
  });
},1500);

/* ---------- 2. 圈子接通: 人缘=五圈派生值, 阈值有反馈, 态度进台词 ---------- */
function syncSocial(){
  var c=circles(),ks=Object.keys(c); if(!ks.length||typeof stats==="undefined")return;
  var avg=ks.reduce(function(a,k){return a+c[k]},0)/ks.length;
  stats.social=Math.round(avg);
  if(typeof campaign!=="undefined"&&campaign)campaign.social=stats.social;
}
var _circleAdd=window.__circleAdd;
window.__circleAdd=function(name,d){
  var c=circles(); if(!(name in c))return;
  var before=c[name];
  /* 美术 Lv2 perk: 艺术生好感涨得快 */
  if(name==="艺术生"&&d>0&&subjLv()["美术"]>=2)d=Math.round(d*1.5);
  if(_circleAdd)_circleAdd(name,d); else c[name]=clamp(before+d,0,100);
  syncSocial();
  var after=c[name];
  [[75,"很亲近"],[60,"友善"],[40,"平常"],[25,"冷淡"]].forEach(function(t){
    if(before<t[0]&&after>=t[0]&&typeof toast==="function")
      toast(name+"圈子 · "+t[1],"他们对你的态度变了（"+after+"）。见面会主动打招呼，有事也愿意搭把手。");
    if(before>=t[0]&&after<t[0]&&t[0]===40&&typeof toast==="function")
      toast(name+"圈子 · 冷淡了","他们开始躲着你（"+after+"）。帮他们做点事，或者当面赔个不是，能修回来。");
  });
};
function attitudeLine(npc){
  var v=circles()[npc.circle]; if(v==null)return "";
  if(v>=75)return "「自己人。有什么事你直说。」";
  if(v>=60)return "「哎，是你啊。最近状态不错嘛。」";
  if(v>=40)return "「嗯？有事？」";
  if(v>=25)return "「……你找我干嘛。」对方明显往后退了半步。";
  return "对方看见你就绕开走，嘴里嘀咕着什么。";
}

/* ---------- 3. 主线任务链: 六章 x 三步, 每步真判定真奖励 ---------- */
var Q={ch:0,step:0,errands:0,talks:{},compMile:{}};
window.__quest=Q;
function anySubjLv(){var l=subjLv();return Math.max.apply(null,Object.keys(l).map(function(k){return l[k]}).concat([0]))}
function sumSubjLv(){var l=subjLv();return Object.keys(l).reduce(function(a,k){return a+l[k]},0)}
function allCirclesAtLeast(v){var c=circles();return Object.keys(c).every(function(k){return c[k]>=v})}
var CHAPTERS=[
 {n:"第一章 · 空降",intro:"高三开学，你睁开眼，谁都不认识。先在校园里露个脸——恶霸鲁尼的第一课：先让人知道你是谁。",
  steps:[
   {t:"和一位名册同学认真说一次话",hint:"走近头顶有名牌的同学点互动",done:function(){return Object.keys(Q.talks).length>=1}},
   {t:"上课小游戏过关一科",hint:"暂停菜单「课程与课间小游戏」",done:function(){return anySubjLv()>=1}},
   {t:"收下 1 枚校园纪念章",hint:"金色光圈散在校园各处，地图上能看",done:function(){return typeof medalCount==="function"&&medalCount()>=1}}],
  outro:"有人开始记得你的名字了。赵天骄在人群边看了你一眼，什么都没说。"},
 {n:"第二章 · 分立",intro:"学霸、体育生、艺术生、班干部、普通同学，各有各的地盘和规矩。帮谁，都会得罪谁。",
  steps:[
   {t:"学霸圈子好感达到 55",hint:"上语文/数学/英语/化学课，或帮学霸跑腿",done:function(){return circles()["学霸"]>=55}},
   {t:"体育生圈子好感达到 55",hint:"投篮/起跑反应，或帮体育生跑腿",done:function(){return circles()["体育生"]>=55}},
   {t:"完成 1 次跑腿差事",hint:"和同学说话时接跑腿，送到指定的人手里",done:function(){return Q.errands>=1}}],
  outro:"你站到了圈子中间。传话的人开始多了——有些话，传着传着就变了味。"},
 {n:"第三章 · 结盟",intro:"逐个帮圈子解决内部矛盾：借笔记、球场救场、晚会救场。关系是处出来的，不是打出来的。",
  steps:[
   {t:"艺术生圈子好感达到 60",hint:"音乐/美术课，或帮艺术生跑腿",done:function(){return circles()["艺术生"]>=60}},
   {t:"班干部圈子好感达到 60",hint:"地理课、道歉脱身、帮班干部跑腿",done:function(){return circles()["班干部"]>=60}},
   {t:"任意一科课程等级达到 Lv2",hint:"同一科连过两关解锁本事",done:function(){return anySubjLv()>=2}}],
  outro:"五个圈子都愿意跟你说话了。可越是这时候，一句挑拨的话越伤人。"},
 {n:"第四章 · 失信",intro:"大考前，假考试范围、排名谣言、被没收的零食——全算到了你头上。先把话问清楚。",
  steps:[
   {t:"当面和赵天骄说一次话",hint:"他在各圈子之间传话，名牌找他",done:function(){return !!Q.talks["tiaobo4"]}},
   {t:"普通同学圈子好感达到 60",hint:"跑腿、帮忙、别乱打架",done:function(){return circles()["普通同学"]>=60}},
   {t:"累计完成 3 次跑腿差事",hint:"用行动把名声挣回来",done:function(){return Q.errands>=3}}],
  outro:"谣言没散干净，但有人开始替你说话了。临考前，五大圈子得先放下成见。"},
 {n:"第五章 · 联合",intro:"百日之后全校都安静下来。运动会、模考、晚会——这一章没有敌人，只有倒计时。",
  steps:[
   {t:"五大圈子好感全部达到 55",hint:"哪圈低补哪圈，跑腿最快",done:function(){return allCirclesAtLeast(55)}},
   {t:"集齐 7 枚校园纪念章",hint:"半个校园走完，地理 Lv2 能标最近一枚",done:function(){return typeof medalCount==="function"&&medalCount()>=7}},
   {t:"课程等级总和达到 10",hint:"十科各练一点，偏科也别偏太狠",done:function(){return sumSubjLv()>=10}}],
  outro:"挑拨者最后一次出手：把五大圈子的旧账全翻了出来。这次，得当面说开。"},
 {n:"第六章 · 揭穿",intro:"查清挑拨者是谁，当面把话说开。胜利有代价：道歉、抄课文、关系慢慢修。",
  steps:[
   {t:"再和赵天骄当面说一次话",hint:"这次把证据摆在他面前",done:function(){return !!Q.talks["tiaobo6"]}},
   {t:"五大圈子好感全部达到 65",hint:"揭穿之后，关系要一圈圈修",done:function(){return allCirclesAtLeast(65)}},
   {t:"集齐 10 枚校园纪念章",hint:"毕业前，把校园再走一遍",done:function(){return typeof medalCount==="function"&&medalCount()>=10}}],
  outro:"话说开了。赵天骄低着头：「……我就是看不惯你一来就混得开。」高考在前头，这一世，还在继续。"}
];
function questDone(){return Q.ch>=CHAPTERS.length}
function curStep(){return questDone()?null:CHAPTERS[Q.ch].steps[Q.step]}
window.__chapterNow=function(){
  if(questDone())return ["毕业季 · 自由漫游","主线走完，校园随你逛，收集和课程还能继续"];
  var c=CHAPTERS[Q.ch],s=c.steps[Q.step];
  return [c.n,s?s.t:""];
};
function questReward(chapterDone){
  if(typeof stats==="undefined")return;
  if(chapterDone){stats.mood=clamp((stats.mood||50)+8,0,100);
    stats.money=(stats.money||0)+50;}
  else stats.mood=clamp((stats.mood||50)+3,0,100);
  if(typeof campaign!=="undefined"&&campaign)campaign.money=stats.money;
  if(typeof renderStats==="function")renderStats();
}
var questChecking=false;
function checkQuest(){
  if(questChecking||questDone())return;
  if(typeof mode==="undefined"||mode==="menu")return;
  var s=curStep(); if(!s||!s.done())return;
  questChecking=true;
  var ch=CHAPTERS[Q.ch];
  Q.step++;
  if(Q.step>=ch.steps.length){
    Q.ch++; Q.step=0; questReward(true);
    if(typeof chime==="function")chime([523,659,784,1047]);
    var next=questDone()?null:CHAPTERS[Q.ch];
    if(typeof showEvent==="function")showEvent(ch.n+" · 完成",
      esc(ch.outro)+"<br><br><b>奖励</b>：心情 +8 · 零花钱 +¥50"+
      (next?"<br><br><b>"+esc(next.n)+"</b>："+esc(next.intro)+"<br><small>第一步："+esc(next.steps[0].t)+"（"+esc(next.steps[0].hint)+"）</small>"
           :"<br><br><b>六章主线全部走完。</b>接下来是毕业季自由漫游：收集、课程、跑腿、结局收集都还能继续，完成度在任务条里看。"),
      [{label:next?"继续":"毕业季，接着逛",fn:function(){}}]);
  }else{
    questReward(false);
    if(typeof toast==="function")toast(ch.n+" · "+Q.step+"/"+ch.steps.length,
      "✓ "+s.t+"。下一步："+ch.steps[Q.step].t+"（"+ch.steps[Q.step].hint+"）",true);
    if(typeof chime==="function")chime([659,784]);
  }
  questChecking=false; renderQuestHud();
}
setInterval(checkQuest,1200);

/* 任务条 HUD + 主线/完成度面板 */
var hud=document.createElement("button");
hud.id="questHud"; hud.type="button";
hud.setAttribute("aria-label","主线任务与完成度");
var hudHost=$("hud"); if(hudHost)hudHost.appendChild(hud);
function completion(){
  var parts=[
   ["主线六章",Math.min(Q.ch,6),6],
   ["纪念章",typeof medalCount==="function"?medalCount():0,14],
   ["校园小道具",window.__propCount||0,window.__propsTotal||8],
   ["课程等级",sumSubjLv(),50],
   ["名场面相册",Math.min((window.__album||[]).length,12),12],
   ["结局收集",Object.keys(window.__endings||{}).length,4],
   ["跑腿差事",Math.min(Q.errands,20),20]];
  var got=parts.reduce(function(a,p){return a+Math.min(p[1],p[2])},0);
  var all=parts.reduce(function(a,p){return a+p[2]},0);
  return {pct:Math.round(got/all*100),parts:parts};
}
function nearestMedal(){
  if(typeof medals==="undefined"||typeof player==="undefined")return null;
  var best=null,bd=1e9;
  medals.forEach(function(m){ if(m.got)return;
    var d=Math.hypot(m.def.x-player.position.x,m.def.z-player.position.z);
    if(d<bd){bd=d;best=m} });
  return best?{name:best.def.n,dist:Math.round(bd)}:null;
}
function renderQuestHud(){
  if(!hud)return;
  if(questDone()){
    hud.innerHTML="<b>毕业季 · 自由漫游</b><small>完成度 "+completion().pct+"% · 点开看收集清单</small>";
    return;
  }
  var c=CHAPTERS[Q.ch],s=c.steps[Q.step];
  var extra="";
  if(activeErrand)extra=" · 跑腿送给"+esc(activeErrand.toName);
  hud.innerHTML="<b>"+esc(c.n)+" "+(Q.step+1)+"/"+c.steps.length+"</b><small>"+esc(s.t)+extra+"</small>";
}
function openQuestPanel(){
  var comp=completion();
  var html=CHAPTERS.map(function(c,i){
    var mark=i<Q.ch?"<b style='color:#7ee2a0'>✓</b>":i===Q.ch?"<b style='color:#ffd76a'>▶</b>":"<span style='color:#93a0ba'>○</span>";
    var steps=c.steps.map(function(s,j){
      var done=i<Q.ch||(i===Q.ch&&j<Q.step);
      return (done?"<span style='color:#7ee2a0'>✓</span> ":"<span style='color:#93a0ba'>○</span> ")+esc(s.t);
    }).join("<br>");
    return mark+" <b>"+esc(c.n)+"</b><br><small>"+steps+"</small>";
  }).join("<br><br>");
  html+="<br><br><b>完成度 "+comp.pct+"%</b><br>"+
    comp.parts.map(function(p){return esc(p[0])+" "+Math.min(p[1],p[2])+"/"+p[2]}).join(" · ");
  if(subjLv()["地理"]>=2){
    var nm=nearestMedal();
    html+="<br><small>地理 Lv2："+(nm?"最近的纪念章在「"+esc(nm.name)+"」，约 "+nm.dist+" 米。":"纪念章已集齐。")+"</small>";
  }else html+="<br><small>地理课练到 Lv2，任务面板会标出最近一枚纪念章。</small>";
  html+="<br><small>圈子："+Object.keys(circles()).map(function(k){
    return esc(k)+" "+circles()[k]}).join(" · ")+
    " · 老师信任 "+(window.__trust||60)+
    " · 麻烦值 "+((typeof __trouble!=="undefined")?__trouble.v:0)+"/5</small>";
  if(typeof showEvent==="function")
    showEvent("主线 · 六章与完成度",html,[{label:"知道了",fn:function(){}}]);
}
hud.addEventListener("click",function(e){e.stopPropagation();openQuestPanel()});
setInterval(renderQuestHud,1500); renderQuestHud();

/* 完成度里程碑奖励 (25/50/75/100 各一次) */
setInterval(function(){
  if(typeof mode==="undefined"||mode==="menu")return;
  var pct=completion().pct;
  [25,50,75,100].forEach(function(t){
    if(pct>=t&&!Q.compMile[t]){
      Q.compMile[t]=true;
      if(typeof stats!=="undefined"){stats.money=(stats.money||0)+t;
        if(typeof campaign!=="undefined"&&campaign)campaign.money=stats.money;
        if(typeof renderStats==="function")renderStats();}
      if(typeof toast==="function")toast("完成度 "+t+"%",
        "奖励零花钱 +¥"+t+"。"+(t>=100?"这一世，校园让你走透了。":"清单在任务条里，接着集。"),true);
    }
  });
},4000);

/* ---------- 4. 跑腿经济: 接单 -> 送到人 -> 钱+圈子, 对立圈子微掉 ---------- */
var activeErrand=null;
var ERRAND_ITEMS=["错题本","红笔","一摞卷子","水杯","借的笔记","校牌","一包纸巾","练习册"];
var errandDay={key:"",n:0};
function rosterNpc(id){return embodied[id]||null}
function offerErrand(fromNpc){
  var dk=dayKey();
  if(errandDay.key!==dk)errandDay={key:dk,n:0};
  if(activeErrand)return {label:"跑腿进行中",sub:"先把"+activeErrand.item+"送给"+activeErrand.toName,fn:function(){}};
  if(errandDay.n>=3)return {label:"今天跑腿够多了",sub:"一天最多接 3 单，明天再来",fn:function(){}};
  return {label:"接个跑腿差事",sub:"送东西给同学，挣零花钱和圈子好感",fn:function(){
    var pool=window.__roster.filter(function(r){
      return r.circle!=="老师"&&(!fromNpc||r.id!==fromNpc.rosterId)&&embodied[r.id]});
    if(!pool.length)return;
    var to=pool[Math.floor(Math.random()*pool.length)];
    var item=ERRAND_ITEMS[Math.floor(Math.random()*ERRAND_ITEMS.length)];
    var pay=15+Math.floor(Math.random()*16);
    activeErrand={toId:to.id,toName:to.name,item:item,pay:pay,
      fromCircle:fromNpc?fromNpc.circle:null};
    errandDay.n++;
    if(typeof toast==="function")toast("跑腿接单",
      "把"+item+"送给"+to.name+"（"+to.circle+"圈子），送到给 ¥"+pay+"。任务条会提醒你。",true);
    renderQuestHud();
  }};
}
function deliverErrand(npc){
  if(!activeErrand||npc.rosterId!==activeErrand.toId)return null;
  var e=activeErrand;
  return {label:"把"+e.item+"交给他",sub:"跑腿交差 · ¥"+e.pay,fn:function(){
    activeErrand=null; Q.errands++;
    if(typeof stats!=="undefined"){stats.money=(stats.money||0)+e.pay;
      stats.mood=clamp((stats.mood||50)+3,0,100);
      if(typeof campaign!=="undefined"&&campaign)campaign.money=stats.money;
      if(typeof renderStats==="function")renderStats();}
    window.__circleAdd(npc.circle,4);
    var rival=RIVAL[npc.circle];
    if(rival)window.__circleAdd(rival,-2);
    if(typeof toast==="function")toast("跑腿完成 +¥"+e.pay,
      npc.name+"：「谢了，正等着用呢。」"+npc.circle+"圈子 +4"+
      (rival?"，"+rival+"圈子 -2（帮谁都会得罪谁）":"")+"。累计跑腿 "+Q.errands+" 单。",true);
    if(typeof chime==="function")chime([784,988]);
    renderQuestHud(); checkQuest();
  }};
}

/* ---------- 5. 对话接通: 名册台词/态度/跑腿/赔不是/道歉, 其余走原对话 ---------- */
function talkRoster(npc){
  var r=window.__roster.filter(function(x){return x.id===npc.rosterId})[0];
  if(!r)return false;
  Q.talks[r.id]=true;
  if(r.id==="tiaobo"){
    if(Q.ch===3)Q.talks["tiaobo4"]=true;
    if(Q.ch===5)Q.talks["tiaobo6"]=true;
  }
  var canGain=typeof canGainRel==="function"?canGainRel(npc.name):true;
  var rel=typeof relFor==="function"?relFor(npc.name):{pts:0};
  var opts=[];
  var deliver=deliverErrand(npc); if(deliver)opts.push(deliver);
  opts.push({label:"聊聊最近的卷子",
    sub:canGain?"熟悉度 +7 · "+npc.circle+"圈子 +2":"今天已经认真聊过 · 明天再涨",
    fn:function(){
      if(canGain){
        if(typeof applyFx==="function")applyFx({study:1,mood:3,social:2});
        if(typeof recordLifeTalk==="function")recordLifeTalk(npc.name);
        window.__circleAdd(npc.circle,2);
      }
      if(typeof addRel==="function")addRel(npc.name,7,"「"+r.line+"」——"+r.trait+"，这话他说得理直气壮。");
      checkQuest();
    }});
  if(circles()[npc.circle]>=65)
    opts.push({label:"借笔记 / 一起冲食堂",sub:"圈子亲近才有的待遇 · 心情 +6",
      fn:function(){
        if(typeof stats!=="undefined"){stats.mood=clamp((stats.mood||50)+6,0,100);
          if(typeof renderStats==="function")renderStats();}
        if(typeof toast==="function")toast(npc.name,"笔记推过来，鸡腿也分你一半。自己人，不用客气。");
      }});
  if(circles()[npc.circle]<40)
    opts.push({label:"当面赔个不是",sub:"修关系 · "+npc.circle+"圈子 +6",
      fn:function(){
        window.__circleAdd(npc.circle,6);
        if(typeof toast==="function")toast(npc.name,"对方愣了一下：「……行吧，过去了。」话说开，比躲着强。");
        checkQuest();
      }});
  opts.push(offerErrand(npc));
  opts.push({label:"打听打听",sub:"他知道的圈子消息",fn:function(){
    var s=curStep();
    if(typeof toast==="function")toast(npc.name+"的消息",
      "恩怨："+r.grudge+"。"+(s?"你现在的主线是「"+s.t+"」——"+s.hint+"。":"主线走完了，剩下的日子自己安排。"));
  }});
  opts.push({label:"赶时间，先走了",sub:"",fn:function(){checkQuest()}});
  if(typeof showEvent==="function")showEvent(
    npc.name+" · "+npc.circle+" · "+r.role+"（熟悉度 "+rel.pts+"）",
    "「"+esc(r.line)+"」<br>"+esc(attitudeLine(npc))+
    "<br><small style='color:#93a0ba'>"+esc(r.trait)+" · 日程："+esc(r.day)+"</small>",opts);
  return true;
}
if(typeof talkNPC==="function"){
  var _talkNPC=talkNPC;
  talkNPC=function(n){
    if(n&&n.rosterId&&n.circle!=="老师"&&!n.crush&&!n.cls){
      if(talkRoster(n))return;
    }
    /* 老师面前主动道歉: 麻烦闭环的一环 */
    if(n&&(n.teacher||n.director)&&typeof __trouble!=="undefined"&&__trouble.v>0){
      var eng=subjLv()["英语"]||0, trust=window.__trust||60;
      var chance=clamp(.35+eng*.12+trust/250,0,.95);
      if(typeof showEvent==="function"){
        showEvent(n.name+" · 麻烦值 "+__trouble.v+"/5",
          "老师看着你：「刚才的事，你自己说。」<br><small>英语 Lv"+eng+" · 老师信任 "+trust+"，道歉成功率约 "+Math.round(chance*100)+"%。</small>",
          [{label:"主动道歉，把话说清",sub:"成功麻烦值 -2，失败照常处理",fn:function(){
              if(Math.random()<chance){
                __trouble.v=Math.max(0,__trouble.v-2);
                window.__trust=clamp((window.__trust||60)+3,0,100);
                var tag=$("troubleTag");
                if(tag){tag.textContent="麻烦值 "+"●".repeat(__trouble.v)+"○".repeat(5-__trouble.v);
                  tag.classList.toggle("hidden",__trouble.v<=0);}
                if(typeof toast==="function")toast("道歉管用了","老师摆摆手：「下不为例。」麻烦值降到 "+__trouble.v+"，信任 +3。");
              }else if(typeof toast==="function")
                toast("没说通","老师摇头：「先把课文抄一遍。」躲着点，或者把英语再练练。");
            }},
           {label:"先不提这事",sub:"",fn:function(){_talkNPC(n)}}]);
        return;
      }
    }
    return _talkNPC(n);
  };
}
/* 名册全员可改名 (旧版只给前 6 人) */
(function(){
  var br=$("btnRoster"); if(!br)return;
  var fresh=br.cloneNode(true); br.parentNode.replaceChild(fresh,br);
  fresh.addEventListener("click",function(){
    var po=$("pauseOverlay"); if(po)po.classList.add("hidden");
    function show(){
      var html=window.__roster.map(function(r){
        var n=embodied[r.id];
        return "<b>"+esc(r.name)+"</b>（"+esc(r.circle)+"·"+esc(r.role)+"）"+esc(r.trait)+
          (n?" <small style='color:#7ee2a0'>· 在校园里能碰见</small>":"")+
          "<br><small>「"+esc(r.line)+"」日程："+esc(r.day)+"；恩怨："+esc(r.grudge)+"</small>";
      }).join("<br><br>")+"<br><small>名字都是占位生成名，点下面选人改名，名册/头顶名牌/对话同步。</small>";
      var choices=window.__roster.map(function(r){
        return {label:"改名："+r.name,fn:function(){rename(r)}}});
      choices.push({label:"知道了",fn:function(){}});
      if(typeof showEvent==="function")showEvent("校园人物名册",html,choices);
    }
    function rename(r){
      if(typeof showEvent!=="function")return;
      showEvent("改名 · "+r.name,
        "新名字：<input class='txtin' id='renameIn255' maxlength='8' value='"+esc(r.name)+"'>",
        [{label:"就叫这个",fn:function(){
            var v=($("renameIn255")||{}).value;
            if(v&&v.trim()){r.name=v.trim().slice(0,8);
              var n=embodied[r.id]; if(n){n.name=r.name;setTag(n,r.name,n.teacher?"#f0d9a8":"#e8e2d2")}
              if(typeof toast==="function")toast("改名完成","以后就叫「"+r.name+"」，名牌已经换上了。");}
            show();}},
         {label:"不改了",fn:show}]);
    }
    show();
  });
})();

/* ---------- 6. 麻烦闭环: 道歉不扣信任 / 打架扣被打者圈子 / 躲藏降值 / 被抓后果 ---------- */
function nearestStudent(maxD){
  if(typeof npcs==="undefined"||typeof player==="undefined")return null;
  var best=null,bd=maxD;
  npcs.forEach(function(n){ if(n.teacher||!n.g.visible)return;
    var d=Math.hypot(n.g.position.x-player.position.x,n.g.position.z-player.position.z);
    if(d<bd){bd=d;best=n} });
  return best;
}
if(typeof addTrouble==="function"){
  var _addTrouble=addTrouble;
  addTrouble=function(n,why){
    if(n>0&&why==="整蛊"){
      var eng=subjLv()["英语"]||0;
      var chance=eng>=2?.5+(subjLv()["化学"]>=2?.2:0):0;
      if(chance&&Math.random()<chance){
        window.__circleAdd("班干部",3);
        window.__trust=clamp((window.__trust||60)+1,0,100);
        if(typeof landmarkCaption==="function")
          landmarkCaption("","被发现了——你赶紧道歉：「对不起对不起，开个玩笑。」对方摆摆手，算了。英语学好了，道歉都利索。");
        return;   /* 道歉成功: 不涨麻烦、不扣信任 (旧版两头扣) */
      }
    }
    if(n>0&&why==="打架"){
      var foe=nearestStudent(4.5);
      if(foe&&foe.circle)window.__circleAdd(foe.circle,-5);
      else window.__circleAdd("普通同学",-4);
    }
    _addTrouble(n,why);
  };
}
/* 躲藏降值: 进室内或混进人群, 麻烦值消得快; 老师近身有警告 */
var hideTick=0,warnCool=0;
setInterval(function(){
  if(typeof __trouble==="undefined"||__trouble.v<=0)return;
  if(typeof mode==="undefined"||mode==="menu"||typeof player==="undefined")return;
  warnCool-=2;
  if(__trouble.v>=2&&typeof npcs!=="undefined"&&warnCool<=0){
    for(var i=0;i<npcs.length;i++){var t=npcs[i];
      if(!t.teacher||!t.g.visible)continue;
      var d=Math.hypot(t.g.position.x-player.position.x,t.g.position.z-player.position.z);
      if(d<11&&d>=(__trouble.v>=4?7:4)){
        warnCool=24;
        if(typeof landmarkCaption==="function")
          landmarkCaption("","老师往这边看了——麻烦值 "+__trouble.v+"/5。进楼里躲一躲，或者混进人群，等它自己消。");
        break;
      }
    }
  }
  var crowd=0;
  if(typeof npcs!=="undefined")npcs.forEach(function(n){
    if(!n.teacher&&n.g.visible&&
       Math.hypot(n.g.position.x-player.position.x,n.g.position.z-player.position.z)<6)crowd++;
  });
  var hiding=(typeof indoor!=="undefined"&&indoor)||crowd>=3;
  if(hiding){
    hideTick++;
    if(hideTick>=6){   /* 约 12 秒躲藏降 1 点 */
      hideTick=0;
      __trouble.v=Math.max(0,__trouble.v-1); __trouble.cool=0;
      var tag=$("troubleTag");
      if(tag){tag.textContent="麻烦值 "+"●".repeat(__trouble.v)+"○".repeat(5-__trouble.v);
        tag.classList.toggle("hidden",__trouble.v<=0);}
      if(typeof toast==="function")toast("躲过去了",
        __trouble.v>0?"麻烦值降到 "+__trouble.v+"/5。再躲一会儿，或者去跟老师道个歉。":"麻烦值清零。这一阵低调点。");
    }
  }else hideTick=0;
},2000);
/* 被抓后果: 没收手里道具 + 信任掉 + 抄课文/道歉二选一 (上课时段押去上课) */
window.__onCaught=function(teacher){
  window.__trust=clamp((window.__trust||60)-8,0,100);
  var confiscated=window.__holdingProp||null;
  window.__holdingProp=null;
  var inClass=false;
  try{ inClass=typeof mode!=="undefined"&&mode==="gao"&&typeof timeMin!=="undefined"&&
    ((timeMin>=380&&timeMin<720)||(timeMin>=815&&timeMin<1060)); }catch(_e){}
  setTimeout(function(){
    if(typeof mode==="undefined"||mode==="menu")return;
    if(typeof showEvent!=="function")return;
    showEvent("被老师逮住了",
      "「刚才的事我都看见了。」"+(confiscated?"手里的"+esc(confiscated)+"被没收了。":"")+
      "老师信任 -8（现在 "+window.__trust+"）。"+
      (inClass?"<br>上课时段被抓，直接押去教室——这节课别想逃。":""),
      [{label:"老实抄一遍课文",sub:"心情 -4 · 信任 +2",fn:function(){
          if(typeof stats!=="undefined"){stats.mood=clamp((stats.mood||50)-4,0,100);
            if(typeof renderStats==="function")renderStats();}
          window.__trust=clamp((window.__trust||60)+2,0,100);
          if(typeof toast==="function")toast("抄完了","手酸，但事了了。下次躲着点老师。");}},
       {label:"道歉，把来龙去脉说清",sub:"英语 Lv"+(subjLv()["英语"]||0)+" 越高越管用",fn:function(){
          var chance=clamp(.3+(subjLv()["英语"]||0)*.15,0,.95);
          if(Math.random()<chance){
            window.__trust=clamp((window.__trust||60)+5,0,100);
            if(typeof toast==="function")toast("说通了","老师听完点点头：「行，这次算了。」信任 +5。");
          }else if(typeof toast==="function")
            toast("没说通","课文还是得抄。英语再练练，道歉也利索。");}}]);
  },700);
};

/* ---------- 7. 课程双轨: 小游戏等级 <-> 四科掌握度互通 + 防刷 + 十科 perk ---------- */
var MASTERY_MAP={"语文":"语文","数学":"数学","英语":"英语",
 "化学":"综合","物理":"综合","生物":"综合","地理":"综合"};
var MINI_SUBJ={"数学速算":"数学","英语拼词":"英语","语文默写":"语文",
 "化学实验":"化学","地理标图":"地理","音乐节奏":"音乐","投篮":"体育",
 "物理电路":"物理","生物观察":"生物","美术涂鸦":"美术",
 "食堂抢饭":"体育","起跑反应":"体育","化学时机":"化学","骑车竞速":"体育","高考策略":"数学"};
var PERKS={"语文":"Lv2 默写过关心情翻倍","数学":"Lv2 速算过关学力翻倍",
 "英语":"Lv2 整蛊被发现能道歉脱身","体育":"Lv2 抢饭竞速判定放宽",
 "化学":"Lv2 道歉脱身成功率 +20%","地理":"Lv2 任务面板标最近纪念章",
 "物理":"Lv2 综合掌握度涨得快","生物":"Lv2 心情慢慢回",
 "美术":"Lv2 艺术生好感涨得快","音乐":"Lv2 和同学说话熟悉度 +2"};
var subjDay={key:"",counts:{}};
function syncMasteryToLv(){
  if(typeof subjMastery!=="function")return;
  ["语文","数学","英语"].forEach(function(s){
    var m=subjMastery(s);
    var fromM=m>=75?3:m>=60?2:m>=45?1:0;
    if((subjLv()[s]||0)<fromM)subjLv()[s]=fromM;
  });
}
if(window.__miniWin){
  var _miniWin=window.__miniWin;
  window.__miniWin=function(win){
    var subj=MINI_SUBJ[window.__curMini]||null;
    var before=subj?(subjLv()[subj]||0):0;
    var dk=dayKey();
    if(subjDay.key!==dk)subjDay={key:dk,counts:{}};
    var capped=win&&subj&&(subjDay.counts[subj]||0)>=2;
    _miniWin(win);
    if(!win||!subj)return;
    subjDay.counts[subj]=(subjDay.counts[subj]||0)+1;
    if(capped){
      /* 同科一天过关 2 次后不再涨等级/掌握度, 防刷; 换一科练 */
      subjLv()[subj]=before;
      if(typeof toast==="function")toast(subj+"今天练够了",
        "同一科一天最多涨 2 次。换一科，或者去跑腿、逛校园——偏科抉择也是抉择。");
      return;
    }
    var target=MASTERY_MAP[subj];
    if(target&&typeof subjGain==="function"){
      var amt=1.2+(subj==="物理"&&before>=2?.8:0);
      subjGain(target,amt);
      if(subjLv()[subj]>before)subjGain(target,3);
    }
    if(subjLv()[subj]>before&&subjLv()[subj]===2&&PERKS[subj]&&typeof toast==="function")
      setTimeout(function(){toast(subj+" Lv2 · 本事解锁",PERKS[subj]+"。")},900);
    syncMasteryToLv();
    checkQuest();
  };
}
/* 生物 Lv2: 心情缓回 */
setInterval(function(){
  if((subjLv()["生物"]||0)>=2&&typeof stats!=="undefined"&&
     typeof mode!=="undefined"&&mode!=="menu"&&stats.mood<90){
    stats.mood=Math.min(90,(stats.mood||50)+1);
    if(typeof renderStats==="function")renderStats();
  }
  syncMasteryToLv();
},60000);
/* 音乐 Lv2: 说话熟悉度 +2 (包装 addRel) */
if(typeof addRel==="function"){
  var _addRel=addRel;
  addRel=function(name,pts,msg){
    if((subjLv()["音乐"]||0)>=2&&pts>0)pts+=2;
    return _addRel(name,pts,msg);
  };
}

/* ---------- 8. 存档接通: 主线/跑腿/防刷/完成度进存档码与自动存档 ---------- */
if(window.__bullyState){
  var _bullyState=window.__bullyState;
  window.__bullyState=function(){
    var s=_bullyState()||{};
    s.questCh=Q.ch; s.questStep=Q.step; s.errands=Q.errands;
    s.questTalks=Q.talks; s.compMile=Q.compMile;
    s.subjDayKey=subjDay.key; s.subjDay=subjDay.counts;
    s.errandDayKey=errandDay.key; s.errandDayN=errandDay.n;
    return s;
  };
}
if(window.__bullyRestore){
  var _bullyRestore=window.__bullyRestore;
  window.__bullyRestore=function(b){
    _bullyRestore(b);
    if(!b||typeof b!=="object")return;
    if(isFinite(+b.questCh))Q.ch=clamp(b.questCh|0,0,6);
    if(isFinite(+b.questStep))Q.step=clamp(b.questStep|0,0,2);
    if(isFinite(+b.errands))Q.errands=Math.max(0,b.errands|0);
    if(b.questTalks&&typeof b.questTalks==="object")Q.talks=b.questTalks;
    if(b.compMile&&typeof b.compMile==="object")Q.compMile=b.compMile;
    if(typeof b.subjDayKey==="string")subjDay.key=b.subjDayKey;
    if(b.subjDay&&typeof b.subjDay==="object")subjDay.counts=b.subjDay;
    if(typeof b.errandDayKey==="string")errandDay.key=b.errandDayKey;
    if(isFinite(+b.errandDayN))errandDay.n=Math.max(0,b.errandDayN|0);
    embody(); syncSocial(); renderQuestHud();
  };
}

/* ---------- 9. 开始界面设置入口: 画质/声音/操作, 复用暂停菜单同一批开关 ---------- */
(function(){
  var bs=$("btnSettingsMenu"); if(!bs)return;
  function openSettings(){
    var rows=[
     ["btnQuality","画质","qSt"],["btnSound","声音","soundSt"],
     ["btnHudSize","操作按钮大小","hudSizeSt"],["btnHudAlpha","操作按钮透明度","hudAlphaSt"],
     ["btnLeftHand","左手模式","leftHandSt"],["btnSens","摇杆与视角灵敏度","sensSt"],
     ["btnLayoutDrag","按钮布局拖动","layoutDragSt"]];
    var choices=rows.filter(function(r){return $(r[0])}).map(function(r){
      var st=$(r[2]);
      return {label:r[1]+"："+(st?st.textContent:""),sub:"点一下换一档",fn:function(){
        $(r[0]).click(); setTimeout(openSettings,60); }};
    });
    choices.push({label:"好了",sub:"",fn:function(){}});
    if(typeof showEvent==="function")
      showEvent("设置","改完立刻生效，进游戏也一样。按钮布局拖动要在游戏里摆。",choices);
  }
  bs.addEventListener("click",openSettings);
})();

syncSocial(); renderQuestHud();
})();

/* ===== A256 主菜单控制器: 键盘导航 + 续玩摘要 + 视差/闲置计时 =====
   打开即续玩入口醒目(恶霸鲁尼手机版层级): 有自动存档时「继续上次」
   排第一且带摘要(哪一天/几点/第几章), 没有就新游戏排第一。
   ↑↓/W S 移动高亮, Enter 确认, 数字键直达; 悬停与键盘共用 .sel。 */
(function(){
  var menu=$("menu"); if(!menu)return;
  window.__menuActiveAt=performance.now();
  window.__menuPar={x:0,y:0,tx:0,ty:0};
  var ids=["btnContinue","btnGao","btnRoam","btnSnowMenu","btnSaveMenu","btnMsgMenu","btnSettingsMenu"];
  var items=ids.map(function(id){return $(id)}).filter(Boolean);
  var sel=0;
  function visible(){return items.filter(function(b){return !b.classList.contains("hidden")})}
  function sync(){
    var vis=visible();
    if(sel>=vis.length)sel=0;
    items.forEach(function(b){b.classList.toggle("sel",b===vis[sel])});
  }
  function poke(){window.__menuActiveAt=performance.now()}
  items.forEach(function(b){
    b.addEventListener("pointerenter",function(){
      var vis=visible(),i=vis.indexOf(b); if(i>=0){sel=i;sync()} poke();});
    b.addEventListener("focus",function(){
      var vis=visible(),i=vis.indexOf(b); if(i>=0){sel=i;sync()}});
    b.addEventListener("click",poke);
  });
  function menuOpen(){
    return typeof mode!=="undefined"&&mode==="menu"&&
      !menu.classList.contains("hidden")&&
      !document.querySelector(".overlay:not(.hidden)");
  }
  addEventListener("keydown",function(e){
    if(!menuOpen())return;
    poke();
    var vis=visible(); if(!vis.length)return;
    var k=e.key;
    if(k==="ArrowDown"||k==="s"||k==="S"){e.preventDefault();sel=(sel+1)%vis.length;sync();vis[sel].focus()}
    else if(k==="ArrowUp"||k==="w"||k==="W"){e.preventDefault();sel=(sel-1+vis.length)%vis.length;sync();vis[sel].focus()}
    else if(k>="1"&&k<="7"){var i=+k-1; if(vis[i]){sel=i;sync();vis[i].click()}}
    else if(k==="Enter"&&document.activeElement!==vis[sel]){e.preventDefault();vis[sel].click()}
  });
  addEventListener("pointerdown",poke,{passive:true});
  if(matchMedia("(pointer:fine)").matches){
    addEventListener("pointermove",function(e){
      if(typeof mode==="undefined"||mode!=="menu")return;
      window.__menuPar.tx=(e.clientX/innerWidth-.5)*2;
      window.__menuPar.ty=(.5-e.clientY/innerHeight)*2;
    },{passive:true});
  }
  /* 续玩摘要: 解自动存档说清回到哪一刻, 解不开就保留默认文案不报错 */
  function syncSummary(){
    var sub=$("continueSub"); if(!sub)return;
    try{
      var code=localStorage.getItem("xzez-auto");
      if(!code||typeof decodeCode!=="function")return;
      var d=decodeCode(code),parts=[];
      if(d.mode==="gao"){
        var day=d.campaign&&typeof d.campaign.day==="number"?d.campaign.day:0;
        var cd=(typeof CAMPAIGN_DAYS!=="undefined")?
          CAMPAIGN_DAYS[Math.min(day,CAMPAIGN_DAYS.length-1)]:null;
        if(cd)parts.push(cd.label+" · 倒计时 "+cd.left+" 天");
        var ch=d.bully&&typeof d.bully.questCh==="number"?d.bully.questCh:0;
        if(ch>0)parts.push("主线第 "+Math.min(ch,6)+" 章");
      }else{
        var got=String(d.md||"").split("1").length-1;
        parts.push("漫游校园 · 纪念章 "+got+"/14");
      }
      if(typeof d.t==="number"&&typeof fmt==="function")parts.push(fmt(d.t));
      if(d.cls)parts.push("高三"+d.cls+"班");
      if(parts.length)sub.textContent=parts.join(" · ")+" — 点了直接回去";
    }catch(e){}
  }
  var _origSync=window.__syncContinue;
  window.__syncContinue=function(){
    if(_origSync)_origSync();
    sel=0; sync(); syncSummary(); poke();
  };
  window.__syncContinue();
  /* 桌面打开菜单就把焦点给第一项(继续/新游戏), 回车即进; 手机不抢焦点防滚动 */
  if(matchMedia("(pointer:fine)").matches)
    setTimeout(function(){var vis=visible(); if(vis[sel]&&menuOpen())vis[sel].focus()},420);
})();

/* ===== A257 继续打磨: 存档补齐(恋爱对象/名场面相册) + 新手引导 =====
   此前 __partner 只存内存对象引用、相册只存内存数组: 关掉页面再
   「继续上次」, 在一起的人没了、拍的名场面全没了(检查报告排队项)。
   partner 按名字进存档码(对象引用进不了 JSON), 读档按名字在
   npcs 里找回本人; 相册图片体积大不进存档码(码要能粘微信),
   单独存本机 xzez-album, 存档码只带地点/时间清单。 */
(function(){
  /* 相册图片: 开机恢复 + 自动存档时顺带落盘, 配额不够丢最旧重试 */
  try{
    var _alb=JSON.parse(localStorage.getItem("xzez-album")||"[]");
    if(Array.isArray(_alb)&&window.__album&&!window.__album.length)
      window.__album=_alb.filter(function(a){
        return a&&typeof a.img==="string"&&a.img.indexOf("data:image/")===0;
      }).slice(0,12);
  }catch(e){}
  if(window.__autoSave){
    var _autoSave=window.__autoSave;
    window.__autoSave=function(){
      _autoSave();
      try{
        var list=(window.__album||[]).slice(0,12);
        while(list.length){
          try{ localStorage.setItem("xzez-album",JSON.stringify(list)); break; }
          catch(e2){ list=list.slice(0,list.length-1); }
        }
        if(!list.length)localStorage.removeItem("xzez-album");
      }catch(e){}
    };
  }
  if(window.__bullyState){
    var _bs=window.__bullyState;
    window.__bullyState=function(){
      var s=_bs()||{};
      s.partner=(window.__partner&&window.__partner.name)?
        String(window.__partner.name).slice(0,12):null;
      s.albumMeta=(window.__album||[]).slice(0,12).map(function(a){
        return {place:String(a.place||"校园").slice(0,16),
                when:String(a.when||"").slice(0,24)}; });
      return s;
    };
  }
  if(window.__bullyRestore){
    var _br=window.__bullyRestore;
    window.__bullyRestore=function(b){
      _br(b);
      if(!b||typeof b!=="object")return;
      window.__partner=null;   /* 先清上一局的, 存档无对象就不串局 */
      if(typeof b.partner==="string"&&b.partner&&typeof npcs!=="undefined"){
        var hit=null;
        npcs.forEach(function(n){
          if(!hit&&!n.teacher&&n.name===b.partner)hit=n; });
        if(hit)window.__partner=hit;
      }
      /* 本机没图片但存档码带清单(换设备粘码): 先把清单占位,
         完成度与相册张数对得上, 图片本机拍新的再补 */
      if(Array.isArray(b.albumMeta)&&window.__album&&
         !window.__album.length&&b.albumMeta.length)
        window.__album=b.albumMeta.slice(0,12).map(function(a){
          return {img:"",place:String((a&&a.place)||"校园").slice(0,16),
                  when:String((a&&a.when)||"").slice(0,24)}; });
    };
  }
  /* 新手引导(A521 排队项): 第一次进游戏三句低打扰提示, 走 toast
     队列逐条播, 不弹窗不挡操作; 播过一次本机记住不再播。
     「继续上次」不走这里, 老玩家不被打扰。 */
  function guide(){
    try{ if(localStorage.getItem("xzez-guide")==="1")return;
         localStorage.setItem("xzez-guide","1"); }catch(e){ return; }
    var touch=matchMedia("(pointer:coarse)").matches;
    var steps=touch?[
      ["先走两步","左下摇杆推一点慢慢走，推满就跑起来"],
      ["看看四周","右半屏滑动转视角，左上小地图点开是大地图"],
      ["想干啥自己选","走近同学或大门，点「互动」；右下「动作」里有表白、贴纸条、五子棋"]
    ]:[
      ["先走两步","WASD 移动，Shift 奔跑，空格跳"],
      ["看看四周","点画面锁鼠标转视角，按住右键是望远镜，Esc 释放"],
      ["想干啥自己选","走近同学或大门按 E 互动，M 开地图，左上任务条点开看主线"]
    ];
    steps.forEach(function(s,i){
      setTimeout(function(){
        if(typeof mode!=="undefined"&&mode!=="menu"&&typeof toast==="function")
          toast(s[0],s[1],false,"guide");
      },1600+i*6500);
    });
  }
  if(typeof startGao==="function"){
    var _startGao=startGao;
    startGao=function(){ _startGao(); guide(); };
  }
  var _roam=$("btnRoam");
  if(_roam&&_roam.onclick){
    var _roamClick=_roam.onclick;
    _roam.onclick=function(ev){ _roamClick.call(this,ev); guide(); };
  }
})();
