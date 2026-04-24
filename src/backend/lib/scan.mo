import List "mo:core/List";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Types "../types/scan";
import Common "../types/common";

module {
  public type State = {
    scanLogs : List.List<Types.ScanLog>;
    mitigations : List.List<Types.MitigationRecord>;
  };

  // Compute deterministic pseudo-hash from scan fields
  func computeHash(imageHash : Text, timestamp : Int, chainIndex : Nat) : Text {
    "sha256:" # imageHash # "-" # timestamp.toText() # "-" # chainIndex.toText()
  };

  public func storeScanLog(
    state : State,
    log : Types.ScanLog,
  ) : Types.OpResult {
    let chainIndex = state.scanLogs.size();
    let previousHash = switch (state.scanLogs.last()) {
      case (?prev) { computeHash(prev.imageHash, prev.timestamp, prev.chainIndex) };
      case null { "genesis" };
    };
    let finalLog : Types.ScanLog = { log with chainIndex; previousHash };
    state.scanLogs.add(finalLog);
    // Trim to 100 most recent logs
    if (state.scanLogs.size() > 100) {
      let arr = state.scanLogs.toArray();
      state.scanLogs.clear();
      let start = arr.size() - 100 : Nat;
      for (i in Nat.rangeInclusive(start, arr.size() - 1)) {
        state.scanLogs.add(arr[i]);
      };
    };
    #ok(finalLog.id)
  };

  public func getScanLogs(state : State) : [Types.ScanLog] {
    let arr = state.scanLogs.toArray();
    arr.sort(func(a, b) = Int.compare(b.timestamp, a.timestamp))
  };

  public func getScanLog(state : State, id : Common.ScanId) : ?Types.ScanLog {
    state.scanLogs.find(func(log) { log.id == id })
  };

  public func storeMitigation(
    state : State,
    record : Types.MitigationRecord,
  ) : Types.OpResult {
    state.mitigations.add(record);
    #ok(record.scanId)
  };

  public func clearLogs(state : State) {
    state.scanLogs.clear();
    state.mitigations.clear();
  };

  public func getChainLength(state : State) : Nat {
    state.scanLogs.size()
  };
};
