import { Router } from 'express';
import { PostService } from '../../../core/use-cases/PostService';
import { authenticateToken, type AuthRequest } from '../../middleware/auth';

const router = Router();
const postService = new PostService();

// 1. Request Upload URL
// POST /api/v1/posts/upload-url
router.post('/upload-url', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { fileType } = req.body; // e.g., "video/mp4"
    const data = await postService.getUploadUrl(req.user!.userId, fileType);
    res.json(data);
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

// 2. Finalize Post
// POST /api/v1/posts
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { caption, s3Key } = req.body;
    const post = await postService.createPost(req.user!.userId, caption, s3Key);
    res.json(post);
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

export default router;