import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'insta-consumer',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
});

const consumer = kafka.consumer({ groupId: 'feed-service-group' });

export const startConsumer = async () => {
  await consumer.connect();
  await consumer.subscribe({ topic: 'social-events', fromBeginning: true });

  console.log("👂 Kafka Consumer Listening...");

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const value = message.value?.toString();
      if (!value) return;

      const data = JSON.parse(value);
      console.log(`🔥 EVENT RECEIVED: ${data.event}`);

      if (data.event === 'USER_FOLLOWED') {
        // TODO: In Phase 5/6, this is where we will:
        // 1. Fetch the target user's latest posts from Postgres
        // 2. Inject them into the follower's Redis Feed
        console.log(`   Logic: Injecting posts of ${data.followingId} into feed of ${data.followerId}`);
      }
    },
  });
};