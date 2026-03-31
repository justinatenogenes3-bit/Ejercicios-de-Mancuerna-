import * as WebBrowser from 'expo-web-browser';
import { FacebookAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../context/firebaseConfig';

WebBrowser.maybeCompleteAuthSession();

const FB_APP_ID = '1637891720592802';
const FIREBASE_REDIRECT = 'https://repforce-4243a.firebaseapp.com/__/auth/handler';

export async function signInWithFacebook(): Promise<void> {
  const authUrl =
    `https://www.facebook.com/dialog/oauth` +
    `?client_id=${FB_APP_ID}` +
    `&redirect_uri=${encodeURIComponent(FIREBASE_REDIRECT)}` +
    `&response_type=token` +
    `&scope=public_profile,email`;

  console.log('🔵 Abriendo Facebook...');

  const result = await WebBrowser.openAuthSessionAsync(
    authUrl,
    FIREBASE_REDIRECT, // 👈 mismo URI como prefijo de retorno
  );

  console.log('🔵 result type:', result.type);
  if (result.type === 'success') console.log('🔵 result url:', result.url);

  if (result.type !== 'success') return;

  const hash = result.url.split('#')[1] ?? result.url.split('?')[1] ?? '';
  const params = new URLSearchParams(hash);
  const accessToken = params.get('access_token');

  console.log('🔵 access_token:', accessToken ? 'OK' : 'NO ENCONTRADO');

  if (!accessToken) throw new Error('No access token');
  const credential = FacebookAuthProvider.credential(accessToken);
  await signInWithCredential(auth, credential);
}