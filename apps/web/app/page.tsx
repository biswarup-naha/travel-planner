'use client';

import trains from "../trains.json";
import { supabase } from "../lib/supabase";
import { Train } from "./interfaces";
import MountAbuPlanner from "./components/mountabuplanner";


const TRAIN_OPTIONS: Train[] = trains as Train[];

export default function Page() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50">
      <MountAbuPlanner supabase={supabase} TRAIN_OPTIONS={TRAIN_OPTIONS} />
    </main>
  );
}

