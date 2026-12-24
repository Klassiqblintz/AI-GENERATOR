# AI Image Editor — Studio

A premium AI image-to-image editing studio that runs locally in a Next.js app and connects to your Kaggle GPU inference server via a secure tunnel.  

## 🚀 Quick Start (Windows 11 PowerShell)

1. **Open PowerShell as Administrator**  
   (Required to install Node.js packages and create directories)

2. **Clone the repository**  
   ```powershell
   git clone https://github.com/Klassiqblintz/ai-website-cloner-template.git
   cd ai-website-cloner-template
   ```

3. **Install dependencies**  
   ```powershell
   npm install
   ```

4. **Build the app**  
   ```powershell
   npm run build
   ```

5. **Start the development server**  
   ```powershell
   npm run dev
   ```

6. **Open your browser**  
   Navigate to `http://localhost:3000` — the app will be running locally.

## 🛠️ Configuration

### .env.local
Copy `.env.example` to `.env.local` and fill in your values:

```ini
# Public HTTPS tunnel URL of your Kaggle inference server (ngrok/cloudflared)
QWEN_BASE_URL=https://your-kaggle-tunnel.example

# Private API key your Kaggle server requires (server-side only)
QWEN_API_KEY=MY_PRIVATE_API_KEY
```

> **Note**: Never commit `.env.local` to Git. It is ignored by `.gitignore`.

### Connection Setup

1. **Start your Kaggle kernel** and get the tunnel URL (ngrok/cloudflared).
2. **Enter the tunnel URL** in the "Server Base URL" field in the Connection panel.
3. **Test the connection** using the "Test Connection" button.
4. **Save** the base URL (the app will persist it to `.env.local`).
5. **Connect** to your server and start editing images!

## 📦 Features

- **Secure**: API key never leaves your local machine (server-side only).
- **Responsive**: Works on desktop and mobile.
- **Real-time**: Monitor generation time with the built-in timer.
- **Error handling**: Clear error messages for connection, auth, and generation failures.
- **File management**: Drag & drop images, preview, and remove files.

## 📚 Documentation

- **API**: See `/api/config` and `/api/connection` routes for details.
- **Environment**: All configuration via `.env.local` — no server-side secrets.
- **Usage**: Upload an image, describe the edit, and watch the AI transform it.

## 🐛 Known Issues

- Free Kaggle GPU instances may time out during long image generation (up to 5 minutes).
- Ensure your tunnel URL is publicly accessible and HTTPS.

## 🤝 Support

For issues, open a GitHub issue in the repository.
