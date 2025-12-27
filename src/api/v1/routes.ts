import { Router } from 'express';
import { AuthService } from '../../core/use-cases/AuthService';
import { SocialService } from '../../core/use-cases/SocialService';
import { FeedService } from '../../core/use-cases/FeedService';
import { authenticateToken, type AuthRequest } from '../middleware/auth';

//for SSE connection
import { EventEmitter } from 'events';
const eventBus = new EventEmitter();



// Hook: Whenever Redis updates-new post in user's feed, emit to this bus
// (we willcall this inside FeedWorker)
export const notifyUser = (userId: string, data: any) => {
  eventBus.emit(`notify:${userId}`, data);
};



const router = Router();

//authService using for user signup and login
const authService = new AuthService();

//socialService using for user follow and unfollow
const socialService = new SocialService();

//get feed by user
const feedService = new FeedService();

// --- AUTH ROUTES ---
router.post('/auth/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = await authService.signUp(username, email, password);
    res.json(user);
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(email, password);
    
    const result = await authService.login(email, password);
    res.json(result);
  } catch (e: any) { res.status(401).json({ error: e.message }); }
});

// --- SOCIAL ROUTES (Protected) ---
router.post('/users/:id/follow', authenticateToken, async (req: AuthRequest, res) => {
  try {
    // req.user.userId comes from the JWT middleware
    await socialService.follow(req.user!.userId, req.params.id!);
    res.json({ message: 'Followed successfully' });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});

router.delete('/users/:id/follow', authenticateToken, async (req: AuthRequest, res) => {
  try {
    await socialService.unfollow(req.user!.userId, req.params.id!);
    res.json({ message: 'Unfollowed successfully' });
  } catch (e: any) { res.status(400).json({ error: e.message }); }
});


// GET /api/v1/feed?page=1
router.get('/feed', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const feed = await feedService.getUserFeed(req.user!.userId, page);
    res.json(feed);
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});


router.get('/feed/live', authenticateToken, (req: AuthRequest, res) => {
  const userId = req.user!.userId;

  // Set Headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // Listen for events for THIS user
  const listener = (data: any) => {
    // Send data to frontend
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  eventBus.on(`notify:${userId}`, listener);

  //Cleanup on close
  req.on('close', () => {
    eventBus.off(`notify:${userId}`, listener);
  });
});



export default router;