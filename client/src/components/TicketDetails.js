//TicketDetails page
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { socket } from "../App";

export default function TicketDetails({ api, user }) {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (id) fetchTicket();
  }, [id]);

  useEffect(() => {
    socket.on("ticket-updated", (data) => {
      if (String(data._id) === String(id)) setTicket(data);
    });
    socket.on("comment-added", (data) => {
      if (String(data.ticketId) === String(id)) fetchTicket();
    });
    return () => {
      socket.off("ticket-updated");
      socket.off("comment-added");
    };
  }, [id]);

  function headers() {
    const h = { "Content-Type": "application/json" };
    if (user) {
      h["x-user"] = user.name;
      h["x-role"] = user.role;
    }
    return h;
  }

  async function fetchTicket() {
    try {
      const res = await fetch(`${api}/tickets/${id}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const t = await res.json();
      setTicket(t);
      setForm({
        title: t.title,
        description: t.description,
        priority: t.priority,
        status: t.status,
        assignedTo: t.assignedTo || "",
      });
    } catch (e) {
      console.error(e);
    }
  }

  async function addComment(e) {
    e.preventDefault();
    if (!comment) return;
    try {
      const res = await fetch(`${api}/tickets/${id}/comments`, {
        credentials: "include",
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ body: comment }),
      });
      if (!res.ok) throw new Error("comment failed");
      setComment("");
      fetchTicket();
    } catch (err) {
      console.error(err);
    }
  }

  async function saveUpdates(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${api}/tickets/${id}`, {
        credentials: "include",
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("update failed");
      const updated = await res.json();
      setTicket(updated);
      setEditing(false);
    } catch (err) {
      console.error(err);
    }
  }

  if (!ticket)
    return (
      <div className="bg-white dark:bg-gray-800 p-4 shadow rounded">
        Loading...
      </div>
    );

  return (
    <div className="bg-white dark:bg-gray-800 p-4 shadow rounded">
      <div className="flex justify-between items-start">
        <div>
          {editing ? (
            <form onSubmit={saveUpdates} className="space-y-2">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-2 py-1 border rounded"
              />
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full px-2 py-1 border rounded"
              />
              <div className="flex gap-2">
                <select
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value })
                  }
                  className="px-2 py-1 border rounded"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="px-2 py-1 border rounded"
                >
                  <option>open</option>
                  <option>in-progress</option>
                  <option>closed</option>
                </select>
                <input
                  placeholder="Assign to"
                  value={form.assignedTo}
                  onChange={(e) =>
                    setForm({ ...form, assignedTo: e.target.value })
                  }
                  className="px-2 py-1 border rounded"
                />
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 bg-green-600 text-white rounded">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-3 py-1 bg-gray-300 rounded"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <h2 className="text-xl font-semibold">{ticket.title}</h2>
              <div className="text-sm text-gray-600 dark:text-gray-300">
                {ticket.description}
              </div>
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Priority: {ticket.priority} • Status: {ticket.status} • Created
                by: {ticket.createdBy}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Assigned to: {ticket.assignedTo || "-"}
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {new Date(ticket.createdAt).toLocaleString()}
          </div>
          {!editing &&
            user &&
            (user.role === "agent" ||
              user.role === "admin" ||
              user.name === ticket.createdBy) && (
              <button
                onClick={() => setEditing(true)}
                className="px-3 py-1 bg-blue-600 text-white rounded"
              >
                Edit
              </button>
            )}
          <button
            onClick={() => navigate(-1)}
            className="px-3 py-1 bg-gray-200 rounded"
          >
            Back
          </button>
        </div>
      </div>

      <section className="mt-4">
        <h3 className="font-semibold">Comments</h3>
        <div className="mt-2 space-y-2">
          {ticket.comments && ticket.comments.length ? (
            ticket.comments.map((c, i) => (
              <div key={i} className="p-2 border rounded">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  <strong>{c.author}</strong>{" "}
                  <span className="text-gray-400">
                    • {new Date(c.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="text-sm">{c.body}</div>
              </div>
            ))
          ) : (
            <div className="text-sm text-gray-500 dark:text-gray-400">
              No comments
            </div>
          )}
        </div>

        <form onSubmit={addComment} className="mt-3">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write a comment..."
            className="w-full px-2 py-1 border rounded"
          />
          <button className="mt-2 px-3 py-1 bg-blue-600 text-white rounded">
            Add Comment
          </button>
        </form>
      </section>
    </div>
  );
}
