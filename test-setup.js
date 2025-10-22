// Simple test to verify the application setup
const fs = require('fs');
const path = require('path');

console.log('🔍 Testing TodoMaster Application Setup...\n');

// Check if all required files exist
const requiredFiles = [
    'package.json',
    '.env',
    'server.js',
    'config/database.js',
    'models/User.js',
    'models/Todo.js',
    'controllers/authController.js',
    'controllers/todoController.js',
    'middleware/auth.js',
    'middleware/validation.js',
    'routes/authRoutes.js',
    'routes/todoRoutes.js',
    'utils/generateToken.js',
    'public/index.html',
    'public/styles.css',
    'public/script.js'
];

let allFilesExist = true;

requiredFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        console.log(`✅ ${file} - Found`);
    } else {
        console.log(`❌ ${file} - Missing`);
        allFilesExist = false;
    }
});

console.log('\n📊 Setup Summary:');
if (allFilesExist) {
    console.log('✅ All required files are present');
    console.log('✅ Project structure is complete');
    console.log('✅ Ready to install dependencies and run');
} else {
    console.log('❌ Some files are missing');
    console.log('❌ Please check the missing files above');
}

console.log('\n🚀 Next Steps:');
console.log('1. Run: npm install');
console.log('2. Make sure MongoDB is running');
console.log('3. Run: npm start (or npm run dev for development)');
console.log('4. Open: http://localhost:5000');

console.log('\n📝 Features Available:');
console.log('• User Registration & Login with JWT');
console.log('• Create, Read, Update, Delete Todos');
console.log('• Mark todos as read/unread');
console.log('• Priority levels (High, Medium, Low)');
console.log('• Categories (Personal, Work, Shopping, Health, Other)');
console.log('• Due date tracking');
console.log('• Search and filter functionality');
console.log('• Statistics dashboard');
console.log('• Responsive design for all devices');
console.log('• Modern UI with beautiful gradients and animations');
