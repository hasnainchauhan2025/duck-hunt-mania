import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Types "../types/leaderboard";
import LeaderboardLib "../lib/leaderboard";
import ProfileLib "../lib/profile";
import ProfileTypes "../types/profile";

mixin (
  scores : Map.Map<Principal, LeaderboardLib.ScoreEntry>,
  topScores : List.List<LeaderboardLib.ScoreEntry>,
  displayNames : Map.Map<Principal, Text>,
  playerBadges : Map.Map<Principal, [ProfileLib.Badge]>,
  playerStats : Map.Map<Principal, ProfileLib.PlayerStats>,
) {
  /// Submit a score for the authenticated player after a game session.
  public shared ({ caller }) func submitScore(
    score : Nat,
    duckHits : Nat,
    misses : Nat,
    peakCombo : Nat,
  ) : async Types.SubmitScoreResult {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to submit a score");
    };
    let result = LeaderboardLib.submitScore(scores, topScores, caller, score, duckHits, misses, peakCombo);
    // Update stats and achievements
    let event : ProfileTypes.AchievementEvent = #gameEnd({
      score; duckHits; misses; peakCombo; mode = "classic"
    });
    ProfileLib.updatePlayerStats(playerStats, caller, event);
    ignore ProfileLib.checkAndUnlockAchievements(playerBadges, playerStats, caller, event);
    #ok(result)
  };

  /// Get the global top-100 leaderboard, ranked by score descending.
  public query func getLeaderboard() : async [Types.LeaderboardEntry] {
    LeaderboardLib.getLeaderboard(topScores, displayNames)
  };

  /// Get the personal best score entry for the authenticated player.
  public shared query ({ caller }) func getPersonalBest() : async ?Types.ScoreEntry {
    LeaderboardLib.getPersonalBest(scores, caller)
  };

  /// Set a display name for the authenticated player.
  public shared ({ caller }) func setDisplayName(name : Text) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Must be logged in to set a display name");
    };
    LeaderboardLib.setDisplayName(displayNames, caller, name)
  };

  /// Get the display name for any player by principal.
  public query func getDisplayName(player : Principal) : async ?Text {
    LeaderboardLib.getDisplayName(displayNames, player)
  };
};
