import { create } from 'zustand';
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config.js';
import { DEFAULT_COLUMNS } from '../utils/constants.js';

export const useBoardStore = create((set, get) => ({
  boards: [],
  columns: [],
  tasks: [],
  notifications: [],
  activeBoard: null,
  loading: false,
  searchTerm: '',
  filters: { priority: 'all', assignee: 'all', sort: 'order' },
  unsubscribers: [],

  setSearchTerm: (searchTerm) => set({ searchTerm }),
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),

  cleanup: () => {
    get().unsubscribers.forEach((unsubscribe) => unsubscribe?.());
    set({ unsubscribers: [], columns: [], tasks: [], activeBoard: null });
  },

  subscribeBoards: (user) => {
    set({ loading: true });
    const boardsQuery = query(collection(db, 'boards'), where('memberEmails', 'array-contains', user.email));
    const unsubscribe = onSnapshot(boardsQuery, (snapshot) => {
      const boards = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      set({ boards, loading: false });
    });
    set((state) => ({ unsubscribers: [...state.unsubscribers, unsubscribe] }));
    return unsubscribe;
  },

  subscribeBoard: (boardId) => {
    get().cleanup();
    const boardUnsub = onSnapshot(doc(db, 'boards', boardId), (snapshot) => {
      set({ activeBoard: snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null });
    });
    const columnsUnsub = onSnapshot(
      query(collection(db, 'columns'), where('boardId', '==', boardId)),
      (snapshot) => {
        const columns = snapshot.docs
          .map((item) => ({ id: item.id, ...item.data() }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        set({ columns });
      },
    );
    const tasksUnsub = onSnapshot(
      query(collection(db, 'tasks'), where('boardId', '==', boardId)),
      (snapshot) => {
        const tasks = snapshot.docs
          .map((item) => ({ id: item.id, ...item.data() }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        set({ tasks });
      },
    );
    set({ unsubscribers: [boardUnsub, columnsUnsub, tasksUnsub] });
  },

  subscribeNotifications: (uid) => {
    const notificationsQuery = query(collection(db, 'notifications'), where('userId', '==', uid));
    const unsubscribe = onSnapshot(notificationsQuery, (snapshot) => {
      const notifications = snapshot.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      set({ notifications });
    });
    set((state) => ({ unsubscribers: [...state.unsubscribers, unsubscribe] }));
    return unsubscribe;
  },

  createBoard: async ({ title, description, user }) => {
    const boardRef = await addDoc(collection(db, 'boards'), {
      title,
      description,
      owner: user.uid,
      favorite: false,
      visibility: 'private',
      background: 'bg-gradient-to-r from-blue-600 to-indigo-600',
      members: {
        [user.uid]: {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          avatar: user.avatar || '',
          role: 'Owner',
        },
      },
      memberEmails: [user.email],
      taskCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const batch = writeBatch(db);
    DEFAULT_COLUMNS.forEach((title, index) => {
      const columnRef = doc(collection(db, 'columns'));
      batch.set(columnRef, {
        boardId: boardRef.id,
        title,
        order: index,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return boardRef.id;
  },

  updateBoard: (boardId, data) => updateDoc(doc(db, 'boards', boardId), { ...data, updatedAt: serverTimestamp() }),

  deleteBoard: async (boardId) => {
    const batch = writeBatch(db);
    const columns = await getDocs(query(collection(db, 'columns'), where('boardId', '==', boardId)));
    const tasks = await getDocs(query(collection(db, 'tasks'), where('boardId', '==', boardId)));
    columns.forEach((item) => batch.delete(item.ref));
    tasks.forEach((item) => batch.delete(item.ref));
    batch.delete(doc(db, 'boards', boardId));
    await batch.commit();
  },

  addMember: async (board, email, role = 'Member') => {
    const memberId = email.toLowerCase().replace(/[^a-z0-9]/g, '_');
    await updateDoc(doc(db, 'boards', board.id), {
      [`members.${memberId}`]: { uid: memberId, email, displayName: email.split('@')[0], avatar: '', role },
      memberEmails: arrayUnion(email.toLowerCase()),
      updatedAt: serverTimestamp(),
    });
  },

  addColumn: async (boardId, title) => {
    const order = get().columns.length;
    await addDoc(collection(db, 'columns'), { boardId, title, order, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  },

  updateColumn: (columnId, data) => updateDoc(doc(db, 'columns', columnId), { ...data, updatedAt: serverTimestamp() }),
  deleteColumn: (columnId) => deleteDoc(doc(db, 'columns', columnId)),
  reorderColumns: async (orderedColumns) => {
    const batch = writeBatch(db);
    orderedColumns.forEach((column, index) => {
      batch.update(doc(db, 'columns', column.id), { order: index, updatedAt: serverTimestamp() });
    });
    await batch.commit();
  },

  createTask: async ({ boardId, columnId, title, user }) => {
    const order = get().tasks.filter((task) => task.columnId === columnId).length;
    const taskRef = await addDoc(collection(db, 'tasks'), {
      boardId,
      columnId,
      title,
      description: '',
      priority: 'medium',
      status: 'active',
      labels: [],
      assignedUsers: [],
      dueDate: '',
      checklist: [],
      comments: [],
      activity: [{ type: 'created', message: `Created by ${user.displayName}`, createdAt: new Date().toISOString() }],
      estimatedTime: '',
      order,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'boards', boardId), { taskCount: increment(1), updatedAt: serverTimestamp() });
    return taskRef.id;
  },

  updateTask: (taskId, data, activity) => {
    const payload = { ...data, updatedAt: serverTimestamp() };
    if (activity) payload.activity = arrayUnion({ ...activity, createdAt: new Date().toISOString() });
    return updateDoc(doc(db, 'tasks', taskId), payload);
  },

  deleteTask: async (task) => {
    await deleteDoc(doc(db, 'tasks', task.id));
    await updateDoc(doc(db, 'boards', task.boardId), { taskCount: increment(-1), updatedAt: serverTimestamp() });
  },

  duplicateTask: async (task, user) => {
    const data = { ...task };
    delete data.id;
    delete data.createdAt;
    delete data.updatedAt;
    await addDoc(collection(db, 'tasks'), {
      ...data,
      title: `${task.title} copy`,
      order: get().tasks.filter((item) => item.columnId === task.columnId).length,
      createdBy: user.uid,
      activity: [{ type: 'duplicated', message: `Duplicated by ${user.displayName}`, createdAt: new Date().toISOString() }],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  reorderTasks: async ({ sourceTasks, destinationTasks, movedTaskId, sourceColumnId, destinationColumnId }) => {
    const batch = writeBatch(db);
    if (sourceColumnId !== destinationColumnId) {
      sourceTasks.forEach((task, index) => {
        batch.update(doc(db, 'tasks', task.id), { columnId: sourceColumnId, order: index, updatedAt: serverTimestamp() });
      });
    }
    destinationTasks.forEach((task, index) => {
      batch.update(doc(db, 'tasks', task.id), { columnId: destinationColumnId, order: index, updatedAt: serverTimestamp() });
    });
    batch.update(doc(db, 'tasks', movedTaskId), {
      activity: arrayUnion({ type: 'moved', message: 'Moved task', createdAt: new Date().toISOString() }),
    });
    await batch.commit();
  },

  markNotificationRead: (notificationId) => updateDoc(doc(db, 'notifications', notificationId), { read: true }),
}));

function toMillis(value) {
  if (!value) return 0;
  if (value.toMillis) return value.toMillis();
  if (value.toDate) return value.toDate().getTime();
  return new Date(value).getTime();
}
