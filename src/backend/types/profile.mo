import Time "mo:core/Time";
import ChallengeTypes "challenge";

module {
  public type BadgeId = {
    #firstDuck;
    #comboMaster;
    #wave5Survivor;
    #goldenCollector;
    #challengeCompletionist;
    #perfectAim;
    #speedDemon;
    #wealthHoarder;
    #dailyGrind;
    #sharpshooter;
    #rareFind;
    #centuryClub;
  };

  public type Badge = {
    id : BadgeId;
    name : Text;
    description : Text;
    unlockedAt : ?Time.Time;
  };

  public type PlayerStats = {
    totalScore : Nat;
    gamesPlayed : Nat;
    classicGamesPlayed : Nat;
    survivalGamesPlayed : Nat;
    bestClassicScore : Nat;
    bestSurvivalWave : Nat;
    bestSurvivalScore : Nat;
    peakComboEver : Nat;
    totalDuckHits : Nat;
    totalMisses : Nat;
    goldenDucksHit : Nat;
    dailyChallengesCompleted : Nat;
  };

  public type PlayerProfile = {
    player : Principal;
    displayName : ?Text;
    stats : PlayerStats;
    badges : [Badge];
    challengeMedals : [ChallengeTypes.ChallengeMedalEntry];
  };

  // Lightweight event data passed to achievement checker
  public type AchievementEvent = {
    #duckHit : { isGolden : Bool };
    #comboReached : { combo : Nat };
    #gameEnd : {
      score : Nat;
      duckHits : Nat;
      misses : Nat;
      peakCombo : Nat;
      mode : Text;
    };
    #survivalEnd : { waveReached : Nat; score : Nat };
    #challengeComplete : { challengeId : Nat; medal : ChallengeTypes.Medal };
    #dailyComplete : { count : Nat };
  };
};
