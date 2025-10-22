import { useNavigate } from 'react-router-dom';
import GoldUpload from '../../components/Customer/GoldUpload';

export default function GoldItemsPage() {
  const navigate = useNavigate();
  return (
    <GoldUpload onComplete={(goldData) => navigate('/customer/apply-loan', { state: { goldData } })} />
  );
}
