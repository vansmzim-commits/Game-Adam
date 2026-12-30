// Bundled into dist/firebase-sdk.js, see README "Online accounts".
import {initializeApp} from 'firebase/app';
import {getAuth,connectAuthEmulator,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendPasswordResetEmail,signOut,deleteUser} from 'firebase/auth';
import {getDatabase,connectDatabaseEmulator,ref,get,set,update,remove,onValue,onChildAdded,onDisconnect,serverTimestamp,goOffline,goOnline} from 'firebase/database';
window.TaigaFirebase={initializeApp,getAuth,connectAuthEmulator,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendPasswordResetEmail,signOut,deleteUser,getDatabase,connectDatabaseEmulator,ref,get,set,update,remove,onValue,onChildAdded,onDisconnect,serverTimestamp,goOffline,goOnline};
