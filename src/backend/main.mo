import List "mo:core/List";
import ScanLib "lib/scan";
import ScanApiMixin "mixins/scan-api";
import GroqApiMixin "mixins/groq-api";
import Types "types/scan";

actor {
  let scanLogs = List.empty<Types.ScanLog>();
  let mitigations = List.empty<Types.MitigationRecord>();

  let state : ScanLib.State = { scanLogs; mitigations };

  include ScanApiMixin(state);
  include GroqApiMixin();
};
