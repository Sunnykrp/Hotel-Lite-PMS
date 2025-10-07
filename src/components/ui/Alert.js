// Alert/notification component
import clsx from 'clsx';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

export default function Alert({ 
  type = 'info', 
  title, 
  message, 
  dismissible = false, 
  onDismiss,
  className = '' 
}) {
  const types = {
    success: {
      container: 'bg-green-50 border-green-200 text-green-800',
      icon: CheckCircle,
      iconColor: 'text-green-400'
    },
    error: {
      container: 'bg-red-50 border-red-200 text-red-800',
      icon: XCircle,
      iconColor: 'text-red-400'
    },
    warning: {
      container: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      icon: AlertTriangle,
      iconColor: 'text-yellow-400'
    },
    info: {
      container: 'bg-blue-50 border-blue-200 text-blue-800',
      icon: Info,
      iconColor: 'text-blue-400'
    }
  };

  const config = types[type];
  const Icon = config.icon;

  return (
    <div className={clsx('border rounded-md p-4', config.container, className)}>
      <div className="flex">
        <Icon className={clsx('w-5 h-5 mt-0.5 mr-3', config.iconColor)} />
        <div className="flex-1">
          {title && (
            <h3 className="text-sm font-medium mb-1">{title}</h3>
          )}
          <div className="text-sm">{message}</div>
        </div>
        {dismissible && (
          <button
            type="button"
            className={clsx('ml-3 -mx-1.5 -my-1.5 rounded-md p-1.5 hover:bg-opacity-20', config.iconColor)}
            onClick={onDismiss}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}