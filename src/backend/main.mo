import Map "mo:core/Map";
import List "mo:core/List";
import LeaderboardLib "lib/leaderboard";
import SurvivalLib "lib/survival";
import DailyLib "lib/daily";
import ProfileLib "lib/profile";
import ChallengeTypes "types/challenge";
import LeaderboardMixin "mixins/leaderboard-api";
import SurvivalMixin "mixins/survival-api";
import ChallengeMixin "mixins/challenge-api";
import DailyMixin "mixins/daily-api";
import ProfileMixin "mixins/profile-api";

actor {
  // Classic leaderboard state
  let scores = Map.empty<Principal, LeaderboardLib.ScoreEntry>();
  let topScores = List.empty<LeaderboardLib.ScoreEntry>();
  let displayNames = Map.empty<Principal, Text>();

  // Survival state
  let survivalScores = Map.empty<Principal, SurvivalLib.SurvivalEntry>();
  let survivalTopScores = List.empty<SurvivalLib.SurvivalEntry>();
  let survivalGamesPlayed = Map.empty<Principal, Nat>();

  // Challenge state
  let challengeMedals = Map.empty<Principal, [ChallengeTypes.ChallengeMedalEntry]>();

  // Daily challenge state
  let dailyHistory = Map.empty<Principal, [DailyLib.DailyHistoryEntry]>();

  // Profile & achievements state
  let playerBadges = Map.empty<Principal, [ProfileLib.Badge]>();
  let playerStats = Map.empty<Principal, ProfileLib.PlayerStats>();

  include LeaderboardMixin(scores, topScores, displayNames, playerBadges, playerStats);
  include SurvivalMixin(survivalScores, survivalTopScores, survivalGamesPlayed, displayNames, playerBadges, playerStats);
  include ChallengeMixin(challengeMedals, playerBadges, playerStats);
  include DailyMixin(dailyHistory, playerBadges, playerStats);
  include ProfileMixin(playerBadges, playerStats, challengeMedals, displayNames);
};
