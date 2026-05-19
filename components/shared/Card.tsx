type CardProps = {
  children: React.ReactNode;
  className?: string;
  id?: string;
};

export default function Card({ children, className = "", id }: CardProps) {
  return (
    <div
      id={id}
      className={`rounded-2xl border border-neutral-800 bg-neutral-900 p-4 sm:p-5 md:p-6 ${className}`}
    >
      {children}
    </div>
  );
}
