import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as mysql from 'mysql2/promise';
import * as dotenv from 'dotenv';

dotenv.config();

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  pool!: mysql.Pool;

  async onModuleInit() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || 'mysql-3b854787-ncf-7115.d.aivencloud.com',
      port: +(process.env.DB_PORT || 20615),
      user: process.env.DB_USER || 'avnadmin',
      password: process.env.DB_PASSWORD || 'UseYourAivenDBPassword',
      database: process.env.DB_NAME || 'defaultdb',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    const conn = await this.pool.getConnection();
    await conn.ping();

    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        refresh_token TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    try {
      await conn.query('ALTER TABLE users ADD COLUMN refresh_token TEXT NULL');
    } catch {
      await conn
        .query('ALTER TABLE users MODIFY COLUMN refresh_token TEXT NULL')
        .catch(() => {});
    }

    conn.release();
    console.log('MySQL pool created and schema verified');
  }

  async onModuleDestroy() {
    await this.pool.end();
  }

  getPool() {
    return this.pool;
  }
}