import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addTodo, toggleTodo, deleteTodo } from "./actions";

export const dynamic = "force-dynamic";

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

  async function signOut() {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
  }

  return (
    <main className="max-w-xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Todo-urile mele</h1>
        <form action={signOut}>
          <button className="text-sm text-gray-600 hover:underline">Ieșire</button>
        </form>
      </div>

      <form action={addTodo} className="flex gap-2">
        <input
          name="title"
          placeholder="Adaugă un todo..."
          required
          className="flex-1 border rounded px-3 py-2"
        />
        <button className="bg-black text-white rounded px-4 py-2">Adaugă</button>
      </form>

      <ul className="space-y-2">
        {todos?.map((todo) => (
          <li
            key={todo.id}
            className="flex items-center gap-3 border rounded px-3 py-2"
          >
            <form action={toggleTodo.bind(null, todo.id, !todo.is_complete)}>
              <button
                type="submit"
                className={`w-5 h-5 rounded border flex items-center justify-center ${
                  todo.is_complete ? "bg-green-500 text-white" : ""
                }`}
              >
                {todo.is_complete ? "✓" : ""}
              </button>
            </form>
            <span className={todo.is_complete ? "line-through text-gray-400" : ""}>
              {todo.title}
            </span>
            <form action={deleteTodo.bind(null, todo.id)} className="ml-auto">
              <button className="text-red-500 text-sm hover:underline">
                Șterge
              </button>
            </form>
          </li>
        ))}
        {(!todos || todos.length === 0) && (
          <li className="text-gray-500 text-center py-4">Niciun todo încă.</li>
        )}
      </ul>
    </main>
  );
}
