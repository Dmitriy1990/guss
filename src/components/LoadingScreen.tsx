export function LoadingScreen({ message = 'Загружаем...' }: { message?: string }) {
  return (
    <div className="loading-screen">
      <div className="loading-screen__spinner" aria-hidden />
      <div>{message}</div>
    </div>
  );
}

