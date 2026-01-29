const express = require('express');
const { S3Client, ListBucketsCommand } = require('@aws-sdk/client-s3');

const router = express.Router();

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-west-2',
});

router.get('/', async (req, res) => {
  try {
    const command = new ListBucketsCommand({});
    const response = await s3Client.send(command);
    const buckets = response.Buckets.map((bucket) => ({
      name: bucket.Name,
      creationDate: bucket.CreationDate,
    }));
    res.status(200).json({ buckets });
  } catch (error) {
    console.error('Error listing buckets:', error.message);
    res.status(500).json({ error: 'Failed to list buckets' });
  }
});

module.exports = router;
