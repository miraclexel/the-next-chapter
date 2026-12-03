
// Supabase connection
const SUPABASE_URL = "https://fsvwxgrdgwicjrysnjkg.supabase.co";
const SUPABASE_KEY = "sb_publishable_EorWwAMzkzVCKAq1ijTI1g_64s8O3k5";

const client = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// Mobile navigation
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav-links");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const open = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
}

// Character counter
const message = document.querySelector("#message");
const counter = document.querySelector("#char-count");

if (message && counter) {
  const update = () => {
    counter.textContent = message.value.length + " / 500";
  };

  message.addEventListener("input", update);
  update();
}

// Contribution form
const form = document.querySelector("#contribution-form");

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const feedback = document.querySelector("#form-feedback");
    const submitButton = form.querySelector('button[type="submit"]');

    const content = message.value.trim();
    const category = new FormData(form)
      .get("category")
      .toLowerCase();

    if (!content) {
      feedback.textContent =
        "Add a few words before submitting your contribution.";
      message.focus();
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";
    feedback.textContent = "";

    try {
      // Check for an existing authorised session
      const { data: { session }, error: sessionError } =
        await client.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session) {
        throw new Error(
          "Please return to the welcome page and enter the event code first."
        );
      }

      // Save the contribution
      const { error } = await client
        .from("contributions")
        .insert({
          category: category,
          content: content
        });

      if (error) throw error;

      feedback.textContent =
        "Your contribution has been shared. Thank you!";

      form.reset();
      const event = new Event("input");
      message.dispatchEvent(event);

    } catch (error) {
      console.error("Contribution error:", error);
      feedback.textContent =
        error.message || "Something went wrong. Please try again.";
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML =
        'Preview contribution <span>↗</span>';
    }
  });
}

// Live collective wall
const wall = document.querySelector("#wall-grid");

if (wall) {
  const wallFeedback = document.querySelector("#wall-feedback");
  const wallCount = document.querySelector("#wall-count");

  async function loadContributions() {
    wallFeedback.textContent = "Loading contributions...";

    try {
      const { data, error } = await client
        .from("contributions")
        .select("id, category, content, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;

      wall.innerHTML = "";

      if (!data.length) {
        wallFeedback.textContent =
          "No contributions yet. Be the first to share your thoughts.";
        wallCount.textContent = "0 CONTRIBUTIONS";
        return;
      }

      data.forEach((item, index) => {
        const card = document.createElement("article");
        card.className = "thought-card thought-light";

        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = item.category.toUpperCase();

        const quote = document.createElement("blockquote");
        quote.textContent = item.content;

        const bottom = document.createElement("div");
        bottom.className = "card-bottom";

        const label = document.createElement("span");
        label.textContent = "SHARED WITH THE COLLECTIVE";

        const number = document.createElement("span");
        number.textContent =
          String(index + 1).padStart(2, "0");

        bottom.append(label, number);
        card.append(tag, quote, bottom);
        wall.appendChild(card);
      });

      wallFeedback.textContent = "";
      wallCount.textContent =
        data.length + (data.length === 1
          ? " CONTRIBUTION"
          : " CONTRIBUTIONS");

    } catch (error) {
      console.error("Collective wall error:", error);
      wallFeedback.textContent =
        "We couldn't load contributions. Please refresh and try again.";
    }
  }

  loadContributions();
}
