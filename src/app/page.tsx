"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Todo } from "@/lib/supabase/types";

type Filter = "all" | "active" | "completed";

export default function Home() {
  const supabase = createClient();
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      router.push("/login");
      return;
    }
    const { data: userData, error: userErr } = await supabase.auth.getUser();
      if (userErr || !userData.user) {
        router.push("/login");
        return;
      }
      setUserEmail(userData.user.email ?? null);

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userData.user.id)
        .single();
      const prof = profile as { role?: string; is_active?: boolean } | null;
      setIsAdmin(prof?.role === "admin" && prof?.is_active === true);

      const { data: todosData, error: todosErr } = await supabase
        .from("todos")
        .select("*")
        .order("created_at", { ascending: false });
      if (todosErr) setError(todosErr.message);
      setTodos((todosData as Todo[]) ?? []);
      setLoading(false);
    })();
  }, [supabase, router]);

  const activeTodos = todos.filter((t) => !t.is_complete);
  const completedTodos = todos.filter((t) => t.is_complete);
  const filteredTodos =
    filter === "active" ? activeTodos : filter === "completed" ? completedTodos : todos;

  async function addTodo(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await (supabase as unknown as { from: (t: string) => { insert: (v: unknown) => Promise<unknown> } }).from("todos").insert({ title: title.trim(), user_id: user.id });
    setTitle("");
    const { data } = await supabase.from("todos").select("*").order("created_at", { ascending: false });
    setTodos((data as Todo[]) ?? []);
  }

  async function toggleTodo(id: string, isComplete: boolean) {
    await (supabase as unknown as { from: (t: string) => { update: (v: unknown) => { eq: (c: string, v: unknown) => Promise<unknown> } } }).from("todos").update({ is_complete: isComplete }).eq("id", id);
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, is_complete: isComplete } : t)));
  }

  async function deleteTodo(id: string) {
    await (supabase as unknown as { from: (t: string) => { delete: () => { eq: (c: string, v: unknown) => Promise<unknown> } } }).from("todos").delete().eq("id", id);
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (loading) return <main className="min-h-screen flex items-center justify-center">Se încarcă...</main>;

  const tabs = [
    { key: "all" as Filter, label: "Toate", count: todos.length },
    { key: "active" as Filter, label: "Active", count: activeTodos.length },
    { key: "completed" as Filter, label: "Complete", count: completedTodos.length },
  ];

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">my-todo</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">{userEmail}</p>
            <p className="text-xs text-yellow-600 dark:text-yellow-400">DEBUG: admin={String(isAdmin)} todos={todos.length} err={error ?? "none"}</p>
          </div>
          <div className="flex items-center gap-4">
            {isAdmin && (
              <a href="/admin" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Admin</a>
            )}
            <button onClick={signOut} className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition">Ieșire</button>
          </div>
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
            Eroare todo-uri: {error}
          </p>
        )}
        <form onSubmit={addTodo} className="flex gap-2">
          <input name="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ce ai de făcut?" required className="flex-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" />
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-5 py-2.5 transition">Adaugă</button>
        </form>
        {todos.length > 0 && (
          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <span>{completedTodos.length} din {todos.length} complete</span>
            <div className="w-32 h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${(completedTodos.length / todos.length) * 100}%` }} />
            </div>
          </div>
        )}
        {todos.length > 0 && (
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            {tabs.map((tab) => (
              <button key={tab.key} onClick={() => setFilter(tab.key)} className={`flex-1 text-center text-sm font-medium rounded-md py-1.5 transition ${filter === tab.key ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"}`}>
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>
        )}
        <ul className="space-y-2">
          {filteredTodos.map((todo) => (
            <li key={todo.id} className="group flex items-center gap-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition">
              <button onClick={() => toggleTodo(todo.id, !todo.is_complete)} className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${todo.is_complete ? "bg-green-500 border-green-500 text-white" : "border-gray-300 dark:border-gray-600 hover:border-green-400"}`}>
                {todo.is_complete && "✓"}
              </button>
              <span className={`flex-1 ${todo.is_complete ? "line-through text-gray-400 dark:text-gray-600" : "text-gray-900 dark:text-white"}`}>{todo.title}</span>
              <button onClick={() => deleteTodo(todo.id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition text-sm">Șterge</button>
            </li>
          ))}
          {filteredTodos.length === 0 && todos.length > 0 && (
            <li className="text-center py-8 text-gray-500 dark:text-gray-400">Niciun todo în această categorie.</li>
          )}
          {todos.length === 0 && (
            <li className="text-center py-12">
              <div className="text-5xl mb-3">📝</div>
              <p className="text-gray-500 dark:text-gray-400">Niciun todo încă. Adaugă primul de mai sus!</p>
            </li>
          )}
        </ul>
      </div>
    </main>
  );
}