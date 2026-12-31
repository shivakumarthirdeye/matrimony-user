import { useCallback, useState, useEffect } from "react";
import axiosInstance from "../../../lib/axiosInstance";

const supportCards = [
  { title: "Raise Complaint", desc: "Report an issue with your profile or experience" },
  { title: "Contact Support", desc: "Get in touch with our support team" },
  { title: "Payment Help", desc: "Get assistance with payments and refunds" },
  { title: "Subscription Help", desc: "Manage your membership and billing" },
  { title: "FAQ", desc: "Find answers to common questions" },
  { title: "Contact RM Support", desc: "Speak with your Relationship Manager" },
];

export default function HelpSupport() {
  const [requestType, setRequestType] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState({ text: "", type: "" });
  const [complaints, setComplaints] = useState([]);

  const fetchComplaints = useCallback(() => {
    axiosInstance.get("/complaints/my")
      .then((res) => setComplaints(res.data.data.complaints || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleSubmit = async () => {
    if (!requestType || !description)
      return setMsg({ text: "Please fill all fields", type: "error" });

    try {
      await axiosInstance.post("/complaints", {
        type: requestType,
        description: description,
      });
      setMsg({ text: "Support request submitted successfully", type: "success" });
      setRequestType("");
      setDescription("");
      fetchComplaints();
      setTimeout(() => setMsg({ text: "", type: "" }), 3000);
    } catch (err) {
      if (err.status === 201 || err.response?.status === 201) {
        setMsg({ text: "Support request submitted successfully", type: "success" });
        setRequestType("");
        setDescription("");
        fetchComplaints();
      } else {
        setMsg({ text: err.message || "Failed to submit request", type: "error" });
      }
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Open":   return "bg-yellow-100 text-yellow-700";
      case "Closed": return "bg-green-100 text-green-700";
      default:       return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-1">Help & Support</h2>
      <p className="text-sm text-gray-500 mb-6">
        Need assistance? Choose from the support options below to get help with
        your account, payments, or subscriptions.
      </p>

      {/* Support cards */}
      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {supportCards.map((card) => (
          <div
            key={card.title}
            onClick={() => setRequestType(card.title)}
            className={`border rounded-lg p-4 cursor-pointer transition-colors
              ${requestType === card.title
                ? "border-[#b91c1c] bg-red-50"
                : "hover:bg-gray-50"
              }`}
          >
            <p className="text-sm font-medium">{card.title}</p>
            <p className="text-xs text-gray-500 mt-1">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* Submit form */}
      <div className="border-t pt-6 mb-6">
        <h3 className="font-medium mb-4">Submit a Support Request</h3>

        <div className="mb-3">
          <label className="block text-sm font-medium mb-1">Request Type</label>
          <input
            value={requestType}
            onChange={(e) => setRequestType(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm"
            placeholder="e.g. Payment Issue, Profile Problem"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Describe Your Issue</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Please provide details about your issue..."
            rows={4}
            className="w-full border rounded-lg px-3 py-2 text-sm resize-none"
          />
        </div>

        {msg.text && (
          <p className={`text-sm mb-3 ${msg.type === "error" ? "text-red-600" : "text-green-600"}`}>
            {msg.text}
          </p>
        )}

        <button
          onClick={handleSubmit}
          className="cursor-pointer bg-[#b91c1c] text-white px-5 py-2 rounded-lg text-sm font-medium"
        >
          Submit Request
        </button>
      </div>

      {/* Recent Complaints from DB */}
      <div className="border-t pt-6">
        <h3 className="font-medium mb-4">Recent Complaints</h3>
        {complaints.length === 0 ? (
          <p className="text-sm text-gray-400">No complaints raised yet</p>
        ) : (
          complaints.map((c, i) => (
            <div
              key={c._id || i}
              className="flex flex-col gap-2 border-b py-3 text-sm last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="font-medium text-gray-700 sm:mr-4 sm:flex-1">{c.type}</p>
              <p className="text-xs text-gray-500 sm:mr-4 sm:flex-1 sm:truncate">{c.description}</p>
              <span className={`text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap ${getStatusStyle(c.status)}`}>
                {c.status || "Open"}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
