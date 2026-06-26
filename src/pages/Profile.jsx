import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiSave } from 'react-icons/fi';
import UserAvatar from '../components/common/UserAvatar.jsx';
import { updateUserProfile } from '../services/authService.js';
import { useAuthStore } from '../store/authStore.js';

export default function Profile() {
  const user = useAuthStore((state) => state.user);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: { displayName: user.displayName, photoURL: user.avatar },
  });

  const onSubmit = async (values) => {
    try {
      await updateUserProfile(values);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="max-w-3xl">
      <h1 className="text-3xl font-bold">Profile</h1>
      <div className="card mt-6 p-6">
        <div className="mb-6 flex items-center gap-4">
          <UserAvatar user={user} size="h-16 w-16" />
          <div><p className="font-semibold">{user.displayName}</p><p className="text-sm text-slate-500">{user.email}</p></div>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <label className="block text-sm font-medium">Display name<input className="input mt-1" {...register('displayName', { required: true })} /></label>
          <label className="block text-sm font-medium">Profile picture URL<input className="input mt-1" {...register('photoURL')} /></label>
          <button className="btn-primary" disabled={isSubmitting}><FiSave /> Save profile</button>
        </form>
      </div>
    </section>
  );
}
