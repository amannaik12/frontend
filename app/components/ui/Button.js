export default function Button({ children, onClick, variant = 'primary', className = '' }) {
  const base = "inline-flex items-center justify-center px-4 py-2 rounded-md font-medium";
  const styles = variant === 'primary'
    ? "bg-primary text-white hover:opacity-95"
    : "bg-gray-100 text-gray-800";

  return (
    <button className={`${base} ${styles} ${className}`} onClick={onClick}>
      {children}
    </button>
  )
}
