import OutCall "mo:caffeineai-http-outcalls/outcall";
import Text "mo:core/Text";
import Types "../types/scan";

module {
  let GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
  let GROQ_MODEL = "llama3-8b-8192";
  let GROQ_API_KEY = "GROQ_API_KEY_PLACEHOLDER";

  public func buildExplainPrompt(
    detectionSummary : Text,
    riskLevel : Text,
    techniques : Text,
  ) : Text {
    "You are a cybersecurity expert specializing in steganography detection and digital forensics. " #
    "Analyze the following steganography detection results and provide a clear, concise threat assessment.\n\n" #
    "Detection Summary: " # detectionSummary # "\n" #
    "Risk Level: " # riskLevel # "\n" #
    "Techniques Detected: " # techniques # "\n\n" #
    "Provide your response in plain text with three sections:\n" #
    "1. THREAT EXPLANATION: What type of steganography was detected and how it works\n" #
    "2. POSSIBLE RISKS: What threats this hidden data could represent\n" #
    "3. RECOMMENDED ACTIONS: Specific steps the user should take\n\n" #
    "Keep your response under 300 words."
  };

  // Extract value of a JSON string field by scanning for `"fieldName":"..."`
  func extractJsonStringField(json : Text, fieldName : Text) : ?Text {
    let needle = "\"" # fieldName # "\":\"";
    // Split on needle to find what comes after it
    let parts = json.split(#text needle);
    let iter = parts;
    switch (iter.next()) {
      case null { null };
      case (?_before) {
        switch (iter.next()) {
          case null { null };
          case (?afterNeedle) {
            // Split on closing quote to get value before it
            let valueParts = afterNeedle.split(#text "\"");
            let valueIter = valueParts;
            switch (valueIter.next()) {
              case null { null };
              case (?value) {
                if (value.size() > 0) { ?value } else { null }
              };
            }
          };
        }
      };
    }
  };

  public func parseGroqResponseText(raw : Text) : Types.GroqResponse {
    switch (extractJsonStringField(raw, "content")) {
      case (?content) { #success(content) };
      case null {
        if (raw.contains(#text "\"error\"")) {
          #error("Groq API error: " # raw)
        } else {
          #error("Could not parse Groq response")
        }
      };
    }
  };

  public func callGroqApi(
    transform : OutCall.Transform,
    apiKey : Text,
    detectionSummary : Text,
    riskLevel : Text,
    techniques : Text,
  ) : async Types.GroqResponse {
    let key = if (apiKey == "") { GROQ_API_KEY } else { apiKey };

    let prompt = buildExplainPrompt(detectionSummary, riskLevel, techniques);

    // Escape the prompt for embedding in JSON string
    let escaped = prompt
      .replace(#text "\"", "\\\"")
      .replace(#text "\n", "\\n")
      .replace(#text "\t", "\\t");

    let body =
      "{\"model\":\"" # GROQ_MODEL #
      "\",\"messages\":[{\"role\":\"user\",\"content\":\"" # escaped #
      "\"}],\"max_tokens\":500}";

    let headers : [OutCall.Header] = [
      { name = "Authorization"; value = "Bearer " # key },
      { name = "Content-Type"; value = "application/json" },
    ];

    try {
      let raw = await OutCall.httpPostRequest(GROQ_API_URL, headers, body, transform);
      parseGroqResponseText(raw)
    } catch (_) {
      #error("HTTP outcall to Groq API failed")
    }
  };
};
