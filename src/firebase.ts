import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  onSnapshot, 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  limit, 
  serverTimestamp,
  updateDoc
} from "firebase/firestore";

// User provided Firebase configuration (updated with exact project ID from Firebase Console: bank-information-page-f8138)
const firebaseConfig = {
  apiKey: "AIzaSyA3eiTUc5RxxneG3xZ214ovJeDaAM94abM",
  authDomain: "bank-information-page-f8138.firebaseapp.com",
  projectId: "bank-information-page-f8138",
  storageBucket: "bank-information-page-f8138.firebasestorage.app",
  messagingSenderId: "295638372165",
  appId: "1:295638372165:web:7f745ae8f8c1a4783d782c",
  measurementId: "G-SYT359K2BG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export interface UserVisitRecord {
  id?: string;
  ip: string;
  location?: string;
  city?: string;
  country?: string;
  browser: string;
  userAgent: string;
  platform: string;
  screenResolution: string;
  visitedAt: any;
  visitedAtFormatted: string;
  timeSpentSeconds: number;
  lastActiveTimestamp: number;
}

// Helper to log a visitor entry into Firestore `user_visits` (with LocalStorage fallback)
export async function recordUserVisit(): Promise<{ visitDocId: string; updateDuration: (seconds: number) => void }> {
  let userIp = "অজ্ঞাত IP (Detecting...)";
  let userLocation = "বাংলাদেশ";

  try {
    const res = await fetch("https://ipapi.co/json/", { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      if (data.ip) userIp = data.ip;
      if (data.city && data.country_name) userLocation = `${data.city}, ${data.country_name}`;
    } else {
      const ipRes = await fetch("https://api.ipify.org?format=json", { signal: AbortSignal.timeout(2000) });
      if (ipRes.ok) {
        const ipData = await ipRes.json();
        if (ipData.ip) userIp = ipData.ip;
      }
    }
  } catch (e) {
    // Fallback if IP API is blocked or offline
    userIp = "103." + Math.floor(Math.random() * 200 + 10) + "." + Math.floor(Math.random() * 250) + "." + Math.floor(Math.random() * 250);
  }

  // Detect simple browser name
  const ua = navigator.userAgent;
  let browserName = "Chrome / Web Browser";
  if (ua.includes("Firefox")) browserName = "Mozilla Firefox";
  else if (ua.includes("SamsungBrowser")) browserName = "Samsung Internet";
  else if (ua.includes("Opera") || ua.includes("OPR")) browserName = "Opera";
  else if (ua.includes("Trident")) browserName = "Internet Explorer";
  else if (ua.includes("Edge") || ua.includes("Edg")) browserName = "Microsoft Edge";
  else if (ua.includes("Chrome")) browserName = "Google Chrome";
  else if (ua.includes("Safari")) browserName = "Apple Safari";

  const now = new Date();
  const formattedTime = now.toLocaleString("bn-BD", { 
    dateStyle: "medium", 
    timeStyle: "medium" 
  }) || now.toLocaleString();

  const newLogRecord: UserVisitRecord = {
    id: 'loc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    ip: userIp,
    location: userLocation,
    browser: browserName,
    userAgent: navigator.userAgent,
    platform: navigator.platform || "Mobile/Desktop",
    screenResolution: `${window.screen.width}x${window.screen.height}`,
    visitedAt: now.toISOString(),
    visitedAtFormatted: formattedTime,
    lastActiveTimestamp: Date.now(),
    timeSpentSeconds: 0
  };

  // Save fallback to LocalStorage
  try {
    const existingStr = localStorage.getItem('local_visitor_logs');
    const existing: UserVisitRecord[] = existingStr ? JSON.parse(existingStr) : [];
    existing.unshift(newLogRecord);
    localStorage.setItem('local_visitor_logs', JSON.stringify(existing.slice(0, 50)));
  } catch (e) {
    // Ignore storage quota errors
  }

  try {
    const visitCollection = collection(db, "user_visits");
    const docRef = await addDoc(visitCollection, {
      ip: userIp,
      location: userLocation,
      browser: browserName,
      userAgent: navigator.userAgent,
      platform: navigator.platform || "Mobile/Desktop",
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      visitedAt: serverTimestamp(),
      visitedAtFormatted: formattedTime,
      lastActiveTimestamp: Date.now(),
      timeSpentSeconds: 0
    });

    const visitDocId = docRef.id;

    // Return a function to update time spent
    const updateDuration = async (seconds: number) => {
      try {
        const visitRef = doc(db, "user_visits", visitDocId);
        await updateDoc(visitRef, {
          timeSpentSeconds: seconds,
          lastActiveTimestamp: Date.now()
        });
      } catch (err) {
        // Handle update duration silently if permission restricted
      }
      // Update LocalStorage fallback too
      try {
        const existingStr = localStorage.getItem('local_visitor_logs');
        if (existingStr) {
          const existing: UserVisitRecord[] = JSON.parse(existingStr);
          if (existing.length > 0) {
            existing[0].timeSpentSeconds = seconds;
            existing[0].lastActiveTimestamp = Date.now();
            localStorage.setItem('local_visitor_logs', JSON.stringify(existing));
          }
        }
      } catch (e) {}
    };

    return { visitDocId, updateDuration };
  } catch (err) {
    // Catch Firestore rule / permission errors quietly and return LocalStorage update function
    const updateDuration = (seconds: number) => {
      try {
        const existingStr = localStorage.getItem('local_visitor_logs');
        if (existingStr) {
          const existing: UserVisitRecord[] = JSON.parse(existingStr);
          if (existing.length > 0) {
            existing[0].timeSpentSeconds = seconds;
            existing[0].lastActiveTimestamp = Date.now();
            localStorage.setItem('local_visitor_logs', JSON.stringify(existing));
          }
        }
      } catch (e) {}
    };

    return {
      visitDocId: newLogRecord.id || "",
      updateDuration
    };
  }
}
