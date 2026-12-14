import { useState } from 'react';

export function CrashButton() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Test error for ErrorBoundary');
  }

  return (
    <button type="button" onClick={() => setShouldCrash(true)}>
      Crash the app
    </button>
  );
}
