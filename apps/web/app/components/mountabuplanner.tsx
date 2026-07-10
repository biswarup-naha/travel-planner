import { useEffect, useState } from "react";
import { Todo, Train } from "../interfaces";


export default function MountAbuPlanner({ supabase, TRAIN_OPTIONS }: { supabase: any; TRAIN_OPTIONS: Train[] }) {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [newPlace, setNewPlace] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [selectedTrain, setSelectedTrain] = useState('');
    const [travelDate, setTravelDate] = useState('2026-07-11');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchPlannerData();
    }, []);

    const fetchPlannerData = async (): Promise<void> => {
        const { data: todoData, error: todoErr } = await supabase
            .from('mount_abu_todo')
            .select('*')
            .order('created_at', { ascending: true });

        if (!todoErr && todoData) setTodos(todoData);

        const { data: itinData, error: itinErr } = await supabase
            .from('travel_itinerary')
            .select('*')
            .limit(1)
            .single();

        if (!itinErr && itinData) {
            setSelectedTrain(itinData.selected_train_no);
            if (itinData.travel_date) setTravelDate(itinData.travel_date);
        }
    };

    const toggleTodo = async (id: number, currentStatus: boolean): Promise<void> => {
        const updatedStatus = !currentStatus;

        setTodos(todos.map(t => t.id === id ? { ...t, is_visited: updatedStatus } : t));

        await supabase
            .from('mount_abu_todo')
            .update({ is_visited: updatedStatus })
            .eq('id', id);
    };


    const addTodo = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
        e.preventDefault();
        if (!newPlace.trim()) return;

        const { data, error } = await supabase
            .from('mount_abu_todo')
            .insert([{ place_name: newPlace, description: newDesc }])
            .select()
            .single();

        if (!error && data) {
            setTodos([...todos, data]);
            setNewPlace('');
            setNewDesc('');
        }
    };

    const deleteTodo = async (id: number): Promise<void> => {
        setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));

        await supabase
            .from('mount_abu_todo')
            .delete()
            .eq('id', id);
    };

    const saveItinerary = async (trainNo: string): Promise<void> => {
        setSaving(true);
        setSelectedTrain(trainNo);

        const { error } = await supabase
            .from('travel_itinerary')
            .upsert({
                id: '00000000-0000-0000-0000-000000000001', // Static ID for single configuration profile
                selected_train_no: trainNo,
                travel_date: travelDate
            });

        if (error) console.error("Error saving itinerary configuration:", error);
        setSaving(false);
    };

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.12),_transparent_36%),linear-gradient(135deg,#f8fafc_0%,#ffffff_100%)] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-6xl flex-col gap-6">
                <section className="rounded-[28px] border border-slate-200/80 bg-white/80 p-6 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.35)] backdrop-blur sm:p-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="max-w-2xl">
                            <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-700">
                                Travel utility
                            </span>
                            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                                Trip: Mount Abu
                            </h1>
                            <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-[15px]">
                                Keep train options, must-see stops, and your travel day in one calm workspace.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">Travel day</p>
                            <input
                                type="date"
                                value={travelDate}
                                onChange={(e) => setTravelDate(e.target.value)}
                                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm outline-none transition focus:border-sky-400"
                            />
                        </div>
                    </div>
                </section>

                <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                    <section className="rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                        <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-950">Transit options</h2>
                                <p className="text-sm text-slate-500">Route focus: Jodhpur Junction to Abu Road</p>
                            </div>
                            <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                {TRAIN_OPTIONS.length} trains available
                            </div>
                        </div>

                        <div className="mt-5 space-y-3">
                            {TRAIN_OPTIONS.map((train) => {
                                const isSelected = selectedTrain === train.number;
                                return (
                                    <div
                                        key={train.number}
                                        onClick={() => saveItinerary(train.number)}
                                        className={`cursor-pointer rounded-2xl border p-4 transition-all ${isSelected
                                            ? 'border-sky-500 bg-sky-50/70 shadow-sm'
                                            : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white'
                                            }`}
                                    >
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-sm font-semibold text-slate-900">{train.name}</h3>
                                                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 shadow-sm">
                                                        #{train.number}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-sm text-slate-500">
                                                    Runs on <span className="font-semibold text-emerald-600">{train.runsOn}</span>
                                                </p>
                                            </div>
                                            <div className="text-left sm:text-right">
                                                <p className="text-lg font-semibold text-slate-900">{train.price}</p>
                                                <p className="text-xs text-slate-500">{train.class}</p>
                                            </div>
                                        </div>

                                        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-center text-xs">
                                            <div>
                                                <p className="font-semibold text-slate-700">{train.departure}</p>
                                                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-slate-400">{train.from}</p>
                                            </div>
                                            <div className="flex min-w-[72px] flex-col items-center">
                                                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">{train.duration}</span>
                                                <div className="mt-1 h-0.5 w-full bg-slate-200">
                                                    <div className="ml-auto h-full w-2 rounded-full bg-slate-400" />
                                                </div>
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-700">{train.arrival}</p>
                                                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-slate-400">{train.to}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <aside className="rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                        <div className="pb-4">
                            <h2 className="text-lg font-semibold text-slate-950">Sights checklist</h2>
                            <p className="mt-1 text-sm text-slate-500">Keep your must-see spots close at hand.</p>
                        </div>

                        <form onSubmit={addTodo} className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                            <input
                                type="text"
                                placeholder="Add a destination"
                                value={newPlace}
                                onChange={(e) => setNewPlace(e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-sky-400"
                            />
                            <input
                                type="text"
                                placeholder="Notes"
                                value={newDesc}
                                onChange={(e) => setNewDesc(e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-sky-400"
                            />
                            <button
                                type="submit"
                                className="w-full rounded-lg bg-slate-950 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                            >
                                Add to list
                            </button>
                        </form>

                        <div className="mt-4 space-y-2">
                            {todos.length === 0 ? (
                                <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-3 py-6 text-center text-sm text-slate-400">
                                    No locations added yet.
                                </p>
                            ) : (
                                todos.map((todo) => (
                                    <div
                                        key={todo.id}
                                        onClick={() => toggleTodo(todo.id, todo.is_visited)}
                                        className={`flex items-start gap-3 rounded-2xl border p-3 transition-all ${todo.is_visited
                                            ? 'border-slate-200 bg-slate-50 opacity-70 line-through'
                                            : 'border-slate-200 bg-white hover:border-slate-300'
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={todo.is_visited}
                                            onChange={() => { }}
                                            className="mt-1 h-4 w-4 rounded border-slate-300 accent-sky-500"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <h4 className={`text-sm font-semibold ${todo.is_visited ? 'text-slate-400' : 'text-slate-800'}`}>
                                                {todo.place_name}
                                            </h4>
                                            {todo.description && (
                                                <p className="mt-1 text-xs text-slate-500">{todo.description}</p>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                void deleteTodo(todo.id);
                                            }}
                                            className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                            aria-label={`Delete ${todo.place_name}`}
                                        >
                                            X
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}