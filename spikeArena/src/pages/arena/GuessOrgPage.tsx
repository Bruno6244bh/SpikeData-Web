import GuessGame from "@/components/arena/guess/GuessGame";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";

export default function GuessOrgPage({ embedded = false }: { embedded?: boolean }) {
  const { t } = useLanguage();
  const s = t.arena.subpages;

  return (
    <GuessGame
      game="org"
      embedded={embedded}
      copy={{
        title: s.guessOrgTitle,
        intro: s.guessOrgIntro,
        search: s.guessOrgSearch,
        lost: s.guessOrgLost,
        noApi: s.guessOrgNoApi,
      }}
      imageUrl={getTeamLogoUrl}
      imageClassName="object-contain p-1.5"
    />
  );
}
