# 使用 Node 官方镜像
FROM node:22-alpine

# 工作目录
WORKDIR /app

# 仅复制运行所需文件
COPY package.json ./
COPY server.js ./
COPY public ./public

# 非 root 用户运行（安全加固）
RUN addgroup -S trendsight && adduser -S trendsight -G trendsight \
    && chown -R trendsight:trendsight /app
USER trendsight

# 端口
ENV PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD wget -qO- http://127.0.0.1:${PORT}/api/health || exit 1

# 零依赖，直接启动
CMD ["node", "server.js"]