
(function () {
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
        feedback.textContent = "Add a few words before submitting.";
        message.focus();
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";

      try {
        const { data: { session }, error: sessionError } =
          await client.auth.getSession();

        if (sessionError) throw sessionError;
        if (!session) {
          throw new Error("Please enter the event code first.");
        }

        const { error } = await client
          .from("contributions")
          .insert({ category, content });

        if (error) throw error;

        feedback.textContent =
          "Your contribution has been shared. Thank you!";

        form.reset();
        message.dispatchEvent(new Event("input"));

      } catch (error) {
        console.error(error);
        feedback.textContent =
          error.message || "Something went wrong.";
      } finally {
        submitButton.disabled = false;
        submitButton.innerHTML =
          'Preview contribution <span>↗</span>';
      }
    });
  }

  // Live collective wall and comments
  const wall = document.querySelector("#wall-grid");

  if (wall) {
    const wallFeedback = document.querySelector("#wall-feedback");
    const wallCount = document.querySelector("#wall-count");

    async function loadContributions() {
      wallFeedback.textContent = "Loading contributions...";

      try {
        const { data: contributions, error } = await client
          .from("contributions")
          .select("id, category, content, created_at")
          .order("created_at", { ascending: false });

        if (error) throw error;

        const { data: comments, error: commentError } = await client
          .from("comments")
          .select("id, contribution_id, content, created_at")
          .order("created_at", { ascending: true });

        if (commentError) throw commentError;

        wall.innerHTML = "";

        if (!contributions.length) {
          wallFeedback.textContent =
            "No contributions yet. Be the first to share.";
          wallCount.textContent = "0 CONTRIBUTIONS";
          return;
        }

        contributions.forEach((item, index) => {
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
          number.textContent = String(index + 1).padStart(2, "0");

          bottom.append(label, number);
          card.append(tag, quote, bottom);

          // Comments area
          const commentSection = document.createElement("div");
          commentSection.className = "comment-section";

          const commentHeading = document.createElement("h3");
          commentHeading.textContent = "Collective wisdom";

          const commentList = document.createElement("div");
          commentList.className = "comment-list";

          const itemComments = comments.filter(
            comment => comment.contribution_id === item.id
          );

          if (!itemComments.length) {
            const empty = document.createElement("p");
            empty.className = "no-comments";
            empty.textContent =
              "No responses yet. Be the first to share a perspective.";
            commentList.appendChild(empty);
          }

          itemComments.forEach(comment => {
            const entry = document.createElement("div");
            entry.className = "comment-entry";

            const text = document.createElement("p");
            text.textContent = comment.content;

            entry.appendChild(text);
            commentList.appendChild(entry);
          });

          // New comment form
          const commentForm = document.createElement("form");
          commentForm.className = "comment-form";

          const commentInput = document.createElement("textarea");
          commentInput.name = "comment";
          commentInput.placeholder = "Share some advice or encouragement...";
          commentInput.maxLength = 1500;
          commentInput.rows = 2;
          commentInput.required = true;

          const commentButton = document.createElement("button");
          commentButton.type = "submit";
          commentButton.className = "button button-primary";
          commentButton.textContent = "Add a comment";

          const commentFeedback = document.createElement("p");
          commentFeedback.className = "comment-feedback";
          commentFeedback.setAttribute("role", "status");

          commentForm.append(
            commentInput,
            commentButton,
            commentFeedback
          );

          commentForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const content = commentInput.value.trim();

            if (!content) return;

            commentButton.disabled = true;
            commentButton.textContent = "Sending...";

            try {
              const { data: { session }, error: sessionError } =
                await client.auth.getSession();

              if (sessionError) throw sessionError;
              if (!session) {
                throw new Error("Please enter the event code first.");
              }

              const { error } = await client
                .from("comments")
                .insert({
                  contribution_id: item.id,
                  content: content
                });

              if (error) throw error;

              await loadContributions();

            } catch (error) {
              console.error("Comment error:", error);
              commentFeedback.textContent =
                error.message || "Couldn't send your comment.";
              commentButton.disabled = false;
              commentButton.textContent = "Add a comment";
            }
          });

          commentSection.append(
            commentHeading,
            commentList,
            commentForm
          );

          card.appendChild(commentSection);
          wall.appendChild(card);
        });

        wallFeedback.textContent = "";
        wallCount.textContent =
          contributions.length +
          (contributions.length === 1
            ? " CONTRIBUTION"
            : " CONTRIBUTIONS");

      } catch (error) {
        console.error("Collective wall error:", error);
        wallFeedback.textContent =
          "We couldn't load contributions or comments. Please refresh.";
      }
    }

    loadContributions();
  }
})();
