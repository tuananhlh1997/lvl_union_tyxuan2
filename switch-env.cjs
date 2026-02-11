const fs = require('fs')
const path = require('path')

const env = process.argv[2] || 'prod'

const targets = {
  prod: 'https://192.168.60.13:7777',
  dev: 'https://192.168.60.13:7777'
}

const configPath = path.join(__dirname, 'vite.config.ts')
let config = fs.readFileSync(configPath, 'utf8')

config = config.replace(
  /target: 'https?:\/\/192\.168\.[^']+'/g,
  `target: '${targets[env]}'`
)

fs.writeFileSync(configPath, config)
console.log(`✅ Switched to ${env.toUpperCase()} environment: ${targets[env]}`)
