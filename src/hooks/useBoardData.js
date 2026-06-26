import { useEffect } from 'react';
import { useBoardStore } from '../store/boardStore.js';

export function useBoardData(boardId) {
  const subscribeBoard = useBoardStore((state) => state.subscribeBoard);
  const cleanup = useBoardStore((state) => state.cleanup);

  useEffect(() => {
    if (!boardId) return undefined;
    subscribeBoard(boardId);
    return cleanup;
  }, [boardId, cleanup, subscribeBoard]);
}
