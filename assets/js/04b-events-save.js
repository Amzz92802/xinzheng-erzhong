/* 重生之我在新郑二中上高三 · 04b-events-save.js
   事件互动/选角色选班/存档码/留言箱/开放世界/建筑精细度
   2026-12-23 继续拆分: index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
/* ============ 事件弹层 / 姿势 / 万物可互动 / 开放世界 ============ */
var leaveUntil=0, pose=null, freeMode=false, flying=false, drone=false, noclip=false, moveMul=1;
var identity="boy", outfitIdx=0, lateCount=0, flyUp=false, flyDown=false;
var __eventQueue=[];
function __eventHeldNow(){
  return eventHeld(document.body.classList.contains("photo"),
    typeof massing!=="undefined"&&massing)}
function clearQueuedEvents(){__eventQueue=[]}
function flushQueuedEvents(){
  if(__eventHeldNow()||!__eventQueue.length)return;
  if(!$("eventOverlay").classList.contains("hidden"))return;
  var ev=__eventQueue.shift();
  if(ev.mode!==mode||mode==="menu"){flushQueuedEvents();return}   /* 上一局的事件不串局 */
  showEvent(ev.title,ev.html,ev.choices,true);
}
/*__eventQueuePureStart*/
/* 事件面板该立刻弹还是排队 (A546): 拍照/白模排队是 A209;
   面板已经开着时旧版直接覆盖——和赵天骄说话的当口主线结算
   弹窗盖掉对话选项, 跑腿交差/赔不是全没了, 玩家只能点
   「继续」。现在开着就排队, 当前面板做完选择后
   flushQueuedEvents 接着播; 同名同模式只排一件防连环弹。 */
function showEventAction(held,overlayOpen,fromQueue){
  if(fromQueue)return "show";
  return (held||overlayOpen)?"queue":"show"}
function eventQueueHas(queue,title,modeName){
  for(var i=0;i<(queue||[]).length;i++)
    if(queue[i].title===title&&queue[i].mode===modeName)return true;
  return false}
/*__eventQueuePureEnd*/
function showEvent(title,html,choices,fromQueue){
  if(showEventAction(__eventHeldNow(),
      !$("eventOverlay").classList.contains("hidden"),fromQueue)==="queue"){
    if(eventQueueHas(__eventQueue,title,mode))return;
    __eventQueue.push({title:title,html:html,choices:choices,mode:mode});
    return;
  }
  paused=true;
  /* A732 对话改恶霸鲁尼式底部字幕条: 不再整屏大面板挡住游戏,
     说话人+一句台词+回话选项贴底, 校园照常看得见; 数值副标题
     (学力+2/心情-2 这类) 一律剥掉, 数值后台算不摆脸上选 */
  $("evTitle").textContent=title; $("evTx").innerHTML=html;
  var box=$("evChoices"); box.innerHTML="";
  /* 选择只结算一次 (A229): 旧版按钮点完不失效, 按住回车连发
     或连点能把同一选择结算两遍——「这几天怎么过」生活费领
     两份、关键日跳过一天, 打工/创业的钱也翻倍; 点完立刻弹
     下一层时双击第二下还会误选新面板的选项 (panelClickTooSoon
     拦刚弹出 300ms 内的指针点击)。面板已被回菜单关掉时,
     藏起来的旧按钮也不许再结算。 */
  var shownAt=performance.now(), chosen=false;
  (choices||[{label:"知道了",fn:function(){}}]).forEach(function(ch){
    var b=document.createElement("button"); b.className="rowbtn";
    if(ch.id)b.id=ch.id;   /* A673 选项带 id 给连点守卫认邻键 */
    var _sub=ch.sub&&!/心情|学力|睡眠|疲劳|饥饿|圈子好感|人缘|熟悉度|掌握度/.test(ch.sub)?ch.sub:"";
    b.innerHTML="<span>"+ch.label+(_sub?"<br><small>"+_sub+"</small>":"")+"</span><span class='st'>→</span>";
    b.onclick=function(e){
      if(chosen||$("eventOverlay").classList.contains("hidden"))return;
      if(panelClickTooSoon(shownAt,performance.now(),e&&e.detail))return;
      chosen=true;
      box.querySelectorAll("button").forEach(function(x){x.disabled=true});
      $("eventOverlay").classList.add("hidden");
      /* 事件叠在暂停/地图等面板上时 (A198), 做完选择不许把底下
         还开着的面板一起放行——旧版无条件 paused=false, 世界在
         面板后照常走、WASD 还能挪人。fn 再开面板会自己置暂停。 */
      syncPausedAfterClose();
      if(ch.fn)ch.fn(); renderStats();
      flushQueuedEvents();   /* 排队的下一件接着播; fn 又开了事件则等它关 (A209) */
    };
    box.appendChild(b);
  });
  $("eventOverlay").classList.remove("hidden");
}
function setPose(type,x,z,ry){
  /* A593 坐下/躺下先收长驻姿势: 旧版举镜/蹲/格挡标志带进
     家具 pose, 坐着还限速免反击, 站起来镜子又突然变焦 */
  if(typeof __clearBodyStance==="function")__clearBodyStance();
  pose=type; player.position.x=x; player.position.z=z;
  if(type!=="lie")player.position.y=0; else player.position.y=.62;
  if(ry!=null)player.rotation.y=ry;
  /* A621 坐下/躺下打断这一跳: 蓄力到一半点座位, 旧版坐稳了
     还窜起来; 下落高度也不留给站起来后的下一跳。 */
  if(typeof clearLandingMotion==="function")clearLandingMotion();
  else{velY=0; airborne=false}
}
function applyPose(){
  if(!pose)return;
  var u=player.userData;
  if(pose==="sit"){sitPose(player)}
  else if(pose==="nap"){sitPose(player); u.hips.rotation.x=.82; u.hips.position.y=.56;
    u.armL.rotation.x=-1.25; u.armR.rotation.x=-1.25; u.head.rotation.x=.4}
  else if(pose==="lie"){
    u.hips.position.y=.12; u.hips.rotation.x=-1.52;
    u.legL.rotation.x=0; u.legR.rotation.x=0; u.armL.rotation.x=.15; u.armR.rotation.x=.15;
    if(u.kneeL){u.kneeL.rotation.x=.1;u.kneeR.rotation.x=.14;u.elbowL.rotation.x=-.25;u.elbowR.rotation.x=-.25}
  }
}
/* 篮球投篮 (2026-12-23 继续做 A40)
   旧版三处假: 球直径 50cm 比篮筐(45cm)还大, 空心入网视觉上不可能;
   室外不管站哪块场都往中间场篮筐飞; 球到筐口就定格消失式结束,
   不弹不滚、篮网不动。现在球径改真 24cm, 投离自己最近的篮筐,
   五种结果——空心/磕筐进/砸筐弹飞/打板偏出/三不沾, 进球篮网
   绕筐甩起来, 没进的球落地弹跳滚动到停, 筐声/板声/弹地声分开。
   纯逻辑 nearestHoop / ballOutcome 可单测。 */
/*__ballPureStart*/
function nearestHoop(x,z,hoops){
  var best=null,bd=1e9;
  (hoops||[]).forEach(function(h){
    var d=(h.x-x)*(h.x-x)+(h.z-z)*(h.z-z);
    if(d<bd){bd=d;best=h}
  });
  return best;
}
function ballOutcome(r){
  return r<.34?"swish":r<.58?"rimIn":r<.82?"rimOut":r<.94?"boardOut":"airball";
}
/* 投进的心情递减 (A559): 旧版每投进一个心情 +6、58% 命中、
   两秒一投, 站篮球场连点一分钟心情点满, A212「站着连点刷
   心情」在投篮这儿漏了网 (当时按真出力豁免, 可投篮只是一
   下点击加随机数)。现在跟小互动同一把锁: 今天第一次投进
   +6, 之后投进 +1 意思一下, 连进计数和成就照常。 */
function shootMoodGain(firstToday){return firstToday?6:1}
/* 球物理段撞围网/墙/人 (A244): 以前 phys 段只有重力弹跳滚动,
   砸筐弹飞的球能穿过篮球场绿色围网滚到场外、穿过体育馆墙、
   从站着的人腿上穿过去。现在室外认围网四边 (北/南/东门洞
   照常能滚出去, 围网高 3.1 米以上飞过去不拦), 室内认房间
   四墙, 人按 .36 米圆推出并反弹。p/v 是普通对象, 可单测。 */
function ballFenceBounce(p,v){
  if(p.y>=3.1)return false;
  var hit=false;
  if(p.x<=-129.88&&p.x>-130.6&&v.vx<0){p.x=-129.88;v.vx=-v.vx*.55;hit=true}
  else if(p.x>=-36.12&&p.x<-35.4&&v.vx>0&&!(p.z>16&&p.z<26)){
    p.x=-36.12;v.vx=-v.vx*.55;hit=true}
  if(p.z<=3.32&&p.z>2.6&&v.vz<0&&!(p.x>-90&&p.x<-76)){
    p.z=3.32;v.vz=-v.vz*.55;hit=true}
  else if(p.z>=38.68&&p.z<39.4&&v.vz>0&&!(p.x>-90&&p.x<-76)){
    p.z=38.68;v.vz=-v.vz*.55;hit=true}
  return hit;
}
function ballWallBounce(p,v,b){
  if(!b)return false;
  var hit=false;
  if(p.x<b.x1&&v.vx<0){p.x=b.x1;v.vx=-v.vx*.55;hit=true}
  else if(p.x>b.x2&&v.vx>0){p.x=b.x2;v.vx=-v.vx*.55;hit=true}
  if(p.z<b.z1&&v.vz<0){p.z=b.z1;v.vz=-v.vz*.55;hit=true}
  else if(p.z>b.z2&&v.vz>0){p.z=b.z2;v.vz=-v.vz*.55;hit=true}
  return hit;
}
/* 球认上半身 (A261): 以前只认 1.05 米以下的腿, 从筐上
   掉下来、砸筐弹飞的球在胸口/头顶高度直接穿人, 落到腿
   边才弹开。现在整个人都挡: 头顶 1.92 米以下进 .36 米圆
   就推出反弹, 砸头/肩 (y>1.05 且在下落) 竖直速度反弹衰
   减像真砸到人身上弹起一点。坐着/趴着/躺着的玩家头低,
   调用方带 headY; 3v3 防守压低重心 crouch 折头高。 */
function ballPersonBounce(p,v,people){
  if(!people)return false;
  var hit=false;
  for(var i=0;i<people.length;i++){
    var q=people[i]; if(!q)continue;
    /* 头高跟脚走 (A270): 以前写死 1.92 且 p.y>=1.92 整段
       放行——站乒乓台/花坛上 (脚 .8) 球在胸口高度照穿,
       跳起来抢板的人 (jumpY .42) 头顶以上也穿; 球滚到台子
       底下还隔空撞台上人的腿。feetY 缺省取 q.y (同学位置
       对象), 整队身体圈/3v3 球员没 y 就是地面, jumpY 是
       抢板起跳高度 (A261 记的尾巴) */
    var feetY=q.feetY!=null?q.feetY:(typeof q.y==="number"?q.y:0);
    var headY=q.headY!=null?q.headY:
      feetY+1.92-(q.crouch?q.crouch*.55:0)+(q.jumpY||0);
    if(p.y>=headY||p.y<feetY)continue;
    var dx=p.x-q.x,dz=p.z-q.z,d2=dx*dx+dz*dz;
    if(d2>=.36*.36)continue;
    var d=Math.sqrt(d2),nx,nz;
    if(d>.001){nx=dx/d;nz=dz/d}
    else{var sp=Math.hypot(v.vx,v.vz)||1;nx=-v.vx/sp;nz=-v.vz/sp}
    p.x=q.x+nx*.36; p.z=q.z+nz*.36;
    var vn=v.vx*nx+v.vz*nz;
    if(vn<0){v.vx-=1.55*vn*nx;v.vz-=1.55*vn*nz}
    if(p.y>feetY+1.05&&v.vy<0)v.vy=-v.vy*.32+.35;   /* 砸头肩弹起 */
    hit=true;
  }
  return hit;
}
/* 穿网球砸篮下的人 (A262): 进球后球从筐口直直掉下来是
   脚本段, 以前整段不认人, 站篮下球从头顶穿到脚边。现在
   球心进身体 .36 米就弹开转物理段: 沿人到球的法向推出
   去, 正中头顶没法向就沿投篮方向滑下。返回 [vx,vz] 或
   null。玩家球与 3v3 进球共用。 */
function dropDeflect(bx,by,bz,people,fx,fz){
  if(!people)return null;
  for(var i=0;i<people.length;i++){
    var q=people[i]; if(!q)continue;
    /* 头高同 ballPersonBounce 一把尺 (A270): 篮下跳起抢板
       的人头到 2.34, 球落到他头顶就该弹开, 不等落到 1.92 */
    var feetY=q.feetY!=null?q.feetY:(typeof q.y==="number"?q.y:0);
    var headY=q.headY!=null?q.headY:
      feetY+1.92-(q.crouch?q.crouch*.55:0)+(q.jumpY||0);
    if(by>=headY||by<feetY)continue;
    var dx=bx-q.x,dz=bz-q.z,d2=dx*dx+dz*dz;
    if(d2>=.36*.36)continue;
    var d=Math.sqrt(d2),nx,nz;
    if(d>.05){nx=dx/d;nz=dz/d}
    else{nx=fx||0;nz=fz||1}
    return [nx*1.35+(fx||0)*.3,nz*1.35+(fz||0)*.3];
  }
  return null;
}
/* 球认台面 (A271): 以前物理段地板写死 .12——砸筐弹飞的球
   滚进绿篱/花坛/乒乓台/主席台整段穿过去, 落到台面上也
   沉进台子里弹。现在查落点高度表 (A269 surfaceTopY):
   球底在台面以上就落在台面上弹/滚, 滚向高台 (.45 以上
   绿篱花坛台面) 侧面推出反弹, 矮路缘/台阶 (.45 以下)
   滚上去不挡。车同理: 落车顶/车头盖在上面弹, 滚撞车身
   侧面弹开, 车开过来撞上静止的球也把球推开; 电动车和
   骑手整段挡 (A276)。cols 是碰撞体候选, cars 是
   __traffic。返回 {floorY,hit} 写进 out 复用。
   楼体/树干等无 h 实体 (A274, A271 记的尾巴): 以前不在
   表里, 球滚出围网门洞能整段穿楼穿树。现在同高台侧面
   一把尺推出反弹 (碰撞体同玩家胶囊那份, 楼体外扩 .4 米
   照旧); 球心高过 3.6 米不查, 免得飞过车棚/雪人这类
   低物时撞上看不见的盒子 (物理段球高到不了 3.6 米,
   这条只管纯函数语义)。 */
function ballSurfaceStep(p,v,cols,cars,out){
  out=out||{}; out.floorY=.12; out.hit=false;
  var r=.12, bottom=p.y-r;
  if(p.x>136.4&&p.x<144.6&&Math.abs(p.z-8)<40)  /* 门前台地同 surfaceTopY */
    out.floorY=(p.x<142.5?.36:Math.max(0,.36-(p.x-142.5)*.2))+r;
  if(cols)for(var i=0;i<cols.length;i++){
    var c=cols[i];
    if(c.h==null){                    /* 楼体/树干/车棚等实体 (A274) */
      if(p.y<3.6&&p.x>c.x1-r&&p.x<c.x2+r&&p.z>c.z1-r&&p.z<c.z2+r){
        var dl2=p.x-(c.x1-r),dr2=(c.x2+r)-p.x,
            dn2=p.z-(c.z1-r),ds2=(c.z2+r)-p.z;
        var m2=Math.min(dl2,dr2,dn2,ds2);
        if(m2===dl2){p.x=c.x1-r;if(v.vx>0)v.vx=-v.vx*.55}
        else if(m2===dr2){p.x=c.x2+r;if(v.vx<0)v.vx=-v.vx*.55}
        else if(m2===dn2){p.z=c.z1-r;if(v.vz>0)v.vz=-v.vz*.55}
        else{p.z=c.z2+r;if(v.vz<0)v.vz=-v.vz*.55}
        out.hit=true;
      }
      continue;
    }
    var inside=p.x>c.x1&&p.x<c.x2&&p.z>c.z1&&p.z<c.z2;
    /* 落台面: 球底在台面以上, 或正下落一帧跨过台面判定带
       (球速 7m/s 一帧沉 .12, 只认 bottom>=h 会把砸在绿篱
       顶上的球当侧面推出去); 矮台阶路缘滚上去同理 */
    if(c.yb==null&&inside&&(bottom>=c.h-.02||c.h<.45||
       (v.vy<-1&&bottom>c.h-.4))){   /* 悬空件顶不接球落点 (A283) */
      if(c.h+r>out.floorY)out.floorY=c.h+r;
      continue;
    }
    if(c.h<.45)continue;
    /* 球底已高过顶面就照常飞过去 (A295): 以前侧面推出只看
       水平 footprint, 球从绿篱/花坛/隔离栏/围网上空飞过、
       球心离边缘不到一球半径时被看不见的墙侧推反弹。 */
    if(bottom>=c.h)continue;
    /* 悬空件 (A283): 球整颗在下沿以下照常从底下滚过, 球顶
       够到牌面/横梁/篮板才侧面反弹; 球已在顶上也不侧推。 */
    if(c.yb!=null&&p.y+r<=c.yb)continue;
    /* 高台侧面: 球心进扩一球半径的盒子就沿最浅轴推出反弹 */
    if(p.x>c.x1-r&&p.x<c.x2+r&&p.z>c.z1-r&&p.z<c.z2+r){
      var dl=p.x-(c.x1-r),dr=(c.x2+r)-p.x,dn=p.z-(c.z1-r),ds=(c.z2+r)-p.z;
      var m=Math.min(dl,dr,dn,ds);
      if(m===dl){p.x=c.x1-r;if(v.vx>0)v.vx=-v.vx*.55}
      else if(m===dr){p.x=c.x2+r;if(v.vx<0)v.vx=-v.vx*.55}
      else if(m===dn){p.z=c.z1-r;if(v.vz>0)v.vz=-v.vz*.55}
      else{p.z=c.z2+r;if(v.vz<0)v.vz=-v.vz*.55}
      out.hit=true;
    }
  }
  if(cars)for(var j=0;j<cars.length;j++){
    var car=cars[j];
    if(!car.active)continue;
    var cx=car.lane.x+(car.sway||0),dx=p.x-cx,dz=p.z-car.z,f=car.lane.d;
    if(car.kind==="ebike"){
      /* 电动车+骑手实体 (A276): 以前只认汽车, 球滚出校门到
         非机动车道能从电动车和骑手身上整段穿过去。车身宽
         .42、骑手躯干 .44、头顶约 1.82 米, 按 .30 米半宽
         (同 trafficPushPeople) 整段挡; 砸到骑手上半身竖直
         反弹同砸人 (A261), 车开过来把静止的球往前推。 */
      if(p.y<1.82&&Math.abs(dx)<.30+r&&Math.abs(dz)<car.len/2+r){
        var eex=.30+r-Math.abs(dx),eez=car.len/2+r-Math.abs(dz);
        if(eex<eez){p.x=cx+(dx>=0?.30+r:-.30-r);
          if((dx>=0&&v.vx<0)||(dx<0&&v.vx>0))v.vx=-v.vx*.55}
        else{p.z=car.z+(dz>=0?car.len/2+r:-car.len/2-r);
          if((dz>=0&&v.vz<0)||(dz<0&&v.vz>0))v.vz=-v.vz*.55;
          if(dz*f>0)v.vz=f*Math.max(Math.abs(v.vz),(car.cur||0)*.55)}
        if(p.y>1.05&&v.vy<0)v.vy=-v.vy*.32+.35;
        out.hit=true;
      }
      continue;
    }
    if(car.kind!=="car")continue;
    var roof=car.van?1.67:1.40, bodyTop=.89*car.hgt, top=0;
    if(Math.abs(dx)<.83&&Math.abs(dz+f*(car.van?.9:.25))<1.15*car.len/4.5)
      top=roof;
    else if(Math.abs(dx)<.91&&Math.abs(dz)<car.len/2)top=bodyTop;
    if(top&&(bottom>=top-.02||(v.vy<-1&&bottom>top-.4))){
      /* 落车顶/车头盖 (下落跨判定带同台面一把尺) */
      if(top+r>out.floorY)out.floorY=top+r;
      continue;
    }
    if(bottom<bodyTop-.02&&Math.abs(dx)<.91+r&&
       Math.abs(dz)<car.len/2+r){           /* 滚撞车身侧面 */
      var ex=.91+r-Math.abs(dx),ez=car.len/2+r-Math.abs(dz);
      if(ex<ez){p.x=cx+(dx>=0?.91+r:-.91-r);
        if((dx>=0&&v.vx<0)||(dx<0&&v.vx>0))v.vx=-v.vx*.55}
      else{p.z=car.z+(dz>=0?car.len/2+r:-car.len/2-r);
        if((dz>=0&&v.vz<0)||(dz<0&&v.vz>0))v.vz=-v.vz*.55}
      out.hit=true;
    }
  }
  return out;
}
function ballGroundSurf(indoor,floorY,wetKind,snowy,sheltered){
  /* 球砸地面的音色认地面 (A311/A333): 室内/台面照旧 court,
     室外地面雪盖时是闷的砸雪声, 棚下干地面不算雪, 其余认湿不湿 */
  if(indoor||floorY>.13)return "court";
  if(snowy&&!sheltered)return "snow";
  return wetKind||"court";
}
/*__ballPureEnd*/
var ballMesh, ballAnim=null, ballStreak=0;
(function(){
  ballMesh=new THREE.Mesh(new THREE.SphereGeometry(.12,18,14),
    __stdMat({map:canvasTex(256,128,function(c,W,H){
      c.fillStyle="#c96a2e";c.fillRect(0,0,W,H);
      c.strokeStyle="#3a2416";c.lineWidth=4;
      c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();
      for(var i=0;i<4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,H);c.stroke()}
      c.beginPath();c.ellipse(64,H/2,30,60,0,0,7);c.stroke();
      c.beginPath();c.ellipse(192,H/2,30,60,0,0,7);c.stroke();
    }),roughness:.65}));
  ballMesh.castShadow=true; ballMesh.position.set(-83,.12,21); scene.add(ballMesh);
})();
function ballClang(){   /* 砸筐的金属声, 不用旋律音糊弄 */
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{
    [1420,2130,2870].forEach(function(f,i){
      var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;
      o.type="triangle"; o.frequency.value=f;
      g.gain.setValueAtTime(.045/(i+1),t);
      g.gain.exponentialRampToValueAtTime(.0001,t+.38);
      o.connect(g).connect(audioOut()); o.start(t); o.stop(t+.4);
    });
  }catch(e){}
}
/* 球不跨场景结算 (A244, A215 只修了回菜单): 体育馆里投的球
   暂停菜单「离开室内」出楼后还悬在室内坐标飞完结算, 室外
   再投被静默吞掉好几秒; 室外投的球传送/进楼同理。换场景
   就取消这一投、球回室外球场原位, 不结算不见的账。 */
function cancelBall(){
  if(!ballAnim)return;
  ballAnim=null;
  if(ballMesh){ballMesh.position.set(-83,.12,21);ballMesh.visible=true}
}
function shootBall(x,z,tx,ty,tz,cb,opt){
  if(ballAnim){   /* 以前静默 return, 连点互动像没反应 (A244) */
    if(typeof toast==="function")toast("球还在飞","等它落地再投。");
    return false;
  }
  var outcome=ballOutcome(Math.random());
  var score=outcome==="swish"||outcome==="rimIn";
  var dx=tx-x,dz=tz-z,dist=Math.max(1,Math.hypot(dx,dz));
  dx/=dist; dz/=dist;
  var px=-dz,pz=dx, side=(Math.random()<.5?-1:1);
  var aimX=tx,aimY=ty,aimZ=tz;
  if(outcome==="rimOut"){aimX+=px*side*.20; aimZ+=pz*side*.20}          /* 磕筐边 */
  else if(outcome==="boardOut"){aimX+=dx*.34; aimZ+=dz*.34; aimY=3.38}  /* 打板 */
  else if(outcome==="airball"){aimX-=dx*.55+px*side*.3; aimZ-=dz*.55+pz*side*.3; aimY=2.82}
  ballAnim={phase:"fly",t:0,T:Math.max(.8,Math.min(1.35,.72+dist*.045)),
    x:x,z:z,y0:1.72,aimX:aimX,aimY:aimY,aimZ:aimZ,rimX:tx,rimZ:tz,
    apex:Math.max(3.65,ty+dist*.17),outcome:outcome,score:score,
    dx:dx,dz:dz,px:px,pz:pz,side:side,net:(opt&&opt.net)||null,
    vx:0,vy:0,vz:0,physT:0,cb:cb||null,
    indoor:typeof indoor!=="undefined"&&!!indoor,
    bounds:(typeof indoor!=="undefined"&&indoor&&indoor.w&&indoor.d)?
      {x1:IN.x-indoor.w/2+.12,x2:IN.x+indoor.w/2-.12,
       z1:IN.z-indoor.d/2+.12,z2:IN.z+indoor.d/2-.12}:null};
  ballMesh.visible=true;
  ballMesh.position.set(x,1.72,z);
  return true;
}
function shootOutdoor(){
  if(!groundActOk(player.position.y)){   /* 天上不投篮 (A233): 球旧版从 1.72 米凭空出手 */
    toast("先落地再投篮","人在天上，球没处出手。落回球场边再投。");return}
  /* 室外五块球场十个篮筐 (01b 登记), 投离自己最近的那个 */
  var hoop=nearestHoop(player.position.x,player.position.z,window.__hoops);
  var tx=hoop?hoop.x:-83, tz=hoop?hoop.z:(player.position.z<21?7.58:34.42);
  shootBall(player.position.x,player.position.z,tx,3.05,tz,function(score){
    /* 投篮计数统一在 ballResult (A559): 旧版只在室外回调里
       记, 体育馆里投的球不算「球场常客」也不进生活页统计 */
    if(recordLifeActivity("court"))
      delayedToast("自由活动完成","篮球场活动记上了，生活点 +1。",1400);   /* 同 A189/A196: 回菜单攒着补播 */
    renderStats();
  },{net:hoop?hoop.net:null});
}
/* 投篮结果认现场 (A612): 出手入口 A602 早拦了, 可球飞
   这一秒里现场能起事——转身跟人动手、被老师盯上、开
   计时跑, 球到筐口照样结心情/记生活活动/弹提示插进
   现场。现在结果先攒着, 700ms 一轮等现场处理完补结
   (同成就 A610); 回菜单不空转, 进场 flush 补结; 认准
   这一世的 life, 读档/新一局换了账本旧结果不串局。
   球的物理段照常滚, 只是账晚一点结。 */
var __ballPending=[],__ballFlushRetry=null;
function __ballSceneBusy(){
  return typeof __autoSettleGateNow==="function"&&
    !!__autoSettleGateNow("ball")}
function __ballScheduleFlush(){
  if(__ballFlushRetry)return;
  __ballFlushRetry=setTimeout(function(){
    __ballFlushRetry=null; flushBallPending();
  },700);
}
function flushBallPending(){
  if(typeof mode!=="undefined"&&mode==="menu")return;
  if(!__ballPending.length)return;
  /* A633 投篮补结认看得见: 现场刚处理完开地图/拍照/
     切后台, 旧版重试在面板后/后台照样结心情响铃,
     后台铃还唤醒音频图。现在被盖着同现场一档先等,
     关面板/退拍照/回前台再结 (同成就 A632 一把尺)。 */
  if(typeof __autoSettleWaitNow==="function"&&
     __autoSettleWaitNow("ball")==="wait"){
    __ballScheduleFlush();return}
  var list=__ballPending; __ballPending=[];
  list.forEach(function(p){
    if(typeof life!=="undefined"&&life&&p.lifeRef&&
       life!==p.lifeRef)return;   /* 换了一世, 旧球不结新账 */
    ballResultNow(p);
  });
}
function ballResult(a){
  ensureLife();
  var snap={score:a.score,outcome:a.outcome,cb:a.cb||null,
    lifeRef:life};
  a.cb=null;
  if(typeof __autoSettleWaitNow==="function"&&
     __autoSettleWaitNow("ball")!=="show"){
     /* A633 菜单/现场/被盖着先攒着, 同 flush 一把尺 */
    __ballPending.push(snap);
    if(typeof mode==="undefined"||mode!=="menu")
      __ballScheduleFlush();
    return;
  }
  ballResultNow(snap);
}
function ballResultNow(a){
  ensureLife(); life.shots++;   /* 室内外都算投篮 (A559) */
  if(typeof checkAch==="function")checkAch();
  if(a.score){
    ballStreak++;
    var _first=typeof smallGain!=="function"||smallGain("shootmake");
    var _gain=shootMoodGain(_first);
    stats.mood=Math.min(100,stats.mood+_gain); renderStats();
    chime([784,1046]);
    toast(ballStreak>=3?"连进 "+ballStreak+" 个！":a.outcome==="swish"?"空心入网！":"磕筐进了！",
      (a.outcome==="swish"?"球穿网而过，篮网甩得老高。心情 +"
        :"球在筐沿上转了半圈，还是掉进去了。心情 +")+_gain+
      (_first?"":(typeof mode!=="undefined"&&mode==="gao"?
        "（今天投进过，意思一下，明天再涨）":"（刚投进过，意思一下）")));
  }else{
    ballStreak=0;
    toast(a.outcome==="rimOut"?"砸筐弹飞":a.outcome==="boardOut"?"打板偏出":"三不沾",
      a.outcome==="rimOut"?"哐当一声，球弹到一边去了。捡回来再来一个？"
        :a.outcome==="boardOut"?"打板太正，球直直弹回来。"
        :"短了，球从筐前直直掉下去。场边有人小声笑。");
  }
  var cb=a.cb; a.cb=null;
  if(cb)cb(a.score);
}
/* 球边的人名单 (A259/A262 共用): 玩家 (坐/趴/躺头高
   不同) + 同学 + 整队身体圈, 只收球 2 米内的。物理段与
   穿网段同一份, 不再各拼各的。 */
var __ballPlayerTmp={x:0,z:0,headY:1.92,feetY:0};
function __ballPeopleNear(p,indoorBall){
  var list=[];
  if(typeof player!=="undefined"&&player.position.y<=1.1){
    __ballPlayerTmp.x=player.position.x;
    __ballPlayerTmp.z=player.position.z;
    /* 头高跟脚走 (A270): 站台子上/跳起来头跟着抬; 躺姿
       player.y=.62 是躺椅高、头高 .45 已是绝对值不叠加 */
    __ballPlayerTmp.feetY=pose?0:player.position.y;
    __ballPlayerTmp.headY=pose==="lie"?.45:
      (pose==="nap"?1.05:pose==="sit"?1.25:1.92)+
      (pose?0:player.position.y);
    list.push(__ballPlayerTmp);
  }
  if(!indoorBall&&typeof __crowdPeople==="function"){
    var bp=__crowdPeople();
    for(var i=0;i<bp.length;i++)
      if(bp[i].visible&&bp[i].position.y<=1.1&&
         Math.abs(bp[i].position.x-p.x)<2&&
         Math.abs(bp[i].position.z-p.z)<2)list.push(bp[i].position);
  }
  if(!indoorBall&&typeof __crowdPick!=="undefined"){
    [__crowdPick,__crowdRun].forEach(function(crowd){
      for(var j=0;j<crowd.length;j++){
        var c=crowd[j];
        if(Math.abs(c.x-p.x)<2&&Math.abs(c.z-p.z)<2)list.push(c);
      }
    });
  }
  return list;
}
var __ballNets=null,__ballNetsKey="";
var __ballSurfTmp={floorY:.12,hit:false};   /* A271 台面查询复用 */
function updateBall(dt){
  /* 篮网甩动衰减 (没球在飞也要收尾); 名单缓存, 篮筐数变了才重建,
     不再每帧拼新数组 (A155) */
  var _hk=(window.__hoops?window.__hoops.length:0)+"|"+(window.__gymNetEast?1:0);
  if(_hk!==__ballNetsKey){__ballNetsKey=_hk;__ballNets=[];
    (window.__hoops||[]).forEach(function(h){__ballNets.push(h.net)});
    if(window.__gymNetEast)__ballNets.push(window.__gymNetEast);}
  var nets=__ballNets;
  nets.forEach(function(net){
    if(!net||net.userData.swayT==null||net.userData.swayT>2.2)return;
    net.userData.swayT+=dt;
    var t=net.userData.swayT, amp=.30*Math.exp(-t*2.4)*Math.sin(t*11);
    net.rotation.x=amp*(net.userData.swayDz||0);
    net.rotation.z=-amp*(net.userData.swayDx||0);
    net.scale.y=1+.16*Math.exp(-t*3)*Math.abs(Math.sin(t*9));
    if(t>2.2){net.rotation.x=0;net.rotation.z=0;net.scale.y=1}
  });
  if(!ballAnim)return;
  var a=ballAnim;
  if(a.phase==="fly"){
    a.t+=dt;
    var u=Math.min(1,a.t/a.T), v=1-u;
    ballMesh.position.set(
      a.x+(a.aimX-a.x)*u,
      v*v*a.y0+2*v*u*a.apex+u*u*a.aimY,
      a.z+(a.aimZ-a.z)*u);
    ballMesh.rotation.x+=dt*7*a.dz; ballMesh.rotation.z-=dt*7*a.dx;
    if(u<1)return;
    /* 到筐口/板面: 分结果转入穿网或物理弹跳 */
    if(a.score){
      a.phase="drop"; a.t=0;
      if(a.outcome==="rimIn")ballClang();
      if(a.net){a.net.userData.swayT=0;
        a.net.userData.swayDx=a.dx; a.net.userData.swayDz=a.dz}
    }else{
      a.phase="phys"; a.physT=0;
      if(a.outcome==="rimOut"){
        ballClang();
        a.vx=(a.px*a.side*1.6+a.dx*.7); a.vz=(a.pz*a.side*1.6+a.dz*.7); a.vy=2.3;
      }else if(a.outcome==="boardOut"){
        if(typeof stepSound==="function")stepSound("court",.8,0);
        a.vx=-a.dx*2.1+a.px*a.side*.5; a.vz=-a.dz*2.1+a.pz*a.side*.5; a.vy=.7;
      }else{ a.vx=a.dx*1.1; a.vz=a.dz*1.1; a.vy=-.4 }
    }
    ballResult(a);
    return;
  }
  if(a.phase==="drop"){   /* 穿网: 被网兜住减速, 出网再落地弹 */
    a.t+=dt;
    var du=Math.min(1,a.t/.42);
    ballMesh.position.set(a.rimX+a.dx*.07*du,
      3.05-(3.05-.42)*du*du,
      a.rimZ+a.dz*.07*du);
    /* 砸到篮下站着的人就弹开 (A262): 以前整段穿人, 球
       从头顶掉到脚边。进球账已经记了, 球转物理段滚开。 */
    if(ballMesh.position.y<2.45){           /* 跳起抢板头到 2.34 (A270) */
      var _dd=dropDeflect(ballMesh.position.x,ballMesh.position.y,
        ballMesh.position.z,
        __ballPeopleNear(ballMesh.position,a.indoor),a.dx,a.dz);
      if(_dd){a.phase="phys"; a.physT=0;
        a.vx=_dd[0]; a.vz=_dd[1]; a.vy=-.5;
        if(typeof stepSound==="function")stepSound("court",.35,0);
        return}
    }
    if(du>=1){a.phase="phys"; a.physT=0;
      a.vx=a.dx*.75; a.vz=a.dz*.75; a.vy=-1.9}
    return;
  }
  /* 物理段: 重力+弹跳(恢复 .62)+滚动摩擦, 停稳或超时收尾, 球留在原地 */
  a.physT+=dt;
  a.vy-=13.5*dt;
  var p=ballMesh.position;
  p.x+=a.vx*dt; p.y+=a.vy*dt; p.z+=a.vz*dt;
  /* 台面地板 (A271/A274): 室外查落点高度表, 落绿篱/花坛/
     台面/车顶在上面弹滚, 滚撞高台/楼体/树干侧面反弹;
     室内还是地面 */
  var _floorY=.12,_surfHit=false;
  if(!a.indoor&&typeof ballSurfaceStep==="function"){
    var _bs=ballSurfaceStep(p,a,
      (typeof colliderCandidates==="function")?
        /* 候选查询按球半径外扩 (A275): 空间网格 16 米一格,
           墙体止于格界内侧、球心刚过格界时点查询漏掉这面
           墙, 贴墙的球在格界边穿墙。外扩 .16 米盖住半径 */
        colliderCandidates(p.x-.16,p.z-.16,p.x+.16,p.z+.16):null,
      (typeof __traffic!=="undefined")?__traffic:null,__ballSurfTmp);
    _floorY=_bs.floorY; _surfHit=_bs.hit;
  }
  if(p.y<=_floorY){
    p.y=_floorY;
    /* 球砸地面认湿不湿 (A311): 以前下雨时体育馆里球也带
       水花声、雨停球砸水洼反而不溅。室外地面层查
       groundWetAt, 洼里溅水声+一圈涟漪, 台面上照旧 court。
       雪盖时认雪面 (A333): 砸下去是闷声, 还砸出一个雪坑 (A331)。 */
    var _snowy=typeof snow!=="undefined"&&snow;
    var _sheltered=_snowy&&!a.indoor&&typeof shelters!=="undefined"&&
      typeof groundUnderShelter==="function"&&
      groundUnderShelter(0,shelterTopAt(p.x,p.z,shelters));
    var _bSurf=ballGroundSurf(a.indoor,_floorY,
      (!a.indoor&&_floorY<=.13&&typeof groundWetAt==="function")?
        groundWetAt(p.x,p.z,0):null,_snowy,_sheltered);
    if(Math.abs(a.vy)>1.15){
      if(typeof stepSound==="function")
        stepSound(_bSurf,Math.min(1,Math.abs(a.vy)/6.5),0);
      if(_bSurf==="puddle"&&typeof spawnRipple==="function")
        spawnRipple(p.x,.1,p.z,.42,1.2);
      if(_bSurf==="snow"&&typeof snowPrints!=="undefined"&&
         typeof snowTrackGeom==="function"){
        var _dg=snowTrackGeom("dent");
        snowPrints.add(p.x,p.z,Math.atan2(a.vx,a.vz),0,_dg.s,0,_dg.stretch,_dg.lat);
      }
      /* 球面带水 (A339): 砸进洼/雪地球面全湿, 再砸到干地面
         落一个湿印; 以前球滚过水洼进棚下干地面一道痕不留,
         鞋底猫爪都带水唯独球自带烘干 */
      if(typeof ballWetStep==="function"&&typeof wetPrints!=="undefined"){
        var _bw=ballWetStep(a._ballWet||0,_bSurf); a._ballWet=_bw[0];
        if(_bw[1]>0&&_floorY<=.13)
          wetPrints.add(p.x,p.z,Math.atan2(a.vx,a.vz),0,1.7,0,_bw[1],.85);
      }
      a.vy=-a.vy*.62; a.vx*=.78; a.vz*=.78;
    }else{
      a.vy=0;
      var fr=Math.exp(-dt*1.7); a.vx*=fr; a.vz*=fr;
      /* 滚过水洼拖一串小圈 (A311), 按滚距攒 .6 米一圈 */
      var _rsp=Math.hypot(a.vx,a.vz);
      if(_bSurf==="puddle"&&_rsp>1){
        a._pudAcc=(a._pudAcc||0)+_rsp*dt;
        if(a._pudAcc>=.6){a._pudAcc=0;
          if(typeof spawnRipple==="function")
            spawnRipple(p.x,.1,p.z,.26,1.05)}
      }
      /* 球滚过雪地留一道沟 (A331): 以前脚印爪印都有, 球滚
         一圈雪面干干净净。按滚距攒段落进脚印池, 慢滚不刷段,
         棚下干地面 _bSurf 不是 snow 自然不留。 */
      if(_bSurf==="snow"&&_rsp>.8&&typeof snowPrints!=="undefined"&&
         typeof snowSegStep==="function"&&typeof snowTrackGeom==="function"){
        var _bg=snowTrackGeom("ball"),
            _bst=snowSegStep(a._snowAcc||0,_rsp*dt,_bg.seg);
        a._snowAcc=_bst[0];
        for(var _bk=0;_bk<_bst[1];_bk++)
          snowPrints.add(p.x,p.z,Math.atan2(a.vx,a.vz),0,_bg.s,0,_bg.stretch,_bg.lat);
      }else a._snowAcc=0;
      /* 球滚过洼/湿面/雪地蓄水, 滚进棚下干地面拖一道水痕
         一段比一段淡 (A339), 按滚距 .5 米一段同雪沟一把尺 */
      if(typeof ballWetStep==="function"&&typeof wetPrints!=="undefined"&&
         typeof snowSegStep==="function"&&_floorY<=.13&&_rsp>.8){
        var _bst2=snowSegStep(a._wetAcc||0,_rsp*dt,.5);
        a._wetAcc=_bst2[0];
        for(var _wk2=0;_wk2<_bst2[1];_wk2++){
          var _bw2=ballWetStep(a._ballWet||0,_bSurf); a._ballWet=_bw2[0];
          if(_bw2[1]>0)
            wetPrints.add(p.x,p.z,Math.atan2(a.vx,a.vz),0,1.47,0,_bw2[1],1.15);
        }
      }else a._wetAcc=0;
    }
  }
  /* 撞围网/墙/人反弹 (A244/A259/A261): 室外围网+玩家/
     同学/整队身体圈, 室内四墙+玩家; 人整个人都挡,
     不只腿 (A261)。名单与穿网段共用 __ballPeopleNear。
     校园围栏/伸缩门同挡 (A277), 开门通道照常滚出去。 */
  var _bHit=a.indoor?ballWallBounce(p,a,a.bounds):
    (ballFenceBounce(p,a)||ballPerimeterBounce(p,a,FENCES)||
     ballGateBounce(p,a,gateOpen));
  _bHit=ballPersonBounce(p,a,__ballPeopleNear(p,a.indoor))||_bHit||_surfHit;
  if(_bHit&&Math.hypot(a.vx,a.vz)>.8&&typeof stepSound==="function")
    stepSound("court",.35,0);
  ballMesh.rotation.x+=a.vz*dt/.12*.55;
  ballMesh.rotation.z-=a.vx*dt/.12*.55;
  if(a.physT>3.2||(p.y<=_floorY+.001&&Math.hypot(a.vx,a.vz)<.22))ballAnim=null;
}
/* 操场计时跑 */
var race=null, raceRing;
(function(){
  raceRing=new THREE.Mesh(new THREE.TorusGeometry(2.4,.12,8,32),
    new THREE.MeshBasicMaterial({color:0xf2c94c,transparent:true,opacity:.95}));
  raceRing.rotation.x=Math.PI/2; raceRing.position.y=.3; raceRing.visible=false; scene.add(raceRing);
})();
var RACE_PTS=[[-83,-152],[-122,-80],[-83,-8],[-44,-80]];
/*__racePureStart*/
/* 计时跑放弃判定 (A185): 金圈相邻约 81 米, 正经跑离下一圈最远
   不过百米出头; 离当前金圈超过 140 米多半是传送走了/进楼了/
   不想跑了, 这圈取消, 不让计时 HUD 一直挂在屏幕上。
   A559 补首圈: 大课间在立德楼选「计时跑一圈」, 人离第一个
   金圈 145 米, 旧版表刚开下一帧就判放弃取消, 选项等于摆设。
   还没穿过第一个金圈不判放弃 (表照走, HUD 明说先跑过去),
   穿过之后再按 140 米算跑开。 */
function raceAbandoned(dist,started){return !!started&&dist>140}
/*__racePureEnd*/
/* 计时跑不跨场景 (A245, A185 只靠距离放弃): 地图传送到下一
   金圈附近旧版表照走、能传送刷圈; 进楼靠室内坐标离金圈
   几百米误触发取消提示。现在传送/进楼/上楼顶直接取消,
   跑远放弃的提示只留给真跑开的人。 */
function cancelRace(){
  if(!race)return;
  race=null; raceRing.visible=false; $("raceHud").classList.add("hidden");
}
function startRace(){
  if(race){toast("计时跑进行中","先跑完这一圈，或者跑远一点取消。");return}
  if(typeof __ride!=="undefined"&&__ride.bike){
    toast("先下车再计时跑","骑车绕圈不算跑。车停好，脚落地再开表。");return}
  if((typeof indoor!=="undefined"&&indoor)||
     (typeof onRoof!=="undefined"&&onRoof)||
     (typeof flying!=="undefined"&&flying)||
     !groundActOk(player.position.y)){
    toast("先落地再计时跑","人在天上或楼里，表没法算。落回红跑道再开始。");return}
  race={t:0,i:0}; raceRing.visible=true;
  raceRing.position.set(RACE_PTS[0][0],.3,RACE_PTS[0][1]);
  $("raceHud").classList.remove("hidden");
  chime([880,880,1318]);
  var _d0=Math.hypot(player.position.x-RACE_PTS[0][0],
    player.position.z-RACE_PTS[0][1]);
  toast("计时跑开始",_d0>40?
    "表已经在走了——先跑到操场北边第一个金圈，再依次穿过四个金圈。":
    "绕红跑道一圈，依次穿过金圈。Shift / 奔跑键冲起来！");
}
/* 冲线待结名单 (A612): 现场没处理完先攒着, 700ms 一轮
   等处理完补结; 回菜单不空转, 进场 flush 补结。 */
var __raceFinishPending=[],__raceFinishRetry=null;
function flushRaceFinish(){
  if(typeof mode!=="undefined"&&mode==="menu")return;
  if(!__raceFinishPending.length)return;
  /* A633 冲线补结认看得见: 现场刚处理完开地图, 旧版
     700ms 重试把「冲线！」面板直接叠到地图上; 切后
     台照样结疲劳心情弹面板。现在被盖着同现场一档先
     等, 关面板/退拍照/回前台再结再弹。 */
  if(typeof __autoSettleWaitNow==="function"&&
     __autoSettleWaitNow("racefinish")==="wait"){
    if(!__raceFinishRetry)__raceFinishRetry=setTimeout(
      function(){__raceFinishRetry=null;flushRaceFinish()},700);
    return;
  }
  var list=__raceFinishPending; __raceFinishPending=[];
  list.forEach(function(p){
    if(typeof life!=="undefined"&&life&&p.lifeRef&&
       life!==p.lifeRef)return;   /* 换了一世, 旧成绩不结新账 */
    var t=p.t;
    stats.fatigue=Math.min(100,stats.fatigue+8);
    stats.mood=Math.min(100,stats.mood+8);
    recordLifeActivity("track"); renderStats();
    showEvent("冲线！","红跑道一圈，<b style='color:#f2c94c'>"+t.toFixed(1)+" 秒</b>。<br><br>"+
      (t<58?"体育老师掐着表抬头：「校队缺人，你来不来？」":
       t<85?"不快不慢，正好是高三的配速——坚持到底。":
       "跑完就是胜利。青蓝看台边有人给你递水。"),
      [{label:"再跑一圈",fn:function(){startRace()}},{label:"歇会儿",fn:function(){}}]);
  });
}
function updateRace(dt){
  if(!race)return;
  /* 骑车不算跑圈 (A559): 旧版开表后去骑自行车/老师电动车
     绕金圈照样冲线, 还白拿疲劳 +8 的跑步账。现在上车就
     取消这一圈, 明说原因。 */
  if(typeof __ride!=="undefined"&&__ride.bike){
    cancelRace();
    toast("计时跑取消了","骑车绕圈不算跑。想计时，下车脚落地再开表。");
    return;
  }
  race.t+=dt;
  var p=RACE_PTS[race.i];
  var _rd=Math.hypot(player.position.x-p[0],player.position.z-p[1]);
  /* 跑远/传送/进楼就取消 (A185): 旧版 race 永不结束, 计时 HUD
     一直挂着, 人在食堂里头顶还跑着操场的表。首圈未穿不判
     (A559), 大课间从教学楼跑过去不会刚开表就被取消。 */
  if(raceAbandoned(_rd,race.i>0)){
    cancelRace();
    toast("计时跑取消了","离金圈太远，这圈先不计了。回操场大课间再跑。");
    return;
  }
  /* 计时 HUD 只在十分之一秒真变了才写 DOM (A185, 同 A129) */
  var _rt="计时 "+race.t.toFixed(1)+" 秒 · "+
    (race.i===0&&_rd>40?"先跑到北边第一个金圈 · 约 "+Math.round(_rd)+" 米":
     "第 "+(race.i+1)+"/4 个金圈");
  var _rh=$("raceHud"); if(_rh.textContent!==_rt)_rh.textContent=_rt;
  raceRing.rotation.z=elapsed*1.5;
  if(_rd<5&&groundActOk(player.position.y)){   /* 飞过金圈不算穿圈 (A233), 落地跑过才算, 表照走 */
    race.i++; chime([1046]);
    if(race.i>=RACE_PTS.length){
      var t=race.t; race=null; raceRing.visible=false; $("raceHud").classList.add("hidden");
      /* 冲线结算认现场 (A612): 带着麻烦值/跟人动手冲线,
         旧版「冲线！」面板当场弹出来冻住追捕打架、心情
         先入账。现在成绩先攒着, 现场处理完再结再弹
         (同投篮/成就一把尺); 又新开一圈也等新表跑完,
         面板不冻新表。认准这一世 life, 换账本不串局。 */
      ensureLife();
      __raceFinishPending.push({t:t,lifeRef:life});
      flushRaceFinish();
    }else raceRing.position.set(RACE_PTS[race.i][0],.3,RACE_PTS[race.i][1]);
  }
}
/* 围墙围栏: 正常拦人, 可翻越, 自由模式穿过 */
var FENCES=[[136,-168,136,-13.5],[136,29.5,136,168],[-148,-168,136,-168],[-148,-168,-148,56],
  [-148,56,-114,128],[-114,128,-44,168],[-44,168,136,168]];
function fenceHit(x,z){
  var best=null,bd=1e9;
  FENCES.forEach(function(s){
    var dx=s[2]-s[0],dz=s[3]-s[1],L=dx*dx+dz*dz;
    var t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/L));
    var px=s[0]+dx*t,pz=s[1]+dz*t,d=Math.hypot(x-px,z-pz);
    if(d<bd){bd=d;best={d:d,px:px,pz:pz,nx:-dz/Math.sqrt(L),nz:dx/Math.sqrt(L)}}
  });
  return best;
}
/* 伸缩门开关 */
/*__GATE_PURE__*/
/* 门扇实际盖住的 z 段 (A242): 门组在 (136,8), 两扇各长
   5.2*gateOpen, 南扇盖 z∈[0,5.2g]、北扇盖 [16-5.2g,16]。
   旧版碰撞只在 gateOpen>1.25 时整段激活: 关门途中门头扫过
   站在通道里的人, 判定一激活人被瞬移到门两边; 门开着时
   缩在两头的门扇又能直接穿过去。现在碰撞认实际盖住的段,
   关门时门头快碰到人就停住等人让开 (真伸缩门遇阻停机)。 */
function gateSectionCovers(open,z){
  return (z>=0&&z<=5.2*open)||(z>=16-5.2*open&&z<=16);
}
/* 球认围栏与伸缩门 (A277): 围栏/门扇是特殊判定不在碰撞体
   表里 (人走 fenceHit/gateSectionCovers), A274 补完楼体后
   球滚到校园边还能穿围栏、穿关着的伸缩门。围栏石基座半深
   .25+球半径 .12, 球心离线 .37 米; 栏杆顶约 2.30 米,
   球心高过 2.42 米飞过去不拦。门扇顶轨约 1.68 米,
   球心高过 1.74 米过, 通道敞开段照常滚出去。 */
function ballPerimeterBounce(p,v,fences){
  if(p.y>=2.42||!fences)return false;
  var hit=false;
  for(var i=0;i<fences.length;i++){
    var s=fences[i],dx=s[2]-s[0],dz=s[3]-s[1],L=dx*dx+dz*dz;
    if(!L)continue;
    var t=Math.max(0,Math.min(1,((p.x-s[0])*dx+(p.z-s[1])*dz)/L));
    var qx=s[0]+dx*t,qz=s[1]+dz*t;
    var ex=p.x-qx,ez=p.z-qz,d=Math.hypot(ex,ez);
    if(d>=.37)continue;
    var nx,nz;
    if(d>.001){nx=ex/d;nz=ez/d}
    else{var sl=Math.sqrt(L);nx=-dz/sl;nz=dx/sl;
      if(v.vx*nx+v.vz*nz>0){nx=-nx;nz=-nz}}
    p.x=qx+nx*.37; p.z=qz+nz*.37;
    var vn=v.vx*nx+v.vz*nz;
    if(vn<0){v.vx-=1.55*vn*nx;v.vz-=1.55*vn*nz}
    hit=true;
  }
  return hit;
}
function ballGateBounce(p,v,open){
  if(p.y>=1.74||!gateSectionCovers(open,p.z))return false;
  if(Math.abs(p.x-135.6)>=.37)return false;
  var side=p.x>=135.6?1:-1;
  p.x=135.6+side*.37;
  if(v.vx*side<0)v.vx=-v.vx*.55;
  return true;
}
/*__GATE_PURE_END__*/
var gateOpen=.42, gateTarget=.42;  /* 默认敞开, 通道一眼可见; .3=全开 1.55=关闭 */
var __gateApplied=null,__gateWaitToast=false;
function __gateBlocked(nextOpen){
  /* 门平面 x=135.6; 人站在门平面上、且下一步门头要盖到他
     身上 (留 .35 米身体余量) 就算遇阻。开门方向不查。 */
  function hit(p){
    if(!p||p.y>=2.2||Math.abs(p.x-135.6)>=.8)return false;
    return gateSectionCovers(nextOpen,p.z-.35)||
           gateSectionCovers(nextOpen,p.z+.35);
  }
  if(typeof player!=="undefined"&&
     !(typeof flying!=="undefined"&&flying)&&hit(player.position))return true;
  if(typeof __crowdPeople==="function"){
    var people=__crowdPeople();
    for(var i=0;i<people.length;i++)
      if(people[i].visible&&hit(people[i].position))return true;
  }
  return false;
}
function updateGate(dt){
  if(typeof ambientActorFrozen==="function"&&
     ambientActorFrozen(typeof mode!=="undefined"?mode:"menu",
       typeof paused!=="undefined"&&paused))return;   /* A587 暂停伸缩门不偷偷合拢 */
  /* 稳定后不再每帧写缩放 (A155); __gateApplied 记已写值, 开局
     gateOpen=gateTarget 时第一帧照样把 .42 写进去, 门不留全关 */
  if(Math.abs(gateTarget-gateOpen)<.0005&&__gateApplied===gateOpen)return;
  var next=gateOpen+(gateTarget-gateOpen)*Math.min(1,dt*2.2);
  if(Math.abs(gateTarget-next)<.0005)next=gateTarget;
  if(next>gateOpen&&__gateBlocked(next)){   /* 关门遇阻停机 (A242) */
    if(!__gateWaitToast){
      __gateWaitToast=true;
      if(typeof toast==="function")
        toast("伸缩门停住了","门中间有人，它等让开再合拢。");
    }
    return;
  }
  __gateWaitToast=false;
  gateOpen=next;
  __gateApplied=gateOpen;
  (window.__gateSecs||[]).forEach(function(g){g.scale.z=gateOpen});
}
/* 当前可互动目标 */
function currentAct(){
  if(indoor&&indoor.mode==="building"&&bState){
    var lx2=player.position.x-IN.x, lz2=player.position.z-IN.z, lv2=currentLevel();
    var ds=bState.doors[lv2]||[], _near=null,_nd=1.9;
    ds.forEach(function(dr){var dd=Math.abs(lx2-dr.x); if(dd<_nd&&Math.abs(lz2+bState.D/2)<2.2){_nd=dd;_near=dr}});
    var _bay2=roomAt(lx2,lz2,lv2);
    if(_near&&lz2<-0.6)
        return (function(dr){return {label:(lz2<-bState.D/2?"回走廊 · ":"推门走进 ")+dr.room.n+(dr.which?(dr.which==="front"?" · 前门":" · 后门"):""),fn:function(){
          /* 点互动就真进门 (同学: 寝室门像锁了——手机摇杆对不准门洞)。
             普通房间门后是真室内, 同一场景跨过门槛; 食堂/两馆/浴室进富交互房间。 */
          if(CONT_ROOM[dr.room.type]){
            var _in=lz2>=-bState.D/2;
            player.position.set(IN.x+dr.x+(_in?(dr.which==="front"?-.8:dr.which==="back"?.8:0):0),
              lv2*FLOOR_H,IN.z+(_in?-bState.D/2-1.9:-bState.D/2+1.0));
            player.rotation.y=_in?Math.PI:0; pitch=.14;
            /* 镜头同步跨门: 进教室镜头在室内西侧看黑板, 回走廊镜头回走廊
               (旧版镜头留走廊, 北墙整面挡住室内) */
            if(_in){
              var _small=dr.room.type==="dorm"||dr.room.type==="wc"||dr.room.type==="storage";
              yaw=_small?-.15:-.85; camDist=_small?2.4:3.8;
              camera.position.set(player.position.x-(_small?.4:2.6),player.position.y+2.3,
                player.position.z+(_small?1.8:2.2));
            }else{yaw=.3; camDist=4.2;
              camera.position.set(player.position.x+1.2,player.position.y+2.6,player.position.z+4.0);
            }
            chime([523,659]);
            return;
          }
          var b2=bState.b, fl=b2.floors[lv2];
          buildingG.visible=false;
          window.__enterDoor=dr.which||null;
          enterRoom(b2,fl,dr.room);
          indoor.mode="room"; indoor.ret={fi:lv2,x:dr.x,xs:dr.pair||null};
        }}})(_near);
    /* 房间里的事: 自己的座位/床铺/请假条走富交互房间, 其余步行逛 */
    if(_bay2&&_bay2.room.mine)
      return {label:"坐到自己座位上 · "+_bay2.room.n,fn:function(){
        var b2=bState.b, fl=b2.floors[lv2];
        buildingG.visible=false; enterRoom(b2,fl,_bay2.room);
        indoor.mode="room";
        indoor.ret={fi:lv2,x:_bay2.doors[1].x,xs:{back:_bay2.doors[0].x,front:_bay2.doors[1].x}};
      }};
    if(_bay2&&_bay2.room.type==="dorm")
      return {label:"在宿舍歇会儿 · "+_bay2.room.n,fn:function(){
        var b2=bState.b, fl=b2.floors[lv2];
        buildingG.visible=false; enterRoom(b2,fl,_bay2.room);
        indoor.mode="room"; indoor.ret={fi:lv2,x:_bay2.cx,xs:null};
      }};
    if(_bay2&&_bay2.room.type==="office"&&TEACH_LINKS[bState.b.id])
      return {label:"找老师开请假条 · "+_bay2.room.n,fn:function(){
        var b2=bState.b, fl=b2.floors[lv2];
        buildingG.visible=false; enterRoom(b2,fl,_bay2.room);
        indoor.mode="room"; indoor.ret={fi:lv2,x:_bay2.cx,xs:null};
      }};
    if((bState.stairs||[]).some(function(q){var u=(lx2-q.x0)*q.dir;
        return u>-1.6&&u<bState.stair.len}))return {label:"楼梯间 · 走上去 / 走下来",fn:function(){
      toast("楼梯间","双跑折返，水磨石踏步带防滑条，不锈钢扶手，休息平台有大窗。东西两头各一部，顶层再上一跑就到楼顶。")}};
    if(bState.teach&&Math.abs(lx2-bState.teach.bridgeX)<2.2&&
       Math.abs(Math.abs(lz2)-11.2)<1.6)
      return {label:"热水房 · 接一杯热水",kind:"settle",fn:function(){ /* A602 接水领心情认现场 */
        var _g=typeof smallGain==="function"?smallGain("hotwater"):false;
        if(_g)stats.mood=Math.min(100,stats.mood+3);
        chime([880]); renderStats();
        toast("热水房","男女厕所中间的热水房。保温杯接满，热气扑脸——课间这儿总排队，小心烫。"+(_g?"":smallNote()))}};
    if(lv2===0&&Math.abs(lx2-bState.entranceX)<2&&lz2>1)
      return {label:"往外走 · 出"+bState.b.n,fn:function(){toast(bState.b.n,bState.teach?"敞开的走廊口, 直接走出去。":"门已经开了。")}};
    return null;
  }
  if(indoor){
    var best=null,bd=1e9;
    indoorActs.forEach(function(a){
      var d=Math.hypot(player.position.x-a.x,player.position.z-a.z);
      if(d<a.r&&d<bd){bd=d;best=a}
    });
    return best;
  }
  if(onRoof)return {label:"下楼 · 回到"+onRoof.n+"门口",kind:"exit",fn:function(){exitIndoor()}}; /* A602 楼顶传送下楼同 A601 一把尺 */
  /* 天上没有互动 (A233): 飞行/无人机时旧版照样弹「和同学说话」
     「收纪念章」「校园生活」「推门进楼」「开关伸缩门」, 按 E
     隔空全办了。离地 3 米内才给目标, 落地自然回来。 */
  if(!groundActOk(player.position.y)&&
     !(typeof __ride!=="undefined"&&__ride.bike))return null;
  if(typeof rideAct==="function"){var ra=rideAct(); if(ra)return ra}  /* A516 上车/下车/刹车情境键优先 */
  var m=nearMedal();
  if(m)return {label:"收下纪念章 · "+m.def.n,medal:m,kind:"settle"}; /* A602 收章结心情认现场 */
  if(typeof catAct==="function"){var ca=catAct(); if(ca)return ca}        /* 摸橘猫 (A46) */
  if(typeof sweeperAct==="function"){var sa=sweeperAct(); if(sa)return sa} /* 保洁大爷 (A48) */
  var bn=null,bdd=3.0;
  npcs.concat(patrol.visible?[{g:patrol,name:"夜巡老师",teacher:true}]:[])
      .concat(typeof __checkTeachers!=="undefined"?__checkTeachers.filter(function(c){return c.g.visible})
        .map(function(c){return {g:c.g,name:"查寝老师",teacher:true}}):[])
      .concat(yue.visible?[{g:yue,name:"岳主任",teacher:true,director:true}]:[]).concat(xiaoman.visible?[{g:xiaoman,name:"林小满",crush:true}]:[]).concat(typeof friends!=="undefined"?friends:[]).forEach(function(n){
    if(!n.g.visible)return;
    /* A564 说话认同层: 站看台/台面上, 下面的人平面再近也
       不是跟前 (旧版离地 3 米内全放行, 隔层搭话) */
    if(Math.abs(n.g.position.y-player.position.y)>2.2)return;
    var d=Math.hypot(player.position.x-n.g.position.x,player.position.z-n.g.position.z);
    if(d<bdd){bdd=d;bn=n}
  });
  if(bn){
    /* A600 提示同步改口: 现场没处理完不承诺「和 X 说话」,
       先说要先干什么 (老师道歉/对手赔不是照常承诺) */
    var _tg2=(typeof talkSceneGate==="function")?talkSceneGate(
      typeof __trouble!=="undefined"?__trouble.v:0,
      typeof race!=="undefined"&&!!race,
      !!($("foeBar")&&!$("foeBar").classList.contains("hidden")),
      !!(bn.teacher||bn.director),
      !!(window.__foeIs&&window.__foeIs(bn))):"";
    if(_tg2)return {label:_tg2==="race"?"计时跑中 · 先跑完这圈":
      _tg2==="foe"?"正动手呢 · 先处理眼前":"老师盯着呢 · 先躲开或道歉",
      fn:function(){toast("先别说话",talkSceneNote(_tg2,bn.name))}};
    return {label:"和"+bn.name+"说话",fn:function(){talkNPC(bn)}};
  }
  var la=lifeActAt(); /* A602 计时跑也给目标, 提示改口先跑完, 不再凭空消失 */
  if(la)return {label:la.label+(ensureLife().acts[la.id]?" · 今天做过":""),kind:"settle",fn:function(){openLifeAct(la)}};
  /* A727 真店面互动: 衣架/试衣镜/理发椅/帽子架/收银台 */
  if(typeof shopActAt==="function"){
    var sa=shopActAt(); if(sa)return sa;
  }
  if(typeof homeActAt==="function"){
    var ha=homeActAt(); if(ha)return ha;
  }
  var bb=null,be=5.0;
  BUILDINGS.forEach(function(b){
    var d=Math.hypot(player.position.x-b.x,player.position.z-b.z);
    if(d<be){be=d;bb=b}
  });
  if(bb)return {label:(TEACH_LINKS[bb.id]?"直接走进去 · ":"往前走 · 推门进 ")+bb.n,fn:function(){
    toast(bb.n,TEACH_LINKS[bb.id]?"教学楼没有楼门, 敞开走廊直接进。东西两头楼梯, 教室在北边一排。":"门已经开了——走进去，走廊楼梯每间房都自己逛。")}};
  /* 校门外 (A727): 买衣服理发去凤台路对面真店面, 校门口
     不再开面板凑数; 校内不开超市、不原地变装 */
  if(player.position.x>137.5&&player.position.x<171.8&&
     Math.abs(player.position.z-8)<7){
    if(typeof __shopTry!=="undefined"&&__shopTry)
      return {label:"试穿的"+shopTryName()+"还没付钱 · 回店里结账",
        kind:"settle",fn:function(){
          toast("回店里结账",
            "试穿的「"+shopTryName()+"」¥"+shopTryInfo().price+
            " 还没付，没买的不能穿走。过凤台路回对面服装店，镜子前或收银台买下，买下的穿进学校一直穿着。",true)}};
    if(identity==="commuter")
      return {label:"回家 / 去对面服装店",kind:"settle",fn:function(){
        showEvent("校门外","放学了。家在凤台路东边、服装店南边那栋，推门就进；服装店在北边。先回家，还是去店里逛逛？",
          [{label:"回家",sub:"过凤台路往南走几十米，路东写着「家」那栋",
            fn:function(){toast("回家","过凤台路往南，服装店南边路东那栋就是家。推门进去，床、书桌、衣柜镜都在里头，爸妈晚上在家。",true)}},
           {label:"去对面服装店 · 理发",sub:"过凤台路往南走，门头写着「服装 · 理发」",
            fn:function(){toast("对面服装店",
              "过凤台路往南走几十米，路东边门头写着「服装 · 理发」那间就是。推门进去，衣架上挑、镜子前试、理发椅在南边。",true)}},
           {label:"先不",sub:"",fn:function(){}}]);
      }};
    return {label:"去对面服装店 · 买衣服理发",kind:"settle",
      fn:function(){toast("对面服装店",
        "过凤台路往南走几十米，路东边门头写着「服装 · 理发」那间就是。推门进去，衣架上挑、试衣镜前换装转身看，理发椅在店里南边。",true)}};
  }
  if(Math.hypot(player.position.x-132,player.position.z-8)<6)
    return {label:gateTarget>1.2?"打开伸缩门":"开关不锈钢伸缩门",fn:function(){
      gateTarget=gateTarget>1.2?.3:1.55; chime([440,554]);
      toast(gateTarget>1.2?"伸缩门关上了":"伸缩门打开了",
        gateTarget>1.2?"不锈钢门哗啦啦合拢，凤台路在栅栏外。":"通道敞开，进出随意。");
    }};
  var fh=fenceHit(player.position.x,player.position.z);
  if(fh&&fh.d<2.4&&player.position.y<2)
    return {label:"翻围栏",fn:function(){
      var side=(player.position.x-fh.px)*fh.nx+(player.position.z-fh.pz)*fh.nz>=0?1:-1;
      player.position.x=fh.px-fh.nx*side*2.2; player.position.z=fh.pz-fh.nz*side*2.2;
      velY=5.5; airborne=true; jumpAnim.kind="run"; jumpAnim.variant=1;
      jumpAnim.airT=0; jumpAnim.held=true; jumpAnim.cut=true; chime([659]);
      toast("翻过去了","铁艺栏杆凉冰冰的。这一世胆子大了不少。");
    }};
  if(mode==="gao"&&taskIdx<schedule.length&&!dayOver){
    var s=schedule[taskIdx];
    if(Math.hypot(player.position.x-s.x,player.position.z-s.z)<8){
      /* A606 提示同步改口: 现场没处理完不承诺作息名,
         先说要先干什么 (同对话 A600 一把尺) */
      var _tsg=(typeof __taskSceneGateNow==="function")?
        __taskSceneGateNow():"";
      if(_tsg)return {label:_tsg==="race"?"计时跑中 · 先跑完这圈":
        _tsg==="foe"?"正动手呢 · 先处理眼前":"老师盯着呢 · 先躲开或道歉",
        fn:function(){toast(s.n+" · 还差一步",taskSceneNote(_tsg)+"。")}};
      return {label:s.n,fn:function(){tryTask(true)}};
    }
  }
  return null;
}
/* ---------- 选角色 ---------- */
var OUTFITS=[
 {kind:"tee",jacket:0xf2f0ea,print:0x1d2026,pants:0x1d2026,packC:0x22262c,shoe:0xf0ece0},
 {kind:"hoodie",jacket:0x2c3138,pants:0x3a4048,packC:0x1d2026,shoe:0xe8e2d2},
 {kind:"jacket",jacket:0x3d5a7a,inner:0xf2f0ea,pants:0x1d2026,packC:0xa03424,shoe:0xf0ece0},
 {kind:"hoodie",jacket:0xd8c9a8,pants:0x5a6a82,packC:0x3c5a3c,shoe:0xf4f0e6},
 /* A724 店铺目录 (校门外逛街买, 见 openShop): 整套卖, 上衣/
    外套+裤子+鞋+书包色一身, 绑骨按 top/pants/shoe 簇换色、
    程序化人物按 kind 穿, 两边都真生效。价格对着跑腿钱定的:
    一单 ¥12-35、一天最多 3 单, 便宜的一两天跑腿够, 贵的
    攒一周; 开局 ¥300 也能先挑一身。没有校服、不卖校服。 */
 {kind:"hoodie",jacket:0x8a2a24,pants:0x1d2026,packC:0x22262c,shoe:0xf0ece0},
 {kind:"jacket",jacket:0x7a9ab8,inner:0xf2f0ea,pants:0x8a7a5c,packC:0x5a4636,shoe:0xe8e2d2},
 {kind:"jacket",jacket:0x2c3138,inner:0x3a4048,pants:0x2c3138,packC:0x1d2026,shoe:0x2c2c30},
 {kind:"hoodie",jacket:0xe8b8c8,pants:0x5a6a82,packC:0xc96a8a,shoe:0xf4f0e6},
 {kind:"jacket",jacket:0x2e5a44,inner:0xf2f0ea,pants:0x1d2026,packC:0xa03424,shoe:0xf0ece0},
 {kind:"tee",jacket:0xe8e2d2,print:0x24304a,pants:0x3d5a7a,packC:0x24304a,shoe:0xe8e2d2},
 {kind:"hoodie",jacket:0x24304a,pants:0x5a6068,packC:0x22262c,shoe:0xf0ece0},
 {kind:"jacket",jacket:0xe8a13a,inner:0x1d2026,pants:0x1d2026,packC:0x2c3138,shoe:0x2c2c30},
 /* A725 目录补全第二批: 五大圈子每圈至少三身可买, 运动/日常/
    文艺/正式/户外都齐, 价格仍对着跑腿与生活费 (¥99-159) */
 {kind:"tee",jacket:0xf6f2ea,print:0x24304a,pants:0x1d2026,packC:0x24304a,shoe:0x2c2c30},
 {kind:"jacket",jacket:0x1d2026,inner:0xf2f0ea,pants:0x5a6068,packC:0x8a2a24,shoe:0xf0ece0},
 {kind:"jacket",jacket:0x4a5a3c,inner:0xe8e2d2,pants:0x8a7a5c,packC:0x5a4636,shoe:0x2c2c30},
 {kind:"hoodie",jacket:0x6e2434,pants:0x1d2026,packC:0x22262c,shoe:0xf0ece0},
 {kind:"hoodie",jacket:0x7ab8d8,pants:0xd8d2c4,packC:0xf2f0ea,shoe:0xf4f0e6},
 {kind:"jacket",jacket:0xa03424,inner:0x1d2026,pants:0x3d5a7a,packC:0x2c3138,shoe:0xe8e2d2},
 {kind:"jacket",jacket:0x4a4e56,inner:0xf2f0ea,pants:0x1d2026,packC:0x22262c,shoe:0x2c2c30},
 {kind:"jacket",jacket:0xd86a2e,inner:0xf2f0ea,pants:0x1d2026,packC:0x24304a,shoe:0xf0ece0}];
/*__outfitPureStart*/
/* 换装认现场 (A580): 旧版捏人选了黑卫衣/牛仔/米色, 进游戏
   绑骨主角默认开、模型焊死白T黑裤, 选的衣服只在坐下趴桌
   露程序化人物时才看得见, 等于没选; 游戏里也没有换衣服的
   地方 (恶霸鲁尼 P2 服装发型一直排队)。绑骨模型顶点色实测
   只有六簇 (Node 解 GLB 数过: 白T 474/黑裤 200/头发 362/
   鞋面 112/鞋底 112/皮肤 1382), 按簇换色衣服真上身, 发色
   跟着换; 眼镜/书包/马尾/丸子头在 A581 挂到绑骨骨骼上,
   短发/寸头/中分仍以模型本身发型为准, 界面明说。换装地点
   认现实: 住宿生回自己宿舍衣柜, 走读生出
   校门回家换, 不在教室走廊原地变装。圈子态度随风格走
   一小步 (学霸不在乎穿什么), 一天只记一次防来回换刷。 */
var OUTFIT_META=[
 {n:"白T黑裤",sub:"最常见的那身",circle:"普通同学",
  say:"白T黑裤，干净利落。普通同学看着顺眼。"},
 {n:"黑色卫衣",sub:"帽子一扣谁也不爱",circle:"体育生",
  say:"黑色卫衣套上，帽子一扣。体育生说这身跑起来带风。"},
 {n:"牛仔外套",sub:"里面还是白T",circle:"班干部",
  say:"牛仔外套穿整齐。班干部点头：看着就靠谱。"},
 {n:"米色卫衣",sub:"配浅蓝牛仔裤",circle:"艺术生",
  say:"米色卫衣配浅蓝牛仔裤。艺术生说这配色可以。"},
 {n:"红黑拼色卫衣",sub:"卫衣+黑裤+白鞋",circle:"体育生",price:129,
  say:"红黑拼色卫衣套上。体育生说这身一看就能跑。"},
 {n:"浅蓝衬衫外套",sub:"衬衫外套+卡其裤",circle:"班干部",price:119,
  say:"浅蓝衬衫外套穿整齐。班干部说开会站台上都行。"},
 {n:"黑色工装外套",sub:"工装外套+同色长裤+黑鞋",circle:"普通同学",price:159,
  say:"黑色工装外套一身黑。普通同学说这身低调又利落。"},
 {n:"粉色卫衣",sub:"卫衣+浅蓝牛仔裤+白鞋",circle:"艺术生",price:119,
  say:"粉色卫衣配浅蓝牛仔裤。艺术生说春天就该这么穿。"},
 {n:"绿色棒球服",sub:"棒球服+白T+黑裤",circle:"体育生",price:149,
  say:"绿色棒球服穿上。体育生围过来问在哪儿买的。"},
 {n:"条纹T恤",sub:"条纹T+牛仔裤+帆布鞋",circle:"普通同学",price:79,
  say:"条纹T恤配牛仔裤。普通同学说清清爽爽。"},
 {n:"藏青针织衫",sub:"针织衫+灰裤+白鞋",circle:"学霸",price:139,
  say:"藏青针织衫穿上。学霸难得抬头：这身看着就爱学习。"},
 {n:"黄色冲锋衣",sub:"冲锋衣+黑裤+黑鞋",circle:"艺术生",price:179,
  say:"黄色冲锋衣一穿，操场上老远就看见你。艺术生说这颜色绝了。"},
 {n:"白衬衫黑裤",sub:"白T打底+黑裤+黑鞋 · 正式",circle:"班干部",price:99,
  say:"白衬衫黑裤穿整齐。班干部说升旗站前面都稳。"},
 {n:"黑白棒球服",sub:"棒球服+白T+灰裤",circle:"体育生",price:159,
  say:"黑白棒球服一穿。体育生说这身一看就上过场。"},
 {n:"军绿工装外套",sub:"工装外套+卡其裤",circle:"普通同学",price:149,
  say:"军绿工装外套配卡其裤。普通同学说这身耐脏又利落。"},
 {n:"酒红卫衣",sub:"卫衣+黑裤+白鞋",circle:"艺术生",price:129,
  say:"酒红卫衣套上。艺术生说这颜色衬得人精神。"},
 {n:"天蓝卫衣",sub:"卫衣+米白裤+白鞋",circle:"普通同学",price:119,
  say:"天蓝卫衣配米白裤。普通同学说看着就清爽。"},
 {n:"砖红衬衫外套",sub:"衬衫外套+牛仔裤",circle:"普通同学",price:139,
  say:"砖红衬衫外套配牛仔裤。普通同学说这身不撞衫。"},
 {n:"深灰针织开衫",sub:"开衫+白T+黑裤",circle:"学霸",price:149,
  say:"深灰针织开衫穿上。学霸说这身像图书馆常客。"},
 {n:"橙色运动外套",sub:"运动外套+黑裤+白鞋",circle:"体育生",price:139,
  say:"橙色运动外套一穿。体育生说跑操队伍里一眼看见你。"}];
/* A724 发型目录: 基础五款 (短发/寸头/中分/马尾/丸子头) 捏人
   免费选, 下面六款在校门外理发解锁 (男女向都标了, 不锁性别,
   自己喜欢就行), 解锁后衣柜镜子前随便换。几何两边都做:
   程序化人物在 02a person 里长, 绑骨附件挂 Head 骨 (06a),
   发色跟着 custom.hairC 走, 不穿模靠贴头尺寸同马尾一把尺。 */
var HAIR_DEFS=[
 {id:"long",n:"披肩长发",price:40,who:"女生向",sub:"长发披下来, 不扎"},
 {id:"twintail",n:"双马尾",price:35,who:"女生向",sub:"两边各扎一束"},
 {id:"braid",n:"麻花辫",price:45,who:"女生向",sub:"一根辫子垂在背后"},
 {id:"sweep",n:"斜刘海",price:30,who:"男生向",sub:"刘海斜着扫过去"},
 {id:"crop",n:"栗子头",price:30,who:"男生向",sub:"短碎, 刘海齐着眉毛"},
 {id:"curly",n:"蓬松卷发",price:50,who:"男女都行",sub:"一头蓬松小卷"},
 /* A725 发型补全: 男女向各再添两款, 理发解锁共十款 */
 {id:"wolf",n:"狼尾头",price:40,who:"男生向",sub:"后边留一截, 两侧贴着"},
 {id:"quiff",n:"飞机头",price:35,who:"男生向",sub:"前面往上抓起来"},
 {id:"bob",n:"齐肩短发",price:40,who:"女生向",sub:"剪到肩膀, 贴着脸"},
 {id:"halfup",n:"半扎发",price:45,who:"女生向",sub:"上半扎起来, 下半披着"}];
var HAIR_NAME={short:"短发",buzz:"寸头",middle:"中分",pony:"马尾",
  bun:"丸子头",long:"披肩长发",twintail:"双马尾",braid:"麻花辫",
  sweep:"斜刘海",crop:"栗子头",curly:"蓬松卷发",
  wolf:"狼尾头",quiff:"飞机头",bob:"齐肩短发",halfup:"半扎发"};
/* A725 染发: 只做自然棕色系 (高中染夸张色会被老师喊去谈话,
   不做假选项); 基础四色捏人免费, 下面四色理发店解锁, 解锁后
   衣柜镜子前随便换, 发色绑骨/程序化/附件三边跟着走 */
var DYE_DEFS=[
 {c:0x6a4630,n:"栗棕",price:40,sub:"暖一点的棕, 阳光下发亮"},
 {c:0x8a6a44,n:"亚麻棕",price:45,sub:"浅一截, 偏黄的棕"},
 {c:0x5a2e2a,n:"酒红棕",price:45,sub:"深棕里透一点红"},
 {c:0x2e3440,n:"青黑",price:40,sub:"黑里透一点青, 不扎眼"}];
var DYE_BASE=[0x4a3220,0x1e1a18,0x30241c,0x6e4e30];
/* A725 帽子: 棒球帽/渔夫帽三顶, 买下进衣柜, 镜子前戴摘;
   程序化与绑骨附件同尺寸, 戴着打球跑步都跟着头走 */
var CAP_DEFS=[
 {id:"capB",n:"黑色棒球帽",price:49,c:0x1d2026,sub:"帽檐压低, 谁也不爱"},
 {id:"capW",n:"白色棒球帽",price:49,c:0xf2f0ea,sub:"白帽子配什么都行"},
 {id:"bucket",n:"卡其渔夫帽",price:59,c:0x8a7a5c,sub:"一圈帽檐, 遮阳遮脸"}];
function rigPartForColor(r,g,b){
  /* 簇心为 GLB 实测原色 (0-255); 只认贴着簇心的顶点,
     皮肤/鞋底/认不出的原样保留, 不误染 */
  var C=[["top",229,222,212],["pants",2,3,4],["hair",17,8,3],
         ["shoe",222,218,192]];
  var best=null,bd=1e9;
  for(var i=0;i<C.length;i++){
    var d=(r-C[i][1])*(r-C[i][1])+(g-C[i][2])*(g-C[i][2])+
          (b-C[i][3])*(b-C[i][3]);
    if(d<bd){bd=d;best=C[i][0]}
  }
  return bd<=64?best:null;   /* 每通道约 ±4 内才算同一簇 */
}
function wardrobeOk(identityName,buildingId){
  if(buildingId==="boy1"||buildingId==="boy2")
    return identityName!=="girl"&&identityName!=="commuter";
  if(buildingId==="girl1"||buildingId==="girl2")
    return identityName==="girl";
  return false;
}
function outfitGainOk(from,to,alreadyToday){
  return from!==to&&!alreadyToday;
}
/* 宿舍认身份 (A584): 女生宿舍房间表写死 visit=true, 女生
   住校生出生在自己 203 却被当参观——床只能看、没室友
   聊天, 和出生文案「这是你的宿舍」对不上; 反过来女生/
   走读生进男生宿舍 visit=false, 能躺别人床上歇。参观与否
   按身份与楼栋现算 (与衣柜同一把 wardrobeOk 尺): 自己
   那栋是家, 别人那栋只看一眼, 教师公寓照旧不参观。 */
function dormVisitFor(identityName,buildingId,teacher){
  if(teacher)return false;
  return !wardrobeOk(identityName,buildingId);
}
/* 衣柜照镜子 (A584): A580/A581 衣服眼镜书包马尾都上身了,
   可捏人之后游戏里改不了——选了马尾一整年散不下来, 眼镜
   摘不掉, 书包放不下。回自己宿舍/回家对着镜子能扎头发、
   戴摘眼镜、背放书包; 寸头/中分是剪出来的, 宿舍里变不
   出来, 不给假选项。返回要改的字段, 无效/没变回 null。 */
function mirrorNext(c,action,shop){
  c=c||{};
  if(action==="glasses")return {glasses:!c.glasses};
  if(action==="pack")return {pack:c.pack===false};
  if(action&&action.indexOf("hair:")===0){
    var h=action.slice(5);
    /* 寸头/中分是剪出来的, 镜子前变不回去 (去校门外理发);
       其余已拥有的发型 (含理发解锁的) 镜子前随便换 */
    if(c.hair==="buzz"||c.hair==="middle")return null;
    if(h===c.hair||!hairOwnedStyle(h,shop))return null;
    if(["buzz","middle"].indexOf(h)>=0)return null;
    return {hair:h};
  }
  if(action&&action.indexOf("cap:")===0){
    var cap=action.slice(4);
    if(cap==="none")return c.cap?{cap:null}:null;
    if(cap===c.cap||!capOwnedId(cap,shop))return null;
    return {cap:cap};
  }
  if(action&&action.indexOf("dye:")===0){
    var dc=+action.slice(4);
    if(!dc||dc===c.hairC||!dyeOwnedC(dc,shop))return null;
    return {hairC:dc};
  }
  return null;
}
/* 绑骨附件认捏人选择 (A581): A580 把衣服/发色染上绑骨了,
   可捏人页选的眼镜、书包、马尾、丸子头进游戏全没了——绑骨
   默认开, 程序化人物藏着, 等于没选。附件挂 Head/Spine2
   骨骼跟动画走 (06a rigSyncAccessories), 这里只算该露哪几样
   和什么颜色: 书包色跟当前服装走, 发圈同书包色 (与捏人
   外观同一规矩), 马尾判定与 lookFrom 一致 (没选发型时女生
   默认马尾)。短发/寸头/中分是模型本身的头发, 挂附件改不
   了, 不假装能换。 */
function rigAccessoryPlan(c,outfit,id){
  c=c||{}; outfit=outfit||{};
  return {glasses:!!c.glasses,pack:c.pack!==false,
    pony:c.hair==="pony"||(!c.hair&&id==="girl"),
    bun:c.hair==="bun",
    long:c.hair==="long",twintail:c.hair==="twintail",
    braid:c.hair==="braid",curly:c.hair==="curly",
    sweep:c.hair==="sweep",crop:c.hair==="crop",
    wolf:c.hair==="wolf",quiff:c.hair==="quiff",
    bob:c.hair==="bob",halfup:c.hair==="halfup",
    cap:c.cap||null,
    capC:(function(){var d=CAP_DEFS.filter(function(x){
      return x.id===c.cap})[0];return d?d.c:0x1d2026})(),
    hairC:c.hairC||0x4a3220,packC:outfit.packC||0x22262c};
}
/* 店铺购买判定 (A724): 已拥有不重复扣钱, 钱不够差多少明说,
   价格为 0 的基础款不走购买。shop 账本 {o:[服装下标],h:[发型
   id],spent:累计花出}, 基础四身衣服与基础五款发型默认拥有。 */
function shopBuyPlan(money,price,owned){
  if(owned)return {ok:false,why:"owned",short:0};
  var have=Math.max(0,Math.round(money||0)), p=Math.max(0,Math.round(price||0));
  if(have<p)return {ok:false,why:"short",short:p-have};
  return {ok:true,why:"",short:0};
}
function outfitOwnedIdx(i,shop){
  if(i>=0&&i<4)return true;   /* 捏人四身默认拥有 */
  return !!(shop&&Array.isArray(shop.o)&&shop.o.indexOf(i)>=0);
}
function hairOwnedStyle(h,shop){
  if(["short","buzz","middle","pony","bun"].indexOf(h)>=0)return true;
  return !!(shop&&Array.isArray(shop.h)&&shop.h.indexOf(h)>=0);
}
function dyeOwnedC(c,shop){
  if(DYE_BASE.indexOf(c)>=0)return true;
  return !!(shop&&Array.isArray(shop.c)&&shop.c.indexOf(c)>=0);
}
function capOwnedId(id,shop){
  return !!(shop&&Array.isArray(shop.a)&&shop.a.indexOf(id)>=0);
}
/* 收集计数 (A725): 店铺/衣柜/档案/成就共用一份口径, 只数
   目录里真有的, 账本里混进的未知项不算数 */
function shopCounts(shop){
  shop=shop||{};
  var o=(Array.isArray(shop.o)?shop.o:[]).filter(function(i){
    return OUTFIT_META[i]&&OUTFIT_META[i].price}).length;
  var h=(Array.isArray(shop.h)?shop.h:[]).filter(function(x){
    return HAIR_DEFS.some(function(d){return d.id===x})}).length;
  var c=(Array.isArray(shop.c)?shop.c:[]).filter(function(x){
    return DYE_DEFS.some(function(d){return d.c===x})}).length;
  var a=(Array.isArray(shop.a)?shop.a:[]).filter(function(x){
    return CAP_DEFS.some(function(d){return d.id===x})}).length;
  return {o:o,oMax:OUTFIT_META.filter(function(m){return m.price}).length,
    h:h,hMax:HAIR_DEFS.length,c:c,cMax:DYE_DEFS.length,
    a:a,aMax:CAP_DEFS.length,spent:Math.max(0,Math.round(+shop.spent||0))};
}
/*__outfitPureEnd*/
/* 店铺账本 (A724): 买过的衣服/发型进这里, 跟存档走 (saveData
   的 shop 字段); 试穿状态 __shopTry 只活在这一趟逛街里, 存档
   时按试穿前的样子存, 没付钱的衣服不进档。 */
var shopState={o:[],h:[],c:[],a:[],spent:0}, __shopTry=null;
function ensureShop(){
  if(!shopState||typeof shopState!=="object")
    shopState={o:[],h:[],c:[],a:[],spent:0};
  if(!Array.isArray(shopState.o))shopState.o=[];
  if(!Array.isArray(shopState.h))shopState.h=[];
  if(!Array.isArray(shopState.c))shopState.c=[];   /* A725 染发账 */
  if(!Array.isArray(shopState.a))shopState.a=[];   /* A725 帽子账 */
  if(!isFinite(+shopState.spent))shopState.spent=0;
  return shopState;
}
/* 新一局衣柜清零 (A725): 旧版开新游戏主线圈子课程都清了,
   买过的衣服发型却带进新一世免费穿, 和确认框说的「重新来」
   对不上; 复读带底子不走这里, 衣服照留。试穿状态一并清,
   身上穿的由捏人页重新选。 */
window.__shopReset=function(){
  shopState={o:[],h:[],c:[],a:[],spent:0}; __shopTry=null;
  /* 身上穿的买来款也换回基础款: 捏人页没点衣服/发型时,
     上一世的造型不能免费带进新一世 */
  if(typeof outfitIdx!=="undefined"&&outfitIdx>=4)outfitIdx=0;
  if(typeof custom!=="undefined"){
    if(HAIR_DEFS.some(function(d){return d.id===custom.hair}))
      custom.hair="short";
    if(DYE_DEFS.some(function(d){return d.c===custom.hairC}))
      custom.hairC=0x4a3220;
    custom.cap=null;
  }
  if(typeof applyAppearance==="function"&&
     typeof player!=="undefined")applyAppearance();
};
window.__shopCounts=function(){return shopCounts(ensureShop())};
/* 换造型好感 (A725): 衣服/发型/帽子各记一份一天一次,
   风格对的圈子 +2、心情 +3, 防镜子前来回换刷 */
function lookGain(key,circle){
  if(typeof smallGain!=="function"||!smallGain(key))return false;
  if(window.__circleAdd&&circle)window.__circleAdd(circle,2);
  if(typeof stats!=="undefined"){
    stats.mood=Math.min(100,(stats.mood||0)+3); renderStats();}
  return true;
}
function wearOutfitNow(i,fromOverride){
  var m=OUTFIT_META[i];
  /* A725 买下试穿时 outfitIdx 已经是这身, from 认试穿前的,
     不然 from===to 好感永远不涨、文案还承诺涨 */
  var from=(fromOverride!=null?fromOverride:outfitIdx); outfitIdx=i;
  applyAppearance();
  document.querySelectorAll("#outfitGrid .choice").forEach(
    function(x){x.classList.toggle("sel",+x.dataset.o===i)});
  var gained=outfitGainOk(from,i,
    typeof smallDone==="function"&&smallDone("outfit"));
  if(gained&&typeof smallGain==="function")smallGain("outfit");
  if(gained&&window.__circleAdd)window.__circleAdd(m.circle,2);
  if(gained){stats.mood=Math.min(100,stats.mood+3);renderStats()}
  return gained;
}
function openWardrobe(where){
  if(mode==="menu"||paused)return;
  /* A727 宿舍衣柜走真镜子试衣; A730 走读生家建成真房间,
     家里衣柜同一套真镜子, 不再面板凑数 */
  if(where==="dorm"){openFit("dorm","outfit","dorm");return}
  if(where==="home"){openFit("home","outfit","home");return}
  ensureShop();
  /* A725 试穿没付钱不许穿进衣柜: 先脱下换回原来的,
     不然衣柜里换了衣服, 回店里定夺又被试穿还原盖掉 */
  if(__shopTry)shopRestoreTry();
  var choices=[];
  OUTFIT_META.forEach(function(m,i){
    if(!outfitOwnedIdx(i,shopState))return;   /* 没买的不在衣柜里 */
    choices.push({label:(i===outfitIdx?"身上这身 · ":"")+m.n,
      sub:m.sub+(i===outfitIdx?"":" · "+m.circle+"好感 +2（一天一次）"),
      fn:function(){
        if(i===outfitIdx){toast("衣柜","这身已经穿在身上了。");return}
        var gained=wearOutfitNow(i);
        chime([659,880]);
        toast("换好了 · "+m.n,m.say+(gained?"心情 +3。":""),true);
        if(window.__autoSave)window.__autoSave();
      }});
  });
  /* 镜子 (A584): 扎头发/眼镜/书包改完还留在这儿, 能连着
     调几样再走; 衣服换完照旧关面板出门 */
  var mirrorRows=[];
  if(custom.hair!=="buzz"&&custom.hair!=="middle")
    ["pony","bun","short"].concat(shopState.h).forEach(function(h){
      if(!hairOwnedStyle(h,shopState))return;
      mirrorRows.push({label:(custom.hair===h?"现在 · ":"镜子 · ")+
          (h==="pony"?"扎马尾":h==="bun"?"扎丸子头":
           h==="short"?"散下来 · 短发":HAIR_NAME[h]),
        sub:custom.hair===h?"已经是这样了":"对着镜子换个发型",
        action:"hair:"+h});
    });
  mirrorRows.push({label:"镜子 · "+(custom.glasses?"摘下眼镜":"戴上眼镜"),
    sub:custom.glasses?"摘下来揉揉眼睛":"戴上，看得清了",
    action:"glasses"});
  mirrorRows.push({label:"镜子 · "+(custom.pack===false?"背上书包":
      (where==="home"?"书包放家里":"书包放宿舍")),
    sub:custom.pack===false?"背上出门":"放下，轻装出门",
    action:"pack"});
  /* A725 帽子戴摘 + 发色切换都在镜子前, 只列买过的 */
  CAP_DEFS.forEach(function(d){
    if(!capOwnedId(d.id,shopState))return;
    mirrorRows.push({label:(custom.cap===d.id?"现在 · 戴着":"镜子 · 戴上")+
        d.n,sub:custom.cap===d.id?"已经戴着了":"对着镜子戴上",
      action:"cap:"+d.id});
  });
  if(custom.cap)mirrorRows.push({label:"镜子 · 摘下帽子",
    sub:"帽子挂衣柜边上",action:"cap:none"});
  DYE_DEFS.forEach(function(d){
    if(!dyeOwnedC(d.c,shopState))return;
    mirrorRows.push({label:(custom.hairC===d.c?"现在 · ":"镜子 · 发色 ")+d.n,
      sub:custom.hairC===d.c?"已经是这个发色":"换个发色看看",
      action:"dye:"+d.c});
  });
  mirrorRows.forEach(function(r){
    choices.push({label:r.label,sub:r.sub,fn:function(){
      var next=mirrorNext(custom,r.action,shopState);
      if(next){
        Object.keys(next).forEach(function(k){custom[k]=next[k]});
        if(typeof syncCustomUI==="function")syncCustomUI();
        applyAppearance();
        /* A725 换发型/戴帽子当天第一次, 对的圈子好感涨一点 */
        if(next.hair)lookGain("hair","艺术生");
        if(next.cap)lookGain("cap","体育生");
        chime([659]);   /* 反馈看面板里「现在 ·」那一行, 不攒 toast */
        if(window.__autoSave)window.__autoSave();
      }
      openWardrobe(where);   /* 还站在镜子前,接着调 */
    }});
  });
  choices.push({label:"想买新衣服 / 换个发型",
    sub:"过凤台路去对面服装店，校内没有超市",
    fn:function(){toast("买衣服去哪儿",
      "学校里没有超市。出东校门过凤台路往南，对面「服装 · 理发」店里衣架上挑、试衣镜前换装、理发椅在南边，试穿了再决定买不买。",true)}});
  choices.push({label:"先不换了",sub:"",fn:function(){}});
  showEvent(where==="home"?"回家换身衣服":"宿舍衣柜",
    (where==="home"?"推开家门，你的衣服都在衣柜里。没有校服，各穿各的，换哪身出门自己定。"
      :"你的衣服都在衣柜里。没有校服，各穿各的，今天穿哪身自己定。")+
    "<br><small>衣柜收集：衣服 "+shopCounts(shopState).o+"/"+shopCounts(shopState).oMax+
    " 身 · 发型 "+shopCounts(shopState).h+"/"+shopCounts(shopState).hMax+
    " 款 · 发色 "+shopCounts(shopState).c+"/"+shopCounts(shopState).cMax+
    " · 帽子 "+shopCounts(shopState).a+"/"+shopCounts(shopState).aMax+
    "。换上的颜色绑骨主角也跟着变，书包颜色也跟着这身走。"+
    "衣柜边有镜子：换发型发色、戴摘帽子眼镜、背放书包都在这儿调"+
    (custom.hair!=="buzz"&&custom.hair!=="middle"?"。":
      "；寸头/中分是剪出来的，想换发型去校门外理发。")+"</small>",
    choices);
}
/* 校门外逛街 (A724/A725): 学校没有校园超市 (用户确认, 红线),
   买衣服理发只能出东校门——凤台路边逛一圈, 不编造具体店名
   店址。衣服整套卖、发型理发解锁、发色染发解锁、帽子整顶
   卖, 全都先试穿试戴 (真上身、店里镜子前转身看), 买下
   才进衣柜; 没买的出店门就换回原来的 (shopTryWatch),
   试穿不进存档。买下的穿进学校一直穿着——学校没校服,
   学生穿自己的衣服, 不自动脱、不自动换回, 直到玩家自己
   在衣柜或店里换 (A728 用户纠正)。钱是零花钱 (跑腿/生活费攒),
   余额不足明说还差多少, 已拥有不重复扣。目录共 16 身衣服/
   10 款发型/4 种发色/3 顶帽子, 按类逛、未拥有的便宜在前。 */
function shopTryInfo(){
  if(!__shopTry)return null;
  var t=__shopTry;
  if(t.kind==="outfit")return {name:OUTFIT_META[t.i].n,
    price:OUTFIT_META[t.i].price,owned:outfitOwnedIdx(t.i,shopState),
    unit:"身"};
  if(t.kind==="hair"){var d=HAIR_DEFS.filter(function(x){
    return x.id===t.h})[0];
    return {name:d.n,price:d.price,
      owned:hairOwnedStyle(t.h,shopState),unit:"个发型"}}
  if(t.kind==="dye"){var e=DYE_DEFS.filter(function(x){
    return x.c===t.c})[0];
    return {name:"染发 · "+e.n,price:e.price,
      owned:dyeOwnedC(t.c,shopState),unit:"种发色"}}
  var a=CAP_DEFS.filter(function(x){return x.id===t.a})[0];
  return {name:a.n,price:a.price,owned:capOwnedId(t.a,shopState),
    unit:"顶帽子"};
}
function shopTryName(){
  var info=shopTryInfo(); return info?info.name:"";
}
function shopRestoreTry(){
  if(!__shopTry)return;
  if(__shopTry.kind==="outfit")outfitIdx=__shopTry.prev;
  else if(__shopTry.kind==="hair")custom.hair=__shopTry.prev;
  else if(__shopTry.kind==="dye")custom.hairC=__shopTry.prev;
  else custom.cap=__shopTry.prev;
  __shopTry=null; applyAppearance();
}
/* 试穿认店门 (A728): 没付钱的试穿只能在店里看, 一出店门
   就换回原来的并明说——没买不能穿走。买下的不在这里管:
   学校没校服, 买的衣服/发型/帽子穿进校门一直穿着, 不
   自动脱、不自动换回, 玩家自己在衣柜或店里换才换。
   店面范围 SHOP_RECT (x172.5–182.5, z27–46), 门在西墙。 */
var __shopTryWatchT=0;
function shopTryWatch(dt){
  if(!__shopTry||typeof player==="undefined")return;
  __shopTryWatchT-=dt; if(__shopTryWatchT>0)return;
  __shopTryWatchT=.4;
  var p=player.position;
  var outShop=mode==="menu"||p.x<172.2||p.x>182.8||
    p.z<26.7||p.z>46.3||p.y>2.4;
  if(outShop){
    var name=shopTryName(); shopRestoreTry();
    if(mode!=="menu")toast("试穿的换回来了",
      "「"+name+"」还没付钱，没买的不能穿出店，已经换回原来的。买下就能一直穿着，穿进学校也不用换。",true);
  }
}
function shopSwatch(hex){
  return "<span style='display:inline-block;width:13px;height:13px;"+
    "border:1px solid rgba(255,255,255,.45);vertical-align:-2px;"+
    "margin-right:3px;background:#"+("00000"+hex.toString(16)).slice(-6)+
    "'></span>";
}
function shopBuyTry(){
  ensureShop(); ensureStats();
  if(!__shopTry){openShop();return}
  var info=shopTryInfo(), kind=__shopTry.kind, prev=__shopTry.prev;
  var plan=shopBuyPlan(stats.money,info.price,info.owned);
  if(!plan.ok){
    openShop(plan.why==="owned"?"这件已经是你的了，不用再付钱。":
      "钱不够：还差 ¥"+plan.short+"（手里 ¥"+Math.round(stats.money||0)+
      "）。跑腿送几单、或者等家里给生活费再来，试穿的先给你留着。");
    return;
  }
  stats.money=Math.max(0,(stats.money||0)-info.price);
  if(typeof campaign!=="undefined"&&campaign)campaign.money=stats.money;
  shopState.spent+=info.price;
  var gained=false;
  if(kind==="outfit"){
    shopState.o.push(__shopTry.i);
    var keep=__shopTry.i; __shopTry=null;
    gained=wearOutfitNow(keep,prev);   /* A725 好感认试穿前那身 */
  }else if(kind==="hair"){
    shopState.h.push(__shopTry.h); __shopTry=null;
    applyAppearance(); gained=lookGain("hair","艺术生");
  }else if(kind==="dye"){
    shopState.c.push(__shopTry.c); __shopTry=null;
    applyAppearance();
    if(typeof syncCustomUI==="function")syncCustomUI();
  }else{
    shopState.a.push(__shopTry.a); __shopTry=null;
    applyAppearance(); gained=lookGain("cap","体育生");
  }
  renderStats(); chime([659,880,1175]);
  if(typeof checkAch==="function")checkAch(true);
  if(window.__autoSave)window.__autoSave();
  var cnt=shopCounts(shopState);
  var allDone=cnt.o>=cnt.oMax&&cnt.h>=cnt.hMax&&
    cnt.c>=cnt.cMax&&cnt.a>=cnt.aMax;
  openShop("买下了 · "+info.name+"（¥"+info.price+"），手里还剩 ¥"+
    Math.round(stats.money||0)+"。"+
    (kind==="outfit"?"已经穿在身上，穿回学校也一直穿着，想换再去衣柜。":
     kind==="hair"?"发型是你的了，回学校也一直是这个头，想换去衣柜镜子前。":
     kind==="dye"?"发色是你的了，回学校也一直是这个色，想换去衣柜镜子前。":
     "帽子已经戴着了，戴回学校也一直戴着，想摘去衣柜镜子前。")+
    (gained?"风格对的圈子好感涨了一点。":"")+
    (allDone?"<br>衣服发型发色帽子全集齐了——这一世的衣柜满了。":""));
}
var __shopCat="outfit";
function openShop(note,cat){
  /* A727 试衣中买下/钱不够的回话落在试衣面板, 不再弹旧面板 */
  if(window.__mirrorFit){fitNote(note);return}
  if(mode==="menu"||paused)return;
  ensureShop(); ensureStats();
  if(cat)__shopCat=cat;
  var money=Math.round(stats.money||0), cnt=shopCounts(shopState);
  var choices=[];
  if(__shopTry){
    var info=shopTryInfo();
    choices.push({label:"买下这"+info.unit+" · "+info.name+" · ¥"+info.price,
      sub:money>=info.price?"付了就进衣柜，手里还剩 ¥"+(money-info.price):
        "钱不够，还差 ¥"+(info.price-money)+"（手里 ¥"+money+"）",
      fn:function(){shopBuyTry()}});
    choices.push({label:"在店里走两步看看",
      sub:"关掉面板在店里转视角看，没付钱的出店门就换回原来的",
      fn:function(){toast("试穿中 · "+info.name,
        "在店里走两步看看合不合身。定夺了回镜子前或收银台买下，买下的穿进学校一直穿着。",true)}});
    choices.push({label:"脱下，换回原来的",sub:"不买了",
      fn:function(){shopRestoreTry(); openShop("换回原来的了，再看看别的。")}});
  }
  /* 分类逛 (A725): 目录大了, 一列拉到底找不到东西 */
  [["outfit","衣服 "+cnt.o+"/"+cnt.oMax+" 身"],
   ["hair","发型发色 "+(cnt.h+cnt.c)+"/"+(cnt.hMax+cnt.cMax)+" 款"],
   ["cap","帽子 "+cnt.a+"/"+cnt.aMax+" 顶"],
   ["owned","已拥有"]].forEach(function(c){
    choices.push({label:(__shopCat===c[0]?"正在看 · ":"逛逛 · ")+c[1],
      sub:__shopCat===c[0]?"这一类在下面":"点开换一类逛",
      fn:function(){openShop(null,c[0])}});
  });
  function shortOf(price){return money<price?
    " · 还差 ¥"+(price-money):""}
  var _rowsBefore=choices.length;
  if(__shopCat==="outfit"||__shopCat==="owned"){
    var rows=OUTFIT_META.map(function(m,i){return {m:m,i:i}})
      .filter(function(r){return r.m.price&&
        (__shopCat!=="owned"||outfitOwnedIdx(r.i,shopState))});
    rows.sort(function(x,y){
      var xo=outfitOwnedIdx(x.i,shopState)?1:0,
          yo=outfitOwnedIdx(y.i,shopState)?1:0;
      return xo-yo||x.m.price-y.m.price;});
    rows.forEach(function(r){
      var m=r.m,i=r.i;
      var owned=outfitOwnedIdx(i,shopState),
          wearing=i===outfitIdx&&!__shopTry;
      var o=OUTFITS[i];
      choices.push({
        label:shopSwatch(o.jacket)+shopSwatch(o.pants)+shopSwatch(o.shoe)+
          m.n+(wearing?" · 身上这身":owned?" · 已拥有":" · ¥"+m.price),
        sub:m.sub+" · "+m.circle+"喜欢这风格"+
          (owned?" · 点一下换上":" · 先试穿再决定"+shortOf(m.price)),
        fn:function(){
          if(owned){
            if(__shopTry)shopRestoreTry();
            if(i===outfitIdx){openShop("这身已经穿在身上了。");return}
            var gained=wearOutfitNow(i); chime([659,880]);
            if(window.__autoSave)window.__autoSave();
            openShop("换上了 · "+m.n+"。"+m.say+(gained?"心情 +3。":""));
            return;
          }
          if(__shopTry)shopRestoreTry();
          __shopTry={kind:"outfit",i:i,prev:outfitIdx};
          outfitIdx=i; applyAppearance(); chime([784]);
          openShop("试穿中 · "+m.n+"，已经穿在你身上了。买下 ¥"+m.price+
            " 进衣柜、穿进学校一直穿着；没买的出店门就换回原来的。");
        }});
    });
  }
  if(__shopCat==="hair"||__shopCat==="owned"){
    HAIR_DEFS.slice().sort(function(x,y){
      return (hairOwnedStyle(x.id,shopState)?1:0)-
             (hairOwnedStyle(y.id,shopState)?1:0)||x.price-y.price;
    }).forEach(function(d){
      var owned=hairOwnedStyle(d.id,shopState);
      if(__shopCat==="owned"&&!owned)return;
      choices.push({
        label:"理发 · "+d.n+(custom.hair===d.id&&!__shopTry?" · 现在的发型":
          owned?" · 已解锁":" · ¥"+d.price),
        sub:d.who+" · "+d.sub+(owned?" · 点一下换上，衣柜镜子前也能换":
          " · 先试个样子再决定"+shortOf(d.price)),
        fn:function(){
          if(owned){
            if(__shopTry)shopRestoreTry();
            if(custom.hair===d.id){openShop("已经是这个发型了。");return}
            custom.hair=d.id; applyAppearance(); chime([659,880]);
            lookGain("hair","艺术生");
            if(window.__autoSave)window.__autoSave();
            openShop("换上了 · "+d.n+"。回宿舍对着镜子也能换。");
            return;
          }
          if(__shopTry)shopRestoreTry();
          __shopTry={kind:"hair",h:d.id,prev:custom.hair};
          custom.hair=d.id; applyAppearance(); chime([784]);
          openShop("试个样子 · "+d.n+"，已经在你头上了。买下 ¥"+d.price+
            " 解锁、回学校一直是这个头；没买的出店门就换回原来的。");
        }});
    });
    DYE_DEFS.forEach(function(d){
      var owned=dyeOwnedC(d.c,shopState);
      if(__shopCat==="owned"&&!owned)return;
      choices.push({
        label:shopSwatch(d.c)+"染发 · "+d.n+
          (custom.hairC===d.c&&!__shopTry?" · 现在的发色":
           owned?" · 已解锁":" · ¥"+d.price),
        sub:d.sub+(owned?" · 点一下换上，衣柜镜子前也能换":
          " · 先试个颜色再决定"+shortOf(d.price)),
        fn:function(){
          if(owned){
            if(__shopTry)shopRestoreTry();
            if(custom.hairC===d.c){openShop("已经是这个发色了。");return}
            custom.hairC=d.c; applyAppearance(); chime([659,880]);
            if(typeof syncCustomUI==="function")syncCustomUI();
            if(window.__autoSave)window.__autoSave();
            openShop("换上了 · "+d.n+"。回宿舍对着镜子也能换。");
            return;
          }
          if(__shopTry)shopRestoreTry();
          __shopTry={kind:"dye",c:d.c,prev:custom.hairC};
          custom.hairC=d.c; applyAppearance(); chime([784]);
          openShop("试个颜色 · "+d.n+"，已经染上了。买下 ¥"+d.price+
            " 解锁、回学校一直是这个色；没买的出店门就换回原来的。");
        }});
    });
  }
  if(__shopCat==="cap"||__shopCat==="owned"){
    CAP_DEFS.forEach(function(d){
      var owned=capOwnedId(d.id,shopState);
      if(__shopCat==="owned"&&!owned)return;
      choices.push({
        label:shopSwatch(d.c)+d.n+
          (custom.cap===d.id&&!__shopTry?" · 戴着呢":
           owned?" · 已拥有":" · ¥"+d.price),
        sub:d.sub+(owned?" · 点一下戴上，衣柜镜子前也能戴摘":
          " · 先试戴再决定"+shortOf(d.price)),
        fn:function(){
          if(owned){
            if(__shopTry)shopRestoreTry();
            if(custom.cap===d.id){openShop("这顶已经戴着了。");return}
            custom.cap=d.id; applyAppearance(); chime([659,880]);
            lookGain("cap","体育生");
            if(window.__autoSave)window.__autoSave();
            openShop("戴上了 · "+d.n+"。回宿舍对着镜子也能摘。");
            return;
          }
          if(__shopTry)shopRestoreTry();
          __shopTry={kind:"cap",a:d.id,prev:custom.cap||null};
          custom.cap=d.id; applyAppearance(); chime([784]);
          openShop("试戴中 · "+d.n+"，已经在你头上了。买下 ¥"+d.price+
            " 进衣柜、戴回学校一直戴着；没买的出店门就换回原来的。");
        }});
    });
    if(custom.cap&&!__shopTry)choices.push({label:"摘下帽子",
      sub:"帽子先收起来",fn:function(){
        custom.cap=null; applyAppearance(); chime([659]);
        if(window.__autoSave)window.__autoSave();
        openShop("帽子摘下来了。");}});
  }
  if(__shopCat==="owned"&&choices.length===_rowsBefore)
    choices.push({label:"还什么都没买",sub:"去衣服/发型发色/帽子那几类逛逛",
      fn:function(){openShop(null,"outfit")}});
  choices.push({label:"逛完了，回学校",
    sub:__shopTry?"试穿的先脱下换回原来的":"",
    fn:function(){if(__shopTry)shopRestoreTry()}});
  showEvent("校门外 · 逛街买衣服",
    "出了东校门，凤台路边逛一圈：衣服整套卖，旁边能理发染发，还有帽子。"+
    "学校里没有超市，添衣服换发型都得出来买。<br>"+
    "手里 <b style='color:#f2c94c'>¥"+money+"</b> · 衣服 "+cnt.o+"/"+cnt.oMax+
    " 身 · 发型 "+cnt.h+"/"+cnt.hMax+" 款 · 发色 "+cnt.c+"/"+cnt.cMax+
    " · 帽子 "+cnt.a+"/"+cnt.aMax+" 顶"+
    (cnt.spent?" · 累计花出 ¥"+cnt.spent:"")+
    "<br><small>点一件先试穿试戴，真上身；买下才进衣柜、穿进学校一直穿着，"+
    "没买的出店门就换回原来的。钱不够就先跑腿攒几单。</small>"+
    (note?"<br><b style='color:#ffe2a0'>"+note+"</b>":""),
    choices);
}
/* ============ A727 真店面 + 试衣镜实时换装 ============
   用户真机纠正: 恶霸鲁尼服装店是真实店面, 能站在镜子前
   实时换衣服看。旧版出东校门开面板浏览试穿, 不够。
   现在凤台路东侧真有一间无名「服装 · 理发」店 (不编店名,
   校内无超市无校服红线不变): 推门进去, 衣架上挂着目录
   里 16 身衣服、收银台有人、试衣镜/理发椅/帽子架都是
   真场景。走到镜子前互动, 人站到镜前, 镜子里是镜像克隆
   人物 (反射位置/朝向/左右关节互换, 手机不做真反射渲染),
   点一件衣服真人镜中人同步换装, 能转身、靠近退后看。
   宿舍衣柜全身镜同一套。买下/钱不够差多少/已拥有/试穿
   不进存档; A728 起没买的出店门换回、买下的穿进学校
   一直穿着不自动脱 (学校没校服)。 */
var SHOP_RECT={x1:172.5,x2:182.5,z1:27,z2:46,doorZ:36.5};
/* 镜子表: m 镜面中心, n 法线 (指向人站的一侧), spot 站位,
   face 面朝镜子的 rotation.y, cam 试衣机位 (yaw/pitch/dist) */
var MIRRORS=[
 {id:"fit",ctx:"store",mx:182.28,mz:36.5,nx:-1,nz:0,w:1.7,h:2.05,y0:.12,
  spot:[180.95,36.5],face:Math.PI/2,camYaw:-2.03,camPitch:.14,camDist:4.6,maxD:1.6,
  title:"试衣镜"},
 {id:"barber1",ctx:"store",mx:182.28,mz:41.3,nx:-1,nz:0,w:1.05,h:1.5,y0:.78,
  spot:[180.95,41.3],face:Math.PI/2,camYaw:-2.03,camPitch:.16,camDist:4.2,maxD:1.6,
  title:"理发镜"},
 {id:"barber2",ctx:"store",mx:182.28,mz:43.9,nx:-1,nz:0,w:1.05,h:1.5,y0:.78,
  spot:[180.95,43.9],face:Math.PI/2,camYaw:-2.03,camPitch:.16,camDist:4.2,maxD:1.6,
  title:"理发镜"},
 {id:"dorm",ctx:"dorm",mx:1.85,mz:433.05,nx:0,nz:-1,w:1.15,h:1.95,y0:.08,
  spot:[1.85,432.25],face:0,camYaw:2.78,camPitch:.15,camDist:2.9,maxD:.85,
  title:"宿舍衣柜镜"},
 {id:"home",ctx:"home",mx:182.28,mz:57,nx:-1,nz:0,w:1.15,h:1.95,y0:.08,
  spot:[180.95,57],face:Math.PI/2,camYaw:-2.03,camPitch:.15,camDist:3.4,maxD:.95,
  title:"家里衣柜镜"}];
function mirrorById(id){
  for(var i=0;i<MIRRORS.length;i++)if(MIRRORS[i].id===id)return MIRRORS[i];
  return MIRRORS[0];
}
/*__mirrorPureStart*/
/* 镜面反射纯逻辑 (可单测): 人在镜前 d 米, 镜像在镜后 d 米,
   沿镜面方向位置不变; 朝向同样反射。 */
function mirrorReflect(px,pz,m){
  var dx=px-m.mx,dz=pz-m.mz,d=dx*m.nx+dz*m.nz;
  var tx=-m.nz,tz=m.nx;
  return {x:px-2*d*m.nx,z:pz-2*d*m.nz,d:d,t:dx*tx+dz*tz};
}
function mirrorFaceRy(ry,m){
  var fx=Math.sin(ry),fz=Math.cos(ry),d=fx*m.nx+fz*m.nz;
  return Math.atan2(fx-2*d*m.nx,fz-2*d*m.nz);
}
/* 镜像关节左右互换表: 镜子里左手是真人右手 */
var MIRROR_JOINTS=[["armL","armR"],["armR","armL"],
 ["elbowL","elbowR"],["elbowR","elbowL"],
 ["legL","legR"],["legR","legL"],
 ["kneeL","kneeR"],["kneeR","kneeL"],
 ["ankleL","ankleR"],["ankleR","ankleL"],
 ["hips","hips"],["torso","torso"],["head","head"]];
/*__mirrorPureEnd*/
var __mirrorClone=null,__mirrorSig="",__mirrorOn=null;
function mirrorLookSig(){
  return [outfitIdx,custom.hair,custom.hairC,custom.cap||"",
    custom.glasses?1:0,custom.pack===false?0:1,custom.h,identity].join("|");
}
function hideCoatForFit(g){
  if(!g||!g.userData)return;
  (g.userData.coatParts||[]).forEach(function(m){m.visible=false});
  (g.userData.scarfParts||[]).forEach(function(m){m.visible=false});
}
function ensureMirrorClone(){
  var sig=mirrorLookSig();
  if(__mirrorClone&&sig===__mirrorSig)return __mirrorClone;
  if(__mirrorClone){
    scene.remove(__mirrorClone);
    if(window.__clothPeople)window.__clothPeople=
      window.__clothPeople.filter(function(g){return g!==__mirrorClone});
    disposeObjectTree(__mirrorClone,null);
  }
  __mirrorSig=sig;
  __mirrorClone=person(lookFrom(custom,outfitIdx,identity));
  if(window.__clothPeople)window.__clothPeople=
    window.__clothPeople.filter(function(g){return g!==__mirrorClone});
  __mirrorClone.traverse(function(o){
    o.castShadow=false;o.receiveShadow=false;
    if(o.isSprite)o.visible=false;   /* 名牌不进镜子 */
  });
  if(__mirrorClone.children[0])__mirrorClone.children[0].visible=false;
  if(__mirrorClone.userData.phone)__mirrorClone.userData.phone.visible=false;
  if(__mirrorClone.userData.phoneL)__mirrorClone.userData.phoneL.visible=false;
  if(__mirrorClone.userData.umbrella)__mirrorClone.userData.umbrella.visible=false;
  hideCoatForFit(__mirrorClone);
  __mirrorClone.visible=false;
  return __mirrorClone;
}
function syncMirrorClone(m){
  var c=ensureMirrorClone(),p=player.position;
  var r=mirrorReflect(p.x,p.z,m);
  c.position.set(r.x,p.y,r.z);
  c.rotation.y=mirrorFaceRy(player.rotation.y,m);
  var u=player.userData,v=c.userData;
  MIRROR_JOINTS.forEach(function(pr){
    var s=u[pr[0]],d=v[pr[1]];
    if(!s||!d)return;
    d.rotation.set(s.rotation.x,-s.rotation.y,-s.rotation.z);
  });
  if(u.hips&&v.hips)v.hips.position.set(
    -u.hips.position.x,u.hips.position.y,u.hips.position.z);
  if(u.torso&&v.torso)v.torso.position.copy(u.torso.position);
  if(u.head&&v.head)v.head.position.copy(u.head.position);
  c.visible=true; __mirrorOn=m.id;
}
/* 每帧: 试衣中认选定镜子; 平时走过镜子也照得见自己 */
function mirrorTick(dt){
  if(typeof player==="undefined"||mode==="menu"){
    if(__mirrorClone)__mirrorClone.visible=false;
    return;
  }
  var fit=window.__mirrorFit;
  if(fit){
    if(paused||__anyOverlayOpen()){closeFit(true);return}
    if(__fitTurn)player.rotation.y+=__fitTurn*dt*2.0;
    syncMirrorClone(fit.mirror);
    return;
  }
  var p=player.position,best=null,bd=1e9;
  for(var i=0;i<MIRRORS.length;i++){
    var m=MIRRORS[i],r=mirrorReflect(p.x,p.z,m);
    if(r.d<.25||r.d>(m.maxD||1.6))continue;
    if(Math.abs(r.t)>m.w/2+1.1)continue;
    if(Math.abs(p.y-(m.ctx==="dorm"?0:0))>2.4)continue;
    if(r.d<bd){bd=r.d;best=m}
  }
  if(best)syncMirrorClone(best);
  else if(__mirrorClone){__mirrorClone.visible=false;__mirrorOn=null}
}
window.__mirrorTick=mirrorTick;
window.__closeFit=function(){closeFit(true)};

/* ---------- 试衣状态与面板 (不暂停世界) ---------- */
var __fitTurn=0,__fitMsg="";
window.__mirrorFit=null;
function fitCats(ctx){
  return (ctx==="dorm"||ctx==="home")
    ?[["outfit","衣柜"],["mirror","镜子"]]
    :[["outfit","衣服"],["hair","发型"],["dye","发色"],["cap","帽子"]];
}
function openFit(ctx,cat,mirrorId){
  if(mode==="menu"||paused)return;
  ensureShop(); ensureStats();
  if((ctx==="dorm"||ctx==="home")&&__shopTry)shopRestoreTry();
  var m=mirrorById(mirrorId||(ctx==="dorm"?"dorm":ctx==="home"?"home":"fit"));
  if(pose){pose=null;player.userData.hips.rotation.x=0;
    player.userData.head.rotation.x=0}
  var prev=window.__mirrorFit;
  window.__mirrorFit={ctx:ctx,cat:cat||"outfit",mirror:m,
    prevCamMode:prev?prev.prevCamMode:camMode,
    prevPitch:prev?prev.prevPitch:pitch,
    prevCamDist:prev?prev.prevCamDist:camDist,
    dist:Math.hypot(m.spot[0]-m.mx,m.spot[1]-m.mz)};
  player.position.x=m.spot[0]; player.position.z=m.spot[1];
  player.position.y=0; player.rotation.y=m.face;
  moveVel.x=0; moveVel.z=0;
  camMode=0; yaw=m.camYaw; if(typeof camYaw!=="undefined")camYaw=yaw;
  pitch=m.camPitch; camDist=m.camDist;
  document.body.classList.add("fitting");
  $("fitPanel").classList.remove("hidden");
  $("fitTitle").textContent=m.title;
  hideCoatForFit(player);
  if(typeof rigTrial!=="undefined"&&rigTrial.on&&
     typeof __rigShowProcedural==="function")__rigShowProcedural(true);
  ensureMirrorClone(); syncMirrorClone(m);
  __fitMsg=(ctx==="dorm"||ctx==="home")
    ?"站在衣柜镜前，点哪件穿哪件，镜子里同步变。"
    :"站在镜子前，点一件就穿上身，镜子里同步变。买下才进衣柜。";
  renderFit();
  chime([659]);
}
function closeFit(silent){
  var fit=window.__mirrorFit; if(!fit)return;
  window.__mirrorFit=null; __fitTurn=0;
  document.body.classList.remove("fitting");
  $("fitPanel").classList.add("hidden");
  camMode=fit.prevCamMode; pitch=fit.prevPitch; camDist=fit.prevCamDist;
  if(typeof applyClothSeason==="function")
    applyClothSeason(player,window.__clothSeason);
  if(typeof rigTrial!=="undefined"&&rigTrial.on&&
     typeof __rigShowProcedural==="function")
    __rigShowProcedural(!!pose);
  if(!silent&&__shopTry){
    var info=shopTryInfo();
    toast("试穿中 · "+info.name,
      "还没付钱（¥"+info.price+"）。在店里走走看看，定夺了回镜子前或收银台买下；没买的出店门就换回原来的，买下的穿进学校一直穿着。",true);
  }
}
/* 换装后真人/镜中人同步: applyAppearance 末尾回调这里 */
window.__fitAfterAppearance=function(){
  if(!window.__mirrorFit)return;
  hideCoatForFit(player);
  ensureMirrorClone(); syncMirrorClone(window.__mirrorFit.mirror);
};
function fitNote(msg){__fitMsg=msg||"";renderFit()}
/* 摇杆/键盘: 左右转身, 前后靠近退后镜子 (06b 输入处调用) */
window.__fitInput=function(ix,iz,dt){
  var fit=window.__mirrorFit; if(!fit)return;
  player.rotation.y-=ix*dt*2.3;
  fit.dist=Math.max(.48,Math.min(fit.mirror.maxD||1.35,fit.dist+iz*dt*1.05));
  var m=fit.mirror;
  player.position.x=m.mx+m.nx*fit.dist;
  player.position.z=m.mz+m.nz*fit.dist;
  player.position.y=0;
  moveVel.x=0; moveVel.z=0;
};
function fitSw(hex){
  return "<span class='fit-sw' style='background:#"+
    ("00000"+hex.toString(16)).slice(-6)+"'></span>";
}
function renderFit(){
  var fit=window.__mirrorFit; if(!fit)return;
  ensureShop(); ensureStats();
  var money=Math.round(stats.money||0),cnt=shopCounts(shopState);
  $("fitMoney").textContent=fit.ctx==="store"
    ?"手里 ¥"+money:"衣服 "+cnt.o+"/"+cnt.oMax+" 身";
  var tabs=$("fitTabs"); tabs.innerHTML="";
  fitCats(fit.ctx).forEach(function(c){
    var b=document.createElement("button");
    b.textContent=c[1]; b.className=fit.cat===c[0]?"sel":"";
    b.onclick=function(){fit.cat=c[0];renderFit();chime([587])};
    tabs.appendChild(b);
  });
  var list=$("fitList"); list.innerHTML="";
  function row(html,sub,priceHtml,cls,fn){
    var b=document.createElement("button");
    b.className="fit-item"+(cls?" "+cls:"");
    b.innerHTML="<span>"+html+(sub?"<small>"+sub+"</small>":"")+
      "</span><span class='fit-price"+
      (/已|身上|现在|戴着/.test(priceHtml)?" owned":"")+"'>"+
      priceHtml+"</span>";
    b.onclick=fn; list.appendChild(b); return b;
  }
  function shortTx(price){return money<price?"还差 ¥"+(price-money):""}
  if(fit.cat==="outfit"){
    var idx=OUTFIT_META.map(function(m,i){return i}).filter(function(i){
      return fit.ctx!=="store"?outfitOwnedIdx(i,shopState):true});
    idx.sort(function(a,b){
      var ao=outfitOwnedIdx(a,shopState)?0:1,
          bo=outfitOwnedIdx(b,shopState)?0:1;
      return ao-bo||((OUTFIT_META[a].price||0)-(OUTFIT_META[b].price||0))});
    idx.forEach(function(i){
      var m=OUTFIT_META[i],o=OUTFITS[i],
          owned=outfitOwnedIdx(i,shopState),
          trying=__shopTry&&__shopTry.kind==="outfit"&&__shopTry.i===i,
          wearing=i===outfitIdx&&!trying;
      row(fitSw(o.jacket)+fitSw(o.pants)+fitSw(o.shoe)+m.n,
        m.sub+" · "+m.circle+"喜欢这风格",
        trying?"试穿中":wearing?"身上这身":owned?"已拥有":
          "¥"+m.price+(shortTx(m.price)?"<br>"+shortTx(m.price):""),
        trying?"sel":wearing?"wearing":"",
        function(){fitPickOutfit(i)});
    });
  }else if(fit.cat==="hair"){
    HAIR_DEFS.slice().sort(function(a,b){
      return (hairOwnedStyle(a.id,shopState)?0:1)-
             (hairOwnedStyle(b.id,shopState)?0:1)||a.price-b.price;
    }).forEach(function(d){
      var owned=hairOwnedStyle(d.id,shopState),
          trying=__shopTry&&__shopTry.kind==="hair"&&__shopTry.h===d.id,
          wearing=custom.hair===d.id&&!trying;
      row(d.n,d.who+" · "+d.sub,
        trying?"试个样子":wearing?"现在的发型":owned?"已解锁":
          "¥"+d.price+(shortTx(d.price)?"<br>"+shortTx(d.price):""),
        trying?"sel":wearing?"wearing":"",
        function(){fitPickHair(d)});
    });
  }else if(fit.cat==="dye"){
    DYE_DEFS.forEach(function(d){
      var owned=dyeOwnedC(d.c,shopState),
          trying=__shopTry&&__shopTry.kind==="dye"&&__shopTry.c===d.c,
          wearing=custom.hairC===d.c&&!trying;
      row(fitSw(d.c)+"染发 · "+d.n,d.sub,
        trying?"试个颜色":wearing?"现在的发色":owned?"已解锁":
          "¥"+d.price+(shortTx(d.price)?"<br>"+shortTx(d.price):""),
        trying?"sel":wearing?"wearing":"",
        function(){fitPickDye(d)});
    });
  }else if(fit.cat==="cap"){
    CAP_DEFS.forEach(function(d){
      var owned=capOwnedId(d.id,shopState),
          trying=__shopTry&&__shopTry.kind==="cap"&&__shopTry.a===d.id,
          wearing=custom.cap===d.id&&!trying;
      row(fitSw(d.c)+d.n,d.sub,
        trying?"试戴中":wearing?"戴着呢":owned?"已拥有":
          "¥"+d.price+(shortTx(d.price)?"<br>"+shortTx(d.price):""),
        trying?"sel":wearing?"wearing":"",
        function(){fitPickCap(d)});
    });
    if(custom.cap&&!__shopTry)
      row("摘下帽子","帽子先收起来","","",function(){
        custom.cap=null;applyAppearance();chime([659]);
        if(window.__autoSave)window.__autoSave();
        fitNote("帽子摘下来了，镜子里看得见。")});
  }else if(fit.cat==="mirror"){
    if(custom.hair==="buzz"||custom.hair==="middle")
      row("发型","寸头/中分是剪出来的，宿舍镜子前变不回去——去凤台路对面理发","","",
        function(){fitNote("想换发型，出东校门过凤台路，服装店里有理发椅。")});
    else ["pony","bun","short"].concat(shopState.h).forEach(function(h){
      if(!hairOwnedStyle(h,shopState))return;
      var wearing=custom.hair===h;
      row(h==="pony"?"扎马尾":h==="bun"?"扎丸子头":
          h==="short"?"散下来 · 短发":HAIR_NAME[h],
        wearing?"已经是这样了":"对着镜子换个发型",
        wearing?"现在":"",wearing?"wearing":"",
        function(){fitMirrorAction("hair:"+h)});
    });
    DYE_DEFS.forEach(function(d){
      if(!dyeOwnedC(d.c,shopState))return;
      var wearing=custom.hairC===d.c;
      row(fitSw(d.c)+"发色 · "+d.n,wearing?"已经是这个发色":"换个发色看看",
        wearing?"现在":"",wearing?"wearing":"",
        function(){fitMirrorAction("dye:"+d.c)});
    });
    CAP_DEFS.forEach(function(d){
      if(!capOwnedId(d.id,shopState))return;
      var wearing=custom.cap===d.id;
      row(fitSw(d.c)+"戴上"+d.n,wearing?"已经戴着了":"对着镜子戴上",
        wearing?"戴着呢":"",wearing?"wearing":"",
        function(){fitMirrorAction("cap:"+d.id)});
    });
    if(custom.cap)row("摘下帽子","帽子挂衣柜边上","","",
      function(){fitMirrorAction("cap:none")});
    row(custom.glasses?"摘下眼镜":"戴上眼镜",
      custom.glasses?"摘下来揉揉眼睛":"戴上，看得清了","","",
      function(){fitMirrorAction("glasses")});
    row(custom.pack===false?"背上书包":(fit.ctx==="home"?"书包放家里":"书包放宿舍"),
      custom.pack===false?"背上出门":"放下，轻装出门","","",
      function(){fitMirrorAction("pack")});
  }
  /* 底部: 试穿定夺 / 选中说明 */
  var buy=$("fitBuy"),off=$("fitTakeOff"),sel=$("fitSel");
  if(__shopTry&&fit.ctx==="store"){
    var info=shopTryInfo();
    sel.innerHTML="<b>试穿中 · "+info.name+"</b> ¥"+info.price+
      (money>=info.price?" · 买下手里还剩 ¥"+(money-info.price):
        " · <b>钱不够，还差 ¥"+(info.price-money)+"</b>")+
      (__fitMsg?"<br>"+__fitMsg:"");
    buy.textContent="买下 · ¥"+info.price;
    buy.className=money>=info.price?"":"short";
    buy.classList.remove("hidden"); off.classList.remove("hidden");
  }else{
    sel.innerHTML=__fitMsg||"";
    buy.classList.add("hidden"); off.classList.add("hidden");
  }
}
function fitPickOutfit(i){
  var m=OUTFIT_META[i];
  if(outfitOwnedIdx(i,shopState)){
    if(__shopTry)shopRestoreTry();
    if(i===outfitIdx){fitNote("这身已经穿在身上了，镜子里就是它。");return}
    var gained=wearOutfitNow(i); chime([659,880]);
    if(window.__autoSave)window.__autoSave();
    fitNote("换上了 · "+m.n+"。"+m.say+(gained?"心情 +3。":""));
    return;
  }
  if(__shopTry)shopRestoreTry();
  __shopTry={kind:"outfit",i:i,prev:outfitIdx};
  outfitIdx=i; applyAppearance(); chime([784]);
  fitNote("试穿中 · "+m.n+"，转个身看看背面。买下 ¥"+m.price+" 进衣柜。");
}
function fitPickHair(d){
  if(hairOwnedStyle(d.id,shopState)){
    if(__shopTry)shopRestoreTry();
    if(custom.hair===d.id){fitNote("已经是这个发型了。");return}
    custom.hair=d.id; applyAppearance(); chime([659,880]);
    lookGain("hair","艺术生");
    if(window.__autoSave)window.__autoSave();
    fitNote("换上了 · "+d.n+"。回宿舍对着镜子也能换。");
    return;
  }
  if(__shopTry)shopRestoreTry();
  __shopTry={kind:"hair",h:d.id,prev:custom.hair};
  custom.hair=d.id; applyAppearance(); chime([784]);
  fitNote("试个样子 · "+d.n+"，已经在你头上了。买下 ¥"+d.price+" 解锁。");
}
function fitPickDye(d){
  if(dyeOwnedC(d.c,shopState)){
    if(__shopTry)shopRestoreTry();
    if(custom.hairC===d.c){fitNote("已经是这个发色了。");return}
    custom.hairC=d.c; applyAppearance(); chime([659,880]);
    if(typeof syncCustomUI==="function")syncCustomUI();
    if(window.__autoSave)window.__autoSave();
    fitNote("换上了 · "+d.n+"。回宿舍对着镜子也能换。");
    return;
  }
  if(__shopTry)shopRestoreTry();
  __shopTry={kind:"dye",c:d.c,prev:custom.hairC};
  custom.hairC=d.c; applyAppearance(); chime([784]);
  fitNote("试个颜色 · "+d.n+"，已经染上了。买下 ¥"+d.price+" 解锁。");
}
function fitPickCap(d){
  if(capOwnedId(d.id,shopState)){
    if(__shopTry)shopRestoreTry();
    if(custom.cap===d.id){fitNote("这顶已经戴着了。");return}
    custom.cap=d.id; applyAppearance(); chime([659,880]);
    lookGain("cap","体育生");
    if(window.__autoSave)window.__autoSave();
    fitNote("戴上了 · "+d.n+"。回宿舍对着镜子也能摘。");
    return;
  }
  if(__shopTry)shopRestoreTry();
  __shopTry={kind:"cap",a:d.id,prev:custom.cap||null};
  custom.cap=d.id; applyAppearance(); chime([784]);
  fitNote("试戴中 · "+d.n+"，已经在你头上了。买下 ¥"+d.price+" 进衣柜。");
}
function fitMirrorAction(action){
  /* A729 试穿中在镜子页换同类已拥有的 (发型/发色/帽子):
     先把没付钱的试穿换回, 不然试穿状态残留——之后点买下
     会付了钱却戴着镜子页选的那个, 点脱下又把镜子页的选择
     冲掉。眼镜/书包与试穿无关, 不动。 */
  if(__shopTry&&action&&
     ((__shopTry.kind==="hair"&&action.indexOf("hair:")===0)||
      (__shopTry.kind==="dye"&&action.indexOf("dye:")===0)||
      (__shopTry.kind==="cap"&&action.indexOf("cap:")===0)))
    shopRestoreTry();
  var next=mirrorNext(custom,action,shopState);
  if(!next){renderFit();return}
  Object.keys(next).forEach(function(k){custom[k]=next[k]});
  if(typeof syncCustomUI==="function")syncCustomUI();
  applyAppearance();
  if(next.hair)lookGain("hair","艺术生");
  if(next.cap)lookGain("cap","体育生");
  chime([659]);
  if(window.__autoSave)window.__autoSave();
  fitNote("镜子里已经变了，转个身看看。");
}
(function(){
  function hold(id,dir){
    var b=$(id); if(!b)return;
    b.addEventListener("pointerdown",function(e){
      e.preventDefault(); __fitTurn=dir});
    ["pointerup","pointerleave","pointercancel"].forEach(function(ev){
      b.addEventListener(ev,function(){
        if(__fitTurn===dir)__fitTurn=0})});
    b.addEventListener("click",function(){
      if(window.__mirrorFit)player.rotation.y+=dir*.5});
  }
  hold("fitTurnL",1); hold("fitTurnR",-1);
  $("fitBuy").onclick=function(){if(__shopTry)shopBuyTry()};
  $("fitTakeOff").onclick=function(){
    if(__shopTry){shopRestoreTry();fitNote("脱下换回原来的了，再看看别的。")}};
  $("fitDone").onclick=function(){closeFit()};
  $("fitClose").onclick=function(){closeFit()};
  /* Esc 关试衣不打开暂停; E 买下试穿不重复触发互动 */
  document.addEventListener("keydown",function(e){
    if(!window.__mirrorFit)return;
    var k=(e.key||"").toLowerCase();
    if(k==="escape"){e.stopPropagation();e.preventDefault();closeFit()}
    else if(k==="e"){e.stopPropagation();e.preventDefault();
      if(__shopTry)shopBuyTry()}
  },true);
})();

/* ---------- 凤台路东侧真店面 (无名店, 不编店名) ---------- */
var __shopNPCs=[],__shopLight=null;
function shopCol(x1,x2,z1,z2,h){
  colliders.push({x1:x1,x2:x2,z1:z1,z2:z2,h:h==null?3:h});
}
function mirrorSurface(m,parent,ox,oz){
  /* 镜面: 半透 pale 平面盖在腔体口, 镜像克隆在后面;
     框 + 顶部灯带, 镜面不写深度免得把克隆切掉 */
  var g=new THREE.Group(); (parent||scene).add(g);
  var cx=m.mx+(ox||0),cz=m.mz+(oz||0);
  var plane=new THREE.Mesh(new THREE.PlaneGeometry(m.w,m.h),
    new THREE.MeshBasicMaterial({color:0xcfe4ee,transparent:true,
      opacity:.16,depthWrite:false,side:THREE.DoubleSide}));
  plane.position.set(cx,m.y0+m.h/2,cz);
  plane.rotation.y=Math.atan2(m.nx,m.nz);
  plane.renderOrder=6; g.add(plane);
  var shine=new THREE.Mesh(new THREE.PlaneGeometry(m.w*.34,m.h*.92),
    new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,
      opacity:.07,depthWrite:false,side:THREE.DoubleSide}));
  shine.position.set(cx+m.nx*.012-(-m.nz)*m.w*.22,m.y0+m.h/2,
    cz+m.nz*.012-(m.nx)*m.w*.22);
  shine.rotation.y=Math.atan2(m.nx,m.nz); shine.rotation.z=.32;
  shine.renderOrder=7; g.add(shine);
  return g;
}
function buildClothingStore(){
  var g=new THREE.Group(); scene.add(g);
  var B=geoBatch(g);
  var wallOut=mat(0x9a6a52,.95),wallIn=mat(0xf0e6d4,.96),
      teal=mat(0x1e4a44,.7),dark=mat(0x2c3138,.8),
      wood=mat(0x9a7448,.85),woodD=mat(0x6d4c2e,.85),
      metal=mat(0x9aa0a6,.35),white=mat(0xf4f1e8,.6);
  function bx(m,w,h,d,x,y,z,rz,ry){B.box(m,w,h,d,x,y,z,rz||0,ry||0)}
  /* 地面: 店内木地板 + 门前铺装 */
  bx(mat(0xb08a5c,.9),10,.12,19,177.5,-.06,36.5);
  for(var fx=173;fx<182.4;fx+=.62)
    bx(mat(0x9a7448,.9),.03,.012,18.8,fx,.006,36.5);
  bx(mat(0x8f9296,.95),1.7,.08,19,171.65,-.04,36.5);
  /* 北/南/东墙 (东墙给三面镜子留腔体口) */
  bx(wallOut,10.3,3.6,.3,177.5,1.8,26.85);
  bx(wallIn,10,3.6,.08,177.5,1.8,27.04);
  bx(wallOut,10.3,3.6,.3,177.5,1.8,46.15);
  bx(wallIn,10,3.6,.08,177.5,1.8,45.96);
  [[27,35.55],[37.45,40.7],[41.9,43.3],[44.5,46]].forEach(function(s){
    bx(wallOut,.3,3.6,s[1]-s[0],182.5,1.8,(s[0]+s[1])/2);
    bx(wallIn,.08,3.6,s[1]-s[0],182.31,1.8,(s[0]+s[1])/2);
  });
  bx(wallIn,.08,1.35,1.9,182.31,2.925,36.5);          /* 试衣镜上口 */
  [41.3,43.9].forEach(function(z){
    bx(wallIn,.08,.78,1.2,182.31,.39,z);
    bx(wallIn,.08,1.25,1.2,182.31,2.975,z);
  });
  /* 镜子腔体: 暗背板+侧板+顶灯带, 镜像克隆站里面 */
  function cavity(zc,w,y0,y1){
    var back=mat(0x3a414c,.95);
    bx(back,.1,y1-y0+.3,w+.3,183.98,(y0+y1)/2,zc);
    bx(back,1.75,y1-y0+.3,.08,183.12,(y0+y1)/2,zc-w/2-.06);
    bx(back,1.75,y1-y0+.3,.08,183.12,(y0+y1)/2,zc+w/2+.06);
    bx(back,1.75,.08,w+.3,183.12,y1+.1,zc);
    bx(back,1.75,.06,w+.3,183.12,Math.max(.02,y0-.05),zc);
    var strip=new THREE.Mesh(new THREE.BoxGeometry(.07,.045,w*.92),
      new THREE.MeshBasicMaterial({color:0xfff2d8}));
    strip.position.set(182.62,y1-.04,zc); g.add(strip);
  }
  cavity(36.5,1.9,0,2.25); cavity(41.3,1.2,.68,2.35);
  cavity(43.9,1.2,.68,2.35);
  /* 西立面: 玻璃橱窗 + 门洞 + 门头招牌 + 雨棚 */
  bx(teal,.3,.5,8.6,172.5,.25,31.3); bx(teal,.3,.5,8.6,172.5,.25,41.7);
  bx(teal,.3,.72,19.3,172.5,3.24,36.5);
  [27.1,29.25,31.4,33.55,35.55,37.45,39.6,41.75,43.9,45.9].forEach(
    function(z){bx(dark,.16,2.42,.12,172.5,1.71,z)});
  var glassM=__stdMat({color:0xa8c8d8,transparent:true,opacity:.32,
    roughness:.1,metalness:.3,side:THREE.DoubleSide});
  [[27.15,35.5],[37.5,45.85]].forEach(function(s){
    var pane=new THREE.Mesh(new THREE.PlaneGeometry(s[1]-s[0],2.4),glassM);
    pane.position.set(172.5,1.7,(s[0]+s[1])/2);
    pane.rotation.y=Math.PI/2; g.add(pane);
  });
  var door=new THREE.Mesh(new THREE.BoxGeometry(.05,2.72,1.66),glassM);
  door.position.set(172.88,1.42,38.25); door.rotation.y=.14; g.add(door);
  bx(dark,.07,2.78,.08,172.82,1.42,37.48);
  bx(metal,.05,.5,.05,173.02,1.1,37.75);
  bx(mat(0x14403a,.65),.22,1.02,8.4,172.34,3.42,36.5);
  var sign=new THREE.Mesh(new THREE.PlaneGeometry(8.4,1.02),
    new THREE.MeshBasicMaterial({map:canvasTex(1024,128,function(c,W,H){
      c.fillStyle="#14403a";c.fillRect(0,0,W,H);
      c.fillStyle="#f4efe4";c.textAlign="center";
      c.font="900 62px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText("服 装 · 理 发",W/2,62);
      c.fillStyle="#e8c07a";
      c.font="600 30px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText("试 穿 · 理 发 · 染 发 · 帽 子",W/2,106);
    })}));
  sign.position.set(172.22,3.42,36.5); sign.rotation.y=-Math.PI/2; g.add(sign);
  bx(teal,1.5,.06,10.5,171.85,2.94,36.5,.26);
  /* 屋顶 + 天花 + 灯盘 */
  bx(mat(0x6d4c3a,.95),10.7,.28,19.7,177.5,3.74,36.5);
  bx(mat(0x8a5a44,.95),10.7,.34,.24,177.5,3.95,26.85);
  bx(mat(0x8a5a44,.95),10.7,.34,.24,177.5,3.95,46.15);
  var ceil=new THREE.Mesh(new THREE.BoxGeometry(10,.1,19),
    mat(0xf6f1e4,.96));
  ceil.position.set(177.5,3.56,36.5); ceil.castShadow=false; g.add(ceil);
  [[175.6,31],[179.4,31],[175.6,36.5],[179.4,42],[175.6,42]].forEach(
    function(p){
      var lp=new THREE.Mesh(new THREE.BoxGeometry(2.3,.045,.72),
        new THREE.MeshBasicMaterial({color:0xfff6e0}));
      lp.position.set(p[0],3.49,p[1]); g.add(lp);
    });
  __shopLight=new THREE.PointLight(0xffe8c8,55,23,1.7);
  __shopLight.position.set(177.5,3.05,36.5); g.add(__shopLight);
  /* 衣架: 北墙一排 + 中岛一排, 16 身目录衣服真挂着 */
  function garment(x,z,ry,o,price){
    var c=Math.cos(ry),s=Math.sin(ry);
    bx(mat(o.jacket,.92),.44,.92,.075,x,1.14,z,0,ry);
    bx(mat(o.pants,.94),.4,.5,.06,x-s*.01,.52,z-c*.01,0,ry);
    B.tube(metal,.012,x,1.62,z,x,1.74,z);
    bx(white,.13,.09,.012,x+s*.055,1.02,z+c*.055,0,ry);
  }
  B.tube(metal,.025,175.7,1.72,27.72,181.7,1.72,27.72);
  [175.7,178.7,181.7].forEach(function(x){
    B.tube(metal,.022,x,0,27.72,x,1.72,27.72)});
  bx(woodD,6.2,.06,.5,178.7,.24,27.72);
  for(var i=0;i<8;i++)
    garment(176.15+i*.73,27.74,0,OUTFITS[4+i],OUTFIT_META[4+i].price);
  B.tube(metal,.025,175,1.66,32.9,179.8,1.66,32.9);
  [175,177.4,179.8].forEach(function(x){
    B.tube(metal,.022,x,0,32.9,x,1.66,32.9);
    bx(dark,.5,.05,.7,x,.03,32.9)});
  bx(wood,5,.07,.78,177.4,.3,32.9);
  for(var j=0;j<8;j++)
    garment(175.35+j*.59,32.94,0,OUTFITS[12+j],OUTFIT_META[12+j].price);
  /* 叠放货架 (东墙北段) + 鞋架 */
  [0.45,0.95,1.45].forEach(function(y,si){
    bx(wood,.55,.05,3.2,181.95,y,29.6);
    for(var k=0;k<4;k++){
      var oo=OUTFITS[4+((si*4+k)%16)];
      bx(mat(oo.jacket,.95),.42,.16,.55,181.95,y+.11,28.5+k*.74);
      bx(mat(oo.pants,.95),.42,.1,.55,181.95,y+.24,28.5+k*.74);
    }
  });
  bx(woodD,.5,.05,2.6,181.98,.18,33.6);
  for(var sh=0;sh<5;sh++)
    bx(mat(OUTFITS[4+sh].shoe,.8),.34,.11,.2,181.98,.27,32.7+sh*.46);
  /* 橱窗模特两台 */
  [[173.7,34.1,0x8a2a24],[173.7,39.1,0x24304a]].forEach(function(mp){
    B.tube(metal,.03,mp[0],0,mp[1],mp[0],.72,mp[1]);
    bx(dark,.52,.05,.52,mp[0],.03,mp[1]);
    var torso=new THREE.Mesh(new THREE.CylinderGeometry(.17,.14,.62,12),
      mat(mp[2],.9));
    torso.position.set(mp[0],1.12,mp[1]); torso.scale.z=.62;
    torso.castShadow=true; g.add(torso);
    var head=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),
      mat(0xe8dcc8,.6));
    head.position.set(mp[0],1.62,mp[1]); g.add(head);
    shopCol(mp[0]-.32,mp[0]+.32,mp[1]-.32,mp[1]+.32,1.8);
  });
  /* 收银台 (西北) + 收银机/扫码枪/购物袋 */
  bx(woodD,1.9,1.02,.85,174.1,.51,29.65);
  bx(white,2.0,.06,.95,174.1,1.05,29.65);
  bx(dark,.42,.34,.05,173.7,1.32,29.5,0,.3);
  bx(mat(0x9fc0d8,.3),.38,.3,.02,173.68,1.32,29.54,0,.3);
  bx(dark,.3,.12,.36,174.55,1.14,29.7);
  bx(mat(0x2c6aa0,.6),.16,.3,.05,174.2,1.24,30.02);
  [[173.45,30.35,0xe8c07a],[173.8,30.4,0x8a2a24]].forEach(function(bg){
    bx(mat(bg[2],.95),.3,.42,.16,bg[0],.21,bg[1])});
  /* 试衣区: 地毯 + 两侧隔板 + 镜子 */
  bx(mat(0x7a3a34,.98),3.7,.025,2.5,180.35,.013,36.5);
  bx(wallIn,1.6,2.25,.09,181.55,1.13,35.42);
  bx(wallIn,1.6,2.25,.09,181.55,1.13,37.58);
  bx(woodD,.09,2.25,.09,180.78,1.13,35.42);
  bx(woodD,.09,2.25,.09,180.78,1.13,37.58);
  /* 理发区: 两把理发椅 + 台面瓶罐 + 等候长椅 + 帽子架 + 海报 */
  [41.3,43.9].forEach(function(z){
    bx(mat(0x3a3e46,.7),.62,.14,.6,181.15,.58,z);
    bx(mat(0x3a3e46,.7),.14,.78,.6,180.82,1.0,z);
    bx(dark,.5,.07,.09,181.15,.82,z-.36);
    bx(dark,.5,.07,.09,181.15,.82,z+.36);
    var base=new THREE.Mesh(new THREE.CylinderGeometry(.3,.34,.1,14),metal);
    base.position.set(181.15,.05,z); g.add(base);
    B.tube(metal,.045,181.15,.1,z,181.15,.52,z);
    bx(wood,.5,.06,1.15,182.02,.74,z);
  });
  bx(wood,.5,.06,3.9,182.02,.74,42.6);
  var bottleC=[0x2c6aa0,0xc96a8a,0x3c8a5c,0xe8a13a,0x6e2434,0x24304a];
  for(var bt=0;bt<9;bt++){
    var bot=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.2,9),
      mat(bottleC[bt%6],.4));
    bot.position.set(182.05,.87,40.95+bt*.41); g.add(bot);
  }
  bx(wood,3.0,.1,.55,177.6,.46,45.55);
  bx(dark,.08,.46,.5,176.3,.23,45.55); bx(dark,.08,.46,.5,178.9,.23,45.55);
  bx(wood,2.2,.06,.45,174.5,1.32,45.72);
  bx(wood,2.2,.06,.45,174.5,.82,45.72);
  CAP_DEFS.forEach(function(d,ci){
    var hx=173.85+ci*.65;
    var dome=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8,0,Math.PI*2,0,Math.PI/2),
      mat(d.c,.9));
    dome.position.set(hx,1.36,45.72); g.add(dome);
    bx(mat(d.c,.9),.3,.025,.2,hx,1.36,45.52);
  });
  var poster=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.15),
    new THREE.MeshBasicMaterial({map:canvasTex(512,352,function(c,W,H){
      c.fillStyle="#f6f1e2";c.fillRect(0,0,W,H);
      c.fillStyle="#14403a";c.fillRect(0,0,W,74);
      c.fillStyle="#f4efe4";c.textAlign="center";
      c.font="900 44px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText("理 发 · 染 发",W/2,52);
      c.fillStyle="#2c3138";
      c.font="700 40px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText("理发 ¥30 起",W/2,150);
      c.fillText("染发 ¥40 起",W/2,215);
      c.fillStyle="#8a2a24";
      c.font="600 30px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText("学生价 · 先试样子再决定",W/2,292);
    })}));
  poster.position.set(178.6,1.95,45.9); poster.rotation.y=Math.PI; g.add(poster);
  var priceTag=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.85),
    new THREE.MeshBasicMaterial({map:canvasTex(384,260,function(c,W,H){
      c.fillStyle="#f6f1e2";c.fillRect(0,0,W,H);
      c.fillStyle="#2c3138";c.textAlign="center";
      c.font="900 40px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText("整套卖",W/2,58);
      c.font="600 29px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText("上衣+裤子+鞋 ¥79 起",W/2,122);
      c.fillText("先试穿 · 镜子在里头",W/2,172);
      c.fillStyle="#8a2a24";
      c.fillText("买下才进衣柜",W/2,222);
    })}));
  priceTag.position.set(176.2,2.05,27.1); g.add(priceTag);
  /* 三面镜子表面 + 框 */
  MIRRORS.slice(0,3).forEach(function(m){
    mirrorSurface(m,g);
    bx(woodD,.07,m.h+.16,.09,m.mx+.02,m.y0+m.h/2,m.mz-m.w/2-.05);
    bx(woodD,.07,m.h+.16,.09,m.mx+.02,m.y0+m.h/2,m.mz+m.w/2+.05);
    bx(woodD,.07,.09,m.w+.2,m.mx+.02,m.y0+m.h+.05,m.mz);
    bx(woodD,.07,.09,m.w+.2,m.mx+.02,m.y0-.04,m.mz);
  });
  B.flush();
  /* 店员/理发师/顾客: 真人站在店里 */
  function shopPerson(opt,x,z,ry){
    var p=person(opt); p.position.set(x,0,z); p.rotation.y=ry;
    hideCoatForFit(p); __shopNPCs.push(p); return p;
  }
  shopPerson({kind:"jacket",jacket:0x1e4a44,inner:0xf2f0ea,pants:0x2c3138,
    pack:false,hairStyle:"bun",hair:0x241c18,h:1.66},174.1,28.72,0);
  shopPerson({kind:"tee",jacket:0x2c3138,print:0xe8c07a,pants:0x1d2026,
    pack:false,hairStyle:"crop",hair:0x30241c,h:1.76},180.15,42.6,-Math.PI/2);
  shopPerson({kind:"hoodie",jacket:0x7ab8d8,pants:0x5a6a82,
    pack:true,packC:0xc96a8a,hairStyle:"pony",pony:true,
    hair:0x4a3220,h:1.63},177.4,34.15,Math.PI);
  /* 碰撞: 墙/玻璃/货架/柜台/椅子/人 */
  shopCol(172.3,182.7,26.7,27.1); shopCol(172.3,182.7,45.9,46.3);
  shopCol(182.22,182.78,26.9,46.1);
  shopCol(172.3,172.72,26.9,35.58); shopCol(172.3,172.72,37.42,46.1);
  shopCol(172.62,173.15,37.42,39.05,2.8);
  shopCol(175.55,181.85,27.42,28.05,1.8);
  shopCol(174.85,179.95,32.5,33.3,1.75);
  shopCol(181.62,182.28,27.9,31.3,1.7);
  shopCol(181.68,182.28,32.25,34.95,1.0);
  shopCol(173.05,175.15,29.15,30.15,1.15);
  shopCol(180.72,182.35,35.34,35.5,2.3);
  shopCol(180.72,182.35,37.5,37.66,2.3);
  shopCol(180.68,181.62,40.88,41.72,1.5);
  shopCol(180.68,181.62,43.48,44.32,1.5);
  shopCol(181.72,182.3,40.6,44.6,1.0);
  shopCol(176,179.2,45.22,45.9,.8);
  shopCol(173.35,175.65,45.42,45.95,1.6);
  shopCol(173.78,174.42,28.4,29.05,1.8);
  shopCol(179.83,180.47,42.28,42.92,1.8);
  shopCol(177.08,177.72,33.83,34.47,1.8);
  mapRects.push({x:177.5,z:36.5,w:10,d:19,c:"#1e4a44",
    name:"服装 · 理发",h:3.9});
  addShelter(172.4,182.6,26.9,46.1,3.9);
  var lab=nameSprite("服装 · 理发",10,"#ffe2a0");
  lab.position.set(174.5,6.4,36.5); scene.add(lab); labelSprites.push(lab);
}
buildClothingStore();
function shopTick(dt){
  if(typeof player==="undefined")return;
  var d=Math.hypot(player.position.x-177.5,player.position.z-36.5);
  if(__shopLight)__shopLight.visible=d<70;
  if(d<26&&mode!=="menu"&&!paused)
    __shopNPCs.forEach(function(p){animatePerson(p,0,dt)});
}
window.__shopTick=shopTick;
/* 店内互动点 (currentAct 调用): 衣架/镜子/理发椅/帽子架/收银台 */
function shopActAt(){
  var p=player.position;
  if(p.x<171.8||p.x>183||p.z<26.2||p.z>46.8||p.y>2.4)return null;
  var zones=[
   {x:177.4,z:31.6,r:2.7,label:"衣架 · 挑衣服照镜子",
    fn:function(){openFit("store","outfit","fit")}},
   {x:180.2,z:36.5,r:2.3,label:"试衣镜 · 站镜子前换装",
    fn:function(){openFit("store","outfit","fit")}},
   {x:180.6,z:41.3,r:2.1,label:"理发椅 · 换发型发色",
    fn:function(){openFit("store","hair","barber1")}},
   {x:180.6,z:43.9,r:2.1,label:"理发椅 · 换发型发色",
    fn:function(){openFit("store","hair","barber2")}},
   {x:174.5,z:44.6,r:2.5,label:"帽子架 · 试戴帽子",
    fn:function(){openFit("store","cap","fit")}},
   {x:174.6,z:30.75,r:2.4,
    label:__shopTry?"收银台 · 结账（试穿的"+shopTryName()+" ¥"+
      shopTryInfo().price+"）":"收银台 · 问问店员",
    fn:function(){
      openFit("store",__shopTry?
        (__shopTry.kind==="outfit"?"outfit":__shopTry.kind):"outfit","fit");
      if(!__shopTry)fitNote("店员指了指里头：「衣服在衣架上，试衣镜在最里头；理发在南边两把椅子那儿。点一件先穿上身照镜子，买下再来我这儿结账。」");
    }}];
  var best=null,bd=1e9;
  zones.forEach(function(zn){
    var dd=Math.hypot(p.x-zn.x,p.z-zn.z);
    if(dd<zn.r&&dd<bd){bd=dd;best=zn}
  });
  return best?{label:best.label,kind:"settle",fn:best.fn}:null;
}

/* ============ A730 走读生家真房间 (对照恶霸鲁尼宿舍/家) ============
   旧版走读生出生在校门外、回家换装走面板。用户拍板全部做完:
   凤台路东侧、服装店南边一栋真房子 (不编小区名门牌), 推门
   进去: 北边卧室 (床/书桌/衣柜全身镜), 南边客厅厨房 (沙发/
   电视/餐桌/灶台冰箱), 爸妈早上晚上在家、白天上班不在。
   床晚上睡觉过天、书桌存档写题、衣柜镜实时换装同宿舍那套,
   出生点在卧室床边。走读生身份专属日常, 住校生也能推门参观
   (现实里串门), 但睡觉/衣柜只认自己家。 */
var HOME_RECT={x1:172.5,x2:182.5,z1:52,z2:68,doorZ:60};
var __homeNPCs=[],__homeLight=null;
function buildCommuterHome(){
  var g=new THREE.Group(); scene.add(g);
  var B=geoBatch(g);
  var wallOut=mat(0xb08a6a,.95),wallIn=mat(0xf2ead8,.96),
      dark=mat(0x2c3138,.8),wood=mat(0x9a7448,.85),
      woodD=mat(0x6d4c2e,.85),metal=mat(0x9aa0a6,.35),
      white=mat(0xf4f1e8,.6),fabric=mat(0x5a6a82,.98);
  function bx(m,w,h,d,x,y,z,rz,ry){B.box(m,w,h,d,x,y,z,rz||0,ry||0)}
  /* 地面: 木地板 + 门前铺装 + 入户垫 */
  bx(mat(0xb89468,.9),10,.12,16,177.5,-.06,60);
  for(var fx=173;fx<182.4;fx+=.62)
    bx(mat(0xa07c50,.9),.03,.012,15.8,fx,.006,60);
  bx(mat(0x8f9296,.95),1.7,.08,16,171.65,-.04,60);
  bx(mat(0x7a3a34,.98),1.5,.025,1.0,173.4,.013,60);
  /* 北/南墙, 东墙给衣柜镜留腔体口 (镜面 z57) */
  bx(wallOut,10.3,3.4,.3,177.5,1.7,51.85);
  bx(wallIn,10,3.4,.08,177.5,1.7,52.04);
  bx(wallOut,10.3,3.4,.3,177.5,1.7,68.15);
  bx(wallIn,10,3.4,.08,177.5,1.7,67.96);
  [[52,56.35],[57.65,68]].forEach(function(s){
    bx(wallOut,.3,3.4,s[1]-s[0],182.5,1.7,(s[0]+s[1])/2);
    bx(wallIn,.08,3.4,s[1]-s[0],182.31,1.7,(s[0]+s[1])/2);
  });
  bx(wallIn,.08,1.3,1.3,182.31,2.75,57);
  (function(){ /* 镜子腔体同服装店 */
    var back=mat(0x3a414c,.95);
    bx(back,.1,2.4,1.6,183.98,1.1,57);
    bx(back,1.75,2.4,.08,183.12,1.1,56.28);
    bx(back,1.75,2.4,.08,183.12,1.1,57.72);
    bx(back,1.75,.08,1.6,183.12,2.32,57);
    bx(back,1.75,.06,1.6,183.12,.02,57);
    var strip=new THREE.Mesh(new THREE.BoxGeometry(.07,.045,1.05),
      new THREE.MeshBasicMaterial({color:0xfff2d8}));
    strip.position.set(182.62,2.06,57); g.add(strip);
  })();
  /* 西立面: 窗 + 门洞 + 门牌「家」+ 雨棚 */
  bx(wallOut,.3,3.4,16.3,172.5,1.7,60);
  /* 门洞盖板手法: 西墙整面, 门洞处贴深色门扇半开, 碰撞留口 */
  var glassM=__stdMat({color:0xa8c8d8,transparent:true,opacity:.4,
    roughness:.12,metalness:.25,side:THREE.DoubleSide});
  [55,65].forEach(function(z){
    bx(dark,.1,1.5,2.2,172.36,1.85,z);
    var pane=new THREE.Mesh(new THREE.PlaneGeometry(2.0,1.3),glassM);
    pane.position.set(172.3,1.85,z); pane.rotation.y=-Math.PI/2; g.add(pane);
    bx(white,.08,.08,2.3,172.34,2.64,z);
    bx(white,.14,.07,2.3,172.3,1.06,z);
    bx(mat(0xc9b896,.95),.06,1.34,.5,172.42,1.85,z-1.28);
    bx(mat(0xc9b896,.95),.06,1.34,.5,172.42,1.85,z+1.28);
  });
  bx(mat(0x5a3c28,.7),.1,2.3,1.14,172.42,1.15,60);
  var doorLeaf=new THREE.Mesh(new THREE.BoxGeometry(.06,2.24,1.04),
    mat(0x6d4c2e,.65));
  doorLeaf.position.set(172.95,1.12,60.62); doorLeaf.rotation.y=.5; g.add(doorLeaf);
  bx(metal,.05,.42,.05,173.28,1.05,60.28);
  bx(mat(0x8a2a24,.7),.08,.52,1.5,172.3,2.72,60);
  var sign=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.52),
    new THREE.MeshBasicMaterial({map:canvasTex(384,128,function(c,W,H){
      c.fillStyle="#8a2a24";c.fillRect(0,0,W,H);
      c.fillStyle="#f6e3b0";c.textAlign="center";
      c.font="900 64px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText("家",W/2,86);
    })}));
  sign.position.set(172.24,2.72,60); sign.rotation.y=-Math.PI/2; g.add(sign);
  bx(mat(0x7a4a3a,.8),1.4,.06,2.6,171.9,2.5,60,.24);
  /* 屋顶/天花/灯 */
  bx(mat(0x6d4c3a,.95),10.7,.28,16.7,177.5,3.54,60);
  bx(mat(0x8a5a44,.95),10.7,.3,.24,177.5,3.74,51.85);
  bx(mat(0x8a5a44,.95),10.7,.3,.24,177.5,3.74,68.15);
  var ceil=new THREE.Mesh(new THREE.BoxGeometry(10,.1,16),mat(0xf6f1e4,.96));
  ceil.position.set(177.5,3.36,60); ceil.castShadow=false; g.add(ceil);
  [[177.5,56],[177.5,64]].forEach(function(p){
    var lp=new THREE.Mesh(new THREE.CylinderGeometry(.42,.5,.14,16),
      new THREE.MeshBasicMaterial({color:0xfff6e0}));
    lp.position.set(p[0],3.24,p[1]); g.add(lp);
  });
  __homeLight=new THREE.PointLight(0xffe8c8,50,22,1.7);
  __homeLight.position.set(177.5,2.9,60); g.add(__homeLight);
  /* 卧室隔断 (北边, 留门洞 z59.4-60.6 通客厅) */
  bx(wallIn,6.2,3.4,.1,175.6,1.7,59.6);
  bx(wallIn,1.6,3.4,.1,181.7,1.7,59.6);
  bx(wallIn,2.0,1.1,.1,179.9,2.85,59.6);
  /* 床 (东墙北头): 床架/床垫/被子/枕头/床头柜台灯 */
  bx(woodD,1.5,.32,2.2,181.4,.24,53.6);
  bx(white,1.42,.22,2.12,181.4,.5,53.6);
  bx(mat(0x7a9ab8,.98),1.44,.14,1.5,181.4,.62,54.0);
  bx(mat(0xf4f0e6,.98),.78,.14,.44,181.4,.66,52.85);
  bx(woodD,1.5,.85,.1,181.4,.72,52.52);
  bx(wood,.5,.55,.42,180.35,.28,52.8);
  bx(dark,.06,.34,.06,180.35,.72,52.8);
  var shade=new THREE.Mesh(new THREE.CylinderGeometry(.13,.18,.2,12),
    new THREE.MeshBasicMaterial({color:0xffe2b0}));
  shade.position.set(180.35,.96,52.8); g.add(shade);
  /* 书桌 (北墙) + 椅子 + 台灯 + 卷子书本 + 存档本 */
  bx(wood,2.0,.07,.85,176.2,.76,52.75);
  [[175.35,52.45],[177.05,52.45],[175.35,53.05],[177.05,53.05]].forEach(
    function(p){bx(woodD,.07,.74,.07,p[0],.37,p[1])});
  bx(dark,.5,.06,.48,176.2,.48,53.62);
  bx(dark,.5,.55,.06,176.2,.82,53.86);
  bx(mat(0xf8f4ea,.95),.52,.025,.38,176.0,.81,52.72);
  bx(mat(0x2c4a72,.85),.3,.09,.42,176.85,.84,52.7);
  bx(mat(0xa03424,.85),.28,.07,.4,176.85,.92,52.7);
  bx(mat(0x5a3c28,.7),.24,.05,.34,175.55,.82,52.85);
  bx(dark,.05,.4,.05,175.45,.98,52.55);
  var dl=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,.16,12),
    new THREE.MeshBasicMaterial({color:0xfff2d8}));
  dl.position.set(175.45,1.22,52.55); g.add(dl);
  /* 衣柜 (东墙镜子两侧柜体) + 镜面 */
  bx(woodD,.62,2.2,1.1,182.05,1.1,55.55);
  bx(woodD,.62,2.2,1.1,182.05,1.1,58.45);
  bx(wood,.05,1.9,.04,181.72,1.1,55.55);
  bx(wood,.05,1.9,.04,181.72,1.1,58.45);
  var hm=mirrorById("home");
  mirrorSurface(hm,g);
  bx(woodD,.07,2.11,.09,hm.mx+.02,1.06,hm.mz-.63);
  bx(woodD,.07,2.11,.09,hm.mx+.02,1.06,hm.mz+.63);
  bx(woodD,.07,.09,1.35,hm.mx+.02,2.08,hm.mz);
  bx(woodD,.07,.09,1.35,hm.mx+.02,.04,hm.mz);
  /* 卧室杂物: 书包/鞋/墙上倒计时纸 (通用格线不编字) */
  bx(mat(0x22262c,.9),.4,.52,.24,174.6,.27,53.1);
  bx(mat(0xf0ece0,.8),.11,.09,.28,174.25,.05,54.2);
  bx(mat(0x22262c,.8),.11,.09,.28,174.55,.05,54.2);
  var cal=new THREE.Mesh(new THREE.PlaneGeometry(.72,.95),
    new THREE.MeshBasicMaterial({map:canvasTex(220,290,function(c,W,H){
      c.fillStyle="#f6f1e2";c.fillRect(0,0,W,H);
      c.fillStyle="#9e1f14";c.fillRect(0,0,W,54);
      c.strokeStyle="rgba(60,60,70,.55)";c.lineWidth=2;
      for(var r=0;r<5;r++)for(var q=0;q<7;q++)
        c.strokeRect(12+q*28,68+r*40,25,36);
    })}));
  cal.position.set(178.6,1.95,52.12); g.add(cal);
  /* 客厅: 沙发/茶几/电视柜电视 (东墙) */
  bx(fabric,.95,.5,2.6,174.2,.36,63.5);
  bx(fabric,.24,.85,2.6,173.85,.72,63.5);
  bx(fabric,.95,.62,.26,174.2,.62,62.05);
  bx(fabric,.95,.62,.26,174.2,.62,64.95);
  bx(mat(0xe8c07a,.98),.5,.12,.5,174.3,.68,62.8);
  bx(wood,1.1,.06,1.7,175.9,.4,63.5);
  [[175.45,62.8],[176.35,62.8],[175.45,64.2],[176.35,64.2]].forEach(
    function(p){bx(woodD,.06,.38,.06,p[0],.19,p[1])});
  bx(woodD,.5,.55,2.4,181.9,.28,63.5);
  bx(dark,.08,1.05,1.9,181.78,1.35,63.5);
  var tv=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.98),
    new THREE.MeshBasicMaterial({color:0x2a3a4c}));
  tv.position.set(181.72,1.35,63.5); tv.rotation.y=-Math.PI/2; g.add(tv);
  /* 餐桌椅 (南边) */
  bx(wood,1.7,.07,1.05,176.4,.76,66.6);
  [[175.7,66.2],[177.1,66.2],[175.7,67.0],[177.1,67.0]].forEach(
    function(p){bx(woodD,.07,.74,.07,p[0],.37,p[1])});
  [[175.9,65.75],[176.9,65.75],[175.9,67.45],[176.9,67.45]].forEach(
    function(p){bx(dark,.46,.06,.44,p[0],.48,p[1]);
      bx(dark,.46,.5,.05,p[0],.78,p[1]+(p[1]<66.6?-.24:.24))});
  bx(white,.34,.05,.34,176.1,.82,66.5);
  bx(white,.34,.05,.34,176.8,.82,66.7);
  /* 厨房: 灶台水槽吊柜冰箱 (南墙东段) */
  bx(mat(0xd8dce0,.5),3.6,.9,.65,179.9,.45,67.55);
  bx(mat(0x8d9299,.35),3.7,.06,.72,179.9,.93,67.55);
  bx(dark,.62,.04,.5,179.0,.97,67.55);
  bx(metal,.5,.16,.4,180.4,.9,67.55);
  bx(wood,.9,.75,.4,178.6,2.35,67.7);
  bx(wood,.9,.75,.4,179.6,2.35,67.7);
  bx(wood,.9,.75,.4,180.6,2.35,67.7);
  bx(mat(0xe8eaec,.4),.85,1.85,.75,181.95,.93,66.9);
  bx(metal,.04,.6,.04,181.5,1.25,66.62);
  var pot=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.18,14),metal);
  pot.position.set(179.0,1.08,67.55); g.add(pot);
  /* 玄关鞋柜 + 挂衣钩 */
  bx(wood,1.3,.95,.38,173.4,.48,58.3);
  [57.95,58.3,58.65].forEach(function(z){
    bx(mat(0x2c4a72,.95),.3,.62,.09,172.85,1.55,z)});
  B.flush();
  /* 爸妈: 早晚在家 (tick 认时间), 白天上班不在 */
  function homePerson(opt,x,z,ry){
    var p=person(opt); p.position.set(x,0,z); p.rotation.y=ry;
    hideCoatForFit(p); __homeNPCs.push(p); return p;
  }
  homePerson({kind:"jacket",jacket:0x7a4a52,inner:0xf2e8e0,
    pants:0x3a3438,pack:false,hairStyle:"bun",hair:0x241c18,h:1.64},
    180.2,66.7,Math.PI);                       /* 妈妈在厨房 */
  var dad=homePerson({kind:"jacket",jacket:0x33424e,inner:0xf0ece6,
    pants:0x2c2c30,pack:false,hairStyle:"crop",hair:0x1e1a18,h:1.74},
    174.35,64.15,Math.PI/2);                   /* 爸爸在沙发 */
  dad.userData.hips.position.y=.52;
  dad.userData.legL.rotation.x=-1.35; dad.userData.legR.rotation.x=-1.35;
  /* 碰撞: 墙 (西墙留门洞 z59.4-60.6)/隔断/家具 */
  shopCol(172.3,182.7,51.7,52.15); shopCol(172.3,182.7,67.85,68.3);
  shopCol(182.22,182.78,51.9,68.1);
  shopCol(172.3,172.72,51.9,59.35); shopCol(172.3,172.72,60.65,68.1);
  shopCol(172.55,173.35,58.95,59.4,2.3); shopCol(172.55,173.35,60.6,61.05,2.3);
  shopCol(172.45,178.75,59.45,59.75,3.2);
  shopCol(180.85,182.55,59.45,59.75,3.2);
  shopCol(180.6,182.2,52.45,54.75,1.0);        /* 床 */
  shopCol(175.1,177.3,52.3,53.25,1.0);         /* 书桌 */
  shopCol(181.65,182.45,54.9,59.1,2.3);        /* 衣柜镜 */
  shopCol(173.6,174.85,62.0,65.0,1.0);         /* 沙发 */
  shopCol(175.3,176.5,62.6,64.4,.55);          /* 茶几 */
  shopCol(181.55,182.3,62.2,64.8,1.9);         /* 电视柜 */
  shopCol(175.45,177.35,65.95,67.25,1.0);      /* 餐桌 */
  shopCol(177.95,182.45,67.1,68.0,1.1);        /* 灶台 */
  shopCol(181.45,182.45,66.45,67.35,1.9);      /* 冰箱 */
  shopCol(172.7,174.1,57.85,58.75,1.1);        /* 鞋柜 */
  mapRects.push({x:177.5,z:60,w:10,d:16,c:"#8a5a44",
    name:"家（走读生）",h:3.7});
  addShelter(172.4,182.6,51.9,68.1,3.7);
  var lab=nameSprite("家",9,"#ffe2a0");
  lab.position.set(174.5,5.6,60); scene.add(lab); labelSprites.push(lab);
}
buildCommuterHome();
function homeParentsHome(){
  var t=(typeof timeMin!=="undefined")?timeMin:720;
  return t<430||t>=1080;   /* 早上出门前/晚上下班后在家 */
}
function homeTick(dt){
  if(typeof player==="undefined")return;
  var d=Math.hypot(player.position.x-177.5,player.position.z-60);
  if(__homeLight)__homeLight.visible=d<70;
  var home=homeParentsHome();
  __homeNPCs.forEach(function(p,i){
    p.visible=home;
    if(home&&d<26&&mode!=="menu"&&!paused&&i===0)
      animatePerson(p,0,dt);   /* 妈妈站着动一动, 爸爸坐沙发不动 */
  });
}
window.__homeTick=homeTick;
/* 家里互动点 (currentAct 调用) */
function homeActAt(){
  var p=player.position;
  if(p.x<171.8||p.x>183||p.z<51.2||p.z>68.8||p.y>2.4)return null;
  var mine=identity==="commuter";
  var zones=[
   {x:180.2,z:53.6,r:2.2,label:mine?"自己的床 · 躺下":"床铺 · 看看",
    fn:function(){
      if(!mine){toast("床","被子叠得整整齐齐。串门归串门，床不能乱躺。");return}
      if(mode==="gao"&&typeof timeMin!=="undefined"&&timeMin>=1260&&
         typeof dayOver!=="undefined"&&!dayOver&&
         typeof finishDay==="function"){
        showEvent("上床睡觉","台灯关了，客厅电视声也小了。这一天过得怎么样，明天睁眼再算。",
          [{label:"睡觉 · 过到明天",sub:"睡眠补满 · 今天就此结算",fn:function(){
              setPose("lie",181.4,53.6,0);
              stats.sleep=Math.min(100,stats.sleep+40);
              stats.fatigue=Math.max(0,stats.fatigue-36);
              renderStats();
              setTimeout(function(){finishDay()},650);
            }},
           {label:"先躺一会儿",sub:"还不睡，躺着歇歇",fn:function(){
              setPose("lie",181.4,53.6,0);
              if(smallGain("homebed")){stats.sleep=Math.min(100,stats.sleep+12);
                stats.fatigue=Math.max(0,stats.fatigue-8);}
              renderStats();
              toast("躺下了","自己的床，枕头边是明天的卷子。挪动摇杆起来。");
            }}]);
        return;
      }
      setPose("lie",181.4,53.6,0);
      if(smallGain("homebed")){stats.sleep=Math.min(100,stats.sleep+12);
        stats.fatigue=Math.max(0,stats.fatigue-8);}
      renderStats();
      toast("躺下了","自己的床最踏实。挪动摇杆起来。"+(smallDone("homebed")?smallNote():""));
    }},
   {x:176.2,z:53.9,r:2.0,label:mine?"书桌 · 写题 / 存档本":"书桌 · 看看",
    fn:function(){
      if(!mine){toast("书桌","卷子摞得整整齐齐，台灯还热着。");return}
      showEvent("书桌","台灯下摊着卷子，边上是这一世的存档本——恶霸鲁尼宿舍存档本的家里版，记下来才算数。",
        [{label:"在存档本上记一笔（存档）",sub:"存档码/槽位都在里面",fn:function(){
            if(typeof openSave==="function")openSave();}},
         {label:"坐下写一会儿题",sub:smallSub("homedesk","学力 +2 · 疲劳 +3"),fn:function(){
            setPose("sit",176.2,53.62,Math.PI);
            if(smallGain("homedesk")){
              stats.study=Math.min(100,stats.study+2);
              stats.fatigue=Math.min(100,stats.fatigue+3);}
            renderStats();
            toast("书桌前","家里写题没人催，效率反而高。");}},
         {label:"先不",sub:"",fn:function(){}}]);
    }},
   {x:180.6,z:57,r:2.1,label:mine?"衣柜镜 · 站镜子前换装":"衣柜镜",
    fn:function(){
      if(!mine){toast("衣柜镜","别人家的衣柜，照照镜子可以，翻东西不行。");return}
      openFit("home","outfit","home");
    }},
   {x:180.6,z:66.2,r:2.3,label:"厨房 · 冰箱里有吃的",
    fn:function(){
      var home=homeParentsHome();
      showEvent("厨房",home?"妈妈在灶台边忙活，锅里咕嘟咕嘟。冰箱里有剩菜和牛奶。"
          :"爸妈上班去了，冰箱里留了菜，热一下就能吃。",
        [{label:"吃一顿热乎的",sub:smallSub("homeeat","饥饿 -30 · 心情 +6"),fn:function(){
            if(smallGain("homeeat")){
              stats.hunger=Math.max(0,stats.hunger-30);
              stats.mood=Math.min(100,stats.mood+6);}
            renderStats();
            toast("吃饱了","家里的饭，食堂鸡腿比不了。");}},
         {label:"拿盒牛奶",sub:smallSub("homemilk","饥饿 -8"),fn:function(){
            if(smallGain("homemilk"))
              stats.hunger=Math.max(0,stats.hunger-8);
            renderStats(); toast("牛奶","冰的，喝完把盒子扔垃圾桶。");}},
         {label:"先不吃",sub:"",fn:function(){}}]);
    }},
   {x:175.6,z:63.5,r:2.4,label:"沙发 · 坐一会儿看电视",
    fn:function(){
      setPose("sit",174.35,63.5,Math.PI/2);
      if(smallGain("homesofa"))stats.mood=Math.min(100,stats.mood+5);
      renderStats();
      toast("沙发","电视里放着新闻，茶几上有切好的水果。歇十分钟再写题。");
    }}];
  if(homeParentsHome()){
    zones.push({x:180.2,z:65.6,r:2.0,label:"和妈妈说说话",fn:function(){
      showEvent("妈妈","「回来了？洗手吃饭。今天卷子难不难？别熬太晚，眼睛要紧。」",
        [{label:"聊聊今天的考试",sub:smallSub("mom","心情 +6"),fn:function(){
            if(smallGain("mom"))stats.mood=Math.min(100,stats.mood+6);
            renderStats();
            toast("妈妈","「考成啥样都先吃饭。吃饱了脑子才转得动。」");}},
         {label:"问问零花钱",sub:"",fn:function(){
            toast("妈妈","「跑腿挣的自己留着。真不够了再跟家里说，别乱花。」");}},
         {label:"先回屋写题",sub:"",fn:function(){}}]);
    }});
    zones.push({x:175.4,z:64.15,r:2.0,label:"和爸爸说说话",fn:function(){
      showEvent("爸爸","他把电视声音调小：「高三这一年，拼的是谁稳得住。别跟人比进度，比昨天的自己就行。」",
        [{label:"聊聊志愿",sub:smallSub("dad","心情 +5"),fn:function(){
            if(smallGain("dad"))stats.mood=Math.min(100,stats.mood+5);
            renderStats();
            toast("爸爸","「想去哪儿都行，先把分考出来。家里供得起，你只管往前走。」");}},
         {label:"陪他看会儿电视",sub:"",fn:function(){
            setPose("sit",174.35,63.1,Math.PI/2);
            toast("客厅","父子俩并排坐着，新闻播完又播天气预报。");}},
         {label:"先回屋",sub:"",fn:function(){}}]);
    }});
  }
  var best=null,bd=1e9;
  zones.forEach(function(zn){
    var dd=Math.hypot(p.x-zn.x,p.z-zn.z);
    if(dd<zn.r&&dd<bd){bd=dd;best=zn}
  });
  return best?{label:best.label,kind:"settle",fn:best.fn}:null;
}

/* 自创角色: 默认就是用户本人 174cm/65kg 棕发白T黑裤; 同学可捏自己的 */
var custom={name:"",hair:"short",hairC:0x4a3220,glasses:false,pack:true,h:174,cap:null};
function lookFrom(c,outfit,id){
  var look={}; Object.keys(OUTFITS[outfit||0]).forEach(function(k){look[k]=OUTFITS[outfit||0][k]});
  look.hairStyle=c.hair; look.pony=c.hair==="pony"||(!c.hair&&id==="girl");
  look.hair=c.hairC; look.glasses=!!c.glasses; look.pack=c.pack!==false;
  look.cap=c.cap||null;   /* A725 帽子跟着捏人参数走 */
  var _capD=CAP_DEFS.filter(function(x){return x.id===c.cap})[0];
  look.capC=_capD?_capD.c:0x1d2026;
  look.h=Math.max(1.52,Math.min(1.92,(c.h||174)/100)); look.face=0;
  return look;
}
/*__rigMovePureStart*/
/* 绑骨组跟人走 (A219): 绑骨组是 player 的子节点, applyAppearance
   换新主角时旧版直接 scene.remove(旧 player), 绑骨组跟着旧人
   一起摘掉——回主菜单再进高三 (或读存档码) 后绑骨主角静默消失,
   rigTrial.on 还写着开, 暂停菜单关掉再打开也找不回来 (组还在
   已摘掉的旧人身上), 只能刷新。换人时把组挪到新人身上。 */
function moveRigGroup(newPlayer,rigGroup){
  if(!newPlayer||!rigGroup||rigGroup.parent===newPlayer)return false;
  newPlayer.add(rigGroup); return true;
}
/*__rigMovePureEnd*/
function applyAppearance(){
  custom.name=($("customName")?$("customName").value:custom.name).trim().slice(0,8);
  var pos=player.position.clone(), ry=player.rotation.y, vis=player.visible;
  var old=player;
  scene.remove(old);
  player=person(lookFrom(custom,outfitIdx,identity));
  player.position.copy(pos); player.rotation.y=ry; player.visible=vis;
  if(custom.name){var t=nameSprite(custom.name,1.25,"#ffe2a0"); t.position.y=nameTagYFor(custom.h); player.add(t)}
  if(typeof rigTrial!=="undefined"&&rigTrial.group){
    moveRigGroup(player,rigTrial.group);
    if(typeof rigFitHeight==="function")rigFitHeight();   /* 身高可能刚改过 */
    if(typeof rigRecolor==="function")rigRecolor();   /* A580 换的衣服/发色绑骨跟着变 */
    if(typeof rigSyncAccessories==="function")rigSyncAccessories();   /* A581 眼镜/书包/马尾/丸子头跟着捏人选择 */
    if(rigTrial.on&&typeof __rigShowProcedural==="function")
      __rigShowProcedural(!!pose||!!window.__mirrorFit);
      /* 姿势/试衣中程序化人物露面, 真人与镜中人同一套样子 */
  }
  if(window.__clothPeople)
    window.__clothPeople=window.__clothPeople.filter(function(g){return g!==old});
  disposeObjectTree(old,typeof rigTrial!=="undefined"?rigTrial.group:null);
  if(window.__mirrorFit&&window.__fitAfterAppearance)
    window.__fitAfterAppearance();   /* A727 镜中人同步换装 */
}
document.querySelectorAll("#hairRow button").forEach(function(b){
  b.onclick=function(){custom.hair=b.dataset.h;
    document.querySelectorAll("#hairRow button").forEach(function(x){x.classList.toggle("sel",x===b)}); chime([659])};
});
document.querySelectorAll("#hairCRow button").forEach(function(b){
  b.onclick=function(){custom.hairC=+b.dataset.c;
    document.querySelectorAll("#hairCRow button").forEach(function(x){x.classList.toggle("sel",x===b)}); chime([659])};
});
$("btnGlasses").onclick=function(){custom.glasses=!custom.glasses;
  this.textContent="眼镜："+(custom.glasses?"戴着":"不戴"); this.classList.toggle("sel",custom.glasses)};
$("btnPack").onclick=function(){custom.pack=!custom.pack;
  this.textContent="书包："+(custom.pack?"背着":"不背"); this.classList.toggle("sel",custom.pack)};
$("hSlider").oninput=function(){custom.h=+this.value; $("hLab").textContent=custom.h+" cm"};
document.querySelectorAll("#idGrid .choice").forEach(function(b){
  b.onclick=function(){
    identity=b.dataset.id;
    document.querySelectorAll("#idGrid .choice").forEach(function(x){x.classList.toggle("sel",x===b)});
    chime([659]);
  };
});
document.querySelectorAll("#outfitGrid .choice").forEach(function(b){
  b.onclick=function(){
    outfitIdx=+b.dataset.o;
    document.querySelectorAll("#outfitGrid .choice").forEach(function(x){x.classList.toggle("sel",x===b)});
    chime([784]);
  };
});
/*__charDraftPureStart*/
/* 捏人取消认草稿 (A618): 身份/衣服/发型/眼镜/书包/身高
   点一下就改全局, 班级走 applyClass 当场搬作息目标——
   旧版点「再想想」只关面板, 改动全留着: 男生住校生点成
   女生再取消, 回菜单进漫游宿舍参观规则就变了, 自动存档
   还把没确认的身份/衣服/班级写进存档码, 「继续上次」
   那一世悄悄换了人。现在打开捏人页先拍快照, 取消
   (再想想/Esc/手柄 B 都走 btnCharBack, 确认框「先不开
   了」同理) 整套还原, 真开新局才提交。快照与还原都
   拷一份, 草稿改动不串回快照。 */
function charDraftSnap(id,o,cls,c){
  var cp={}; if(c)Object.keys(c).forEach(function(k){cp[k]=c[k]});
  return {id:id,o:o,cls:cls,c:cp};
}
function charDraftRestore(snap){
  if(!snap)return null;
  return charDraftSnap(snap.id,snap.o,snap.cls,snap.c);
}
/*__charDraftPureEnd*/
var __charDraft=null;
window.__charDraftBegin=function(){
  if(__charDraft)return;   /* 已在捏人里, 第一份快照为准 */
  if(typeof syncCustomUI==="function")syncCustomUI();
  __charDraft=charDraftSnap(identity,outfitIdx,
    typeof myClass!=="undefined"?myClass:0,custom);
};
function charDraftCancel(){
  var r=charDraftRestore(__charDraft); __charDraft=null;
  if(!r)return;
  identity=r.id; outfitIdx=r.o;
  Object.keys(custom).forEach(function(k){
    if(!(k in r.c))delete custom[k]});
  Object.keys(r.c).forEach(function(k){custom[k]=r.c[k]});
  if(typeof myClass!=="undefined"&&myClass!==r.cls&&
     typeof applyClass==="function")applyClass(r.cls,true);
  if(typeof syncCustomUI==="function")syncCustomUI();
}
$("btnCharBack").onclick=function(){
  charDraftCancel();   /* A618 再想想=没改过 */
  $("charOverlay").classList.add("hidden")};
/* A268 新游戏真重置: 旧版点「新游戏」只换身份外观, 已有高三
   进度时 startGao 直接续旧 campaign, 圈子/课程/主线/纪念章
   全带进新一局, 和「继续上次」分不清。已有进度先确认防误触
   清档, 确认后整局重置再开局并立刻自动存档盖掉旧继续点。 */
function beginNewRun(){
  __charDraft=null;   /* A618 真开新局, 草稿提交不再还原 */
  $("charOverlay").classList.add("hidden");
  applyAppearance();
  if(window.__resetNewRun)window.__resetNewRun();
  startGao();
  if(window.__autoSave)window.__autoSave();
}
$("btnStartDay").onclick=function(){
  /* 藏起来的旧按钮不许再开局 (A230): 按住回车连发会把刚开的
     高三又重置一遍 */
  if($("charOverlay").classList.contains("hidden"))return;
  /* 主角默认通用高三学生: 不选班也直接睁眼, 班级只是可选的个人化设置 */
  if(window.__hasRunProgress&&window.__hasRunProgress()&&
     typeof showEvent==="function"){
    showEvent("开新游戏？",
      "已经有上次的进度了，主菜单点「继续上次」能直接回去接着玩。<br><br>"+
      "开新游戏会清掉这一世的主线、圈子好感、课程等级、跑腿、纪念章、"+
      "小道具、衣柜里买过的衣服发型帽子和生活档案，从高三开学重新来。结局收集、名场面相册、"+
      "改过的同学名字、请进校园的同学和操作设置会保留。<br><br>"+
      "<small>想留旧档，先回主菜单进「存档 · 同学」复制存档码或存进槽位。</small>",
      [{label:"就开新游戏",sub:"这一世重新来，旧进度清掉",fn:beginNewRun},
       {label:"先不开了",sub:"回去点「继续上次」接着玩",fn:function(){
          charDraftCancel();   /* A618 捏了一半不开了, 同样还原 */
          $("charOverlay").classList.add("hidden");
          if(mode==="menu")paused=false; }}]);
    return;
  }
  beginNewRun();
};
/* ---------- 选自己的班: 作息/亮灯的窗/地图/纪念章/座位一起换 ---------- */
function applyClass(n,quiet){
  n=n|0;
  /* A604 游戏里换班级认现场: 换班把作息目标/纪念章/亮灯窗
     一起搬走, 被盯/打到一半/计时跑时站在新班门口换班等于
     作息凭空赶上。菜单选班、读档 quiet 恢复、点回自己班
     照常; 被拦时班级和选中态都不动, 面板留着明说先干什么。 */
  if(!quiet&&mode!=="menu"&&typeof __sceneGateNow==="function"){
    var _cg=classChangeSceneGate((n<1||n>20)?0:n,myClass,
      typeof __trouble!=="undefined"?__trouble.v:0,
      typeof race!=="undefined"&&!!race,
      !!($("foeBar")&&!$("foeBar").classList.contains("hidden")));
    if(_cg){toast("换班级",sceneGateNote(_cg,"换班级"));return}}

  if(n<1||n>20){ /* 通用高三学生: 哪个班都不特别标, 全走通用说法 */
    myClass=0;
    schedule.forEach(function(x){ if(x.cls){x.p="立德楼 · 高三教室"; x.x=28; x.z=-59} });
    places[2]={n:"立德楼（高三）",x:28,z:-66,r:24};
    var md0=medals[2];
    if(md0){ md0.def.x=28; md0.def.z=-58; md0.def.n="立德楼";
      md0.def.t="行政楼北边第一栋，高三都在这儿。高一在这栋，高二搬去第二栋，高三又回来。不选班也不影响玩；想回自己班时选一下，亮着灯的那扇窗就是你们班。";
      md0.g.position.x=28; md0.g.position.z=-58; }
    if(typeof BUILDINGS!=="undefined")BUILDINGS[0].floors.forEach(function(fl){
      fl.rooms.forEach(function(r){ if(r.type==="class")r.mine=false });
    });
    var F0=window.__gao3Facade;
    if(F0){ F0.draw(F0.tex.image.getContext("2d"),1520,680); F0.tex.needsUpdate=true;
      if(F0.sprite.parent)F0.sprite.parent.remove(F0.sprite);
      disposeObjectTree(F0.sprite);   /* 旧班名牌贴图释放 (A220) */
      var li=labelSprites.indexOf(F0.sprite); if(li>=0)labelSprites.splice(li,1);
      F0.glow.visible=false; }
    $("classSt").textContent="通用";
    $("classCharName").textContent="通用高三学生";
    $("classCharSub").textContent="主角不预设班级，不选也能直接开始；想回自己班再选 1–20 班";
    $("classPickNote").textContent="现在是通用高三学生，哪个班都不特别标。点上面任意一个班，才会把这一世换到那个班。";
    $("btnClassOk").textContent="就这样 · 通用高三学生";
    if(mode==="gao")$("phase").textContent="重回高三 · 通用高三学生 · "+
      {boy:"男生住校生",girl:"女生住校生",commuter:"走读生"}[identity];
    var presets0=document.querySelectorAll("#boardPresets button");
    if(presets0[1])presets0[1].textContent="我们班必胜";
    $("boardInput").placeholder="比如：高考加油 · 我们班必胜";
    document.querySelectorAll("#classGrid button").forEach(function(b){b.classList.remove("sel")});
    return;
  }
  myClass=n;
  var ci=classInfo();
  schedule.forEach(function(x){ if(x.cls){x.p="高三"+myClass+"班（"+ci.where+"）"; x.x=ci.x; x.z=-59} });
  places[2]={n:"立德楼（高三）· "+myClass+"班"+ci.floor,x:ci.x,z:-66,r:24};
  var md=medals[2];
  if(md){ md.def.x=ci.x; md.def.z=-58; md.def.n="高三"+myClass+"班";
    md.def.t="行政楼北边第一栋，"+ci.where+"，亮着灯的那扇窗就是你们班。高一在这栋，高二搬去第二栋，高三又回来。";
    md.g.position.x=ci.x; md.g.position.z=-58; }
  if(typeof BUILDINGS!=="undefined")BUILDINGS[0].floors.forEach(function(fl){
    fl.rooms.forEach(function(r){ if(r.type==="class")r.mine=isMyClass(r.n) });
  });
  var F=window.__gao3Facade;
  if(F){
    F.draw(F.tex.image.getContext("2d"),1520,680); F.tex.needsUpdate=true;
    if(F.sprite.parent)F.sprite.parent.remove(F.sprite);
    disposeObjectTree(F.sprite);   /* 换班旧名牌贴图释放, 不攒 (A220) */
    var li2=labelSprites.indexOf(F.sprite); if(li2>=0)labelSprites.splice(li2,1);
    F.sprite=nameSprite("高三"+myClass+"班 · "+ci.floor,9,"#f2c94c");
    F.sprite.position.set(ci.x,Math.min(21.6,ci.fi*3.7+6.4),-61.5);
    F.sprite.visible=(typeof labelsOn==="undefined"||labelsOn);
    scene.add(F.sprite); labelSprites.push(F.sprite);
    F.glow.visible=true;
    F.glow.position.set(ci.x,ci.fi*3.7+2.2,-64.2);
  }
  $("classSt").textContent="高三"+myClass+"班";
  $("classCharName").textContent="高三"+myClass+"班";
  $("classCharSub").textContent=ci.where+" · 行政楼北边第一栋";
  $("classPickNote").textContent="高三"+myClass+"班在"+ci.where+"。"+
    (ci.ui===1?"西头挨着"+(ci.fi===0?"特快办公室":"空教室")+"，出门就是连廊和厕所，课间最方便。":
     ci.ui===4?"东头挨着"+GAO3_FLOORS[ci.fi][5]+"，老师路过得勤。":"走廊中间，去哪头楼梯都差不多。");
  var presets=document.querySelectorAll("#boardPresets button");
  if(presets[1])presets[1].textContent=myClass+"班必胜";
  $("boardInput").placeholder="比如：高考加油 · "+myClass+"班必胜";
  document.querySelectorAll("#classGrid button").forEach(function(b){
    b.classList.toggle("sel",+b.dataset.c===myClass);
  });
  $("btnClassOk").textContent="就这个班";
  if(mode==="gao")$("phase").textContent="重回高三 · 高三"+myClass+"班 · "+
    {boy:"男生住校生",girl:"女生住校生",commuter:"走读生"}[identity];
  if(!quiet)chime([659,880]);
}
(function(){
  var grid=$("classGrid"), html="";
  [4,3,2,1,0].forEach(function(fi){
    html+='<span class="fl">'+FLOOR_CN[fi]+'楼</span>';
    GAO3_FLOORS[fi].forEach(function(nm,ui){
      if(!/班$/.test(nm))return;
      var n=parseInt(nm,10);
      html+='<button id="classPick'+n+'" data-c="'+n+'"'+(n===myClass?' class="sel"':'')+'>'+nm+
        '<small>'+(ui===1?"西头":ui===4?"东头":"&nbsp;")+'</small></button>';
    });
  });
  grid.innerHTML=html;
  grid.querySelectorAll("button").forEach(function(b){
    b.onclick=function(){applyClass(+b.dataset.c)};
  });
  var backTo=null;
  function openClass(from){
    backTo=from;
    if(from)$(from).classList.add("hidden");
    $("classOverlay").classList.remove("hidden");
  }
  window.__openClassPicker=openClass;
  $("btnClassChar").onclick=function(){openClass("charOverlay")};
  $("btnClassPause").onclick=function(){openClass("pauseOverlay")};
  $("btnClassNone").onclick=function(){applyClass(0)};
  $("btnClassOk").onclick=function(){
    $("classOverlay").classList.add("hidden");
    if(backTo)$(backTo).classList.remove("hidden");
    syncPausedAfterClose();   /* A199: 回上一层保持暂停, 没上一层才放行 */
    backTo=null;
    if(mode!=="menu")toast(myClass?"高三"+myClass+"班":"通用高三学生",
      myClass?classInfo().where+"。蓝光柱、亮灯的窗和你的座位都换过去了。"
             :"不预设班级，哪个班都不特别标；作息目标只指到立德楼。");
  };
  applyClass(myClass,true);
})();

/* ---------- 存档码 + 同学角色 (纯网页无服务器: 进度和角色装进一段码) ----------
   实时联机/别人在线看见你需要服务器, 这个静态页做不到, 界面里实说了。
   码里有: 捏的角色/身份/班级/纪念章/好感/状态/时间/作息进度/黑板字,
   游戏里存的码还带当时的天气与手动/现实时间 (A226)、请假条时限、
   当日随机事件与状态警告记录、时间倍速 (A227/A228)。主菜单复制的码
   不带天空 (菜单黄昏是定格背景, 不是进度), 读回来漫游按入口走。 */
var friends=[];
/* 继续上次真回到原地 (A555): 旧版 pos 只存室外坐标, 人在楼里
   时 pos 写 null, 自动存档每 10 秒把室外位置盖掉, 点「继续上次」
   回出生点; 楼顶只存坐标不存 onRoof, 读回来从屋顶掉下去; 骑车
   读回来车回停放点; 飞行/无人机读回来直接坠地。现在 place 一并
   存场景种类 (室外/整栋楼/单间/楼顶/车上)、楼栋楼层房间、返回
   走廊的门、局部坐标、视角/姿势与开放世界状态, 读档原样恢复。
   building/room 的 x/y/z 是室内局部坐标 (相对 IN), 其余是世界坐标。 */
function savePlaceState(){
  if(mode==="menu"||typeof player==="undefined")return null;
  function r2(v){return Math.round(v*100)/100}
  var p={kind:"out",b:null,fi:0,room:null,direct:false,ret:null,bike:-1,
    x:r2(player.position.x),y:r2(player.position.y),z:r2(player.position.z),
    yaw:r2(typeof yaw!=="undefined"?yaw:0),
    pitch:r2(typeof pitch!=="undefined"?pitch:.24),
    camDist:r2(typeof camDist!=="undefined"?camDist:9.5),
    camMode:typeof camMode!=="undefined"?camMode:0,
    pose:pose||null,free:!!freeMode,fly:!!flying,drone:!!drone,
    noclip:!!noclip,mul:moveMul||1};
  if(typeof indoor!=="undefined"&&indoor&&indoor.b){
    p.kind=indoor.mode==="room"?"room":"building";
    p.b=indoor.b.id;
    p.fi=Math.max(0,indoor.b.floors.indexOf(indoor.floor));
    p.x=r2(player.position.x-IN.x); p.z=r2(player.position.z-IN.z);
    if(p.kind==="room"){
      var rm=indoor.room||{};
      p.room={n:rm.n||"",type:rm.type||"",gender:rm.gender||null,
        who:rm.who||null};
      p.direct=!!indoor.direct;
      if(indoor.ret)p.ret={fi:indoor.ret.fi||0,x:r2(indoor.ret.x||0),
        z:indoor.ret.z==null?null:r2(indoor.ret.z),
        bridge:!!indoor.ret.bridge,
        xs:indoor.ret.xs?{front:indoor.ret.xs.front==null?null:r2(indoor.ret.xs.front),
          back:indoor.ret.xs.back==null?null:r2(indoor.ret.xs.back)}:null};
    }
  }else if(typeof onRoof!=="undefined"&&onRoof){
    p.kind="roof"; p.b=onRoof.id;
  }else if(typeof __ride!=="undefined"&&__ride.bike&&
           typeof __bikes!=="undefined"){
    p.kind="bike"; p.bike=__bikes.indexOf(__ride.bike); p.pose=null;
  }
  return p;
}
function saveData(){
  /* A724 试穿没付钱不进档: 存试穿前的衣服/发型, 账本照常存 */
  var _c=custom,_o=outfitIdx;
  if(typeof __shopTry!=="undefined"&&__shopTry){
    if(__shopTry.kind==="outfit")_o=__shopTry.prev;
    else{_c={};Object.keys(custom).forEach(function(k){_c[k]=custom[k]});
      if(__shopTry.kind==="hair")_c.hair=__shopTry.prev;
      else if(__shopTry.kind==="dye")_c.hairC=__shopTry.prev;
      else _c.cap=__shopTry.prev}
  }
  return {v:1,c:_c,o:_o,id:identity,cls:myClass,
    shop:(typeof ensureShop==="function")?ensureShop():{o:[],h:[],c:[],a:[],spent:0},
    md:medals.map(function(m){return m.got?1:0}).join(""),
    crush:crush.pts,talks:crush.talks,stats:stats,t:Math.round(timeMin),life:ensureLife(),
    task:taskIdx,done:doneCount,late:lateCount,board:boardState,campaign:campaign,mode:mode==="gao"?"gao":"roam",
    wx:mode==="menu"?null:weather,man:mode==="menu"?null:!!manualTime,
    leave:Math.round(leaveUntil||0),ev:dayEventCount||0,warn:dayWarned||{},
    miss:(typeof dayMissed!=="undefined"?dayMissed:{})||{},
    spd:speedIdx,tp:!!timePaused,
    pos:(typeof player!=="undefined"&&mode!=="menu"&&
         !(typeof indoor!=="undefined"&&indoor))?
      [Math.round(player.position.x*10)/10,Math.round(player.position.y*10)/10,
       Math.round(player.position.z*10)/10,Math.round((typeof yaw!=="undefined"?yaw:0)*100)/100]:null,
    place:savePlaceState(),
    /* A570 请进校园的同学跟存档走: 旧版只活内存, 关页面/点
       「继续上次」人就没了, 还得让同学把码再发一遍。外观参数
       和站的位置一起存, 读档原样回来接着逛。橘猫摸过几次
       同理 (新一局清零是 A566, 这一世里不该关页面就忘)。 */
    fr:friends.map(function(f){var lk=f.look||{};
      return {name:f.name,cls:f.cls||0,o:lk.o||0,id:lk.id||"boy",
        c:lk.c||{name:f.name},
        x:Math.round(f.g.position.x*10)/10,
        z:Math.round(f.g.position.z*10)/10,idx:f.idx|0}}),
    cat:(typeof __cat!=="undefined"&&__cat)?__cat.pets|0:0,
    bully:(typeof __bullyState==="function")?__bullyState():null,
    ui:(typeof __uiPrefsState==="function")?__uiPrefsState():null};
}
function encodeCode(d){
  var bytes=new TextEncoder().encode(JSON.stringify(d)), bin="";
  bytes.forEach(function(b){bin+=String.fromCharCode(b)});
  return "XZEZ1."+btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
/*__savePureStart*/
/* 存档/同学码清洗 (A117): 码从微信转手、粘贴截断、手改数字都可能让字段
   越界或类型不对。旧版只验 v 和 c 在不在, outfit=99 时 lookFrom 取
   OUTFITS[99] 直接抛错且界面没提示, stats 是字符串时状态面板显示 NaN,
   life.goals 里混进未知 id 打开校园生活就崩。读入前统一清洗:
   白名单/钳范围/坏字段回默认, 合法存档原样通过 (往返不变)。 */
function __svNum(v,def,lo,hi){
  v=typeof v==="number"?v:NaN;
  if(!isFinite(v))return def;
  return Math.max(lo,Math.min(hi,v));
}
function __svInt(v,def,lo,hi){return Math.round(__svNum(v,def,lo,hi))}
function __svStr(v,max){return typeof v==="string"?v.slice(0,max):""}
function __svObj(v){return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}
function __svBadKey(k){return k==="__proto__"||k==="constructor"||k==="prototype"}
function __svNumMap(v,lo,hi){
  /* 超限留最新不留最旧 (A216): buyDay/fixDay 按日期键往后
     追加, 旧版留头 64 个把最新那天的限购/订正记录丢掉,
     读档回来当天能再买满、再订正满一轮。 */
  var o={},src=__svObj(v),keys=[];
  for(var k in src){ if(__svBadKey(k))continue;
    if(typeof src[k]==="number"&&isFinite(src[k]))keys.push(k); }
  keys.slice(-64).forEach(function(k){
    o[k]=Math.max(lo,Math.min(hi,src[k])); });
  return o;
}
function __svStrMap(v){
  var o={},src=__svObj(v),n=0;
  for(var k in src){ if(n++>=96)break; if(__svBadKey(k))continue;
    if(typeof src[k]==="string")o[k.slice(0,40)]=src[k].slice(0,32) /* A562 双戳 */; }
  return o;
}
function __svFlagMap(v){
  var o={},src=__svObj(v),n=0;
  for(var k in src){ if(n++>=64)break; if(__svBadKey(k))continue; if(src[k])o[k]=1; }
  return o;
}
/* 自由活动记的是时段戳不是 1 (A214): 清洗时戳原样保留,
   旧存档的 1 也保留 (高三算今天做过、漫游不认账); 压成 1
   会让漫游读档后活动又永久锁死。 */
function __svActMap(v){
  var o={},src=__svObj(v),n=0;
  for(var k in src){ if(n++>=64)break; if(__svBadKey(k))continue;
    if(typeof src[k]==="string"&&src[k])o[k]=src[k].slice(0,32) /* A562 双戳 */;
    else if(src[k])o[k]=1; }
  return o;
}
function sanitizeSaveData(d,goalIds){
  d=__svObj(d);
  var hairs=["short","buzz","middle","pony","bun",
    "long","twintail","braid","sweep","crop","curly",
    "wolf","quiff","bob","halfup"]; /* A724/A725 理发解锁款 */
  var _oMax=(typeof OUTFITS!=="undefined"&&OUTFITS.length)?OUTFITS.length-1:3;
  /* A570 捏人参数一处清洗: 本人和请进校园的同学共用同一把尺 */
  function __svCustom(x){x=__svObj(x);
    return {name:__svStr(x.name,8).replace(/[<>&"']/g,"").trim(),
      hair:hairs.indexOf(x.hair)>=0?x.hair:"short",
      hairC:__svInt(x.hairC,0x4a3220,0,0xffffff),
      glasses:!!x.glasses, pack:x.pack!==false,
      cap:["capB","capW","bucket"].indexOf(x.cap)>=0?x.cap:null,
      h:__svInt(x.h,174,152,192)}}
  var out={v:1,
    c:__svCustom(d.c),
    o:__svInt(d.o,0,0,_oMax),
    id:["boy","girl","commuter"].indexOf(d.id)>=0?d.id:"boy",
    cls:__svInt(d.cls,0,0,20),
    md:typeof d.md==="string"?d.md.slice(0,64).replace(/[^1]/g,"0"):"",
    crush:__svInt(d.crush,0,0,9999), talks:__svInt(d.talks,0,0,99999),
    t:__svInt(d.t,345,0,1439), task:__svInt(d.task,0,0,60),
    done:__svInt(d.done,0,0,9999), late:__svInt(d.late,0,0,9999),
    mode:d.mode==="gao"?"gao":"roam",
    /* 天空与当日状态 (A226-A228): 旧码没有这些字段, wx/man 留 null
       表示不恢复天空、按旧行为走; leave/ev/warn/spd/tp 回默认,
       与旧版读档后 startGao 的重置值一致。 */
    wx:["clear","dusk","rain","fog","snow"].indexOf(d.wx)>=0?d.wx:null,
    man:d.man===true?true:d.man===false?false:null,
    leave:__svInt(d.leave,0,0,1800), ev:__svInt(d.ev,0,0,2),
    warn:{}, miss:{}, spd:__svInt(d.spd,1,0,5), tp:!!d.tp};
  var _warn=__svObj(d.warn);
  ["sleep","fatigue","hunger","mood"].forEach(function(k){
    if(_warn[k])out.warn[k]=1; });
  var _miss=__svObj(d.miss);
  for(var _mk in _miss){var _mi=+_mk;
    if(_miss[_mk]&&_mi>=0&&_mi<64&&Math.floor(_mi)===_mi)out.miss[_mi]=1;}
  /* A569 没 stats 的旧码回默认, 不继承当前这一局的状态:
     旧版清洗不给 stats, 读档只在有 stats 时才覆盖, 读个旧码
     心情学力零花钱全是上一局的。 */
  (function(){
    var s=__svObj(d.stats), defs={mood:72,sleep:76,fatigue:18,hunger:34,study:38,social:50};
    out.stats={};
    for(var k in defs)out.stats[k]=__svNum(s[k],defs[k],0,100);
    out.stats.money=__svNum(s.money,300,0,999999);
  })();
  var b=__svObj(d.board); out.board={};
  var bn=0;
  for(var bk in b){ if(bn++>=40)break; if(__svBadKey(bk))continue;
    if(typeof b[bk]==="string")out.board[bk]=b[bk].slice(0,24); }
  if(d.campaign&&typeof d.campaign==="object"){
    var cp=__svObj(d.campaign);
    out.campaign={
      day:__svInt(cp.day,0,0,30), study:__svNum(cp.study,38,0,100),
      exams:(Array.isArray(cp.exams)?cp.exams:[]).slice(0,40)
        .filter(function(e){return e&&typeof e==="object"})
        .map(function(e){return {left:__svInt(e.left,0,0,400),
          name:__svStr(e.name,12), score:__svNum(e.score,0,0,750),
          topPct:__svNum(e.topPct,0,0,100), parts:__svStr(e.parts,80),
          partScores:(Array.isArray(e.partScores)?e.partScores:[]).slice(0,8)
            .filter(function(p){return p&&typeof p==="object"})
            .map(function(p){return {n:__svStr(p.n,8),
              score:__svNum(p.score,0,0,300), max:__svNum(p.max,0,0,300)}})}})
        /* 旧存档里重过同一天攒下的同名考试只留最新一条 (A223) */
        .filter(function(e,i,arr){
          return arr.map(function(x){return x.name}).lastIndexOf(e.name)===i}),
      missedExams:__svInt(cp.missedExams,0,0,99),
      missedNames:(Array.isArray(cp.missedNames)?cp.missedNames:[])
        .filter(function(x){return typeof x==="string"&&x})
        .map(function(x){return x.slice(0,12)}).slice(0,20),
      totalDone:__svInt(cp.totalDone,0,0,99999),
      totalLate:__svInt(cp.totalLate,0,0,99999),
      carry:cp.carry&&typeof cp.carry==="object"
        ?{mood:__svNum(cp.carry.mood,68,0,100),sleep:__svNum(cp.carry.sleep,76,0,100)}:null,
      finished:!!cp.finished, money:__svNum(cp.money,300,0,999999),
      social:__svNum(cp.social,50,0,100), repeat:__svInt(cp.repeat,0,0,99),
      introDay:__svInt(cp.introDay,-1,-1,30),
      postStage:typeof cp.postStage==="string"?cp.postStage.slice(0,24):null,
      gk:__svNum(cp.gk,0,0,750),
      uni:typeof cp.uni==="string"?cp.uni.slice(0,40):null,
      summerTx:__svStr(cp.summerTx,2000)};
  }else out.campaign=null;
  if(d.life&&typeof d.life==="object"){
    var lf=__svObj(d.life), pr=__svObj(lf.progress);
    out.life={
      day:__svInt(lf.day,-1,-1,30),
      goals:(Array.isArray(lf.goals)?lf.goals:[])
        .filter(function(g){return typeof g==="string"&&
          (!goalIds||goalIds.indexOf(g)>=0)}).slice(0,12),
      progress:{talkNames:(Array.isArray(pr.talkNames)?pr.talkNames:[])
          .filter(function(x){return typeof x==="string"})
          .map(function(x){return x.slice(0,16)}).slice(0,40),
        lesson:__svInt(pr.lesson,0,0,9999), meal:__svInt(pr.meal,0,0,9999),
        medal:__svInt(pr.medal,0,0,9999), act:__svInt(pr.act,0,0,9999),
        healthy:__svInt(pr.healthy,0,0,9999)},
      done:__svFlagMap(lf.done), bonusDay:__svInt(lf.bonusDay,-1,-1,30),
      acts:__svActMap(lf.acts),
      rel:{}, points:__svInt(lf.points,0,0,999999),
      totalActs:__svInt(lf.totalActs,0,0,99999),
      totalTalks:__svInt(lf.totalTalks,0,0,99999),
      helped:__svInt(lf.helped,0,0,99999), shots:__svInt(lf.shots,0,0,99999),
      goalsDone:__svInt(lf.goalsDone,0,0,99999),
      baseStudy:__svNum(lf.baseStudy,38,0,100),
      baseSocial:__svNum(lf.baseSocial,50,0,100),
      /* A548 圈子小目标的早上总和跟码走, -1=旧存档没记 */
      baseCircleSum:__svInt(lf.baseCircleSum,-1,-1,500),
      subj:__svNumMap(lf.subj,0,300), wrong:__svNumMap(lf.wrong,0,9999),
      fixed:__svInt(lf.fixed,0,0,99999), fixDay:__svNumMap(lf.fixDay,-1,30),
      ach:__svFlagMap(lf.ach), bestDay:__svInt(lf.bestDay,0,0,9999),
      noLateDays:__svInt(lf.noLateDays,0,0,9999),
      daysDone:__svInt(lf.daysDone,0,0,9999),
      seasons:__svFlagMap(lf.seasons), snowDay:__svInt(lf.snowDay,0,0,1),
      target:__svInt(lf.target,0,0,999999),
      diary:(Array.isArray(lf.diary)?lf.diary:[]).slice(0,60)
        .filter(function(e){return e&&typeof e==="object"})
        .map(function(e){return {key:__svStr(e.key,24),
          day:__svInt(e.day,0,0,30), left:__svInt(e.left,0,0,400),
          label:__svStr(e.label,40), season:__svStr(e.season,12),
          wx:__svStr(e.wx,12), score:__svNum(e.score,0,0,9999),
          grade:__svStr(e.grade,8), title:__svStr(e.title,60),
          tx:__svStr(e.tx,2000), meta:__svStr(e.meta,300)}}),
      spent:__svNum(lf.spent,0,0,999999), treats:__svInt(lf.treats,0,0,99999),
      plusMeals:__svInt(lf.plusMeals,0,0,99999),
      allowance:__svNum(lf.allowance,0,0,999999),
      buyDay:__svNumMap(lf.buyDay,-1,30), small:__svStrMap(lf.small),
      daySpent:__svNum(lf.daySpent,0,0,999999),
      /* 作息数值锁与当日状态跟码走 (A231/A232): 不带的话读档
         回来重过同一天数值又能叠一遍、随机事件重刷、假条作废 */
      taskDone:__svFlagMap(lf.taskDone),
      dayState:(function(){var ds=__svObj(lf.dayState);
        if(typeof ds.stamp!=="string"||!ds.stamp)return null;
        var w={},src=__svObj(ds.warn);
        ["sleep","fatigue","hunger","mood"].forEach(function(k){
          if(src[k])w[k]=1; });
        var ms={},msrc=__svObj(ds.miss);
        for(var mk in msrc){var mi=+mk;
          if(msrc[mk]&&mi>=0&&mi<64&&Math.floor(mi)===mi)ms[mi]=1;}
        return {stamp:ds.stamp.slice(0,24),ev:__svInt(ds.ev,0,0,2),
          warn:w,leave:__svInt(ds.leave,0,0,1800),miss:ms};})()};
    var rel=__svObj(lf.rel), rn=0;
    for(var rk in rel){ if(rn++>=64)break; if(__svBadKey(rk))continue;
      var rv=__svObj(rel[rk]);
      out.life.rel[rk]={pts:__svNum(rv.pts,0,0,9999),
        talks:__svInt(rv.talks,0,0,99999), last:__svStr(rv.last,32) /* A562 双戳 */}; }
  }
  /* A254 pos+bully 白名单: 位置钳校园范围, 恶霸状态逐字段清洗 */
  if(Array.isArray(d.pos)&&d.pos.length>=3)
    out.pos=[__svNum(d.pos[0],129.5,-330,330),__svNum(d.pos[1],0,0,40),
             __svNum(d.pos[2],8,-300,300),__svNum(d.pos[3],0,-7,7)];
  else out.pos=null;
  /* A555 place 白名单: 场景种类/楼栋/房间类型只认现有表, 坐标钳
     范围, 手改码不能把人塞进不存在的楼或飞到天外。旧码没有
     place 回 null, 读档走旧 pos/出生点。 */
  out.place=(function(){
    var p=__svObj(d.place);
    if(["out","building","room","roof","bike"].indexOf(p.kind)<0)return null;
    var bids=["lide","teach2","teach3","labW","lab","admin","annexA",
      "art","gym","canteen","boy1","boy2","girl1","girl2","teacher",
      "bath","guard"];
    if((p.kind==="building"||p.kind==="room"||p.kind==="roof")&&
       bids.indexOf(p.b)<0)return null;
    var rm=__svObj(p.room), ret=__svObj(p.ret), xs=__svObj(ret.xs);
    return {kind:p.kind,b:bids.indexOf(p.b)>=0?p.b:null,
      fi:__svInt(p.fi,0,0,12),
      room:p.kind==="room"?{n:__svStr(rm.n,24).replace(/[<>&"']/g,""),
        type:["class","empty","office","lab","dorm","corridor","canteen",
          "storage","wc","bath","lobby","art","gym","guard"].indexOf(rm.type)>=0?rm.type:"",
        gender:["m","f"].indexOf(rm.gender)>=0?rm.gender:null,
        who:["teacher","boy","girl"].indexOf(rm.who)>=0?rm.who:null}:null,
      direct:!!p.direct,
      ret:(p.kind==="room"&&p.ret&&typeof p.ret==="object")?
        {fi:__svInt(ret.fi,0,0,12),x:__svNum(ret.x,0,-60,60),
         z:ret.z==null?null:__svNum(ret.z,0,-60,60),bridge:!!ret.bridge,
         xs:(ret.xs&&typeof ret.xs==="object")?
           {front:xs.front==null?null:__svNum(xs.front,0,-60,60),
            back:xs.back==null?null:__svNum(xs.back,0,-60,60)}:null}:null,
      bike:__svInt(p.bike,-1,-1,20),
      x:__svNum(p.x,129.5,-330,330),y:__svNum(p.y,0,0,80),
      z:__svNum(p.z,8,-300,300),yaw:__svNum(p.yaw,0,-7,7),
      pitch:__svNum(p.pitch,.24,-.7,1.4),
      camDist:__svNum(p.camDist,9.5,1,30),
      camMode:__svInt(p.camMode,0,0,3),
      pose:["sit","nap","lie"].indexOf(p.pose)>=0?p.pose:null,
      free:!!p.free,fly:!!p.fly,drone:!!p.drone,noclip:!!p.noclip,
      mul:[1,2,3,5].indexOf(p.mul)>=0?p.mul:1};
  })();
  var bl=__svObj(d.bully);
  function __svMap(o,lo,hi){var src=__svObj(o),r={},n=0;
    for(var k in src){if(n++>=16)break;if(__svBadKey(k))continue;
      r[k.slice(0,12)]=__svNum(src[k],lo,lo,hi)}return r}
  function __svFlags(o){var src=__svObj(o),r={},n=0;
    for(var k in src){if(n++>=16)break;if(__svBadKey(k))continue;
      r[k.slice(0,12)]=!!src[k]}return r}
  /* A562 双模式账本白名单: 只认高三/漫游日期键, 最多留四本,
     每本逐字段清洗; 不补这里新字段会被洗掉、读档又变单本。 */
  function __svDayKey(k){
    return /^(gao\d+-\d+|roam\d{4}-\d{1,2}-\d{1,2})$/.test(k)?k:null}
  function __svDailyEntry(x,key){x=__svObj(x);
    return {key:key||__svStr(x.key,24),mini:!!x.mini,talk:!!x.talk,
      prop:!!x.prop,rewarded:!!x.rewarded,
      apologyDay:__svStr(x.apologyDay,24)}}
  function __svDailyBy(o){var src=__svObj(o),r={},n=0;
    for(var k in src){if(n>=4)break;if(!__svDayKey(k))continue;
      r[k]=__svDailyEntry(src[k],k);n++}return r}
  function __svSubjDayBy(o){var src=__svObj(o),r={},n=0;
    for(var k in src){if(n>=4)break;if(!__svDayKey(k))continue;
      var v=__svObj(src[k]);
      r[k]={key:k,counts:__svMap(v.counts,0,99)};n++}return r}
  function __svErrandDayBy(o){var src=__svObj(o),r={},n=0;
    for(var k in src){if(n>=4)break;if(!__svDayKey(k))continue;
      var v=__svObj(src[k]);
      r[k]={key:k,n:__svInt(v.n,0,0,99)};n++}return r}
  out.bully={circles:__svMap(bl.circles,0,100),subjLv:__svMap(bl.subjLv,0,5),
    trouble:__svInt(bl.trouble,0,0,5),trust:__svNum(bl.trust,60,0,100),
    daily:__svDailyEntry(bl.daily),
    dailyBy:__svDailyBy(bl.dailyBy),
    mile:__svFlags(bl.mile),endings:__svFlags(bl.endings),
    /* A267 小道具收集白名单: 只认 0-7 号道具与手里物品名 */
    props:(function(){var p=__svObj(bl.props),got=[];
      (Array.isArray(p.got)?p.got:[]).forEach(function(i){
        i=i|0; if(i>=0&&i<8&&got.indexOf(i)<0)got.push(i); });
      return {got:got,holding:(typeof p.holding==="string"&&p.holding)?
        __svStr(p.holding,12).replace(/[<>&"']/g,"")||null:null};})(),
    /* A255 主线/跑腿/课程防刷/完成度进存档白名单 */
    questCh:__svInt(bl.questCh,0,0,6),questStep:__svInt(bl.questStep,0,0,3),
    errands:__svInt(bl.errands,0,0,9999),questTalks:__svFlags(bl.questTalks),
    questScenes:__svFlags(bl.questScenes),
    compMile:__svFlags(bl.compMile),
    subjDayKey:__svStr(bl.subjDayKey,24),subjDay:__svMap(bl.subjDay,0,99),
    subjDayBy:__svSubjDayBy(bl.subjDayBy),
    errandDayKey:__svStr(bl.errandDayKey,24),errandDayN:__svInt(bl.errandDayN,0,0,99),
    errandDayBy:__svErrandDayBy(bl.errandDayBy),
    /* A266 进行中的跑腿单白名单: 目标 id/物品/报酬逐字段清洗 */
    errand:(function(){var e=__svObj(bl.errand);
      if(typeof e.toId!=="string"||!e.toId)return null;
      return {toId:__svStr(e.toId,12),
        item:__svStr(e.item,24).replace(/[<>&"']/g,"")||"东西",
        pay:__svInt(e.pay,15,0,999),
        kind:["send","message","return","fetch"].indexOf(e.kind)>=0?
          e.kind:"send",
        stage:e.stage===1?1:0,
        fromId:typeof e.fromId==="string"?__svStr(e.fromId,12):null,
        spotN:typeof e.spotN==="string"?__svStr(e.spotN,12):null,
        spotX:__svInt(e.spotX,0,-400,400),spotZ:__svInt(e.spotZ,0,-400,400),
        fromCircle:typeof e.fromCircle==="string"?
          __svStr(e.fromCircle,8):null};})(),
    roster:(Array.isArray(bl.roster)?bl.roster:[])
      .map(function(x){return __svStr(x,8).replace(/[<>&"']/g,"")}).slice(0,20),
    /* A259 补白名单: A257 partner/albumMeta 进了存档码却被清洗洗掉,
       读档恋爱对象照样丢; 现在按名字/清单清洗保留 */
    partner:(typeof bl.partner==="string"&&bl.partner.trim())?
      bl.partner.replace(/[<>&"']/g,"").trim().slice(0,12):null,
    /* A569 对象认名册 id 不认名字: 改成和别人同名时按名字找
       会认错人, 有 id 先按 id 找, 旧码没 id 才按名字。 */
    partnerId:(typeof bl.partnerId==="string"&&bl.partnerId.trim())?
      bl.partnerId.replace(/[<>&"']/g,"").trim().slice(0,12):null,
    albumMeta:(Array.isArray(bl.albumMeta)?bl.albumMeta:[]).slice(0,12)
      .map(function(a){a=__svObj(a);
        return {place:__svStr(a.place,16)||"校园",when:__svStr(a.when,24)}})};
  /* A259 设置与按钮布局白名单: 档位钳范围, 布局只认现有按钮 id。
     A685 偏移不再钳 ±240 (拖到画面另一边是合法位置, 截了读档
     就拽回角落), 与存/读共用 02c1 的宽界尺; 防码被改后按钮
     飞出屏幕靠恢复后的拉回扫描 (A677/A678) */
  /* A688/A689/A692 名单与 02c1 共用 (含飞行升降、油门
     滑条与望远变焦), 拿不到时同名单兜底, 不让它们的
     偏移被清洗掉 */
  var ui=__svObj(d.ui), layout={},
    layIds=(typeof __layoutBtnIds!=="undefined"&&
      Array.isArray(__layoutBtnIds))?__layoutBtnIds:
      ["btnBino","btnRun","btnJump","btnWheel","btnDodge",
       "btnSocialGood","btnSocialBad","btnGrab","btnTaunt",
       "btnAtk","btnAct","btnDown","btnUp","thrWrap",
       "binoIn","binoOut"];
  var laySrc=__svObj(ui.layout);
  var layOff=(typeof __layoutOffsetSave==="function")?
    __layoutOffsetSave:
    function(v){return __svInt(v,0,-3200,3200)};
  layIds.forEach(function(id){var o=laySrc[id];
    if(Array.isArray(o)&&isFinite(+o[0])&&isFinite(+o[1]))
      layout[id]=[layOff(o[0]),layOff(o[1])];});
  out.ui={hudSize:__svInt(ui.hudSize,1,0,2),hudAlpha:__svInt(ui.hudAlpha,1,0,2),
    leftHand:!!ui.leftHand,sens:__svInt(ui.sens,1,0,2),
    sound:__svInt(ui.sound,0,0,2),
    /* A269 PC 键位预设白名单: 只认 0-2 三套预设 */
    keyPreset:__svInt(ui.keyPreset,0,0,2),
    /* A570 建筑名牌开关进设置存档: 旧码没这字段默认开 */
    labels:ui.labels!==false,
    /* A571 暂停菜单剩下的偏好开关进设置存档: 绑骨默认开、
       程序化行走/BGM 默认关, 旧码没字段回默认; 状态面板
       收没收没选过就是 null, 按设备默认 (手机收桌面展) */
    rig:ui.rig!==false, proc:!!ui.proc, bgm:!!ui.bgm,
    statsOff:typeof ui.statsOff==="boolean"?ui.statsOff:null,
    quality:["自动","流畅","均衡","精细"].indexOf(ui.quality)>=0?ui.quality:"自动",
    layout:layout};
  /* A570 同学名单白名单: 最多 12 位 (A218 上限), 同名只留
     第一位, 外观/班级/位置逐字段清洗; 旧码没有 fr 回空表,
     读档把当前校园里的同学清掉不串上一局 (A549 同规矩)。
     橘猫次数钳范围, 旧码回 0。 */
  out.fr=[]; var _frSeen={};
  (Array.isArray(d.fr)?d.fr:[]).forEach(function(f){
    if(out.fr.length>=12||!f||typeof f!=="object")return;
    var nm=__svStr(f.name,8).replace(/[<>&"']/g,"").trim();
    if(!nm||_frSeen[nm])return; _frSeen[nm]=1;
    var fc=__svCustom(f.c); fc.name=nm;
    out.fr.push({name:nm,cls:__svInt(f.cls,0,0,20),
      o:__svInt(f.o,0,0,_oMax),
      id:["boy","girl","commuter"].indexOf(f.id)>=0?f.id:"boy",
      c:fc,x:__svNum(f.x,124,-330,330),z:__svNum(f.z,12,-300,300),
      idx:__svInt(f.idx,0,0,11)});});
  out.cat=__svInt(d.cat,0,0,999);
  /* A724 店铺账本清洗: 衣服只认目录内的下标、发型只认理发
     解锁款 id, 手改码塞的未知项丢掉; 旧码没有 shop 回空账本 */
  (function(){
    var sh=__svObj(d.shop), so=[], shh=[], shc=[], sha=[];
    (Array.isArray(sh.o)?sh.o:[]).forEach(function(i){
      i=Math.round(+i);
      if(i>=4&&i<=_oMax&&so.indexOf(i)<0)so.push(i); });
    (Array.isArray(sh.h)?sh.h:[]).forEach(function(h){
      if(["long","twintail","braid","sweep","crop","curly",
          "wolf","quiff","bob","halfup"].indexOf(h)>=0&&
         shh.indexOf(h)<0)shh.push(h); });
    (Array.isArray(sh.c)?sh.c:[]).forEach(function(c){
      c=Math.round(+c);
      if([0x6a4630,0x8a6a44,0x5a2e2a,0x2e3440].indexOf(c)>=0&&
         shc.indexOf(c)<0)shc.push(c); });
    (Array.isArray(sh.a)?sh.a:[]).forEach(function(a){
      if(["capB","capW","bucket"].indexOf(a)>=0&&
         sha.indexOf(a)<0)sha.push(a); });
    out.shop={o:so,h:shh,c:shc,a:sha,
      spent:__svNum(sh.spent,0,0,999999)};
  })();
  return out;
}
/* 读档恢复天空的判定 (A226): 旧码/主菜单码 wx 或 man 为 null 就
   不恢复 (漫游按入口走现实时间, 高三按季节天气); 高三里「粉紫
   黄昏」是拨钟预设不是天色 (A120), 码里混进 dusk 不恢复, 季节
   天气说了算。雪夜/黄昏/晨雾都是手动时间预设, man 被改成 false
   也按手动恢复, 不然下一帧被现实钟拽走、天气和钟对不上;
   晴天和下雨手动/现实都成立, 照码里记的走。 */
function saveSkyPlan(d){
  if(!d||d.man==null)return null;
  if(["clear","dusk","rain","fog","snow"].indexOf(d.wx)<0)return null;
  if(d.mode==="gao"&&d.wx==="dusk")return null;
  return {wx:d.wx,
    manual:!!d.man||d.wx==="snow"||d.wx==="dusk"||d.wx==="fog",
    time:d.t};
}
/*__savePureEnd*/
function decodeCode(txt){
  txt=String(txt||"").trim().replace(/\s+/g,"");
  var i=txt.indexOf("XZEZ1."); if(i<0)throw new Error("没找到码");
  /* 同学从微信整段复制时码前后常带中文和标点: 只取码本身那串字符,
     后面跟的「就这个」「。」之类不进解码, 不然 atob 直接抛错、好码也读不出来 */
  var m=txt.slice(i+6).match(/^[A-Za-z0-9_-]+/); if(!m||m[0].length>262144)throw new Error("码不对");   /* 超大粘贴先拒, 不让 atob/JSON 把页面卡死 (A132) */
  var b64=m[0].replace(/-/g,"+").replace(/_/g,"/");
  while(b64.length%4)b64+="=";
  var bin=atob(b64), bytes=new Uint8Array(bin.length);
  for(var q=0;q<bin.length;q++)bytes[q]=bin.charCodeAt(q);
  var d=JSON.parse(new TextDecoder().decode(bytes));
  if(!d||d.v!==1||!d.c)throw new Error("码不对");
  return sanitizeSaveData(d,
    typeof LIFE_GOAL_DEFS!=="undefined"?Object.keys(LIFE_GOAL_DEFS):null);
}
function syncCustomUI(){
  $("customName").value=custom.name||"";
  document.querySelectorAll("#hairRow button").forEach(function(b){b.classList.toggle("sel",b.dataset.h===custom.hair)});
  document.querySelectorAll("#hairCRow button").forEach(function(b){b.classList.toggle("sel",+b.dataset.c===custom.hairC)});
  $("btnGlasses").textContent="眼镜："+(custom.glasses?"戴着":"不戴");
  $("btnGlasses").classList.toggle("sel",!!custom.glasses);
  $("btnPack").textContent="书包："+(custom.pack!==false?"背着":"不背");
  $("btnPack").classList.toggle("sel",custom.pack!==false);
  $("hSlider").value=custom.h||174; $("hLab").textContent=(custom.h||174)+" cm";
  document.querySelectorAll("#idGrid .choice").forEach(function(b){b.classList.toggle("sel",b.dataset.id===identity)});
  document.querySelectorAll("#outfitGrid .choice").forEach(function(b){b.classList.toggle("sel",+b.dataset.o===outfitIdx)});
}
/* A262 多槽位存档: 三个本机槽互不覆盖(自动存档照旧单独一份),
   槽里存同一段存档码+一句人话标签, 读取走现有读档全流程。
   A573 槽位防误触: 旧版「存入」直接覆盖旧档、「读取」紧挨着
   存入一点就换掉当前这一局, 还没有清空入口; 槽坏了又显示
   「空着」且读取按钮还亮着。现在覆盖/读取/清空都先武装再
   确认(5 秒不确认自动解除, 关面板也解除), 空槽存入照常
   一点就存; 标签按码现解(关键日/主线章/地点/钟点/班级/
   纪念章+存入时间), 旧槽也看得清, 坏槽明说读不出来。 */
/*__slotPureStart*/
function slotArmPlan(action,occupied,armed,slot,now){
  if(action!=="save"&&action!=="load"&&action!=="clear")return "blocked";
  if(!occupied)return action==="save"?"do":"blocked";
  if(!(armed&&armed.action===action&&armed.slot===slot&&
    now<armed.until))return "arm";
  /* A639 双击不算确认 (同 armConfirmPlan): 武装后 400ms 内
     的第二下是同一次双击, 还没看清「确认覆盖」就点穿了 */
  if(armed.at!==null&&armed.at!==undefined&&
    isFinite(+armed.at)&&now-armed.at<400)
    return "wait";
  return "do";
}
function saveSummaryParts(d,days,buildings,fmtFn,compact){
  var parts=[]; if(!d||typeof d!=="object")return parts;
  if(d.mode==="gao"){
    var day=d.campaign&&isFinite(+d.campaign.day)?
      Math.max(0,d.campaign.day|0):0;
    var cd=days&&days.length?days[Math.min(day,days.length-1)]:null;
    if(cd&&cd.label)parts.push(cd.label+
      (String(cd.label).indexOf("倒计时")<0&&isFinite(+cd.left)?
        " · 倒计时 "+cd.left+" 天":""));
    else parts.push("重回高三");
    /* questCh 是 0 起的章号(6=主线走完), 旧继续摘要直接报
       questCh 本身, 第二章说成第一章、走完还说第六章 */
    var ch=d.bully&&isFinite(+d.bully.questCh)?
      Math.max(0,Math.min(6,d.bully.questCh|0)):0;
    parts.push(ch>=6?"主线已完成":"主线第 "+(ch+1)+" 章");
  }else parts.push("漫游校园");
  if(d.place&&(d.place.kind==="building"||d.place.kind==="room"||
               d.place.kind==="roof"||d.place.kind==="bike")){
    var pb=buildings?buildings.filter(function(q){
      return q.id===d.place.b})[0]:null;
    if(d.place.kind==="bike")parts.push("骑着车");
    else if(pb)parts.push(pb.n+
      (d.place.kind==="roof"?"楼顶":
       d.place.room&&d.place.room.n?" · "+d.place.room.n:""));
  }
  if(isFinite(+d.t)&&fmtFn)parts.push(fmtFn(+d.t));
  if(d.cls)parts.push("高三"+d.cls+"班");
  else if(d.mode==="gao"&&!compact)parts.push("通用高三");
  if(!compact||d.mode!=="gao")
    parts.push("纪念章 "+(String(d.md||"").split("1").length-1)+"/14");
  return parts;
}
/*__slotPureEnd*/
function slotKey(i){return "xzez-slot"+i}
var __slotArm=null,__slotArmTimer=0;
function clearSlotArm(){
  __slotArm=null;
  if(__slotArmTimer){clearTimeout(__slotArmTimer);__slotArmTimer=0}
}
function slotSummary(d){
  return saveSummaryParts(d,
    typeof CAMPAIGN_DAYS!=="undefined"?CAMPAIGN_DAYS:null,
    typeof BUILDINGS!=="undefined"?BUILDINGS:null,
    typeof fmt==="function"?fmt:null).join(" · ");
}
function slotSavedAt(rec){
  var ts=rec&&isFinite(+rec.ts)?+rec.ts:0;
  if(ts>0)return new Date(ts).toLocaleString("zh-CN",
    {month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
  var meta=rec&&typeof rec.meta==="string"?rec.meta:"";
  var m=meta.match(/\d+月\d+日[^·]*$/);
  return m?m[0].trim():"";
}
function readSlot(i){
  var raw=null; try{raw=localStorage.getItem(slotKey(i))}catch(e){}
  var rec=null,data=null;
  if(raw){try{rec=JSON.parse(raw)}catch(e){}}
  if(rec&&typeof rec.code==="string"){
    try{data=decodeCode(rec.code)}catch(e){}}
  return {raw:raw,rec:rec,data:data,occupied:!!raw,readable:!!data,
    label:data?slotSummary(data):"",savedAt:slotSavedAt(rec)};
}
function armSlot(i,action,label){
  clearSlotArm();
  var _armNow=Date.now();   /* A639 记武装时刻, 双击第二下不算确认 */
  __slotArm={slot:i,action:action,at:_armNow,until:_armNow+5000};
  var note=$("saveNote");
  if(note)note.textContent=
    action==="save"?"槽 "+i+" 里已经有「"+label+"」。再点一次「确认覆盖」，旧的那份就换成现在这一局；不点就没事。":
    action==="load"?"读取槽 "+i+"（"+label+"）会换掉当前这一局，自动存档也会跟着换。想留当前进度，先存到别的槽或复制存档码；确认就再点一次「确认读取」。":
    "清空槽 "+i+"（"+label+"）后这份本机存档就没了。再点一次「确认清空」；不点就没事。";
  __slotArmTimer=setTimeout(function(){
    __slotArm=null; __slotArmTimer=0;
    if(!$("saveOverlay").classList.contains("hidden")){
      renderSlots();
      if(note)note.textContent="刚才那一下没确认，存档没动。";
    }
  },5000);
  renderSlots();
}
function slotAction(i,action){
  if($("saveOverlay").classList.contains("hidden"))return;   /* 面板关了隐藏按钮不许隔层确认 */
  var s=readSlot(i);
  var plan=slotArmPlan(action,s.occupied,__slotArm,i,Date.now());
  if(plan==="blocked"||plan==="wait")return;   /* A639 双击第二下先等看清, 武装原样留着 */
  if(plan==="arm"){
    armSlot(i,action,s.readable?s.label:"读不出来的存档"); return;
  }
  clearSlotArm();
  if(action==="save"){
    var d=saveData(),now=new Date(),label=slotSummary(d);
    try{localStorage.setItem(slotKey(i),
      JSON.stringify({code:encodeCode(d),meta:label,ts:now.getTime()}));
      $("saveNote").textContent="存进槽 "+i+" 了："+label;
    }catch(e){$("saveNote").textContent="本机存不下了，复制存档码存备忘录更稳。"}
    renderSlots();
  }else if(action==="load"){
    if(!s.readable||!s.rec||typeof s.rec.code!=="string"){
      $("saveNote").textContent="这个槽读不出来，可以覆盖存入或清空。";
      renderSlots(); return;
    }
    $("saveIn").value=s.rec.code;
    window.__loadPreConfirmed=true;   /* A577 槽位已二次确认过 (A573), 不重复拦 */
    $("btnLoadCode").click();
  }else{
    try{localStorage.removeItem(slotKey(i));
      $("saveNote").textContent="槽 "+i+" 清空了。";
    }catch(e){$("saveNote").textContent="这个槽没清掉，本机存储被拦了。"}
    renderSlots();
  }
}
/* 存档面板认连点 (A645): A642–A644 原地重渲染补了生活/
   地图/小游戏, 存档还漏着——确认「请 TA 回去」整行消失,
   下面同学行和粘码按钮顶上来, 双击第二下落在下一位同学
   的「请 TA 回去」上替他武装、或落在「这是我的存档」上;
   武装 5 秒过期定时器原地重画, 「确认覆盖」缩回「覆盖
   存入」, 旁边读取/清空跟着挪, 正要点下去的手指落错钮。
   面板露着时槽位/名单一重画就重新记账, 同一把 300ms
   尺; openSave 是藏着先画再露面, 不记、等露面观察,
   键盘回车/手柄确认照常不拦。 */
function saveRestamp(){
  if(typeof overlayRestampDue==="function"&&
     overlayRestampDue(!$("saveOverlay").classList.contains("hidden"))&&
     window.__overlayRestamp)
    window.__overlayRestamp("saveOverlay");
}
function renderSlots(){
  var box=$("slotList"); if(!box)return;
  box.innerHTML="";
  for(var i=1;i<=3;i++)(function(i){
    var s=readSlot(i);
    var row=document.createElement("div"); row.className="slotRow";
    var info=document.createElement("div"); info.className="slotInfo";
    info.textContent="槽 "+i+" · "+(!s.occupied?"空着":
      s.readable?s.label+(s.savedAt?" · 存于 "+s.savedAt:""):
      "这个槽读不出来（可覆盖存入或清空）");
    function mkBtn(action,text,armedText,disabled){
      var b=document.createElement("button");
      var armed=__slotArm&&__slotArm.slot===i&&
        __slotArm.action===action&&Date.now()<__slotArm.until;
      b.textContent=armed?armedText:text;
      if(armed)b.className="arm";
      b.disabled=!!disabled;
      b.setAttribute("aria-label",(armed?armedText:text)+"槽 "+i);
      b.onclick=function(){slotAction(i,action)};
      return b;
    }
    row.appendChild(info);
    row.appendChild(mkBtn("save",s.occupied?"覆盖存入":"存入","确认覆盖",false));
    row.appendChild(mkBtn("load","读取","确认读取",!s.readable));
    row.appendChild(mkBtn("clear","清空","确认清空",!s.occupied));
    box.appendChild(row);
  })(i);
  saveRestamp();   /* A645 露着重画重新记账 */
}
function openSave(){
  if($("customName"))custom.name=$("customName").value.trim().slice(0,8);
  $("saveOut").value=encodeCode(saveData());
  clearSlotArm();   /* A573 关掉再打开不带着上次的确认状态 */
  clearLoadArm(); clearFriendArm();   /* A577/A635 读档/送走同学的武装同理, 定时器一并清 */
  renderSlots();
  renderFriends();   /* A570 名单可看可送走, 不再只报一句名字 */
  $("saveNote").textContent="";
  $("pauseOverlay").classList.add("hidden");
  $("saveOverlay").classList.remove("hidden"); paused=true;
}
$("btnSaveMenu").onclick=openSave;
/* 复制兜底 (A118): 剪贴板 API 被微信内嵌浏览器拦时走临时文本框,
   不动用户正在写的留言原文 (旧版把拼好的全文塞回留言框, 复制失败
   原文就被污染, 再点发送会把昵称和定位一起发出去);
   execCommand 返回 false 就如实说没复制上, 不假报成功。 */
function copyTextFallback(text){
  var t=document.createElement("textarea");
  t.value=text; t.setAttribute("readonly","");
  /* 临时框字号 16px (A191): 它要 focus+select, 字号小了 iOS
     会把整页放大到这个屏幕外的框上, 复制完画面还放大着。 */
  t.style.position="fixed"; t.style.left="-9999px"; t.style.top="0";
  t.style.fontSize="16px";
  document.body.appendChild(t);
  t.focus(); t.select(); t.setSelectionRange(0,text.length);
  var ok=false;
  try{ok=document.execCommand("copy")}catch(e){ok=false}
  document.body.removeChild(t);
  return ok;
}
/* ============ 留言箱 (2026-12-21 用户微信: 同学直接在游戏里提意见) ============
2026-12-22 接作者自己的 Cloudflare 匿名留言后端: 游戏内直接 POST,
不用注册不用跳出。前端只有公开接口地址, 没有任何口令/token/邮箱。
发送失败 (网络拦/超时) 留言不丢, 复制微信发兜底一直在。 */
(function(){
function openMsg(){ $("msgOverlay").classList.remove("hidden"); paused=true;
$("msgOverlay").querySelector(".sheet").scrollTop=0;}
$("btnMsgMenu").onclick=openMsg;
$("btnMsgPause").onclick=function(){ $("pauseOverlay").classList.add("hidden"); openMsg()};
$("btnMsgClose").onclick=function(){ $("msgOverlay").classList.add("hidden");
syncPausedAfterClose()};   /* A199 */
/* A630 昵称框回车跳到留言框接着写, 不用再点一下 */
$("msgName").addEventListener("keydown",function(e){
  if(e.key==="Enter"&&!e.isComposing){e.preventDefault();
    $("msgText").focus()}});
function msgBody(){
var name=($("msgName").value||"").trim()||"没留名";
var text=($("msgText").value||"").trim();
var where=($("place").textContent||"").trim();
var cls=(typeof myClass!=="undefined"&&myClass)?"高三"+myClass+"班":"通用高三学生（未选班）";
var modeTx=mode==="gao"?"重回高三":(mode==="roam"?(snow?"雪夜校园":"漫游"):"主菜单");
return {name:name,text:text,cls:cls,modeTx:modeTx,where:where,
meta:"版本 "+GAME_VERSION+" · 班级 "+cls+" · 模式 "+modeTx+
(where?" · 当时在 "+where:"")+" · "+new Date().toLocaleString("zh-CN")};
}
$("btnMsgCopy").onclick=function(){
var m=msgBody();
if(m.text.length<2){ $("msgNote").textContent="先写两句再复制——哪儿不像、哪儿卡、想加什么都行。"; $("msgText").focus(); return}
var all=""+m.name+"\n"+m.text+"\n（"+m.meta+"）";
function done(){$("msgNote").textContent="复制好了，粘到微信发给作者也一样。"}
if(navigator.clipboard&&navigator.clipboard.writeText)
navigator.clipboard.writeText(all).then(done,function(){fallback()});
else fallback();
function fallback(){
if(copyTextFallback(all)){done();return}
var t=$("msgText"); t.focus(); t.select();
$("msgNote").textContent="没能自动复制，留言已经全选了，长按复制就行——原文没动，还能直接点「发给作者」。";}
};
var msgSending=false;
$("btnMsgSend").onclick=function(){
if(msgSending)return;
var m=msgBody();
if(m.text.length<2){ $("msgNote").textContent="先写两句再发——哪儿不像、哪儿卡、想加什么都行。";
$("msgText").focus(); return}
msgSending=true;
var btn=$("btnMsgSend"); btn.disabled=true; btn.textContent="发送中…";
$("msgNote").textContent="正在发……";
function finish(){msgSending=false; btn.disabled=false; btn.textContent="发给作者"}
function fail(why){finish();
$("msgNote").textContent=why+"留言还留在这儿没丢：再点一次「发给作者」，或者点「复制留言」粘到微信发给作者，一样算数。"}
var ctrl=null, timer=null;
try{ ctrl=new AbortController();
timer=setTimeout(function(){ctrl.abort()},12000)}catch(e){}
fetch("https://xinzheng-feedback.gaozizhan800.workers.dev/",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({nickname:m.name,message:m.text,"class":m.cls,
mode:m.modeTx,location:m.where,version:GAME_VERSION,time:new Date().toISOString()}),
signal:ctrl?ctrl.signal:undefined
}).then(function(r){
if(timer)clearTimeout(timer);
if(r.ok){ finish(); if($("msgText").value.trim()===m.text)$("msgText").value="";   /* 发送期间新写的不误删 (A133) */
$("msgNote").textContent="收到了，谢谢你。作者会定期汇总看，看过再决定改不改。想再写一条直接写就行。";
if(typeof chime==="function")chime([659,880]); return}
if(r.status===429){ fail("发得太勤了，歇一会儿再发。"); return}
fail("没发出去——留言箱那边回了个错（"+r.status+"）。");
},function(){
if(timer)clearTimeout(timer);
fail("没发出去——网络拦了一下，或者等太久了。");
});
};
})();
$("btnSavePause").onclick=openSave;
$("btnSaveClose").onclick=function(){clearSlotArm();clearLoadArm();clearFriendArm();$("saveOverlay").classList.add("hidden"); syncPausedAfterClose()};   /* A199/A573/A577/A635 关面板解除全部确认武装 (含定时器) */
$("btnCopyCode").onclick=function(){
  var t=$("saveOut");
  function ok(){$("saveNote").textContent="复制好了。发微信给同学，或者存备忘录里，下次粘回来。"}
  function fail(){ t.focus(); t.select();
    $("saveNote").textContent="没能自动复制，码已经全选了，长按复制就行。"; }
  if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(t.value).then(ok,function(){
      if(copyTextFallback(t.value))ok(); else fail()});
  else if(copyTextFallback(t.value))ok(); else fail();
};
$("btnDlCode").onclick=function(){
  var a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([$("saveOut").value],{type:"text/plain"}));
  a.download="新郑二中-存档码.txt";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
};
/* A555 读档恢复 exact place: 返回地点名 (室外回空串), 恢复不了
   回 null 让读档走旧 pos/出生点。进楼/进房/上楼顶都走现有入口
   建场景, 再把人写回存档那一刻的局部坐标; 坐标逐项钳进场景
   范围, 手改码也塞不进墙里。 */
function restorePlaceState(p){
  if(!p||typeof player==="undefined")return null;
  if(typeof __clearBodyForScene==="function")
    __clearBodyForScene();   /* A596 读档前躺着架着格挡不带进存档那一刻; 家具 pose 下面按存档恢复 */
  function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v))}
  var label="", b=null;
  if(p.b&&typeof BUILDINGS!=="undefined")
    b=BUILDINGS.filter(function(q){return q.id===p.b})[0]||null;
  if(p.kind==="building"||p.kind==="room"){
    if(!b)return null;
    var fi=clamp(p.fi|0,0,b.floors.length-1), fl=b.floors[fi];
    if(p.kind==="building"){
      if(b.id==="guard"||typeof enterBuildingWalk!=="function")return null;
      enterBuildingWalk(b,{msg:"回到上次站的地方，接着玩。"});
      if(!bState)return null;
      var zLo=-(bState.D/2+bState.roomDepth+.2), zHi=bState.D/2+1.4;
      if(bState.teach){zLo=-(bState.teach.end+5);zHi=bState.teach.end+5}
      player.position.set(IN.x+clamp(p.x,bState.xMin+.3,bState.xMax-.3),
        clamp(p.y,0,b.floors.length*FLOOR_H),
        IN.z+clamp(p.z,zLo,zHi));
      indoor.floor=b.floors[currentLevel()];
      var bay=typeof roomAt==="function"?
        roomAt(player.position.x-IN.x,player.position.z-IN.z,currentLevel()):null;
      indoor.room={n:bay?bay.room.n:indoor.floor.n+"走廊"};
      label=b.n+" · "+indoor.floor.n+" · "+indoor.room.n;
    }else{
      if(typeof enterRoom!=="function")return null;
      var want=p.room||{}, room=null;
      var pool=(typeof buildingRooms==="function"?buildingRooms(b,fl):fl.rooms)
        .concat(fl.rooms);
      for(var i=0;i<pool.length;i++)
        if(pool[i].n===want.n&&(!want.type||pool[i].type===want.type)){
          room=pool[i]; break}
      if(!room&&want.type==="wc")
        room={n:want.n||fl.n+"卫生间",type:"wc",gender:want.gender};
      if(!room)return null;
      enterRoom(b,fl,room);
      indoor.mode="room"; indoor.direct=!!p.direct;
      indoor.ret=p.ret?{fi:clamp(p.ret.fi|0,0,b.floors.length-1),
        x:p.ret.x,z:p.ret.z,bridge:!!p.ret.bridge,xs:p.ret.xs}:null;
      player.position.set(
        IN.x+clamp(p.x,-indoor.w/2+.35,indoor.w/2-.35),
        clamp(p.y,0,3),
        IN.z+clamp(p.z,-indoor.d/2+.35,indoor.d/2-.35));
      label=b.n+" · "+fl.n+" · "+room.n;
    }
    $("place").textContent=label;
    $("btnExitIndoor").classList.remove("hidden");
  }else if(p.kind==="roof"){
    if(!b||!b.roof||typeof goRoof!=="function")return null;
    goRoof(b);
    player.position.set(
      clamp(p.x,b.roof.x-b.roof.w/2+.4,b.roof.x+b.roof.w/2-.4),
      b.roof.y,
      clamp(p.z,b.roof.z-b.roof.d/2+.4,b.roof.z+b.roof.d/2-.4));
    label=b.roof.label||b.n+"楼顶";
    $("btnExitIndoor").classList.remove("hidden");
  }else if(p.kind==="bike"){
    if(typeof __ride==="undefined"||typeof __bikes==="undefined"||
       !__bikes[p.bike])return null;
    player.position.set(p.x,Math.max(0,p.y),p.z);
    var bk=__bikes[p.bike];
    __ride.bike=bk; __ride.speed=0; __ride.steer=0;
    bk.g.position.set(p.x,0,p.z); bk.g.rotation.z=0;
    label=bk.ebike?"老师的电动车上":"自行车上";
  }else{
    player.position.set(p.x,Math.max(0,p.y),p.z);
  }
  yaw=p.yaw; pitch=p.pitch; camDist=p.camDist;
  player.rotation.y=yaw+Math.PI;
  if(p.kind==="bike"&&__ride.bike)__ride.bike.g.rotation.y=player.rotation.y;
  if(typeof camMode!=="undefined"){
    camMode=clamp(p.camMode|0,0,3); firstPerson=(camMode===2);
    var vs=$("viewSt");
    if(vs&&typeof CAM_MODES!=="undefined")vs.textContent=CAM_MODES[camMode];
  }
  pose=(p.kind!=="bike"&&!p.fly&&!p.drone)?p.pose:null;
  freeMode=!!(p.free||p.fly||p.drone||p.noclip||p.mul>1);
  flying=!!(p.fly||p.drone); drone=!!p.drone; noclip=!!p.noclip;
  moveMul=p.mul||1; flyUp=false; flyDown=false;
  if(typeof syncFreeStateUI==="function")syncFreeStateUI();
  if(typeof renderTeleports==="function")renderTeleports();
  if(typeof clearLandingMotion==="function")clearLandingMotion();
  if(typeof airborne!=="undefined")airborne=false;
  if(typeof velY!=="undefined")velY=0;
  window.__enterCool=2.2;   /* 落点在门洞边也不立刻被进出判定拽走 */
  if(typeof stopCamTour==="function")stopCamTour();
  camera.position.set(player.position.x+Math.sin(yaw)*camDist,
    player.position.y+1.6+Math.sin(pitch)*camDist,
    player.position.z+Math.cos(yaw)*camDist);
  if(typeof __zoneLOD==="function")__zoneLOD(true);
  return label;
}
/* 粘码读档二次确认 (A577): 存档槽读取早有武装确认 (A573),
   粘码这条路却一点就换掉当前这一局、自动存档跟着盖——想点
   「这是同学」手偏一下, 这一世就没了。现在有当前进度可丢时
   第一下只武装并报清要读的是哪份、会换掉什么, 同一段码再
   点一次才真读; 改了码/超时/关面板解除。继续上次与槽位读
   取是明示意图 (槽位已确认过), __loadPreConfirmed 直通;
   主菜单且没自动存档时没什么可丢, 不拦。 */
var __loadArm=null,__loadArmTimer=0;
function clearLoadArm(){
  __loadArm=null;
  if(__loadArmTimer){clearTimeout(__loadArmTimer);__loadArmTimer=0}
  var b=$("btnLoadCode");
  if(b)b.textContent="这是我的存档 · 接着玩";
}
$("saveIn").addEventListener("input",function(){
  if(__loadArm&&$("saveIn").value!==__loadArm.code)clearLoadArm();});
$("btnLoadCode").onclick=function(){
  if($("saveOverlay").classList.contains("hidden"))return;   /* 连发不重读档 (A230) */
  var pre=!!window.__loadPreConfirmed; window.__loadPreConfirmed=false;
  var d; try{d=decodeCode($("saveIn").value)}catch(e){
    clearLoadArm();
    $("saveNote").textContent="这个码读不出来，检查一下有没有少粘一截。"; return}
  if(!pre){
    var hasProgress=(typeof mode!=="undefined"&&mode!=="menu");
    if(!hasProgress){try{hasProgress=!!localStorage.getItem("xzez-auto")}catch(e){}}
    var _loadPlan=hasProgress?armConfirmPlan(__loadArm&&__loadArm.code,
        $("saveIn").value,Date.now(),__loadArm&&__loadArm.until,
        __loadArm&&__loadArm.at):"do";
    if(_loadPlan==="wait")return;   /* A639 双击第二下先等看清 */
    if(_loadPlan!=="do"){
      var _loadNow=Date.now();
      __loadArm={code:$("saveIn").value,at:_loadNow,until:_loadNow+5000};
      $("btnLoadCode").textContent="确认读取 · 换掉当前进度";
      $("saveNote").textContent="读这个码（"+slotSummary(d)+
        "）会换掉当前这一局，自动存档也会跟着换。想留当前进度，先存到上面的槽里或复制存档码；确认就再点一次「确认读取」，不点就没事。";
      if(__loadArmTimer)clearTimeout(__loadArmTimer);
      __loadArmTimer=setTimeout(function(){
        __loadArm=null; __loadArmTimer=0;
        var b=$("btnLoadCode");
        if(b)b.textContent="这是我的存档 · 接着玩";
        if(!$("saveOverlay").classList.contains("hidden"))
          $("saveNote").textContent="刚才那一下没确认，当前进度没动。";
      },5000);
      return;
    }
  }
  clearLoadArm();
  custom=d.c; outfitIdx=d.o||0; identity=d.id||"boy";
  shopState=d.shop||{o:[],h:[],c:[],a:[],spent:0}; __shopTry=null; ensureShop(); /* A724/A725 衣柜跟档走 */
  syncCustomUI(); applyClass(d.cls|0,true); applyAppearance();
  medals.forEach(function(m,i){m.got=d.md&&d.md[i]==="1"; m.g.visible=!m.got});
  crush.pts=d.crush||0; crush.talks=d.talks||0;
  life=d.life||newLife(); ensureLife();   /* 旧存档没有校园生活时从零开始 */
  checkAch(true);   /* 旧存档已达成的成就静默补解锁, 不一进游戏弹一串 */
  if(d.stats)stats=d.stats; boardState=d.board||{};
  /* A569 存档认整局不认模式: 漫游存的档里也带着高三这一世
     (saveData 不分模式都写 campaign), 旧版只有读高三档才恢复,
     读漫游档时 campaign 留着当前这一局的, 漫游自动存档再把
     当前局盖回码里——码里那一世的考试/倒计时就这么没了,
     切回高三接着玩的还是串过来的上一局。两种模式都恢复,
     码里没有 campaign 就清掉不继承。 */
  campaign=(d.campaign&&typeof d.campaign.day==="number")?d.campaign:null;
  if(campaign)ensureCampaign();
  $("saveOverlay").classList.add("hidden");
  var sky=saveSkyPlan(d), skyNote="";
  var WXN={clear:"晴天",dusk:"粉紫黄昏",rain:"下雨",fog:"起雾",snow:"下雪"};
  if(d.mode==="gao"){
    startGao();
    timeMin=Math.max(345,Math.min(1345,d.t||345));
    taskIdx=Math.max(0,Math.min(schedule.length-1,d.task||0));
    doneCount=d.done||0; lateCount=d.late||0;
    /* 当日状态跟码走 (A227/A228): 请假条时限、随机事件计数、
       状态警告记录、时间倍速/暂停——旧版 startGao 全重置,
       请了半天假存档读回来照样记迟到, 事件和警告也重来一遍。
       旧码没有这些字段, 清洗回的默认值正好是重置值。 */
    leaveUntil=d.leave||0; dayEventCount=d.ev||0; dayWarned=d.warn||{};
    /* 错过节点账取顶层与 life.dayState 的并集 (A561): 旧码
       没有顶层 miss 时 startGao 已从 life 里接上, 不许盖掉 */
    dayMissed=Object.assign({},dayMissed||{},d.miss||{});
    syncDayState();   /* 读档的当日状态写回 life, 回菜单重进不丢 (A232) */
    speedIdx=d.spd; timePaused=!!d.tp;
    /* 手动改过的天气也跟码走 (A226): startGao 先按季节天气开局,
       再用 syncWeatherState 盖回存档那一刻的天气——只换天气不动
       钟表, 不走 setWeather 的预设拨钟。跟季节一样就不多说。 */
    if(sky){
      var seasonWx=(typeof currentSeason==="function"&&currentSeason())?currentSeason().wx:null;
      syncWeatherState(sky.wx);
      if(sky.wx!==seasonWx)skyNote="存档时的天气也回来了："+WXN[sky.wx]+"。";
    }
    if(d.stats)stats=d.stats;
    ensureStats();   /* 旧存档没有学力/人缘/零花钱时补默认 */
    medals.forEach(function(m,i){m.got=d.md&&d.md[i]==="1"; m.g.visible=!m.got});
    crush.pts=d.crush||0;
  }else{
    $("btnRoam").onclick();
    /* A569 高三当日账在漫游里先存着: 作息进度/请假/事件计数
       跟码走, 漫游自动存档原样写回, 不被当前这一局的顶掉;
       切回高三 startGao 按 life.dayState 接当日状态。 */
    taskIdx=Math.max(0,Math.min(schedule.length-1,d.task||0));
    doneCount=d.done||0; lateCount=d.late||0;
    leaveUntil=d.leave||0; dayEventCount=d.ev||0; dayWarned=d.warn||{};
    dayMissed=Object.assign({},
      (life.dayState&&life.dayState.miss)||{},d.miss||{});
    speedIdx=d.spd; timePaused=!!d.tp;
    if(campaign)syncDayState();
    /* 漫游的天空跟码走 (A226): 旧版码里记了时间却不读, 雪夜
       20:25 存的档读回来是现实时间的晴天, 手动黄昏/晨雾/雨
       全丢。入口提示是按读档前的天空说的, 先清掉再报存档的。 */
    if(sky){
      if(typeof clearToasts==="function")clearToasts();
      syncWeatherState(sky.wx);
      manualTime=sky.manual;
      timeMin=sky.manual?sky.time:shanghaiNow().min;
      skyNote="天空也回来了："+WXN[sky.wx]+" · "+
        (sky.manual?fmt(timeMin)+"（手动时间）":"新郑现在 "+fmt(timeMin))+"。";
    }
  }
  if(typeof window.__bullyRestore==="function")window.__bullyRestore(d.bully);
  if(typeof window.__uiPrefsRestore==="function")window.__uiPrefsRestore(d.ui);
  /* A570 同学名单与橘猫认码: 请进校园的人读档原样回来,
     旧码没名单清干净不串上一局; 猫摸过几次也回来,
     跟随不自动续 (再摸一次它再跟)。 */
  restoreFriends(d.fr||[]);
  if(typeof __cat!=="undefined"&&__cat){
    __cat.pets=d.cat|0; __cat.followLeft=0;
    if(__cat.state==="follow")__cat.state="sit";
  }
  /* A555 有 place 先恢复 exact place (楼里/单间/楼顶/车上/飞行),
     旧码没有才走旧 pos; 恢复成功清掉开局/进楼提示, 只报存档这一条 */
  var placeLabel=restorePlaceState(d.place);
  if(placeLabel!==null){
    if(typeof clearToasts==="function")clearToasts();
  }else if(Array.isArray(d.pos)&&d.pos.length>=3&&isFinite(+d.pos[0])&&isFinite(+d.pos[2])){
    player.position.set(+d.pos[0],Math.max(0,+d.pos[1]||0),+d.pos[2]);
    if(typeof stopCamTour==="function")stopCamTour();   /* A553 读档回上次位置, 开场推镜别把镜头拽回校门 */
    if(isFinite(+d.pos[3])){yaw=+d.pos[3];player.rotation.y=yaw+Math.PI}
    if(typeof __zoneLOD==="function")__zoneLOD(true);
  }
  $("medalN").textContent=medalCount()+"/14"; renderStats(); applySky();
  if(typeof syncTimeUI==="function")syncTimeUI();
  toast("存档回来了",(myClass?"高三"+myClass+"班":"通用高三学生")+" · 纪念章 "+medalCount()+"/14 · 林小满好感 "+crush.pts+
    " · 生活点 "+ensureLife().points+"。"+skyNote+
    (placeLabel?"人回到了"+placeLabel+"。":
     placeLabel!==null||Array.isArray(d.pos)?"人回到了上次站的地方。":
     "人回到了出生点，路都认得。"));
};
/* A570 同学角色生成一处: 请人进来和读档恢复共用, 外观参数
   留在 look 里跟存档走 (旧版只留模型, 关页面人就没了)。 */
var __FRIEND_ROUTE=[[124,12],[84,12],[66,-20],[66,-44],[30,-49.5],
  [8,-44],[-18,-20],[-30,40],[-18,58],[30,58],[66,30],[100,14]];
  /* [28,-52] 是路灯杆本身, 路线点挪到杆边 (A298) */
function spawnFriend(e){
  var g=person(lookFrom(e.c,e.o||0,e.id||"boy"));
  var n=friends.length;
  g.position.set(isFinite(+e.x)?+e.x:124-n*2.2,0,
    isFinite(+e.z)?+e.z:12+n*1.4);
  var tag=nameSprite(e.cls?e.name+" · "+e.cls+"班":e.name,1.35,"#a8e0c8");
  tag.position.y=2.0; g.add(tag);
  var f={g:g,tag:tag,name:e.name,cls:e.cls||0,
    idx:isFinite(+e.idx)?(+e.idx|0)%__FRIEND_ROUTE.length:n%6,wait:0,
    route:__FRIEND_ROUTE,look:{c:e.c,o:e.o||0,id:e.id||"boy"}};
  friends.push(f); return f;
}
function removeFriend(f){
  var i=friends.indexOf(f); if(i<0)return;
  friends.splice(i,1);
  if(f.g.parent)f.g.parent.remove(f.g);
  if(typeof disposeObjectTree==="function")disposeObjectTree(f.g);
}
/* 读档同学名单以码为准: 旧码没名单就清干净, 不串上一局 */
function restoreFriends(list){
  while(friends.length)removeFriend(friends[0]);
  (list||[]).slice(0,12).forEach(function(e){spawnFriend(e)});
}
/* 名单变了立刻落盘: 游戏里走自动存档; 主菜单里改名单时
   把 fr 合并写回自动存档那份码 (与设置合并同一规矩),
   不然关页面名单又回到改之前。 */
function persistFriends(){
  try{
    if(typeof mode!=="undefined"&&mode!=="menu"){
      if(window.__autoSave)window.__autoSave(); return; }
    var code=localStorage.getItem("xzez-auto");
    if(!code||typeof decodeCode!=="function"||
       typeof encodeCode!=="function")return;
    var d=decodeCode(code); d.fr=saveData().fr;
    localStorage.setItem("xzez-auto",encodeCode(d));
    window.__autoSaveFailed=false;
    if(window.__syncContinue)window.__syncContinue();
  }catch(e){ window.__autoSaveFailed=true; }   /* A576 没落盘留标记, 继续摘要会警告 */
}
var __friendArm=null,__friendArmTimer=0;
/* A635 送走同学武装的定时器以前关面板/重开都不清: 关掉
   再打开, 旧定时器到点把「刚才那一下没确认，人还在校园
   里」盖到新武装的存档提示上。现在与槽位/读档同一把尺
   一处清 (函数声明提升, openSave 里也能调)。 */
function clearFriendArm(){
  __friendArm=null;
  if(__friendArmTimer){clearTimeout(__friendArmTimer);
    __friendArmTimer=0}
}
/* A635 二次确认认看得见: 武装「确认覆盖/确认读取/确认请
   TA 回去」后切去微信, iOS 定时器停摆, 回来 5 秒早过按钮
   还写着确认、点下去只是重新武装。回前台当场清过期武装、
   标签刷回并明说没确认; 没过期的照常有效。面板关着不刷
   (关面板早已解除全部武装)。 */
window.__saveArmRefresh=function(){
  if($("saveOverlay").classList.contains("hidden"))return;
  if(typeof armStaleOnReturn!=="function")return;
  var now=Date.now(),notes=[];
  if(__slotArm&&armStaleOnReturn(__slotArm.until,now)){
    clearSlotArm(); renderSlots();
    notes.push("刚才那一下没确认，存档没动。");}
  if(__loadArm&&armStaleOnReturn(__loadArm.until,now)){
    clearLoadArm();
    notes.push("刚才那一下没确认，当前进度没动。");}
  if(__friendArm&&armStaleOnReturn(__friendArm.until,now)){
    clearFriendArm(); renderFriends();
    notes.push("刚才那一下没确认，人还在校园里。");}
  if(notes.length)$("saveNote").textContent=
    notes.length===1?notes[0]:
    "刚才的确认都过期了，什么都没动。想好了再点一次。";
};
function renderFriends(){
  var box=$("friendList"); if(!box)return;
  box.innerHTML="";
  if(!friends.length){
    var empty=document.createElement("div"); empty.className="note";
    empty.textContent="还没有请同学进来。把同学发你的码粘到下面，点「这是同学 · 请 TA 进校园」。请进来的人会记在存档里，关页面再回来还在。";
    box.appendChild(empty); saveRestamp(); return;   /* A645 最后一位走后粘码区顶上来 */
  }
  friends.slice().forEach(function(f){
    var row=document.createElement("div"); row.className="slotRow";
    var info=document.createElement("div"); info.className="slotInfo";
    info.textContent=f.name+(f.cls?" · 高三"+f.cls+"班":"")+" · 在校园里逛";
    var bye=document.createElement("button");
    var armed=__friendArm&&__friendArm.name===f.name&&
      Date.now()<__friendArm.until;
    bye.textContent=armed?"确认请 TA 回去？":"请 TA 回去";
    if(armed)bye.className="arm";
    bye.onclick=function(){
      /* A577 送走同学二次确认: 一点人就走, 再请回来得重新
         向同学要码粘一遍, 误点代价不小。第一下只武装。 */
      var _friendPlan=armConfirmPlan(__friendArm&&__friendArm.name,f.name,
          Date.now(),__friendArm&&__friendArm.until,
          __friendArm&&__friendArm.at);
      if(_friendPlan==="wait")return;   /* A639 双击第二下先等看清 */
      if(_friendPlan!=="do"){
        var _friendNow=Date.now();
        __friendArm={name:f.name,at:_friendNow,until:_friendNow+5000};
        if(__friendArmTimer)clearTimeout(__friendArmTimer);
        __friendArmTimer=setTimeout(function(){
          __friendArm=null; __friendArmTimer=0;
          if(!$("saveOverlay").classList.contains("hidden")){
            renderFriends();
            $("saveNote").textContent="刚才那一下没确认，人还在校园里。";
          }},5000);
        renderFriends();
        $("saveNote").textContent=f.name+
          " 还在校园里。再点一次「确认请 TA 回去」TA 才走；想再请回来得重新粘 TA 的码。不点就没事。";
        return; }
      __friendArm=null;
      if(__friendArmTimer){clearTimeout(__friendArmTimer);
        __friendArmTimer=0}
      removeFriend(f); persistFriends(); renderFriends();
      $("saveOut").value=encodeCode(saveData());
      $("saveNote").textContent=f.name+" 回去了。想再请，把 TA 的码再粘一次就行。";
    };
    row.appendChild(info); row.appendChild(bye); box.appendChild(row);
  });
  saveRestamp();   /* A645 露着重画重新记账 */
}
$("btnFriendCode").onclick=function(){
  if($("saveOverlay").classList.contains("hidden"))return;   /* 连发不重复请人 (A230) */
  var d; try{d=decodeCode($("saveIn").value)}catch(e){
    $("saveNote").textContent="这个码读不出来，检查一下有没有少粘一截。"; return}
  var name=String(d.c.name||"同学").replace(/[<>&"']/g,"").trim().slice(0,8)||"同学";
  d.cls=parseInt(d.cls,10); if(!(d.cls>=1&&d.cls<=20))d.cls=0;
  if(friends.some(function(f){return f.name===name})){
    $("saveNote").textContent=name+" 已经在校园里了。"; return}
  /* 同学角色上限 (A218): 以前能无限请, 每人一百多个部件,
     请几十个手机直接卡死, 出生点还一路排到广场中间。
     12 位够一宿舍加一桌人, 满了明说不硬塞。A570 名单进
     存档后刷新不再清人, 满了先在上面请一位回去。 */
  if(friends.length>=12){
    $("saveNote").textContent="校园里已经有 12 位同学了，再请手机要卡了。先在「校园里的同学」把一位请回去，再请新的。"; return}
  d.c.name=name;
  spawnFriend({name:name,cls:d.cls,o:d.o||0,id:d.id||"boy",c:d.c});
  $("saveNote").textContent=name+(d.cls?"（高三"+d.cls+"班）":"")+"到大门口了，会在校园里逛，凑近能跟 TA 说话。已经记进存档，关页面再回来 TA 还在。";
  chime([659,880]);
  if(mode==="menu")$("btnRoam").onclick();
  persistFriends();   /* A570 请完立刻落盘, 不等 10 秒自动存档 */
  $("saveOverlay").classList.add("hidden"); syncPausedAfterClose();   /* A199 */
  toast(name+" 来了","就在大门口附近，头顶挂着名牌。TA 按自己的路线逛校园——这是角色码，不是实时联机。");
};
function updateFriends(dt){
  friends.forEach(function(f){
    /* 同学角色远处不画不算关节 (A150), 路线照走;
       深夜同样回宿舍清空 (A487), 不整夜在校园里逛 */
    var _deep=mode!=="menu"&&typeof deepNightEmpty==="function"&&deepNightEmpty(timeMin);
    if(typeof __setPersonAttached==="function")
      __setPersonAttached(f.g,!_deep&&(typeof personNear==="function"?personNear(f.g):mode!=="menu"));
    else f.g.visible=!_deep&&mode!=="menu";
    if(mode==="menu"||paused||_deep)return;
    if(f.wait>0){f.wait-=dt; if(f.g.visible){animatePerson(f.g,0,dt); npcReact(f.g,dt,0)} return}   /* 同学角色也躲人让路 (A237), 以前玩家能直接穿过去 */
    var t=f.route[f.idx%f.route.length], dx=t[0]-f.g.position.x, dz=t[1]-f.g.position.z, dd=Math.hypot(dx,dz);
    if(dd<1.6){f.idx++; if(Math.random()<.35)f.wait=2+Math.random()*4; return}
    var sp=2.3;
    if(typeof npcWalkStep==="function")npcWalkStep(f.g,dx,dz,sp,dt);   /* 绕路边实体 (A298) */
    else{f.g.position.x+=dx/dd*sp*dt; f.g.position.z+=dz/dd*sp*dt}
    if(typeof puddleStepFx==="function")puddleStepFx(f.g,sp,dt);   /* 踩水洼起涟漪 (A310) */
    if(typeof wetStepNPC==="function")wetStepNPC(f.g,sp,dt);   /* 鞋底带水 (A336) */
    var tg=Math.atan2(dx,dz), df=((tg-f.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
    f.g.rotation.y+=df*Math.min(1,dt*7); if(f.g.visible){animatePerson(f.g,sp,dt); npcReact(f.g,dt,sp)}
  });
}
/* A256 设置三档(GTA5图形设置映射): 流畅/均衡/精细一键联动渲染比例+
   阴影档+同学密度/视距(__gfxScale 乘 LOD 距离)+远平面(__gfxFar)。
   自动档保留: 动态分辨率+P95降档+热降频锁30, 稳定优先于冲高帧。 */
window.__gfxScale=1; window.__gfxFar=1;
function applyQualityMode(name){
  var cur=name;
  if(cur==="流畅"){            /* 流畅: 低渲染比例+关阴影+同学/视距收近, 稳30优先 */
    __qManual=true; __qLevel=3; __prCur=IS_PHONE?.7:.8;
    window.__gfxScale=.72; window.__gfxFar=.78;
    $("qSt").textContent="流畅";
  }else if(cur==="均衡"){      /* 均衡: 中渲染比例+中阴影+标准密度视距 */
    __qManual=true; __qLevel=1; __prCur=IS_PHONE?1.0:IS_TOUCH?1.1:1.25;
    window.__gfxScale=1; window.__gfxFar=1;
    $("qSt").textContent="均衡";
  }else if(cur==="精细"){      /* 精细: 高像素比+全阴影+同学/视距放远 (手机封顶1.5) */
    __qManual=true; __qLevel=0; __prCur=IS_PHONE?1.5:IS_TOUCH?1.2:1.5;
    window.__gfxScale=1.25; window.__gfxFar=1.15;
    $("qSt").textContent="精细";
  }else{                       /* 回自动: 动态分辨率按帧 P50/P95 自己调 */
    __qManual=false; __qLevel=0; __prCur=IS_PHONE?1.0:__prCap;   /* A731 回自动从 1.0 起步, 不跳回上限 */
    window.__gfxScale=1; window.__gfxFar=1;
    $("qSt").textContent="自动";
  }
  __applyPR(); __applyQuality(); __perfLabel();
  if(typeof __zoneLOD==="function")__zoneLOD(true);
}
$("btnQuality").onclick=function(){
  var order=["自动","流畅","均衡","精细"],
      i=order.indexOf($("qSt").textContent);
  applyQualityMode(order[(i+1)%4]);
  if(window.__uiPrefsChanged)window.__uiPrefsChanged();
};
$("btnSound").onclick=function(){   /* 声音三档 (A127): 开→小→关, 切到小/开响一声确认档位 */
  setSoundLevel(nextSoundLevel(__soundLevel));
  if(__soundLevel!==2)chime([659,880]);
  if(window.__uiPrefsChanged)window.__uiPrefsChanged();
};

/* 黑板涂鸦 */
document.querySelectorAll("#boardPresets button").forEach(function(b){
  b.onclick=function(){$("boardInput").value=b.textContent};
});
$("btnBoardCancel").onclick=function(){$("boardOverlay").classList.add("hidden");syncPausedAfterClose()};   /* A199 */
/* A630 黑板字回车直接写上去 (同改名框), 组词中回车归输入法 */
$("boardInput").addEventListener("keydown",function(e){
  if(e.key==="Enter"&&!e.isComposing){e.preventDefault();
    $("btnBoardOk").click()}});
$("btnBoardOk").onclick=function(){
  if($("boardOverlay").classList.contains("hidden"))return;   /* 连发不重复写 (A230) */
  var v=$("boardInput").value.trim().slice(0,24);
  if(window.__boardKey)boardState[window.__boardKey]=v;
  if(boardRedraw)boardRedraw();
  $("boardOverlay").classList.add("hidden"); syncPausedAfterClose(); chime([880,1108]);   /* A199 */
  toast("写上去了",v?"「"+v+"」——粉笔字在黑板角落，值日生擦黑板前它都在。":"黑板角落擦干净了。");
};
/* ---------- 开放世界开关 ---------- */
/* 开放世界状态单一同步 (A144): 以前进房间/上楼顶只改 flying/drone
   变量, 暂停菜单还写着「开」, 无人机隐藏的人物也露不回来。现在
   按钮文字、飞行升降按钮、人物显隐一处对齐。 */
function syncFreeStateUI(){
  document.body.classList.toggle("flying",!!flying);
  $("freeSt").textContent=freeMode?"开":"关";
  $("freePanel").classList.toggle("hidden",!freeMode);
  $("flySt").textContent=flying?"开":"关";
  $("droneSt").textContent=drone?"开":"关";
  $("noclipSt").textContent=noclip?"开":"关";
  $("speedMulSt").textContent="×"+moveMul;
  if(typeof player!=="undefined"&&player)
    player.visible=playerVisibleFor(drone,firstPerson);
}
/*__freeScenePureStart*/
/* 开放世界认现场 (A578): 飞行高度钳制旧版室内一律 3.2 米——
   在立德楼五楼走廊开飞行, 人从 14.8 米被钳到 3.2 米掉两层,
   单间里又顶穿天花板; 开飞行还把人瞬移到 7 米/无人机 34 米,
   室内第一帧再钳回来。现在钳制认场景: 整栋楼按楼高留头顶
   余量, 单间按屋高 (大厅/球场高些), 室外 95 米; 室内开飞行
   原地悬停不抬高。 */
function flyCeilingFor(kind,floors,floorH,roomD){
  if(kind==="building")return Math.max(1.5,(floors||1)*(floorH||3.7)-1.9);
  if(kind==="room")return roomD>12?4.2:1.5;
  return 95;
}
function flyStartY(kind,y,want){
  return (kind==="building"||kind==="room")?y:Math.max(y,want);
}
/* 高空关飞行/无人机/开放世界旧版直接坠落: 无人机 34 米关掉
   砸到地面扭脚 22 秒还扣心情, 飞到楼顶上方关掉还穿楼掉到
   地面。离地超过扭脚线 (4.2 米, 与落地判定同一把尺) 就缓降,
   落点在楼顶正上方就落在楼顶并认楼顶状态。 */
function softLandNeeded(y,gy){return y-gy>4.2}
function roofLandingFor(x,z,y,roofs){
  for(var i=0;i<(roofs||[]).length;i++){var r=roofs[i]; if(!r)continue;
    if(y>r.y&&Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2)return i}
  return -1;
}
/*__freeScenePureEnd*/
function __flySceneKind(){
  return indoor?(indoor.mode==="building"?"building":"room"):"outdoor";
}
function beginSoftLand(){
  if(typeof player==="undefined"||!player)return false;
  var gy=(typeof groundY==="function")?groundY():0;
  if(!indoor&&typeof BUILDINGS!=="undefined"){
    var roofs=BUILDINGS.map(function(b){return b.roof||null});
    var ri=roofLandingFor(player.position.x,player.position.z,
      player.position.y,roofs);
    if(ri>=0){gy=BUILDINGS[ri].roof.y; onRoof=BUILDINGS[ri];
      $("btnExitIndoor").classList.remove("hidden")}
  }
  if(!softLandNeeded(player.position.y,gy))return false;
  __glide=true; airborne=true; velY=Math.min(velY,0);
  window.__fallFromY=null;   /* 缓降不算摔, 落地不扭脚不扣心情 */
  return true;
}
function stopFlightState(){
  flying=false; drone=false; flyUp=false; flyDown=false;
  __glide=false;   /* 换场景 (进房/上楼顶/传送进楼) 缓降作废 */
  syncFreeStateUI();
}
function setFree(on,softLand){
  freeMode=on;
  if(!on){var _wasFlying=flying||drone;
    flying=false;drone=false;noclip=false;moveMul=1;
    if(softLand&&_wasFlying)beginSoftLand();
    flyUp=false; flyDown=false;
    /* 关开放世界只在晴天无雪时把钟交回现实 (A123): 黄昏/晨雾/雪夜
       预设是暂停菜单里选的, 开关一次开放世界不该把钟跳走、天气还留着 */
    if(mode==="roam"&&freeOffReturnsReal(weather,snow)){
      manualTime=false; timeMin=shanghaiNow().min;}
  }
  syncFreeStateUI();
  syncTimeUI(); renderTeleports();
}
$("btnFree").onclick=function(){
  setFree(!freeMode,true);   /* A578 手动关开放世界高空缓降, 回菜单/进游戏程序关不缓降 */
  toast(freeMode?"开放世界开启":"回到正常模式",
    freeMode?"飞行、穿墙、地图传送、时间天气、变速——校园和校外都归你。":"脚踏实地，从校门进出。");
};
$("btnFly").onclick=function(){
  if(!flying&&typeof leaveBike==="function")leaveBike();   /* A552 先下车再飞, 车不跟着上天 */
  var _wasFlying=flying||drone;
  flying=!flying; drone=false; flyUp=false; flyDown=false;
  syncFreeStateUI();
  if(flying){var _kind=__flySceneKind();
    pose=null;   /* A596 坐家具/躺床/趴桌开飞行先站起来, 不坐着悬空 */
    if(typeof __clearBodyForScene==="function")__clearBodyForScene();   /* A593/A596 不举镜蹲着格挡着躺着飞 */
    if(!indoor)onRoof=null;
    player.position.y=flyStartY(_kind,player.position.y,7);
    /* A621 开飞行打断这一跳: 下落高度/蓄力清干净, 飞低关掉
       后原地小跳不按开飞行前的高度扭脚。 */
    if(typeof clearLandingMotion==="function")clearLandingMotion();
    else{velY=0;airborne=false;__glide=false}
    toast(indoor?"屋里悬停":"飞起来了",indoor?
      "空格上升 · C 下降。屋顶多高就飞多高，不穿天花板。":
      "空格上升 · C 下降。红砖楼、蓝屋顶、凤台路，全在下面。")}
  else if(_wasFlying&&beginSoftLand())
    toast("缓降中","慢慢落下来，不会扭脚。");
};
$("btnDrone").onclick=function(){
  /* A578 无人机在屋里飞不开: 旧版抬到 34 米再被钳回 3.2 米,
     人还藏起来, 镜头挤在屋里。关无人机不受此限 (旧存档)。 */
  if(!drone&&indoor){
    toast("无人机在屋里飞不开","先出楼再放无人机；屋里想悬停，用上面那个飞行。");
    return;
  }
  if(!drone&&typeof leaveBike==="function")leaveBike();   /* A552 同飞行 */
  var _wasFlying=flying||drone;
  drone=!drone; flying=drone; flyUp=false; flyDown=false;
  syncFreeStateUI();
  if(drone){onRoof=null;player.position.y=Math.max(player.position.y,34);camDist=16;pitch=.62;
    pose=null;   /* A596 同飞行: 不坐着躺着放无人机 */
    if(typeof __clearBodyForScene==="function")__clearBodyForScene();   /* A593/A596 同飞行 */
    /* A621 放无人机同开飞行: 这一跳的下落高度/蓄力不带上天 */
    if(typeof clearLandingMotion==="function")clearLandingMotion();
    else __glide=false;
    toast("无人机视角","航拍里的新校区，这次由你来飞。")}
  else if(_wasFlying&&beginSoftLand())
    toast("缓降中","慢慢落下来，不会扭脚。");
};
$("btnNoclip").onclick=function(){
  noclip=!noclip; syncFreeStateUI();
  toast(noclip?"穿墙开启":"穿墙关闭",noclip?"建筑、围墙、家具都拦不住你。":"墙又是墙了。");
};
$("btnSpeedMul").onclick=function(){
  moveMul=moveMul>=5?1:moveMul===1?2:moveMul===2?3:5;
  syncFreeStateUI();
};
function syncTaskToTime(){
  if(mode!=="gao")return;
  /* A578 已结算的一天拖钟不复活: 旧版结算面板出来后拖回
     早上, dayOver 被清掉, 这一天再走一遍再结一次账, 高考
     那天还能改完状态重掷分数。结算后拖钟只换天空, 作息
     账不动, 点「再过一天」才进下一天。 */
  if(dayOver)return;
  var i=0; while(i<schedule.length&&schedule[i].e<=timeMin)i++;
  taskIdx=Math.min(i,schedule.length-1);
}
$("timeSlider").addEventListener("input",function(){
  manualTime=true; timeMin=+this.value; syncTaskToTime(); syncTimeUI(); applySky();
});
document.querySelectorAll("#weatherRow button").forEach(function(b){
  b.onclick=function(){setWeather(b.dataset.w)};
});
function togglePhoto(){
  if(mode==="menu"||
     (typeof massing!=="undefined"&&massing))return;   /* A588 菜单/白模不进拍照, 拍照中退出照常 */
  /* A605 进拍照先认现场: 取景里抓捕/反击停算、人还能走路,
     老师正盯/打到一半/计时跑表走着不许进取景躲开; 退出
     拍照永远放行 (中途起事自动退出也走这里) */
  if(!document.body.classList.contains("photo")&&
     typeof __viewSceneGateNow==="function"){
    var _sgPhoto=__viewSceneGateNow(true);
    if(_sgPhoto){toast("拍照模式",
      sceneGateNote(_sgPhoto,"进拍照取景"));return}}
  document.body.classList.toggle("photo");
  if(document.body.classList.contains("photo"))closeOverlays();
  else flushQueuedEvents();   /* 退出拍照, 排队的事件逐个播 (A209) */
}
$("btnPhoto").onclick=function(){
  /* A605 暂停菜单里被拦时面板留着不关, 不把人放回现场挨抓 */
  if(!document.body.classList.contains("photo")&&
     typeof __viewSceneGateNow==="function"){
    var _sgPhotoBtn=__viewSceneGateNow(true);
    if(_sgPhotoBtn){toast("拍照模式",
      sceneGateNote(_sgPhotoBtn,"进拍照取景"));return}}
  closeOverlays();togglePhoto()};
$("photoExit").onclick=togglePhoto;
$("btnExitIndoor").onclick=function(){
  /* A601 传送出楼先认现场: 这颗按钮是暂停菜单里直接把人送到
     楼门口, 不是步行推门——麻烦值/打架/计时跑没处理完不许点,
     面板留着不关, 明说先干什么 (步行出门照常, 不在这把尺里) */
  if(typeof __sceneGateNow==="function"){
    var _sgExit=__sceneGateNow();
    if(_sgExit){toast("离开室内",exitSceneNote(_sgExit));return}}
  if(typeof __clearBodyForScene==="function")
    __clearBodyForScene();   /* A596 暂停菜单传送式出楼站直了到门口 */
  exitIndoor();closeOverlays()};
/* 飞行升降按手指认人 (A165, 同摇杆/望远): 第二根手指不抢主指、
   主指抬起备指接替、lostpointercapture 不当松手、松手听 window
   按 id 过滤; 失焦收尾时登记清掉, 免得旧手指占位新按不生效。
   A179: 主指记活动时刻, 僵死 1.4 秒后新落指/滑动的备指接管,
   抬手事件丢了升降不锁死、也不一直升降粘住。 */
var __flyBtnState={};
[["btnUp",function(v){flyUp=v}],["btnDown",function(v){flyDown=v}]].forEach(function(q){
  var el=$(q[0]), st={id:null,at:0,x:null,y:null,standby:{}};
  __flyBtnState[q[0]]=st;
  el.addEventListener("pointerdown",function(e){e.preventDefault();
    var _now=performance.now();
    __refreshTouchAlive(1);   /* 按住升降不动的主指名单里还在就不算僵死 (A183) */
    if(st.id!==null&&e.pointerId!==st.id){
      if(!touchStaleTakeover(_now-st.at,1400)){
        st.standby[e.pointerId]={t:_now,x:e.clientX,y:e.clientY};
        return;
      }
      st.standby[st.id]={t:st.at,
        x:st.x==null?e.clientX:st.x,y:st.y==null?e.clientY:st.y};
    }
    st.id=e.pointerId; st.at=_now; st.x=e.clientX; st.y=e.clientY;
    delete st.standby[e.pointerId];
    try{el.setPointerCapture(e.pointerId)}catch(_e){} q[1](true)});
  addEventListener("pointermove",function(e){
    var _now=performance.now();
    /* 主指按住不动的活动时刻由转视角的 pointermove 先刷新
       名单 (A183 __refreshTouchAlive 含飞行), 这里只认真滑动 */
    if(e.pointerId===st.id){st.at=_now; st.x=e.clientX; st.y=e.clientY}
    else if(st.standby[e.pointerId]){
      st.standby[e.pointerId]={t:_now,x:e.clientX,y:e.clientY};
      if(st.id!==null&&touchStaleTakeover(_now-st.at,1400)){
        st.standby[st.id]={t:st.at,   /* A182: 降备指记最后真动静, 僵死指不复活占位 */
          x:st.x==null?e.clientX:st.x,y:st.y==null?e.clientY:st.y};
        delete st.standby[e.pointerId];
        st.id=e.pointerId; st.at=_now; st.x=e.clientX; st.y=e.clientY;
      }
    }
  });
  function end(e){
    if(st.standby[e.pointerId]){delete st.standby[e.pointerId];return}
    if(e.pointerId!==st.id)return;
    st.id=null; st.x=null; st.y=null;
    var _bestId=null,_bestT=-1,_fNow=performance.now();
    for(var id in st.standby){
      var _fp=st.standby[id];
      /* 僵死备指不接替 (A183): 不然升降粘住一直飞 */
      if(!standbyPromotable(_fp.t,_fNow,
         touchAliveNear(__liveTouches,_fp.x,_fp.y,36,1)))continue;
      if(_fp.t>_bestT){_bestT=_fp.t;_bestId=id}
    }
    if(_bestId!==null){
      var _fbp=st.standby[_bestId];
      delete st.standby[_bestId];
      st.id=isNaN(+_bestId)?_bestId:+_bestId;
      st.at=_bestT; st.x=_fbp.x; st.y=_fbp.y;
      return;
    }
    st.at=0;
    q[1](false);
  }
  addEventListener("pointerup",end);
  addEventListener("pointercancel",end);
});
__resetFlyButtons=function(){
  for(var k in __flyBtnState){
    __flyBtnState[k].id=null; __flyBtnState[k].at=0;
    __flyBtnState[k].x=null; __flyBtnState[k].y=null;
    __flyBtnState[k].standby={}}};

/* 地图点选传送 */
function teleportTo(x,z,label,yawVal,pitchVal,distVal){
  if(typeof __shopTry!=="undefined"&&__shopTry)shopRestoreTry();
  if(typeof __clearBodyForScene==="function")
    __clearBodyForScene();   /* A596 躺草坪/俯卧撑不跟着传送到新地点接着演 */
  cancelBall(); cancelRace();   /* 球/计时跑不跟着传送结算 (A244/A245) */
  var _leftBike=typeof leaveBike==="function"&&leaveBike();   /* A552 车不跟着传送穿校园 */
  indoor=null; onRoof=null; pose=null; interiorG.visible=false; clearInterior();
  clearLandingMotion();   /* 半空/冲刺中传送落地不砸不滑 (A207) */
  $("btnExitIndoor").classList.add("hidden");
  player.position.set(x,flying?Math.max(player.position.y,8):0,z);
  if(yawVal!=null){yaw=yawVal;pitch=pitchVal==null?.15:pitchVal;camDist=distVal||14;player.rotation.y=yawVal+Math.PI}
  camera.position.set(x+Math.sin(yaw)*12,5.5,z+Math.cos(yaw)*12);
  $("mapOverlay").classList.add("hidden");
  $("pauseOverlay").classList.add("hidden");   /* 样板验收机位从暂停菜单传送, 不关层会挡画面 */
  syncPausedAfterClose();   /* A145/A199 */
  syncFreeStateUI();
  toast(label,_leftBike?"到了。车留在原地了，回去还能骑。":"到了。"); chime([784,1046]);
  if(typeof __zoneLOD==="function")__zoneLOD(true);   /* A161: 落地立刻按新位置剔, 不等 .5 秒节流 */
}
function renderTeleports(){
  var grid=$("tpGrid"); if(!grid)return;
  /* 地图传送认连点 (A643): A642 原地重渲染只补了生活面板,
     地图里点「开启开放世界」setFree 当场把传送格原地换上
     (面板没藏没露, A641 露面观察不记账), 双击第二下正好
     落在顶替原位置的第一格「东校门正面」上, 还没看清格子
     里写的是哪儿就被传送走、地图还关了。地图正露着时重画
     完重新记账, 同一把 300ms 尺; 藏着重画 (暂停里开关开放
     世界/读档) 不记, 等露面观察。开地图 drawMap 里那次
     重画与露面记账同一时刻, 不多拦。 */
  var _mapWasOpen=!$("mapOverlay").classList.contains("hidden");
  function _restampMap(){
    if(typeof overlayRestampDue==="function"&&
       overlayRestampDue(_mapWasOpen)&&window.__overlayRestamp)
      window.__overlayRestamp("mapOverlay");   /* A643 */
  }
  grid.innerHTML="";
  if(!freeMode){
    var b=document.createElement("button");
    b.innerHTML="开启开放世界<small>飞行 · 传送 · 天气 · 时间</small>";
    b.onclick=function(){setFree(true)};
    grid.appendChild(b); _restampMap(); return;
  }
  var lide=BUILDINGS[0];
  var items=[
    ["东校门正面",function(){teleportTo(148,8,"东校门正面 · 灰石牌坊金字",Math.PI/2,.05,17)}],
    ["轴线广场",function(){teleportTo(116,8,"轴线广场 · 正对行政楼",Math.PI/2,.08,15)}],
    ["立德楼前",function(){teleportTo(28,-40,"立德楼前 · 宣传栏红旗",0,.08,16)}],
    ["教室门口",function(){   /* 三楼教室前门外: 门开后是真课桌黑板, 步行连续进 */
      enterBuildingWalk(lide,{jump:true}); clearLandingMotion();   /* A207; 车留在门外 A552 */
      var dr=bState.doors[2].filter(function(d){return d.which==="front"})[2];
      player.position.set(IN.x+dr.x,2*FLOOR_H,IN.z-0.85);
      player.rotation.y=Math.PI; indoor.floor=lide.floors[2];
      yaw=0.35; pitch=.12; camDist=4.4;
      camera.position.set(player.position.x+1.5,player.position.y+2.6,player.position.z+4.2);
      $("mapOverlay").classList.add("hidden"); syncPausedAfterClose();   /* A199 */
      toast(dr.room.n+"门口","门后是真教室：课桌、黑板、北窗。直接走进去，再从后门出来。");
    }],
    ["男生宿舍门口",function(){
      var b=BUILDINGS.filter(function(q){return q.id==="boy1"})[0];
      enterBuildingWalk(b,{jump:true}); clearLandingMotion();   /* A207 */
      var dr=bState.doors[1][2];
      player.position.set(IN.x+dr.x,FLOOR_H,IN.z-0.85);
      player.rotation.y=Math.PI; indoor.floor=b.floors[1];
      yaw=0.12; pitch=.1; camDist=5.2;
      camera.position.set(player.position.x+0.7,player.position.y+2.7,player.position.z+5);
      $("mapOverlay").classList.add("hidden"); syncPausedAfterClose();   /* A199 */
      toast(dr.room.n+"门口","门后是真宿舍：上下铺、书桌、衣柜。直接走进去。");
    }],
    ["食堂门口",function(){
      var b=BUILDINGS.filter(function(q){return q.id==="canteen"})[0];
      enterBuildingWalk(b,{jump:true}); clearLandingMotion();   /* A207 */
      var dr=bState.doors[0][0];
      player.position.set(IN.x+dr.x,0,IN.z-0.85);
      player.rotation.y=Math.PI; indoor.floor=b.floors[0];
      yaw=0.12; pitch=.1; camDist=5.4;
      camera.position.set(player.position.x+0.7,2.9,player.position.z+5.2);
      $("mapOverlay").classList.add("hidden"); syncPausedAfterClose();   /* A199 */
      toast("食堂门口","开门看得见餐桌和打饭窗口，走进去就是食堂大厅。");
    }],
    myClass?["高三"+myClass+"班（我的班）",function(){var ci=classInfo();
      enterRoom(lide,lide.floors[ci.fi],lide.floors[ci.fi].rooms[ci.ui+1],true)}]
      :["选我的班（可选）",function(){if(window.__openClassPicker)window.__openClassPicker("mapOverlay")}],
    ["西侧连廊厕所",function(){          /* 立德楼三楼连廊: 落下朝北看洞口, 厕所在西边 (南男北女, 面朝厕所左男右女) */
      enterBuildingWalk(lide,{jump:true}); clearLandingMotion();   /* A207 */
      player.position.set(IN.x+bState.teach.bridgeX+.4,2*FLOOR_H,IN.z-11.2);
      player.rotation.y=Math.PI;
      indoor.floor=lide.floors[2]; yaw=0; pitch=.1; camDist=5.4;
      camera.position.set(player.position.x,player.position.y+2.6,player.position.z+5);
      $("mapOverlay").classList.add("hidden"); syncPausedAfterClose();   /* A199 */
      toast("西侧连廊","厕所在西边：南边男厕所、北边女厕所。往北穿过洞口就到第二栋，中间没有墙。");
    }],
    ["操场",function(){teleportTo(-40,-58,"操场 · 红跑道青蓝看台",Math.PI/2,.16,16)}],
    ["学生食堂一层",function(){var b=BUILDINGS.filter(function(q){return q.id==="canteen"})[0];enterRoom(b,b.floors[0],b.floors[0].rooms[0],true)}],
    ["男生宿舍一间",function(){var b=BUILDINGS.filter(function(q){return q.id==="boy1"})[0];enterRoom(b,b.floors[2],b.floors[2].rooms[1],true)}],
    ["宿舍区",function(){teleportTo(92,98,"男生宿舍",Math.PI,.1,15)}],
["浴室",function(){teleportTo(-35,88,"浴室 · 北墙与食堂齐平 · 三层",0,.1,15)}],
    ["特快办公室",function(){enterRoom(lide,lide.floors[0],lide.floors[0].rooms[1],true)}],
    ["行政楼大厅",function(){var b=BUILDINGS.filter(function(q){return q.id==="admin"})[0];enterRoom(b,b.floors[0],b.floors[0].rooms[0],true)}],
    ["艺术馆报告厅",function(){var b=BUILDINGS.filter(function(q){return q.id==="art"})[0];enterRoom(b,b.floors[0],b.floors[0].rooms[0],true)}],
    ["体育馆球场",function(){var b=BUILDINGS.filter(function(q){return q.id==="gym"})[0];enterRoom(b,b.floors[0],b.floors[0].rooms[0],true)}],
    ["校外凤台路",function(){teleportTo(150,26,"凤台路",Math.PI/2,.1,15)}],
    ["实验楼",function(){teleportTo(94,-90,"实验楼 · U型东侧相连",0,.1,15)}],
    ["行政楼顶",function(){goRoof(BUILDINGS.filter(function(q){return q.id==="admin"})[0],true)}],
    ["立德楼屋脊",function(){goRoof(lide,true)}],
    ["篮球场",function(){teleportTo(-83,46,"篮球场 · 操场正南五块",0,.15,15)}],
    ["女生宿舍",function(){teleportTo(26,62,"女生宿舍",Math.PI,.1,15)}],
    ["保安亭 · 零食小山",function(){teleportTo(124,2,"保安亭")}],
    ["西环路",function(){teleportTo(-138,104,"西南西环路")}]
  ];
  lide.floors.forEach(function(fl,i){
    items.splice(3+i,0,["立德楼"+fl.n+"走廊",function(){
      enterBuildingWalk(lide,{jump:true}); clearLandingMotion();   /* 真实叠层走廊, 楼梯可逐层走 (A207) */
      player.position.set(IN.x-7,i*FLOOR_H,IN.z+.6);
      /* 镜头在走廊内东侧往西看 (旧版镜头退到栏板外柱子里, 半屏是墙看不见人) */
      indoor.floor=fl; yaw=1.25; pitch=.12; camDist=4.6;
      camera.position.set(player.position.x+4.2,player.position.y+2.4,player.position.z+1.2);
      $("mapOverlay").classList.add("hidden"); syncPausedAfterClose();   /* A199 */
    }]);
  });
  items.forEach(function(it){
    var b=document.createElement("button"); b.textContent=it[0];
    b.onclick=it[1]; grid.appendChild(b);
  });
  _restampMap();   /* A643 传送格换上后重新记账, 双击不穿透 */
}


/* ============ 建筑精细度 + 围栏大路一致性 (低成本细节, 不牺牲帧率) ============ */
(function(){
  var pipeM=__stdMat({color:0xd4d8dc,roughness:.4,metalness:.5});
  var plinthM=mat(0x4a4640,.9), trimM=mat(0xf0e8d8,.8);
  var acM=__stdMat({map:canvasTex(128,96,function(c,W,H){
    c.fillStyle="#ccd0d4";c.fillRect(0,0,W,H);
    c.strokeStyle="#8f959c";c.lineWidth=3;c.strokeRect(3,3,W-6,H-6);
    c.beginPath();c.arc(42,H/2,30,0,7);c.stroke();
    for(var i=0;i<8;i++){c.beginPath();c.moveTo(42,H/2);
      c.lineTo(42+Math.cos(i*.79)*29,H/2+Math.sin(i*.79)*29);c.stroke()}
    c.fillStyle="#9aa0a6";
    for(var q=0;q<5;q++)c.fillRect(86,16+q*14,34,5);
  }),roughness:.55,metalness:.25});
  /* 基座/落水管/空调已在参数化立面里逐间做, 这里不再叠第二层 (旧版重影来源) */
  /* 入口台阶防滑条 */
  BUILDINGS.forEach(function(b){
    for(var i=0;i<3;i++)box(3.4,.05,.16,mat(0x3a3e45,.8),b.x,.1+i*.14,b.z+(i-1)*.55).castShadow=false;
  });
  /* 校门金字立体层 (横梁字再叠两层浮雕) */
  var goldTx=canvasTex(2048,244,function(c,W,H){
    c.clearRect(0,0,W,H);
    var word="河南省新郑市第二中学",cell=W/word.length;
    c.font="900 172px 'Kaiti SC','STKaiti','KaiTi','Songti SC','SimSun',serif";
    c.textAlign="center";c.textBaseline="middle";
    var gold=c.createLinearGradient(0,20,0,H-20);
    gold.addColorStop(0,"#fff0bc");gold.addColorStop(.4,"#eec65c");
    gold.addColorStop(.65,"#c9931f");gold.addColorStop(1,"#f6dc8c");
    for(var k=0;k<word.length;k++){
      c.fillStyle="rgba(96,66,8,.95)";c.fillText(word[k],cell*(k+.5)+5,H/2+8);
      c.fillStyle=gold;c.fillText(word[k],cell*(k+.5),H/2+2);
    }
  });
  [.03,.07].forEach(function(off){   /* 浮雕字贴着梁面, 侧面看不悬空 */
    [1,-1].forEach(function(sd){
      var s=new THREE.Mesh(new THREE.PlaneGeometry(21.6,1.82),
        __stdMat({map:goldTx,transparent:true,roughness:.28,metalness:.55}));
      s.rotation.y=sd>0?Math.PI/2:-Math.PI/2;
      s.position.set(136+(sd>0?2.04+off:-2.64-off),7.35,8); scene.add(s);
    });
  });
  /* 围栏内侧绿篱 + 行道树 */
  function hedgeLine(x1,z1,x2,z2){
    var len=Math.hypot(x2-x1,z2-z1), a=Math.atan2(z2-z1,x2-x1);
    var h=box(len,.95,1.2,__stdMat({color:0x3d5c33,roughness:1,flatShading:true}),
      (x1+x2)/2,.48,(z1+z2)/2);
    h.rotation.y=-a; __hedges.push(h);
  }
  hedgeLine(132.5,-162,132.5,-18); hedgeLine(132.5,34,132.5,162);
  hedgeLine(-140,-164.5,128,-164.5); hedgeLine(-144.5,-160,-144.5,50);
  hedgeLine(-40,164.5,128,164.5);
  for(var i=0;i<11;i++){tree(130,-158+i*14,1.05); tree(130,42+i*12,1.0)}
  for(i=0;i<14;i++)tree(-134+i*20,-161.5,1.1,true);
  for(i=0;i<9;i++)tree(-141.5,-150+i*24,1.05,true);
  /* 凤台路: 中央绿化带 (斑马线处断开) + 车道线 + 双臂路灯 */
  var medianM=__stdMat({color:0x4c6b3c,roughness:1});
  window.__grassMats=window.__grassMats||[];   /* 中央绿化带跟草坪一起枯荣 (A38) */
  window.__grassMats.push({m:medianM,base:[medianM.color.r,medianM.color.g,medianM.color.b]});
  [[-160,300],[168,290]].forEach(function(q){
    flat(2.6,q[1],medianM,155,q[0],.075);
    box(.35,.24,q[1],mat(0xc9c5ba,1),153.6,.12,q[0]).castShadow=false;
    box(.35,.24,q[1],mat(0xc9c5ba,1),156.4,.12,q[0]).castShadow=false;
    var h=box(1.5,.8,q[1]-6,__stdMat({color:0x3d5c33,roughness:1,flatShading:true}),
      155,.55,q[0]);
    __hedges.push(h);
  });
  for(i=0;i<22;i++){ if(Math.abs(-270+i*26-8)>16)tree(155,-270+i*26,.9) }
  for(var d=-300;d<310;d+=10){
    if(Math.abs(d-8)<9)continue;
    flat(.3,4.6,mat(0xe9e6da,1),149.8,d,.072);
    flat(.3,4.6,mat(0xe9e6da,1),160.2,d,.072);
  }
  function streetLamp(x,z,ry){
    var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry||0; scene.add(g);
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.14,9.5,8),mat(0x9aa2ac,.35));
    pole.position.y=4.75; pole.castShadow=true; g.add(pole);
    [-1,1].forEach(function(sd){
      var arm=box(2.6,.1,.1,mat(0x9aa2ac,.35),sd*1.25,9.55,0,g); arm.rotation.z=sd*.1;
      box(.85,.16,.34,mat(0x333a44,.5),sd*2.6,9.72,0,g);
      var bulb=new THREE.Mesh(new THREE.PlaneGeometry(.72,.26),
        __stdMat({color:0xfff6e0,emissive:0xffe2b0,emissiveIntensity:0,side:THREE.DoubleSide}));
      bulb.rotation.x=Math.PI/2; bulb.position.set(sd*2.6,9.62,0); g.add(bulb); lampBulbs.push(bulb);
      var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:0,
        depthWrite:false,blending:THREE.AdditiveBlending}));
      sp.scale.set(4.2,4.2,1); sp.position.set(sd*2.6,9.6,0); g.add(sp); lampGlows.push(sp);
      sp.userData.wx=x+sd*2.6*Math.cos(ry||0); sp.userData.wz=z-sd*2.6*Math.sin(ry||0);   /* A154 远处不画 */
    });
  }
  for(i=0;i<15;i++){ if(Math.abs(-260+i*38-8)>15)streetLamp(155,-260+i*38,0) }  /* 斑马线处不立杆 */
  /* 西南弧形西环路: 车道线 + 路灯 + 行道树 */
  for(i=0;i<=20;i++){
    var a=Math.PI*(.86+i*.036), r=225;
    var wx=40+Math.cos(a)*r, wz=-20-Math.sin(a)*r;
    var dash=flat(.3,4.4,mat(0xe9e6da,1),wx,wz,.07);
    dash.rotation.z=-a+Math.PI/2; dash.updateMatrix();   /* A154: flat 已冻结本地矩阵, 改完旋转手动刷 (此前西环路虚线一直没转对方向) */
    if(i%3===0)streetLamp(40+Math.cos(a)*212,-20-Math.sin(a)*212,-a);
    if(i%2===0)tree(40+Math.cos(a)*242,-20-Math.sin(a)*242,1.05,true);
  }
})();


/* 下午第三节周测去实验楼 + 室内锚点 */
(function(){
  var ex=schedule.filter(function(x){return x.t===920})[0];
  if(ex){ex.n="下午第三节 · 周测"; ex.p="实验楼（考试时才开灯）"; ex.x=94; ex.z=-92; ex.alt=null;
    ex.say="平时安安静静的实验楼，今天整栋灯全亮。监考老师在门口收手机，草稿纸自备。";}
})();
function effPos(){return indoor?indoor.anchor:player.position}
function resetWorld(){
  indoor=null; onRoof=null; pose=null;
  /* 投出去的球不跨局结算 (A215): 以前计时跑清了、球没清,
     投篮后回主菜单球在菜单背景里照样飞完进筐, 心情 +6、
     投篮计数和自由活动都记上, 提示却在藏起的 HUD 里过期;
     体育馆里投的球出楼后还悬在室内坐标。球回球场原位。
     A244/A245 起球与计时跑共用 cancel 入口, 换场景同规矩。 */
  cancelBall(); cancelRace();
  if(typeof resetBikes==="function")resetBikes();   /* A552 新一局车回停放点, 不歪在弃车处 */
  /* 赏景/同行/镜头漫游不串局 (A553): 旧版回菜单再开高三,
     赏景还开着全校没人、主线找不到人; 同行同学瞬移到
     出生点; 镜头漫游在菜单里冻住, 进走读生开局接着推。 */
  if(typeof clearAmbientModes==="function")clearAmbientModes();
  if(ballMesh)ballMesh.position.set(-83,.12,21);
  if(typeof interiorG!=="undefined"){interiorG.visible=false; clearInterior();
    buildingG.visible=false; clearBuilding(); bState=null; bLight.intensity=0}
  $("btnExitIndoor").classList.add("hidden"); $("raceHud").classList.add("hidden");
  raceRing.visible=false; player.position.y=0;
}


/* 每栋楼真实门洞位置与进门方向 (立面上的门, 不是楼前光圈) */
(function(){
  var cfg={lide:[26,-64.8,0,-1],teach2:[28,-96.8,0,-1],teach3:[28,-128.8,0,-1],
    labW:[94,-97.1,0,-1],lab:[94,-129.1,0,-1],admin:[62,8,-1,0],annexA:[28,15.1,0,-1],art:[72.5,-70,1,0],gym:[73.5,78,1,0],
    canteen:[-61.5,80,-1,0],boy1:[92,110.2,0,1],boy2:[92,144.2,0,1],
    girl1:[26,74.2,0,1],girl2:[26,110.2,0,1],
    teacher:[-36,110.2,0,1],bath:[-35,76.8,0,-1],guard:[130.8,-8.5,-1,0]};
  BUILDINGS.forEach(function(b){
    var c=cfg[b.id]; if(!c)return;
    b.x=c[0]; b.z=c[1]; b.dir=[c[2],c[3]];
    if(b.ring)b.ring.position.set(b.x-b.dir[0]*1.6,.14,b.z-b.dir[1]*1.6);
  });
})();

