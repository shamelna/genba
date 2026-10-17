# GENBA IKIGAI ASSESSMENT APP — FIREBASE SETUP & DEPLOYMENT GUIDE

**Version**: 1.0  
**Status**: Production Ready  
**Last Updated**: May 2026  

---

## PART 1: FIREBASE PROJECT SETUP

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create a new project"
3. Project name: `genba-ikigai-assessment`
4. Enable Google Analytics (optional)
5. Create project

### Step 2: Enable Firestore Database

1. In Firebase Console, go to **Build → Firestore Database**
2. Click "Create Database"
3. Start in **Production mode** (we'll set security rules)
4. Location: Choose closest to your users (e.g., `eur3` for Europe)
5. Create database

### Step 3: Enable Cloud Storage

1. Go to **Build → Storage**
2. Click "Get Started"
3. Start in **Production mode**
4. Same location as Firestore
5. Create bucket

### Step 4: Enable Authentication

1. Go to **Build → Authentication**
2. Click "Get started"
3. Enable **Anonymous authentication** (for assessments without accounts)
4. Enable **Email/Password** (optional, for user accounts)

### Step 5: Set Up Cloud Functions

1. Go to **Build → Functions**
2. Click "Get started"
3. Follow prompts to enable Blaze billing plan (required for Cloud Functions)

---

## PART 2: FIRESTORE SECURITY RULES

### Create Security Rules

Replace the default rules with these:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Assessments - Users can create, read their own
    match /assessments/{assessmentId} {
      allow create: if request.auth != null || true; // Allow anonymous
      allow read: if request.auth != null || 
                     (resource.data.email == request.resource.data.email);
      allow update: if resource.data.email == request.auth.token.email;
      allow delete: if false; // Never delete assessments
    }
    
    // Users - Can only read/update their own
    match /users/{userId} {
      allow create: if request.auth.token.email == userId;
      allow read: if request.auth.token.email == userId;
      allow update: if request.auth.token.email == userId;
      allow delete: if false;
    }
    
    // Course Waitlist - Can create, others read only with auth
    match /courseWaitlist/{waitlistId} {
      allow create: if true;
      allow read: if request.auth != null; // Admin only
      allow update: if false;
      allow delete: if false;
    }
  }
}
```

---

## PART 3: ENVIRONMENT VARIABLES

### Set SendGrid API Key

```bash
firebase functions:config:set sendgrid.key="your_sendgrid_api_key_here"
```

To get a SendGrid API key:
1. Sign up for [SendGrid](https://sendgrid.com) (free tier available)
2. Go to Settings → API Keys
3. Create a new API key with "Mail Send" permissions
4. Copy the key

### Deploy Functions Config

```bash
firebase functions:config:set sendgrid.api_key="your_key"
firebase deploy --only functions
```

---

## PART 4: FIREBASE CONFIGURATION IN REACT APP

### Create `firebaseConfig.js`

```javascript
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "genba-ikigai-assessment.firebaseapp.com",
  projectId: "genba-ikigai-assessment",
  storageBucket: "genba-ikigai-assessment.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const functions = getFunctions(app, 'europe-west1');

export default app;
```

### Get Your Firebase Config

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Under "Your apps", click the web app
3. Copy the config object
4. Replace placeholder values above

---

## PART 5: ENVIRONMENT VARIABLES FOR REACT (.env)

```env
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_PROJECT_ID=genba-ikigai-assessment
REACT_APP_FIREBASE_STORAGE_BUCKET=genba-ikigai-assessment.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_id
REACT_APP_FIREBASE_APP_ID=your_app_id
```

Load in React:

```javascript
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID
};
```

---

## PART 6: CLOUD FUNCTIONS DEPLOYMENT

### Install Firebase CLI

```bash
npm install -g firebase-tools
firebase login
firebase init functions
```

### Add Dependencies to `functions/package.json`

```json
{
  "dependencies": {
    "firebase-admin": "^12.0.0",
    "firebase-functions": "^5.0.0",
    "@sendgrid/mail": "^7.7.0",
    "pdfkit": "^0.13.0"
  }
}
```

### Copy Cloud Functions

1. Copy `FirebaseCloudFunctions_v1.js` to `functions/index.js`
2. Run `npm install` in the `functions/` directory

### Deploy Functions

```bash
firebase deploy --only functions
```

### Monitor Deployment

```bash
# Check logs
firebase functions:log

# List deployed functions
firebase functions:list
```

---

## PART 7: HOSTING CONFIGURATION

### Create `firebase.json`

```json
{
  "hosting": {
    "public": "build",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  },
  "functions": {
    "source": "functions",
    "runtime": "nodejs18"
  }
}
```

### Build React App for Production

```bash
npm run build
```

### Deploy to Firebase Hosting

```bash
firebase deploy --only hosting
```

### Deploy Everything (Hosting + Functions)

```bash
firebase deploy
```

Your app will be live at: `https://genba-ikigai-assessment.web.app`

---

## PART 8: CUSTOM DOMAIN (OPTIONAL)

1. Go to **Hosting** in Firebase Console
2. Click **Connect domain**
3. Follow setup instructions
4. Update DNS records with your domain registrar

Recommended domain: `assessment.genba.kaizenacademy.education`

---

## PART 9: DATABASE BACKUP & RECOVERY

### Enable Automated Backups

1. Go to **Firestore Database**
2. Click the **Backups** tab
3. Click **Create Schedule**
4. Schedule daily backups (e.g., 2 AM UTC)
5. Retention: 30 days

### Manual Backup

```bash
firebase firestore:export data-backup-$(date +%Y%m%d).json
```

---

## PART 10: MONITORING & ANALYTICS

### Enable Google Analytics

1. Go to **Build → Analytics** in Firebase Console
2. Enable "Enhanced measurement"
3. Track these events:
   - `assessment_started` — When user begins assessment
   - `assessment_completed` — When user finishes
   - `pdf_downloaded` — When user downloads PDF
   - `email_sent` — When confirmation email sent
   - `course_waitlist_joined` — When user joins waitlist

### Add Analytics Tracking to React

```javascript
import { getAnalytics, logEvent } from 'firebase/analytics';

const analytics = getAnalytics(app);

// In Assessment component
const handleStartAssessment = () => {
  logEvent(analytics, 'assessment_started');
  // ... rest of logic
};

const handleAssessmentComplete = () => {
  logEvent(analytics, 'assessment_completed', {
    score: overallScore,
    time_to_complete: timeTaken
  });
  // ... rest of logic
};
```

---

## PART 11: SECURITY BEST PRACTICES

### Enable DDoS Protection

1. Go to **Security** in Firebase Console
2. Enable **Cloud Armor** (optional, for Enterprise)

### Rate Limiting (Cloud Functions)

Already implemented in `saveAssessment` function. Can be enhanced:

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5 // 5 requests per window
});

app.post('/saveAssessment', limiter, async (req, res) => {
  // ... handle assessment
});
```

### Data Privacy

- All user data encrypted at rest (Firebase default)
- PDFs stored in Cloud Storage with signed URLs (7-day expiry)
- Firestore Rules prevent unauthorized access
- No personally identifiable information in URLs

---

## PART 12: TROUBLESHOOTING

### Cloud Functions Not Sending Emails

**Problem**: `sendAssessmentEmail` function fails

**Solutions**:
1. Verify SendGrid API key is set: `firebase functions:config:get`
2. Check function logs: `firebase functions:log`
3. Ensure SendGrid account is active (not sandbox mode)
4. Check email address is whitelisted in SendGrid (if in sandbox)

### PDF Not Generating

**Problem**: `generateAssessmentPDF` fails

**Solutions**:
1. Verify `pdfkit` is installed: `npm install pdfkit` in functions/
2. Check Cloud Functions memory allocation (default 256MB may be insufficient)
   - Increase to 512MB or 1GB in Firebase Console → Functions → Edit
3. Monitor logs for file write errors

### React App Not Connecting to Firebase

**Problem**: `Cannot read property 'app' of undefined`

**Solutions**:
1. Verify Firebase config variables in `.env`
2. Check `.env` is loaded in `index.js` before App component
3. Ensure Firebase SDK is installed: `npm install firebase`
4. Verify firebaseConfig.js import path

### Firestore Rules Blocking Access

**Problem**: "Permission denied" in browser console

**Solutions**:
1. Check Firestore rules match your app's auth strategy
2. For anonymous auth, use: `allow read, write: if true;` (development only)
3. Verify user is authenticated before making requests
4. Check email matching in rules is case-insensitive

---

## PART 13: PRODUCTION CHECKLIST

Before launching to production:

- [ ] All environment variables set (API keys, SendGrid)
- [ ] Firestore security rules deployed
- [ ] Cloud Functions deployed
- [ ] Firebase Hosting deployed
- [ ] Custom domain configured
- [ ] SSL certificate active (automatic with Firebase)
- [ ] Email templates tested (send test assessment)
- [ ] PDF generation tested (download PDF)
- [ ] Analytics tracking confirmed
- [ ] Automated backups enabled
- [ ] Error logging set up (Sentry or Firebase Crashlytics)
- [ ] CDN enabled for static assets
- [ ] Rate limiting tested
- [ ] GDPR compliance reviewed (privacy policy, data deletion)

---

## PART 14: SCALING CONSIDERATIONS

### Database Scaling

- Firestore scales automatically
- For high volume (>10k assessments/day), consider:
  - Enabling read replicas
  - Optimizing Firestore queries (indexes)

### Cloud Functions Scaling

- Functions auto-scale by default
- Monitor: **Build → Functions → Dashboard**
- If cold start latency is an issue:
  - Keep functions warm with scheduled pings
  - Use HTTP functions instead of Firestore triggers for real-time response

### Cloud Storage Scaling

- Cloud Storage scales automatically
- Monitor costs: **Storage → Usage**
- For cost optimization:
  - Delete old PDFs (> 30 days) automatically
  - Compress PDFs before storage

### CDN for Static Assets

Firebase Hosting includes automatic CDN. To optimize:

```json
{
  "hosting": {
    "headers": [
      {
        "source": "/**",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "public, max-age=3600"
          }
        ]
      }
    ]
  }
}
```

---

## PART 15: NEXT STEPS

1. **Set up Firebase project** (Part 1-3)
2. **Deploy Cloud Functions** (Part 6)
3. **Configure React app** (Part 4-5)
4. **Test locally** (see Development below)
5. **Deploy to Hosting** (Part 7)
6. **Set up custom domain** (Part 8)
7. **Monitor analytics** (Part 10)
8. **Optimize for production** (Part 13-14)

---

## DEVELOPMENT: LOCAL TESTING

### Run React App Locally

```bash
npm start
```

Visit: `http://localhost:3000`

### Test Cloud Functions Locally

```bash
firebase emulators:start
```

This starts:
- Firestore Emulator (port 8080)
- Cloud Functions Emulator (port 5001)
- Storage Emulator (port 9199)

### Run against local Firebase

In your React app, detect local environment:

```javascript
let firebaseConfig = { /* ... */ };

if (process.env.NODE_ENV === 'development') {
  // Use emulator
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectFunctionsEmulator(functions, 'localhost', 5001);
}
```

---

## PRODUCTION URLS

Once deployed:

| Service | URL |
|---------|-----|
| **Assessment App** | `https://genba-ikigai-assessment.web.app` |
| **Assessment API** | Cloud Functions (auto-deployed) |
| **Firestore** | Auto-managed by Firebase |
| **Cloud Storage** | PDFs stored in `reports/` bucket |
| **Custom Domain** | `https://assessment.genba.kaizenacademy.education` (optional) |

---

## SUPPORT & FURTHER CUSTOMIZATION

For issues beyond this guide:

1. **Firebase Documentation**: https://firebase.google.com/docs
2. **Cloud Functions**: https://firebase.google.com/docs/functions
3. **Firestore**: https://firebase.google.com/docs/firestore
4. **React + Firebase**: https://react-firebase-js.com

---

**END OF FIREBASE SETUP GUIDE**

Save this document in your project documentation folder. Reference it during development and deployment.
