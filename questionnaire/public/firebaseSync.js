import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyCe36Uo-4KOO7mVgwpbizxZEj54_vgtDS4",
  authDomain: "my-story-builder-8930d.firebaseapp.com",
  projectId: "my-story-builder",
  storageBucket: "my-story-builder.firebasestorage.app",
  messagingSenderId: "473645328400",
  appId: "1:473645328400:web:f4727e3abd29ccc8fc0295"
};

function sanitizeDocId(rawId) {
  const cleaned = String(rawId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '-');
  return cleaned.slice(0, 120) || `pack-${Date.now()}`;
}

function stripUndefinedDeep(value) {
  if (Array.isArray(value)) {
    return value.map((item) => (item === undefined ? null : stripUndefinedDeep(item)));
  }
  if (value && typeof value === 'object') {
    const out = {};
    Object.keys(value).forEach((key) => {
      if (value[key] !== undefined) {
        out[key] = stripUndefinedDeep(value[key]);
      }
    });
    return out;
  }
  return value;
}

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Resolve any pending OAuth redirect flow quietly without blocking guests
getRedirectResult(auth).catch(() => null);

function toPublicUser(user) {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email || '',
    displayName: user.displayName || user.email || 'Google User'
  };
}

const cloudApi = {
  isAvailable() {
    return Boolean(auth && db);
  },

  getUser() {
    return toPublicUser(auth.currentUser);
  },

  onAuthChange(callback) {
    if (typeof callback !== 'function') return () => {};
    return onAuthStateChanged(auth, (user) => {
      callback(toPublicUser(user));
    });
  },

  async signInWithGoogle() {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return toPublicUser(cred && cred.user ? cred.user : auth.currentUser);
    } catch (err) {
      const code = String((err && err.code) || '');
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        await signInWithRedirect(auth, googleProvider);
        return null;
      }
      throw err;
    }
  },

  async signOutUser() {
    await signOut(auth);
  },

  async fetchCloudPacks(uid) {
    if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) return [];
    const colRef = collection(db, 'users', uid, 'packs');
    const snap = await getDocs(colRef);
    if (!auth.currentUser || auth.currentUser.uid !== uid) return [];
    const items = [];
    snap.forEach((docSnap) => {
      const raw = docSnap.data() || {};
      const cleanData = raw.data && typeof raw.data === 'object' ? raw.data : raw;
      const id = sanitizeDocId(raw.id || docSnap.id);
      items.push({
        id,
        title: raw.title || cleanData.title || 'Untitled Project Pack',
        packSlug: raw.packSlug || cleanData.packSlug || '',
        projectType: raw.projectType || cleanData.projectType || '',
        platforms: Array.isArray(raw.platforms) ? raw.platforms : (Array.isArray(cleanData.platforms) ? cleanData.platforms : []),
        primaryAspectRatio: raw.primaryAspectRatio || cleanData.primaryAspectRatio || '',
        createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : (cleanData.createdAt || ''),
        updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : (cleanData.updatedAt || ''),
        data: { ...cleanData, id }
      });
    });
    return items;
  },

  async upsertCloudPack(uid, record) {
    if (!record) return;
    if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) {
      throw new Error('Active account changed; cancelled cloud write.');
    }
    const packId = sanitizeDocId(record.id || (record.data && record.data.id));
    const docRef = doc(db, 'users', uid, 'packs', packId);
    const cleanRecord = stripUndefinedDeep({
      id: packId,
      title: record.title || (record.data && record.data.title) || 'Untitled Project Pack',
      packSlug: record.packSlug || '',
      projectType: record.projectType || '',
      platforms: Array.isArray(record.platforms) ? record.platforms : [],
      primaryAspectRatio: record.primaryAspectRatio || '',
      createdAt: record.createdAt || new Date().toISOString(),
      updatedAt: record.updatedAt || new Date().toISOString(),
      data: stripUndefinedDeep({ ...(record.data || {}), id: packId }),
      syncedAt: serverTimestamp()
    });
    if (!auth.currentUser || auth.currentUser.uid !== uid) {
      throw new Error('Active account changed; cancelled cloud write.');
    }
    await setDoc(docRef, cleanRecord, { merge: true });
  },

  async deleteCloudPack(uid, packId) {
    if (!packId) return;
    if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) {
      throw new Error('Active account changed; cancelled cloud delete.');
    }
    const docRef = doc(db, 'users', uid, 'packs', sanitizeDocId(packId));
    await deleteDoc(docRef);
  }
};

window.StoryBuilderCloud = cloudApi;
window.dispatchEvent(new CustomEvent('storybuilder:cloud-ready', { detail: cloudApi }));
