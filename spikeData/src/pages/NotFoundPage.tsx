import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

interface NotFoundPageProps {
  title?: string;
  description?: string;
}

export default function NotFoundPage({
  title,
  description,
}: NotFoundPageProps) {
  const { t } = useLanguage();
  return (
    <Card variant="accent" padding="lg" className="p-10 text-center my-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary mb-2">404</p>
      <h1 className="font-display text-2xl font-bold text-white mb-3">
        {title ?? t.common.notFoundTitle}
      </h1>
      <p className="text-sm text-muted-fg max-w-md mx-auto mb-6">
        {description ?? t.common.notFoundDesc}
      </p>
      <Link to="/" className="inline-block no-underline">
        <Button variant="primary">{t.common.backToHome}</Button>
      </Link>
    </Card>
  );
}
