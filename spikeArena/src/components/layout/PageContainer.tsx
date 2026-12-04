import { type ReactNode } from "react";

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export default function PageContainer({ children, className = "" }: PageContainerProps) {
  return (
    <main className={`max-w-[1280px] mx-auto px-6 py-5 ${className}`}>
      {children}
    </main>
  );
}
