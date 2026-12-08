// Copy this file to firebase.js and fill in your own Firebase project config.
// firebase.js is listed in .gitignore so real keys are never committed.
import firebase from 'firebase/app'
import 'firebase/auth'
import 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID'
}

export const firebaseApp = firebase.initializeApp(firebaseConfig)

// Visitors are signed in anonymously so they can join the queue.
export const authReady = firebaseApp.auth().currentUser
  ? Promise.resolve()
  : firebaseApp.auth().signInAnonymously()

export default firebaseApp.firestore()
