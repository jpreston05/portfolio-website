"use client";

import emailjs from "@emailjs/browser";
import { motion } from "framer-motion";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import { c } from "@/components/palette";
import { EASE_SNAPPY } from "@/lib/motion";

/* The contact form — rendered on the /contact page.
   Sends via EmailJS (the public key is passed per-send, so no init needed). */

const fieldClass =
  "rounded-lg bg-[#3A423D] p-3.5 text-base text-[#ECECEA] transition-shadow " +
  "placeholder:text-[#A6B0A8] focus:outline-none focus:ring-2 focus:ring-[#DB5461]";

export const ContactForm = () => {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [formStatus, setFormStatus] = useState({
    submitting: false,
    success: false,
    error: false,
    message: "",
  });

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormStatus({ submitting: true, success: false, error: false, message: "" });

    try {
      await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        {
          name: formData.name,
          email: formData.email,
          message: formData.message,
        },
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!
      );

      setFormStatus({
        submitting: false,
        success: true,
        error: false,
        message: "Message sent successfully! I will get back to you soon.",
      });
      setFormData({ name: "", email: "", message: "" });
    } catch {
      setFormStatus({
        submitting: false,
        success: false,
        error: true,
        message:
          "Something went wrong sending your message. Please try again, or use the email below.",
      });
    }
  };

  return (
    // flex-1 + the textarea's flex-1: when the card around the form is taller
    // than the form needs (on /contact it stretches to match the cards beside
    // it), the message box absorbs the extra height.
    <form className="flex flex-1 flex-col gap-3" onSubmit={handleSubmit}>
      {/* Labels are visually hidden (the placeholders carry the visual design)
          but real, so the fields keep their names for screen readers and after
          the placeholder disappears mid-typing. */}
      <label htmlFor="contact-name" className="sr-only">
        Your name
      </label>
      <input
        id="contact-name"
        type="text"
        name="name"
        placeholder="Your name…"
        autoComplete="name"
        required
        value={formData.name}
        onChange={handleInputChange}
        className={fieldClass}
      />
      <label htmlFor="contact-email" className="sr-only">
        Your email
      </label>
      <input
        id="contact-email"
        type="email"
        name="email"
        placeholder="Your email…"
        autoComplete="email"
        required
        value={formData.email}
        onChange={handleInputChange}
        className={fieldClass}
      />
      <label htmlFor="contact-message" className="sr-only">
        Your message
      </label>
      <textarea
        id="contact-message"
        name="message"
        placeholder="Your message…"
        required
        value={formData.message}
        onChange={handleInputChange}
        className={`${fieldClass} min-h-[140px] flex-1 resize-none`}
      />
      {/* heroInk, not bg, for text on pink — bg is 4.36:1, heroInk 4.89:1 AA. */}
      <motion.button
        type="submit"
        className="depth-cta rounded-lg px-4 py-3 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        style={{ background: c.accent, color: c.heroInk }}
        whileHover={formStatus.submitting ? undefined : { y: -2, filter: "brightness(1.08)" }}
        whileTap={formStatus.submitting ? undefined : { scale: 0.98 }}
        disabled={formStatus.submitting}
        aria-busy={formStatus.submitting}
      >
        {formStatus.submitting ? "Sending…" : "Send Message"}
      </motion.button>

      {formStatus.message && (
        <motion.div
          role={formStatus.success ? "status" : "alert"}
          aria-live={formStatus.success ? "polite" : "assertive"}
          className="mt-1 flex items-center gap-2 rounded-lg border p-3 text-sm font-medium"
          style={{
            // Error red is #F98D8D (5.4:1 on surface) — #F87171 missed AA at 4.4:1.
            borderColor: formStatus.success ? "rgba(74,222,128,0.3)" : "rgba(249,141,141,0.3)",
            background: formStatus.success ? "rgba(74,222,128,0.08)" : "rgba(249,141,141,0.08)",
            color: formStatus.success ? "#4ade80" : "#F98D8D",
          }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE_SNAPPY }}
        >
          {formStatus.success ? (
            <FiCheckCircle className="shrink-0 text-base" aria-hidden />
          ) : (
            <FiAlertCircle className="shrink-0 text-base" aria-hidden />
          )}
          <span>{formStatus.message}</span>
        </motion.div>
      )}

      {/* Direct-email fallback — the recovery path when the form (EmailJS)
          fails, and the channel for people who prefer their own mail client.
          Text stays ink; only the underline takes the accent on hover (pink
          text on these surfaces misses AA). */}
      <p className="mt-2 text-sm" style={{ color: c.muted }}>
        Prefer email?{" "}
        <motion.a
          href="mailto:jackdeanpreston@gmail.com"
          whileHover={{ color: "#DB5461" }}
          transition={{ duration: 0.2, ease: EASE_SNAPPY }}
          className="font-medium text-[#ECECEA] underline decoration-[#4A524C] underline-offset-4"
        >
          jackdeanpreston@gmail.com
        </motion.a>
      </p>
    </form>
  );
};
