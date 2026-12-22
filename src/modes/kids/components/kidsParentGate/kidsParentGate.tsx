
import { useState } from "react";
import { LockKeyhole, X } from "lucide-react";

import "./kidsParentGate.css";

type KidsParentGateProps = {
  onSuccess: () => void;
  onClose: () => void;
};

const PARENT_PIN = "1234";

export default function KidsParentGate({
  onSuccess,
  onClose,
}: KidsParentGateProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (pin === PARENT_PIN) {
      setError("");
      onSuccess();
      return;
    }

    setError("Fel kod. Försök igen!");
    setPin("");
  };

  return (
    <div className="kids-parent-overlay">
      <div className="kids-parent-card">
        <button
          className="kids-parent-close"
          onClick={onClose}
          aria-label="Stäng"
        >
          <X />
        </button>

        <LockKeyhole size={42} />

        <h2>Föräldrakontroll</h2>
        <p>Ange din PIN-kod för att fortsätta.</p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
        >
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(event) => {
              setPin(event.target.value.replace(/\D/g, ""));
              setError("");
            }}
            placeholder="••••"
            aria-label="PIN-kod"
            autoFocus
          />

          {error && <p className="kids-parent-error">{error}</p>}

          <button type="submit" disabled={pin.length !== 4}>
            Lås upp
          </button>
        </form>
      </div>
    </div>
  );
}
