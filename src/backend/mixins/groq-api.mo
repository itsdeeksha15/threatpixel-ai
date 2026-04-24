import OutCall "mo:caffeineai-http-outcalls/outcall";
import Types "../types/scan";
import GroqLib "../lib/groq";

mixin () {
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input)
  };

  public func explainThreat(
    detectionSummary : Text,
    riskLevel : Text,
    techniques : Text,
  ) : async Types.GroqResponse {
    await GroqLib.callGroqApi(transform, "", detectionSummary, riskLevel, techniques)
  };
};
