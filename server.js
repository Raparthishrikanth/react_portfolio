import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DATA_PATH = path.join(__dirname, 'src', 'data', 'portfolio.json');

app.use(cors());
app.use(express.json({ limit: '10mb' })); // support larger rich-text JSON payloads

// Get portfolio data
app.get('/api/portfolio', (req, res) => {
  fs.readFile(DATA_PATH, 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read portfolio data' });
    }
    res.json(JSON.parse(data));
  });
});

// Update portfolio data
app.post('/api/portfolio', (req, res) => {
  const updatedData = req.body;
  if (!updatedData) {
    return res.status(400).json({ error: 'Invalid data' });
  }

  // Ensure data path directory exists
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFile(DATA_PATH, JSON.stringify(updatedData, null, 2), 'utf8', (err) => {
    if (err) {
      console.error('Error writing portfolio file:', err);
      return res.status(500).json({ error: 'Failed to write portfolio data' });
    }
    res.json({ message: 'Portfolio data updated successfully' });
  });
});

app.post('/api/upload-resume', (req, res) => {
  const { fileData, filename } = req.body;
  if (!fileData) {
    return res.status(400).json({ error: 'No file data provided' });
  }

  try {
    let ext = '.pdf';
    let baseName = 'resume';
    if (filename) {
      const parsedExt = path.extname(filename).toLowerCase();
      if (['.pdf', '.doc', '.docx'].includes(parsedExt)) {
        ext = parsedExt;
        baseName = path.basename(filename, parsedExt);
      }
    }

    // Sanitize baseName to only allow alphanumeric, hyphens, and underscores
    const cleanBaseName = baseName.replace(/[^a-zA-Z0-9-_]/g, '_');
    const saveName = `${cleanBaseName}${ext}`;
    const resumePath = path.join(__dirname, 'public', saveName);
    const distResumePath = path.join(__dirname, 'dist', saveName);
    
    const pubDir = path.dirname(resumePath);
    if (!fs.existsSync(pubDir)) {
      fs.mkdirSync(pubDir, { recursive: true });
    }

    const base64Data = fileData.split(';base64,').pop();
    const buffer = Buffer.from(base64Data, 'base64');

    fs.writeFile(resumePath, buffer, (err) => {
      if (err) {
        console.error('Error writing resume file:', err);
        return res.status(500).json({ error: 'Failed to save resume' });
      }
      
      // If production dist directory exists, write there as well
      const distDir = path.join(__dirname, 'dist');
      if (fs.existsSync(distDir)) {
        fs.writeFile(distResumePath, buffer, (distErr) => {
          if (distErr) {
            console.error('Error writing resume file to dist:', distErr);
          }
          res.json({ message: 'Resume uploaded successfully', url: `/${saveName}` });
        });
      } else {
        res.json({ message: 'Resume uploaded successfully', url: `/${saveName}` });
      }
    });
  } catch (err) {
    console.error('Error processing resume upload:', err);
    res.status(500).json({ error: 'Failed to process resume file' });
  }
});

app.listen(PORT, () => {
  console.log(`Local backend server running at http://localhost:${PORT}`);
});
