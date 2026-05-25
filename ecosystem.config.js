module.exports = {
  apps: [
    {
      name:                 'friends-resort-api',
      script:               'server/index.js',
      instances:            'max',
      exec_mode:            'cluster',
      watch:                false,
      max_memory_restart:   '400M',
      restart_delay:        1000,
      env: {
        NODE_ENV: 'production',
        PORT:     5000,
      },
    },
  ],
}
