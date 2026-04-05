import { useState, useEffect } from "react";

const workoutPlan = {
  Monday: {
    title: "Full Body Strength",
    type: "strength",
    warmup: "5 min easy spin bike",
    exercises: [
      { name: "Goblet Squat (Kettlebell)", sets: 3, reps: 12 },
      { name: "Dumbbell Romanian Deadlift", sets: 3, reps: 10 },
      { name: "Dumbbell Bench Press", sets: 3, reps: 12 },
      { name: "Single Arm Dumbbell Row", sets: 3, reps: 10, note: "each side" },
      { name: "Resistance Band Pull Apart", sets: 3, reps: 15 },
      { name: "Step Ups (Dumbbells)", sets: 3, reps: 10, note: "each leg" },
      { name: "Plank", sets: 3, reps: null, note: "hold 30–45 sec" },
    ],
    cooldown: "Rest 60–90 sec between sets",
    duration: "~45–50 min",
  },
  Tuesday: {
    title: "Low Impact Cardio",
    type: "cardio",
    warmup: null,
    exercises: [
      { name: "Spin Bike", sets: 1, reps: null, note: "30–40 min moderate effort" },
      { name: "Balance Board — Single Leg Holds", sets: 1, reps: null, note: "10 min total" },
      { name: "Balance Board — Small Movements", sets: 1, reps: null, note: "included in above" },
    ],
    cooldown: null,
    duration: "~45 min",
  },
  Wednesday: {
    title: "Upper Body + Core",
    type: "strength",
    warmup: "5 min treadmill walk",
    exercises: [
      { name: "Dumbbell Shoulder Press", sets: 3, reps: 12 },
      { name: "Dumbbell Bicep Curl", sets: 3, reps: 12 },
      { name: "Resistance Band Tricep Pushdown", sets: 3, reps: 15 },
      { name: "Dumbbell Lateral Raise", sets: 3, reps: 12 },
      { name: "Resistance Band Face Pull", sets: 3, reps: 15 },
      { name: "Slam Ball Overhead Slam (10lb)", sets: 3, reps: 10 },
      { name: "Slam Ball Rotational Throw", sets: 3, reps: 10, note: "each side" },
      { name: "Dead Bug", sets: 3, reps: 10, note: "each side" },
      { name: "Bird Dog", sets: 3, reps: 10, note: "each side" },
    ],
    cooldown: null,
    duration: "~45 min",
  },
  Thursday: {
    title: "Walk",
    type: "walk",
    warmup: null,
    exercises: [
      { name: "Walk — Flat Surface", sets: 1, reps: null, note: "45–60 min steady pace" },
      { name: "Balance Board (optional)", sets: 1, reps: null, note: "10 min after walk" },
    ],
    cooldown: null,
    duration: "~45–60 min",
  },
  Friday: {
    title: "Lower Body Strength",
    type: "strength",
    warmup: "5 min spin bike",
    exercises: [
      { name: "Dumbbell Split Squat", sets: 3, reps: 10, note: "each leg" },
      { name: "Kettlebell Sumo Deadlift", sets: 3, reps: 12 },
      { name: "Dumbbell Step Up", sets: 3, reps: 12, note: "each leg" },
      { name: "Resistance Band Clamshell", sets: 3, reps: 15, note: "each side" },
      { name: "Single Leg Balance + Dumbbell Curl", sets: 3, reps: 10, note: "each side" },
      { name: "Slam Ball Squat & Press (20lb)", sets: 3, reps: 10 },
      { name: "Glute Bridge (Resistance Band)", sets: 3, reps: 15 },
      { name: "Calf Raises on Step", sets: 3, reps: 20 },
    ],
    cooldown: null,
    duration: "~45–50 min",
  },
  Saturday: {
    title: "Longer Cardio",
    type: "cardio",
    warmup: null,
    exercises: [
      { name: "Spin Bike", sets: 1, reps: null, note: "45–60 min moderate sustainable effort" },
    ],
    cooldown: null,
    duration: "~45–60 min",
  },
  Sunday: {
    title: "Active Recovery",
    type: "recovery",
    warmup: null,
    exercises: [
      { name: "Easy Walk", sets: 1, reps: null, note: "20–30 min light pace" },
      { name: "Hip Flexor Stretch", sets: 1, reps: null, note: "2 min each side" },
      { name: "Hamstring Stretch", sets: 1, reps: null, note: "2 min each side" },
      { name: "Thoracic Spine Stretch", sets: 1, reps: null, note: "2 min" },
      { name: "Calf Stretch", sets: 1, reps: null, note: "2 min each side" },
      { name: "Balance Board", sets: 1, reps: null, note: "10 min" },
    ],
    cooldown: null,
    duration: "~30–40 min",
  },
};

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const typeColors = {
  strength: { bg: "#1a1a2e", accent: "#e94560", light: "#ff6b6b" },
  cardio: { bg: "#0d2137", accent: "#00b4d8", light: "#48cae4" },
  walk: { bg: "#1a2e1a", accent: "#52b788", light: "#74c69d" },
  recovery: { bg: "#2e1a2e", accent: "#c77dff", light: "#d8b4fe" },
};

const typeLabels = {
  strength: "STRENGTH",
  cardio: "CARDIO",
  walk: "WALK",
  recovery: "RECOVERY",
};

function getTodayDay() {
  const d = new Date().getDay();
  const map = { 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday", 0: "Sunday" };
  return map[d] || "Monday";
}

const STORAGE_KEY = "workout_tracker_state";

async function loadState() {
  try {
    const result = await window.storage.get(STORAGE_KEY);
    return result ? JSON.parse(result.value) : {};
  } catch { return {}; }
}

async function saveState(state) {
  try {
    await window.storage.set(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export default function WorkoutTracker() {
  const today = getTodayDay();
  const [selectedDay, setSelectedDay] = useState(today);
  const [completedSets, setCompletedSets] = useState({});
  const [completedWorkouts, setCompletedWorkouts] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState("workout"); // "workout" | "week"

  useEffect(() => {
    loadState().then((s) => {
      setCompletedSets(s.completedSets || {});
      setCompletedWorkouts(s.completedWorkouts || {});
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saveState({ completedSets, completedWorkouts });
  }, [completedSets, completedWorkouts, loaded]);

  const workout = workoutPlan[selectedDay];
  const colors = typeColors[workout.type];

  function toggleSet(exIdx, setIdx) {
    const key = `${selectedDay}-${exIdx}-${setIdx}`;
    setCompletedSets((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function isSetDone(exIdx, setIdx) {
    return !!completedSets[`${selectedDay}-${exIdx}-${setIdx}`];
  }

  function isExerciseDone(exIdx) {
    const ex = workout.exercises[exIdx];
    if (!ex.sets) return false;
    return Array.from({ length: ex.sets }, (_, i) => isSetDone(exIdx, i)).every(Boolean);
  }

  function totalExercises() { return workout.exercises.length; }
  function doneExercises() {
    return workout.exercises.filter((_, i) => isExerciseDone(i)).length;
  }
  function progressPct() {
    const total = workout.exercises.reduce((sum, ex) => sum + (ex.sets || 1), 0);
    const done = workout.exercises.reduce((sum, ex, i) =>
      sum + Array.from({ length: ex.sets || 1 }, (_, s) => isSetDone(i, s) ? 1 : 0).reduce((a, b) => a + b, 0), 0);
    return total === 0 ? 0 : Math.round((done / total) * 100);
  }

  function markWorkoutComplete() {
    const dateKey = new Date().toDateString();
    setCompletedWorkouts((prev) => ({
      ...prev,
      [`${selectedDay}-${dateKey}`]: true,
    }));
  }

  function isWorkoutComplete() {
    const dateKey = new Date().toDateString();
    return !!completedWorkouts[`${selectedDay}-${dateKey}`];
  }

  function resetDay() {
    const toRemove = {};
    workout.exercises.forEach((ex, i) => {
      Array.from({ length: ex.sets || 1 }, (_, s) => {
        const key = `${selectedDay}-${i}-${s}`;
        toRemove[key] = false;
      });
    });
    setCompletedSets((prev) => ({ ...prev, ...toRemove }));
    const dateKey = new Date().toDateString();
    setCompletedWorkouts((prev) => {
      const n = { ...prev };
      delete n[`${selectedDay}-${dateKey}`];
      return n;
    });
  }

  const pct = progressPct();

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      fontFamily: "'Georgia', serif",
      color: "#e8e8e8",
      paddingBottom: 40,
    }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${colors.bg} 0%, #0a0a0f 100%)`,
        borderBottom: `2px solid ${colors.accent}`,
        padding: "20px 16px 16px",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{
              fontSize: 10,
              letterSpacing: 4,
              color: colors.accent,
              fontFamily: "'Courier New', monospace",
              fontWeight: "bold",
              marginBottom: 4,
            }}>
              {typeLabels[workout.type]}
            </div>
            <div style={{ fontSize: 22, fontWeight: "bold", lineHeight: 1.2 }}>
              {selectedDay}
            </div>
            <div style={{ fontSize: 13, color: "#888", marginTop: 2 }}>
              {workout.title} · {workout.duration}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{
              fontSize: 28,
              fontWeight: "bold",
              color: pct === 100 ? colors.accent : "#e8e8e8",
              lineHeight: 1,
            }}>{pct}%</div>
            <div style={{ fontSize: 11, color: "#666", marginTop: 2, fontFamily: "monospace" }}>
              {doneExercises()}/{totalExercises()} exercises
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{
          height: 3,
          background: "#1a1a1a",
          borderRadius: 2,
          marginTop: 12,
          overflow: "hidden",
        }}>
          <div style={{
            height: "100%",
            width: `${pct}%`,
            background: colors.accent,
            borderRadius: 2,
            transition: "width 0.3s ease",
          }} />
        </div>
      </div>

      {/* Day selector */}
      <div style={{
        display: "flex",
        overflowX: "auto",
        padding: "12px 16px",
        gap: 8,
        borderBottom: "1px solid #1a1a1a",
        scrollbarWidth: "none",
      }}>
        {days.map((day) => {
          const isToday = day === today;
          const isSelected = day === selectedDay;
          const dayType = workoutPlan[day].type;
          const dc = typeColors[dayType];
          const dateKey = new Date().toDateString();
          const done = !!completedWorkouts[`${day}-${dateKey}`];
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              style={{
                flexShrink: 0,
                padding: "8px 14px",
                borderRadius: 6,
                border: isSelected ? `1.5px solid ${dc.accent}` : isToday ? `1.5px solid #333` : "1.5px solid transparent",
                background: isSelected ? dc.bg : "transparent",
                color: isSelected ? dc.light : isToday ? "#ccc" : "#555",
                cursor: "pointer",
                fontSize: 12,
                fontFamily: "'Courier New', monospace",
                letterSpacing: 1,
                transition: "all 0.15s",
                position: "relative",
              }}
            >
              {day.slice(0, 3).toUpperCase()}
              {done && (
                <span style={{
                  position: "absolute",
                  top: 2,
                  right: 2,
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: dc.accent,
                  display: "block",
                }} />
              )}
            </button>
          );
        })}
      </div>

      <div style={{ padding: "16px 16px 0" }}>

        {/* Warmup */}
        {workout.warmup && (
          <div style={{
            background: "#111",
            border: "1px solid #222",
            borderRadius: 8,
            padding: "10px 14px",
            marginBottom: 12,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}>
            <span style={{ fontSize: 16 }}>🔥</span>
            <div>
              <div style={{ fontSize: 10, color: "#555", letterSpacing: 2, fontFamily: "monospace" }}>WARM UP</div>
              <div style={{ fontSize: 13, color: "#aaa", marginTop: 2 }}>{workout.warmup}</div>
            </div>
          </div>
        )}

        {/* Exercises */}
        {workout.exercises.map((ex, exIdx) => {
          const done = isExerciseDone(exIdx);
          return (
            <div
              key={exIdx}
              style={{
                background: done ? `${colors.bg}99` : "#111",
                border: `1px solid ${done ? colors.accent + "44" : "#1e1e1e"}`,
                borderRadius: 10,
                padding: "14px",
                marginBottom: 10,
                transition: "all 0.2s",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: 15,
                    fontWeight: "bold",
                    color: done ? colors.light : "#e8e8e8",
                    lineHeight: 1.3,
                  }}>
                    {ex.name}
                  </div>
                  {ex.note && (
                    <div style={{ fontSize: 11, color: "#555", marginTop: 2, fontFamily: "monospace" }}>
                      {ex.note}
                    </div>
                  )}
                </div>
                <div style={{
                  fontSize: 11,
                  color: "#555",
                  fontFamily: "monospace",
                  textAlign: "right",
                  flexShrink: 0,
                  marginLeft: 8,
                }}>
                  {ex.sets && ex.reps ? `${ex.sets} × ${ex.reps}` : ex.sets ? `${ex.sets} set` : ""}
                </div>
              </div>

              {/* Set buttons */}
              {ex.sets && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {Array.from({ length: ex.sets }, (_, setIdx) => {
                    const setDone = isSetDone(exIdx, setIdx);
                    return (
                      <button
                        key={setIdx}
                        onClick={() => toggleSet(exIdx, setIdx)}
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 8,
                          border: `1.5px solid ${setDone ? colors.accent : "#2a2a2a"}`,
                          background: setDone ? colors.accent : "transparent",
                          color: setDone ? "#fff" : "#444",
                          cursor: "pointer",
                          fontSize: 11,
                          fontFamily: "monospace",
                          fontWeight: "bold",
                          transition: "all 0.15s",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexDirection: "column",
                          gap: 1,
                        }}
                      >
                        <span style={{ fontSize: 8, opacity: 0.7 }}>SET</span>
                        <span>{setIdx + 1}</span>
                      </button>
                    );
                  })}
                  {ex.reps && (
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      fontSize: 11,
                      color: "#444",
                      fontFamily: "monospace",
                      marginLeft: 4,
                    }}>
                      × {ex.reps} reps
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Cooldown note */}
        {workout.cooldown && (
          <div style={{
            background: "#111",
            border: "1px solid #222",
            borderRadius: 8,
            padding: "10px 14px",
            marginBottom: 12,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}>
            <span style={{ fontSize: 16 }}>⏱</span>
            <div style={{ fontSize: 13, color: "#666" }}>{workout.cooldown}</div>
          </div>
        )}

        {/* Complete button */}
        <div style={{ marginTop: 8, marginBottom: 8 }}>
          {!isWorkoutComplete() ? (
            <button
              onClick={markWorkoutComplete}
              style={{
                width: "100%",
                padding: "16px",
                borderRadius: 10,
                border: `1.5px solid ${colors.accent}`,
                background: pct === 100 ? colors.accent : "transparent",
                color: pct === 100 ? "#fff" : colors.accent,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "'Courier New', monospace",
                letterSpacing: 2,
                fontWeight: "bold",
                transition: "all 0.2s",
              }}
            >
              {pct === 100 ? "✓ MARK COMPLETE" : `MARK COMPLETE (${pct}% DONE)`}
            </button>
          ) : (
            <div style={{
              width: "100%",
              padding: "16px",
              borderRadius: 10,
              border: `1.5px solid ${colors.accent}`,
              background: colors.bg,
              color: colors.light,
              fontSize: 13,
              fontFamily: "'Courier New', monospace",
              letterSpacing: 2,
              fontWeight: "bold",
              textAlign: "center",
            }}>
              ✓ WORKOUT COMPLETE
            </div>
          )}
        </div>

        {/* Reset */}
        <button
          onClick={resetDay}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: 8,
            border: "1px solid #1e1e1e",
            background: "transparent",
            color: "#333",
            cursor: "pointer",
            fontSize: 11,
            fontFamily: "monospace",
            letterSpacing: 1,
          }}
        >
          RESET DAY
        </button>
      </div>
    </div>
  );
}
