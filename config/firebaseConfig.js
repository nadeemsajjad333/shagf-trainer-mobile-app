import firebase from 'firebase/app';
import 'firebase/messaging';

const firebaseConfig = {
    apiKey: "AIzaSyA1trfQMoRczdqj1GP5zkqvbYcBfrLCBno",
    authDomain: "nawat-trainer.firebaseapp.com",
    projectId: "nawat-trainer",
    storageBucket: "nawat-trainer.appspot.com",
    messagingSenderId: "784461730011",
    appId: "1:784461730011:web:fd8edb4bc257df0407fcfe",
    measurementId: "G-THRP2ZXESW"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

export default firebase;
