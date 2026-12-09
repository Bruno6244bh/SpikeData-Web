import { type ReactNode } from "react";

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export default function PageContainer({ children, className = "" }: PageContainerProps) {
  return (
    <main className={`max-w-[1480px] mx-auto px-3 sm:px-5 lg:px-6 py-3 sm:py-4 lg:py-5 ${className}`}>
      {children}
    </main>
  );
}
