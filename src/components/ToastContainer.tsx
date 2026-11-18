import { CheckCircle, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const icons = {
  success: <CheckCircle size={18} />,
  error:   <XCircle size={18} />,
  info:    <Info size={18} />,
  warning: <AlertTriangle size={18} />,
};

export default function ToastContainer() {
  const { notifications, removeNotification } = useAuth();

  return (
    <div className="nx-toast-container">
      {notifications.map(n => (
        <div key={n.id} className={`nx-toast ${n.type}${n.removing ? ' removing' : ''}`}>
          <span className="nx-toast-icon">{icons[n.type]}</span>
          <span style={{ flex: 1 }}>{n.message}</span>
          <button className="nx-toast-close" onClick={() => removeNotification(n.id)}>
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
