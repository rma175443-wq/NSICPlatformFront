import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 80, // 与 IIS 前端站点端口保持一致
    host: '0.0.0.0', // 允许通过IP访问
    open: true, // 自动打开浏览器
    proxy: {
      '/api': {
        target: 'http://localhost:5249',
        //target: 'http://172.18.10.93:5250',
        //target: 'http://gzt.kkbmtj.com:39620', // 使用域名访问后端API
        changeOrigin: true,
        secure: false, // 忽略SSL证书验证
        rewrite: (path) => path, // 保持路径不变
        ws: true, // 支持websocket
        configure: (proxy, options) => {
          // 监听代理错误
          proxy.on('error', (err, req, res) => {
            if (!res.headersSent) {
              res.writeHead(500, {
                'Content-Type': 'application/json'
              });
            }
            res.end(JSON.stringify({
              code: 500,
              message: '代理请求失败',
              error: err.message
            }));
          });
          
          // 监听代理请求
          proxy.on('proxyReq', (proxyReq, req) => {
            // 添加请求头
            proxyReq.setHeader('X-Forwarded-For', req.socket.remoteAddress || '');
          });
          
          // 监听代理响应
          proxy.on('proxyRes', (proxyRes, req, res) => {
            // 处理返回数据
          });
        },
        // 添加超时设置
        timeout: 30000
      }
    }
  },
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true
      }
    }
  }
})
