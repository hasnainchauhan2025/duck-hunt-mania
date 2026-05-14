import Map "mo:core/Map";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Types "../types/challenge";

module {
  public type ChallengeDefinition = Types.ChallengeDefinition;
  public type Medal = Types.Medal;
  public type ChallengeMedalEntry = Types.ChallengeMedalEntry;

  let DEFINITIONS : [ChallengeDefinition] = [
    {
      id = 0;
      name = "Duck Blitz";
      description = "Shoot 50 ducks in 90 seconds";
      objectiveType = #shootCount;
      target = 50;
      timeLimitSeconds = 90;
      bronzeThreshold = 20;
      silverThreshold = 35;
      goldThreshold = 50;
    },
    {
      id = 1;
      name = "Golden Hunter";
      description = "Hit 10 golden ducks in 120 seconds";
      objectiveType = #shootCount;
      target = 10;
      timeLimitSeconds = 120;
      bronzeThreshold = 3;
      silverThreshold = 6;
      goldThreshold = 10;
    },
    {
      id = 2;
      name = "High Scorer";
      description = "Score 2000 points in 60 seconds";
      objectiveType = #scoreTarget;
      target = 2000;
      timeLimitSeconds = 60;
      bronzeThreshold = 500;
      silverThreshold = 1000;
      goldThreshold = 2000;
    },
    {
      id = 3;
      name = "Combo King";
      description = "Achieve a 8-hit combo in 90 seconds";
      objectiveType = #comboReach;
      target = 8;
      timeLimitSeconds = 90;
      bronzeThreshold = 3;
      silverThreshold = 5;
      goldThreshold = 8;
    },
    {
      id = 4;
      name = "Flawless Run";
      description = "Shoot 30 ducks without missing in 120 seconds";
      objectiveType = #accuracy;
      target = 30;
      timeLimitSeconds = 120;
      bronzeThreshold = 10;
      silverThreshold = 20;
      goldThreshold = 30;
    },
  ];

  /// Returns the 5 pre-built challenge definitions.
  public func getChallengeDefinitions() : [ChallengeDefinition] {
    DEFINITIONS
  };

  /// Compute medal from completion percentage.
  /// <50 = none, 50-74 = bronze, 75-99 = silver, 100+ = gold
  public func computeMedal(completionPct : Nat) : Medal {
    if (completionPct >= 100) #gold
    else if (completionPct >= 75) #silver
    else if (completionPct >= 50) #bronze
    else #none
  };

  func medalRank(medal : Medal) : Nat {
    switch (medal) {
      case (#none) 0;
      case (#bronze) 1;
      case (#silver) 2;
      case (#gold) 3;
    }
  };

  /// Submit a challenge result for a player. Returns the medal earned and whether it is an improvement.
  public func submitChallengeResult(
    challengeMedals : Map.Map<Principal, [ChallengeMedalEntry]>,
    caller : Principal,
    challengeId : Nat,
    score : Nat,
    completionPct : Nat,
    timeUsed : Nat,
  ) : { medal : Medal; isImprovement : Bool } {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous caller not allowed");
    };

    let medal = computeMedal(completionPct);
    let newEntry : ChallengeMedalEntry = {
      challengeId;
      medal;
      completionPct;
      timeUsed;
      score;
    };

    let existing = switch (challengeMedals.get(caller)) {
      case null [];
      case (?arr) arr;
    };

    // Find if there's already an entry for this challengeId
    let prevEntryOpt = existing.find(func(e : ChallengeMedalEntry) : Bool {
      e.challengeId == challengeId
    });

    let isImprovement = switch (prevEntryOpt) {
      case null true;
      case (?prev) medalRank(medal) > medalRank(prev.medal);
    };

    // Only store if improvement or new
    if (isImprovement) {
      // Replace or add the entry for this challengeId
      let updated = existing.filter(func(e : ChallengeMedalEntry) : Bool {
        e.challengeId != challengeId
      });
      let newArr = updated.concat([newEntry]);
      challengeMedals.add(caller, newArr);
    };

    { medal; isImprovement }
  };

  /// Return all challenge medals for a player.
  public func getChallengeMedals(
    challengeMedals : Map.Map<Principal, [ChallengeMedalEntry]>,
    player : Principal,
  ) : [ChallengeMedalEntry] {
    switch (challengeMedals.get(player)) {
      case null [];
      case (?arr) arr;
    }
  };
};
