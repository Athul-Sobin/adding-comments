import React, { useState } from "react";
import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function CommentsMinimalPaginated() {
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState("");
  const [page, setPage] = useState(1);
  const limit = 5;

  const fetchComments = async (page) => {
    const skip = (page - 1) * limit;
    const res = await axios.get(
      `https://dummyjson.com/comments?limit=${limit}&skip=${skip}`
    );
    return res.data;
  };

  const { data, isLoading } = useQuery({
    queryKey: ["comments", page],
    queryFn: () => fetchComments(page),
    keepPreviousData: true
  });

  const postComment = async (comment) => {
    const res = await axios.post("https://dummyjson.com/comments/add", {
      body: comment,
      postId: 1,
      userId: 1
    });
    return res.data;
  };

  const addComment = useMutation({
    mutationFn: postComment,
    onSuccess: () => {
      queryClient.invalidateQueries(["comments", page]);
    }
  });

  const handleAdd = () => {
    if (!newComment.trim()) return;
    addComment.mutate(newComment);
    setNewComment("");
  };

  if (isLoading) return <p>Loading...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Comments - Page {page}</h2>

      <input
        type="text"
        placeholder="Enter comment"
        value={newComment}
        onChange={(e) => setNewComment(e.target.value)}
      />
      <button onClick={handleAdd} disabled={addComment.isLoading}>
        {addComment.isLoading ? "Posting..." : "Add"}
      </button>

      <ul>
        {data.comments.map((c) => (
          <li key={c.id}>
            <strong>{c.user?.username}:</strong> {c.body}
          </li>
        ))}
      </ul>

      <button
        onClick={() => setPage((p) => p - 1)}
        disabled={page === 1}
      >
        Previous
      </button>
      <button
        onClick={() => setPage((p) => p + 1)}
        disabled={page === Math.ceil(data.total / limit)}
      >
        Next
      </button>
    </div>
  );
}
