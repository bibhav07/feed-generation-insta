import { PostRepository } from "../../infrastructure/db/PostRepository";
import { emitEvent } from "../../infrastructure/queue/kafka";
import { S3Service } from "../../infrastructure/storage/S3Service";


const postRepo = new PostRepository();
const s3Service = new S3Service();


export class PostService {
    //STEP-1 frontend gets presignedURL
    async getUploadUrl( userId: string, fileType: string ){
        return await s3Service.generatePresignedUrl(userId, fileType);
    };

    //STEP-2 - frontend : i have finished uploading, save the post
    async createPost ( userId: string, caption : string, s3Key: string ){
        //1 - save to db
        const newPost = await postRepo.create(userId, caption, s3Key);

    // 2. THIS IS THE FEED TRIGGER
    // We emit this event so the Feed Service knows a new post exists.
    await emitEvent('post-events', {
      event: 'POST_CREATED',
      payload: {
        postId: newPost.id,
        userId: userId, // The person who posted
        timestamp: newPost.created_at
      }
    });

    return newPost;
    }
}