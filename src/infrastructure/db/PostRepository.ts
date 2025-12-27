import { query } from './postgres';

export class PostRepository {
  async create(userId: string, caption: string, s3Key: string) {
    const sql = `
      INSERT INTO posts (user_id, caption, s3_key) 
      VALUES ($1, $2, $3) 
      RETURNING *
    `;
    const result = await query(sql, [userId, caption, s3Key]);
    return result.rows[0];
  }


async findPostsByIds(postIds: string[]) {
  if (postIds.length === 0) return [];
  
  //get posts by postIds
  const sql = `
    SELECT p.*, u.username, u.email 
    FROM posts p
    JOIN users u ON p.user_id = u.id
    WHERE p.id = ANY($1::uuid[])
    ORDER BY p.created_at DESC
  `;
  
  const result = await query(sql, [postIds]);
  return result.rows;
}
}