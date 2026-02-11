/**
 * Script tự động tăng version mỗi lần deploy
 * Chạy: node scripts/bump-version.cjs [major|minor|patch] [hr|cd]
 * Mặc định: patch, hr
 * 
 * Version được lưu riêng cho từng app:
 * - HR: public/version.json
 * - CD: public/version-cd.json
 * 
 * Khi deploy, script sẽ copy đúng file version vào dist/version.json
 * App sẽ fetch từ /version.json để hiển thị version đúng
 */

const fs = require('fs');
const path = require('path');

// Lấy loại bump và app từ arguments
const bumpType = process.argv[2] || 'patch';
const appType = (process.argv[3] || 'hr').toLowerCase();

// Cấu hình cho từng ứng dụng
const appConfigs = {
  hr: {
    versionJsonFile: path.join(__dirname, '..', 'public', 'version.json'),
    copyright: '© IT HR B Team',
  },
  cd: {
    versionJsonFile: path.join(__dirname, '..', 'public', 'version-cd.json'),
    copyright: '© IT HR B Team',
  }
};

const config = appConfigs[appType];
if (!config) {
  console.error(`❌ Unknown app type: ${appType}. Use 'hr' or 'cd'`);
  process.exit(1);
}

console.log(`📦 Bumping version for: ${appType.toUpperCase()}`);

// Đọc version hiện tại từ JSON file
let currentVersionData;
try {
  currentVersionData = JSON.parse(fs.readFileSync(config.versionJsonFile, 'utf8'));
} catch (e) {
  // File không tồn tại, bắt đầu từ 1.0.0
  currentVersionData = { version: '1.0.0' };
}

const versionParts = currentVersionData.version.split('.').map(Number);
let [major, minor, patch] = versionParts;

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

// Cập nhật JSON file
const versionJson = {
  version: newVersion,
  buildDate: timestamp,
  buildTime: new Date().toISOString(),
  copyright: config.copyright
};
fs.writeFileSync(config.versionJsonFile, JSON.stringify(versionJson, null, 2), 'utf8');

console.log(`✅ Version bumped: ${currentVersionData.version} → ${newVersion}`);
console.log(`📅 Build date: ${timestamp}`);
console.log(`📁 ${path.basename(config.versionJsonFile)} updated`);
