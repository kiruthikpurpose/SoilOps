import express from 'express';
import cors from 'cors';
import { authenticate } from './middleware/auth';
import { rateLimiter } from './middleware/rateLimiter';
import { SoilScheduler } from './cron/scheduler';


// Route Imports
import ingestRouter from './routes/ingest';
import farmsRouter from './routes/farms';
import zonesRouter from './routes/zones';
import twinRouter from './routes/twin';
import carbonRouter from './routes/carbon';
import voiceRouter from './routes/voice';
import adminRouter from './routes/admin';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(rateLimiter);

// Initialize background jobs
SoilScheduler.init();


// Public Telemetry Ingest
app.use('/api/ingest', ingestRouter);

// Monitored Routes
app.use(authenticate);
app.use('/api/farms', farmsRouter);
app.use('/api/zones', zonesRouter);
app.use('/api/twin', twinRouter);
app.use('/api/carbon', carbonRouter);
app.use('/api/assistant', voiceRouter);

// Admin Only Routes
app.use('/api/admin', adminRouter); // Permissions are checked inside authenticate for now


app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'SoilOps Modular API', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`SoilOps Modular API running on http://localhost:${PORT}`);
});
