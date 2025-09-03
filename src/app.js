import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import fs from 'fs';

import swaggerUi from 'swagger-ui-express';
/* swagger JSON loaded via fs below */


import usersRouter from './routes/users.router.js';
import petsRouter from './routes/pets.router.js';
import adoptionsRouter from './routes/adoption.router.js';
import sessionsRouter from './routes/sessions.router.js';
import mocksRouter from './routes/mocks.router.js';
import dotenv from 'dotenv';

// Load OpenAPI JSON (compatible across Node versions)
const swaggerDoc = JSON.parse(fs.readFileSync(new URL('./docs/openapi.json', import.meta.url), 'utf-8'));

dotenv.config();
const app = express();
const PORT = process.env.PORT||8080;
if (process.env.NODE_ENV !== 'test') {
  mongoose.connect(process.env.MONGO_URI);
}

app.use(express.json());
app.use(cookieParser());

app.use('/api/users',usersRouter);
app.use('/api/pets',petsRouter);
app.use('/api/adoptions',adoptionsRouter);
app.use('/api/sessions',sessionsRouter);
app.use('/api/mocks', mocksRouter);
// Simple healthcheck
app.get('/health', (req,res)=>res.status(200).send('ok'));

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, ()=>console.log(`Listening on ${PORT}`));
}

export default app;
