#!/bin/sh

# 启动DXF解析微服务
cd /app/services/dxf-parser
python3 app.py &

# 等待DXF服务启动
sleep 5

# 启动主API服务
cd /app/apps/api
node dist/main.js
