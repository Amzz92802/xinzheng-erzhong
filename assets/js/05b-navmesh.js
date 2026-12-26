/* 重生之我在新郑二中上高三 · 05b-navmesh.js
   导航网格全校跨层/门洞动画/校门设施与照片校准
   2026-12-23 继续拆分: index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
/* ============ 导航网格: 全校楼栋跨层 (navcat 式 navmesh) ============
   每栋可进楼每层走廊+房间+东西楼梯双跑/休息平台 (教学楼另加西小厅与
   西侧连廊栋间段), 由 bState 真实布局与楼梯参数生成凸多边形 navmesh
   (走廊分段/门洞 portal/房间矩形减课桌等障碍/梯段斜面多边形带 y0-y1
   高度), 邻接按共享边口高度匹配跨层连通, A* 跨多边形寻路 + portal
   漏斗拉直, 结果逐段三维采样校验可走。全校共用同一套生成器, 路线/自检
   按本栋房间表取名 (不编未确证的班号/房名); 网格按栋缓存, 换栋时室内
   重建、网格与试点 NPC 跟着在本栋重新生成。保安亭是单间直达, 不进网格。
   暂停菜单「导航网格」点开: 人在哪栋楼就看哪栋, 不在楼里进立德楼一楼;
   绿=走廊 蓝=房间 橙=门洞 紫=楼梯 青=连廊, 黄线=NPC 当前路线。
   平时关着, 不影响正常游玩。 */
var navPilotOn=false, navMesh=null, navMeshCache={}, navViz=null, navPathLine=null, navPathTube=null, navPilotNPC=null;
var navRoute=null, navRouteNames=null, navLeg=0, navPath=null, navWp=0, navPauseT=0, navLegsDone=0, navLoops=0;
function navRectSub(rects,obs){
  var out=[];
  rects.forEach(function(r){
    var ix1=Math.max(r.x1,obs.x1),ix2=Math.min(r.x2,obs.x2),
        iz1=Math.max(r.z1,obs.z1),iz2=Math.min(r.z2,obs.z2);
    if(ix1>=ix2||iz1>=iz2){out.push(r);return}
    if(r.x1<ix1)out.push({x1:r.x1,x2:ix1,z1:r.z1,z2:r.z2});
    if(ix2<r.x2)out.push({x1:ix2,x2:r.x2,z1:r.z1,z2:r.z2});
    if(r.z1<iz1)out.push({x1:ix1,x2:ix2,z1:r.z1,z2:iz1});
    if(iz2<r.z2)out.push({x1:ix1,x2:ix2,z1:iz2,z2:r.z2});
  });
  return out.filter(function(r){return r.x2-r.x1>.09&&r.z2-r.z1>.09});
}
function navHeightAt(p,x){
  if(p.y0==null)return p.fi*FLOOR_H;
  var t=p.x2>p.x1?Math.max(0,Math.min(1,(x-p.x1)/(p.x2-p.x1))):0;
  return p.y0+(p.y1-p.y0)*t;
}
function buildNavMesh(){
  var W=bState.W,D=bState.D,RD=bState.roomDepth,polys=[];
  bState.b.floors.forEach(function(fl,fi){
    var doors=bState.doors[fi]||[], layout=bState.roomsByFloor[fi]||[];
    /* 走廊: 在每个门洞两侧切分, 与门洞 cell 对齐共享边 */
    /* 东端接到东楼梯入口平台边口; 西端教学楼接西小厅, 其余楼接西楼梯平台 */
    var cuts=[bState.teach?-W/2+.3:-W/2,W/2];
    doors.forEach(function(dr){cuts.push(dr.x-.5,dr.x+.5)});
    cuts.sort(function(a,b){return a-b});
    var cz2=fi===0?.98:1.55;   /* 一楼南侧栏杆下有桶装水, 导航带收窄避开 */
    for(var i=0;i<cuts.length-1;i++){
      if(cuts[i+1]-cuts[i]>.15)
        polys.push({fi:fi,kind:"corridor",x1:cuts[i],x2:cuts[i+1],z1:-D/2+.3,z2:cz2});
    }
    doors.forEach(function(dr){
      polys.push({fi:fi,kind:"door",x1:dr.x-.5,x2:dr.x+.5,z1:-D/2-.35,z2:-D/2+.3});
    });
    layout.forEach(function(lay){
      var rects=[{x1:lay.x1+.32,x2:lay.x2-.32,z1:-D/2-RD+.36,z2:-D/2-.35}];
      (bState.roomCols[fi]||[]).forEach(function(c){
        if(c.x2<lay.x1||c.x1>lay.x2)return;
        rects=navRectSub(rects,{x1:c.x1-.14,x2:c.x2+.14,z1:c.z1-.14,z2:c.z2+.14});
      });
      rects.forEach(function(r){
        polys.push({fi:fi,kind:"room",x1:r.x1,x2:r.x2,z1:r.z1,z2:r.z2,room:lay.room.n});
      });
    });
  });
  /* 西小厅 (连廊在本栋的落点) + 东西楼梯: 入口平台逐层、双跑梯段斜面、
     休息平台半层高, 与几何同一套 stair 参数, 边口高度对齐才连通 */
  var S=bState.stair, FH=FLOOR_H, NF=bState.b.floors.length;
  if(bState.teach)for(var hf=0;hf<NF;hf++){
    polys.push({fi:hf,kind:"corridor",x1:bState.teach.stairX,x2:-W/2+.3,
      z1:-D/2+.3,z2:D/2-.56});
    /* 连廊栋间段: 桥面在两道栏板 (bridgeX±2.05) 之间, 从小厅边口通到对面楼
       洞口 (end=17.8); 厕所在桥西侧, 不进网格, 路线走到桥端折返 */
    bState.teach.links.forEach(function(lk){
      var bx=bState.teach.bridgeX, s=lk.s;
      polys.push({fi:hf,kind:"bridge",x1:bx-1.85,x2:bx+1.85,
        z1:s>0?D/2-.56:-bState.teach.end, z2:s>0?bState.teach.end:-D/2+.3});
    });
  }
  (bState.stairs||[]).forEach(function(st){
    function XR(u1,u2){var a=st.x0+st.dir*u1,b=st.x0+st.dir*u2;
      return [Math.min(a,b),Math.max(a,b)]}
    function flight(q,z1,z2,yEntry,yLand){
      var xr=XR(S.entry,S.entry+S.run);
      polys.push({fi:q,kind:"stair",x1:xr[0],x2:xr[1],z1:z1,z2:z2,
        y0:st.dir>0?yEntry:yLand,y1:st.dir>0?yLand:yEntry});
    }
    /* 平台切「两条跑道带+端头帽」: 梯井栏杆端头在物理里要绕过去
       (stairCollide 挡 |z|<.34 的横穿), 整块平台会让漏斗路线在平台
       边口切角穿栏——玩家真走卡在栏杆端头、试点 NPC 穿栏而过
       (2026-12-23 实走模拟逐栋复现)。切开后横穿中线只能发生在
       帽区 (入口帽 u<entry-.48 / 休息帽 u>entry+run+.48), 与物理一致。 */
    function platform(fi,u1,u2,y,capAtStart){
      var cap=capAtStart?[u1,u1+.95]:[u2-.95,u2];
      var band=capAtStart?[u1+.95,u2]:[u1,u2-.95];
      var cr=XR(cap[0],cap[1]);
      polys.push({fi:fi,kind:"stair",x1:cr[0],x2:cr[1],z1:-D/2+.3,z2:D/2-.3,y0:y,y1:y});
      var br=XR(band[0],band[1]);
      polys.push({fi:fi,kind:"stair",x1:br[0],x2:br[1],z1:.34,z2:D/2-.3,y0:y,y1:y});
      polys.push({fi:fi,kind:"stair",x1:br[0],x2:br[1],z1:-D/2+.3,z2:-.34,y0:y,y1:y});
    }
    for(var fi2=0;fi2<NF;fi2++)platform(fi2,0,S.entry,fi2*FH,true);   /* 入口平台 */
    for(var q=0;q<NF-1;q++){
      flight(q,.34,D/2-.3,q*FH,q*FH+S.half);            /* 南跑上行 */
      flight(q,-D/2+.3,-.34,(q+1)*FH,q*FH+S.half);      /* 北跑折返到上层平台 */
      platform(q,S.entry+S.run,S.len,q*FH+S.half,false);   /* 休息平台 */
    }
  });
  polys.forEach(function(p,i){
    p.i=i; p.cx=(p.x1+p.x2)/2; p.cz=(p.z1+p.z2)/2; p.adj=[];
    if(p.y0==null){p.y0=p.fi*FH;p.y1=p.fi*FH}
  });
  /* 邻接: 同层共享边段长 >.07 的多边形互为邻居, 共享段即 portal */
  for(var a=0;a<polys.length;a++)for(var b=a+1;b<polys.length;b++){
    var A=polys[a],B=polys[b];
    var seg=null;
    if(Math.abs(A.x2-B.x1)<.02||Math.abs(B.x2-A.x1)<.02){
      var x=Math.abs(A.x2-B.x1)<.02?A.x2:B.x2;
      var z1=Math.max(A.z1,B.z1),z2=Math.min(A.z2,B.z2);
      /* 跨层只认边口高度对齐的共享边 (梯段口对平台), 叠层同位不乱连 */
      if(z2-z1>.07&&Math.abs(navHeightAt(A,x)-navHeightAt(B,x))<.28)
        seg=[[x,z1],[x,z2]];
    }else if(Math.abs(A.z2-B.z1)<.02||Math.abs(B.z2-A.z1)<.02){
      var z=Math.abs(A.z2-B.z1)<.02?A.z2:B.z2;
      var x1=Math.max(A.x1,B.x1),x2=Math.min(A.x2,B.x2);
      if(x2-x1>.07&&A.fi===B.fi&&
         Math.abs(navHeightAt(A,(x1+x2)/2)-navHeightAt(B,(x1+x2)/2))<.28)
        seg=[[x1,z],[x2,z]];
    }
    if(seg){A.adj.push({to:B.i,seg:seg});B.adj.push({to:A.i,seg:seg})}
  }
  return polys;
}
function navSnap(fi,x,z){
  var best=null,bd=1e9;
  navMesh.forEach(function(p){
    if(p.fi!==fi)return;
    var dx=x< p.x1?p.x1-x:(x>p.x2?x-p.x2:0), dz=z<p.z1?p.z1-z:(z>p.z2?z-p.z2:0);
    var d=dx*dx+dz*dz;
    if(d<bd){bd=d;best=p}
  });
  return best;
}

function navPointWalkable3(x,y,z){
  for(var i=0;i<navMesh.length;i++){var q=navMesh[i];
    if(x>=q.x1-.02&&x<=q.x2+.02&&z>=q.z1-.02&&z<=q.z2+.02&&
       Math.abs(navHeightAt(q,x)-y)<.42)return true}
  return false;
}
function navSegmentWalkable3(a,b){   /* a,b=[x,z,y] */
  var d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]), n=Math.max(1,Math.ceil(d/.09));
  for(var i=0;i<=n;i++){
    if(!navPointWalkable3(a[0]+(b[0]-a[0])*i/n,a[2]+(b[2]-a[2])*i/n,
                          a[1]+(b[1]-a[1])*i/n))return false;
  }
  return true;
}
function navFunnel(portals){
  /* 漏斗拉直 (string pulling): portals 为 {l,r} 左右点, 内部用 (x,-z) 换算朝向 */
  function P(p){return [p[0],-p[1]]}
  function tri(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])}
  function eq(a,b){return Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6}
  var pts=portals.map(function(q){return {l:P(q.r),r:P(q.l)}});   /* z 镜像会交换左右, 换回来 */
  var out=[pts[0].l], apex=pts[0].l, left=pts[0].l, right=pts[0].r;
  var apexI=0,leftI=0,rightI=0;
  for(var i=1;i<pts.length;i++){
    var l=pts[i].l, r=pts[i].r;
    if(tri(apex,right,r)<=0){
      if(eq(apex,right)||tri(apex,left,r)>0){right=r;rightI=i}
      else{out.push(left);apex=left;apexI=leftI;left=apex;right=apex;leftI=apexI;rightI=apexI;i=apexI;continue}
    }
    if(tri(apex,left,l)>=0){
      if(eq(apex,left)||tri(apex,right,l)<0){left=l;leftI=i}
      else{out.push(right);apex=right;apexI=rightI;left=apex;right=apex;leftI=apexI;rightI=apexI;i=apexI;continue}
    }
  }
  out.push(pts[pts.length-1].l);
  return out.map(function(p){return [p[0],-p[1]]});
}
function navFindPath3(sfi,sx,sz,tfi,tx,tz){
  if(!navMesh)return null;
  var start=navSnap(sfi,sx,sz), goal=navSnap(tfi,tx,tz);
  if(!start||!goal)return null;
  /* 起终点可能落在课桌等障碍减掉的区域里 (房间深处): 先夹回吸附到的
     可走多边形内再拉路线, 不然第一段就从障碍里出发, 校验必挂
     (2026-12-23 全校逐栋自检: 教学楼/实验楼此项不过, 其余楼过) */
  sx=Math.max(start.x1+.02,Math.min(start.x2-.02,sx));
  sz=Math.max(start.z1+.02,Math.min(start.z2-.02,sz));
  tx=Math.max(goal.x1+.02,Math.min(goal.x2-.02,tx));
  tz=Math.max(goal.z1+.02,Math.min(goal.z2-.02,tz));
  var startY=navHeightAt(start,sx), goalY=navHeightAt(goal,tx);
  var open=[start.i], gScore={}, came={}, cameSeg={}, closed={};
  gScore[start.i]=0;
  function h(p){return Math.hypot(p.cx-tx,p.cz-tz)+Math.abs((p.y0+p.y1)/2-tfi*FLOOR_H)*1.1}
  while(open.length){
    var bi=0;
    for(var i=1;i<open.length;i++)
      if(gScore[open[i]]+h(navMesh[open[i]])<gScore[open[bi]]+h(navMesh[open[bi]]))bi=i;
    var cur=open.splice(bi,1)[0];
    if(cur===goal.i)break;
    if(closed[cur])continue; closed[cur]=1;
    navMesh[cur].adj.forEach(function(e){
      var mid=[(e.seg[0][0]+e.seg[1][0])/2,(e.seg[0][1]+e.seg[1][1])/2];
      var from=cur===start.i?[sx,sz]:[navMesh[cur].cx,navMesh[cur].cz];
      var ng=gScore[cur]+Math.hypot(mid[0]-from[0],mid[1]-from[1])+
             Math.hypot(navMesh[e.to].cx-mid[0],navMesh[e.to].cz-mid[1])*.5;
      if(gScore[e.to]==null||ng<gScore[e.to]){
        gScore[e.to]=ng; came[e.to]=cur; cameSeg[e.to]=e.seg;
        if(open.indexOf(e.to)<0)open.push(e.to);
      }
    });
  }
  if(goal.i!==start.i&&came[goal.i]==null)return null;
  var seq=[goal.i], guard=0;
  while(seq[0]!==start.i&&guard++<400)seq.unshift(came[seq[0]]);
  var portals=[{l:[sx,sz],r:[sx,sz]}];
  for(var s=1;s<seq.length;s++){
    var seg=cameSeg[seq[s]], A=navMesh[seq[s-1]], B=navMesh[seq[s]];
    var dx=B.cx-A.cx, dz=B.cz-A.cz, mid=[(seg[0][0]+seg[1][0])/2,(seg[0][1]+seg[1][1])/2];
    var dot0=(seg[0][0]-mid[0])*dz-(seg[0][1]-mid[1])*dx;   /* 左手侧判定 */
    /* portal 两端各收 .18m 身体半径, 拉直的路线不贴墙角/门框走 */
    var segLen=Math.hypot(seg[1][0]-seg[0][0],seg[1][1]-seg[0][1]);
    var shrink=Math.min(.18,segLen*.22)/Math.max(segLen,.01);
    var e0=[seg[0][0]+(seg[1][0]-seg[0][0])*shrink,seg[0][1]+(seg[1][1]-seg[0][1])*shrink];
    var e1=[seg[1][0]+(seg[0][0]-seg[1][0])*shrink,seg[1][1]+(seg[0][1]-seg[1][1])*shrink];
    portals.push(dot0>0?{l:e0,r:e1}:{l:e1,r:e0});
  }
  portals.push({l:[tx,tz],r:[tx,tz]});
  /* 给漏斗点赋高度: 沿 seq 多边形链推进, 点落在哪个多边形就取其面高
     (叠层同位靠链顺序区分, 不会吸到错层) */
  function assignY(pts2){
    var si=0;
    return pts2.map(function(pt,idx){
      if(idx===0)return [pt[0],pt[1],startY];
      if(idx===pts2.length-1)return [pt[0],pt[1],goalY];
      while(si<seq.length-1){
        var q=navMesh[seq[si]];
        if(pt[0]>=q.x1-.05&&pt[0]<=q.x2+.05&&pt[1]>=q.z1-.05&&pt[1]<=q.z2+.05)break;
        si++;
      }
      return [pt[0],pt[1],navHeightAt(navMesh[seq[si]],pt[0])];
    });
  }
  var pts=assignY(navFunnel(portals)), method="funnel";
  var ok=pts.length>=2;
  for(var v=0;ok&&v<pts.length-1;v++)ok=navSegmentWalkable3(pts[v],pts[v+1]);
  if(!ok){
    /* 漏斗结果过不了可走校验就退回 portal 中点 + 视线捷径, 不交付穿墙/穿梯井路线 */
    method="portal-los";
    var raw=[[sx,sz,startY]];
    for(var s2=1;s2<seq.length;s2++){
      var seg2=cameSeg[seq[s2]], mx=(seg2[0][0]+seg2[1][0])/2;
      raw.push([mx,(seg2[0][1]+seg2[1][1])/2,navHeightAt(navMesh[seq[s2-1]],mx)]);
    }
    raw.push([tx,tz,goalY]); pts=[raw[0]];
    var at=0;
    while(at<raw.length-1){
      var nxt=at+1;
      for(var j=raw.length-1;j>at+1;j--)
        if(navSegmentWalkable3(raw[at],raw[j])){nxt=j;break}
      pts.push(raw[nxt]); at=nxt;
    }
  }
  pts=pts.filter(function(p,i){return i===0||
    Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1],p[2]-pts[i-1][2])>.05});
  var len=0;
  for(var k=0;k<pts.length-1;k++)len+=Math.hypot(pts[k+1][0]-pts[k][0],
    pts[k+1][1]-pts[k][1],pts[k+1][2]-pts[k][2]);
  if(typeof window!=="undefined")window.__navLastSeq=seq.map(function(i){
    var q=navMesh[i];return q.kind+"@"+Math.round(q.cx*10)/10+","+Math.round(q.cz*10)/10});
  return {pts:pts,len:len,polys:seq.length,method:method};
}
function navRouteSpec(){
  /* 按本栋房间表取名取点: 西端间/一楼靠东一间/上层中间一间, 进房点取门内侧。
     验收路线不绑定主角班级, 也不拿 12 班当默认目的地; 单层楼上层退回一楼。 */
  var W=bState.W, NF=bState.b.floors.length, upFi=Math.min(2,NF-1);
  var layout=bState.roomsByFloor[0], upLayout=bState.roomsByFloor[upFi];
  var west=layout[0], roomA=layout[Math.min(3,layout.length-1)];
  var roomB=upLayout[Math.floor((upLayout.length-1)/2)];
  function doorIn(lay,last){var d=lay.doors[last?lay.doors.length-1:0];
    return [d.x,-3.05]}
  var bridge=null;
  if(bState.teach&&bState.teach.links.length){
    var lk=bState.teach.links[0];
    bridge={x:bState.teach.bridgeX,z:lk.s*(bState.teach.end-1.4),
      to:(BUILDINGS.filter(function(q){return q.id===lk.to})[0]||{}).n||"对面楼"};
  }
  return {west:west,roomA:roomA,roomB:roomB,upFi:upFi,bridge:bridge,
    startX:-W/2+9,eastX:W/2-3,westX:-W/2+3,
    aIn:doorIn(roomA,true),aBack:doorIn(roomA,false),
    bIn:doorIn(roomB,true),westIn:doorIn(west,false)};
}
function navPilotTests(){
  var sp=navRouteSpec(), up=(sp.upFi+1)+"楼";
  var queries=[
    ["走廊西头→"+sp.roomA.room.n+"门内",[0,sp.startX,0],[0,sp.aIn[0],sp.aIn[1]]],
    [sp.roomA.room.n+"门内→"+sp.west.room.n,[0,sp.aBack[0],sp.aBack[1]],[0,sp.westIn[0],sp.westIn[1]]],
    ["走廊西头→东头",[0,sp.westX,0],[0,sp.eastX,0]],
    ["房间深处吸附→走廊东头",[0,sp.roomA.cx,-6.6],[0,sp.eastX,0]],
    ["一楼走廊→"+up+sp.roomB.room.n+"门内",[0,sp.startX,0],[sp.upFi,sp.bIn[0],sp.bIn[1]]],
    [up+"西头→一楼"+sp.west.room.n,[sp.upFi,sp.westX,0],[0,sp.westIn[0],sp.westIn[1]]]
  ];
  if(sp.bridge)queries.push(["走廊西头→连廊桥端（通"+sp.bridge.to+"）",
    [0,sp.startX,0],[0,sp.bridge.x,sp.bridge.z]]);
  return queries.map(function(q){
    var r=navFindPath3(q[1][0],q[1][1],q[1][2],q[2][0],q[2][1],q[2][2]);
    var straight=Math.hypot(q[2][1]-q[1][1],q[2][2]-q[1][2],
      (q[2][0]-q[1][0])*FLOOR_H);
    var walk=!!r&&r.pts.every(function(pt,pi){
      return pi===0||navSegmentWalkable3(r.pts[pi-1],pt)});
    return {name:q[0],ok:walk&&r.len<straight+58,
      len:r?Math.round(r.len*10)/10:null,pts:r?r.pts.length:0,
      polys:r?r.polys:0,method:r?r.method:null};
  });
}
function buildNavPilot(){
  var bid=bState.b.id;
  navMesh=navMeshCache[bid]||(navMeshCache[bid]=buildNavMesh());   /* 按栋缓存, 布局不变免得每次进楼卡一下 */
  var colors={corridor:[.05,.95,.35],room:[.1,.45,1],door:[1,.55,.02],stair:[.62,.25,.95],bridge:[0,.85,.75]};
  var pos=[],col=[],edge=[];
  navMesh.forEach(function(p){
    var c=colors[p.kind];   /* 楼基座顶面在+.225, 网格抬到它上面才看得见; 梯段斜面逐点取面高 */
    [[p.x1,p.z1],[p.x2,p.z1],[p.x2,p.z2],[p.x1,p.z1],[p.x2,p.z2],[p.x1,p.z2]]
      .forEach(function(q){pos.push(q[0],navHeightAt(p,q[0])+.30,q[1]);col.push(c[0],c[1],c[2])});
    [[p.x1,p.z1,p.x2,p.z1],[p.x2,p.z1,p.x2,p.z2],[p.x2,p.z2,p.x1,p.z2],[p.x1,p.z2,p.x1,p.z1]]
      .forEach(function(e){edge.push(e[0],navHeightAt(p,e[0])+.31,e[1],
                                     e[2],navHeightAt(p,e[2])+.31,e[3])});
  });
  navViz=new THREE.Group();
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
  var mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,
    transparent:true,opacity:.78,depthWrite:false,side:THREE.DoubleSide}));
  mesh.renderOrder=6; navViz.add(mesh);
  var egeo=new THREE.BufferGeometry();
  egeo.setAttribute("position",new THREE.Float32BufferAttribute(edge,3));
  var lines=new THREE.LineSegments(egeo,new THREE.LineBasicMaterial({
    color:0xffffff,transparent:true,opacity:.55,depthWrite:false}));
  lines.renderOrder=7; navViz.add(lines);
  navPathLine=new THREE.Line(new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({color:0xffe14d,transparent:true,opacity:.95,depthWrite:false}));
  navPathLine.renderOrder=8; navViz.add(navPathLine);
  navViz.visible=navPilotOn;
  buildingG.add(navViz);
  /* 试点 NPC: 只在验收开关打开时出现实走 */
  navPilotNPC=person(npcLooks[3]);
  navPilotNPC.userData.indoorPerson=true;   /* 楼里实走不哈气 (A39) */
  var tag=nameSprite("导航试点",1.3,"#ffe14d"); tag.position.y=2.0; navPilotNPC.add(tag);
  buildingG.add(navPilotNPC);
  navPilotNPC.visible=navPilotOn;
  var sp=navRouteSpec();
  /* 路线 [层,x,z]: 一楼进靠东一间→走廊东头→东楼梯上楼进一间→上层西头→
     西楼梯下楼进西端间→(教学楼)走连廊到桥端折返 */
  navRoute=[[0,sp.startX,0],[0,sp.aIn[0],sp.aIn[1]],[0,sp.aBack[0],sp.aBack[1]],
            [0,sp.eastX,0],[sp.upFi,sp.bIn[0],sp.bIn[1]],[sp.upFi,sp.westX,0],
            [0,sp.westIn[0],sp.westIn[1]]];
  if(sp.bridge)navRoute.push([0,sp.bridge.x,sp.bridge.z]);
  navRouteNames={a:sp.roomA.room.n,b:sp.roomB.room.n,west:sp.west.room.n,
    up:sp.upFi+1,bridgeTo:sp.bridge?sp.bridge.to:null};
  navLeg=0; navLegsDone=0; navLoops=0; navPauseT=0;
  navPilotNPC.position.set(navRoute[0][1],0,navRoute[0][2]);
  navNextLeg();
  var byKind={corridor:0,room:0,door:0,stair:0,bridge:0};
  navMesh.forEach(function(p){byKind[p.kind]++});
  window.__navPilot={building:bid,polys:navMesh.length,byKind:byKind,
    tests:navPilotTests(),legsDone:0,loops:0};
}
function navNextLeg(){
  if(!navPilotNPC||!navRoute)return;
  var from=navRoute[navLeg], to=navRoute[(navLeg+1)%navRoute.length];
  var r=navFindPath3(from[0],from[1],from[2],to[0],to[1],to[2]);
  navPath=r?r.pts:[[from[1],from[2],from[0]*FLOOR_H],[to[1],to[2],to[0]*FLOOR_H]];
  navWp=1;
  if(navPathLine){
    var pts=navPath.map(function(p){return new THREE.Vector3(p[0],p[2]+.38,p[1])});
    navPathLine.geometry.dispose();
    navPathLine.geometry=new THREE.BufferGeometry().setFromPoints(pts);
    /* 黄线加粗: 细线在手机上看不见, 路径段用圆柱+路点球画 */
    if(navPathTube){navViz.remove(navPathTube);
      navPathTube.traverse(function(m){if(m.geometry)m.geometry.dispose()})}
    navPathTube=new THREE.Group();
    var tubeM=new THREE.MeshBasicMaterial({color:0xffe14d,depthWrite:false,transparent:true,opacity:.95});
    for(var pi=0;pi<pts.length-1;pi++){
      var a=pts[pi],b=pts[pi+1],len=a.distanceTo(b); if(len<.01)continue;
      var tube=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,len,6),tubeM);
      tube.position.copy(a).add(b).multiplyScalar(.5);
      tube.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),
        b.clone().sub(a).normalize());
      tube.renderOrder=9; navPathTube.add(tube);
    }
    pts.forEach(function(pt){
      var dot=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),tubeM);
      dot.position.copy(pt); dot.renderOrder=9; navPathTube.add(dot);
    });
    navViz.add(navPathTube);
  }
  if(window.__navPilot)window.__navPilot.currentLeg=
    {from:from,to:to,len:r?Math.round(r.len*10)/10:null,method:r?r.method:null};
}
function navPilotUpdate(dt){
  if(!navPilotOn||!navPilotNPC||!bState)return;
  navPilotNPC.visible=true;
  if(navViz)navViz.visible=true;
  if(navPauseT>0){navPauseT-=dt;animatePerson(navPilotNPC,0,dt);return}
  if(!navPath||navWp>=navPath.length){
    navLegsDone++; navLeg=(navLeg+1)%navRoute.length;
    if(navLeg===0){navLoops++;
      toast("导航网格 · NPC 实走一圈完成",
        bState.b.n+"：一楼进"+navRouteNames.a+"、东楼梯上"+navRouteNames.up+"楼进"+navRouteNames.b+
        "、西楼梯下楼进"+navRouteNames.west+
        (navRouteNames.bridgeTo?"、走连廊到通"+navRouteNames.bridgeTo+"的桥端折返":"")+
        "，全程走 navmesh 黄线，没穿墙没穿梯井。已完成 "+navLoops+" 圈。");}
    if(window.__navPilot){window.__navPilot.legsDone=navLegsDone;window.__navPilot.loops=navLoops}
    navPauseT=.9; navNextLeg(); return;
  }
  var t=navPath[navWp], p=navPilotNPC.position;
  var dx=t[0]-p.x, dz=t[1]-p.z, dy=t[2]-p.y, d=Math.hypot(dx,dz);
  var sp=Math.abs(dy)>.04?1.02:1.55;   /* 上下楼梯放慢, 符合真人步速 */
  if(d<.12&&Math.abs(dy)<.2){navWp++;return}
  var step=Math.min(Math.max(d,.001),sp*dt), fr=d>.001?step/d:1;
  p.x+=dx*fr; p.z+=dz*fr; p.y+=dy*fr;
  var target=Math.atan2(dx,dz),
      diff=((target-navPilotNPC.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
  navPilotNPC.rotation.y+=diff*Math.min(1,dt*8);
  animatePerson(navPilotNPC,sp,dt);
}
function startNavPilot(){
  if(typeof __clearBodyForScene==="function")
    __clearBodyForScene();   /* A596 人被挪到西头走廊看网格, 站直了看 */
  navPilotOn=true;
  var st=$("navSt"); if(st)st.textContent="开";
  if(!(indoor&&indoor.mode==="building"&&bState)){
    var b=BUILDINGS.filter(function(q){return q.id==="lide"})[0];
    enterBuildingWalk(b);
  }
  closeOverlays();   /* A199: closeOverlays 已按剩余面板重算暂停, 不再无条件放行 */
  if(navViz)navViz.visible=true;
  if(navPilotNPC)navPilotNPC.visible=true;
  /* 站西头走廊往东看: 网格、黄线、试点 NPC 一眼全在画面里 */
  player.position.set(IN.x-bState.W/2+5.4,0,IN.z+.5);
  /* A621 人被挪进走廊看网格, 这一跳作废: 半空/蓄力中开导航,
     旧版落点在走廊地面, 人还带着下落高度与蓄力接着演。 */
  if(typeof clearLandingMotion==="function")clearLandingMotion();
  player.rotation.y=Math.PI/2; yaw=-Math.PI/2; pitch=.34; camDist=5.2;
  camera.position.set(IN.x-bState.W/2+.4,3.1,IN.z+.5);
  var t=window.__navPilot;
  if(t)toast("导航网格 · "+bState.b.n,
    t.polys+" 个多边形（走廊 "+t.byKind.corridor+" · 房间 "+t.byKind.room+
    " · 门洞 "+t.byKind.door+" · 楼梯 "+t.byKind.stair+
    (t.byKind.bridge?" · 连廊 "+t.byKind.bridge:"")+"），寻路自检 "+
    t.tests.filter(function(x){return x.ok}).length+"/"+t.tests.length+
    " 通过。绿走廊、蓝房间、橙门洞、紫楼梯"+(t.byKind.bridge?"、青连廊":"")+
    "，黄线是 NPC 正在实走的路线（一楼进"+
    navRouteNames.a+"→东楼梯上"+navRouteNames.up+"楼进"+navRouteNames.b+"→西楼梯下楼进"+navRouteNames.west+
    (navRouteNames.bridgeTo?"→连廊桥端":"")+"）。换一栋楼，网格跟着换。");
  chime([659,880]);
}
function stopNavPilot(){
  navPilotOn=false;
  var st=$("navSt"); if(st)st.textContent="关";
  if(navViz)navViz.visible=false;
  if(navPilotNPC)navPilotNPC.visible=false;
}
function enterBuildingWalk(b,opt){
  if(opt&&opt.jump&&typeof __clearBodyForScene==="function")
    __clearBodyForScene();   /* A596 地图/机位直达站直了进, 推门走进不传 jump */
  if(typeof cancelBall==="function")cancelBall();     /* 球/计时跑不跨场景 (A244/A245) */
  if(typeof cancelRace==="function")cancelRace();
  if(typeof leaveBike==="function")leaveBike();   /* A552 车留在门外, 不骑进楼/不跟着机位传送进教室 */
  if(b.id==="guard"){
    bState=null; enterRoom(b,b.floors[0],b.floors[0].rooms[0]);
    indoor.mode="room"; indoor.direct=true; return;
  }
  buildBuildingInterior(b);
  buildingG.visible=true; interiorG.visible=false;
  indoor={b:b,mode:"building",floor:b.floors[0],room:{n:"一楼走廊"},
    w:bState.W+bState.stairW,d:bState.D,
    anchor:{x:b.x,z:b.z}};   /* 锚点=楼栋真实坐标 (A225): 旧特例是旧布局坐标, 楼里作息永远完不成 */
  onRoof=null; pose=null;
  if(typeof stopFlightState==="function")stopFlightState();   /* A144: 传送进楼不带着飞行/无人机状态 */
  if(opt&&opt.lx!=null){
    /* 从连廊门洞/东西两端开口进来: 落点就在开口内侧, 朝向沿行进方向 */
    player.position.set(IN.x+opt.lx,0,IN.z+(opt.lz||0));
    player.rotation.y=opt.ry; yaw=opt.yaw; pitch=.14; camDist=5.4;
    camera.position.set(player.position.x+Math.sin(yaw)*5,3.4,player.position.z+Math.cos(yaw)*5);
  }else{
    /* 位置连续: 刚跨过门槛, 人在入口内侧, 朝向不变地往里走 */
    player.position.set(IN.x+bState.entranceX,0,IN.z+bState.D/2-.7);
    player.rotation.y=Math.PI; yaw=.25; pitch=.14; camDist=5.4;
    camera.position.set(player.position.x+2,3.6,player.position.z+5);
  }
  $("btnExitIndoor").classList.remove("hidden");
  toast(b.n,(opt&&opt.msg)||(TEACH_LINKS[b.id]?"开敞走廊, 栏板外就是院落。东西两头都有楼梯, 西端连廊通另外两栋, 厕所在连廊上。":"推门进来了。东西两头各一部楼梯，走廊、每间房的门都在——自己走上去看看。"));
  chime([523,659]);
}
function exitBuildingWalk(spawn){
  if(typeof cancelBall==="function")cancelBall();
  if(typeof cancelRace==="function")cancelRace();
  clearLandingMotion();   /* 暂停菜单「离开室内」传送式出楼, 落地不带旧动量 (A207) */
  var b=indoor.b;
  indoor=null; bState=null; buildingG.visible=false; interiorG.visible=false;
  clearBuilding(); clearInterior(); pose=null;
  if(spawn){
    player.position.set(spawn.x,0,spawn.z);
    player.rotation.y=spawn.ry; yaw=spawn.yaw; pitch=.27; camDist=9.5;
    camera.position.set(spawn.x+Math.sin(yaw)*8,5,spawn.z+Math.cos(yaw)*8);
  }else{
    var dir=b.dir||[0,-1];
    player.position.set(b.x-dir[0]*2.4,0,b.z-dir[1]*2.4);
    player.rotation.y=Math.atan2(-dir[0],-dir[1]);
    yaw=Math.atan2(dir[0],dir[1]); pitch=.27; camDist=9.5;
    camera.position.set(player.position.x+dir[0]*8,5,player.position.z+dir[1]*8);
  }
  $("btnExitIndoor").classList.add("hidden");
  window.__enterCool=2.2;      /* 刚出来别立刻又触发进门 */
}
function backToCorridor(){
  if(typeof cancelBall==="function")cancelBall();     /* 体育馆投的球回走廊不结算 (A244) */
  var b=indoor.b, ret=indoor.ret;
  interiorG.visible=false; clearInterior();
  if(indoor.direct||!ret){exitBuildingWalk();return}
  if(!bState||bState.b!==b)buildBuildingInterior(b);
  buildingG.visible=true;
  indoor={b:b,mode:"building",floor:b.floors[ret.fi],room:{n:b.floors[ret.fi].n+"走廊"},
    w:bState.W+bState.stairW,d:bState.D,anchor:indoor.anchor};
  player.position.set(IN.x+ret.x,ret.fi*FLOOR_H,IN.z+(ret.bridge?ret.z:-bState.D/2+1.0));
  player.rotation.y=ret.bridge?Math.PI/2:0; yaw=ret.bridge?-Math.PI/2:Math.PI; pitch=.14; camDist=5.4;
  camera.position.set(player.position.x,player.position.y+3.4,player.position.z-4);
}
function checkThresholds(dt,probe){
  /* probe 档 (A235): 高速分步移动时逐段探进出判定, 只判进出楼/
     进房间/过连廊/上楼顶, 不推进冷却/吊扇/门动画/NPC/贴地高度
     (那些仍由 tick 每帧统一跑一次), 免得一步跨过约 1 米判定带 */
  if(!probe){
    window.__enterCool=Math.max(0,(window.__enterCool||0)-dt);
    if(indoor&&typeof updateFans==="function")updateFans(dt);   /* 教室吊扇转动 */
  }
  /* 室外: 走进门洞 */
  if(!indoor&&!onRoof&&!flying&&window.__enterCool<=0&&mode!=="menu"){
    if(player.position.y<2){
      var px=player.position.x, pz=player.position.z;
      /* 西侧连廊地面门洞: 沿连廊走到尽头直接进楼西小厅 */
      var bridgeDoors=[["lide",-78.75,1],["teach2",-97.25,-1],["teach2",-110.75,1],["teach3",-129.25,-1]];
      for(var bd=0;bd<bridgeDoors.length;bd++){
        var dface=(bridgeDoors[bd][1]-pz)*bridgeDoors[bd][2];
        if(Math.abs(px-TEACH_BRIDGE_X)<1.7&&dface>-0.4&&dface<1.7){
          var bb=BUILDINGS.filter(function(q){return q.id===bridgeDoors[bd][0]})[0];
          var sdir=bridgeDoors[bd][2];
          enterBuildingWalk(bb,{lx:-25.3,lz:-sdir*1.0,ry:sdir>0?0:Math.PI,
            yaw:sdir>0?Math.PI:0,msg:"沿西侧连廊走进来了——西小厅, 往东是走廊, 楼梯就在西边, 连廊上还有厕所。"});
          return;
        }
      }
      /* 教学楼东西两端一楼走廊开口: 走进去就是楼梯间地面层 */
      var teachEnds=[["lide",-72],["teach2",-104],["teach3",-136]];
      for(var te=0;te<teachEnds.length;te++){
        if(Math.abs(pz-(teachEnds[te][1]+7.9))>1.35)continue;
        var tb=BUILDINGS.filter(function(q){return q.id===teachEnds[te][0]})[0];
        if(px>-6.6&&px<-3.6){
          /* 落点在西楼梯楼层平台南侧 (旧版落在休息平台正下方, 高度被吸到
             半层平台上, 一进门就穿模)。平台往东是小厅走廊, 往西上南跑。 */
          enterBuildingWalk(tb,{lx:-27.6-1.0,lz:1.05,ry:Math.PI/2,yaw:-Math.PI/2,
            msg:"从西端开口进来了——西楼梯间, 往东是走廊和小厅, 往西上楼。"});
          return;
        }
        if(px>59.6&&px<62.6){
          enterBuildingWalk(tb,{lx:23+1.0,lz:1.05,ry:-Math.PI/2,yaw:Math.PI/2,
            msg:"从东端开口进来了——东楼梯间, 往西是整条走廊, 往东上楼。"});
          return;
        }
      }
    }
    for(var i=0;i<BUILDINGS.length;i++){
      var b=BUILDINGS[i], dir=b.dir||[0,-1];
      var rx=player.position.x-b.x, rz=player.position.z-b.z;
      var along=rx*dir[0]+rz*dir[1], side=-rx*dir[1]+rz*dir[0];
      if(Math.abs(side)<(TEACH_LINKS[b.id]?2.45:1.15)&&along>(TEACH_LINKS[b.id]?-.1:1.05)&&along<4.5&&player.position.y<2){
        enterBuildingWalk(b); return;
      }
    }
    return;
  }
  if(!indoor)return;
  var lx=player.position.x-IN.x, lz=player.position.z-IN.z;
  if(indoor.mode==="building"&&bState){
    /* 地面/楼梯高度: 一级一级跟脚 (上行跟得上跑速的爬升率, 下行稍快),
       不再每帧硬吸附到斜面/台阶面, 脚不陷踏步也不瞬移 */
    if(!probe&&!airborne&&!flying){
      var _ty=buildingSurfaceY(lx,lz,player.position.y), _dy=_ty-player.position.y;
      if(typeof buildingStepFall==="function"&&buildingStepFall(_dy)){
        /* 从课桌/储物柜/前台上走空 (A296): 高差过 .72 米同室外
           一把尺改真掉落, 不贴着家具边滑到地板; 楼梯面连续
           变化 _dy 逐帧小, 不触发。 */
        airborne=true; velY=0; jumpAnim.kind="fall"; jumpAnim.variant=0;
        jumpAnim.airT=0; jumpAnim.coyote=.12; jumpAnim.mirror=false;
        jumpAnim.held=false;
      }else{
        var _rate=(_dy>0?6.2:7.5)*dt;
        player.position.y+=Math.abs(_dy)<=Math.max(_rate,.02)?_dy:Math.sign(_dy)*_rate;
      }
    }
    var lv=currentLevel();
    indoor.floor=bState.b.floors[lv];
    if(!probe){
    /* 房间带按层剔除 (A160): 只在层带变化时切显隐, 平时零成本 */
    if(bState.__roomBands&&bState.__roomBands.length){
      var _bk=Math.floor(player.position.y/FLOOR_H)+"/"+Math.ceil(player.position.y/FLOOR_H);
      if(bState.__bandKey!==_bk){bState.__bandKey=_bk;
        bState.__roomBands.forEach(function(rb){
          rb.o.visible=roomBandVisible(rb.band,player.position.y,FLOOR_H,rb.slab)});}
    }
    var _stairHere=(bState.stairs||[]).filter(function(q){
      var u=(lx-q.x0)*q.dir; return u>-.1&&u<bState.stair.len+.1})[0];
    var _bayHere=roomAt(lx,lz,lv);
    indoor.room={n:_bayHere?_bayHere.room.n:
      bState.b.floors[lv].n+(_stairHere?_stairHere.label+"间":"开敞走廊")};
    /* 门动画 */
    (bState.doors[lv]||[]).forEach(function(dr){   /* 触发节流: 只算本层门, 其他层不每帧跑 */
      var near=Math.hypot(lx-dr.x,lz+bState.D/2)<3.2||
        (navPilotOn&&lv===0&&navPilotNPC&&Math.hypot(navPilotNPC.position.x-dr.x,navPilotNPC.position.z+bState.D/2)<3.2);
      var _next=dr.open+((near?1:0)-dr.open)*Math.min(1,dt*5);
      /* 门后有人停住 (A266): 玩家/试点 NPC 站在教室里门扇
         弧线内, 门不开不关扫人, 人让开续动; 铰链在 dr.x-.64 */
      if(classDoorSweepBlocked(lx,lz,dr.x-.64,-bState.D/2,dr.open,_next)||
         (navPilotOn&&lv===0&&navPilotNPC&&
          classDoorSweepBlocked(navPilotNPC.position.x,navPilotNPC.position.z,
            dr.x-.64,-bState.D/2,dr.open,_next)))
        _next=dr.open;
      dr.open=_next;
      if(dr.leaf)dr.leaf.rotation.y=dr.open*1.85;
    });
    if(bState.entryLeaves){
      var en=Math.hypot(lx-bState.entranceX,lz-bState.D/2)<4;
      bState.entryLeaves.forEach(function(L){
        L.g.rotation.y+=(((en?1:0)*L.sd*1.7)-L.g.rotation.y)*Math.min(1,dt*5)});
    }
    }
    if(bState.teach&&teachThreshold(lx,lz,lv))return;
    /* (旧版"走到楼梯间尽头出楼"已删: 地面层尽头在休息平台正下方,
       正常步行根本到不了, 只会在跳下平台时误触发传送。出楼走一楼
       开敞走廊南口, 和真实进出一致。) */
    /* 推门进房间: 教室/宿舍/办公室/考场/厕所/器材室门后是真房间,
       步行连续进出不换场景; 食堂/两馆/浴室/大厅进富交互房间
       (门后已建同类真内景, 开门看进去不是楼外) */
    if(lz<-bState.D/2-.12&&lz>-bState.D/2-1.1&&!bState._onBridge){
      var doors=bState.doors[lv]||[];
      for(var q=0;q<doors.length;q++){
        if(Math.abs(lx-doors[q].x)<.85&&!CONT_ROOM[doors[q].room.type]){
          var b2=bState.b, fl=b2.floors[lv], rm=doors[q].room, dx=doors[q].x;
          buildingG.visible=false;
          window.__enterDoor=doors[q].which||null;
          enterRoom(b2,fl,rm);
          indoor.mode="room"; indoor.ret={fi:lv,x:dx,xs:doors[q].pair||null};
          return;
        }
      }
    }
    /* 走出大门 */
    if(lz>bState.D/2+.55&&lv===0&&Math.abs(lx-bState.entranceX)<(bState.teach?2.5:1.3)){exitBuildingWalk();return}
    /* 楼梯到顶 → 楼顶 */
    if(bState.b.roof&&player.position.y>bState.b.floors.length*FLOOR_H-.12&&
       (bState.stairs||[]).some(function(q){var u=(lx-q.x0)*q.dir; return u>-.2&&u<.5})){
      var rb=bState.b; buildingG.visible=false; goRoof(rb); return;
    }
    if(probe)return;   /* A235: 探判定到此为止, 走廊 NPC/试点/灯光 tick 统一跑 */
    /* 走廊 NPC */
    var _inClass=(typeof isClassTime==="function")&&isClassTime();
    /* 先把每个人的车道位置算出来存 w._x/_dirn, 让路判定要看同层
       同伴在哪; 位置写回在第二遍 (A241) */
    for(var _wi=0;_wi<bWalkers.length;_wi++){
      var w=bWalkers[_wi];
      /* 上课时走廊没人 (都在教室里), 只剩岳主任巡楼; 课间全涌出来接水上厕所。
         隔两层以上的走廊人隔着楼板看不见, 不画也不算关节 (A160),
         路线照走, 爬到相邻层自动回来 */
      w.g.visible=(!_inClass||w.yue)&&Math.abs(w.lv-lv)<=1;
      w.t+=dt*w.speed*(_inClass?1:1.35);   /* 路线推进与显隐无关, 先走再判画不画 */
      var W2=bState.W, span=W2-4;
      var ph=((w.t%(span*2))+span*2)%(span*2);
      w._x=ph<span?-W2/2+2+ph:W2/2-2-(ph-span);
      w._dirn=ph<span?1:-1;
      w._base=(w.lv%2)?.95:-.95;
      if(!w.g.visible)w.off=0;   /* 藏起来时回车道, 再露面不带旧偏移 */
    }
    for(var _wj=0;_wj<bWalkers.length;_wj++){
      var w2=bWalkers[_wj];
      if(!w2.g.visible)continue;
      /* 让路 (A241): 以前固定车道直线走, 站走廊中间他从你身上
         穿过去, 同层同车道的两人也互穿。现在见玩家/同层同伴在
         前方侧身让到净空 .62 米 (corridorDodgeZ), 让完平滑回
         车道; 玩家只认同层且人在走廊带内 (在教室里/连廊上/
         楼梯半层不隔空让)。 */
      var _tz=null;
      if(Math.abs(player.position.y-w2.lv*FLOOR_H)<1.2&&
         lz>-2.2&&lz<2.2&&!flying&&!noclip){
        var _pz=corridorDodgeZ(w2._base,(lx-w2._x)*w2._dirn,
          lz-w2._base,w2._base>=0?-1:1);
        if(_pz!=null)_tz=_pz;
      }
      for(var _wk=0;_wk<bWalkers.length;_wk++){
        if(_wk===_wj)continue;
        var _o=bWalkers[_wk];
        if(!_o.g.visible||_o.lv!==w2.lv)continue;
        var _oz=corridorDodgeZ(w2._base,(_o._x-w2._x)*w2._dirn,
          (_o._base+(_o.off||0))-w2._base,_wj<_wk?-1:1);
        if(_oz!=null&&(_tz==null||
           Math.abs(_oz-w2._base)>Math.abs(_tz-w2._base)))_tz=_oz;
      }
      var _tOff=_tz==null?0:_tz-w2._base;
      w2.off=(w2.off||0)+(_tOff-(w2.off||0))*Math.min(1,dt*4.5);
      w2.g.position.x=w2._x;
      w2.g.position.z=w2._base+w2.off;
      w2.g.position.y=w2.lv*FLOOR_H;
      /* 尽头转身平滑 (A241): 旧版 dirn 一翻朝向瞬间 180°, 人像
         被拧过去; 同室外同学的转身平滑。步态速度给实际速度
         (课间 ×1.35), 旧版腿比人走得慢一截。 */
      var _wantRy=w2._dirn>0?Math.PI/2:-Math.PI/2;
      var _dRy=((_wantRy-w2.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
      w2.g.rotation.y+=_dRy*Math.min(1,dt*6);
      animatePerson(w2.g,w2.speed*(_inClass?1:1.35),dt);
      /* 硬底线 (A241): 让路是平滑的, 玩家冲刺迎面撞/追着顶仍能
         挤进身体半径——同室外同学一把尺, 中心距 .5 米内把玩家
         推出, 钳回走廊带不进北墙不穿栏板。 */
      if(Math.abs(player.position.y-w2.lv*FLOOR_H)<1.2&&
         lz>-2.2&&lz<2.2&&!flying&&!noclip){
        var _po=crowdPushOut(lx,lz,w2._x,w2.g.position.z,.5,w2._dirn,0);
        if(_po){
          lx=Math.max(bState.xMin+.26,Math.min(bState.xMax-.26,_po[0]));
          lz=Math.max(-bState.D/2+.26,Math.min(bState.D/2-.56,_po[1]));
          player.position.x=IN.x+lx; player.position.z=IN.z+lz;
        }
      }
    }
    navPilotUpdate(dt);
    bLight.intensity=42;
    bLight.position.set(player.position.x,player.position.y+3.1,player.position.z+1);
  }else if(indoor.mode==="room"){
    bLight.intensity=0;
    var rds=window.__roomDoors||(window.__roomDoor?[window.__roomDoor]:[]);
    for(var _di=0;_di<rds.length;_di++){
      var rd=rds[_di];
      if(!probe){
        var near2=Math.hypot(lx-rd.x,lz-rd.z)<3.4;
        rd.open+=((near2?1:0)-rd.open)*Math.min(1,dt*5);
        rd.g.rotation.y=-rd.open*1.85;
      }
      if(lz>indoor.d/2+.45&&Math.abs(lx-rd.x)<.95){
        /* 前门出回前门口, 后门出回后门口 (走廊坐标跟着门走) */
        if(indoor.ret&&indoor.ret.xs&&rd.which&&indoor.ret.xs[rd.which]!=null)
          indoor.ret.x=indoor.ret.xs[rd.which];
        backToCorridor(); return;
      }
    }
  }
}
/* 室外每栋楼的真实门洞 + 双开门动画 */
BUILDINGS.forEach(function(b){
  var dir=b.dir||[0,-1], out=[-dir[0],-dir[1]];
  var g=new THREE.Group(); g.position.set(b.x,0,b.z);
  g.rotation.y=Math.atan2(out[0],out[1]); scene.add(g);
  var _open=!!TEACH_LINKS[b.id];   /* 教学楼没有楼门: 开敞走廊一层直接进去 (同学试玩反馈) */
  /* 门后真门厅进深 (旧版门洞后一块深色平面+暖色平面, 门一开就假):
     地面/侧墙/天花/后墙教室门窗/灯带, 步行穿过才换室内场景 */
  (function(){
    var vw=_open?5.2:2.6, vh=_open?3.35:3.05, vd=2.6;
    box(vw,.08,vd+.6,mat(0xcac2b0,.9),0,.02,-vd/2+.2,g).castShadow=false;
    box(vw,.16,vd,mat(0xf0ece0,.95),0,vh+.08,-vd/2,g).castShadow=false;
    [-vw/2,vw/2].forEach(function(sx){
      box(.18,vh,vd,mat(0xefe9da,.96),sx,vh/2,-vd/2,g).castShadow=false;
      box(.2,1.15,vd,mat(0xb7c0b2,.55),sx,.58,-vd/2,g).castShadow=false;});
    box(vw,vh,.2,mat(0xf1ebdc,.96),0,vh/2,-vd,g).castShadow=false;
    box(vw,1.15,.22,mat(0xb7c0b2,.55),0,.58,-vd+.02,g).castShadow=false;
    if(_open){  /* 教学楼: 后墙是教室门+大窗, 窗里课桌一角 */
      [-1.7,1.7].forEach(function(dx){
        box(1.06,2.42,.1,mat(0x3d2c22,.55),dx,1.21,-vd+.14,g).castShadow=false;
        box(.6,.72,.06,__stdMat({color:0xaecad8,transparent:true,opacity:.3,
          roughness:.1,metalness:.2}),dx,1.82,-vd+.18,g).castShadow=false;});
      box(1.9,1.8,.12,mat(0x2e3a36,.5),0,1.95,-vd+.13,g).castShadow=false;
      box(1.72,1.62,.08,__stdMat({color:0x8fb0c0,roughness:.15,metalness:.2}),
        0,1.95,-vd+.16,g).castShadow=false;
      [-.55,.55].forEach(function(o){box(.7,.5,.3,mat(0xdec294,.55),o,.78,-vd+.34,g).castShadow=false});
    }else{      /* 其他楼: 后墙双开内门+值班窗 */
      [-.55,.55].forEach(function(dx){
        box(1.02,2.5,.1,mat(0x39505e,.4),dx,1.25,-vd+.14,g).castShadow=false;
        box(.7,1.1,.06,__stdMat({color:0xaecad8,transparent:true,opacity:.35,
          roughness:.1,metalness:.2}),dx,1.75,-vd+.18,g).castShadow=false;});
    }
    box(Math.min(3.6,vw-.8),.07,.16,__stdMat({color:0xffffff,
      emissive:0xffe2b0,emissiveIntensity:1.5}),0,vh-.18,-vd/2,g).castShadow=false;
  })();
  box(_open?5.9:3.1,.2,.5,mat(0x333f52,.55),0,_open?3.42:3.12,-.2,g);
  (_open?[-2.72,2.72]:[-1.42,1.42]).forEach(function(o){box(.3,3.5,.5,mat(0xe6dcc8,.8),o,1.75,-.2,g)});
  box(_open?5.74:3.14,.66,.12,mat(0x333f52,.6),0,_open?3.42:3.12,-.14,g);   /* 门头背板跨在两根门柱之间 */
  var pm=plateMesh(b.n,false); pm.scale.set(_open?1.9:1.35,1.1,1); pm.position.set(0,_open?3.42:3.12,-.07); g.add(pm);
  for(var st=0;st<3;st++)box(_open?6.2:3.8,.15,.66,mat(0x9a958c,.9),0,.07+st*.02,.5+st*.6,g);
  b.leaves=[];
  (_open?[]:[-1,1]).forEach(function(sd){
    var leaf=new THREE.Group(); leaf.position.set(sd*1.22,0,-.18); g.add(leaf);
    box(1.18,2.95,.09,__stdMat({color:0x2c3e58,roughness:.16,metalness:.32}),
      -sd*.59,1.48,0,leaf);
    box(.1,2.95,.14,mat(0x22262c,.5),-sd*1.13,1.48,0,leaf);
    box(.07,.85,.07,mat(0xc9ced4,.28),-sd*1.0,1.25,.14,leaf);
    box(1.1,.5,.06,mat(0x3d5a76,.3),-sd*.59,2.35,.06,leaf);
    b.leaves.push({g:leaf,sd:sd});
  });
});
/*__doorPureStart*/
/* 楼门门扇遇阻 (A246): 双开门往外开, 以前只认玩家距离——
   站在门前正中, 门扇直接扫过身上; 同学走到门前门不开、
   人站在门口玩家走远门照样关到同学身上。现在同伸缩门
   (A242) 一把尺: 门扇下一步要扫到的扇形里有人就停住,
   人让开续开/续关。lx/lz 是门组本地坐标 (z 向外),
   sd=±1 左右扇, cur/next 是门扇 rotation.y。 */
function doorSweepBlocked(lx,lz,sd,cur,next){
  if(Math.abs(next-cur)<1e-6)return false;
  var vx=lx-sd*1.22, vz=lz+.18, r=Math.hypot(vx,vz);
  if(r<.3||r>1.5)return false;
  function leafAng(phi){return Math.atan2(sd*Math.sin(phi),-sd*Math.cos(phi))}
  var a0=leafAng(cur), a1=leafAng(next), beta=Math.atan2(vz,vx);
  while(beta-a0>Math.PI)beta-=Math.PI*2;
  while(beta-a0<-Math.PI)beta+=Math.PI*2;
  var lo=Math.min(a0,a1)-.38, hi=Math.max(a0,a1)+.38;
  return beta>=lo&&beta<=hi;
}
function classDoorSweepBlocked(lx,lz,hingeX,wallZ,cur,next){
  /* 教室门往屋里开 (A266): 以前只认玩家离门 3.2 米就开,
     站在教室里门后弧线内, 门扇直接扫过身上; 关门同理。
     同楼门 (A246) 一把尺: 下一步扇形里有人就停住。
     只拦屋里那侧 (lz 在墙面以北): 走廊侧/门洞里的人是
     推门的人, 拦了门永远开不了、人还得穿过关着的门扇。
     cur/next 是 dr.open (0..1), 门扇角 = open*1.85,
     扇叶方向 (cos,-sin), 极角取 (x,z) 平面 atan2(z,x)。 */
  if(Math.abs(next-cur)<1e-6)return false;
  var vx=lx-hingeX, vz=lz-wallZ;
  if(vz>-.12)return false;                 /* 走廊/门洞侧不拦 */
  var r=Math.hypot(vx,vz);
  if(r<.3||r>1.55)return false;
  var a0=-cur*1.85, a1=-next*1.85, beta=Math.atan2(vz,vx);
  while(beta-a0>Math.PI)beta-=Math.PI*2;
  while(beta-a0<-Math.PI)beta+=Math.PI*2;
  var lo=Math.min(a0,a1)-.38, hi=Math.max(a0,a1)+.38;
  return beta>=lo&&beta<=hi;
}
/*__doorPureEnd*/
function updateOutdoorDoors(dt){
  var _people=(typeof __crowdPeople==="function")?__crowdPeople():[];
  BUILDINGS.forEach(function(b){
    var dist=Math.hypot(player.position.x-b.x,player.position.z-b.z);
    var near=!indoor&&dist<5.2&&player.position.y<2.2;
    /* 同学走到门前门也开 (A246): 只查玩家 80 米内的楼,
       远处门开不开没人看见, 不白算 */
    var _locals=null;
    if(b.leaves&&b.leaves.length&&dist<80){
      var dir=b.dir||[0,-1], ox=-dir[0], oz=-dir[1];
      _locals=[];
      if(!indoor&&player.position.y<2.2){
        var _dx=player.position.x-b.x,_dz=player.position.z-b.z;
        _locals.push([_dx*oz-_dz*ox,_dx*ox+_dz*oz]);
      }
      if(!indoor)for(var _pi=0;_pi<_people.length;_pi++){
        var _pg=_people[_pi];
        if(!_pg.visible||_pg.position.y>1.1)continue;
        var _px=_pg.position.x-b.x,_pz=_pg.position.z-b.z;
        if(_px*_px+_pz*_pz<27.04){   /* 5.2 米内 */
          near=true; _locals.push([_px*oz-_pz*ox,_px*ox+_pz*oz]);
        }
      }
    }
    (b.leaves||[]).forEach(function(L){
      var target=near?L.sd*1.75:0, cur=L.g.rotation.y;
      if(Math.abs(target-cur)<=.0005)return;   /* 关稳/开稳后不再每帧写旋转 (A155) */
      var next=cur+(target-cur)*Math.min(1,dt*4.5);
      if(_locals)for(var _li=0;_li<_locals.length;_li++)
        if(doorSweepBlocked(_locals[_li][0],_locals[_li][1],L.sd,cur,next))
          return;   /* 门扇前有人, 停住等人让开 (A246) */
      L.g.rotation.y=next;
    });
    if(b.ring){
      /* 入口金圈: 以前 16 个圆环全校都画、透明度每帧重写。远处
         (手机 85m/桌面 130m 外) 整环不画, 透明度只在近/远切换时写;
         人在室内时坐标离各楼都远, 自动全收 (A155) */
      b.ring.visible=dist<(IS_PHONE?85:130);
      if(b._ringNear!==near){b._ringNear=near;b.ring.material.opacity=near?.95:.4}
    }
  });
}


/* ============ 校门/设施/周边校准 (第二轮搜索 + 总平面) ============ */
(function(){
  /* 门前黄色斜网格线 */
  var grid=new THREE.Mesh(new THREE.PlaneGeometry(7.5,30),__stdMat({
    transparent:true,roughness:.9,map:canvasTex(360,600,function(c,W,H){
      c.clearRect(0,0,W,H); c.strokeStyle="rgba(217,169,30,.95)"; c.lineWidth=7;
      c.strokeRect(6,6,W-12,H-12);
      c.lineWidth=5;
      for(var i=-H;i<W+H;i+=52){
        c.beginPath();c.moveTo(i,0);c.lineTo(i+H*.6,H);c.stroke();
        c.beginPath();c.moveTo(i+H*.6,0);c.lineTo(i,H);c.stroke();
      }
    })}));
  grid.rotation.x=-Math.PI/2; grid.position.set(148.6,.084,-14); scene.add(grid);
  /* 白色 A 字路障 */
  function aBarrier(x,z,ry){
    var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry||0; scene.add(g);
    var wm=mat(0xf0f0ea,.5);
    [-.9,.9].forEach(function(o){
      [-1,1].forEach(function(sd){
        var leg=box(.09,1.25,.09,wm,o,.58,sd*.28,g); leg.rotation.x=sd*.42;
      });
      box(.09,.08,.8,wm,o,.42,0,g);
    });
    box(2.1,.3,.07,wm,0,1.08,0,g);
    box(2.1,.1,.08,mat(0xc0271c,.6),0,1.08,.02,g);
    colliders.push({x1:x-1.1,x2:x+1.1,z1:z-.4,z2:z+.4,h:1.08});   /* A字路障跳得过去 */
  }
  aBarrier(140.4,-8.5,.15); aBarrier(140.4,24.5,-.15);
  /* 红叶灌木带 + 灰石花坛 (校门内外) */
  function redShrubs(x,z,w,ry){
    var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry||0; scene.add(g);
    box(w,.5,1.7,mat(0x7d7a72,.9),0,.25,0,g);                    /* 灰石花坛 */
    box(w+.3,.14,2.0,mat(0x8d8880,.9),0,.55,0,g);
    for(var i=0;i<Math.round(w*1.6);i++){
      var m=new THREE.Mesh(new THREE.IcosahedronGeometry(.52+((i*37)%10)/26,1),
        __stdMat({color:[0x7a2430,0x8e2f2a,0x66202c,0x9a4632][i%4],
          roughness:1,flatShading:true}));
      m.position.set(-w/2+.6+i*(w-1.2)/Math.max(1,Math.round(w*1.6)-1),.92,((i*53)%10-5)*.09);
      m.scale.y=.72; m.castShadow=true; g.add(m);
    }
  }
  redShrubs(129,-26,11,Math.PI/2); redShrubs(129,42,11,Math.PI/2);
  redShrubs(122,-6,10,0); redShrubs(122,22,10,0);
  redShrubs(70,-2,9,0); redShrubs(70,18,9,0);
  /* 非机动车停车棚多处 (总平面多处车棚) */
  [[-8,-52,0],[124,96,1],[-70,126,0],[24,152,0],[-50,44,1]].forEach(function(q){
    var g=new THREE.Group(); g.position.set(q[0],0,q[1]); g.rotation.y=q[2]?Math.PI/2:0; scene.add(g);
    var roof=box(17,.22,5.0,__stdMat({color:0x22706a,roughness:.5,metalness:.25}),0,2.75,0,g);
    roof.rotation.x=.1;
    for(var i=-4;i<=4;i++)[-2.1,2.1].forEach(function(z){
      var c=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.7,6),mat(0x6a7076,.5));
      c.position.set(i*2.0,1.35,z); g.add(c);
    });
    for(var b=0;b<13;b++){
      var bx=-7.6+b*1.25,col=[0x22262c,0x2c4a72,0x7a2c20,0x3c5a3c,0xd8d2c4][b%5];
      [-.5,.5].forEach(function(off){
        var w=new THREE.Mesh(new THREE.TorusGeometry(.32,.03,5,13),mat(0x1c1f24,.7));
        w.position.set(bx,.33,off); w.rotation.y=Math.PI/2; g.add(w);
      });
      box(.06,.06,.98,col,bx,.74,0,g).castShadow=false;
      box(.3,.06,.2,mat(0x2c2c30,.8),bx,.92,-.32,g).castShadow=false;
    }
    flat(18.5,6.4,mat(0x9a968e,1),q[0],q[1],.062,q[2]?Math.PI/2:0);
  });
  /* 成人礼: 红地毯 + 红色成人门 (暂停菜单彩蛋开关, 日常不摆) */
  var adult=new THREE.Group(); adult.visible=false; scene.add(adult); window.__adult=adult;
  (function(){
    var carpet=new THREE.Mesh(new THREE.PlaneGeometry(4.5,72),mat(0xa81c12,1));
    carpet.rotation.x=-Math.PI/2; carpet.position.set(-83,.14,-80); adult.add(carpet);
    [-86.2,-79.8].forEach(function(x){
      var p=new THREE.Mesh(new THREE.CylinderGeometry(.55,.62,6.4,14),
        __stdMat({color:0xc0271c,roughness:.55}));
      p.position.set(x,3.2,-80); p.castShadow=true; adult.add(p);
    });
    var arch=new THREE.Mesh(new THREE.TorusGeometry(3.2,.58,12,28,Math.PI),
      __stdMat({color:0xc0271c,roughness:.55}));
    arch.position.set(-83,6.4,-80); adult.add(arch);
    var ban=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.15),__stdMat({
      side:THREE.DoubleSide,map:canvasTex(800,164,function(c,W,H){
        c.fillStyle="#a81c12";c.fillRect(0,0,W,H);
        c.strokeStyle="#f2c94c";c.lineWidth=6;c.strokeRect(10,10,W-20,H-20);
        c.fillStyle="#ffe2a0";c.font="900 82px 'Songti SC',serif";c.textAlign="center";c.textBaseline="middle";
        c.fillText("成 人 门",W/2,H/2+2);
      }),roughness:.8}));
    ban.position.set(-83,7.4,-80); adult.add(ban);
    [-2.75,2.75].forEach(function(_o){   /* 系带把横幅绑到充气拱上 */
      var _t=box(.5,.07,.07,mat(0x8e1a10,.8),-83+_o+(_o>0?.22:-.22),7.85,-80,adult); _t.rotation.z=_o>0?.5:-.5;
      var _t2=box(.5,.07,.07,mat(0x8e1a10,.8),-83+_o+(_o>0?.22:-.22),6.95,-80,adult); _t2.rotation.z=_o>0?-.4:.4;
    });
    for(var i=0;i<10;i++)[-87.5,-78.5].forEach(function(x){
      var pole=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,3.6,7),mat(0xc9ced4,.4));
      pole.position.set(x,1.8,-108+i*6); adult.add(pole);
      var f=box(1.15,.78,.04,mat(0xc0271c,.9),x+.6,3.15,-108+i*6,adult); f.rotation.y=.2;
    });
  })();
  /* 北杨庄 / 南苏庄低层村居远景 (西洧水河已有) */
  function village(cx,cz,n,seed){
    for(var i=0;i<n;i++){
      var x=cx+((i*67+seed)%150)-75, z=cz+((i*41+seed)%44)-22;
      var h=5+((i*29)%7), w=9+((i*17)%7);
      var b=box(w,h,8,mat([0xc9bda8,0xb9ac96,0xd4c8b4,0xa89a86][i%4],1),x,h/2,z);
      b.castShadow=false;
      var r=gableRoof(w,8,1.8,ROOF); r.position.set(x,h+.2,z); r.castShadow=false; scene.add(r);
      if(i%3===0)tree(x+w/2+3,z+4,1.2,true);
    }
  }
  village(10,-232,22,13);       /* 杨庄 (北) */
  village(30,238,20,47);        /* 苏庄 (南) */
  /* 后勤出入口 (总平面, 南侧小门) */
  (function(){
    var g=new THREE.Group(); g.position.set(-60,0,168); scene.add(g);
    [-4.4,4.4].forEach(function(x){
      box(1.1,3.4,1.1,mat(0x84878c,.7),x,1.7,0,g);
      box(1.4,.3,1.4,mat(0x5f6267,.7),x,3.55,0,g);
    });
    box(9.8,.5,.7,mat(0x7a7d83,.65),0,3.9,0,g);
    var pm=plateMesh("后勤出入口",false); pm.position.set(0,3.9,.37); g.add(pm);   /* 贴门梁面 */
    box(7.6,1.5,.12,__stdMat({color:0x9aa2ac,roughness:.35,metalness:.7,
      transparent:true,opacity:.55}),0,.85,0,g);
    box(3.4,3.0,3.0,mat(0xd8d2c2,.9),7.5,1.5,-1,g);
    var r=gableRoof(3.8,3.4,1.0,ROOF); r.position.set(7.5,3.1,-1); g.add(r);
  })();
})();


/* ============ 第三批照片校准 (2026-12-21 用户6张: 校门夜景/教室/门内广场/行政楼侧面/晚霞操场; 人物不还原) ============ */
(function(){
  var stoneM2=mat(0x8a8d92,.65), stoneD2=mat(0x64676d,.7);
  /* 宽石台阶/白矮墙/花坛/竖牌见校门段 (视频帧位置), 旧叠加层已删 */
  /* 伸缩门红色警示灯 (夜景亮红) + 交通锥 */
  window.__gateWarn=[];
  [2.6,13.4].forEach(function(z){
    box(.12,1.25,.12,mat(0x6a7076,.5),137.6,.62,z);
    var lamp=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),
      __stdMat({color:0x5a0f0a,emissive:0xff2418,emissiveIntensity:.25,roughness:.3}));
    lamp.position.set(137.6,1.42,z); scene.add(lamp); window.__gateWarn.push(lamp.material);
  });
  [[141.5,-1],[141.5,17],[139.5,4.2],[139.5,11.8]].forEach(function(q){
    var cone=new THREE.Mesh(new THREE.CylinderGeometry(.06,.24,.72,12),mat(0xc94a1e,.7));
    cone.position.set(q[0],.36,q[1]); cone.castShadow=true; scene.add(cone);
    var band=new THREE.Mesh(new THREE.CylinderGeometry(.155,.19,.16,12),mat(0xf0f0ea,.5));
    band.position.set(q[0],.4,q[1]); scene.add(band);
    box(.5,.05,.5,mat(0xa83c16,.8),q[0],.03,q[1]);
  });
  /* 门卫室夜里亮灯窗 */
  var gw=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.35),
    __stdMat({color:0x22344e,emissive:0xffd9a0,emissiveIntensity:0,roughness:.2}));
  gw.rotation.y=Math.PI/2; gw.scale.set(.22,1,1); gw.position.set(138.72,2.7,-14.25); scene.add(gw);
  window.__guardWin=gw.material;
  /* 校门内取东西的置物架 (门内白天照逐项对: 浅灰钢架敞开五层, 高约2.1m深0.48,
     一格约1.9m宽连成一排, 浅灰背板, 立柱顶小白牌, 架上大多空着零星盆/袋/鞋,
     大包红袋堆在架前地上。改前2.9m高1.3m深塞满行李, 同学说不像) */
  (function(){
    var steel=__stdMat({color:0xb4b8bc,roughness:.38,metalness:.65});
    var backM=mat(0xcac6bc,.75);
    var g=new THREE.Group(); g.position.set(122,0,24.5); scene.add(g);
    var NU=9, UW=1.9, H=2.1, DP=.48;
    for(var u=0;u<NU;u++){
      var ox=-((NU-1)*UW)/2+u*UW;
      box(UW-.04,H,.04,backM,ox,H/2,DP/2,g).castShadow=false;      /* 浅灰背板 */
      for(var s2=0;s2<5;s2++)box(UW-.06,.035,DP,steel,ox,.1+s2*.4,0,g);  /* 五层薄钢板 */
      box(UW,.06,DP+.06,steel,ox,H+.02,0,g);                        /* 顶板 */
    }
    for(var pi=0;pi<=NU;pi++){
      var px=-NU*UW/2+pi*UW;
      [-DP/2,DP/2].forEach(function(z){box(.055,H,.055,steel,px,H/2,z,g)});
      var lb=box(.2,.24,.02,mat(0xf4f2ea,.6),px,H-.12,-DP/2-.04,g); lb.rotation.x=.18;  /* 立柱顶小白牌 */
    }
    /* 架上零星: 白脸盆 / 帆布袋 / 鞋 / 小包 (照片里大多空着) */
    [[6.8,3],[ -2.2,4]].forEach(function(q){
      var bs=new THREE.Mesh(new THREE.CylinderGeometry(.21,.15,.12,14),mat(0xf0f0ea,.35));
      bs.position.set(q[0],.16+q[1]*.4,0); g.add(bs);
    });
    [[7.6,1,0xe8e2d2],[1.4,3,0x9aa8a0],[-5.6,2,0xd8d2c4],[3.3,0,0x4a5a72]].forEach(function(q){
      var tg=box(.34,.3,.16,mat(q[2],.95),q[0],.27+q[1]*.4,-.04,g); tg.rotation.y=.12;
      box(.2,.05,.04,mat(0x555a60,.8),q[0],.45+q[1]*.4,-.04,g).castShadow=false;
    });
    [[-1.2,2],[4.9,1],[-7.4,3]].forEach(function(q){               /* 一双鞋 */
      [-.09,.09].forEach(function(o){box(.1,.09,.27,mat(0x2c2c30,.8),q[0]+o,.17+q[1]*.4,-.02,g)});
    });
    [[2.2,0xc0271c],[3.1,0xb01c2c],[1.3,0x5a4a72],[-4.6,0x2c4a72]].forEach(function(q,i){  /* 架前地上红袋大包 */
      var b2=new THREE.Mesh(new THREE.SphereGeometry(.42,12,9),mat(q[1],.98));
      b2.position.set(q[0],.3,-.85-(i%2)*.25); b2.scale.set(1.1,.78,.85); b2.castShadow=true; g.add(b2);
      box(.3,.07,.1,mat(0x2c2c30,.8),q[0],.6,-.85-(i%2)*.25,g).castShadow=false;
    });
    colliders.push({x1:113.2,x2:130.8,z1:24.1,z2:24.9});
  })();
  /* 校园导视牌 (2026-12-21 试玩反馈: 大门口不好找/不知道咋去教室):
     深蓝立杆导视, 只在三个路口, 不加游戏化光圈; 任务栏另有方向箭头+蓝光柱 */
  [[124.5,15.2,Math.PI/2,["立德楼（高三）直行右转","操场 · 食堂  直行","宿舍区  左转"]],
   [70.5,13.5,Math.PI/2,["立德楼（高三） →","实验楼  →","操场 · 食堂  ↑"]],
   [70,-50,0,["← 立德楼（高三）","教学楼群 · 实验楼  ↑"]]].forEach(function(q){
    var g=new THREE.Group(); g.position.set(q[0],0,q[1]); g.rotation.y=q[2]; scene.add(g);
    box(.09,2.7,.09,mat(0x3a4048,.45),0,1.35,0,g);
    box(.5,.12,.5,mat(0x555a60,.7),0,.06,0,g);
    q[3].forEach(function(tx,i){
      var t=canvasTex(640,92,function(c,W,H){
        c.fillStyle="#22365a";c.fillRect(0,0,W,H);
        c.strokeStyle="rgba(232,192,122,.9)";c.lineWidth=4;c.strokeRect(6,6,W-12,H-12);
        c.fillStyle="#f2ead2";c.font="700 40px 'PingFang SC','Microsoft YaHei',sans-serif";
        c.textAlign="center";c.textBaseline="middle";c.fillText(tx,W/2,H/2+2);
      });
      [0,Math.PI].forEach(function(ry){
        var pl=new THREE.Mesh(new THREE.PlaneGeometry(2.05,.3),
          __stdMat({map:t,roughness:.4}));
        pl.position.set(0,2.52-i*.36,ry?-.035:.035); pl.rotation.y=ry; g.add(pl);
      });
      box(2.1,.34,.05,mat(0x2c3138,.5),0,2.52-i*.36,0,g);
    });
    colliders.push({x1:q[0]-.3,x2:q[0]+.3,z1:q[1]-.3,z2:q[1]+.3});
  });
  /* 门内大盆栽 (深棕大盆 + 圆灌木) */
  [[116,-1.5],[116,17.5],[126,14.5],[104,2],[104,14],[74,-1],[74,17]].forEach(function(q,i){
    var pot=new THREE.Mesh(new THREE.CylinderGeometry(.85,.62,.85,16),mat(0x4a3226,.8));
    pot.position.set(q[0],.42,q[1]); pot.castShadow=true; scene.add(pot);
    var rim=new THREE.Mesh(new THREE.CylinderGeometry(.92,.92,.14,16),mat(0x5a4030,.8));
    rim.position.set(q[0],.88,q[1]); scene.add(rim);
    for(var k=0;k<4;k++){
      var m=new THREE.Mesh(new THREE.IcosahedronGeometry(.72-k*.1,1),
        __stdMat({color:[0x33542e,0x40643a,0x2a4a28][(i+k)%3],roughness:1,flatShading:true}));
      m.position.set(q[0]+((k*53)%10-5)*.09,1.35+k*.34,q[1]+((k*37)%10-5)*.09);
      m.castShadow=true; scene.add(m);
    }
    colliders.push({x1:q[0]-.9,x2:q[0]+.9,z1:q[1]-.9,z2:q[1]+.9,h:.95});   /* 大盆栽跳得上去 */
  });
  /* 行政楼楼下: 宣传栏一排 + 红砖格栅带 (侧面照) */
  (function(){
    var lat=new THREE.Mesh(new THREE.PlaneGeometry(34,7.5),__stdMat({
      roughness:1,map:canvasTex(1024,256,function(c,W,H){
        c.fillStyle="#5a6a4a";c.fillRect(0,0,W,H);
        c.fillStyle="#8a5a48";
        for(var y=0;y<H;y+=34)for(var x=0;x<W;x+=34){
          c.fillRect(x+3,y+3,28,9); c.fillRect(x+3,y+3,9,28);
        }
      })}));
    lat.rotation.x=-Math.PI/2; lat.position.set(50,.07,-27.5); lat.receiveShadow=true; scene.add(lat);
  })();
  /* 成人礼彩蛋开关 (暂停菜单) */
  var bp=document.getElementById("btnPhoto");
  if(bp&&window.__adult){
    var b=document.createElement("button"); b.className="rowbtn"; b.id="btnAdult";
    b.innerHTML="<span>成人礼布置<br><small>操场红地毯 + 红色成人门（日常不摆，点了才布置）</small></span><span class=\"st\">关</span>";
    bp.parentNode.insertBefore(b,bp.nextSibling);
    b.onclick=function(){
      window.__adult.visible=!window.__adult.visible;
      b.querySelector(".st").textContent=window.__adult.visible?"开":"关";
      toast(window.__adult.visible?"操场布置好了":"成人礼收起来了",
        window.__adult.visible?"红地毯从跑道铺到草坪中央，成人门立起来了。去操场看看。":"操场恢复日常的样子。");
    };
  }
})();

