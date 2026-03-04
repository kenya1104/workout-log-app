export interface WorkoutSet {
  id: string;
  weight: number | "";
  reps: number | "";
  belt: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  date: string;
  exercises: Exercise[];
}
