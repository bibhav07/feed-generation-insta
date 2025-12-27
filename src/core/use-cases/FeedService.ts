import { FeedCache } from '../../infrastructure/cache/FeedCache';
import { PostRepository } from '../../infrastructure/db/PostRepository';

const feedCache = new FeedCache();
const postRepo = new PostRepository();

export class FeedService {
  async getUserFeed(userId: string, page: number = 1) {
    const limit = 20;
    const start = (page - 1) * limit;

    // 1. Fast Path: Get IDs from Redis (O(1))
    const postIds = await feedCache.getFeed(userId, start, limit);

    if (postIds.length === 0) return [];

    // 2. Slow Path: Hydrate data from Postgres (Enrichment)
    // We fetch the actual content (video URL, caption) for these IDs
    const posts = await postRepo.findPostsByIds(postIds);

    return posts;
  }
}