import GuessGame from "@/components/arena/guess/GuessGame";
import { useLanguage } from "@/context/LanguageContext";
import { getPlayerPhotoUrl } from "@/lib/assets";

export default function GuessPlayerPage() {
  const { t } = useLanguage();
  const s = t.arena.subpages;

  return (
    <GuessGame
      game="player"
      copy={{
        title: s.guessPlayerTitle,
        intro: s.guessPlayerIntro,
        search: s.guessPlayerSearch,
        lost: s.guessPlayerLost,
        noApi: s.guessPlayerNoApi,
      }}
      imageUrl={getPlayerPhotoUrl}
      imageClassName="object-cover object-top"
    />
  );
}
