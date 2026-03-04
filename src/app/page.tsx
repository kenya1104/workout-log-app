"use client";

import { useState, useEffect, useCallback } from "react";
import type { Workout, Exercise, WorkoutSet } from "./types";

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function createEmptySet(): WorkoutSet {
  return { id: generateId(), weight: "", reps: "", belt: false };
}

function createEmptyExercise(): Exercise {
  return { id: generateId(), name: "", sets: [createEmptySet()] };
}

function createEmptyWorkout(): Workout {
  return {
    id: generateId(),
    date: new Date().toISOString().split("T")[0],
    exercises: [createEmptyExercise()],
  };
}

const STORAGE_KEY = "workout-log-data";

function loadWorkouts(): Workout[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function saveWorkouts(workouts: Workout[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
}

export default function Home() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setWorkouts(loadWorkouts());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      saveWorkouts(workouts);
    }
  }, [workouts, loaded]);

  const addWorkout = useCallback(() => {
    setWorkouts((prev) => [createEmptyWorkout(), ...prev]);
  }, []);

  const deleteWorkout = useCallback((workoutId: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== workoutId));
  }, []);

  const updateWorkoutDate = useCallback((workoutId: string, date: string) => {
    setWorkouts((prev) =>
      prev.map((w) => (w.id === workoutId ? { ...w, date } : w))
    );
  }, []);

  const addExercise = useCallback((workoutId: string) => {
    setWorkouts((prev) =>
      prev.map((w) =>
        w.id === workoutId
          ? { ...w, exercises: [...w.exercises, createEmptyExercise()] }
          : w
      )
    );
  }, []);

  const deleteExercise = useCallback(
    (workoutId: string, exerciseId: string) => {
      setWorkouts((prev) =>
        prev.map((w) =>
          w.id === workoutId
            ? {
                ...w,
                exercises: w.exercises.filter((e) => e.id !== exerciseId),
              }
            : w
        )
      );
    },
    []
  );

  const updateExerciseName = useCallback(
    (workoutId: string, exerciseId: string, name: string) => {
      setWorkouts((prev) =>
        prev.map((w) =>
          w.id === workoutId
            ? {
                ...w,
                exercises: w.exercises.map((e) =>
                  e.id === exerciseId ? { ...e, name } : e
                ),
              }
            : w
        )
      );
    },
    []
  );

  const addSet = useCallback((workoutId: string, exerciseId: string) => {
    setWorkouts((prev) =>
      prev.map((w) =>
        w.id === workoutId
          ? {
              ...w,
              exercises: w.exercises.map((e) =>
                e.id === exerciseId
                  ? { ...e, sets: [...e.sets, createEmptySet()] }
                  : e
              ),
            }
          : w
      )
    );
  }, []);

  const deleteSet = useCallback(
    (workoutId: string, exerciseId: string, setId: string) => {
      setWorkouts((prev) =>
        prev.map((w) =>
          w.id === workoutId
            ? {
                ...w,
                exercises: w.exercises.map((e) =>
                  e.id === exerciseId
                    ? { ...e, sets: e.sets.filter((s) => s.id !== setId) }
                    : e
                ),
              }
            : w
        )
      );
    },
    []
  );

  const updateSet = useCallback(
    (
      workoutId: string,
      exerciseId: string,
      setId: string,
      field: keyof WorkoutSet,
      value: number | "" | boolean
    ) => {
      setWorkouts((prev) =>
        prev.map((w) =>
          w.id === workoutId
            ? {
                ...w,
                exercises: w.exercises.map((e) =>
                  e.id === exerciseId
                    ? {
                        ...e,
                        sets: e.sets.map((s) =>
                          s.id === setId ? { ...s, [field]: value } : s
                        ),
                      }
                    : e
                ),
              }
            : w
        )
      );
    },
    []
  );

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-zinc-500">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 px-4">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Workout Log
          </h1>
          <button
            onClick={addWorkout}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            + ワークアウト追加
          </button>
        </header>

        {workouts.length === 0 && (
          <p className="text-center text-zinc-500 dark:text-zinc-400 py-16">
            ワークアウトがありません。上のボタンから追加してください。
          </p>
        )}

        <div className="space-y-6">
          {workouts.map((workout) => (
            <div
              key={workout.id}
              className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="mb-4 flex items-center justify-between">
                <input
                  type="date"
                  value={workout.date}
                  onChange={(e) =>
                    updateWorkoutDate(workout.id, e.target.value)
                  }
                  className="rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 text-sm dark:border-zinc-700 dark:text-zinc-100"
                />
                <button
                  onClick={() => deleteWorkout(workout.id)}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  削除
                </button>
              </div>

              <div className="space-y-4">
                {workout.exercises.map((exercise) => (
                  <div
                    key={exercise.id}
                    className="rounded-lg border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-800/50"
                  >
                    <div className="mb-3 flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="種目名（例: スクワット）"
                        value={exercise.name}
                        onChange={(e) =>
                          updateExerciseName(
                            workout.id,
                            exercise.id,
                            e.target.value
                          )
                        }
                        className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                      />
                      <button
                        onClick={() =>
                          deleteExercise(workout.id, exercise.id)
                        }
                        className="text-sm text-red-500 hover:text-red-700"
                      >
                        削除
                      </button>
                    </div>

                    <div className="space-y-2">
                      <div className="grid grid-cols-[2rem_1fr_1fr_3rem_2rem] gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400 px-1">
                        <span>#</span>
                        <span>重量 (kg)</span>
                        <span>レップ数</span>
                        <span>ベルト</span>
                        <span></span>
                      </div>

                      {exercise.sets.map((set, setIndex) => (
                        <div
                          key={set.id}
                          className="grid grid-cols-[2rem_1fr_1fr_3rem_2rem] items-center gap-2"
                        >
                          <span className="text-sm text-zinc-400 dark:text-zinc-500">
                            {setIndex + 1}
                          </span>
                          <input
                            type="number"
                            placeholder="0"
                            value={set.weight}
                            onChange={(e) =>
                              updateSet(
                                workout.id,
                                exercise.id,
                                set.id,
                                "weight",
                                e.target.value === ""
                                  ? ""
                                  : Number(e.target.value)
                              )
                            }
                            className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                            min="0"
                          />
                          <input
                            type="number"
                            placeholder="0"
                            value={set.reps}
                            onChange={(e) =>
                              updateSet(
                                workout.id,
                                exercise.id,
                                set.id,
                                "reps",
                                e.target.value === ""
                                  ? ""
                                  : Number(e.target.value)
                              )
                            }
                            className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                            min="0"
                          />
                          <div className="flex items-center justify-center">
                            <input
                              type="checkbox"
                              checked={set.belt}
                              onChange={(e) =>
                                updateSet(
                                  workout.id,
                                  exercise.id,
                                  set.id,
                                  "belt",
                                  e.target.checked
                                )
                              }
                              className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500 accent-blue-600 cursor-pointer"
                              title="ベルト使用"
                            />
                          </div>
                          <button
                            onClick={() =>
                              deleteSet(workout.id, exercise.id, set.id)
                            }
                            className="text-zinc-400 hover:text-red-500 text-lg leading-none"
                            title="セット削除"
                          >
                            &times;
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => addSet(workout.id, exercise.id)}
                      className="mt-2 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      + セット追加
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={() => addExercise(workout.id)}
                className="mt-4 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                + 種目追加
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
