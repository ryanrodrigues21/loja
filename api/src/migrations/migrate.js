require('dotenv').config();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = require('../config/database');

const SQLITE_DB_PATH = path.join(__dirname, '../../../database.sqlite');

function connectToSQLite() {
  return new Promise((resolve, reject) => {
    const sqliteDb = new sqlite3.Database(SQLITE_DB_PATH, sqlite3.OPEN_READONLY, (err) => {
      if (err) {
        reject(err);
      } else {
        console.log('Connected to SQLite database');
        resolve(sqliteDb);
      }
    });
  });
}

function getAllFromSQLite(sqliteDb, sql) {
  return new Promise((resolve, reject) => {
    sqliteDb.all(sql, [], (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

async function migrateUsers(sqliteDb) {
  console.log('\nMigrating users...');

  try {
    const users = await getAllFromSQLite(sqliteDb, 'SELECT * FROM users');
    console.log(`Found ${users.length} users to migrate`);

    const userMapping = {};

    for (const user of users) {
      // Check if user already exists
      const [existingUsers] = await db.query(
        'SELECT id FROM users WHERE username = ?',
        [user.username]
      );

      if (existingUsers.length > 0) {
        console.log(`User ${user.username} already exists, skipping...`);
        userMapping[user.id] = existingUsers[0].id;
        continue;
      }

      // Insert user
      const [result] = await db.query(
        'INSERT INTO users (username, password, name, email, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [
          user.username,
          user.password,
          user.name,
          user.email,
          user.role || 'user',
          user.created_at || new Date()
        ]
      );

      userMapping[user.id] = result.insertId;
      console.log(`Migrated user: ${user.username} (SQLite ID: ${user.id} -> MySQL ID: ${result.insertId})`);
    }

    console.log(`Successfully migrated ${Object.keys(userMapping).length} users`);
    return userMapping;
  } catch (error) {
    console.error('Error migrating users:', error);
    throw error;
  }
}

async function migrateServices(sqliteDb, userMapping) {
  console.log('\nMigrating services...');

  try {
    const services = await getAllFromSQLite(sqliteDb, 'SELECT * FROM services');
    console.log(`Found ${services.length} services to migrate`);

    let migrated = 0;
    let skipped = 0;

    for (const service of services) {
      const mysqlUserId = userMapping[service.user_id];

      if (!mysqlUserId) {
        console.log(`Skipping service ${service.id} - user not found`);
        skipped++;
        continue;
      }

      try {
        await db.query(
          'INSERT INTO services (description, vehicle, price, status, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          [
            service.description,
            service.vehicle,
            service.price,
            service.status,
            mysqlUserId,
            service.created_at || new Date()
          ]
        );

        migrated++;
        if (migrated % 50 === 0) {
          console.log(`Migrated ${migrated} services...`);
        }
      } catch (error) {
        console.error(`Error migrating service ${service.id}:`, error.message);
        skipped++;
      }
    }

    console.log(`Successfully migrated ${migrated} services (${skipped} skipped)`);
  } catch (error) {
    console.error('Error migrating services:', error);
    throw error;
  }
}

async function migrateExpenses(sqliteDb, userMapping) {
  console.log('\nMigrating expenses...');

  try {
    const expenses = await getAllFromSQLite(sqliteDb, 'SELECT * FROM expenses');
    console.log(`Found ${expenses.length} expenses to migrate`);

    let migrated = 0;
    let skipped = 0;

    for (const expense of expenses) {
      const mysqlUserId = userMapping[expense.user_id];

      if (!mysqlUserId) {
        console.log(`Skipping expense ${expense.id} - user not found`);
        skipped++;
        continue;
      }

      try {
        await db.query(
          'INSERT INTO expenses (description, amount, date, status, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          [
            expense.description,
            expense.amount,
            expense.date,
            expense.status || 'active',
            mysqlUserId,
            expense.created_at || new Date()
          ]
        );

        migrated++;
      } catch (error) {
        console.error(`Error migrating expense ${expense.id}:`, error.message);
        skipped++;
      }
    }

    console.log(`Successfully migrated ${migrated} expenses (${skipped} skipped)`);
  } catch (error) {
    console.error('Error migrating expenses:', error);
    throw error;
  }
}

async function migrateAppointments(sqliteDb, userMapping) {
  console.log('\nMigrating appointments...');

  try {
    const appointments = await getAllFromSQLite(sqliteDb, 'SELECT * FROM appointments');
    console.log(`Found ${appointments.length} appointments to migrate`);

    let migrated = 0;
    let skipped = 0;

    for (const appointment of appointments) {
      const mysqlUserId = userMapping[appointment.user_id];

      if (!mysqlUserId) {
        skipped++;
        continue;
      }

      try {
        await db.query(
          'INSERT INTO appointments (date, time, client, service, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          [
            appointment.date,
            appointment.time,
            appointment.client,
            appointment.service,
            mysqlUserId,
            appointment.created_at || new Date()
          ]
        );

        migrated++;
      } catch (error) {
        console.error(`Error migrating appointment ${appointment.id}:`, error.message);
        skipped++;
      }
    }

    console.log(`Successfully migrated ${migrated} appointments (${skipped} skipped)`);
  } catch (error) {
    console.error('Error migrating appointments:', error);
    throw error;
  }
}

async function migrateWithdrawals(sqliteDb, userMapping) {
  console.log('\nMigrating withdrawals...');

  try {
    const withdrawals = await getAllFromSQLite(sqliteDb, 'SELECT * FROM withdrawals');
    console.log(`Found ${withdrawals.length} withdrawals to migrate`);

    let migrated = 0;
    let skipped = 0;

    for (const withdrawal of withdrawals) {
      const mysqlUserId = userMapping[withdrawal.user_id];

      if (!mysqlUserId) {
        skipped++;
        continue;
      }

      try {
        await db.query(
          'INSERT INTO withdrawals (amount, part_type, description, user_id, created_at) VALUES (?, ?, ?, ?, ?)',
          [
            withdrawal.amount,
            withdrawal.part_type,
            withdrawal.description,
            mysqlUserId,
            withdrawal.created_at || new Date()
          ]
        );

        migrated++;
      } catch (error) {
        console.error(`Error migrating withdrawal ${withdrawal.id}:`, error.message);
        skipped++;
      }
    }

    console.log(`Successfully migrated ${migrated} withdrawals (${skipped} skipped)`);
  } catch (error) {
    console.error('Error migrating withdrawals:', error);
    throw error;
  }
}

async function runMigration() {
  console.log('===========================================');
  console.log('  Data Migration: SQLite -> MySQL');
  console.log('===========================================');

  let sqliteDb;

  try {
    sqliteDb = await connectToSQLite();

    const userMapping = await migrateUsers(sqliteDb);
    await migrateServices(sqliteDb, userMapping);
    await migrateExpenses(sqliteDb, userMapping);
    await migrateAppointments(sqliteDb, userMapping);
    await migrateWithdrawals(sqliteDb, userMapping);

    console.log('\n===========================================');
    console.log('  Migration completed successfully!');
    console.log('===========================================\n');

  } catch (error) {
    console.error('\nMigration failed:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    if (sqliteDb) {
      sqliteDb.close((err) => {
        if (err) {
          console.error('Error closing SQLite database:', err);
        } else {
          console.log('SQLite database connection closed');
        }
      });
    }
    process.exit(0);
  }
}

if (require.main === module) {
  runMigration();
}

module.exports = { runMigration };