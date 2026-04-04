import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyByf7QfCDcSnDO3xrNPs948Frgsq32UL2Q",
    authDomain: "telugubhakti-85f77.firebaseapp.com",
    projectId: "telugubhakti-85f77",
    storageBucket: "telugubhakti-85f77.firebasestorage.app",
    messagingSenderId: "667690376056",
    appId: "1:667690376056:android:d37bb2a09159175f45068d"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
/*
```

**Where to get those values:**

1. Go to `console.firebase.google.com`
2. Click the gear icon ⚙️ next to "Project Overview"
3. Click "Project settings"
4. Scroll down to "Your apps"
5. Click your Android app
6. You will see a `firebaseConfig` object — copy each value from there

---

**Step 5 — Create Firestore database**

1. In Firebase Console left menu → click **Firestore Database**
2. Click **Create database**
3. Select **Start in test mode** (allows read/write while building)
4. Choose region: **asia-south1** (Mumbai — fastest for India)
5. Click **Done**

---

**Step 6 — Add your content to Firestore**

1. In Firestore → click **Start collection**
2. Collection ID: `app`
3. Document ID: `content`
4. Add these fields one by one:
```
version      → Number → 1
images       → Array  → (leave empty for now)
    quotes       → Array  → (leave empty for now)
    festivals    → Array  → (leave empty for now)
*/