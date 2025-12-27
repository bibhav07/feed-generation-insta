import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from 'uuid';

const s3Client = new S3Client({
    region : process.env.AWS_REGION!,
    credentials : {
        accessKeyId : process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey : process.env.AWS_SECRET_ACCESS_KEY!
    }
});

export class S3Service {
    async generatePresignedUrl(userId:string, fileType: string){
        // Unique file name: uploads/123/random-uuid.mp4
    const key = `uploads/${userId}/${uuidv4()}.${fileType.split('/')[1]}`;
    
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME!,
      Key: key,
      ContentType: fileType,
    });

    // URL valid for only 60 seconds, passwing our s3Client connection and command in getSignedUrl
    const url = await getSignedUrl(s3Client, command, { expiresIn: 60 });
    return { uploadUrl: url, key: key };
}
}