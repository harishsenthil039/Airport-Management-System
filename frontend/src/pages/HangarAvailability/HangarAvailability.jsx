import React, { useState } from "react";
import "./HangarAvailability.css";
import { useNavigate } from "react-router-dom";

export default function Availability() {
  const [hangarId, setHangarId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [availabilityMsg, setAvailabilityMsg] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const formatToTimestamp = (dateTimeLocal) => {
    if (!dateTimeLocal) return "";
    return dateTimeLocal.replace("T", " ") + ":00";
  };

  const checkAvailability = async () => {
    if (!hangarId || !fromDate || !toDate) {
      alert("Please fill all fields");
      return;
    }
    setLoading(true);
    try {
      const formattedFrom = formatToTimestamp(fromDate);
      const formattedTo = formatToTimestamp(toDate);

      const res = await fetch(
        `http://localhost:3333/api/hangar-allocation/availability?hangarId=${hangarId}&from=${formattedFrom}&to=${formattedTo}`
      );
      if (!res.ok) throw new Error("Failed to fetch availability");

      const text = await res.text(); // ✅ read as plain text
      setAvailabilityMsg(text);
    } catch (err) {
      console.error(err);
      alert("Error checking availability");
    }
    setLoading(false);
  };

  const isAvailable =
    availabilityMsg &&
    availabilityMsg.toLowerCase().includes("available") &&
    !availabilityMsg.toLowerCase().includes("not");

  return (
    <div className="availability-container">
      <h1>Hangar Availability</h1>
      <p>Check hangar availability by entering details below</p>

      <div className="availability-form">
        <input
          type="text"
          placeholder="Hangar ID"
          value={hangarId}
          onChange={(e) => setHangarId(e.target.value)}
        />
        <input
          type="datetime-local"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />
        <input
          type="datetime-local"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
        />
        <button onClick={checkAvailability} disabled={loading}>
          {loading ? "Checking..." : "Check Availability"}
        </button>
      </div>

      {availabilityMsg && (
        <div className="availability-result">
          <p className={isAvailable ? "available-text" : "unavailable-text"}>
            {availabilityMsg}
          </p>

          {isAvailable && (
            <button
              className="allocate-btn"
              onClick={() =>
                navigate("/allocate", {
                  state: { hangarId, fromDate, toDate },
                })
              }
            >
              Allocate Plane
            </button>
          )}
        </div>
      )}
    </div>
  );
}
