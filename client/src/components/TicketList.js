import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { socket } from "../App";

export default function TicketList({ api, user }) {
  const [tickets, setTickets] = useState([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchTickets();
  }, [q, statusFilter]);

  useEffect(() => {
    socket.on("ticket-created", fetchTickets);
    socket.on("ticket-updated", fetchTickets);
    socket.on("comment-added", fetchTickets);
    return () => {
      socket.off("ticket-created");
      socket.off("ticket-updated");
      socket.off("comment-added");
    };
  }, []);

  async function fetchTickets() {
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (statusFilter) params.set("status", statusFilter);
      const res = await fetch(`${api}/tickets?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch tickets");
      const data = await res.json();
      setTickets(data);
    } catch (e) {
      console.error(e);
    }
  }

  async function saveUpdate(id, updates) {
    try {
      const res = await fetch(`${api}/tickets/${id}`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const updated = await res.json();
        setTickets((prev) =>
          prev.map((t) => (t._id === id ? { ...updated, isEditing: false } : t))
        );
      }
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="bg-white dark:bg-gray-900 p-4 shadow-md rounded transition-colors duration-300">
      {/* Filters */}
      <div className="flex items-center gap-2 mb-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search tickets"
          className="px-3 py-2 border rounded flex-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="">All</option>
          <option>New</option>
          <option>In Progress</option>
          <option>Done</option>
        </select>
      </div>

      {/* Ticket List */}
      {Array.isArray(tickets) && tickets.length > 0 ? (
        tickets.map((t) => (
          <div
            key={t._id}
            className="border border-gray-200 dark:border-gray-700 py-3 px-3 mb-3 rounded-md bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            {t.isEditing ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveUpdate(t._id, {
                    title: t.editTitle,
                    description: t.editDescription,
                    priority: t.editPriority,
                  });
                }}
                className="space-y-2"
              >
                <input
                  value={t.editTitle}
                  onChange={(e) =>
                    setTickets((prev) =>
                      prev.map((tk) =>
                        tk._id === t._id
                          ? { ...tk, editTitle: e.target.value }
                          : tk
                      )
                    )
                  }
                  className="w-full px-3 py-2 border rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-green-500 focus:outline-none"
                />
                <textarea
                  value={t.editDescription}
                  onChange={(e) =>
                    setTickets((prev) =>
                      prev.map((tk) =>
                        tk._id === t._id
                          ? { ...tk, editDescription: e.target.value }
                          : tk
                      )
                    )
                  }
                  className="w-full px-3 py-2 border rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-green-500 focus:outline-none"
                />
                <select
                  value={t.editPriority}
                  onChange={(e) =>
                    setTickets((prev) =>
                      prev.map((tk) =>
                        tk._id === t._id
                          ? { ...tk, editPriority: e.target.value }
                          : tk
                      )
                    )
                  }
                  className="px-3 py-2 border rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-green-500 focus:outline-none"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
                <div className="flex gap-2">
                  <button className="px-4 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition">
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTickets((prev) =>
                        prev.map((tk) =>
                          tk._id === t._id ? { ...tk, isEditing: false } : tk
                        )
                      )
                    }
                    className="px-4 py-1.5 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-gray-100 rounded hover:bg-gray-400 dark:hover:bg-gray-500 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex justify-between items-start">
                <div>
                  <Link
                    to={`/tickets/${t._id}`}
                    className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                  >
                    {t.title}
                  </Link>
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    {t.description}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Priority: {t.priority} • By: {t.createdBy}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="text-sm">{t.status}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Assigned: {t.assignedTo || "-"}
                  </div>
                  <button
                    onClick={() =>
                      setTickets((prev) =>
                        prev.map((tk) =>
                          tk._id === t._id
                            ? {
                                ...tk,
                                isEditing: true,
                                editTitle: t.title,
                                editDescription: t.description,
                                editPriority: t.priority,
                              }
                            : tk
                        )
                      )
                    }
                    className="text-xs px-2 py-1 bg-yellow-300 dark:bg-yellow-500 dark:text-gray-900 rounded hover:bg-yellow-400 dark:hover:bg-yellow-400 transition"
                  >
                    ✏️ Edit
                  </button>
                </div>
              </div>
            )}
          </div>
        ))
      ) : (
        <div className="text-sm text-gray-500 dark:text-gray-400">
          No tickets found
        </div>
      )}
    </div>
  );
}
