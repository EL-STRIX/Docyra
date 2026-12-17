import { useEffect, useRef } from 'react';
import useSocket from './useSocket.js';

export function useSocketEvent(eventName, callback) {
  const { socket } = useSocket() || {};
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!socket || !eventName || !callbackRef.current) return;

    const handler = (...args) => {
      if (callbackRef.current) {
        callbackRef.current(...args);
      }
    };

    socket.on(eventName, handler);

    return () => {
      socket.off(eventName, handler);
    };
  }, [socket, eventName]);
}

export default useSocketEvent;
