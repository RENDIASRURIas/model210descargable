#!/bin/bash

# Script de deploy para landing page Model 210
# Uso: bash deploy.sh

SERVER="root@209.74.72.83"
REMOTE_PATH="/root/landing-210"
LOCAL_PATH="/Users/nataliasikora/Documents/Paginas webs/podatkipdf"

echo "🚀 Deploying landing page to server..."
echo ""

# Create remote directory
echo "📁 Creating remote directories..."
ssh -p 22 $SERVER "mkdir -p $REMOTE_PATH/public"

# Copy files
echo "📤 Copying files..."
scp -P 22 -r "$LOCAL_PATH/index.html" $SERVER:$REMOTE_PATH/
scp -P 22 -r "$LOCAL_PATH/server.js" $SERVER:$REMOTE_PATH/
scp -P 22 -r "$LOCAL_PATH/package.json" $SERVER:$REMOTE_PATH/
scp -P 22 -r "$LOCAL_PATH/docker-compose.yml" $SERVER:$REMOTE_PATH/

echo ""
echo "✅ Files copied successfully!"
echo ""
echo "📋 Next steps:"
echo ""
echo "1. Upload your PDF to the server:"
echo "   scp -P 22 /path/to/przewodnik-model-210.pdf $SERVER:$REMOTE_PATH/public/"
echo ""
echo "2. Or create a placeholder:"
echo "   ssh -p 22 $SERVER 'echo \"PDF coming soon\" > $REMOTE_PATH/public/przewodnik-model-210.pdf.txt'"
echo ""
echo "3. SSH into the server and deploy with Dokploy:"
echo "   ssh -p 22 $SERVER"
echo "   cd $REMOTE_PATH"
echo "   docker-compose up -d"
echo ""
echo "4. Or deploy via Dokploy web interface:"
echo "   http://209.74.72.83:3000"
echo ""
echo "5. Configure DNS:"
echo "   Add A record: guias.podatkihiszpania.com → 209.74.72.83"
echo ""
echo "6. Test email:"
echo "   curl http://guias.podatkihiszpania.com/api/test-email"
echo ""
echo "7. Check logs:"
echo "   docker logs -f landing-210-1"
