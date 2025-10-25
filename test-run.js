// Simple test to check user registration logic locally
const fs = require('fs');
const path = require('path');

console.log('Testing user registration logic...');

// File-based user storage path
const USERS_FILE = path.join(__dirname, 'users.json');

// Initialize users array like in app.js
let users = [];
try {
  if (fs.existsSync(USERS_FILE)) {
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    users = JSON.parse(data);
    // Convert date strings back to Date objects
    users = users.map(user => ({
      ...user,
      created: new Date(user.created)
    }));
  } else {
    // Create default admin user if no file exists
    users = [
      { username: 'admin', password: 'password', role: 'admin', created: new Date() }
    ];
    console.log('Created default admin user');
  }
} catch (error) {
  console.error('Error loading users file:', error);
  users = [
    { username: 'admin', password: 'password', role: 'admin', created: new Date() }
  ];
}

// Function to save users to file
function saveUsersToFile() {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
    console.log('Users saved to file successfully');
  } catch (error) {
    console.error('Error saving users to file:', error);
  }
}

// Simulate user registration
function simulateRegistration(username, password, confirmPassword) {
  console.log(`\n--- Simulating registration for user: ${username} ---`);

  // Validation
  if (!username || !password || !confirmPassword) {
    console.log('FAILED: Missing fields');
    return false;
  }

  if (password !== confirmPassword) {
    console.log('FAILED: Password mismatch');
    return false;
  }

  if (username.length < 3 || password.length < 6) {
    console.log('FAILED: Invalid length');
    return false;
  }

  // Check if user already exists
  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    console.log('FAILED: User already exists');
    return false;
  }

  // Create new user
  const newUser = {
    username,
    password, // In production, hash the password
    role: 'user',
    created: new Date()
  };

  users.push(newUser);
  saveUsersToFile();

  console.log(`SUCCESS: New user registered: ${username}`);
  console.log(`Total users now: ${users.length}`);

  return true;
}

// Run tests
console.log('Initial users:', users.length);
console.log('Users:', users.map(u => ({ username: u.username, role: u.role })));

// Test 1: Valid registration
simulateRegistration('testuser1', 'password123', 'password123');

// Test 2: Duplicate username
simulateRegistration('testuser1', 'password123', 'password123');

// Test 3: Another valid registration
simulateRegistration('testuser2', 'password456', 'password456');

// Test 4: Invalid - missing fields
simulateRegistration('', 'password', 'password');

// Test 5: Invalid - password mismatch
simulateRegistration('testuser3', 'password', 'different');

// Test 6: Invalid - too short
simulateRegistration('ab', '12345', '12345');

console.log('\nFinal users:', users.length);
console.log('Users:', users.map(u => ({ username: u.username, role: u.role, created: u.created.toISOString() })));