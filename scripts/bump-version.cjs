/**
 * Script tự động tăng version mỗi lần deploy
 * Chạy: node scripts/bump-version.cjs [major|minor|patch]
 * Mặc định: patch (1.0.2 -> 1.0.3)
 */

const fs = require('fs');
const path = require('path');

const versionFilePath = path.join(__dirname, '..', 'src', 'config', 'appVersion.ts');

// Đọc file
let content = fs.readFileSync(versionFilePath, 'utf8');

// Tìm version hiện tại
const versionMatch = content.match(/version:\s*['"](\d+)\.(\d+)\.(\d+)['"]/);
if (!versionMatch) {
  console.error('❌ Could not find version in appVersion.ts');
  process.exit(1);
}

let [, major, minor, patch] = versionMatch.map((v, i) => i === 0 ? v : parseInt(v));

// Lấy loại bump từ argument
const bumpType = process.argv[2] || 'patch';

switch (bumpType) {
  case 'major':
    major++;
    minor = 0;
    patch = 0;
    break;
  case 'minor':
    minor++;
    patch = 0;
    break;
  case 'patch':
  default:
    patch++;
    break;
}

const newVersion = `${major}.${minor}.${patch}`;
const timestamp = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

// Cập nhật file
const newContent = `// Lấy hostname từ URL hiện tại để hiển thị server đang chạy
const getServerInfo = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const port = window.location.port;
    return \`\${hostname}\${port ? ':' + port : ''}\`;
  }
  return 'Unknown';
}

export const APP_VERSION = {
  version: '${newVersion}',
  buildDate: '${timestamp}',
  copyright: '© IT HR B Team',
  fullText: 'Version ${newVersion} | © IT HR B Team',
  getServerInfo
}
`;

fs.writeFileSync(versionFilePath, newContent, 'utf8');

// Tạo version.json trong thư mục public để copy vào dist khi build
const publicVersionPath = path.join(__dirname, '..', 'public', 'version.json');
const versionJson = {
  version: newVersion,
  buildDate: timestamp,
  buildTime: new Date().toISOString(),
  copyright: '© IT HR B Team'
};
fs.writeFileSync(publicVersionPath, JSON.stringify(versionJson, null, 2), 'utf8');

console.log(`✅ Version bumped: ${versionMatch[0].match(/\d+\.\d+\.\d+/)[0]} → ${newVersion}`);
console.log(`📅 Build date: ${timestamp}`);
console.log(`📁 version.json created in public/`);

