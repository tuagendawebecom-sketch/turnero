type ContainerProps = {
  children: React.ReactNode;
  className?: string;
};

export default function Container({
  children,
  className = "",
}: ContainerProps) {
  return (
    <div className={`mx-auto max-w-6xl px-4 sm:px-5 md:px-6 ${className}`}>
      {children}
    </div>
  );
}