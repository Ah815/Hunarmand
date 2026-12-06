import React, { useEffect, useState } from 'react';
import DeviceInfo from 'react-native-device-info';
import { NavigationContainer } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import SplashScreen from '../screens/auth/SplashScreen';
import BlockingScreen from '../screens/shared/BlockingScreen';
import AuthStack from './AuthStack';
import CustomerStack from './CustomerStack';
import VendorStack from './VendorStack';
import VendorPendingScreen from '../screens/vendor/VendorPendingScreen';
import { bootstrapAuth, sessionExpired } from '../redux/slices/authSlice';
import { registerSessionExpiredHandler } from '../api/client';
import { useSocket } from '../hooks/useSocket';
import { getPublicSettings } from '../api/misc';
import { isVersionAtLeast } from '../utils/version';
import * as push from '../services/pushNotifications';

export default function RootNavigator() {
  const dispatch = useDispatch();
  const { status, user } = useSelector((s) => s.auth);
  const [gate, setGate] = useState({ checked: false, blocked: null }); // blocked: null | { mode, message }
  useSocket();

  useEffect(() => {
    dispatch(bootstrapAuth());
    registerSessionExpiredHandler(() => dispatch(sessionExpired()));
    // Checked once at launch — a build that's blocked stays blocked for the session; no need to re-poll.
    getPublicSettings()
      .then((settings) => {
        if (settings.app.maintenanceMode) return setGate({ checked: true, blocked: { mode: 'maintenance', message: settings.app.maintenanceMessage } });
        if (!isVersionAtLeast(DeviceInfo.getVersion(), settings.app.minAppVersion)) return setGate({ checked: true, blocked: { mode: 'update' } });
        setGate({ checked: true, blocked: null });
      })
      .catch(() => setGate({ checked: true, blocked: null })); // fail open: a settings-fetch error should never lock people out
  }, [dispatch]);

  // Push notifications only make sense once we know who's signed in (device registration is per-user).
  useEffect(() => {
    if (status === 'authenticated') push.start();
    else push.stop();
  }, [status]);

  if (!gate.checked || status === 'idle' || status === 'loading') return <SplashScreen />;
  if (gate.blocked) return <BlockingScreen mode={gate.blocked.mode} message={gate.blocked.message} />;

  return (
    <NavigationContainer>
      {status === 'guest' && <AuthStack />}
      {status === 'authenticated' && user.role === 'customer' && <CustomerStack />}
      {status === 'authenticated' && user.role === 'vendor' && (
        user.verificationStatus === 'APPROVED' ? <VendorStack /> : <VendorPendingScreen />
      )}
    </NavigationContainer>
  );
}
