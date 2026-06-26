import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Modal from '../common/Modal.jsx';
import { useAuthStore } from '../../store/authStore.js';
import { useBoardStore } from '../../store/boardStore.js';

export default function CreateBoardModal({ onClose }) {
  const user = useAuthStore((state) => state.user);
  const createBoard = useBoardStore((state) => state.createBoard);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();

  const onSubmit = async (values) => {
    try {
      await createBoard({ ...values, user });
      toast.success('Board created');
      onClose();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <Modal title="Create board" onClose={onClose} size="max-w-lg">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <label className="block text-sm font-medium">Board name<input className="input mt-1" {...register('title', { required: true })} /></label>
        <label className="block text-sm font-medium">Description<textarea className="input mt-1 min-h-28" {...register('description')} /></label>
        <button className="btn-primary w-full" disabled={isSubmitting}>Create Board</button>
      </form>
    </Modal>
  );
}
