import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { AuthProvider } from "@/context/AuthContext";
import { CAREER_STORAGE_KEY } from "@/api/hooks/useGuessCareer";
import { addDays, todayBrt } from "@/lib/daily";
import { createWrapper } from "@/test/render";
import { server } from "@/test/server";
import GuessCareerPage from "./GuessCareerPage";

describe("GuessCareerPage archive", () => {
  beforeEach(() => localStorage.clear());

  it("plays a past day without touching today's saved game", async () => {
    const day = addDays(todayBrt(), -1);
    const saved = JSON.stringify({
      totalPoints: 100,
      wins: 1,
      gamesPlayed: 1,
      streak: 1,
      lastWonDate: todayBrt(),
      daily: { challengeId: "guess-career-today", results: [], pointsAwarded: 100 },
    });
    localStorage.setItem(CAREER_STORAGE_KEY, saved);
    let requested: string | null = null;
    server.use(
      http.get("*/api/v1/auth/me", () => new HttpResponse(null, { status: 401 })),
      http.get("*/api/v1/arena/guess-career/daily", ({ request }) => {
        requested = new URL(request.url).searchParams.get("date");
        return HttpResponse.json({
          challengeId: `guess-career-${day}`,
          date: day,
          maxTries: 4,
          orgs: [],
          candidates: [{ id: 1, name: "alfa" }],
        });
      }),
      http.post("*/api/v1/arena/guess-career/guess", () =>
        HttpResponse.json({ correct: true, pointsAwarded: 100, guess: { id: 1, name: "alfa" }, hints: {} })
      )
    );

    const Wrapper = createWrapper(`/guess-career?date=${day}`);
    render(
      <Wrapper>
        <AuthProvider>
          <GuessCareerPage />
        </AuthProvider>
      </Wrapper>
    );

    const input = await screen.findByRole("combobox");
    fireEvent.change(input, { target: { value: "alf" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      const history = JSON.parse(localStorage.getItem("spikedata_daily_history_v1") ?? "[]");
      expect(history).toMatchObject([{ game: "guess-career", date: day, late: true }]);
    });
    expect(requested).toBe(day);
    expect(localStorage.getItem(CAREER_STORAGE_KEY)).toBe(saved);
  });
});
