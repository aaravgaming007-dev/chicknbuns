// Server-side secure configuration (never exposed in the frontend)
const firebaseConfig = {
  apiKey: "AIzaSyASLhVcKqkV0hP38Zr3u7K7oTAsybNw08o",
  authDomain: "chicknbuns-f9c8a.firebaseapp.com",
  databaseURL: "https://chicknbuns-f9c8a-default-rtdb.firebaseio.com",
  projectId: "chicknbuns-f9c8a",
  storageBucket: "chicknbuns-f9c8a.firebasestorage.app",
  messagingSenderId: "76360886216",
  appId: "1:76360886216:web:2e9fad86adbb87f47a82fd",
  measurementId: "G-Z5T4KQ6K4V"
};

module.exports = {
  adminPassword: "admin123",
  firebaseConfig
};
