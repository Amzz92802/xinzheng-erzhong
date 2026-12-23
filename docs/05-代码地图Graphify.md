# 代码地图 Graphify

2026-12-23 二选一选 Graphify，不选 Understand Anything。
本地 AST 解析，独立 CLI，不耗 token。查 def/callers/affected/god-nodes。
工具装开发侧 ~/workspace/tools/graphify/，不进发布目录。
用法：./refresh.sh 重建；graphify def <函数> --graph xinzheng-src/graphify-out/graph.json
验证：508节点971边，def准确，callers以rg兜底。
