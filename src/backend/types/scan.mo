import Common "common";

module {
  public type RiskLevel = {
    #Low;
    #Medium;
    #High;
  };

  public type DetectionTechnique = {
    #LSB;
    #DCT;
    #Metadata;
    #PaletteBased;
    #SpreadSpectrum;
    #FileAppending;
  };

  public type DetectionResult = {
    technique : DetectionTechnique;
    confidence : Float;
    anomalyScore : Float;
    details : Text;
    suspiciousRegions : [(Nat, Nat, Nat, Nat)];
  };

  public type ScanLog = {
    id : Common.ScanId;
    imageHash : Text;
    filename : Text;
    timestamp : Common.Timestamp;
    riskLevel : RiskLevel;
    overallConfidence : Float;
    detections : [DetectionResult];
    aiExplanation : ?Text;
    previousHash : Text;
    chainIndex : Nat;
  };

  public type MitigationRecord = {
    scanId : Common.ScanId;
    technique : Text;
    appliedAt : Common.Timestamp;
    notes : Text;
  };

  public type GroqMessage = {
    role : Text;
    content : Text;
  };

  public type GroqRequest = {
    model : Text;
    messages : [GroqMessage];
    max_tokens : Nat;
  };

  public type GroqResponse = {
    #success : Text;
    #error : Text;
  };

  public type OpResult = {
    #ok : Text;
    #err : Text;
  };
};
