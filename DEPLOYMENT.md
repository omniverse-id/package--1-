# Deployment Guide

This guide covers deploying the AI Chat Application to popular platforms.

## Prerequisites

Before deploying, ensure your application is ready:

1. **Test locally**: Run `npm run dev` and verify all features work
2. **Build production**: Run `npm run build` to ensure the build succeeds
3. **Environment variables**: Prepare your production environment variables
4. **API Keys**: Ensure you have production API keys for your AI providers

## Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

### Steps

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Set Environment Variables**
   - Go to your Vercel dashboard
   - Navigate to your project settings
   - Add environment variables:
     - `NEXT_PUBLIC_APP_URL` (your domain)
     - Any API keys needed (optional, users will configure their own)

5. **Redeploy**
   ```bash
   vercel --prod
   ```

### Vercel Configuration

Create `vercel.json` in your project root:

```json
{
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "installCommand": "npm install",
  "devCommand": "npm run dev",
  "functions": {
    "src/app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        }
      ]
    }
  ]
}
```

## Netlify

### Steps

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```

3. **Build the project**
   ```bash
   npm run build
   ```

4. **Deploy**
   ```bash
   netlify deploy --prod --dir=.next
   ```

### Netlify Configuration

Create `netlify.toml` in your project root:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "18"

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"

[[headers]]
  for = "/_next/static/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

## Railway

### Steps

1. **Install Railway CLI**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login to Railway**
   ```bash
   railway login
   ```

3. **Initialize project**
   ```bash
   railway init
   ```

4. **Deploy**
   ```bash
   railway up
   ```

## Heroku

### Steps

1. **Create Heroku app**
   ```bash
   heroku create your-app-name
   ```

2. **Set buildpack**
   ```bash
   heroku buildpacks:set heroku/nodejs
   ```

3. **Deploy**
   ```bash
   git push heroku main
   ```

### Heroku Configuration

Create `Procfile`:

```
web: npm start
```

Update `package.json`:

```json
{
  "scripts": {
    "start": "next start",
    "build": "next build"
  },
  "engines": {
    "node": "18.x"
  }
}
```

## DigitalOcean App Platform

### Steps

1. **Create app.yaml**
   ```yaml
   name: ai-chat-app
   services:
   - name: web
     source_dir: /
     github:
       repo: your-username/your-repo
       branch: main
     run_command: npm start
     environment_slug: node-js
     instance_count: 1
     instance_size_slug: basic-xxs
     env:
       - key: NODE_ENV
         value: production
   ```

2. **Deploy via DigitalOcean dashboard or CLI**
   ```bash
   doctl apps create --spec app.yaml
   ```

## AWS (Advanced)

### Using AWS Amplify

1. **Connect GitHub repository**
2. **Build settings**:
   - Build command: `npm run build`
   - Output directory: `.next`
3. **Environment variables**: Add any needed variables

### Using AWS EC2

1. **Launch EC2 instance** (Ubuntu 20.04+)
2. **Install Node.js and dependencies**
3. **Clone repository**
4. **Build and run**:
   ```bash
   npm install
   npm run build
   npm start
   ```

5. **Use PM2 for process management**:
   ```bash
   npm install -g pm2
   pm2 start npm --name "ai-chat-app" -- start
   ```

## Environment Variables Reference

Create environment files for different environments:

### `.env.production`
```env
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com
# Add any global environment variables
```

### `.env.local` (for local development)
```env
# Add your development API keys here
# These are stored locally and never sent to the server
```

## Post-Deployment Checklist

After deploying, verify:

- [ ] Application loads correctly
- [ ] Chat functionality works
- [ ] Model selection works
- [ ] API key configuration works
- [ ] All providers are accessible
- [ ] Mobile responsiveness
- [ ] Performance is acceptable
- [ ] Error handling works
- [ ] Local storage persistence

## Performance Optimization

### Caching
- Enable CDN for static assets
- Configure proper cache headers
- Use Next.js built-in optimizations

### Monitoring
- Set up error tracking (Sentry, LogRocket)
- Monitor performance (Vercel Analytics, Google Analytics)
- Track API usage and costs

### Security
- Use HTTPS (automatic on Vercel/Netlify)
- Implement proper CORS headers
- Keep dependencies updated
- Use environment variables for secrets

## Troubleshooting

### Build Failures
- Check Node.js version compatibility
- Verify all dependencies are properly installed
- Check for TypeScript errors

### Runtime Errors
- Check server logs
- Verify environment variables
- Test API connectivity
- Check browser console for client-side errors

### Performance Issues
- Optimize images
- Enable compression
- Use proper caching strategies
- Monitor bundle size

## Support

If you encounter deployment issues:

1. Check the platform's documentation
2. Review build logs for errors
3. Test locally with `npm run build`
4. Check environment variables
5. Verify API provider configurations

For additional help, please refer to the main README.md or create an issue in the repository.