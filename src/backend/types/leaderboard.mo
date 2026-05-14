import Time "mo:core/Time";

module {
  public type ScoreEntry = {
    player : Principal;
    score : Nat;
    timestamp : Time.Time;
    duckHits : Nat;
    misses : Nat;
    peakCombo : Nat;
  };

  public type LeaderboardEntry = {
    rank : Nat;
    player : Principal;
    displayName : ?Text;
    score : Nat;
    timestamp : Time.Time;
    duckHits : Nat;
    misses : Nat;
    peakCombo : Nat;
  };

  public type SubmitScoreResult = {
    #ok : { isPersonalBest : Bool; rank : ?Nat };
    #err : Text;
  };
};
