import PomodoroTimer from '@/components/PomodoroTimer';

export default function HomePage() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>番茄钟</h1>
        <p>专注 25 分钟，休息 5 分钟，每 4 个番茄享受一次长休息。</p>
      </header>
      <PomodoroTimer />
      <footer className="page-footer">
        <a href="../index.html">← 返回星河科技首页</a>
      </footer>
    </main>
  );
}
