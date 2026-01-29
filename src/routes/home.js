const express = require('express');
const router = express.Router();

const getHtml = (location) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>S3 Bucket Viewer</title>
  <style>
    * {
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 900px;
      margin: 0 auto;
      padding: 40px 20px;
      background: #f5f5f5;
      color: #333;
    }
    h1 {
      margin-bottom: 24px;
    }
    button {
      background: #0066cc;
      color: white;
      border: none;
      padding: 12px 24px;
      font-size: 16px;
      border-radius: 6px;
      cursor: pointer;
      transition: background 0.2s;
    }
    button:hover {
      background: #0052a3;
    }
    button:disabled {
      background: #999;
      cursor: not-allowed;
    }
    #error {
      color: #cc0000;
      margin-top: 16px;
      display: none;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 24px;
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    th, td {
      padding: 14px 16px;
      text-align: left;
      border-bottom: 1px solid #eee;
    }
    th {
      background: #f9f9f9;
      font-weight: 600;
    }
    tr:last-child td {
      border-bottom: none;
    }
    tr:hover td {
      background: #fafafa;
    }
    .empty {
      text-align: center;
      color: #666;
      padding: 40px;
    }
    .loading {
      margin-top: 24px;
      color: #666;
    }
    .location {
      color: #666;
      font-size: 14px;
      margin-bottom: 24px;
    }
  </style>
</head>
<body>
  <h1>S3 Bucket Viewer</h1>
  <div class="location">Serving from ${location}</div>
  <button id="listBtn" onclick="listBuckets()">List Buckets</button>
  <div id="loading" class="loading" style="display: none;">Loading...</div>
  <div id="error"></div>
  <div id="results"></div>

  <script>
    async function listBuckets() {
      const btn = document.getElementById('listBtn');
      const loading = document.getElementById('loading');
      const error = document.getElementById('error');
      const results = document.getElementById('results');

      btn.disabled = true;
      loading.style.display = 'block';
      error.style.display = 'none';
      results.innerHTML = '';

      try {
        const response = await fetch('/list-buckets');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch buckets');
        }

        if (data.buckets.length === 0) {
          results.innerHTML = '<div class="empty">No buckets found</div>';
        } else {
          let tableHtml = '<table><thead><tr><th>Bucket Name</th><th>Creation Date</th></tr></thead><tbody>';
          data.buckets.forEach(bucket => {
            const date = new Date(bucket.creationDate).toLocaleString();
            tableHtml += '<tr><td>' + escapeHtml(bucket.name) + '</td><td>' + date + '</td></tr>';
          });
          tableHtml += '</tbody></table>';
          results.innerHTML = tableHtml;
        }
      } catch (err) {
        error.textContent = err.message;
        error.style.display = 'block';
      } finally {
        btn.disabled = false;
        loading.style.display = 'none';
      }
    }

    function escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }
  </script>
</body>
</html>
`;

router.get('/', (req, res) => {
  const rawLocation = process.env.CPLN_LOCATION || 'unknown';
  const location = rawLocation.split('/').pop();
  res.send(getHtml(location));
});

module.exports = router;
