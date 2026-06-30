import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyDdoEUU_s5bj7CuKtv5pIo-Q_LzFoDYPuw',
  authDomain: 'thaopt-portfolio.firebaseapp.com',
  projectId: 'thaopt-portfolio',
  storageBucket: 'thaopt-portfolio.firebasestorage.app',
  messagingSenderId: '896801286344',
  appId: '1:896801286344:web:c6d3b3a1280f6ed4369dfd',
  measurementId: 'G-2RQMN1Y6MS',
};

export const app = initializeApp(firebaseConfig);

export const initAnalytics = async () => {
  if (await isSupported()) {
    return getAnalytics(app);
  }
  return null;
};
