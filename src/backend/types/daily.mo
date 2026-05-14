import Time "mo:core/Time";

module {
  public type DailyObjectiveType = {
    #shootCount;
    #scoreTarget;
    #comboReach;
    #survivalWave;
    #accuracy;
  };

  public type DailyChallenge = {
    id : Nat;
    name : Text;
    description : Text;
    objectiveType : DailyObjectiveType;
    target : Nat;
  };

  public type DailyMedal = {
    #none;
    #bronze;
    #silver;
    #gold;
  };

  public type DailyReward = Nat; // bonus points awarded

  public type DailyHistoryEntry = {
    date : Text; // YYYY-MM-DD UTC
    challengeId : Nat;
    challengeName : Text;
    medal : DailyMedal;
    reward : DailyReward;
    completionPct : Nat;
    timestamp : Time.Time;
  };

  public type DailyStatus = {
    completed : Bool;
    medal : DailyMedal;
    completionPct : Nat;
    reward : DailyReward;
  };

  public type SubmitDailyResult = {
    #ok : { medal : DailyMedal; reward : DailyReward; isFirstCompletion : Bool };
    #err : Text;
  };
};
