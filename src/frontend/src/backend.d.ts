import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface LeaderboardEntry {
    displayName?: string;
    player: Principal;
    peakCombo: bigint;
    rank: bigint;
    misses: bigint;
    score: bigint;
    timestamp: Time;
    duckHits: bigint;
}
export interface DailyHistoryEntry {
    medal: DailyMedal;
    reward: DailyReward;
    completionPct: bigint;
    date: string;
    challengeId: bigint;
    challengeName: string;
    timestamp: Time;
}
export type Time = bigint;
export interface SurvivalPersonalBest {
    gamesPlayed: bigint;
    bestWave: bigint;
    bestScore: bigint;
    entry?: SurvivalEntry;
}
export interface ScoreEntry {
    player: Principal;
    peakCombo: bigint;
    misses: bigint;
    score: bigint;
    timestamp: Time;
    duckHits: bigint;
}
export interface SurvivalLeaderboardEntry {
    displayName?: string;
    player: Principal;
    peakCombo: bigint;
    rank: bigint;
    misses: bigint;
    waveReached: bigint;
    score: bigint;
    timestamp: Time;
    duckHits: bigint;
}
export interface PlayerProfile {
    displayName?: string;
    player: Principal;
    badges: Array<Badge>;
    challengeMedals: Array<ChallengeMedalEntry>;
    stats: PlayerStats;
}
export type DailyReward = bigint;
export type AchievementEvent = {
    __kind__: "dailyComplete";
    dailyComplete: {
        count: bigint;
    };
} | {
    __kind__: "duckHit";
    duckHit: {
        isGolden: boolean;
    };
} | {
    __kind__: "survivalEnd";
    survivalEnd: {
        waveReached: bigint;
        score: bigint;
    };
} | {
    __kind__: "gameEnd";
    gameEnd: {
        peakCombo: bigint;
        mode: string;
        misses: bigint;
        score: bigint;
        duckHits: bigint;
    };
} | {
    __kind__: "comboReached";
    comboReached: {
        combo: bigint;
    };
} | {
    __kind__: "challengeComplete";
    challengeComplete: {
        medal: Medal;
        challengeId: bigint;
    };
};
export interface DailyStatus {
    medal: DailyMedal;
    reward: DailyReward;
    completionPct: bigint;
    completed: boolean;
}
export type SubmitChallengeResult = {
    __kind__: "ok";
    ok: {
        medal: Medal;
        isImprovement: boolean;
    };
} | {
    __kind__: "err";
    err: string;
};
export interface Badge {
    id: BadgeId;
    unlockedAt?: Time;
    name: string;
    description: string;
}
export type SubmitSurvivalResult = {
    __kind__: "ok";
    ok: {
        rank?: bigint;
        isPersonalBest: boolean;
    };
} | {
    __kind__: "err";
    err: string;
};
export interface DailyChallenge {
    id: bigint;
    name: string;
    description: string;
    target: bigint;
    objectiveType: DailyObjectiveType;
}
export type SubmitDailyResult = {
    __kind__: "ok";
    ok: {
        medal: DailyMedal;
        reward: DailyReward;
        isFirstCompletion: boolean;
    };
} | {
    __kind__: "err";
    err: string;
};
export interface SurvivalEntry {
    player: Principal;
    peakCombo: bigint;
    misses: bigint;
    waveReached: bigint;
    score: bigint;
    timestamp: Time;
    duckHits: bigint;
}
export type SubmitScoreResult = {
    __kind__: "ok";
    ok: {
        rank?: bigint;
        isPersonalBest: boolean;
    };
} | {
    __kind__: "err";
    err: string;
};
export interface ChallengeMedalEntry {
    medal: Medal;
    completionPct: bigint;
    score: bigint;
    challengeId: bigint;
    timeUsed: bigint;
}
export interface ChallengeDefinition {
    id: bigint;
    name: string;
    bronzeThreshold: bigint;
    description: string;
    target: bigint;
    timeLimitSeconds: bigint;
    objectiveType: ObjectiveType;
    silverThreshold: bigint;
    goldThreshold: bigint;
}
export interface PlayerStats {
    totalMisses: bigint;
    gamesPlayed: bigint;
    classicGamesPlayed: bigint;
    bestSurvivalScore: bigint;
    totalScore: bigint;
    peakComboEver: bigint;
    bestClassicScore: bigint;
    goldenDucksHit: bigint;
    survivalGamesPlayed: bigint;
    dailyChallengesCompleted: bigint;
    totalDuckHits: bigint;
    bestSurvivalWave: bigint;
}
export enum BadgeId {
    speedDemon = "speedDemon",
    goldenCollector = "goldenCollector",
    perfectAim = "perfectAim",
    rareFind = "rareFind",
    sharpshooter = "sharpshooter",
    wealthHoarder = "wealthHoarder",
    dailyGrind = "dailyGrind",
    wave5Survivor = "wave5Survivor",
    challengeCompletionist = "challengeCompletionist",
    centuryClub = "centuryClub",
    comboMaster = "comboMaster",
    firstDuck = "firstDuck"
}
export enum DailyMedal {
    bronze = "bronze",
    gold = "gold",
    none = "none",
    silver = "silver"
}
export enum DailyObjectiveType {
    survivalWave = "survivalWave",
    shootCount = "shootCount",
    scoreTarget = "scoreTarget",
    comboReach = "comboReach",
    accuracy = "accuracy"
}
export enum ObjectiveType {
    shootCount = "shootCount",
    timeLimit = "timeLimit",
    scoreTarget = "scoreTarget",
    comboReach = "comboReach",
    accuracy = "accuracy"
}
export interface backendInterface {
    checkAndUnlockAchievements(event: AchievementEvent): Promise<Array<BadgeId>>;
    getChallengeDefinitions(): Promise<Array<ChallengeDefinition>>;
    getChallengeMedals(player: Principal): Promise<Array<ChallengeMedalEntry>>;
    getDailyChallenge(): Promise<DailyChallenge>;
    getDailyChallengeHistory(player: Principal): Promise<Array<DailyHistoryEntry>>;
    getDailyChallengeStatus(player: Principal): Promise<DailyStatus>;
    getDisplayName(player: Principal): Promise<string | null>;
    getLeaderboard(): Promise<Array<LeaderboardEntry>>;
    getPersonalBest(): Promise<ScoreEntry | null>;
    getPlayerBadges(player: Principal): Promise<Array<Badge>>;
    getPlayerProfile(player: Principal): Promise<PlayerProfile>;
    getSurvivalLeaderboard(): Promise<Array<SurvivalLeaderboardEntry>>;
    getSurvivalPersonalBest(player: Principal): Promise<SurvivalPersonalBest>;
    setDisplayName(name: string): Promise<void>;
    submitChallengeResult(challengeId: bigint, score: bigint, completionPct: bigint, timeUsed: bigint): Promise<SubmitChallengeResult>;
    submitDailyChallenge(completionPct: bigint): Promise<SubmitDailyResult>;
    submitScore(score: bigint, duckHits: bigint, misses: bigint, peakCombo: bigint): Promise<SubmitScoreResult>;
    submitSurvivalScore(score: bigint, waveReached: bigint, duckHits: bigint, misses: bigint, peakCombo: bigint): Promise<SubmitSurvivalResult>;
}
