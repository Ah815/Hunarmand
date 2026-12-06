import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux';
import { SOCKET_URL } from '../config/constants';
import { loadTokens } from '../api/tokenStorage';
import { messageReceived } from '../redux/slices/chatSlice';
import { notificationReceived } from '../redux/slices/notificationSlice';
import { bookingPatched } from '../redux/slices/bookingSlice';
import { trackingUpdated } from '../redux/slices/locationSlice';

// One socket connection for the whole app, created once the user is authenticated. Individual screens join
// rooms (conversation:*, booking:*) with socket.emit('conversation:join', ...) using the instance this returns.
let socketSingleton = null;

export function useSocket() {
  const dispatch = useDispatch();
  const status = useSelector((s) => s.auth.status);
  const ref = useRef(null);

  useEffect(() => {
    let cancelled = false;
    if (status !== 'authenticated') { socketSingleton?.disconnect(); socketSingleton = null; return undefined; }

    (async () => {
      const tokens = await loadTokens();
      if (cancelled || !tokens?.accessToken) return;
      const socket = io(SOCKET_URL, { auth: { token: tokens.accessToken }, transports: ['websocket'], reconnection: true });
      socket.on('message:new', (msg) => dispatch(messageReceived(msg)));
      socket.on('notification:new', (n) => dispatch(notificationReceived(n)));
      socket.on('booking:updated', (p) => dispatch(bookingPatched(p)));
      socket.on('vendor:location', (p) => dispatch(trackingUpdated(p)));
      socketSingleton = socket;
      ref.current = socket;
    })();

    return () => { cancelled = true; };
  }, [status, dispatch]);

  return () => socketSingleton;
}
export const getSocket = () => socketSingleton;
