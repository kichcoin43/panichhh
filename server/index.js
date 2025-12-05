
const express = require('express');
const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://panicbutton-e7e77-default-rtdb.firebaseio.com'
});

const db = admin.database();
const messaging = admin.messaging();
const app = express();

app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'Panic Button Server Running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Listen to panic state changes
db.ref('/users').on('child_changed', async (snapshot) => {
  const userId = snapshot.key;
  const userData = snapshot.val();
  
  if (userData.hasOwnProperty('isInPanic')) {
    await handlePanicStateChange(userId, userData);
  }
  
  if (userData.hasOwnProperty('lastLocation') && userData.isInPanic) {
    await handleLocationUpdate(userId, userData);
  }
});

async function handlePanicStateChange(userId, userData) {
  const isInPanic = userData.isInPanic;
  
  console.log(`[${new Date().toISOString()}] Panic state changed for ${userId}: ${isInPanic}`);
  
  const friendIds = userData.friends ? Object.keys(userData.friends) : [];
  if (friendIds.length === 0) {
    console.log('No friends found');
    return;
  }

  const friendTokens = [];
  for (const friendId of friendIds) {
    const friendSnapshot = await db.ref(`/users/${friendId}`).once('value');
    const friend = friendSnapshot.val();
    if (friend && friend.fcmToken) {
      friendTokens.push(friend.fcmToken);
    }
  }

  if (friendTokens.length === 0) {
    console.log('No friend tokens found');
    return;
  }

  if (isInPanic) {
    const location = userData.lastLocation || {};
    
    const message = {
      tokens: friendTokens,
      data: {
        type: 'panic_alert',
        senderId: userId,
        senderName: userData.name || 'Друг',
        latitude: String(location.latitude || 0),
        longitude: String(location.longitude || 0),
        timestamp: String(Date.now()),
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'panic_channel',
          priority: 'max',
          defaultSound: false,
          defaultVibrateTimings: false,
          vibrateTimingsMillis: [0, 500, 200, 500, 200, 500],
        },
      },
    };

    try {
      const response = await messaging.sendEachForMulticast(message);
      console.log(`✓ Panic alert sent: ${response.successCount} success, ${response.failureCount} failed`);
    } catch (error) {
      console.error('✗ Error sending panic alert:', error);
    }
  } else {
    const message = {
      tokens: friendTokens,
      data: {
        type: 'panic_cancel',
        senderId: userId,
        senderName: userData.name || 'Друг',
      },
      android: {
        priority: 'high',
      },
    };

    try {
      const response = await messaging.sendEachForMulticast(message);
      console.log(`✓ Panic cancel sent: ${response.successCount} success`);
    } catch (error) {
      console.error('✗ Error sending cancel notification:', error);
    }
  }
}

async function handleLocationUpdate(userId, userData) {
  const location = userData.lastLocation;
  const friendIds = userData.friends ? Object.keys(userData.friends) : [];
  
  for (const friendId of friendIds) {
    await db.ref(`/alerts/${friendId}/${userId}/location`).set(location);
  }
}

const PORT = process.env.PORT || 10000;
app.listen(PORT, '0.0.0.0', () => {
  console.log('═══════════════════════════════════════');
  console.log('   PANIC BUTTON SERVER STARTED');
  console.log('═══════════════════════════════════════');
  console.log(`Port: ${PORT}`);
  console.log(`Time: ${new Date().toISOString()}`);
  console.log('Listening for Firebase Database changes...');
  console.log('═══════════════════════════════════════\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});
