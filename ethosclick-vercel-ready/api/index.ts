import { VercelRequest, VercelResponse } from '@vercel/node';
import { storage } from '../server/storage';
import { insertTwitterAccountSchema, insertGameSaveSchema } from '../shared/schema';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { method, url } = req;
  
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  try {
    // Twitter Account Routes
    if (url === '/api/twitter-account' && method === 'POST') {
      const data = insertTwitterAccountSchema.parse(req.body);
      
      const existingAccount = await storage.getTwitterAccount(data.twitterHandle);
      if (existingAccount) {
        return res.json(existingAccount);
      }
      
      const account = await storage.createTwitterAccount(data);
      return res.json(account);
    }
    
    if (url?.startsWith('/api/twitter-account/') && method === 'GET') {
      const handle = url.split('/')[3];
      const account = await storage.getTwitterAccount(handle);
      
      if (!account) {
        return res.status(404).json({ message: "Twitter account not found" });
      }
      
      return res.json(account);
    }
    
    // Game Save Routes
    if (url === '/api/game-save' && method === 'POST') {
      const data = insertGameSaveSchema.parse(req.body);
      
      const existingSave = await storage.loadGame(data.twitterAccountId!);
      
      if (existingSave) {
        const updatedSave = await storage.updateGameSave(data.twitterAccountId!, data.gameData!);
        return res.json(updatedSave);
      } else {
        const gameSave = await storage.saveGame(data);
        return res.json(gameSave);
      }
    }
    
    if (url?.startsWith('/api/game-save/') && method === 'GET') {
      const twitterAccountId = url.split('/')[3];
      const gameSave = await storage.loadGame(twitterAccountId);
      
      if (!gameSave) {
        return res.status(404).json({ message: "Game save not found" });
      }
      
      return res.json(gameSave);
    }
    
    // Serve static files from dist/public
    if (!url?.startsWith('/api/')) {
      // For non-API routes, serve the React app
      const fs = await import('fs');
      const path = await import('path');
      
      let filePath = url === '/' ? '/index.html' : url;
      const fullPath = path.join(process.cwd(), 'dist/public', filePath!);
      
      if (fs.existsSync(fullPath)) {
        const content = fs.readFileSync(fullPath);
        const ext = path.extname(fullPath);
        
        let contentType = 'text/html';
        if (ext === '.js') contentType = 'application/javascript';
        if (ext === '.css') contentType = 'text/css';
        if (ext === '.png') contentType = 'image/png';
        if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg';
        
        res.setHeader('Content-Type', contentType);
        return res.send(content);
      } else {
        // Fallback to index.html for client-side routing
        const indexPath = path.join(process.cwd(), 'dist/public/index.html');
        if (fs.existsSync(indexPath)) {
          const content = fs.readFileSync(indexPath);
          res.setHeader('Content-Type', 'text/html');
          return res.send(content);
        }
      }
    }
    
    res.status(404).json({ message: 'Not found' });
    
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}