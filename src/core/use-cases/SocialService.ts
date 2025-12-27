import { FollowRepository } from '../../infrastructure/db/FollowRepository';
import { emitEvent } from '../../infrastructure/queue/kafka';

const followRepo = new FollowRepository();

export class SocialService {
  async follow(followerId: string, followingId: string) {
    if (followerId === followingId) throw new Error("Cannot follow self");
    
    // 1. Write to DB
    await followRepo.createFollow(followerId, followingId);

    // 2. Emit Event (This answers "What happens next?")
    // The Feed Service will listen to this to update caches.
    await emitEvent('social-events', {
      event: 'USER_FOLLOWED',
      followerId,
      followingId,
      timestamp: new Date()
    });
    
    return { status: 'followed' };
  }

  async unfollow(followerId: string, followingId: string) {
    // 1. Write to DB
    await followRepo.removeFollow(followerId, followingId);

    // 2. Emit Event
    await emitEvent('social-events', {
      event: 'USER_UNFOLLOWED',
      followerId,
      followingId,
      timestamp: new Date()
    });

    return { status: 'unfollowed' };
  }
}