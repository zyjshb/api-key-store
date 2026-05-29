module.exports = {
  apps: [{
    name: 'apikey',
    script: 'server/index.js',
    env: {
      NODE_ENV: 'production',
      PORT: 3001,
      JWT_SECRET: 'apikey-shop-secret-2024'
    },
    // 日志配置
    log_date_format: 'YYYY-MM-DD HH:mm:ss',
    error_file: './logs/error.log',
    out_file: './logs/out.log',
    merge_logs: true,
    // 自动重启（内存超过 300M 或异常退出）
    max_memory_restart: '300M',
    autorestart: true,
    // 监听文件变化自动重载（仅更新代码后生效）
    watch: false,
    // 优雅退出
    kill_timeout: 5000
  }]
}
