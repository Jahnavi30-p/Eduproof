import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
apiKey: "AIzaSyAIZpZiF__dJLadKiRRdhROxy5MWkF5shI",
  authDomain: "eduproof-e5bf7.firebaseapp.com",
  projectId: "eduproof-e5bf7",
  storageBucket: "eduproof-e5bf7.firebasestorage.app",
  messagingSenderId: "299175195847",
  appId: "1:299175195847:web:b6a5354a744c4140d3bae2",
 
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;