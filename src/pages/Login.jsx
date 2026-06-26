import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiMail, FiLock } from 'react-icons/fi';
import AuthShell from '../components/auth/AuthShell.jsx';
import { loginWithEmail, loginWithGoogle } from '../services/authService.js';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const onSubmit = async (values) => {
    try {
      await loginWithEmail(values);
      toast.success('Welcome back');
      navigate(redirectTo);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const googleLogin = async () => {
    try {
      await loginWithGoogle();
      navigate(redirectTo);
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <AuthShell
      title="Log in"
      subtitle="Access your boards, tasks, comments, and team activity."
      footer={<span>New here? <Link className="font-semibold text-blue-600" to="/register">Create an account</Link></span>}
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <label className="block text-sm font-medium">Email<input className="input mt-1" type="email" autoComplete="email" {...register('email', { required: true })} /></label>
        <label className="block text-sm font-medium">Password<input className="input mt-1" type="password" autoComplete="current-password" {...register('password', { required: true })} /></label>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-slate-500"><input type="checkbox" className="rounded" /> Remember me</label>
          <Link to="/forgot-password" className="font-semibold text-blue-600">Forgot password?</Link>
        </div>
        <button className="btn-primary w-full" disabled={isSubmitting}><FiLock /> Log in</button>
      </form>
      <button onClick={googleLogin} className="btn-secondary mt-4 w-full"><FiMail /> Continue with Google</button>
    </AuthShell>
  );
}
