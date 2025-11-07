import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function TicketForm({ api, user }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const navigate = useNavigate();

  function headers() {
    const h = { "Content-Type": "application/json" };
    if (user) {
      h["x-user"] = user.name;
      h["x-role"] = user.role;
    }
    return h;
  }

  async function submit(e) {
    e.preventDefault();
    if (!title) return alert("Title required");
    try {
      const res = await fetch(`${api}/tickets`, {
        credentials: "include",
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ title, description, priority }),
      });
      if (!res.ok) throw new Error("create failed");
      const created = await res.json();
      // navigate to ticket detail
      navigate(`/tickets/${created._id || created.id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to create ticket");
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-4 shadow rounded">
      <h3 className="font-semibold mb-2">Create Ticket</h3>
      <form onSubmit={submit} className="space-y-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full px-2 py-1 border rounded bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-100"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          className="w-full px-2 py-1 border rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="w-full px-2 py-1 border rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        >
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <button className="w-full px-3 py-2 bg-blue-600 text-white rounded">
          Create
        </button>
      </form>
    </div>
  );
}
