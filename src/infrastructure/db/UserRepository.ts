import { query } from './postgres';
import bcrypt from 'bcryptjs';

export class UserRepository {
  async createUser(username: string, email: string, password: string) {
    const hash = await bcrypt.hash(password, 10);
    const sql = `INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email`;
    const result = await query(sql, [username, email, hash]);
    return result.rows[0];
  }

  async findByEmail(email: string) {
    const sql = `SELECT * FROM users WHERE email = $1`;
    const result = await query(sql, [email]);
    return result.rows[0];
  }
}