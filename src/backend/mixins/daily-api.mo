import Map "mo:core/Map";
import Principal "mo:core/Principal";
import DailyTypes "../types/daily";
import DailyLib "../lib/daily";
import ProfileLib "../lib/profile";
import ProfileTypes "../types/profile";

mixin (
  dailyHistory : Map.Map<Principal, [DailyLib.DailyHistoryEntry]>,
  playerBadges : Map.Map<Principal, [ProfileLib.Badge]>,
  playerStats : Map.Map<Principal, ProfileLib.PlayerStats>,
) {
  /// Get today's daily challenge definition.
  public query func getDailyChallenge() : async DailyTypes.DailyChallenge {
    DailyLib.getDailyChallenge()
  };

  /// Submit completion of today's daily challenge for the authenticated player.
  public shared ({ caller }) func submitDailyChallenge(
    completionPct : Nat,
  ) : async DailyTypes.SubmitDailyResult {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to submit daily challenge");
    };
    let result = DailyLib.submitDailyChallenge(dailyHistory, caller, completionPct);
    if (result.isFirstCompletion) {
      // Count total daily completions for achievement check
      let history = DailyLib.getDailyChallengeHistory(dailyHistory, caller);
      let completedCount = history.filter(func(e : DailyLib.DailyHistoryEntry) : Bool {
        e.medal != #none
      }).size();
      let event : ProfileTypes.AchievementEvent = #dailyComplete({ count = completedCount });
      ProfileLib.updatePlayerStats(playerStats, caller, event);
      ignore ProfileLib.checkAndUnlockAchievements(playerBadges, playerStats, caller, event);
    };
    #ok(result)
  };

  /// Get last 7 days of daily challenge history for a player.
  public query func getDailyChallengeHistory(player : Principal) : async [DailyTypes.DailyHistoryEntry] {
    DailyLib.getDailyChallengeHistory(dailyHistory, player)
  };

  /// Get today's daily challenge completion status for a player.
  public query func getDailyChallengeStatus(player : Principal) : async DailyTypes.DailyStatus {
    DailyLib.getDailyChallengeStatus(dailyHistory, player)
  };
};
