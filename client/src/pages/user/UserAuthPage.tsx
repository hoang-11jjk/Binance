import UserLogin from '../../components/forms/userLogin';
import UserRegister from '../../components/forms/userRegister';

type AuthMode = 'login' | 'register';

interface UserAuthPageProps {
  initialMode?: AuthMode;
}

export default function UserAuthPage({ initialMode = 'login' }: UserAuthPageProps) {
  return initialMode === 'login' ? <UserLogin /> : <UserRegister />;
}
