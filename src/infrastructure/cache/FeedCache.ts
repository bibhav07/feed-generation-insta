import { redis } from './redis';

export class FeedCache {
  // Push post_id to the FRONT of the user's feed list
  async pushToFeed(userId: string, postId: string) {
    const key = `feed:${userId}`;
    
    // 1. LPUSH: Add to top
    await redis.lPush(key, postId);
    
    // 2. LTRIM: Keep only last 500 items (Save RAM)
    await redis.lTrim(key, 0, 499);
  }

  // Get top 20 posts for the user
  async getFeed(userId: string, start: number = 0, limit: number = 20): Promise<string[]> {
    const key = `feed:${userId}`;
    // LRANGE returns the list of post IDs
    return await redis.lRange(key, start, start + limit - 1);
  }
}