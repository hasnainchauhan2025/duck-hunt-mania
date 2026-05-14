module {
  public type ObjectiveType = {
    #shootCount;   // shoot N ducks total
    #accuracy;     // achieve N% accuracy
    #scoreTarget;  // reach N points
    #comboReach;   // reach N combo multiplier
    #timeLimit;    // complete in N seconds
  };

  public type ChallengeDefinition = {
    id : Nat;
    name : Text;
    description : Text;
    objectiveType : ObjectiveType;
    target : Nat;
    timeLimitSeconds : Nat;
    bronzeThreshold : Nat;
    silverThreshold : Nat;
    goldThreshold : Nat;
  };

  public type Medal = {
    #none;
    #bronze;
    #silver;
    #gold;
  };

  public type ChallengeMedalEntry = {
    challengeId : Nat;
    medal : Medal;
    completionPct : Nat;
    timeUsed : Nat;
    score : Nat;
  };

  public type SubmitChallengeResult = {
    #ok : { medal : Medal; isImprovement : Bool };
    #err : Text;
  };
};
