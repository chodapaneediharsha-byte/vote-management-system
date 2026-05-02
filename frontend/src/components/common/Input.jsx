import { cn } from '../../utils/cn.jsx';

const Input = ({ label, error, className, ...props }) => {
  return (
    <div className={cn("space-y-1 w-full", className)}>
      {label && <label className="label-text">{label}</label>}
      <input
        className={cn(
          "input-field",
          error && "border-red-500/50 focus:ring-red-500/20 focus:border-red-500"
        )}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-400 mt-1 ml-1 animate-in fade-in slide-in-from-top-1">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
