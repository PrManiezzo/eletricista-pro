import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyA0lcEizU8S7X7dR1yWjXMiOLbizxWWty8',
  authDomain: 'receitas-8653a.firebaseapp.com',
  databaseURL: 'https://receitas-8653a-default-rtdb.firebaseio.com',
  projectId: 'receitas-8653a',
  storageBucket: 'receitas-8653a.firebasestorage.app',
  messagingSenderId: '1083163782412',
  appId: '1:1083163782412:web:a345a8cb89ccc951556d29',
  measurementId: 'G-24Y4YQ3W2C'
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
