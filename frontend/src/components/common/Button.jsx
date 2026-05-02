import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.jsx';

const Button = ({ children, className, variant = 'primary', isLoading, ...props }) => {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'bg-transparent hover:bg-white/5 border-none text-slate-400 hover:text-white',
    danger: 'btn-danger',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'relative flex items-center justify-center gap-2 overflow-hidden',
        variants[variant],
        className
      )}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
      ) : (
        children
      )}
    </motion.button>
  );
};

export default Button;
