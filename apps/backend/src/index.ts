import express from 'express';
import { storyRouter } from './routes/story.js';

const app = express();
app.use(express.json());

app.use('/stories', storyRouter);

app.listen(3000, () => console.log('Server is running on port 3000'));