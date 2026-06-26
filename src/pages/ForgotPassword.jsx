import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import AuthShell from '../components/auth/AuthShell.jsx';
import { resetPassword } from '../services/authService.js';

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();

  const onSubmit = async ({ email }) => {
    try {
      await resetPassword(email);
      toast.success('Password reset email sent');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <AuthShell
      title="Reset password"
      subtitle="Enter your email and Firebase will send password reset instructions."
      footer={<Link className="font-semibold text-blue-600" to="/login">Back to login</Link>}
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <label className="block text-sm font-medium">Email<input className="input mt-1" type="email" {...register('email', { required: true })} /></label>
        <button className="btn-primary w-full" disabled={isSubmitting}>Send reset link</button>
      </form>
    </AuthShell>
  );
}
