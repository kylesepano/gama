export function canManageBoard(board, uid) {
  const member = board?.members?.[uid];
  return board?.owner === uid || member?.role === 'Owner' || member?.role === 'Admin';
}

export function canDeleteBoard(board, uid) {
  return board?.owner === uid || board?.members?.[uid]?.role === 'Owner';
}
