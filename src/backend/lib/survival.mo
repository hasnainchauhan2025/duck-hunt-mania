import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Types "../types/survival";

module {
  public type SurvivalEntry = Types.SurvivalEntry;
  public type SurvivalLeaderboardEntry = Types.SurvivalLeaderboardEntry;
  public type SurvivalPersonalBest = Types.SurvivalPersonalBest;

  let MAX_TOP_SURVIVAL : Nat = 100;

  /// Submit a survival score. Sorts by wave first, score second. Returns whether it is a personal best and new rank.
  public func submitSurvivalScore(
    survivalScores : Map.Map<Principal, SurvivalEntry>,
    survivalTopScores : List.List<SurvivalEntry>,
    survivalGamesPlayed : Map.Map<Principal, Nat>,
    _displayNames : Map.Map<Principal, Text>,
    caller : Principal,
    score : Nat,
    waveReached : Nat,
    duckHits : Nat,
    misses : Nat,
    peakCombo : Nat,
  ) : { isPersonalBest : Bool; rank : ?Nat } {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous caller not allowed");
    };

    let now = Time.now();
    let newEntry : SurvivalEntry = {
      player = caller;
      waveReached;
      score;
      timestamp = now;
      duckHits;
      misses;
      peakCombo;
    };

    // Increment games played
    let prevPlayed = switch (survivalGamesPlayed.get(caller)) {
      case null 0;
      case (?n) n;
    };
    survivalGamesPlayed.add(caller, prevPlayed + 1);

    // Check personal best: wave first, then score
    let existing = survivalScores.get(caller);
    let isPersonalBest = switch (existing) {
      case null true;
      case (?prev) {
        if (waveReached > prev.waveReached) true
        else if (waveReached == prev.waveReached and score > prev.score) true
        else false
      };
    };

    if (isPersonalBest) {
      survivalScores.add(caller, newEntry);

      // Rebuild top scores: remove old entry for caller, add new, re-sort, trim to 100
      let withoutCaller = survivalTopScores.filter(func(e : SurvivalEntry) : Bool {
        not Principal.equal(e.player, caller)
      });
      withoutCaller.add(newEntry);
      withoutCaller.sortInPlace(func(a : SurvivalEntry, b : SurvivalEntry) : { #less; #equal; #greater } {
        // descending by wave, then descending by score
        if (a.waveReached > b.waveReached) #less
        else if (a.waveReached < b.waveReached) #greater
        else if (a.score > b.score) #less
        else if (a.score < b.score) #greater
        else #equal
      });
      if (withoutCaller.size() > MAX_TOP_SURVIVAL) {
        withoutCaller.truncate(MAX_TOP_SURVIVAL);
      };
      survivalTopScores.clear();
      survivalTopScores.append(withoutCaller);
    };

    // Find rank (1-based)
    let rankOpt = switch (survivalTopScores.findIndex(func(e : SurvivalEntry) : Bool {
      Principal.equal(e.player, caller)
    })) {
      case null null;
      case (?idx) ?(idx + 1);
    };

    { isPersonalBest; rank = rankOpt };
  };

  /// Return the top 100 survival leaderboard ranked by wave (primary) then score (secondary).
  public func getSurvivalLeaderboard(
    survivalTopScores : List.List<SurvivalEntry>,
    displayNames : Map.Map<Principal, Text>,
  ) : [SurvivalLeaderboardEntry] {
    survivalTopScores.values()
      .enumerate()
      .map<(Nat, SurvivalEntry), SurvivalLeaderboardEntry>(func((idx, entry)) {
        {
          rank = idx + 1;
          player = entry.player;
          displayName = displayNames.get(entry.player);
          waveReached = entry.waveReached;
          score = entry.score;
          timestamp = entry.timestamp;
          duckHits = entry.duckHits;
          misses = entry.misses;
          peakCombo = entry.peakCombo;
        }
      })
      .toArray()
  };

  /// Return personal best survival stats for a player.
  public func getSurvivalPersonalBest(
    survivalScores : Map.Map<Principal, SurvivalEntry>,
    survivalGamesPlayed : Map.Map<Principal, Nat>,
    player : Principal,
  ) : SurvivalPersonalBest {
    let entry = survivalScores.get(player);
    let gamesPlayed = switch (survivalGamesPlayed.get(player)) {
      case null 0;
      case (?n) n;
    };
    let bestWave = switch (entry) {
      case null 0;
      case (?e) e.waveReached;
    };
    let bestScore = switch (entry) {
      case null 0;
      case (?e) e.score;
    };
    { bestWave; bestScore; gamesPlayed; entry };
  };
};
