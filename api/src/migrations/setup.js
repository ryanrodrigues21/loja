require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🔧 Starting MySQL database setup...\n');

    // Connect to MySQL server (without database)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      multipleStatements: true  // ✅ IMPORTANTE: permite múltiplos statements
    });

    console.log('✓ Connected to MySQL server');

    // Create database if not exists
    const dbName = process.env.DB_NAME;
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✓ Database '${dbName}' ready`);

    // Use the database
    await connection.query(`USE \`${dbName}\``);

    // Read and execute schema
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = await fs.readFile(schemaPath, 'utf8');

    // Remove comments and execute
    const cleanSchema = schema
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n');

    // Execute the entire schema at once
    await connection.query(cleanSchema);

    console.log('✓ Schema applied successfully');

    // Verify tables were created
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`✓ Created ${tables.length} tables:`, tables.map(t => Object.values(t)[0]).join(', '));

    // Create uploads directory
    const uploadsDir = path.join(__dirname, '../../uploads');
    try {
      await fs.mkdir(uploadsDir, { recursive: true });
      console.log('✓ Uploads directory created');
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
      console.log('✓ Uploads directory already exists');
    }

    console.log('\n✅ Database setup completed successfully!\n');
    console.log('You can now start the server with: npm run dev\n');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupDatabase();