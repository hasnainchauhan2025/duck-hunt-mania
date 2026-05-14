import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Types "../types/profile";
import ChallengeTypes "../types/challenge";

module {
  public type BadgeId = Types.BadgeId;
  public type Badge = Types.Badge;
  public type PlayerStats = Types.PlayerStats;
  public type PlayerProfile = Types.PlayerProfile;
  public type AchievementEvent = Types.AchievementEvent;

  func badgeIdEqual(a : BadgeId, b : BadgeId) : Bool {
    switch (a, b) {
      case (#firstDuck, #firstDuck) true;
      case (#comboMaster, #comboMaster) true;
      case (#wave5Survivor, #wave5Survivor) true;
      case (#goldenCollector, #goldenCollector) true;
      case (#challengeCompletionist, #challengeCompletionist) true;
      case (#perfectAim, #perfectAim) true;
      case (#speedDemon, #speedDemon) true;
      case (#wealthHoarder, #wealthHoarder) true;
      case (#dailyGrind, #dailyGrind) true;
      case (#sharpshooter, #sharpshooter) true;
      case (#rareFind, #rareFind) true;
      case (#centuryClub, #centuryClub) true;
      case _ false;
    }
  };

  func badgeMeta(id : BadgeId) : { name : Text; description : Text } {
    switch (id) {
      case (#firstDuck) ({ name = "First Duck"; description = "Shoot your first duck" });
      case (#comboMaster) ({ name = "Combo Master"; description = "Achieve a 5x combo multiplier" });
      case (#wave5Survivor) ({ name = "Wave 5 Survivor"; description = "Survive to wave 5 in Survival Mode" });
      case (#goldenCollector) ({ name = "Golden Collector"; description = "Hit 5 golden ducks in total" });
      case (#challengeCompletionist) ({ name = "Challenge Completionist"; description = "Earn gold medals on all 5 challenges" });
      case (#perfectAim) ({ name = "Perfect Aim"; description = "Earn a gold medal on a challenge" });
      case (#speedDemon) ({ name = "Speed Demon"; description = "Earn a gold medal on challenge 1" });
      case (#wealthHoarder) ({ name = "Wealth Hoarder"; description = "Accumulate 1000 total points" });
      case (#dailyGrind) ({ name = "Daily Grind"; description = "Complete 7 daily challenges" });
      case (#sharpshooter) ({ name = "Sharpshooter"; description = "Achieve a 10-hit combo" });
      case (#rareFind) ({ name = "Rare Find"; description = "Hit your first golden duck" });
      case (#centuryClub) ({ name = "Century Club"; description = "Score 100+ points in a single game" });
    }
  };

  func emptyStats() : PlayerStats {
    {
      totalScore = 0;
      gamesPlayed = 0;
      classicGamesPlayed = 0;
      survivalGamesPlayed = 0;
      bestClassicScore = 0;
      bestSurvivalWave = 0;
      bestSurvivalScore = 0;
      peakComboEver = 0;
      totalDuckHits = 0;
      totalMisses = 0;
      goldenDucksHit = 0;
      dailyChallengesCompleted = 0;
    }
  };

  /// Update or initialise player stats after a game event.
  public func updatePlayerStats(
    playerStats : Map.Map<Principal, PlayerStats>,
    caller : Principal,
    event : AchievementEvent,
  ) : () {
    let s = switch (playerStats.get(caller)) {
      case null emptyStats();
      case (?existing) existing;
    };

    let updated : PlayerStats = switch (event) {
      case (#duckHit({ isGolden })) {
        {
          s with
          totalDuckHits = s.totalDuckHits + 1;
          goldenDucksHit = if (isGolden) s.goldenDucksHit + 1 else s.goldenDucksHit;
        }
      };
      case (#comboReached({ combo })) {
        { s with peakComboEver = if (combo > s.peakComboEver) combo else s.peakComboEver };
      };
      case (#gameEnd({ score; duckHits; misses; peakCombo; mode })) {
        let isClassic = mode == "classic";
        let isSurvival = mode == "survival";
        {
          s with
          totalScore = s.totalScore + score;
          gamesPlayed = s.gamesPlayed + 1;
          classicGamesPlayed = if (isClassic) s.classicGamesPlayed + 1 else s.classicGamesPlayed;
          survivalGamesPlayed = if (isSurvival) s.survivalGamesPlayed + 1 else s.survivalGamesPlayed;
          bestClassicScore = if (isClassic and score > s.bestClassicScore) score else s.bestClassicScore;
          totalDuckHits = s.totalDuckHits + duckHits;
          totalMisses = s.totalMisses + misses;
          peakComboEver = if (peakCombo > s.peakComboEver) peakCombo else s.peakComboEver;
        }
      };
      case (#survivalEnd({ waveReached; score })) {
        {
          s with
          bestSurvivalWave = if (waveReached > s.bestSurvivalWave) waveReached else s.bestSurvivalWave;
          bestSurvivalScore = if (score > s.bestSurvivalScore) score else s.bestSurvivalScore;
        }
      };
      case (#challengeComplete(_)) s;
      case (#dailyComplete({ count })) {
        { s with dailyChallengesCompleted = count };
      };
    };

    playerStats.add(caller, updated);
  };

  /// Evaluate an event and unlock any applicable badges. Returns newly unlocked badge ids.
  public func checkAndUnlockAchievements(
    playerBadges : Map.Map<Principal, [Badge]>,
    playerStats : Map.Map<Principal, PlayerStats>,
    caller : Principal,
    event : AchievementEvent,
  ) : [BadgeId] {
    let stats = switch (playerStats.get(caller)) {
      case null emptyStats();
      case (?s) s;
    };
    let existing = switch (playerBadges.get(caller)) {
      case null [];
      case (?arr) arr;
    };

    func alreadyHas(id : BadgeId) : Bool {
      existing.find(func(b : Badge) : Bool { badgeIdEqual(b.id, id) }) != null
    };

    func makeBadge(id : BadgeId) : Badge {
      let meta = badgeMeta(id);
      { id; name = meta.name; description = meta.description; unlockedAt = ?Time.now() }
    };

    // Determine which badges to check based on the event
    let candidates : [BadgeId] = switch (event) {
      case (#duckHit({ isGolden })) {
        let base : [BadgeId] = [#firstDuck];
        if (isGolden) base.concat([#rareFind]) else base
      };
      case (#comboReached({ combo })) {
        var ids : [BadgeId] = [];
        if (combo >= 5) ids := ids.concat([#comboMaster]);
        if (combo >= 10) ids := ids.concat([#sharpshooter]);
        ids
      };
      case (#gameEnd({ score; peakCombo; mode = _ })) {
        var ids : [BadgeId] = [];
        if (score >= 100) ids := ids.concat([#centuryClub]);
        if (stats.totalScore + score >= 1000) ids := ids.concat([#wealthHoarder]);
        if (peakCombo >= 5) ids := ids.concat([#comboMaster]);
        if (peakCombo >= 10) ids := ids.concat([#sharpshooter]);
        ids
      };
      case (#survivalEnd({ waveReached; score = _ })) {
        if (waveReached >= 5) [#wave5Survivor] else []
      };
      case (#challengeComplete({ challengeId; medal })) {
        var ids : [BadgeId] = [];
        if (medal == #gold) {
          ids := ids.concat([#perfectAim]);
          if (challengeId == 0) ids := ids.concat([#speedDemon]);
        };
        ids
      };
      case (#dailyComplete({ count })) {
        if (count >= 7) [#dailyGrind] else []
      };
    };

    // Also check golden duck collector from stats (accumulated across events)
    let goldenAfter = stats.goldenDucksHit + (switch (event) {
      case (#duckHit({ isGolden })) if (isGolden) 1 else 0;
      case _ 0;
    });
    let withGoldenCheck : [BadgeId] = if (goldenAfter >= 5) candidates.concat([#goldenCollector]) else candidates;

    // Filter to only newly unlocked
    let newlyUnlocked = withGoldenCheck.filter(func(id : BadgeId) : Bool { not alreadyHas(id) });

    // Deduplicate
    let deduped : [BadgeId] = newlyUnlocked.foldLeft<BadgeId, [BadgeId]>([], func(acc, id) {
      if (acc.find(func(x : BadgeId) : Bool { badgeIdEqual(x, id) }) != null) acc
      else acc.concat([id])
    });

    if (deduped.size() > 0) {
      let newBadges = deduped.map(func(id : BadgeId) : Badge { makeBadge(id) });
      playerBadges.add(caller, existing.concat(newBadges));
    };

    deduped
  };

  /// Return the composite player profile.
  public func getPlayerProfile(
    playerBadges : Map.Map<Principal, [Badge]>,
    playerStats : Map.Map<Principal, PlayerStats>,
    challengeMedals : Map.Map<Principal, [ChallengeTypes.ChallengeMedalEntry]>,
    displayNames : Map.Map<Principal, Text>,
    player : Principal,
  ) : PlayerProfile {
    let badges = switch (playerBadges.get(player)) {
      case null [];
      case (?arr) arr;
    };
    let stats = switch (playerStats.get(player)) {
      case null emptyStats();
      case (?s) s;
    };
    let medals = switch (challengeMedals.get(player)) {
      case null [];
      case (?arr) arr;
    };
    {
      player;
      displayName = displayNames.get(player);
      stats;
      badges;
      challengeMedals = medals;
    }
  };

  /// Return all earned badges for a player.
  public func getPlayerBadges(
    playerBadges : Map.Map<Principal, [Badge]>,
    player : Principal,
  ) : [Badge] {
    switch (playerBadges.get(player)) {
      case null [];
      case (?arr) arr;
    }
  };
};
