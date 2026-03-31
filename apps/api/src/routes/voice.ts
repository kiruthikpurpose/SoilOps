import { Router } from 'express';
import { AIService } from '../services/ai';

const router = Router();

router.post('/query', async (req, res) => {
  const { query } = req.body;
  
  try {
    const result = await AIService.processVoiceIntent(query);
    res.json({ answer: result.advice, intent: result.intent });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process AI intent' });
  }
});

export default router;
