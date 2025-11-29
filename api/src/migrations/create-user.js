require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../config/database');

async function createUser() {
  try {
    const username = 'jean';
    const password = '267589';
    const name = 'Jean';
    const email = 'jean@email.com';

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db.query(
      'INSERT INTO users (username, password, name, email, role) VALUES (?, ?, ?, ?, ?)',
      [username, hashedPassword, name, email, 'admin']
    );

    console.log('✅ User created successfully!');
    console.log('Username:', username);
    console.log('Password:', password);
    console.log('Role: admin');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating user:', error.message);
    process.exit(1);
  }
}

createUser();