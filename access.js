(function () {const SUPABASE_URL = "https://fsvwxgrdgwicjrysnjkg.supabase.co";
const SUPABASE_KEY = "sb_publishable_EorWwAMzkzVCKAq1ijTI1g_64s8O3k5";

const client = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const gate = document.getElementById("access-gate");
const form = document.getElementById("access-form");
const feedback = document.getElementById("access-feedback");
const submitButton = form.querySelector("button");

// Check whether this browser already has a valid access session
const storedExpiry = localStorage.getItem("eventAccessExpiry");

if (storedExpiry && new Date(storedExpiry) > new Date()) {
  gate.hidden = true;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const code = document.getElementById("event-code").value.trim();

  feedback.textContent = "";
  submitButton.disabled = true;
  submitButton.textContent = "Checking...";

  try {
    // Create an anonymous Supabase session if needed
    let { data: { session }, error } = await client.auth.getSession();

    if (error) throw error;

    if (!session) {
      const result = await client.auth.signInAnonymously();
      if (result.error) throw result.error;
      session = result.data.session;
    }

    // Validate the shared event code on the server
    const { data, error: functionError } =
      await client.functions.invoke("validate-event-code", {
        body: { code }
      });

    if (functionError) throw functionError;

    if (!data || !data.success) {
      throw new Error(data?.error || "Incorrect access code.");
    }

    localStorage.setItem("eventAccessExpiry", data.expires_at);

    feedback.textContent = "Access granted!";
    gate.hidden = true;

  } catch (error) {
    console.error(error);
    feedback.textContent =
      error.message || "Something went wrong. Please try again.";
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Enter event →";
  }
});})();
