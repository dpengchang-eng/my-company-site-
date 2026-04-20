'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Mode = 'focus' | 'shortBreak' | 'longBreak';

type Durations = Record<Mode, number>;

const DEFAULT_DURATIONS: Durations = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

const MODE_LABEL: Record<Mode, string> = {
  focus: '专注',
  shortBreak: '短休息',
  longBreak: '长休息',
};

const LONG_BREAK_INTERVAL = 4;

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const s = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
}

function playChime() {
  if (typeof window === 'undefined') return;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 880;
  osc.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
  osc.start();
  osc.stop(ctx.currentTime + 1.3);
}

export default function PomodoroTimer() {
  const [durations, setDurations] = useState<Durations>(DEFAULT_DURATIONS);
  const [mode, setMode] = useState<Mode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_DURATIONS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [completedFocus, setCompletedFocus] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  const tickRef = useRef<number | null>(null);

  const switchMode = useCallback(
    (next: Mode, nextDurations: Durations = durations) => {
      setMode(next);
      setSecondsLeft(nextDurations[next]);
      setIsRunning(false);
    },
    [durations],
  );

  const handleComplete = useCallback(() => {
    playChime();
    if (mode === 'focus') {
      const next = completedFocus + 1;
      setCompletedFocus(next);
      switchMode(next % LONG_BREAK_INTERVAL === 0 ? 'longBreak' : 'shortBreak');
    } else {
      switchMode('focus');
    }
  }, [completedFocus, mode, switchMode]);

  useEffect(() => {
    if (!isRunning) {
      if (tickRef.current !== null) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
      return;
    }

    tickRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(tickRef.current!);
          tickRef.current = null;
          handleComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (tickRef.current !== null) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
    };
  }, [isRunning, handleComplete]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = `${formatTime(secondsLeft)} · ${MODE_LABEL[mode]}`;
  }, [secondsLeft, mode]);

  const progress = useMemo(() => {
    const total = durations[mode];
    return total === 0 ? 0 : 1 - secondsLeft / total;
  }, [durations, mode, secondsLeft]);

  const handleStartPause = () => setIsRunning((v) => !v);

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(durations[mode]);
  };

  const handleSkip = () => {
    setIsRunning(false);
    handleComplete();
  };

  const updateDuration = (target: Mode, minutes: number) => {
    const safe = Math.max(1, Math.min(120, Math.floor(minutes)));
    const next: Durations = { ...durations, [target]: safe * 60 };
    setDurations(next);
    if (target === mode) {
      setSecondsLeft(next[target]);
      setIsRunning(false);
    }
  };

  return (
    <section className={`timer mode-${mode}`}>
      <div className="tabs" role="tablist">
        {(['focus', 'shortBreak', 'longBreak'] as Mode[]).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            className={`tab ${mode === m ? 'active' : ''}`}
            onClick={() => switchMode(m)}
          >
            {MODE_LABEL[m]}
          </button>
        ))}
      </div>

      <div
        className="dial"
        style={{ ['--progress' as string]: `${progress * 360}deg` }}
        aria-hidden="true"
      >
        <div className="dial-inner">
          <div className="time" aria-live="polite">
            {formatTime(secondsLeft)}
          </div>
          <div className="caption">第 {completedFocus + (mode === 'focus' ? 1 : 0)} 个番茄</div>
        </div>
      </div>

      <div className="controls">
        <button className="btn primary" onClick={handleStartPause}>
          {isRunning ? '暂停' : '开始'}
        </button>
        <button className="btn" onClick={handleReset}>
          重置
        </button>
        <button className="btn" onClick={handleSkip}>
          跳过
        </button>
      </div>

      <button
        className="link"
        onClick={() => setShowSettings((v) => !v)}
        aria-expanded={showSettings}
      >
        {showSettings ? '收起设置' : '调整时长'}
      </button>

      {showSettings && (
        <div className="settings">
          {(['focus', 'shortBreak', 'longBreak'] as Mode[]).map((m) => (
            <label key={m} className="field">
              <span>{MODE_LABEL[m]}（分钟）</span>
              <input
                type="number"
                min={1}
                max={120}
                value={Math.round(durations[m] / 60)}
                onChange={(e) => updateDuration(m, Number(e.target.value))}
              />
            </label>
          ))}
        </div>
      )}
    </section>
  );
}
