# Building this web artifact

This directory is a web artifact — a lite static page: one self-contained
`index.html` plus any binary assets under `./assets/`, with no server, database,
or migrations (see `space.json` for its runtime and slug).

Build, audit, and ship it only through the web-artifact tools your builder
instructions describe. Do not hand-edit the built bundle under
`~/workspace/ts-spaces/<slug>/.space-build/`, and do not `bun run build`:
neither publishes the artifact.

If you are not the builder subagent (for example, the main assistant landed
here), do not build from this directory. List the existing artifacts and
request a change by describing the edit — that spawns a builder to do the
work.

---

# 游戏知识库与硬规则（与 GitHub 仓库 AGENTS.md 同步）

改游戏前先读 `docs/`：01 校园事实与布局、02 建筑还原方法、03 玩法与人物、04 证据与素材规则、05 升级路线图。
网页版是测试版、以后升级引擎版：资产与数据保持可迁移（参数表/房间表/作息事件数据/GLB/存档码），
受网页天花板限制的问题标「B 类·升级可解」不在网页版硬磕（分类与四阶段见 docs/05）。
硬规则：还原第一、不确定留白不编造并标注证据档位（官方数值/照片口述确证/反推/留白）；
只认新郑二中新校区标志，老校区与别校画面不采信；已否决清单（校园超市、图书馆、
新建教学楼、统一校服、食堂红餐盘/粉色座位牌、「树德楼」、饭卡/刷卡支付
（没有饭卡，食堂扫脸支付，2026-12-24 用户纠正））不许加回，崇德楼不挂名；
真名真人脸不入游戏；不复制参考作代码/校园/人物/素材；步行推门爬楼不传送（自由模式除外）；
四种视角全部保留，改第三人称不影响其他人称，右键是望远镜观察看风景、无瞄准点；
米制尺度、主角 1.74m 标尺、参数化生成；交付前逐区自查穿模/悬空/挡路/假室内/楼梯/连廊，
附同机位截图，未验证的明说；试玩意见逐条改不漏条；仓库与文档只放游戏资料，
不写个人信息与任何密钥凭据。完整版见仓库根目录 AGENTS.md（Copilot 硬规则）。

## 工作方法四条（2026-12-23 用户定）

1. **先设计、拆分、测试，再动手**：改动先想清设计（改什么、影响哪几处、
   不改什么），拆成可独立验证的小步，每步想好怎么验（同机位截图/实机走查/
   逻辑单测），再写代码；不边写边猜，验不过不交付。
2. **开工前先访谈找漏洞**：动手前把需求问透、把漏洞想透——边界情况、
   与既有规则的冲突、素材缺口、性能与手机端代价；能从知识库/代码查清的
   先查清，真缺用户拍板的列出来问，不带着窟窿开工。
3. **简洁复用**：优先复用已有原语/参数表/函数，一处实现多处调用；
   不为单次需求堆新框架，不复制粘贴出第二套；代码和文档都保持能一眼看懂，
   删掉没用的比加上新的更优先。
4. **UI 自查去 AI 味**：界面交付前逐项自查——不堆通用模板式卡片/渐变/光晕，
   文案说人话说具体事（不写空泛口号与自我表扬），布局按真实使用场景
   （手机横屏、拇指热区、不挡摇杆与画面），像人做的游戏，不像生成样板。

## 未来候选与排队项（2026-12-23 用户定，未触发不执行）

- **代码地图 Graphify（2026-12-23 已装，开发侧）**：二选一评估选
  Graphify（本地 AST、独立 CLI、不耗 LLM token；Understand Anything
  是宿主插件+LLM 管线，这边跑不了）。装在 `~/workspace/tools/graphify/`，
  不进发布目录、不推仓库。改动定位先 `./refresh.sh` 重建图，再用
  `def/callers/affected/god-nodes` 查影响面；跨文件全局调用边不全，
  callers 自带 rg 交叉核对，以兜底结果为准。说明见该目录 README。
- **拆多文件（2026-12-23 已拆，同日继续拆细）**：index.html 只留结构，样式
  `assets/style.css`，脚本 `assets/js/01a~06b-*.js` 共 18 个按序加载的经典脚本
  （全局共享、顺序勿改），结构说明见 docs/03。加载页按文件真实推进度。
  GitHub Pages 链接不变，每次更新同步推整个文件夹（含 assets/js）；
  本地双击打开受浏览器限制，以线上链接为准。加载/玩法退化就回滚到
  拆分前单文件版（仓库历史）。
- **二进制 base64 文本化（2026-12-23 用户选拆分推送）**：单文件 5.1M
  超 GitHub 推送上限。rig-xbot 兜底（2.8M）已去掉，绑骨失败回程序化
  人物；其余二进制全部 base64 嵌进 JS 文本——照片纹理 `__TEX_B64`
  在 01a、campus/seat GLB 在 06a、rig-student 在 06b 末尾，运行时
  `__b64buf` 解码（纹理 data URI、GLB 走 GLTFLoader.parse）。assets/
  下不再放 .jpg/.glb 二进制，最大单文件 three.min.js 865K。改纹理/
  模型后重新生成对应 base64 块，原始二进制备份在开发侧。
- **模型压缩（2026-12-24 id12/A243）**：GLB 已 gltfpack Meshopt 压缩
  （campus 建筑关量化 `-cc -tw -kn -km -noq` 且先转标准实例语义、
  seat/rig `-cc -kn -km`），照片纹理 WebP q85；解码器
  `assets/js/meshopt_decoder.js`（meshoptimizer 1.3 MIT，经典脚本）
  必须先于 01a 加载、06a 三处 loader 已 `setMeshoptDecoder`。
  重新生成模型时沿用配方，原始备份与配方在开发侧
  `materials/model-backup-20261224-pre-id12/README.md`；
  KTX2/Draco 已 A/B 否决（转码/解码器体积远大于收益，见 docs/06 A243）。
