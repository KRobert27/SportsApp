import axios from 'axios';
import Constants from 'expo-constants';

const PUBLIC_API_KEY = Constants.expoConfig?.extra?.API_URL;

const commonApi = axios.create({
  baseURL: `http://${PUBLIC_API_KEY}:3000/`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default commonApi;
