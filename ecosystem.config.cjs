module.exports = {
    apps: [
        {
            name: 'hr-frontend',
            script: 'server.cjs',
            instances: 4, // 4 instances cho 40+ người dùng
            exec_mode: 'cluster', // Bật cluster mode cho multi-core
            env: {
                NODE_ENV: 'production',
                PORT: 8386,
                HOST: '0.0.0.0',
                BACKEND_URL: 'https://192.168.60.13:7777'
            },



            env_development: {
                NODE_ENV: 'development',
                PORT: 8386,
                HOST: '0.0.0.0',
                BACKEND_URL: 'http://192.168.61.94:3333'
            },
            // Auto restart
            watch: false,
            max_memory_restart: '500M',
            // Logs
            log_file: './logs/combined.log',
            out_file: './logs/out.log',
            error_file: './logs/error.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss',
            // Graceful restart
            kill_timeout: 5000,
            wait_ready: false, // Tắt wait ready để xem log đầy đủ
            listen_timeout: 10000,
        }
    ]
};
