'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export function useTimer(initialTime = 0, initialMode = 'countup') {
  const [time, setTime] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [mode, setMode] = useState(initialMode); // 'countup' or 'countdown'
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const pausedTimeRef = useRef(0);

  const start = useCallback(() => {
    if (!isRunning) {
      setIsRunning(true);
      setIsPaused(false);
      startTimeRef.current = Date.now() - pausedTimeRef.current;
    }
  }, [isRunning]);

  const pause = useCallback(() => {
    if (isRunning && !isPaused) {
      setIsPaused(true);
      setIsRunning(false);
      pausedTimeRef.current = Date.now() - startTimeRef.current;
    }
  }, [isRunning, isPaused]);

  const resume = useCallback(() => {
    if (isPaused) {
      setIsRunning(true);
      setIsPaused(false);
      startTimeRef.current = Date.now() - pausedTimeRef.current;
    }
  }, [isPaused]);

  const stop = useCallback(() => {
    setIsRunning(false);
    setIsPaused(false);
    pausedTimeRef.current = 0;
    startTimeRef.current = null;
  }, []);

  const reset = useCallback(() => {
    stop();
    setTime(initialTime);
  }, [initialTime, stop]);

  const setTimer = useCallback((newTime) => {
    setTime(newTime);
    pausedTimeRef.current = 0;
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;

        if (mode === 'countup') {
          setTime(initialTime + Math.floor(elapsed / 1000));
        } else {
          const remaining = initialTime - Math.floor(elapsed / 1000);
          setTime(Math.max(0, remaining));

          // Auto-stop when countdown reaches 0
          if (remaining <= 0) {
            stop();
          }
        }
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, mode, initialTime, stop]);

  const formatTime = useCallback((seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getElapsedTime = useCallback(() => {
    if (mode === 'countup') {
      return time - initialTime;
    } else {
      return initialTime - time;
    }
  }, [time, initialTime, mode]);

  const getProgress = useCallback(() => {
    if (mode === 'countdown' && initialTime > 0) {
      return ((initialTime - time) / initialTime) * 100;
    }
    return 0;
  }, [time, initialTime, mode]);

  return {
    time,
    isRunning,
    isPaused,
    mode,
    start,
    pause,
    resume,
    stop,
    reset,
    setTimer,
    setMode,
    formatTime,
    formattedTime: formatTime(time),
    elapsedTime: getElapsedTime(),
    progress: getProgress(),
  };
}

export function useCountdown(initialSeconds = 0) {
  return useTimer(initialSeconds, 'countdown');
}

export function useStopwatch(initialSeconds = 0) {
  return useTimer(initialSeconds, 'countup');
}
