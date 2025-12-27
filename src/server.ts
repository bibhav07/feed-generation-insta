import express from 'express';
import dotenv from 'dotenv';
import router from "./api/v1/routes";
import postRoutes from './api/v1/posts/routes';

import { connectKafka } from './infrastructure/queue/kafka';
import { startConsumer } from './infrastructure/queue/consumer';
import { startFeedWorker } from './infrastructure/queue/FeedWorker';
import { connectRedis } from './infrastructure/cache/redis';

dotenv.config();

const app = express();
app.use(express.json() );

app.use('/api/v1', router);
app.use('/api/v1/posts', postRoutes);

const startServer = async () => {
    try {
         //connect infra - kafka
        await connectKafka();
        await startConsumer();
        await connectRedis();
        await startFeedWorker();
        
        const PORT = process.env.PORT
        app.listen(PORT,   () => {
            console.log(`🚀 Instagram Engine running on http://localhost:${PORT}`);
        })


    } catch (error) {
        console.error('Failed to start the server...');
        process.exit(1);
    }
}

startServer();