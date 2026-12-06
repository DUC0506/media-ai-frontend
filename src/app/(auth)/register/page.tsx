import { Suspense } from 'react';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { RegisterForm } from '@/features/auth/components/register-form';

export default function RegisterPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <RegisterForm />
    </Suspense>
  );
}
