import express from 'express';
import cors from 'cors';
import countryRouter from './routes/country';
import farmersRouter from './routes/farmers';
import farmsRouter from './routes/farms';
import verifiedRouter from './routes/verified';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'afi-api', version: '2.0.0' });
});

app.use('/api', countryRouter);
app.use('/api/farmers', farmersRouter);
app.use('/api/farms', farmsRouter);
app.use('/api/verified', verifiedRouter);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`AFI Global API running on :${port}`);
});
