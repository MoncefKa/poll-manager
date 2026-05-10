import { AuthForm } from '../components/auth/AuthForm';
import { AuthLayout } from '../components/layout/AuthLayout';

export function AuthPage() {
  return (
    <AuthLayout>
      <AuthForm />
    </AuthLayout>
  );
}
