
const SUPABASE_URL = "https://fsvwxgrdgwicjrysnjkg.supabase.co";
const SUPABASE_KEY = "sb_publishable_EorWwAMzkzVCKAq1ijTI1g_64s8O3k5";

const client = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const gate = document.getElementById("access-gate");
const form = document.getElementById("access-form");
const feedback = document.getElementById("access-feedback");
const submitButton = form.querySelector("button");
feedback.textContent = "Diagnostic: access.js is running.";

const STORAGE_KEY = "next-chapter-access-expiry";

function unlockWebsite() {
  gate.hidden = true;
}

function showGate() {
  gate.hidden = false;
}

// Check whether this browser has an unexpired access grant.
const savedExpiry = Number(localStorage.getItem(STORAGE_KEY));

if (savedExpiry && savedExpiry > Date.now()) {
  unlockWebsite();
} else {
  localStorage.removeItem(STORAGE_KEY);
  showGate();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const code = document
    .getElementById("event-code")
    .value.trim();

  feedback.textContent = "Checking your access…";
  submitButton.disabled = true;

  try {
    // Reuse an existing anonymous session where possible.
    let { data: { session }, error: sessionError } =
      await client.auth.getSession();

    if (sessionError) throw sessionError;

    // Create an anonymous account if this browser has none.
    if (!session) {
      const { data, error } =
        await client.auth.signInAnonymously();

      if (error) throw error;
      session = data.session;
    }

    // Ask our server-side function to validate the code.
    const { data, error } = await client.functions.invoke(
      "validate-event-code",
      { body: { code } }
    );

    if (error) {
      let message = "Unable to validate the code.";
      try {
        const details = await error.context.json();
        if (details.error) message = details.error;
      } catch (_) {}
      throw new Error(message);
    }

    if (!data?.success || !data.expires_at) {
      throw new Error("Access could not be confirmed.");
    }

    // Remember the server-confirmed expiry in this browser.
    localStorage.setItem(
      STORAGE_KEY,
      String(new Date(data.expires_at).getTime())
    );

    feedback.textContent = "Access granted!";
    unlockWebsite();

  } catch (error) {
    console.error("Access error:", error);
    feedback.textContent =
      error.message || "Something went wrong. Please try again.";
  } finally {
    submitButton.disabled = false;
  }
});
