const fs = require('fs')
const path = require('path')

const env = process.argv[2] || 'prod'

const targets = {
  prod: 'http://192.168.60.13:3333',
  dev: 'http://192.168.61.94:3333'
}

const configPath = path.join(__dirname, 'vite.config.ts')
let config = fs.readFileSync(configPath, 'utf8')

config = config.replace(
  /target: 'http(s)?:\/\/[^']*(:3333|:7777)'/,
  `target: '${targets[env]}'`
)

fs.writeFileSync(configPath, config)
console.log(`✅ Switched to ${env.toUpperCase()} environment: ${targets[env]}`)
