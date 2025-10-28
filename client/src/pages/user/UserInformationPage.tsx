import ProfileForm from '../../components/features/user/Information/components/ProfileForm/ProfileForm';
import SetBudget from '../../components/features/user/Information/components/SetBudget/SetBudget';

const UserInformationPage = () => {
  return (
    <div>
      <div className='my-3'>
        <SetBudget />
      </div>
      <div>
        <ProfileForm />
      </div>
    </div>
  );
};

export default UserInformationPage;
