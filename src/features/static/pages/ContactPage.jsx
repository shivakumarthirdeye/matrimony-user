import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Send } from "lucide-react";
import { createContact } from "../contactService";

const cleanPhone = (value) => value.replace(/\D/g, "").slice(0, 10);

const validate = ({ name, phoneNumber, message }) => {
  const errors = {};
  const trimmedName = name.trim();
  const digits = phoneNumber.replace(/\D/g, "");
  const trimmedMessage = message.trim();

  if (!trimmedName) errors.name = "Name is required.";
  else if (trimmedName.length < 2) errors.name = "Name must be at least 2 characters.";

  if (!phoneNumber.trim()) errors.phoneNumber = "Phone number is required.";
  else if (digits.length !== 10) errors.phoneNumber = "Enter a valid 10 digit mobile number.";

  if (!trimmedMessage) errors.message = "Message is required.";
  else if (trimmedMessage.length < 10) errors.message = "Message must be at least 10 characters.";
  else if (trimmedMessage.length > 500) errors.message = "Message cannot exceed 500 characters.";

  return errors;
};

const ContactPage = () => {
  const { profile } = useOutletContext() || {};

  const [formData, setFormData] = useState({ name: "", phoneNumber: "", message: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  // Autofill name/phone from the logged-in user's own profile, once, without
  // overwriting anything the user has already started typing.
  useEffect(() => {
    if (prefilled) return;
    const autoName = profile?.name && profile.name !== "My Profile" ? profile.name : "";
    const autoPhone = profile?.contact?.phone && profile.contact.phone !== "-" ? profile.contact.phone : "";

    if (autoName || autoPhone) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || autoName,
        phoneNumber: prev.phoneNumber || cleanPhone(autoPhone),
      }));
      setPrefilled(true);
    }
  }, [profile, prefilled]);

  const isInvalid = useMemo(() => Object.keys(errors).length > 0, [errors]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: name === "phoneNumber" ? cleanPhone(value) : value }));
    setStatus(null);
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleBlur = () => setErrors(validate(formData));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(formData);
    setErrors(nextErrors);
    setStatus(null);

    if (Object.keys(nextErrors).length) return;

    try {
      setLoading(true);
      await createContact({
        name: formData.name.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        message: formData.message.trim(),
      });
      setFormData((prev) => ({ ...prev, message: "" }));
      setStatus({ type: "success", message: "Your message has been sent. Our team will get back to you shortly." });
    } catch (error) {
      setStatus({ type: "error", message: error?.message || "Unable to send your message. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-white px-4 py-8 sm:px-6 sm:py-12 lg:px-10 xl:px-16">
      <div className="mx-auto max-w-[1100px]">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#dc1739] sm:text-sm sm:tracking-[0.14em]">
          Contact
        </p>

        <h1 className="mt-2 font-serif text-2xl font-bold leading-tight text-gray-950 sm:mt-3 sm:text-4xl lg:text-5xl">
          Contact Us
        </h1>

        <div className="mt-6 space-y-4 sm:mt-10 sm:space-y-6">
          <article className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-base font-semibold text-gray-950 sm:text-xl">Get in Touch</h2>
            <p className="mt-2 text-sm font-normal leading-6 text-gray-600 sm:mt-3 sm:text-base sm:leading-7">
              If you have any questions, concerns, or require assistance, send us a message below.
            </p>

            <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4 sm:mt-6">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-gray-800">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter your name"
                  className={`mt-2 h-11 w-full rounded-md border bg-white px-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#dc003d] focus:ring-2 focus:ring-[#fff0f4] ${
                    errors.name ? "border-[#dc1739]" : "border-gray-300"
                  }`}
                />
                {errors.name ? <p className="mt-1 text-xs font-medium text-[#b5122e]">{errors.name}</p> : null}
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-sm font-medium text-gray-800">
                  Phone Number
                </label>
                <input
                  id="contact-phone"
                  name="phoneNumber"
                  type="tel"
                  inputMode="tel"
                  maxLength={10}
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="+91"
                  className={`mt-2 h-11 w-full rounded-md border bg-white px-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#dc003d] focus:ring-2 focus:ring-[#fff0f4] ${
                    errors.phoneNumber ? "border-[#dc1739]" : "border-gray-300"
                  }`}
                />
                {errors.phoneNumber ? (
                  <p className="mt-1 text-xs font-medium text-[#b5122e]">{errors.phoneNumber}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-gray-800">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  maxLength={500}
                  value={formData.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Write your message"
                  className={`mt-2 w-full resize-none rounded-md border bg-white px-3 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#dc003d] focus:ring-2 focus:ring-[#fff0f4] ${
                    errors.message ? "border-[#dc1739]" : "border-gray-300"
                  }`}
                />
                <div className="mt-1 flex items-center justify-between">
                  {errors.message ? (
                    <p className="text-xs font-medium text-[#b5122e]">{errors.message}</p>
                  ) : (
                    <span />
                  )}
                  <span className="text-xs text-gray-400">{formData.message.length}/500</span>
                </div>
              </div>

              {status ? (
                <p
                  className={`rounded-md px-3 py-2 text-sm font-medium ${
                    status.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-[#b5122e]"
                  }`}
                  role="status"
                >
                  {status.message}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#dc1739] px-5 text-sm font-semibold text-white transition hover:bg-[#bd1230] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
              >
                {loading ? "Sending..." : "Send Message"}
                {!loading ? <Send className="h-4 w-4" /> : null}
              </button>

              {isInvalid ? (
                <span className="sr-only">Please fix the highlighted contact form fields.</span>
              ) : null}
            </form>
          </article>

          <article className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-base font-semibold text-gray-950 sm:text-xl">Customer Support</h2>
            <p className="mt-2 text-sm font-normal leading-6 text-gray-600 sm:mt-3 sm:text-base sm:leading-7">
              Email: support@shubhakalyana.com
            </p>
            <p className="mt-2 text-sm font-normal leading-6 text-gray-600 sm:mt-3 sm:text-base sm:leading-7">
              Phone: +91 96866 83147
            </p>
            <p className="mt-2 text-sm font-normal leading-6 text-gray-600 sm:mt-3 sm:text-base sm:leading-7">
              Available Monday to Saturday, 10 AM – 6 PM IST.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
