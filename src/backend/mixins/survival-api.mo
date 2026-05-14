import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import SurvivalTypes "../types/survival";
import SurvivalLib "../lib/survival";
import ProfileLib "../lib/profile";
import ProfileTypes "../types/profile";

mixin (
  survivalScores : Map.Map<Principal, SurvivalLib.SurvivalEntry>,
  survivalTopScores : List.List<SurvivalLib.SurvivalEntry>,
  survivalGamesPlayed : Map.Map<Principal, Nat>,
  displayNames : Map.Map<Principal, Text>,
  playerBadges : Map.Map<Principal, [ProfileLib.Badge]>,
  playerStats : Map.Map<Principal, ProfileLib.PlayerStats>,
) {
  /// Submit a survival run score for the authenticated player.
  public shared ({ caller }) func submitSurvivalScore(
    score : Nat,
    waveReached : Nat,
    duckHits : Nat,
    misses : Nat,
    peakCombo : Nat,
  ) : async SurvivalTypes.SubmitSurvivalResult {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to submit a score");
    };
    let result = SurvivalLib.submitSurvivalScore(
      survivalScores, survivalTopScores, survivalGamesPlayed, displayNames,
      caller, score, waveReached, duckHits, misses, peakCombo,
    );
    // Update stats and check achievements
    let statsEvent : ProfileTypes.AchievementEvent = #survivalEnd({ waveReached; score });
    ProfileLib.updatePlayerStats(playerStats, caller, statsEvent);
    ignore ProfileLib.checkAndUnlockAchievements(playerBadges, playerStats, caller, statsEvent);
    #ok(result)
  };

  /// Get the top-100 survival leaderboard ranked by wave reached (primary) then score (secondary).
  public query func getSurvivalLeaderboard() : async [SurvivalTypes.SurvivalLeaderboardEntry] {
    SurvivalLib.getSurvivalLeaderboard(survivalTopScores, displayNames)
  };

  /// Get personal best survival stats for a player.
  public query func getSurvivalPersonalBest(player : Principal) : async SurvivalTypes.SurvivalPersonalBest {
    SurvivalLib.getSurvivalPersonalBest(survivalScores, survivalGamesPlayed, player)
  };
};
