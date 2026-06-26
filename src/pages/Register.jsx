import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiUserPlus } from 'react-icons/fi';
import AuthShell from '../components/auth/AuthShell.jsx';
import { registerWithEmail } from '../services/authService.js';

export default function Register() {
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { isSubmitting } } = useForm();

  const onSubmit = async (values) => {
    if (values.password !== values.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      await registerWithEmail(values);
      toast.success('Account created');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Start a workspace and invite your team in minutes."
      footer={<span>Already registered? <Link className="font-semibold text-blue-600" to="/login">Log in</Link></span>}
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <label className="block text-sm font-medium">Name<input className="input mt-1" {...register('name', { required: true })} /></label>
        <label className="block text-sm font-medium">Email<input className="input mt-1" type="email" {...register('email', { required: true })} /></label>
        <label className="block text-sm font-medium">Password<input className="input mt-1" type="password" {...register('password', { required: true, minLength: 6 })} /></label>
        <label className="block text-sm font-medium">Confirm password<input className="input mt-1" type="password" {...register('confirmPassword', { required: true, validate: (value) => value === watch('password') })} /></label>
        <button className="btn-primary w-full" disabled={isSubmitting}><FiUserPlus /> Create account</button>
      </form>
    </AuthShell>
  );
}
