# Deployment Guide

## Prerequisites

- Node.js 18+ installed
- MongoDB instance (local or cloud)
- Domain name (optional)

## Environment Setup

### Production Environment Variables

Create `.env.production`:

```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/taskmania?retryWrites=true&w=majority

# Authentication
NEXTAUTH_SECRET=generate-a-secure-random-string-min-32-characters
NEXTAUTH_URL=https://yourdomain.com

# Node Environment
NODE_ENV=production

# Socket.IO (if using)
NEXT_PUBLIC_SOCKET_URL=https://yourdomain.com
```

## Deployment Options

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel --prod
   ```

4. **Configure Environment Variables:**
   - Go to Vercel Dashboard
   - Add all environment variables
   - Redeploy

### Option 2: Docker

1. **Create Dockerfile:**
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY . .
   RUN npm run build
   EXPOSE 3000
   CMD ["npm", "start"]
   ```

2. **Build and Run:**
   ```bash
   docker build -t taskmania .
   docker run -p 3000:3000 taskmania
   ```

### Option 3: Traditional Server

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Start with PM2:**
   ```bash
   npm install -g pm2
   pm2 start npm --name "taskmania" -- start
   pm2 save
   pm2 startup
   ```

## Database Setup

### MongoDB Atlas (Cloud)

1. Create account at mongodb.com
2. Create cluster
3. Create database user
4. Whitelist IP addresses
5. Get connection string
6. Update MONGODB_URI

### Local MongoDB

1. Install MongoDB
2. Start MongoDB service
3. Create database
4. Update MONGODB_URI

## Post-Deployment

### 1. Create Admin User

```bash
# Connect to MongoDB
mongosh "your-connection-string"

# Create admin user
db.users.insertOne({
  email: "admin@yourdomain.com",
  password: "$2a$12$hashed-password",
  name: "Admin User",
  role: "admin",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### 2. Verify Deployment

- [ ] Application loads correctly
- [ ] Can register new user
- [ ] Can login
- [ ] Can create project
- [ ] Can create task
- [ ] Drag and drop works
- [ ] Theme toggle works
- [ ] Mobile responsive

### 3. Configure Domain

- Point domain to deployment
- Configure SSL certificate
- Update NEXTAUTH_URL

### 4. Monitoring

- Set up error tracking (Sentry)
- Configure analytics
- Monitor performance
- Set up uptime monitoring

## Troubleshooting

### Build Errors
- Check Node.js version
- Clear .next folder
- Reinstall dependencies

### Database Connection
- Verify connection string
- Check IP whitelist
- Verify credentials

### Authentication Issues
- Verify NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches domain
- Verify cookies are enabled

## Scaling

### Horizontal Scaling
- Deploy multiple instances
- Use load balancer
- Share session storage

### Database Scaling
- Use MongoDB replica set
- Enable sharding for large datasets
- Optimize indexes

## Backup Strategy

- Regular database backups
- Store backups securely
- Test restore procedures
- Document backup schedule
