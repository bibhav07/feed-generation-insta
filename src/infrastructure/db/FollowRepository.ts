import { query } from './postgres';

export class FollowRepository {
  async createFollow(followerId: string, followingId: string) {
    const sql = `INSERT INTO follows (follower_id, following_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`;
    await query(sql, [followerId, followingId]);
  }

  async removeFollow(followerId: string, followingId: string) {
    const sql = `DELETE FROM follows WHERE follower_id = $1 AND following_id = $2`;
    await query(sql, [followerId, followingId]);
  }

  //get followes of the user
async getFollowers(userId: string): Promise<string[]> {
  const sql = `SELECT follower_id FROM follows WHERE following_id = $1`;
  const result = await query(sql, [userId]);
  return result.rows.map(row => row.follower_id);
}





}