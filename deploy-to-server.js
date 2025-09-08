const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Backend Deployment Script for Production Server');
console.log('================================================\n');

// Check if required files exist
const requiredFiles = [
  'server.js',
  'routes/bussinessRoutes.js',
  'models/Bussiness.js',
  'scripts/migrateBusinessData.js',
  'package.json'
];

console.log('📋 Checking required files...');
let allFilesExist = true;

requiredFiles.forEach(file => {
  if (fs.existsSync(path.join(__dirname, file))) {
    console.log(`✅ ${file} - Found`);
  } else {
    console.log(`❌ ${file} - Missing`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.log('\n❌ Some required files are missing. Please ensure all files are present.');
  process.exit(1);
}

console.log('\n📦 Files ready for deployment:');
console.log('- Updated business routes with image normalization');
console.log('- Migration script for database cleanup');
console.log('- Enhanced error handling and logging');

console.log('\n🔧 Next Steps:');
console.log('1. Upload all backend files to your server');
console.log('2. Run: npm install');
console.log('3. Run: npm run migrate (to fix existing data)');
console.log('4. Restart your server: npm start');
console.log('\n📝 Environment Variables Required:');
console.log('- MONGO_URI: Your MongoDB connection string');
console.log('- PORT: Server port (default: 5000)');

console.log('\n🎯 Expected Results After Deployment:');
console.log('- Images will display correctly in admin panel');
console.log('- Consistent image data structure');
console.log('- Better error handling for image loading');
