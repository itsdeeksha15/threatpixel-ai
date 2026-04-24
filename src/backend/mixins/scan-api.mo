import Types "../types/scan";
import Common "../types/common";
import ScanLib "../lib/scan";

mixin (state : ScanLib.State) {
  public func storeScanLog(log : Types.ScanLog) : async Types.OpResult {
    ScanLib.storeScanLog(state, log)
  };

  public query func getScanLogs() : async [Types.ScanLog] {
    ScanLib.getScanLogs(state)
  };

  public query func getScanLog(id : Common.ScanId) : async ?Types.ScanLog {
    ScanLib.getScanLog(state, id)
  };

  public func storeMitigation(record : Types.MitigationRecord) : async Types.OpResult {
    ScanLib.storeMitigation(state, record)
  };

  public func clearLogs() : async () {
    ScanLib.clearLogs(state)
  };

  public query func getChainLength() : async Nat {
    ScanLib.getChainLength(state)
  };
};
