import Map "mo:core/Map";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Types "../types/daily";

module {
  public type DailyChallenge = Types.DailyChallenge;
  public type DailyMedal = Types.DailyMedal;
  public type DailyReward = Types.DailyReward;
  public type DailyHistoryEntry = Types.DailyHistoryEntry;
  public type DailyStatus = Types.DailyStatus;

  // 10 missions in the rotation pool
  let MISSION_POOL : [DailyChallenge] = [
    { id = 0; name = "Duck Hunter"; description = "Shoot 20 ducks in Classic Mode"; objectiveType = #shootCount; target = 20 },
    { id = 1; name = "Score Rush"; description = "Score 300 points in a single game"; objectiveType = #scoreTarget; target = 300 },
    { id = 2; name = "Combo Streak"; description = "Achieve a 5-hit combo"; objectiveType = #comboReach; target = 5 },
    { id = 3; name = "Survivor"; description = "Reach wave 3 in Survival Mode"; objectiveType = #survivalWave; target = 3 },
    { id = 4; name = "Sharp Eye"; description = "Achieve 80% accuracy in a game"; objectiveType = #accuracy; target = 80 },
    { id = 5; name = "Duck Massacre"; description = "Shoot 40 ducks in Classic Mode"; objectiveType = #shootCount; target = 40 },
    { id = 6; name = "Point Collector"; description = "Score 600 points in a single game"; objectiveType = #scoreTarget; target = 600 },
    { id = 7; name = "Combo Champion"; description = "Achieve a 8-hit combo"; objectiveType = #comboReach; target = 8 },
    { id = 8; name = "Wave Crusher"; description = "Reach wave 5 in Survival Mode"; objectiveType = #survivalWave; target = 5 },
    { id = 9; name = "Dead Eye"; description = "Achieve 90% accuracy in a game"; objectiveType = #accuracy; target = 90 },
  ];

  // Nanoseconds per day
  let NANOS_PER_DAY : Int = 86_400_000_000_000;

  /// Returns today's UTC date as YYYY-MM-DD string.
  public func todayUtcDate() : Text {
    let nowNs : Int = Time.now();
    let daysSinceEpoch : Int = nowNs / NANOS_PER_DAY;

    // Convert days since Unix epoch (1970-01-01) to a date
    // Using the algorithm: https://howardhinnant.github.io/date_algorithms.html
    let z : Int = daysSinceEpoch + 719468;
    let era : Int = (if (z >= 0) z else z - 146096) / 146097;
    let doe : Int = z - era * 146097;
    let yoe : Int = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y : Int = yoe + era * 400;
    let doy : Int = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp : Int = (5 * doy + 2) / 153;
    let d : Int = doy - (153 * mp + 2) / 5 + 1;
    let m : Int = if (mp < 10) mp + 3 else mp - 9;
    let year : Int = if (m <= 2) y + 1 else y;

    let yearStr = year.toText();
    let monthStr = if (m < 10) "0" # m.toText() else m.toText();
    let dayStr = if (d < 10) "0" # d.toText() else d.toText();

    yearStr # "-" # monthStr # "-" # dayStr
  };

  /// Returns today's daily challenge (rotates from pool of 10 based on UTC day index).
  public func getDailyChallenge() : DailyChallenge {
    let nowNs : Int = Time.now();
    let daysSinceEpoch : Int = nowNs / NANOS_PER_DAY;
    let idx = Int.abs(daysSinceEpoch) % 10;
    MISSION_POOL[idx]
  };

  /// Compute reward for a daily medal.
  public func computeReward(medal : DailyMedal) : DailyReward {
    switch (medal) {
      case (#none) 0;
      case (#bronze) 100;
      case (#silver) 300;
      case (#gold) 500;
    }
  };

  func computeDailyMedal(completionPct : Nat) : DailyMedal {
    if (completionPct >= 100) #gold
    else if (completionPct >= 75) #silver
    else if (completionPct >= 50) #bronze
    else #none
  };

  func medalDailyRank(medal : DailyMedal) : Nat {
    switch (medal) {
      case (#none) 0;
      case (#bronze) 1;
      case (#silver) 2;
      case (#gold) 3;
    }
  };

  /// Submit completion for today's daily challenge.
  /// Returns medal, reward, and whether this is the first completion today.
  public func submitDailyChallenge(
    dailyHistory : Map.Map<Principal, [DailyHistoryEntry]>,
    caller : Principal,
    completionPct : Nat,
  ) : { medal : DailyMedal; reward : DailyReward; isFirstCompletion : Bool } {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous caller not allowed");
    };

    let today = todayUtcDate();
    let challenge = getDailyChallenge();
    let medal = computeDailyMedal(completionPct);
    let reward = computeReward(medal);

    let history = switch (dailyHistory.get(caller)) {
      case null [];
      case (?arr) arr;
    };

    // Check if already completed today
    let todayEntry = history.find(func(e : DailyHistoryEntry) : Bool {
      e.date == today
    });

    switch (todayEntry) {
      case (?existing) {
        // Already completed today — only upgrade if better medal
        if (medalDailyRank(medal) > medalDailyRank(existing.medal)) {
          let extraReward : Nat = Int.abs((reward : Int) - (existing.reward : Int));
          let newEntry : DailyHistoryEntry = {
            date = today;
            challengeId = challenge.id;
            challengeName = challenge.name;
            medal;
            reward;
            completionPct;
            timestamp = Time.now();
          };
          let updated = history.filter(func(e : DailyHistoryEntry) : Bool { e.date != today });
          dailyHistory.add(caller, updated.concat([newEntry]));
          { medal; reward = extraReward; isFirstCompletion = false }
        } else {
          // No improvement — return current medal, no reward
          { medal = existing.medal; reward = 0; isFirstCompletion = false }
        }
      };
      case null {
        // First completion today
        let newEntry : DailyHistoryEntry = {
          date = today;
          challengeId = challenge.id;
          challengeName = challenge.name;
          medal;
          reward;
          completionPct;
          timestamp = Time.now();
        };
        dailyHistory.add(caller, history.concat([newEntry]));
        { medal; reward; isFirstCompletion = true }
      };
    }
  };

  /// Return last 7 days of daily challenge history for a player.
  public func getDailyChallengeHistory(
    dailyHistory : Map.Map<Principal, [DailyHistoryEntry]>,
    player : Principal,
  ) : [DailyHistoryEntry] {
    let history = switch (dailyHistory.get(player)) {
      case null [];
      case (?arr) arr;
    };
    // Sort descending by date (lexicographic works for YYYY-MM-DD), take last 7
    let sorted = history.sort(func(a : DailyHistoryEntry, b : DailyHistoryEntry) : { #less; #equal; #greater } {
      if (a.date > b.date) #less
      else if (a.date < b.date) #greater
      else #equal
    });
    if (sorted.size() <= 7) sorted
    else sorted.sliceToArray(0, 7)
  };

  /// Return today's completion status for a player.
  public func getDailyChallengeStatus(
    dailyHistory : Map.Map<Principal, [DailyHistoryEntry]>,
    player : Principal,
  ) : DailyStatus {
    let today = todayUtcDate();
    let history = switch (dailyHistory.get(player)) {
      case null [];
      case (?arr) arr;
    };
    switch (history.find(func(e : DailyHistoryEntry) : Bool { e.date == today })) {
      case null {
        { completed = false; medal = #none; completionPct = 0; reward = 0 }
      };
      case (?entry) {
        {
          completed = entry.medal != #none;
          medal = entry.medal;
          completionPct = entry.completionPct;
          reward = entry.reward;
        }
      };
    }
  };
};
