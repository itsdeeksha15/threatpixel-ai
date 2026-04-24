import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface MitigationRecord {
    appliedAt: Timestamp;
    scanId: ScanId;
    technique: string;
    notes: string;
}
export type ScanId = string;
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface ScanLog {
    id: ScanId;
    chainIndex: bigint;
    imageHash: string;
    detections: Array<DetectionResult>;
    overallConfidence: number;
    filename: string;
    aiExplanation?: string;
    timestamp: Timestamp;
    riskLevel: RiskLevel;
    previousHash: string;
}
export type OpResult = {
    __kind__: "ok";
    ok: string;
} | {
    __kind__: "err";
    err: string;
};
export type GroqResponse = {
    __kind__: "error";
    error: string;
} | {
    __kind__: "success";
    success: string;
};
export interface DetectionResult {
    anomalyScore: number;
    technique: DetectionTechnique;
    suspiciousRegions: Array<[bigint, bigint, bigint, bigint]>;
    details: string;
    confidence: number;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export enum DetectionTechnique {
    DCT = "DCT",
    LSB = "LSB",
    FileAppending = "FileAppending",
    Metadata = "Metadata",
    PaletteBased = "PaletteBased",
    SpreadSpectrum = "SpreadSpectrum"
}
export enum RiskLevel {
    Low = "Low",
    High = "High",
    Medium = "Medium"
}
export interface backendInterface {
    clearLogs(): Promise<void>;
    explainThreat(detectionSummary: string, riskLevel: string, techniques: string): Promise<GroqResponse>;
    getChainLength(): Promise<bigint>;
    getScanLog(id: ScanId): Promise<ScanLog | null>;
    getScanLogs(): Promise<Array<ScanLog>>;
    storeMitigation(record: MitigationRecord): Promise<OpResult>;
    storeScanLog(log: ScanLog): Promise<OpResult>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}
