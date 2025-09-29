interface DictionaryProps {
  word: string;
  meaning: string;
  synonyms: string[];
  antonyms: string[];
}

const DictionaryComponent = (props: DictionaryProps) => {
  const { word, meaning, synonyms, antonyms } = props;

  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: "12px",
        padding: "20px",
        margin: "12px 0",
        backgroundColor: "#f8f9fa",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h2
        style={{
          margin: "0 0 16px 0",
          color: "#2c3e50",
          fontSize: "24px",
          fontWeight: "bold",
          textTransform: "capitalize",
        }}
      >
        {word}
      </h2>

      <div style={{ marginBottom: "16px" }}>
        <h3
          style={{
            margin: "0 0 8px 0",
            color: "#34495e",
            fontSize: "18px",
            fontWeight: "600",
          }}
        >
          Meaning
        </h3>
        <p
          style={{
            margin: "0",
            color: "#555",
            lineHeight: "1.5",
            fontSize: "16px",
          }}
        >
          {meaning}
        </p>
      </div>

      {synonyms.length > 0 && (
        <div style={{ marginBottom: "16px" }}>
          <h3
            style={{
              margin: "0 0 8px 0",
              color: "#27ae60",
              fontSize: "18px",
              fontWeight: "600",
            }}
          >
            Synonyms
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {synonyms.map((synonym, index) => (
              <span
                key={index}
                style={{
                  backgroundColor: "#d4edda",
                  color: "#155724",
                  padding: "4px 12px",
                  borderRadius: "20px",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                {synonym}
              </span>
            ))}
          </div>
        </div>
      )}

      {antonyms.length > 0 && (
        <div>
          <h3
            style={{
              margin: "0 0 8px 0",
              color: "#e74c3c",
              fontSize: "18px",
              fontWeight: "600",
            }}
          >
            Antonyms
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {antonyms.map((antonym, index) => (
              <span
                key={index}
                style={{
                  backgroundColor: "#f8d7da",
                  color: "#721c24",
                  padding: "4px 12px",
                  borderRadius: "20px",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                {antonym}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default {
  dictionary: DictionaryComponent,
};
