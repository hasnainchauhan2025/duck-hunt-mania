import Time "mo:core/Time";

module {
  public type SurvivalEntry = {
    player : Principal;
    waveReached : Nat;
    score : Nat;
    timestamp : Time.Time;
    duckHits : Nat;
    misses : Nat;
    peakCombo : Nat;
  };

  public type SurvivalLeaderboardEntry = {
    rank : Nat;
    player : Principal;
    displayName : ?Text;
    waveReached : Nat;
    score : Nat;
    timestamp : Time.Time;
    duckHits : Nat;
    misses : Nat;
    peakCombo : Nat;
  };

  public type SurvivalPersonalBest = {
    bestWave : Nat;
    bestScore : Nat;
    gamesPlayed : Nat;
    entry : ?SurvivalEntry;
  };

  public type SubmitSurvivalResult = {
    #ok : { isPersonalBest : Bool; rank : ?Nat };
    #err : Text;
  };
};
