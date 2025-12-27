import { Kafka } from 'kafkajs';
import { FollowRepository } from '../db/FollowRepository';
import { FeedCache } from '../cache/FeedCache';
import { notifyUser } from '../../api/v1/routes';

const kafka = new Kafka({ clientId: 'feed-worker', brokers: [process.env.KAFKA_BROKER!] });
const consumer = kafka.consumer({ groupId: 'feed-group-v1' });


const followRepo = new FollowRepository();
const feedCache = new FeedCache();

export const startFeedWorker = async () => {
    await consumer.connect();

    //listening to post-events
    await consumer.subscribe({ topic: 'post-events', fromBeginning: false });

    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                const value = message.value?.toString();
                if (!value) return;

                const data = JSON.parse(value);

                // We only care about POST_CREATED
                if (data.event === 'POST_CREATED') {
                    const { userId, postId } = data.payload;
                    console.log(`📨 Processing Feed for Post ${postId} by User ${userId}`);

                    // 1. Get all followers of this user who made a post
                    const followerIds = await followRepo.getFollowers(userId);

                    if (followerIds.length === 0) return;

                    console.log(` Fan-out to ${followerIds.length} followers...`);

                    // 2. Push to Redis for each follower (Fan-out)
                    // OPTIMIZATION: In prod, use Promise.all or Redis Pipeline for speed
                    const promises = followerIds.map(followerId =>
                        feedCache.pushToFeed(followerId, postId)

                    );

                    await Promise.all(promises);

                    //for SSE connection
                    // const promiseSSE = followerIds.map(followerId => {
                    //     notifyUser(followerId, postId);
                    // })
                    // await Promise.all(promises);

                    console.log(`Fan-out Complete`);
                }
            } catch (error) {
                console.error("Error processing Kafka message:", error);
            }
        }
    })
}