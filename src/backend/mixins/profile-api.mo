import Map "mo:core/Map";
import Principal "mo:core/Principal";
import ProfileTypes "../types/profile";
import ChallengeTypes "../types/challenge";
import ProfileLib "../lib/profile";

mixin (
  playerBadges : Map.Map<Principal, [ProfileLib.Badge]>,
  playerStats : Map.Map<Principal, ProfileLib.PlayerStats>,
  challengeMedals : Map.Map<Principal, [ChallengeTypes.ChallengeMedalEntry]>,
  displayNames : Map.Map<Principal, Text>,
) {
  /// Evaluate an event and unlock applicable achievements for the authenticated player.
  public shared ({ caller }) func checkAndUnlockAchievements(
    event : ProfileTypes.AchievementEvent,
  ) : async [ProfileTypes.BadgeId] {
    if (caller.isAnonymous()) {
      return [];
    };
    ProfileLib.updatePlayerStats(playerStats, caller, event);
    ProfileLib.checkAndUnlockAchievements(playerBadges, playerStats, caller, event)
  };

  /// Get the composite player profile for any player.
  public query func getPlayerProfile(player : Principal) : async ProfileTypes.PlayerProfile {
    ProfileLib.getPlayerProfile(playerBadges, playerStats, challengeMedals, displayNames, player)
  };

  /// Get all earned badges for a player.
  public query func getPlayerBadges(player : Principal) : async [ProfileTypes.Badge] {
    ProfileLib.getPlayerBadges(playerBadges, player)
  };
};
