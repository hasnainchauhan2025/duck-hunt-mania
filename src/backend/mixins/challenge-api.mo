import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import ChallengeTypes "../types/challenge";
import ChallengeLib "../lib/challenge";
import ProfileLib "../lib/profile";
import ProfileTypes "../types/profile";

mixin (
  challengeMedals : Map.Map<Principal, [ChallengeLib.ChallengeMedalEntry]>,
  playerBadges : Map.Map<Principal, [ProfileLib.Badge]>,
  playerStats : Map.Map<Principal, ProfileLib.PlayerStats>,
) {
  /// Get all 5 challenge definitions.
  public query func getChallengeDefinitions() : async [ChallengeTypes.ChallengeDefinition] {
    ChallengeLib.getChallengeDefinitions()
  };

  /// Submit a challenge result for the authenticated player.
  public shared ({ caller }) func submitChallengeResult(
    challengeId : Nat,
    score : Nat,
    completionPct : Nat,
    timeUsed : Nat,
  ) : async ChallengeTypes.SubmitChallengeResult {
    if (caller.isAnonymous()) {
      return #err("Must be logged in to submit a challenge result");
    };
    let result = ChallengeLib.submitChallengeResult(challengeMedals, caller, challengeId, score, completionPct, timeUsed);
    // Update achievements for this challenge
    let event : ProfileTypes.AchievementEvent = #challengeComplete({ challengeId; medal = result.medal });
    ProfileLib.updatePlayerStats(playerStats, caller, event);
    ignore ProfileLib.checkAndUnlockAchievements(playerBadges, playerStats, caller, event);
    // Check challengeCompletionist badge: all 5 challenges with gold medals
    let allMedals = ChallengeLib.getChallengeMedals(challengeMedals, caller);
    let goldCount = allMedals.filter(func(e : ChallengeTypes.ChallengeMedalEntry) : Bool {
      e.medal == #gold
    }).size();
    if (goldCount == 5) {
      // Directly unlock the badge if not already earned
      let existingBadges = switch (playerBadges.get(caller)) {
        case null [];
        case (?arr) arr;
      };
      let alreadyHas = existingBadges.find(func(b : ProfileLib.Badge) : Bool {
        switch (b.id) { case (#challengeCompletionist) true; case _ false }
      }) != null;
      if (not alreadyHas) {
        let newBadge : ProfileLib.Badge = {
          id = #challengeCompletionist;
          name = "Challenge Completionist";
          description = "Earn gold medals on all 5 challenges";
          unlockedAt = ?Time.now();
        };
        playerBadges.add(caller, existingBadges.concat([newBadge]));
      };
    };
    #ok(result)
  };

  /// Get all challenge medals for a player.
  public query func getChallengeMedals(player : Principal) : async [ChallengeTypes.ChallengeMedalEntry] {
    ChallengeLib.getChallengeMedals(challengeMedals, player)
  };
};
