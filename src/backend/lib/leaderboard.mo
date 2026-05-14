import Map "mo:core/Map";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Types "../types/leaderboard";

module {
  public type ScoreEntry = Types.ScoreEntry;
  public type LeaderboardEntry = Types.LeaderboardEntry;

  let MAX_TOP_SCORES : Nat = 100;

  /// Submit or update a player's score. Returns whether this is a personal best and the new global rank.
  public func submitScore(
    scores : Map.Map<Principal, ScoreEntry>,
    topScores : List.List<ScoreEntry>,
    caller : Principal,
    score : Nat,
    duckHits : Nat,
    misses : Nat,
    peakCombo : Nat,
  ) : { isPersonalBest : Bool; rank : ?Nat } {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous caller not allowed");
    };

    let now = Time.now();
    let newEntry : ScoreEntry = {
      player = caller;
      score;
      timestamp = now;
      duckHits;
      misses;
      peakCombo;
    };

    // Check personal best
    let existing = scores.get(caller);
    let isPersonalBest = switch (existing) {
      case null true;
      case (?prev) score > prev.score;
    };

    if (isPersonalBest) {
      scores.add(caller, newEntry);

      // Update top scores list: remove old entry for this player, add new one, re-sort, trim to 100
      let withoutCaller = topScores.filter(func(e : ScoreEntry) : Bool {
        not Principal.equal(e.player, caller)
      });
      withoutCaller.add(newEntry);
      withoutCaller.sortInPlace(func(a : ScoreEntry, b : ScoreEntry) : { #less; #equal; #greater } {
        // descending by score
        if (a.score > b.score) #less
        else if (a.score < b.score) #greater
        else #equal
      });
      if (withoutCaller.size() > MAX_TOP_SCORES) {
        withoutCaller.truncate(MAX_TOP_SCORES);
      };
      // Sync topScores in place: clear and re-add
      topScores.clear();
      topScores.append(withoutCaller);
    };

    // Find rank (1-based position in topScores)
    let rank = topScores.findIndex(func(e : ScoreEntry) : Bool {
      Principal.equal(e.player, caller)
    });
    let rankOpt : ?Nat = switch (rank) {
      case null null;
      case (?idx) ?(idx + 1);
    };

    { isPersonalBest; rank = rankOpt };
  };

  /// Return the top 100 all-time high scores, ranked by score descending.
  public func getLeaderboard(
    topScores : List.List<ScoreEntry>,
    displayNames : Map.Map<Principal, Text>,
  ) : [LeaderboardEntry] {
    topScores.values()
      .enumerate()
      .map<(Nat, ScoreEntry), LeaderboardEntry>(func((idx, entry)) {
        {
          rank = idx + 1;
          player = entry.player;
          displayName = displayNames.get(entry.player);
          score = entry.score;
          timestamp = entry.timestamp;
          duckHits = entry.duckHits;
          misses = entry.misses;
          peakCombo = entry.peakCombo;
        }
      })
      .toArray()
  };

  /// Return the personal best score for a specific player.
  public func getPersonalBest(
    scores : Map.Map<Principal, ScoreEntry>,
    player : Principal,
  ) : ?ScoreEntry {
    scores.get(player)
  };

  /// Set or update the display name for a player.
  public func setDisplayName(
    displayNames : Map.Map<Principal, Text>,
    caller : Principal,
    name : Text,
  ) : () {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous caller not allowed");
    };
    let trimmed = name.trim(#predicate(func(c : Char) : Bool { c == ' ' }));
    if (trimmed.size() == 0 or trimmed.size() > 20) {
      Runtime.trap("Display name must be 1-20 characters");
    };
    displayNames.add(caller, trimmed);
  };

  /// Get the display name for a player.
  public func getDisplayName(
    displayNames : Map.Map<Principal, Text>,
    player : Principal,
  ) : ?Text {
    displayNames.get(player)
  };
};
