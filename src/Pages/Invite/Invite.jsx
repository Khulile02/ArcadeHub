// src/Pages/Invite/InvitePage.jsx
import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Confetti from "react-confetti";
import emailjs from "@emailjs/browser"; // ✅ ADD
import "./invite.css";

import girlWin from "../../Assets/Images/girl-win.jpeg";

// ===============================
// ✅ EMAIL (EmailJS) CONFIG
// Put YOUR details here
// ===============================
const EMAIL_TO = "your@email.com"; // ✅ <-- PUT YOUR EMAIL HERE (where you want to receive it)

const EMAILJS_SERVICE_ID = "service_xxxxx";
const EMAILJS_TEMPLATE_ID = "template_xxxxx";
const EMAILJS_PUBLIC_KEY = "xxxxxxxxxxxxxxxxxxxx";

export default function InvitePage() {
  const navigate = useNavigate();

  const activityOptions = useMemo(
    () => ["Movies 🍿", "Arcade / Games 🎯", "Picnic / Sunset 🌇", "Stay-in (cozy night) 🕯️"],
    []
  );

  const restaurantOptions = useMemo(
    () => ["Italian 🍝", "Sushi 🍣", "Steakhouse 🥩", "Café / Brunch ☕"],
    []
  );
const EMAIL_TO = "krndondo@gmail,com";
  const invite = useMemo(
    () => ({
      date: "Friday, 14 February",
      time: "18:30",
      pickupPoint: "I’ll confirm this with you",
      outfit: "Smart casual / anything you feel amazing in",
    }),
    []
  );

  const [step, setStep] = useState("greeting"); // greeting -> questions -> invite -> summary
  const [sending, setSending] = useState(false);
  const [sentState, setSentState] = useState("idle"); // idle | sent | not_configured | failed

  const [done, setDone] = useState(false);
  const [showBlackout, setShowBlackout] = useState(false);

  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1024,
    height: typeof window !== "undefined" ? window.innerHeight : 768,
  });

  const [pageHeight, setPageHeight] = useState(
    Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
      window.innerHeight
    )
  );

  const [form, setForm] = useState({
    greetingName: "",
    activity: "",
    activityOther: "",
    restaurant: "",
    restaurantOther: "",
    pickupPoint: "",
    outfit: "",
  });

  useEffect(() => {
    window.scrollTo({ top: 120, behavior: "auto" });
  }, []);

  useEffect(() => {
    const updateSizes = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });

      const fullHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        window.innerHeight
      );
      setPageHeight(fullHeight);
    };

    window.addEventListener("resize", updateSizes);
    updateSizes();
    return () => window.removeEventListener("resize", updateSizes);
  }, []);

  useEffect(() => {
    const fullHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
      window.innerHeight
    );
    setPageHeight(fullHeight);
  }, [step, done, showBlackout, sending, sentState, form]);

  const setField = (key, value) => setForm((p) => ({ ...p, [key]: value }));

  const resolved = useMemo(() => {
    const activity =
      form.activityOther?.trim() ? form.activityOther.trim() : form.activity || "Not chosen";
    const restaurant =
      form.restaurantOther?.trim()
        ? form.restaurantOther.trim()
        : form.restaurant || "Not chosen";
    const pickupPoint = form.pickupPoint?.trim() ? form.pickupPoint.trim() : invite.pickupPoint;
    const outfit = form.outfit?.trim() ? form.outfit.trim() : invite.outfit;

    return {
      greetingName: form.greetingName?.trim() || "My love",
      activity,
      restaurant,
      pickupPoint,
      outfit,
      date: invite.date,
      time: invite.time,
      destination: "Secret 😉",
    };
  }, [form, invite]);

  function isEmailConfigured() {
    const ok =
      EMAIL_TO &&
      EMAILJS_SERVICE_ID &&
      EMAILJS_TEMPLATE_ID &&
      EMAILJS_PUBLIC_KEY &&
      EMAIL_TO.includes("@") &&
      EMAILJS_SERVICE_ID !== "service_xxxxx" &&
      EMAILJS_TEMPLATE_ID !== "template_xxxxx" &&
      EMAILJS_PUBLIC_KEY !== "xxxxxxxxxxxxxxxxxxxx";
    return Boolean(ok);
  }

  async function sendInviteEmail(payload) {
    // ✅ You control the email template fields here
    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        to_email: EMAIL_TO, // ✅ YOUR EMAIL
        greeting_name: payload.greetingName,
        activity: payload.activity,
        restaurant: payload.restaurant,
        pickup_point: payload.pickupPoint,
        outfit: payload.outfit,
        date: payload.date,
        time: payload.time,
        destination: payload.destination,
      },
      { publicKey: EMAILJS_PUBLIC_KEY }
    );
  }

  async function onSubmitAnswers(e) {
    e.preventDefault();

    // Instant UX: show invite immediately
    setStep("invite");

    try {
      setSending(true);
      setSentState("idle");

      if (!isEmailConfigured()) {
        setSentState("not_configured");
        return;
      }

      await sendInviteEmail(resolved);
      setSentState("sent");
    } catch {
      setSentState("failed");
    } finally {
      setSending(false);
    }
  }

  const goToHub = () => navigate("/hub");

  const handleDone = () => {
    setDone(true);
    setTimeout(() => setShowBlackout(true), 900);
  };

  return (
    <div className="inv-page">
      {done && (
        <div className="confetti-layer">
          <Confetti
            width={windowSize.width}
            height={pageHeight}
            numberOfPieces={380}
            recycle={false}
          />
        </div>
      )}

      {showBlackout && (
        <div className="blackout" role="dialog" aria-modal="true">
          <div className="blackout-card">
            <img className="blackout-img" src={girlWin} alt="win" />
            <div className="blackout-title">See you soon my love</div>
            <div className="blackout-sub">💜</div>

            <div className="blackout-actions">
              <button className="primary" type="button" onClick={goToHub}>
                Back to Hub →
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="inv-shell">
        <div className="inv-top">
          <h1 className="inv-title">Valentine Invitation 💌</h1>
          <button className="ghost" type="button" onClick={goToHub}>
            ← Back to Hub
          </button>
        </div>

        {step === "greeting" && (
          <div className="card">
            <div className="cardTitle">Greetings</div>
            <p className="muted">
              First, a quick hello — then two short questions to plan the best vibe.
            </p>

            <label className="field">
              <span className="label">Her name (optional)</span>
              <input
                className="input"
                value={form.greetingName}
                onChange={(e) => setField("greetingName", e.target.value)}
                placeholder="e.g. Naledi"
              />
            </label>

            <div className="btnRow">
              <button className="primary" type="button" onClick={() => setStep("questions")}>
                Start ✨
              </button>
            </div>
          </div>
        )}

        {step === "questions" && (
          <form className="card" onSubmit={onSubmitAnswers}>
            <div className="cardTitle">Quick questions</div>

            <div className="section">
              <div className="sectionTitle">1) What activities do you want?</div>

              <div className="radioGrid">
                {activityOptions.map((opt) => (
                  <label key={opt} className={"pill" + (form.activity === opt ? " selected" : "")}>
                    <input
                      type="radio"
                      name="activity"
                      value={opt}
                      checked={form.activity === opt}
                      onChange={(e) => setField("activity", e.target.value)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>

              <label className="field inline">
                <span className="label">Other</span>
                <input
                  className="input"
                  value={form.activityOther}
                  onChange={(e) => setField("activityOther", e.target.value)}
                  placeholder="Type something extra…"
                />
              </label>
            </div>

            <div className="section">
              <div className="sectionTitle">2) What type of restaurant?</div>

              <div className="radioGrid">
                {restaurantOptions.map((opt) => (
                  <label
                    key={opt}
                    className={"pill" + (form.restaurant === opt ? " selected" : "")}
                  >
                    <input
                      type="radio"
                      name="restaurant"
                      value={opt}
                      checked={form.restaurant === opt}
                      onChange={(e) => setField("restaurant", e.target.value)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>

              <label className="field inline">
                <span className="label">Other</span>
                <input
                  className="input"
                  value={form.restaurantOther}
                  onChange={(e) => setField("restaurantOther", e.target.value)}
                  placeholder="Type something extra…"
                />
              </label>
            </div>

            <div className="section">
              <div className="sectionTitle">Invite details (shown on the invite)</div>

              <label className="field">
                <span className="label">Pick-up point</span>
                <input
                  className="input"
                  value={form.pickupPoint}
                  onChange={(e) => setField("pickupPoint", e.target.value)}
                  placeholder={invite.pickupPoint}
                />
              </label>

              <label className="field">
                <span className="label">What should she wear?</span>
                <input
                  className="input"
                  value={form.outfit}
                  onChange={(e) => setField("outfit", e.target.value)}
                  placeholder={invite.outfit}
                />
              </label>
            </div>

            <div className="btnRow">
              <button className="ghost" type="button" onClick={() => setStep("greeting")}>
                ← Back
              </button>

              <button className="primary" type="submit">
                Generate invite 🎀
              </button>
            </div>

            <p className="tiny">Destination stays a surprise — the invite won’t mention where.</p>
          </form>
        )}

        {step === "invite" && (
          <div className="card">
            <div className="cardTitle">You are invited 💖</div>

            <div className="inviteCard">
              <div className="row">
                <span className="k">To</span>
                <span className="v">{resolved.greetingName}</span>
              </div>
              <div className="row">
                <span className="k">Date</span>
                <span className="v">{resolved.date}</span>
              </div>
              <div className="row">
                <span className="k">Time</span>
                <span className="v">{resolved.time}</span>
              </div>
              <div className="row">
                <span className="k">Pick-up</span>
                <span className="v">{resolved.pickupPoint}</span>
              </div>
              <div className="row">
                <span className="k">Wear</span>
                <span className="v">{resolved.outfit}</span>
              </div>

              <div className="secret">Destination: {resolved.destination}</div>
            </div>

            <div className="status">
              {sending && <span className="muted">Sending answers to you…</span>}
              {!sending && sentState === "sent" && <span className="ok">Answers emailed ✅</span>}
              {!sending && sentState === "not_configured" && (
                <span className="warn">
                  Email is not connected yet. Fill in <code>EMAIL_TO</code> + your EmailJS IDs at the
                  top of this file.
                </span>
              )}
              {!sending && sentState === "failed" && (
                <span className="warn">Couldn’t send email. Check EmailJS IDs / template fields.</span>
              )}
            </div>

            <div className="btnRow">
              <button className="ghost" type="button" onClick={() => setStep("questions")}>
                Edit answers
              </button>

              <button className="primary" type="button" onClick={() => setStep("summary")}>
                Final sheet →
              </button>

              <button className="ghost" type="button" onClick={goToHub}>
                Back to Hub →
              </button>
            </div>
          </div>
        )}

        {step === "summary" && (
          <div className="card">
            <div className="finalSheetHeader">
              <div>
                <div className="cardTitle">Final sheet 💖</div>
                <p className="muted" style={{ margin: 0 }}>
                  Final arrangement — everything in one place.
                </p>
              </div>

              <div className="finalSheetBadge">
                <div className="badgeTop">Status</div>
                <div className="badgeBottom">Ready ✅</div>
              </div>
            </div>

            <div className="summaryHero">
              <div className="heroTo">
                <div className="heroLabel">To</div>
                <div className="heroValue">{resolved.greetingName}</div>
              </div>

              <div className="heroMeta">
                <div className="heroPill">
                  <div className="heroPillK">Date</div>
                  <div className="heroPillV">{resolved.date}</div>
                </div>
                <div className="heroPill">
                  <div className="heroPillK">Time</div>
                  <div className="heroPillV">{resolved.time}</div>
                </div>
                <div className="heroPill">
                  <div className="heroPillK">Destination</div>
                  <div className="heroPillV">{resolved.destination}</div>
                </div>
              </div>
            </div>

            <div className="summaryGrid">
              <div className="summaryItem">
                <div className="summaryK">Pick-up</div>
                <div className="summaryV">{resolved.pickupPoint}</div>
              </div>

              <div className="summaryItem">
                <div className="summaryK">Wear</div>
                <div className="summaryV">{resolved.outfit}</div>
              </div>

              <div className="summaryItem">
                <div className="summaryK">Activity</div>
                <div className="summaryV">{resolved.activity}</div>
              </div>

              <div className="summaryItem">
                <div className="summaryK">Restaurant</div>
                <div className="summaryV">{resolved.restaurant}</div>
              </div>
            </div>

            <div className="finalSheetFooter">
              <div className="finalNote">
                <div className="finalNoteTitle">Note</div>
                <div className="finalNoteText">Destination stays a surprise 😉</div>
              </div>

              <div className="btnRow">
                <button className="ghost" type="button" onClick={() => setStep("invite")}>
                  ← Back
                </button>

                <button className="primary" type="button" onClick={handleDone}>
                  Done 🎉
                </button>

                <button className="ghost" type="button" onClick={goToHub}>
                  Back to Hub →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
