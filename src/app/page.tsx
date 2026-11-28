import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addTodo, toggleTodo, deleteTodo } from "./actions";

export const dynamic = "force-dynamic";
export const runtime = "edge";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: todos } = await supabase
    .from("todos")
    .select("*")
    .order("created_at", { ascending: false });

  const completedCount = todos?.filter((t) => t.is_complete).length ?? 0;
  const totalCount = todos?.length ?? 0;

  async function signOut() {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">my-todo</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
          </div>
          <form action={signOut}>
            <button className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition">
              Ieșire
            </button>
          </form>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Add todo form */}
        <form action={addTodo} className="flex gap-2">
          <input
            name="title"
            placeholder="Ce ai de făcut?"
            required
            className="flex-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          />
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg px-5 py-2.5 transition">
            Adaugă
          </button>
        </form>

        {/* Stats */}
        {totalCount > 0 && (
          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <span>
              {completedCount} din {totalCount} complete
            </span>
            <div className="w-32 h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-500 rounded-full transition-all"
                style={{ width: `${(completedCount / totalCount) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Todo list */}
        <ul className="space-y-2">
          {todos?.map((todo) => (
            <li
              key={todo.id}
              className="group flex items-center gap-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-3 shadow-sm hover:shadow-md transition"
            >
              <form action={toggleTodo.bind(null, todo.id, !todo.is_complete)}>
                <button
                  type="submit"
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition ${
                    todo.is_complete
                      ? "bg-green-500 border-green-500 text-white"
                      : "border-gray-300 dark:border-gray-600 hover:border-green-400"
                  }`}
                >
                  {todo.is_complete && "✓"}
                </button>
              </form>
              <span
                className={`flex-1 ${
                  todo.is_complete
                    ? "line-through text-gray-400 dark:text-gray-600"
                    : "text-gray-900 dark:text-white"
                }`}
              >
                {todo.title}
              </span>
              <form action={deleteTodo.bind(null, todo.id)}>
                <button className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition text-sm">
                  Șterge
                </button>
              </form>
            </li>
          ))}
          {(!todos || todos.length === 0) && (
            <li className="text-center py-12">
              <div className="text-5xl mb-3">📝</div>
              <p className="text-gray-500 dark:text-gray-400">
                Niciun todo încă. Adaugă primul de mai sus!
              </p>
            </li>
          )}
        </ul>
      </div>
    </main>
  );
}
