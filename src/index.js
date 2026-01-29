const express = require('express');
const homeRouter = require('./routes/home');
const healthRouter = require('./routes/health');
const bucketsRouter = require('./routes/buckets');

const app = express();
const PORT = process.env.PORT || 8080;

app.use('/', homeRouter);
app.use('/health', healthRouter);
app.use('/list-buckets', bucketsRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
