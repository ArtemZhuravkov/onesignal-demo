import OneSignal from "react-onesignal";

export async function initOneSignal() {
  await OneSignal.init({
    appId: '14f54115-35a2-4967-87d8-78a26c22d4c5',
    allowLocalhostAsSecureOrigin: true,
    // serviceWorkerPath: "/OneSignalSDKWorker.js",
    // serviceWorkerUpdaterPath: "/OneSignalSDKUpdaterWorker.js",
  });
}
