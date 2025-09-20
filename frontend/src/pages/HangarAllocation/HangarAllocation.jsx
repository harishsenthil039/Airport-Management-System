import React, { useState } from "react";
import "./HangarAllocation.css";
import { useLocation } from "react-router-dom";

export default function Allocation() {
  const location = useLocation();
  const prefillData = location.state || {};

  const [planeId, setPlaneId] = useState("");
  const [hangarId, setHangarId] = useState(prefillData.hangarId || "");
  const [fromDate, setFromDate] = useState(prefillData.fromDate || "");
  const [toDate, setToDate] = useState(prefillData.toDate || "");
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");

  const allocatePlane = async () => {
    if (!planeId || !hangarId || !fromDate || !toDate || !userId) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:3333/api/hangar-allocation/allocate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planeId: Number(planeId),
            hangarId: Number(hangarId),
            fromDate,
            toDate,
            userId: Number(userId),
          }),
        }
      );

      const text = await res.text();

      if (res.ok) {
        setMessage("✅ Hangar allocated successfully!");
      } else {
        // Custom mapping based on backend error
        if (text.includes("hangar not available")) {
          setMessage("❌ Hangar is not available.");
        } else if (text.includes("FOREIGN KEY (`plane_id`)")) {
          setMessage("❌ Plane ID does not exist.");
        } else if (text.includes("FOREIGN KEY (`user_id`)")) {
          setMessage("❌ User ID does not exist.");
        }else if (text.includes("FOREIGN KEY (`hangar_id`)")) {
          setMessage("❌ Hangar ID does not exist.");
        } else {
          setMessage("❌ Allocation failed. Please try again.");
        }
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Server error. Please try again later.");
    }
  };

  return (
    <div className="allocation-container">
      <h1>Allocate Plane to Hangar</h1>

      <div className="allocation-form">
        <input
          type="text"
          placeholder="Plane ID"
          value={planeId}
          onChange={(e) => setPlaneId(e.target.value)}
        />
        <input
          type="text"
          placeholder="Hangar ID"
          value={hangarId}
          onChange={(e) => setHangarId(e.target.value)}
        />
        <input
        type="datetime-local"
        value={fromDate || ""}
        placeholder={fromDate ? "" : "From"}
        onChange={(e) => setFromDate(e.target.value)}
      />

      <input
        type="datetime-local"
        value={toDate || ""}
        placeholder={toDate ? "" : "To"}
        onChange={(e) => setToDate(e.target.value)}
      />

        <input
          type="text"
          placeholder="User ID"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
        />
        <button onClick={allocatePlane}>Allocate Plane</button>
      </div>

      {message && (
        <p
          className={
            message.includes("✅") ? "success-text" : "error-text"
          }
        >
          {message}
        </p>
      )}
    </div>
  );
}
